// ui/gate.js - "Enter your invite code" screen (§8). A courtesy gate, not security.
// Uses js/invite.js: checkCode() against a fresh data/invite-codes.json (no-store), storeCode().

import { el, clear, announce, focusNode, uid, append } from '../dom.js';
import { t } from '../i18n.js';

/**
 * Render the gate into container. Resolves when a valid code has been stored.
 * opts: { invite (module), revoked (bool), fetchImpl }
 */
export function renderGate(container, ctx, { invite, revoked = false, fetchImpl = (u, o) => fetch(u, o) } = {}) {
  return new Promise((resolve) => {
    clear(container);
    const inId = uid('code');
    const msgId = uid('msg');
    const input = el('input', {
      id: inId, type: 'text', class: 'code-input', autocomplete: 'off', autocapitalize: 'characters',
      spellcheck: 'false', inputmode: 'text', maxlength: '20', 'aria-describedby': `${inId}-hint ${msgId}`,
      placeholder: 'GHR-XXXX-XXXX', required: true,
    });
    const msg = el('p', { id: msgId, class: 'gate-msg', role: 'alert' });
    const submit = el('button', { type: 'submit', class: 'btn btn-primary' }, t('gate.submit'));
    const form = el('form', { class: 'gate-form', novalidate: true },
      el('label', { for: inId }, t('gate.label')),
      input,
      el('p', { class: 'hint', id: `${inId}-hint` }, t('gate.hint')),
      submit, msg);

    const show = (key, kind = 'error') => { msg.textContent = key ? t(key) : ''; msg.className = `gate-msg is-${kind}`; };
    if (!invite) {
      form.hidden = true;
      show('gate.moduleMissing');
    } else if (revoked) {
      show('gate.revoked');
    }

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (!invite) return;
      const code = invite.normalizeCode(input.value);
      if (!code) { show('gate.empty'); focusNode(input); return; }
      if (!invite.isWellFormed(code)) { show('gate.malformed'); focusNode(input); return; }
      submit.disabled = true;
      show('gate.checking', 'info');
      let r;
      try {
        r = await invite.checkCode(fetchImpl, code);
      } catch {
        r = { result: 'offline' };
      }
      submit.disabled = false;
      if (r.result === 'valid') {
        // A valid code lets the reader in even when storing it fails (blocked storage): it stays in
        // memory for this session and the shell shows the storage banner.
        let saved = false;
        try { saved = invite.storeCode(code, r.id) !== false; } catch { saved = false; }
        show('gate.ok', 'ok');
        announce(saved ? t('gate.ok') : `${t('gate.ok')} ${t('error.storageUnavailable')}`);
        resolve();
        return;
      }
      if (r.result === 'malformed') show('gate.malformed');
      else if (r.result === 'missing') show('gate.listMissing');
      else if (r.result === 'offline') show(navigator.onLine === false ? 'gate.offline' : 'gate.listUnavailable');
      else show('gate.invalid');
      focusNode(input);
    });

    append(container, el('div', { class: 'gate' },
      el('div', { class: 'gate-card' },
        el('img', { src: 'icons/icon.svg', alt: '', width: '64', height: '64', class: 'gate-icon' }),
        el('p', { class: 'gate-app' }, t('app.name')),
        el('h1', { tabindex: '-1' }, t('gate.title')),
        el('p', {}, t('gate.intro')),
        form)));
    requestAnimationFrame(() => focusNode(invite ? input : container.querySelector('h1')));
  });
}
