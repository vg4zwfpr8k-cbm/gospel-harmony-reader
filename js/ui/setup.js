// ui/setup.js - first-launch wizard, also the "Setup guide" page (#/setup) (§1, §4).
// Steps: choose translations -> ESV key (if chosen) -> API.Bible key + Bibles (if chosen) -> finish.
// Keys are tested with one small lookup; the returned text is never shown. Keys stay on this device.

import { el, clear, announce, focusNode, uid, extLink, append } from '../dom.js';
import { t, localized, dataLang } from '../i18n.js';
import { CONFIG } from '../../config.js';
import { getSettings, setSetting, getKeys, setKey, cleanKey } from '../state.js';
import {
  listTranslations, isVisible, isDraftOnly, readiness, readyTranslations, startNowTranslation, translationNote,
} from '../texts/index.js';
import * as H from '../harmony.js';
import { navigate } from '../router.js';
import { messageBox, draftLabel } from './shell.js';

const SERVICE_OF = { 'esv-api': 'esv', 'api-bible': 'apiBible' };

/** Run a key test for a service. Resolves {ok, messageKey}. */
export async function testKey(service, key) {
  try {
    if (service === 'esv') {
      const m = await import('../texts/esv.js');
      return await m.esvTestKey(key);
    }
    const m = await import('../texts/apibible.js');
    return await m.abTestKey(key);
  } catch (e) {
    console.error(e);
    return { ok: false, messageKey: 'error.moduleMissing' };
  }
}

/**
 * Key entry form: paste (spaces trimmed), test with one lookup, save on success.
 * opts: { onSaved(key), label }
 */
export function keyForm(service, { onSaved } = {}) {
  const id = uid(`key-${service}`);
  const input = el('input', {
    id, type: 'password', class: 'key-input', autocomplete: 'off', spellcheck: 'false', autocapitalize: 'off',
    'aria-describedby': `${id}-hint ${id}-result`,
  });
  const result = el('p', { id: `${id}-result`, class: 'key-result', 'aria-live': 'polite' });
  // Keys are secrets: hidden while typed or pasted, with a toggle to check what was entered.
  const show = el('button', { type: 'button', class: 'btn btn-small key-toggle', 'aria-controls': id, 'aria-pressed': 'false' }, t('key.showKey'));
  show.addEventListener('click', () => {
    const on = input.type === 'password';
    input.type = on ? 'text' : 'password';
    show.setAttribute('aria-pressed', String(on));
    show.textContent = on ? t('key.hideKey') : t('key.showKey');
  });
  const btn = el('button', { type: 'submit', class: 'btn btn-primary' }, t('key.testAndSave'));
  const form = el('form', { class: 'key-form', novalidate: true },
    el('label', { for: id }, t(`key.${service}.paste`)),
    el('div', { class: 'key-field' }, input, ' ', show),
    el('p', { class: 'hint', id: `${id}-hint` }, t('key.pasteHint')),
    btn, result);
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const key = cleanKey(service, input.value);
    input.value = key;
    if (!key) { showResult(result, false, 'error.missing-key'); focusNode(input); return; }
    btn.disabled = true;
    result.className = 'key-result is-busy';
    result.textContent = t('key.testing');
    const r = await testKey(service, key);
    btn.disabled = false;
    if (r.ok) {
      const saved = setKey(service, key);
      input.value = '';
      showResult(result, true, saved ? 'key.okSaved' : 'error.storageFull');
      onSaved?.(key);
    } else {
      showResult(result, false, r.messageKey || 'error.network');
      focusNode(input);
    }
  });
  return form;
}

export function showResult(node, ok, messageKey) {
  node.className = `key-result ${ok ? 'is-ok' : 'is-error'}`;
  node.textContent = '';
  append(node, el('span', { class: 'key-icon', 'aria-hidden': 'true' }, ok ? '✓' : '✗'), ' ', t(messageKey));
  announce(t(messageKey), { assertive: !ok });
}

