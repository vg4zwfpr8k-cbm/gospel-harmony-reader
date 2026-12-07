import test from 'node:test';
import assert from 'node:assert/strict';
import { JSDOM } from 'jsdom';
import { abListBibles, abPassage, abTestKey, abUsage, matchBible, abSelectionsStale, abRefreshSelections, AB_META_MAX_AGE_MS } from '../../js/texts/apibible.js';
import { VerseLRU, memoryStorage, keyFingerprint } from '../../js/texts/cache.js';

const doc = new JSDOM('<!doctype html><body></body>').window.document;
const KEY = 'fixture-ab-key';
const reply = (status, json) => ({ status, ok: status >= 200 && status < 300, json: async () => json });

function setup(respond, extra = {}) {
  const calls = [];
  const opts = {
    fetch: async (url, init) => {
      calls.push({ url: String(url), init });
      if (String(url).startsWith('https://fums.api.bible/')) return reply(200, {});
      return respond(String(url), init);
    },
    storage: memoryStorage(), doc, cache: new VerseLRU(500, 1000 * 3600), sessionId: 'sess1234', now: () => Date.UTC(2026, 11, 6),
    ...extra,
  };
  return { calls, opts };
}
const passage = (id = 'MAT.14.13-MAT.14.21', bibleId = 'bible-1') => reply(200, {
  data: { id, bibleId, reference: 'Fixture ref', content: '<p class="p"><span class="v">13</span>[fixture 14:13]</p>', copyright: 'Fixture copyright text' },
  meta: { fumsToken: 'TOKEN123' },
});

test('abListBibles: only approved translations are selectable', async () => {
  const bibles = { data: [
    { id: 'a', abbreviation: 'NASB1995', name: 'x', language: { name: 'English' } },
    { id: 'b', abbreviation: 'NIV', name: 'y' },
    { id: 'c', abbreviation: 'KJV', name: 'z' },
    { id: 'd', abbreviation: 'NBLA', name: 'w' },
  ] };
  const { calls, opts } = setup(() => reply(200, bibles), { isPublished: (k) => k !== 'log:NIV (Biblica)' });
  const r = await abListBibles(KEY, opts);
  assert.equal(r.ok, true);
  const by = Object.fromEntries(r.bibles.map((b) => [b.id, b]));
  assert.equal(by.a.selectable, true); assert.equal(by.a.translationId, 'nasb');
  assert.equal(by.b.selectable, false); assert.equal(by.b.reason, 'not-approved');
  assert.equal(by.c.selectable, false); assert.equal(by.c.reason, 'not-reviewed'); assert.equal(by.c.translationId, null);
  assert.equal(by.d.translationId, 'lbla-nbla');
  assert.equal(calls[0].init.headers['api-key'], KEY);
  assert.match(calls[0].url, /\/bibles\?include-full-details=true$/);
});

test('matchBible respects available:false', () => {
  const t = [{ id: 'x', source: 'api-bible', apiBibleMatch: /^X/, reviewKey: 'log:X', available: false }];
  assert.equal(matchBible({ abbreviation: 'XYZ' }, t, () => true).selectable, false);
});

// API.Bible's sign-up lists "New American Standard Bible - 2020 (NASB20)" and "- 1995 (NASB)" (2026-12-06).
test('matchBible: both NASB editions map to the NASB entry; other abbreviations do not', () => {
  for (const a of ['NASB', 'NASB20', 'NASB2020', 'NASB95', 'NASB1995', 'nasb20']) {
    assert.equal(matchBible({ abbreviation: a }, undefined, () => true)?.translationId, 'nasb', a);
  }
  for (const a of ['NASB2', 'NASB77', 'NASBX', 'LSB']) assert.equal(matchBible({ abbreviation: a }, undefined, () => true), null, a);
  assert.equal(matchBible({ abbreviation: 'NIV' }, undefined, () => true)?.translationId, 'niv');
});

test('abPassage success: URL, copyright, sanitised fragment, FUMS beacon', async () => {
  const { calls, opts } = setup(() => passage());
  const r = await abPassage(KEY, 'bible-1', 'matt', '14:13-21', { ...opts, verseNumbers: true, headings: false, footnotes: true });
  assert.equal(r.ok, true);
  assert.equal(r.notice, 'Fixture copyright text');
  assert.equal(r.link, 'https://api.bible');
  assert.equal(r.fragments[0].canonical, 'Fixture ref');
  assert.match(r.fragments[0].fragment.textContent, /\[fixture 14:13\]/);
  const u = new URL(calls[0].url);
  assert.equal(u.pathname, '/v1/bibles/bible-1/passages/MAT.14.13-MAT.14.21');
  assert.equal(u.searchParams.get('content-type'), 'html');
  assert.equal(u.searchParams.get('include-notes'), 'true');
  assert.equal(u.searchParams.get('include-titles'), 'false');
  assert.equal(u.searchParams.get('include-verse-spans'), 'false');
  assert.equal(u.searchParams.get('include-chapter-numbers'), 'false');
  const f = calls.find((c) => c.url.startsWith('https://fums.api.bible/f3'));
  assert.ok(f, 'FUMS beacon sent');
  const fu = new URL(f.url);
  assert.equal(fu.searchParams.get('t'), 'TOKEN123');
  assert.equal(fu.searchParams.get('sId'), 'sess1234');
  assert.match(fu.searchParams.get('dId'), /^[0-9a-f]{32}$/);
  assert.equal(f.init.mode, 'no-cors');
  assert.equal(f.init.credentials, 'omit');
  assert.equal(opts.storage.getItem('ghr.device'), fu.searchParams.get('dId'));
});

