// ui/settings.js - settings page (#/settings) (§1, §3 state.js, §7).
// Keys: status light, test / replace / remove, local usage counters vs limits, QR code to move the
// reader's own keys to their own device. Data: export / import notes + progress + settings.

import { el, clear, announce, focusNode, uid, append } from '../dom.js';
import { t, fmtNumber, dataLang } from '../i18n.js';
import { CONFIG } from '../../config.js';
import {
  getSettings, setSetting, getKeys, removeKey, exportUserData, importUserData, storageAvailable,
} from '../state.js';
import { readyTranslations, pickTranslation, getTranslation } from '../texts/index.js';
import { keyForm, testKey, showResult, bibleChooser, signupSteps } from './setup.js';
import { messageBox } from './shell.js';

const keyStatus = new Map(); // service -> {ok, messageKey} from tests in this session

function section(titleKey, ...children) {
  const id = uid('set');
  return el('section', { class: 'settings-section', 'aria-labelledby': id }, el('h2', { id }, t(titleKey)), ...children);
}

function checkbox(name, key, onChange) {
  const id = uid(`s-${name}`);
  const box = el('input', { type: 'checkbox', id, checked: Boolean(getSettings()[name]) });
  box.addEventListener('change', () => { setSetting(name, box.checked); onChange?.(box.checked); announce(t('settings.saved')); });
  return el('label', { class: 'check', for: id }, box, ' ', t(key));
}

function radios(name, options, legendKey, onChange) {
  const cur = getSettings()[name];
  const group = uid(`r-${name}`);
  return el('fieldset', { class: 'radios' }, el('legend', {}, t(legendKey)),
    options.map(([value, key]) => {
      const id = uid(`r-${name}`);
      const r = el('input', { type: 'radio', name: group, id, value, checked: cur === value });
      r.addEventListener('change', () => { if (r.checked) { setSetting(name, value); onChange?.(value); announce(t('settings.saved')); } });
      return el('label', { class: 'check', for: id }, r, ' ', t(key));
    }));
}

function statusLight(service) {
  const key = getKeys()[service];
  const st = keyStatus.get(service);
  let state = 'none';
  let text = t('key.status.none');
  if (key && !st) { state = 'saved'; text = t('key.status.saved'); }
  if (key && st && st.ok) { state = 'ok'; text = t('key.status.ok'); }
  if (key && st && !st.ok) { state = 'error'; text = t('key.status.error', { message: t(st.messageKey) }); }
  return el('p', { class: `status-light is-${state}` }, el('span', { class: 'light', 'aria-hidden': 'true' }), ' ', text);
}

async function usageNode(service) {
  const key = getKeys()[service];
  if (!key) return null;
  try {
    if (service === 'esv') {
      const u = (await import('../texts/esv.js')).esvUsage(key);
      return el('p', { class: 'usage' }, t('key.usageEsv', {
        minute: fmtNumber(u.minute), minuteMax: fmtNumber(u.limits.minute),
        hour: fmtNumber(u.hour), hourMax: fmtNumber(u.limits.hour),
        day: fmtNumber(u.day), dayMax: fmtNumber(u.limits.day),
      }));
    }
    const u = (await import('../texts/apibible.js')).abUsage(key);
    return el('p', { class: 'usage' }, t('key.usageApiBible', { month: fmtNumber(u.month), max: fmtNumber(u.limit) }));
  } catch {
    return el('p', { class: 'usage' }, t('error.moduleMissing'));
  }
}

