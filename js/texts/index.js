// texts/index.js - getPassage() facade over the three text sources (§3, §4).
// Also answers "which translations can this reader use right now?" for the UI.
// The ESV and API.Bible clients are imported only when a key-based text is actually requested.

import { getKeys, getSettings } from '../state.js';
import { countVerses, allVerses } from '../refs.js';
import { CONFIG } from '../../config.js';
import { bundledPassage } from './bundled.js';

let deps = null;
let depsError = null;

function fail(code, detail, messageKey) {
  return { ok: false, code, messageKey: messageKey || `error.${code}`, detail: detail ?? null };
}

/** Load translations.js and review.js once. Never throws; missing modules hide every translation. */
export async function loadTextDeps() {
  if (deps) return deps;
  const out = { TRANSLATIONS: [], review: null, missing: [] };
  try { out.TRANSLATIONS = (await import('../../translations.js')).TRANSLATIONS || []; } catch (e) { out.missing.push('translations.js'); console.error(e); }
  try { out.review = await import('../review.js'); } catch (e) { out.missing.push('js/review.js'); console.error(e); }
  if (out.missing.length) depsError = out.missing;
  deps = out;
  return deps;
}
export function textDepsMissing() { return depsError || []; }

/** All translation entries (synchronous after loadTextDeps). */
export function listTranslations() { return deps ? deps.TRANSLATIONS : []; }
export function getTranslation(id) { return listTranslations().find((t) => t.id === id) || null; }

/** Published, or shown because review preview is on. */
export function isVisible(tr) {
  if (!tr || !deps?.review) return false;
  try { return Boolean(deps.review.visible(tr.reviewKey, globalThis.location)); } catch { return false; }
}
/** Shown only because review preview is on (needs the "Awaiting review — draft" label). */
export function isDraftOnly(tr) {
  if (!tr || !deps?.review) return false;
  try { return isVisible(tr) && !deps.review.isPublished(tr.reviewKey); } catch { return false; }
}
/** Reader note for approved-with-note translations ('' otherwise). */
export function translationNote(tr) {
  try { return deps?.review?.readerNote(tr.reviewKey) || ''; } catch { return ''; }
}

/** API.Bible selection for a translation id, from settings. */
export function apiBibleSelection(translationId) {
  return getSettings().apiBibleBibles.find((b) => b.translationId === translationId) || null;
}

/**
 * 'hidden' (not reviewed) | 'unavailable' (licence pending / not available) |
 * 'needs-key' | 'needs-bible' (API.Bible key but no Bible chosen) | 'ready'
 */
export function readiness(tr) {
  if (!isVisible(tr)) return 'hidden';
  if (tr.available === false || tr.source === 'licence-pending') return 'unavailable';
  const keys = getKeys();
  if (tr.source === 'esv-api') return keys.esv ? 'ready' : 'needs-key';
  if (tr.source === 'api-bible') {
    if (!keys.apiBible) return 'needs-key';
    return apiBibleSelection(tr.id) ? 'ready' : 'needs-bible';
  }
  if (tr.source === 'bundled') return 'ready';
  return 'unavailable';
}

export function readyTranslations() { return listTranslations().filter((t) => readiness(t) === 'ready'); }

/**
 * Translation to read with: the preferred one when ready, else the first ready one in the
 * given language, else the first ready one. null when nothing is ready.
 */
export function pickTranslation(preferredId, lang) {
  const ready = readyTranslations();
  return ready.find((t) => t.id === preferredId) || ready.find((t) => t.language === lang) || ready[0] || null;
}

/**
 * The bundled text "Start reading now" may use: the BSB when its review status allows,
 * else the first published bundled text in the reader's language, else null.
 */
export function startNowTranslation(lang) {
  const bundled = listTranslations().filter((t) => t.source === 'bundled' && t.available !== false && isVisible(t));
  return bundled.find((t) => t.id === 'bsb') || bundled.find((t) => t.language === lang) || null;
}

