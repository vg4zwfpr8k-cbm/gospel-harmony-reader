// sanitize.js - allowlist HTML sanitizer for API passages (ARCHITECTURE §3, rules 2 and 6).
//
// Guarantee: EVERY text node of the input passage is kept, byte for byte. Markup is
// rebuilt from scratch (never cloned), so nothing the input carries can survive unless
// it is on the allowlist below.
//
//  - Allowed elements: p, span, b, i, em, strong, sup, sub, br, h2-h4, small, a, div.
//  - Allowed attributes: class (exact ESV / USX class names only, see CLASS_EXACT), lang, dir,
//    and href on <a> only when it is an https: URL.
//  - script / style: removed with their content (code, not passage text).
//  - iframe / object / embed: removed; if they contain a passage text node the text is kept
//    (the element is unwrapped), otherwise the whole element goes.
//  - Block elements that are not allowed (li, td, blockquote ...) become a plain <div>, so their
//    text keeps its boundary; any other element is unwrapped (children kept). <template> content
//    and text the parser moved into <head> are kept too. Comments and processing instructions go.
//
// The input is parsed into an inert document (no script runs, no resources load).

const ALLOWED_TAGS = new Set(['p', 'span', 'b', 'i', 'em', 'strong', 'sup', 'sub', 'br',
  'h2', 'h3', 'h4', 'small', 'a', 'div']);
const DROP_WITH_CONTENT = new Set(['script', 'style']);
const DROP_UNLESS_TEXT = new Set(['iframe', 'object', 'embed']);

// Class names kept from ESV / API.Bible markup: exact names only (USX/USFM style names and ESV's own),
// so that no source class can take on one of the app's own classes (tl-tip, r-galilee, p-heading ...).
// A class that is not kept only loses its styling; the text inside is always kept.
const CLASS_EXACT = new Set([
  // ESV HTML
  'verse', 'verse-num', 'chapter-num', 'woc', 'text', 'line', 'indent', 'block-indent', 'small-caps',
  'divine-name', 'extra_text', 'footnote', 'footnotes', 'heading', 'selah', 'begin-line-group', 'end-line-group',
  // USX / USFM character and paragraph styles (API.Bible)
  'v', 'c', 'wj', 'nd', 'sc', 'add', 'qt', 'qs', 'qac', 'bk', 'pn', 'png', 'ord', 'sig', 'it', 'bd', 'bdit', 'em',
  'no', 'k', 'tl', 'w', 'wg', 'wh', 'wa', 'ior', 'iqt', 'dc', 'rq', 'xt', 'x', 'xo', 'xq', 'f', 'fe', 'fr', 'ft',
  'fq', 'fqa', 'fk', 'fl', 'fp', 'fv', 'fm', 'fw', 'ca', 'va', 'vp', 'cl', 'cp', 'cd', 'r', 'd', 'sp', 'sd',
  'nb', 'pc', 'pm', 'pmo', 'pmc', 'pmr', 'pr', 'mi', 'm', 'b', 'p', 'po', 'cls', 'q', 'qr', 'qc', 'qa', 's', 'ms',
  'mr', 'sr', 'li', 'lh', 'lf', 'lim', 'pi', 'ph', 'chapter', 'label', 'lit',
]);
// Numbered forms: q1, s2, li3, pi1, ms1, mt1, qm2, ph1, lim1, sd2; ESV indent-2, line-2.
const CLASS_NUMBERED = /^(?:(?:q|qm|s|ms|mt|li|lim|pi|ph|sd)\d{1,2}|(?:indent|line|block-indent)-\d{1,2})$/;
const LANG_RE = /^[A-Za-z]{2,3}(?:-[A-Za-z0-9]{1,8}){0,3}$/;

function classAllowed(token) {
  return CLASS_EXACT.has(token) || CLASS_NUMBERED.test(token);
}

// Elements that are not kept but stand for a block: rebuilt as a plain <div> so that their text
// does not run into the next element's text (no characters are added).
const BLOCK_AS_DIV = new Set(['li', 'ul', 'ol', 'dl', 'dt', 'dd', 'table', 'thead', 'tbody', 'tfoot', 'tr',
  'td', 'th', 'caption', 'blockquote', 'section', 'article', 'header', 'footer', 'aside', 'nav', 'main',
  'figure', 'figcaption', 'address', 'pre', 'h1', 'h5', 'h6', 'center', 'fieldset', 'details', 'summary',
  'template', 'noscript', 'title', 'body', 'html']);

/** Parse an HTML string into an inert Document. */
function parseInert(html, doc) {
  const win = doc.defaultView;
  if (win && typeof win.DOMParser === 'function') {
    return new win.DOMParser().parseFromString(String(html), 'text/html');
  }
  if (typeof DOMParser === 'function') return new DOMParser().parseFromString(String(html), 'text/html');
  const inert = doc.implementation.createHTMLDocument('');
  inert.body.innerHTML = String(html); // inert document: nothing executes
  return inert;
}