function keyCard(service, ctx) {
  const card = el('div', { class: 'key-card' });
  const draw = async () => {
    clear(card);
    const key = getKeys()[service];
    const result = el('p', { class: 'key-result', 'aria-live': 'polite' });
    const actions = el('p', { class: 'key-actions' });
    append(card, el('h3', {}, t(`key.${service}.name`)), statusLight(service));
    const usage = await usageNode(service);
    if (usage) append(card, usage);
    if (key) {
      const testBtn = el('button', { type: 'button', class: 'btn' }, t('key.test'));
      testBtn.addEventListener('click', async () => {
        testBtn.disabled = true;
        result.className = 'key-result is-busy';
        result.textContent = t('key.testing');
        const r = await testKey(service, key);
        keyStatus.set(service, r);
        testBtn.disabled = false;
        await draw();
        showResult(card.querySelector('.key-result'), r.ok, r.ok ? 'key.ok' : r.messageKey);
      });
      const replaceBtn = el('button', { type: 'button', class: 'btn', 'aria-expanded': 'false' }, t('key.replace'));
      const replaceBox = el('div', { hidden: true }, keyForm(service, { onSaved: () => { keyStatus.set(service, { ok: true, messageKey: 'key.ok' }); draw(); ctx.refreshShell?.(); } }));
      replaceBtn.addEventListener('click', () => {
        const open = replaceBox.hidden;
        replaceBox.hidden = !open;
        replaceBtn.setAttribute('aria-expanded', String(open));
        if (open) focusNode(replaceBox.querySelector('input'));
      });
      const removeBtn = el('button', { type: 'button', class: 'btn btn-danger' }, t('key.remove'));
      const confirmBox = el('div', { class: 'confirm', hidden: true },
        el('p', {}, t(`key.${service}.removeConfirm`)),
        el('button', { type: 'button', class: 'btn btn-danger', on: { click: () => { removeKey(service); keyStatus.delete(service); if (service === 'apiBible') setSetting('apiBibleBibles', []); announce(t('key.removed')); draw(); ctx.refreshShell?.(); } } }, t('key.removeYes')),
        ' ',
        el('button', { type: 'button', class: 'btn', on: { click: () => { confirmBox.hidden = true; focusNode(removeBtn); } } }, t('action.cancel')));
      removeBtn.addEventListener('click', () => { confirmBox.hidden = false; focusNode(confirmBox.querySelector('button')); });
      append(actions, testBtn, ' ', replaceBtn, ' ', removeBtn);
      append(card, actions, result, replaceBox, confirmBox);
      if (service === 'apiBible') {
        const chosen = getSettings().apiBibleBibles;
        append(card, el('h4', {}, t('setup.chooseBibles')),
          chosen.length ? el('ul', { class: 'plain-list' }, chosen.map((b) => el('li', {}, `${b.abbr} — ${b.name || b.bibleId}`)))
            : el('p', { class: 'muted' }, t('settings.noBibles')),
          bibleChooser({ onSaved: () => { ctx.refreshShell?.(); } }));
      }
    } else {
      append(card, el('details', { class: 'signup-details' },
        el('summary', {}, t('key.howToGet')), signupSteps(service)),
      keyForm(service, { onSaved: () => { keyStatus.set(service, { ok: true, messageKey: 'key.ok' }); draw(); ctx.refreshShell?.(); } }));
    }
  };
  draw();
  return card;
}