// ---------- ESV verses-per-page budget ----------
// Crossway: at most 500 verses, or half of the book (whichever is less), on one page.
const pageEsv = new Map(); // `${gospel}|${ranges}` -> { gospel, n }
/** Half-book cap for one Gospel on one page (the rule of esvMaxVerses in esv.js, without loading that module). */
function esvBookCap(gospel) { return Math.min(CONFIG.esvMaxVersesPerPage, Math.floor(allVerses(gospel).length / 2)); }
/** Call when a new page (route) is rendered. */
export function resetPageBudget() { pageEsv.clear(); }
function esvBudgetOk(gospel, ranges) {
  const k = `${gospel}|${ranges.join(';')}`;
  if (pageEsv.has(k)) return true;
  let n = 0;
  try { n = countVerses(gospel, ranges); } catch { n = 0; }
  const all = [...pageEsv.values()];
  const used = all.reduce((a, b) => a + b.n, 0);
  const usedBook = all.filter((v) => v.gospel === gospel).reduce((a, b) => a + b.n, 0);
  if (used + n > CONFIG.esvMaxVersesPerPage || usedBook + n > esvBookCap(gospel)) return false;
  pageEsv.set(k, { gospel, n });
  return true;
}

function decorate(r, tr, extra = {}) {
  if (!r || !r.ok) return r;
  return { ...r, translationId: tr.id, abbr: extra.abbr || tr.abbr, label: tr.name, ...extra };
}

/**
 * getPassage({ translationId, gospel, ranges, options: { verseNumbers, headings, footnotes } })
 * See ARCHITECTURE §3 for the result shapes. Never throws.
 */
export async function getPassage({ translationId, gospel, ranges, options = {} }) {
  try {
    await loadTextDeps();
    const tr = getTranslation(translationId);
    if (!tr) return fail('unavailable', `unknown translation ${translationId}`);
    if (!isVisible(tr)) return fail('unavailable', 'not reviewed', 'error.notReviewed');
    if (tr.available === false || tr.source === 'licence-pending') return fail('unavailable', 'licence pending');
    if (!Array.isArray(ranges) || !ranges.length) return fail('not-found', 'no ranges');
    const opts = {
      verseNumbers: options.verseNumbers !== false,
      headings: options.headings !== false,
      footnotes: options.footnotes !== false,
    };
    if (tr.source === 'bundled') return await bundledPassage(tr, gospel, ranges);

    if (tr.source === 'esv-api') {
      const key = getKeys().esv;
      if (!key) return fail('missing-key');
      if (!esvBudgetOk(gospel, ranges)) return fail('quota', 'page limit', 'error.esvPageLimit');
      let mod;
      try { mod = await import('./esv.js'); } catch { return fail('unavailable', 'esv.js missing', 'error.moduleMissing'); }
      const r = await mod.esvPassage(key, gospel, ranges, opts);
      return decorate(r, tr, { gospel, ranges, link: (r && r.link) || CONFIG.esvSiteUrl });
    }

    if (tr.source === 'api-bible') {
      const key = getKeys().apiBible;
      if (!key) return fail('missing-key');
      const sel = apiBibleSelection(tr.id);
      if (!sel) return fail('unavailable', 'no Bible chosen', 'error.noBibleChosen');
      let mod;
      try { mod = await import('./apibible.js'); } catch { return fail('unavailable', 'apibible.js missing', 'error.moduleMissing'); }
      const fragments = [];
      let notice = null;
      for (const range of ranges) {
        const r = await mod.abPassage(key, sel.bibleId, gospel, range, opts);
        if (!r || !r.ok) return r || fail('server');
        fragments.push(...(r.fragments || []));
        notice = notice || r.notice || null;
      }
      return {
        ok: true, translationId: tr.id, abbr: sel.abbr || tr.abbr, label: sel.name || tr.name, gospel, ranges,
        kind: 'html', fragments, notice: notice || sel.copyright || null, link: CONFIG.apiBibleSiteUrl,
      };
    }
    return fail('unavailable', `unknown source ${tr.source}`);
  } catch (e) {
    console.error('getPassage failed', e);
    return fail(globalThis.navigator?.onLine === false ? 'offline' : 'network', 'unexpected failure');
  }
}