/** Numbered sign-up steps with an "Open sign-up page" button. */
export function signupSteps(service) {
  const url = service === 'esv' ? CONFIG.esvSignupUrl : CONFIG.apiBibleSignupUrl;
  const n = service === 'esv' ? 7 : 6;      // steps checked on the live sign-up pages, 2026-12-06 (ESV)
  return el('div', { class: 'signup' },
    el('ol', { class: 'steps' }, Array.from({ length: n }, (_, i) => el('li', {}, t(`setup.${service}.step${i + 1}`)))),
    el('p', {}, el('a', { class: 'btn', href: url, target: '_blank', rel: 'noopener noreferrer' }, t('setup.openSignup'),
      el('span', { class: 'sr-only' }, t('action.opensNewTab')))));
}

/**
 * API.Bible Bible chooser: lists the key's Bibles; only Bibles matching an approved translation
 * are selectable (at most CONFIG.maxApiBibleBibles); others are shown as "not reviewed for this app".
 */
export function bibleChooser({ onSaved } = {}) {
  const box = el('div', { class: 'bible-chooser' });
  const status = el('p', { class: 'key-result', 'aria-live': 'polite' });
  const loadBtn = el('button', { type: 'button', class: 'btn' }, t('setup.loadBibles'));
  const host = el('div');
  append(box, el('p', {}, t('setup.chooseBiblesIntro', { n: CONFIG.maxApiBibleBibles })), loadBtn, status, host);
  loadBtn.addEventListener('click', async () => {
    const key = getKeys().apiBible;
    if (!key) { showResult(status, false, 'error.missing-key'); return; }
    loadBtn.disabled = true;
    status.className = 'key-result is-busy';
    status.textContent = t('setup.loadingBibles');
    let r;
    try { r = await (await import('../texts/apibible.js')).abListBibles(key); } catch { r = { ok: false, messageKey: 'error.moduleMissing' }; }
    loadBtn.disabled = false;
    if (!r.ok) { showResult(status, false, r.messageKey || 'error.network'); return; }
    status.textContent = '';
    status.className = 'key-result';
    drawList(r.bibles || []);
  });

  function drawList(bibles) {
    clear(host);
    const current = getSettings().apiBibleBibles;
    const selectable = bibles.filter((b) => b.selectable);
    const others = bibles.filter((b) => !b.selectable);
    const msg = el('p', { class: 'hint', 'aria-live': 'polite' });
    const boxes = selectable.map((b) => {
      const id = uid('bib');
      const cb = el('input', { type: 'checkbox', id, value: b.id, checked: current.some((c) => c.bibleId === b.id) });
      cb.addEventListener('change', () => {
        const picked = boxes.filter((x) => x.cb.checked).map((x) => x.b);
        if (picked.length > CONFIG.maxApiBibleBibles) { cb.checked = false; msg.textContent = t('setup.maxBibles', { n: CONFIG.maxApiBibleBibles }); return; }
        const tids = picked.map((p) => p.translationId);
        if (new Set(tids).size !== tids.length) { cb.checked = false; msg.textContent = t('setup.sameTranslation'); return; }
        msg.textContent = '';
      });
      return { cb, b, node: el('li', {}, el('label', { class: 'check', for: id }, cb, ' ', `${b.abbreviation} — ${b.name}`, b.language ? ` (${b.language})` : '')) };
    });
    const save = el('button', { type: 'button', class: 'btn btn-primary' }, t('setup.saveBibles'));
    save.addEventListener('click', () => {
      const picked = boxes.filter((x) => x.cb.checked).map((x) => ({
        bibleId: x.b.id, translationId: x.b.translationId, abbr: x.b.abbreviation, name: x.b.name, copyright: x.b.copyright,
        fetchedAt: Date.now(),
      }));
      setSetting('apiBibleBibles', picked);
      msg.textContent = t('setup.biblesSaved', { n: picked.length });
      announce(msg.textContent);
      onSaved?.(picked);
    });
    if (selectable.length) append(host, el('ul', { class: 'plain-list' }, boxes.map((x) => x.node)), save, msg);
    else append(host, messageBox('warn', t('setup.noApprovedBibles')));
    if (others.length) {
      append(host, el('details', { class: 'other-bibles' },
        el('summary', {}, t('setup.otherBibles', { n: others.length })),
        el('ul', { class: 'plain-list muted' }, others.map((b) => el('li', {}, `${b.abbreviation} — ${b.name}: `,
          t(b.reason === 'not-approved' ? 'setup.bibleNotApproved' : 'setup.bibleNotReviewed'))))));
    }
  }
  return box;
}