// ---------- QR: move the reader's own keys to their own device ----------
function b64url(str) {
  const bytes = new TextEncoder().encode(str);
  let bin = '';
  bytes.forEach((b) => { bin += String.fromCharCode(b); });
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function qrSection() {
  const keys = getKeys();
  const box = el('div', { class: 'qr-box' });
  const out = el('div', { class: 'qr-out', 'aria-live': 'polite' });
  const show = el('button', { type: 'button', class: 'btn', disabled: !keys.esv && !keys.apiBible }, t('qr.show'));
  const hide = el('button', { type: 'button', class: 'btn', hidden: true }, t('qr.hide'));
  show.addEventListener('click', async () => {
    const k = getKeys();
    const payload = { v: 1 };
    if (k.esv) payload.e = k.esv;
    if (k.apiBible) payload.a = k.apiBible;
    const bibles = getSettings().apiBibleBibles.map((b) => [b.bibleId, b.translationId, b.abbr]);
    if (bibles.length) payload.b = bibles;
    const url = `${location.origin}${location.pathname}#/import-keys/${b64url(JSON.stringify(payload))}`;
    clear(out);
    let svg;
    try {
      const { qrSvg } = await import('../qr.js');
      svg = qrSvg(url, { ecc: 'M', margin: 4, scale: 4, title: t('qr.alt') });
    } catch (e) {
      console.error(e);
      append(out, messageBox('error', t('qr.failed')));
      return;
    }
    // The SVG is shown as an image (data: URL), never inserted as markup.
    append(out, 
      el('img', { class: 'qr-img', src: `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`, alt: t('qr.alt'), width: '260', height: '260' }),
      el('p', { class: 'hint' }, t('qr.scanHelp')));
    show.hidden = true;
    hide.hidden = false;
    focusNode(hide);
  });
  hide.addEventListener('click', () => { clear(out); hide.hidden = true; show.hidden = false; focusNode(show); });
  append(box, 
    el('p', { class: 'msg msg-warn' }, el('strong', {}, t('qr.warningTitle')), ' ', t('qr.warning')),
    el('p', {}, t('qr.intro')),
    !keys.esv && !keys.apiBible ? el('p', { class: 'muted' }, t('qr.noKeys')) : null,
    el('p', {}, show, ' ', hide), out);
  return box;
}

// ---------- data export / import ----------
function dataSection() {
  const result = el('p', { class: 'key-result', 'aria-live': 'polite' });
  const exportBtn = el('button', { type: 'button', class: 'btn' }, t('data.export'));
  exportBtn.addEventListener('click', () => {
    const data = exportUserData();
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = el('a', { href: url, download: `gospel-harmony-reader-${new Date().toISOString().slice(0, 10)}.json`, hidden: true });
    append(document.body, a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    showResult(result, true, 'data.exported');
  });
  const fileId = uid('import');
  const file = el('input', { type: 'file', id: fileId, accept: 'application/json,.json', class: 'file-input' });
  file.addEventListener('change', async () => {
    const f = file.files && file.files[0];
    if (!f) return;
    if (f.size > 5 * 1024 * 1024) { showResult(result, false, 'data.importTooBig'); file.value = ''; return; }
    let obj;
    try { obj = JSON.parse(await f.text()); } catch { showResult(result, false, 'data.importBadFile'); file.value = ''; return; }
    try {
      const c = importUserData(obj);
      result.className = 'key-result is-ok';
      result.textContent = '';
      append(result, el('span', { 'aria-hidden': 'true' }, '✓ '), t('data.imported', { settings: c.settings, read: c.read, notes: c.notes }));
      announce(result.textContent);
    } catch (e) {
      showResult(result, false, e.messageKey || 'data.importBadFile');
    }
    file.value = '';
  });
  return el('div', {},
    el('p', {}, t('data.intro')),
    el('p', {}, exportBtn),
    el('p', {}, el('label', { for: fileId, class: 'label' }, t('data.import')), file),
    result,
    !storageAvailable() ? messageBox('warn', t('error.storageUnavailable')) : null);
}

/** #/settings */
export function renderSettings(container, ctx) {
  const s = getSettings();
  const page = el('div', { class: 'page page-settings' }, el('h1', { tabindex: '-1' }, t('settings.title')));

  // Translations
  const ready = readyTranslations();
  const primary = pickTranslation(s.primaryTranslation, dataLang());
  const primSel = el('select', { id: 'set-primary', disabled: !ready.length },
    ready.length ? ready.map((x) => el('option', { value: x.id, selected: primary && x.id === primary.id }, `${x.abbr} — ${x.name}`))
      : el('option', { value: '' }, t('reader.noTranslationShort')));
  primSel.addEventListener('change', () => { setSetting('primaryTranslation', primSel.value); announce(t('settings.saved')); });
  const cmpHint = el('p', { class: 'hint', 'aria-live': 'polite' });
  const cmpBoxes = ready.map((x) => {
    const id = uid('cmpset');
    const cb = el('input', { type: 'checkbox', id, value: x.id, checked: s.compareTranslations.includes(x.id) });
    cb.addEventListener('change', () => {
      const sel = cmpBoxes.filter((c) => c.checked).map((c) => c.value);
      if (sel.length > CONFIG.maxCompareTranslations) { cb.checked = false; cmpHint.textContent = t('compare.max', { n: CONFIG.maxCompareTranslations }); return; }
      cmpHint.textContent = '';
      setSetting('compareTranslations', sel);
      announce(t('settings.saved'));
    });
    cb.labelNode = el('label', { class: 'check', for: id }, cb, ' ', `${x.abbr} — ${x.name}`);
    return cb;
  });

  // Language
  const langSel = el('select', { id: 'set-lang' },
    el('option', { value: 'auto', selected: s.lang === 'auto' }, t('settings.langAuto')),
    CONFIG.languages.map((l) => el('option', { value: l.code, selected: s.lang === l.code, lang: l.code }, l.name)));
  langSel.addEventListener('change', () => ctx.setLanguage(langSel.value));

  // Text size
  const sizeVal = el('output', { class: 'size-val', for: 'size-down size-up' }, `${Math.round(s.textScale * 100)}%`);
  const setSize = (d) => {
    setSetting('textScale', getSettings().textScale + d);
    sizeVal.textContent = `${Math.round(getSettings().textScale * 100)}%`;
    announce(t('settings.textSizeNow', { value: sizeVal.textContent }));
  };

  const phoneSel = el('select', { id: 'set-phone' },
    ['stacked', 'tabs', 'swipe', 'merged'].map((m) => el('option', { value: m, selected: s.phoneMode === m }, t(`phoneMode.${m}`))));
  phoneSel.addEventListener('change', () => { setSetting('phoneMode', phoneSel.value); announce(t('settings.saved')); });

  append(page, 
    section('settings.keysTitle',
      el('p', {}, t('settings.keysIntro')),
      el('div', { class: 'key-cards' }, keyCard('esv', ctx), keyCard('apiBible', ctx))),
    section('settings.translationsTitle',
      el('div', { class: 'field' }, el('label', { for: 'set-primary' }, t('settings.primary')), primSel),
      ready.length ? el('fieldset', { class: 'compare-pick' }, el('legend', {}, t('settings.compareSet', { n: CONFIG.maxCompareTranslations })),
        cmpBoxes.map((c) => c.labelNode), cmpHint) : messageBox('warn', t('reader.noTranslation')),
      el('p', {}, el('a', { href: '#/setup' }, t('settings.openSetup')))),
    section('settings.readingTitle',
      el('div', { class: 'size-ctl', role: 'group', 'aria-label': t('settings.textSize') },
        el('span', {}, t('settings.textSize')),
        el('button', { type: 'button', id: 'size-down', class: 'btn btn-small', on: { click: () => setSize(-CONFIG.textScale.step) } }, el('span', { 'aria-hidden': 'true' }, 'A−'), el('span', { class: 'sr-only' }, t('settings.textSmaller'))),
        sizeVal,
        el('button', { type: 'button', id: 'size-up', class: 'btn btn-small', on: { click: () => setSize(CONFIG.textScale.step) } }, el('span', { 'aria-hidden': 'true' }, 'A+'), el('span', { class: 'sr-only' }, t('settings.textLarger')))),
      el('p', { class: 'hint' }, t('settings.textSizeHint')),
      checkbox('verseNumbers', 'settings.verseNumbers'),
      checkbox('headings', 'settings.headings'),
      checkbox('footnotes', 'settings.footnotes'),
      checkbox('showUnique', 'settings.showUnique'),
      checkbox('hideEmpty', 'settings.hideEmpty'),
      checkbox('continuous', 'settings.continuous'),
      checkbox('syncScroll', 'settings.syncScroll'),
      el('div', { class: 'field' }, el('label', { for: 'set-phone' }, t('settings.phoneMode')), phoneSel,
        el('p', { class: 'hint' }, t('settings.phoneModeHint')))),
    section('settings.appearanceTitle',
      el('div', { class: 'field' }, el('label', { for: 'set-lang' }, t('settings.language')), langSel,
        el('p', { class: 'hint' }, t('settings.languageHint'))),
      radios('theme', [['classic', 'settings.themeClassic'], ['modern', 'settings.themeModern']], 'settings.theme'),
      radios('dark', [['auto', 'settings.darkAuto'], ['light', 'settings.darkLight'], ['dark', 'settings.darkDark']], 'settings.dark')),
    section('settings.studyTitle',
      el('p', {}, t('settings.studyIntro')),
      el('button', { type: 'button', class: 'btn', on: { click: () => { setSetting('studyMode', true); location.hash = '#/'; } } }, t('study.start'))),
    section('settings.qrTitle', qrSection()),
    section('settings.dataTitle', dataSection()),
  );
  append(container, page);
  return null;
}

export { getTranslation };
