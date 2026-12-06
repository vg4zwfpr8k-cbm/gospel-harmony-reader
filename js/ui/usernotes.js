// ui/usernotes.js - personal notes and verse highlights, saved on this device only (§3 state.js, §7).
// Highlights are stored as verse references ({gospel, key}), never as copied text.

import { el, clear, $$, announce, debounce, uid, append } from '../dom.js';
import { t } from '../i18n.js';
import { GOSPELS, validateRange, expandRange } from '../refs.js';
import { getUserNote, saveUserNote } from '../state.js';
import { gospelBadge } from './shell.js';
import * as H from '../harmony.js';

function applyHighlightClasses(evId) {
  const hs = getUserNote(evId).highlights;
  const set = new Set(hs.map((h) => `${h.gospel}|${h.key}`));
  $$('.reader-main .gcol[data-gospel], .study .gcol[data-gospel]').forEach((col) => {
    const g = col.dataset.gospel;
    $$('.verse[data-verse]', col).forEach((v) => v.classList.toggle('user-hl', set.has(`${g}|${v.dataset.verse}`)));
  });
}

/** Verses (as {gospel,key}) covered by the current text selection inside reader columns. */
function versesInSelection(range) {
  if (!range) return [];
  const out = [];
  $$('.gcol[data-gospel] .verse[data-verse]').forEach((v) => {
    try {
      if (range.intersectsNode(v)) out.push({ gospel: v.closest('.gcol').dataset.gospel, key: v.dataset.verse });
    } catch { /* detached */ }
  });
  return out;
}

export function renderUserNotes(container, ctx, { ev }) {
  clear(container);
  const note = getUserNote(ev.id);
  let highlights = note.highlights;
  const taId = uid('mynote');
  const status = el('p', { class: 'save-status', 'aria-live': 'polite' });
  const ta = el('textarea', { id: taId, rows: '5', class: 'mynote', spellcheck: 'true' });
  ta.value = note.text;
  const save = debounce(() => {
    const ok = saveUserNote(ev.id, { text: ta.value, highlights });
    status.textContent = ok ? t('notes.saved') : t('error.storageFull');
    status.classList.toggle('is-error', !ok);
  }, 600);
  ta.addEventListener('input', () => { status.textContent = t('notes.saving'); status.classList.remove('is-error'); save(); });
  ta.addEventListener('blur', () => save.flush());

  // ---- highlights ----
  let lastRange = null;
  const onSel = () => {
    const sel = document.getSelection();
    if (sel && sel.rangeCount && !sel.isCollapsed) {
      const r = sel.getRangeAt(0);
      const host = r.commonAncestorContainer.nodeType === 1 ? r.commonAncestorContainer : r.commonAncestorContainer.parentElement;
      if (host && host.closest('.gcols, .merged-full, .study-cols')) lastRange = r.cloneRange();
    }
  };
  document.addEventListener('selectionchange', onSel);
  const list = el('ul', { class: 'hl-list', 'aria-label': t('notes.highlightsLabel') });
  const persist = (msgKey, vars) => {
    const ok = saveUserNote(ev.id, { text: ta.value, highlights });
    applyHighlightClasses(ev.id);
    drawList();
    announce(ok ? t(msgKey, vars) : t('error.storageFull'), { assertive: !ok });
  };
  const drawList = () => {
    clear(list);
    if (!highlights.length) { append(list, el('li', { class: 'muted' }, t('notes.noHighlights'))); return; }
    for (const h of highlights) {
      append(list, el('li', {}, gospelBadge(h.gospel, h.key), ' ',
        el('button', {
          type: 'button', class: 'btn btn-small btn-quiet',
          'aria-label': t('notes.removeHighlight', { ref: `${t(`gospel.${h.gospel}`)} ${h.key}` }),
          on: { click: () => { highlights = highlights.filter((x) => !(x.gospel === h.gospel && x.key === h.key)); persist('notes.highlightRemoved'); } },
        }, t('action.remove'))));
    }
  };
  const fromSelection = el('button', { type: 'button', class: 'btn btn-small' }, t('notes.highlightSelection'));
  fromSelection.addEventListener('click', () => {
    const found = versesInSelection(lastRange);
    if (!found.length) { announce(t('notes.selectFirst'), { assertive: true }); hint.textContent = t('notes.selectFirst'); return; }
    hint.textContent = '';
    const key = (h) => `${h.gospel}|${h.key}`;
    const have = new Set(highlights.map(key));
    const allOn = found.every((f) => have.has(key(f)));
    if (allOn) {
      const drop = new Set(found.map(key));
      highlights = highlights.filter((h) => !drop.has(key(h)));
      persist('notes.highlightRemoved');
    } else {
      highlights = [...highlights, ...found.filter((f) => !have.has(key(f)))];
      persist('notes.highlightAdded', { n: found.length });
    }
  });
  // Keyboard-friendly alternative: add by reference.
  const present = GOSPELS.filter((g) => ev.refs?.[g]?.length);
  const gSel = el('select', { id: uid('hlg'), 'aria-label': t('notes.gospel') },
    present.map((g) => el('option', { value: g }, t(`gospel.${g}`))));
  const refIn = el('input', { type: 'text', id: uid('hlr'), inputmode: 'numeric', autocomplete: 'off', placeholder: '5:3-5', 'aria-label': t('notes.refInput'), size: '8' });
  const hint = el('p', { class: 'hint', 'aria-live': 'polite' });
  const addRef = el('button', { type: 'button', class: 'btn btn-small' }, t('notes.addHighlight'));
  addRef.addEventListener('click', () => {
    const g = gSel.value;
    const r = refIn.value.trim().replace(/[–—]/g, '-');
    const v = validateRange(g, r);
    if (!v.ok) { hint.textContent = t('notes.badRef'); return; }
    const inEvent = new Set(H.versesOf(g, ev.refs[g]));
    const keys = expandRange(g, r).filter((k) => inEvent.has(k));
    if (!keys.length) { hint.textContent = t('notes.refNotInEvent'); return; }
    hint.textContent = '';
    const have = new Set(highlights.map((h) => `${h.gospel}|${h.key}`));
    highlights = [...highlights, ...keys.filter((k) => !have.has(`${g}|${k}`)).map((k) => ({ gospel: g, key: k }))];
    refIn.value = '';
    persist('notes.highlightAdded', { n: keys.length });
  });

  append(container, 
    el('label', { for: taId, class: 'label' }, t('notes.myNotesLabel')),
    ta, status,
    el('p', { class: 'hint' }, t('notes.deviceOnly')),
    el('h3', { class: 'h-small' }, t('notes.highlightsLabel')),
    el('p', { class: 'hint' }, t('notes.highlightHelp')),
    el('div', { class: 'hl-tools' }, fromSelection),
    present.length ? el('div', { class: 'hl-tools' }, gSel, refIn, addRef) : null,
    hint,
    list,
  );
  drawList();
  // Clean up the selection listener and observer when the panel leaves the page, or when the
  // reader's cleanup runs (the returned function), whichever comes first.
  let seen = false;
  const dispose = () => { document.removeEventListener('selectionchange', onSel); mo.disconnect(); };
  const mo = new MutationObserver(() => {
    if (container.isConnected) { seen = true; return; }
    if (seen) dispose();
  });
  mo.observe(document.body, { childList: true, subtree: true });
  return dispose;
}

export { applyHighlightClasses };
