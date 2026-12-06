import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { JSDOM } from 'jsdom';

const dom = new JSDOM('<!doctype html><body><div id="c"></div></body>');
globalThis.document = dom.window.document;
const { renderMap, project } = await import('../../js/ui/map.js');
const { renderPassionGrid } = await import('../../js/ui/passion.js');
const win = dom.window;
const key = (n, k) => n.dispatchEvent(new win.KeyboardEvent('keydown', { key: k, bubbles: true, cancelable: true }));

const regions = [{ id: 'galilee', name: { en: 'Galilee' } }, { id: 'judea', name: { en: 'Judea' } }, { id: 'perea', name: { en: 'Perea' } },
  { id: 'samaria', name: { en: 'Samaria' } }, { id: 'decapolis', name: { en: 'Decapolis' } }];
const places = [
  { id: 'p1', name: { en: 'Fixture Town A', es: 'Pueblo A' }, region: 'galilee', lat: 32.88, lon: 35.57 },
  { id: 'p2', name: { en: 'Fixture Town B' }, region: 'judea', lat: 31.78, lon: 35.22 },
  { id: 'p3', name: { en: 'Fixture Town C' }, region: 'perea', lat: 31.9, lon: 35.75 },
  { id: 'p4', name: { en: 'No Coordinates' }, region: 'none' },
];

test('map: every plotted place is a labelled focusable button; selection works by mouse and keyboard', () => {
  const c = document.getElementById('c');
  const picked = [];
  const api = renderMap(c, { places, regions, selectedPlaceId: 'p2', onSelectPlace: (id) => picked.push(id) });
  const buttons = [...c.querySelectorAll('[role="button"]')];
  assert.equal(buttons.length, 3); // p4 has no coordinates
  for (const b of buttons) {
    assert.equal(b.getAttribute('tabindex'), '0');
    assert.ok(b.getAttribute('aria-label'));
  }
  const byId = (id) => c.querySelector(`[data-place="${id}"]`);
  assert.match(byId('p1').getAttribute('aria-label'), /^Fixture Town A, Galilee$/);
  assert.equal(byId('p2').getAttribute('aria-pressed'), 'true');
  assert.match(byId('p2').getAttribute('aria-label'), /selected/);
  byId('p1').dispatchEvent(new win.MouseEvent('click', { bubbles: true }));
  assert.deepEqual(picked, ['p1']);
  assert.equal(byId('p1').getAttribute('aria-pressed'), 'true');
  assert.equal(byId('p2').getAttribute('aria-pressed'), 'false');
  key(byId('p3'), 'Enter');
  key(byId('p2'), ' ');
  assert.deepEqual(picked, ['p1', 'p3', 'p2']);
  api.select('p1');
  assert.equal(byId('p1').getAttribute('aria-pressed'), 'true');
  // language fallback
  renderMap(c, { places, regions, lang: 'es' });
  assert.match(c.querySelector('[data-place="p1"]').getAttribute('aria-label'), /^Pueblo A/);
  assert.match(c.querySelector('[data-place="p2"]').getAttribute('aria-label'), /^Fixture Town B/);
});

test('map: regions drawn, positions follow lat/lon, no inline style attribute, no script', () => {
  const c = document.getElementById('c');
  renderMap(c, { places, regions });
  for (const r of ['galilee', 'samaria', 'judea', 'perea', 'decapolis']) assert.ok(c.querySelector(`[data-region="${r}"]`), r);
  const north = project(35.5, 33.0)[1]; const south = project(35.5, 31.5)[1];
  assert.ok(north < south);
  assert.ok(project(34.9, 32)[0] < project(35.6, 32)[0]);
  assert.equal(c.querySelector('script'), null);
  assert.equal(c.querySelectorAll('[style]').length > 0, true); // set via the CSSOM (allowed), never via setAttribute('style')
  const src = fs.readFileSync(new URL('../../js/ui/map.js', import.meta.url), 'utf8');
  assert.equal(/innerHTML|insertAdjacentHTML|setAttribute\(\s*['"]style/.test(src), false);
});

const days = [['sun1', 1], ['mon', 2], ['tue', 3], ['wed', 4], ['thu', 5], ['fri', 6], ['sat', 7], ['sun2', 8]]
  .map(([id, order]) => ({ id, order, title: { en: `Day ${id}` } }));
const events = [
  { id: 'e1', number: 10, title: { en: 'Fixture one' }, passionDay: 'sun1' },
  { id: 'e2', number: 11, title: { en: 'Fixture two' }, passionDay: 'sun1' },
  { id: 'e3', number: 12, title: { en: 'Fixture three' }, passionDay: 'tue' },
  { id: 'e4', number: 3, title: { en: 'Not in passion week' }, passionDay: null },
];

test('passion grid: eight days in order, approximate marking, keyboard navigation, open callback', () => {
  const c = document.getElementById('c');
  const opened = [];
  renderPassionGrid(c, { events, days, currentEventId: 'e3', onOpenEvent: (id) => opened.push(id) });
  const cols = [...c.querySelectorAll('[data-day]')].map((d) => d.getAttribute('data-day'));
  assert.deepEqual(cols, ['sun1', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun2']);
  assert.match(c.textContent, /Approximate/);
  assert.equal(c.querySelectorAll('.ghr-passion__approx').length, 8);
  assert.equal(c.querySelector('[data-event="e4"]'), null);
  assert.equal(c.querySelector('[data-event="e3"]').getAttribute('aria-current'), 'true');
  const b1 = c.querySelector('[data-event="e1"]'); const b2 = c.querySelector('[data-event="e2"]'); const b3 = c.querySelector('[data-event="e3"]');
  b1.focus(); key(b1, 'ArrowDown'); assert.equal(document.activeElement, b2);
  key(b2, 'ArrowUp'); assert.equal(document.activeElement, b1);
  key(b1, 'ArrowRight'); assert.equal(document.activeElement, b3); // skips the empty Monday
  key(b3, 'ArrowLeft'); assert.equal(document.activeElement, b1);
  b2.dispatchEvent(new win.MouseEvent('click', { bubbles: true }));
  assert.deepEqual(opened, ['e2']);
  assert.match(c.querySelector('[data-day="mon"]').textContent, /No events placed/);
  assert.ok(c.querySelector('[data-day="sun1"] ul').getAttribute('aria-label').includes('approximate'));
});