function translationLine(tr) {
  const note = translationNote(tr);
  return [
    el('strong', {}, tr.abbr), ' — ', tr.name,
    isDraftOnly(tr) ? [' ', draftLabel()] : null,
    tr.available === false || tr.source === 'licence-pending'
      ? el('span', { class: 'muted' }, ` (${localized(tr.unavailableReason) || t('setup.notAvailable')})`) : null,
    note ? el('span', { class: 'reader-note-inline' }, ` ${note}`) : null,
  ];
}

/** #/setup — the wizard. */
export function renderSetup(container, ctx) {
  const first = !getSettings().setupDone;
  const visible = listTranslations().filter(isVisible);
  const groups = {
    bundled: visible.filter((x) => x.source === 'bundled'),
    esv: visible.filter((x) => x.source === 'esv-api'),
    apiBible: visible.filter((x) => x.source === 'api-bible'),
    pending: visible.filter((x) => x.source === 'licence-pending'),
  };
  const s0 = getSettings();
  const chosen = new Set(s0.chosenTranslations.length ? s0.chosenTranslations
    : visible.filter((x) => x.source === 'esv-api' || (x.source === 'bundled' && x.language === dataLang())).map((x) => x.id));
  let step = 'choose';

  const page = el('div', { class: 'page page-setup' });
  append(container, page);

  const steps = () => {
    const list = ['choose'];
    if (groups.esv.some((x) => chosen.has(x.id))) list.push('esv');
    if (groups.apiBible.some((x) => chosen.has(x.id))) list.push('apiBible');
    list.push('finish');
    return list;
  };
  const go = (name) => { step = name; draw(); focusNode(page.querySelector('h2')); window.scrollTo(0, 0); };
  const nav = (back, nextName, nextLabel = 'action.next') => el('p', { class: 'wizard-nav' },
    back ? el('button', { type: 'button', class: 'btn', on: { click: () => go(back) } }, t('action.back')) : null,
    nextName ? el('button', { type: 'button', class: 'btn btn-primary', on: { click: () => go(nextName) } }, t(nextLabel)) : null);

  function startNow() {
    const tr = startNowTranslation(dataLang());
    if (!tr) return;
    setSetting('primaryTranslation', tr.id);
    setSetting('chosenTranslations', [...new Set([...chosen, tr.id])]);
    setSetting('setupDone', true);
    ctx.refreshShell?.();
    const first = H.firstEvent();
    navigate(first ? `event/${first.id}` : 'timeline');
  }

  function draw() {
    clear(page);
    const list = steps();
    const idx = list.indexOf(step);
    append(page, 
      el('h1', { tabindex: '-1' }, first ? t('setup.titleFirst') : t('setup.title')),
      el('ol', { class: 'wizard-steps', 'aria-label': t('setup.progressLabel') },
        list.map((n, i) => el('li', { 'aria-current': i === idx ? 'step' : null, class: i < idx ? 'is-done' : null }, t(`setup.stepName.${n}`)))),
      el('p', { class: 'muted' }, t('setup.stepOf', { n: idx + 1, total: list.length })));

    if (step === 'choose') {
      const row = (tr) => {
        const id = uid('tr');
        const cb = el('input', { type: 'checkbox', id, checked: chosen.has(tr.id), disabled: tr.available === false || tr.source === 'licence-pending' });
        cb.addEventListener('change', () => { if (cb.checked) chosen.add(tr.id); else chosen.delete(tr.id); setSetting('chosenTranslations', [...chosen]); });
        return el('li', {}, el('label', { class: 'check', for: id }, cb, ' ', translationLine(tr)));
      };
      const section = (key, items, extra) => (items.length ? el('section', { class: 'tr-group' },
        el('h3', {}, t(key)), extra || null, el('ul', { class: 'plain-list' }, items.map(row))) : null);
      const startTr = startNowTranslation(dataLang());
      append(page, 
        el('h2', { tabindex: '-1' }, t('setup.chooseTitle')),
        el('p', {}, t('setup.chooseIntro')),
        visible.length ? null : messageBox('warn', t('setup.noTranslations')),
        section('setup.groupBundled', groups.bundled, el('p', { class: 'hint' }, t('setup.groupBundledHint'))),
        section('setup.groupEsv', groups.esv, el('p', { class: 'hint' }, t('setup.groupEsvHint'))),
        section('setup.groupApiBible', groups.apiBible, el('p', { class: 'hint' }, t('setup.groupApiBibleHint', { n: CONFIG.maxApiBibleBibles }))),
        section('setup.groupPending', groups.pending),
        el('div', { class: 'start-now' },
          el('h3', {}, t('setup.startNowTitle')),
          startTr
            ? [el('p', {}, t('setup.startNowText', { name: `${startTr.abbr} — ${startTr.name}` })),
              el('button', { type: 'button', class: 'btn btn-primary', on: { click: startNow } }, t('setup.startNow'))]
            : el('p', { class: 'msg msg-info' }, t('setup.noStartNow'))),
        nav(null, list[1] || 'finish'));
    } else if (step === 'esv') {
      const has = Boolean(getKeys().esv);
      append(page, 
        el('h2', { tabindex: '-1' }, t('setup.esvTitle')),
        el('p', {}, t('setup.esvIntro')),
        signupSteps('esv'),
        has ? el('p', { class: 'key-result is-ok' }, el('span', { 'aria-hidden': 'true' }, '✓ '), t('key.alreadySaved')) : null,
        keyForm('esv', { onSaved: () => {} }),
        el('p', { class: 'hint' }, t('setup.esvTerms')),
        nav(list[idx - 1], list[idx + 1], has ? 'action.next' : 'action.skipOrNext'));
    } else if (step === 'apiBible') {
      const chooser = bibleChooser({});
      const has = Boolean(getKeys().apiBible);
      append(page, 
        el('h2', { tabindex: '-1' }, t('setup.apiBibleTitle')),
        el('p', {}, t('setup.apiBibleIntro', { n: CONFIG.maxApiBibleBibles })),
        signupSteps('apiBible'),
        has ? el('p', { class: 'key-result is-ok' }, el('span', { 'aria-hidden': 'true' }, '✓ '), t('key.alreadySaved')) : null,
        keyForm('apiBible', { onSaved: () => { chooser.hidden = false; } }),
        el('h3', {}, t('setup.chooseBibles')),
        chooser,
        nav(list[idx - 1], list[idx + 1], has ? 'action.next' : 'action.skipOrNext'));
    } else {
      const ready = readyTranslations();
      const sel = el('select', { id: 'setup-primary', disabled: !ready.length },
        ready.map((x) => el('option', { value: x.id, selected: x.id === getSettings().primaryTranslation }, `${x.abbr} — ${x.name}`)));
      const finish = el('button', { type: 'button', class: 'btn btn-primary' }, t('setup.finish'));
      finish.addEventListener('click', () => {
        if (sel.value) setSetting('primaryTranslation', sel.value);
        setSetting('setupDone', true);
        ctx.refreshShell?.();
        navigate('timeline');
      });
      append(page, 
        el('h2', { tabindex: '-1' }, t('setup.finishTitle')),
        ready.length
          ? [el('p', {}, t('setup.readyList', { list: ready.map((x) => x.abbr).join(', ') })),
            el('label', { class: 'field', for: 'setup-primary' }, el('span', {}, t('settings.primary')), sel)]
          : messageBox('warn', t('setup.nothingReady')),
        el('p', { class: 'hint' }, t('setup.changeLater')),
        el('p', { class: 'wizard-nav' },
          el('button', { type: 'button', class: 'btn', on: { click: () => go(list[idx - 1]) } }, t('action.back')),
          finish));
    }
  }
  draw();
  return null;
}

export { SERVICE_OF, readiness };
