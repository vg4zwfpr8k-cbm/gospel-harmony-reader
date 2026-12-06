import test from 'node:test';
import assert from 'node:assert/strict';
import { JSDOM } from 'jsdom';
import { sanitizePassageHtml, visibleWords } from '../../js/sanitize.js';

const dom = new JSDOM('<!doctype html><html><body></body></html>');
const doc = dom.window.document;
const run = (html) => sanitizePassageHtml(html, doc);
const holder = (frag) => { const d = doc.createElement('div'); d.appendChild(frag); return d; };
const ALLOWED = new Set(['p', 'span', 'b', 'i', 'em', 'strong', 'sup', 'sub', 'br', 'h2', 'h3', 'h4', 'small', 'a', 'div']);

function assertSafe(root) {
  for (const e of root.querySelectorAll('*')) {
    assert.ok(ALLOWED.has(e.localName), `element ${e.localName} not allowed`);
    for (const a of e.attributes) {
      assert.ok(['class', 'lang', 'dir', 'href', 'rel'].includes(a.name), `attribute ${a.name}`);
      assert.ok(!/^on/i.test(a.name));
    }
    if (e.hasAttribute('href')) assert.match(e.getAttribute('href'), /^https:/);
  }
}

test('keeps every word, strips nasty attributes', () => {
  const html = '<div class="passage" id="x" data-a="1" onclick="alert(1)" style="color:red">'
    + '<h2 class="heading" onmouseover="x()">[fixture heading]</h2>'
    + '<p class="p" onclick="bad()"><span class="verse-num" id="v1">1</span> [fixture 1:1] <b onfocus="y()">alpha</b> <i>beta</i>'
    + '<sup class="footnote"><a href="#f1" onclick="z()">(1)</a></sup></p>'
    + '<blink>[fixture blink]</blink><font color="red">[fixture font]</font><custom-el>[fixture custom]</custom-el></div>';
  const out = holder(run(html));
  assert.deepEqual(visibleWords(out, doc), visibleWords(html, doc));
  assertSafe(out);
  assert.equal(out.querySelector('[onclick]'), null);
  assert.equal(out.querySelector('[style]'), null);
  assert.equal(out.querySelector('[id]'), null);
  assert.ok(out.querySelector('.verse-num'));
  assert.equal(out.querySelector('a').hasAttribute('href'), false); // "#f1" is not https
});

test('XSS payloads are neutralised', () => {
  const payloads = [
    '<script>alert(1)</script><p>[fixture a]</p>',
    '<img src=x onerror="alert(1)"><p>[fixture b]</p>',
    '<a href="javascript:alert(1)">[fixture c]</a>',
    '<a href=" JaVaScRiPt:alert(1)">[fixture d]</a>',
    '<a href="data:text/html,<script>alert(1)</script>">[fixture e]</a>',
    '<a href="http://example.org/">[fixture f]</a>',
    '<svg onload="alert(1)"><script>alert(2)</script><text>[fixture g]</text></svg>',
    '<math><mtext>[fixture h]</mtext></math>',
    '<style>p{background:url(javascript:alert(1))}</style><p>[fixture i]</p>',
    '<iframe src="https://example.org" srcdoc="<script>alert(1)</script>"></iframe><p>[fixture j]</p>',
    '<iframe>[fixture k]</iframe>',
    '<object data="x.swf"><param name="a" value="b"><p>[fixture l]</p></object>',
    '<embed src="x.swf">',
    '<noscript><p title="</noscript><img src=x onerror=alert(1)>">[fixture m]</p></noscript>',
    '<form action="https://evil.example"><input name=a><button>[fixture n]</button></form>',
    '<p onclick="alert(1)" onmouseover=alert(2) class="woc x onclick">[fixture o]</p>',
    '<!-- comment [not text] --><p>[fixture p]</p>',
    '<div dir="rtl" lang="en-US" lang2="x">[fixture q]</div>',
    '<base href="https://evil.example/"><link rel="stylesheet" href="https://evil.example/x.css"><p>[fixture r]</p>',
    '<meta http-equiv="refresh" content="0;url=https://evil.example"><p>[fixture s]</p>',
  ];
  for (const html of payloads) {
    const out = holder(run(html));
    assertSafe(out);
    assert.deepEqual(visibleWords(out, doc), visibleWords(html, doc), html);
    assert.equal(out.querySelectorAll('script,style,iframe,object,embed,img,svg,form,input,link,meta,base').length, 0, html);
  }
});

test('https links keep href with rel; others lose it', () => {
  const out = holder(run('<a href="https://www.esv.org/x">[fixture l]</a><a href="http://a.example">[fixture m]</a>'));
  const [a, b] = out.querySelectorAll('a');
  assert.equal(a.getAttribute('href'), 'https://www.esv.org/x');
  assert.match(a.getAttribute('rel'), /noopener/);
  assert.equal(b.hasAttribute('href'), false);
});

test('script and style content is not passage text; iframe/object with no text is dropped', () => {
  const html = '<script>var q = "[fixture-script]";</script><style>.a{}</style><iframe></iframe><p>[fixture only]</p>';
  const out = holder(run(html));
  assert.deepEqual(visibleWords(out, doc), ['[fixture', 'only]']);
  assert.equal(out.textContent.includes('fixture-script'), false);
});

test('text is preserved exactly, including odd Unicode and whitespace', () => {
  const text = '[fixture “quote” — dash nbsp  double  space & < > 1:1]';
  const p = doc.createElement('p');
  p.textContent = text;
  const out = holder(run(p.outerHTML));
  assert.equal(out.querySelector('p').textContent, text);
});

test('class names: exact source names kept, the app\'s own class names dropped', () => {
  const html = '<p class="q1 woc divine-name nd sc small-caps indent-2 tl-tip r-galilee p-heading ghr-map__place verse-num"><span class="tl s2 x-anything">[fixture]</span></p>';
  const out = holder(run(html));
  assert.equal(out.querySelector('p').getAttribute('class'), 'q1 woc divine-name nd sc small-caps indent-2 verse-num');
  assert.equal(out.querySelector('span').getAttribute('class'), 'tl s2');
  assert.deepEqual(visibleWords(out, doc), ['[fixture]']);
});

test('unknown block elements keep a boundary; template and head text is kept', () => {
  const out = holder(run('<ul><li>[alpha]</li><li>[beta]</li></ul><table><tr><td>[gamma]</td><td>[delta]</td></tr></table>'));
  assertSafe(out);
  assert.deepEqual(visibleWords(out, doc), ['[alpha]', '[beta]', '[gamma]', '[delta]']);
  assert.equal(out.querySelectorAll('div').length >= 4, true, 'each list item and cell is its own block');
  const tpl = holder(run('<p>[one]</p><template><p>[two]</p></template>'));
  assert.deepEqual(visibleWords(tpl, doc), ['[one]', '[two]']);
  const head = holder(run('<title>[heading text]</title><p>[body text]</p>'));
  assert.deepEqual(visibleWords(head, doc), ['[heading', 'text]', '[body', 'text]']);
  assert.deepEqual(visibleWords('<title>[heading text]</title><p>[body text]</p>', doc), ['[heading', 'text]', '[body', 'text]']);
});