function hasPassageText(node) {
  for (let c = node.firstChild; c; c = c.nextSibling) {
    if (c.nodeType === 3) { if (/\S/.test(c.nodeValue)) return true; }
    else if (c.nodeType === 1 && !DROP_WITH_CONTENT.has(c.localName) && hasPassageText(c)) return true;
  }
  return false;
}

function copyAttributes(src, dst) {
  const tag = src.localName;
  const cls = src.getAttribute('class');
  if (cls) {
    const kept = cls.split(/\s+/).filter((t) => t && classAllowed(t));
    if (kept.length) dst.setAttribute('class', kept.join(' '));
  }
  const lang = src.getAttribute('lang');
  if (lang && LANG_RE.test(lang)) dst.setAttribute('lang', lang);
  const dir = src.getAttribute('dir');
  if (dir && /^(ltr|rtl|auto)$/i.test(dir)) dst.setAttribute('dir', dir.toLowerCase());
  if (tag === 'a') {
    const href = (src.getAttribute('href') || '').trim();
    let ok = false;
    try { ok = new URL(href).protocol === 'https:'; } catch { ok = false; }
    if (ok) {
      dst.setAttribute('href', href);
      dst.setAttribute('rel', 'noopener noreferrer');
    }
  }
}

function copyChildren(srcParent, dstParent, doc) {
  // <template> keeps its parsed children in .content, not in its child list.
  const from = srcParent.localName === 'template' && srcParent.content ? srcParent.content : srcParent;
  for (let c = from.firstChild; c; c = c.nextSibling) copyNode(c, dstParent, doc);
}

function copyNode(node, dstParent, doc) {
  if (node.nodeType === 3) { dstParent.appendChild(doc.createTextNode(node.nodeValue)); return; }
  if (node.nodeType !== 1) return; // comments, PIs, doctype
  const tag = node.localName;
  if (node.namespaceURI && node.namespaceURI !== 'http://www.w3.org/1999/xhtml') {
    // SVG / MathML: never rebuilt as elements; keep their text only
    if (tag === 'script' || tag === 'style') return;
    copyChildren(node, dstParent, doc);
    return;
  }
  if (DROP_WITH_CONTENT.has(tag)) return;
  if (DROP_UNLESS_TEXT.has(tag)) {
    if (hasPassageText(node)) copyChildren(node, dstParent, doc);
    return;
  }
  if (!ALLOWED_TAGS.has(tag)) {
    if (BLOCK_AS_DIV.has(tag)) {
      const box = doc.createElement('div');
      copyChildren(node, box, doc);
      if (box.firstChild) dstParent.appendChild(box);
    } else copyChildren(node, dstParent, doc);
    return;
  }
  const out = doc.createElement(tag);
  copyAttributes(node, out);
  if (tag !== 'br') copyChildren(node, out, doc);
  dstParent.appendChild(out);
}

/** Sanitise passage HTML into a DocumentFragment owned by `doc`. */
export function sanitizePassageHtml(html, doc = globalThis.document) {
  const parsed = parseInert(html, doc);
  const frag = doc.createDocumentFragment();
  // The HTML parser moves some leading elements (e.g. <title>) into <head>: keep any text they carry.
  if (parsed.head && hasPassageText(parsed.head)) copyNode(parsed.head, frag, doc);
  copyChildren(parsed.body, frag, doc);
  return frag;
}

/**
 * Whitespace-separated words of the text a reader would see in an HTML string or DOM node.
 * script/style content is not passage text and is skipped. Used for fidelity tests.
 */
export function visibleWords(nodeOrHtml, doc = globalThis.document) {
  let root = nodeOrHtml;
  if (typeof nodeOrHtml === 'string') root = parseInert(nodeOrHtml, doc).documentElement; // head and body
  let text = '';
  const walk = (n) => {
    const from = n.localName === 'template' && n.content ? n.content : n;
    for (let c = from.firstChild; c; c = c.nextSibling) {
      if (c.nodeType === 3) text += c.nodeValue;
      else if (c.nodeType === 1 && !DROP_WITH_CONTENT.has(c.localName)) {
        // Inline elements join their text; block elements are word boundaries (as on screen).
        const block = c.localName === 'br' || c.localName === 'div' || c.localName === 'p' || /^h[1-6]$/.test(c.localName)
          || BLOCK_AS_DIV.has(c.localName);
        if (block) text += ' ';
        walk(c);
        if (block) text += ' ';
      }
    }
  };
  walk(root);
  return text.split(/\s+/).filter(Boolean);
}