test('cache hit makes no API request but still reports the display to FUMS', async () => {
  const { calls, opts } = setup(() => passage());
  await abPassage(KEY, 'bible-1', 'matt', '14:13-21', opts);
  await abPassage(KEY, 'bible-1', 'matt', '14:13-21', opts);
  assert.equal(calls.filter((c) => c.url.includes('rest.api.bible')).length, 1);
  assert.equal(calls.filter((c) => c.url.startsWith('https://fums.api.bible')).length, 2);
});

test('errors: 401 bad-key, 403 bad-key, 429 rate, 404 not-found, 500 server, offline', async () => {
  for (const [status, code] of [[401, 'bad-key'], [403, 'bad-key'], [429, 'rate'], [404, 'not-found'], [500, 'server']]) {
    const { opts } = setup(() => reply(status, {}));
    assert.equal((await abPassage(KEY, 'bible-1', 'matt', '14:13-21', opts)).code, code);
  }
  const { opts } = setup(() => { throw new TypeError('Failed to fetch'); });
  assert.equal((await abPassage(KEY, 'bible-1', 'matt', '14:13-21', opts)).code, 'offline');
  assert.equal((await abPassage('', 'bible-1', 'matt', '14:13-21', opts)).code, 'missing-key');
});

test('id mismatch returns no text and sends no FUMS beacon', async () => {
  for (const respond of [() => passage('MAT.14.13-MAT.14.22'), () => passage('MAT.14.13-MAT.14.21', 'other-bible'), () => reply(200, { data: null })]) {
    const { calls, opts } = setup(respond);
    const r = await abPassage(KEY, 'bible-1', 'matt', '14:13-21', opts);
    assert.equal(r.ok, false); assert.equal(r.code, 'mismatch'); assert.equal('fragments' in r, false);
    assert.equal(calls.some((c) => c.url.startsWith('https://fums')), false);
  }
});

test('monthly usage counter: counts, resets next month, refuses at 5000', async () => {
  const { calls, opts } = setup(() => passage());
  await abPassage(KEY, 'bible-1', 'matt', '14:13-21', opts);
  assert.deepEqual(abUsage(KEY, opts), { month: 1, limit: 5000 });
  opts.storage.setItem('ghr.usage', JSON.stringify({ v: 1, esv: {}, apiBible: { [keyFingerprint(KEY)]: { month: '2026-12', n: 5000 } } }));
  const r = await abPassage(KEY, 'bible-1', 'mark', '1:9-11', opts);
  assert.equal(r.code, 'quota');
  assert.equal(calls.filter((c) => c.url.includes('rest.api.bible')).length, 1);
  assert.equal(abUsage(KEY, { ...opts, now: () => Date.UTC(2027, 0, 2) }).month, 0);
});

test('abTestKey', async () => {
  assert.equal((await abTestKey(KEY, setup(() => reply(200, { data: [] })).opts)).ok, true);
  assert.equal((await abTestKey(KEY, setup(() => reply(401, {})).opts)).messageKey, 'error.bad-key');
});

test('abSelectionsStale: missing or old fetchedAt is stale', () => {
  const now = Date.UTC(2026, 11, 6);
  assert.equal(abSelectionsStale([], now), false);
  assert.equal(abSelectionsStale([{ bibleId: 'a' }], now), true);
  assert.equal(abSelectionsStale([{ bibleId: 'a', fetchedAt: now - AB_META_MAX_AGE_MS + 1000 }], now), false);
  assert.equal(abSelectionsStale([{ bibleId: 'a', fetchedAt: now - AB_META_MAX_AGE_MS - 1000 }], now), true);
});

test('abRefreshSelections: copyright replaced, fetchedAt set, unapproved Bibles dropped, missing ones kept', async () => {
  const bibles = { data: [
    { id: 'a', abbreviation: 'NASB1995', name: 'Fixture A', copyright: 'Fixture notice A (new)' },
    { id: 'b', abbreviation: 'NIV', name: 'Fixture B', copyright: 'Fixture notice B' },
  ] };
  const { calls, opts } = setup(() => reply(200, bibles), { isPublished: (k) => k !== 'log:NIV (Biblica)' });
  const saved = [
    { bibleId: 'a', translationId: 'nasb', abbr: 'NASB1995', name: 'old', copyright: 'Fixture notice A (old)' },
    { bibleId: 'b', translationId: 'niv', abbr: 'NIV', name: 'old', copyright: 'old' },
    { bibleId: 'gone', translationId: 'lbla-nbla', abbr: 'NBLA', name: 'old', copyright: 'old' },
  ];
  const r = await abRefreshSelections(KEY, saved, opts);
  assert.equal(r.ok, true);
  assert.equal(calls.length, 1);
  assert.deepEqual(r.bibles, [
    { bibleId: 'a', translationId: 'nasb', abbr: 'NASB1995', name: 'Fixture A', copyright: 'Fixture notice A (new)', fetchedAt: Date.UTC(2026, 11, 6) },
    saved[2], // missing from this answer: kept unchanged (no fetchedAt), checked again next time
  ]);
  assert.deepEqual(r.dropped, ['NIV']);
  assert.deepEqual(r.missing, ['NBLA']);
  const none = await abRefreshSelections('', saved, opts);
  assert.equal(none.bibles, saved);
  const failed = await abRefreshSelections(KEY, saved, setup(() => reply(401, {})).opts);
  assert.equal(failed.ok, false);
});
