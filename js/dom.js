// dom.js - DOM construction helpers (ARCHITECTURE §0.5-0.6, §3).
// Text is always inserted as text nodes. There is deliberately no way to insert an HTML
// string here: the only HTML that ever reaches the page is API passage HTML that has been
// turned into a DocumentFragment by js/sanitize.js, which callers append as a node.

const SVG_NS = 'http://www.w3.org/2000/svg';
const BOOL_PROPS = new Set(['hidden', 'disabled', 'checked', 'selected', 'required', 'readOnly',
  'multiple', 'open', 'autofocus', 'indeterminate']);

/**
 * el(tag, attrs, ...children)
 *  - tag: 'div' or 'svg:rect' for SVG elements
 *  - attrs: class (string or array), id, aria-*, data-*, href, type, ...; on: {click: fn};
 *    style: {prop: value} (set through el.style, CSP-safe); boolean props (hidden, disabled, ...);
 *    value; null/undefined/false values are skipped.
 *  - children: strings/numbers (text nodes), nodes, arrays, null (skipped).
 */
export function el(tag, attrs = {}, ...children) {
  const isSvg = tag.startsWith('svg:');
  const node = isSvg ? document.createElementNS(SVG_NS, tag.slice(4)) : document.createElement(tag);
  for (const [k, v] of Object.entries(attrs || {})) {
    if (v === null || v === undefined || v === false) continue;
    if (k === 'on') {
      for (const [ev, fn] of Object.entries(v)) if (typeof fn === 'function') node.addEventListener(ev, fn);
      continue;
    }
    if (k === 'style') {
      for (const [p, val] of Object.entries(v)) {
        if (val === null || val === undefined) continue;
        if (p.startsWith('--')) node.style.setProperty(p, String(val));
        else node.style[p] = val;
      }
      continue;
    }
    if (k === 'html' || k === 'innerHTML' || k === 'outerHTML') {
      throw new Error('dom.el: HTML strings are not allowed');
    }
    if (/^on[a-z]/i.test(k)) throw new Error('dom.el: inline event handlers are not allowed');
    if (k === 'class') {
      const cls = Array.isArray(v) ? v.filter(Boolean).join(' ') : String(v);
      if (cls) node.setAttribute('class', cls);
      continue;
    }
    if (k === 'text') { node.textContent = String(v); continue; }
    if (!isSvg && BOOL_PROPS.has(k)) { node[k] = Boolean(v); continue; }
    if (!isSvg && k === 'value') { node.value = String(v); continue; }
    node.setAttribute(k, v === true ? '' : String(v));
  }
  append(node, children);
  return node;
}

/** Append children (strings become text nodes). */
export function append(node, ...children) {
  for (const c of children.flat(Infinity)) {
    if (c === null || c === undefined || c === false) continue;
    node.append(c instanceof Node ? c : document.createTextNode(String(c)));
  }
  return node;
}

/** Remove every child of a node. */
export function clear(node) {
  if (node) while (node.firstChild) node.removeChild(node.firstChild);
  return node;
}

export const $ = (sel, root = document) => root.querySelector(sel);
export const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

let uidN = 0;
/** Unique id for aria wiring. */
export function uid(prefix = 'ghr') { uidN += 1; return `${prefix}-${uidN}`; }

/**
 * Write a message to the page's live regions (index.html: #live polite, #alert assertive).
 * The region is cleared first so the same message is announced again.
 */
export function announce(message, { assertive = false } = {}) {
  const region = document.getElementById(assertive ? 'alert' : 'live');
  if (!region) return;
  region.textContent = '';
  // Next frame so screen readers notice the change.
  requestAnimationFrame(() => { region.textContent = String(message || ''); });
}

/** Debounce a function. */
export function debounce(fn, ms = 250) {
  let tmr = null;
  const d = (...args) => { clearTimeout(tmr); tmr = setTimeout(() => fn(...args), ms); };
  d.flush = (...args) => { clearTimeout(tmr); fn(...args); };
  d.cancel = () => clearTimeout(tmr);
  return d;
}

/** External link that opens in a new tab without leaking the opener. */
export function extLink(href, ...children) {
  return el('a', { href, target: '_blank', rel: 'noopener noreferrer', class: 'ext' }, ...children);
}

/** Focus a node without scrolling the page when possible. */
export function focusNode(node) {
  if (!node) return;
  if (!node.hasAttribute('tabindex') && !/^(A|BUTTON|INPUT|SELECT|TEXTAREA)$/.test(node.tagName)) {
    node.setAttribute('tabindex', '-1');
  }
  try { node.focus({ preventScroll: true }); } catch { node.focus(); }
}

/**
 * Bring node into view inside its nearest scrolling ancestor only - unlike scrollIntoView,
 * the page itself never moves. axis 'y' centres vertically, 'x' centres horizontally.
 */
export function scrollIntoContainer(node, axis = 'y') {
  if (!node) return;
  const vertical = axis !== 'x';
  for (let p = node.parentElement; p && p !== document.body && p !== document.documentElement; p = p.parentElement) {
    const cs = getComputedStyle(p);
    const ov = vertical ? cs.overflowY : cs.overflowX;
    const scrollable = vertical ? p.scrollHeight > p.clientHeight : p.scrollWidth > p.clientWidth;
    if (!scrollable || !/(auto|scroll)/.test(ov)) continue;
    const pr = p.getBoundingClientRect();
    const nr = node.getBoundingClientRect();
    if (vertical) p.scrollTop += (nr.top - pr.top) - (p.clientHeight - nr.height) / 2;
    else {
      // scrollLeft is negative in RTL for most engines; the delta works the same way in both.
      p.scrollLeft += (nr.left - pr.left) - (p.clientWidth - nr.width) / 2;
    }
    return;
  }
}
