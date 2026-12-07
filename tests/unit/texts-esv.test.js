import test from 'node:test';
import assert from 'node:assert/strict';
import { JSDOM } from 'jsdom';
import { esvPassage, esvTestKey, esvUsage } from '../../js/texts/esv.js';
import { VerseLRU, createThrottle, memoryStorage, UsageStore, keyFingerprint } from '../../js/texts/cache.js';

const doc = new JSDOM('<!doctype html><body></body>').window.document;
const KEY = 'fixture-key-not-a-real-key';

function setup(over = {}) {
  const calls = [];
  const clock = { t: 1_800_000_000_000 };
  const base = {
    fetch: async (url, init) => { calls.push({ url, init }); return over.respond ? over.respond(url, init) : ok(); },
    storage: memoryStorage(), doc, now: () => clock.t,
    throttle: createThrottle({ minGapMs: 0 }), cache: new VerseLRU(500),
  };
  return { calls, clock, opts: { ...base, ...over.opts } };
}
const reply = (status, json) => ({ status, ok: status >= 200 && status < 300, json: async () => json });
const ok = (canonical = 'Matthew 14:13–21', html = '<p><b class="verse-num">1</b> [fixture 14:13] (ESV)</p>') =>
  reply(200, { passages: [html], passage_meta: [{ canonical }] });

test('success: header, query params, sanitised fragment, canonical returned', async () => {
  const { calls, opts } = setup();
  const r = await esvPassage(KEY, 'matt', ['14:13-21'], { ...opts, verseNumbers: false, headings: true, footnotes: false });
  assert.equal(r.ok, true);
  assert.equal(r.kind, 'html');
  assert.equal(r.fragments.length, 1);
  assert.equal(r.fragments[0].range, '14:13-21');
  assert.match(r.fragments[0].fragment.textContent, /\[fixture 14:13\] \(ESV\)/);
  assert.equal(r.link, 'https://www.esv.org');
  assert.equal(calls.length, 1);
  assert.equal(calls[0].init.headers.Authorization, `Token ${KEY}`);
  const u = new URL(calls[0].url);
  assert.equal(u.origin, 'https://api.esv.org');
  assert.equal(u.searchParams.get('q'), 'Matthew 14:13-21');
  assert.equal(u.searchParams.get('include-verse-numbers'), 'false');
  assert.equal(u.searchParams.get('include-headings'), 'true');
  assert.equal(u.searchParams.get('include-footnotes'), 'false');
  assert.equal(u.searchParams.get('include-short-copyright'), 'true');
  assert.equal(u.searchParams.get('include-passage-references'), 'false');
});

test('several ranges in one query', async () => {
  const { calls, opts } = setup({ respond: () => reply(200, {
    passages: ['<p>[fixture a]</p>', '<p>[fixture b]</p>'], passage_meta: [{ canonical: 'Matthew 14:13–21' }, { canonical: 'Matthew 15:1' }] }) });
  const r = await esvPassage(KEY, 'matt', ['14:13-21', '15:1'], opts);
  assert.equal(r.ok, true);
  assert.equal(new URL(calls[0].url).searchParams.get('q'), 'Matthew 14:13-21; Matthew 15:1');
  assert.equal(r.fragments.length, 2);
});

test('errors: missing key, 401, 403 -> bad-key, 429 -> rate, 500 -> server, offline', async () => {
  assert.equal((await esvPassage('', 'matt', ['14:13-21'], setup().opts)).code, 'missing-key');
  for (const [status, code] of [[401, 'bad-key'], [403, 'bad-key'], [429, 'rate'], [500, 'server'], [404, 'not-found']]) {
    const { opts } = setup({ respond: () => reply(status, {}) });
    const r = await esvPassage(KEY, 'matt', ['14:13-21'], opts);
    assert.equal(r.ok, false);
    assert.equal(r.code, code, `status ${status}`);
    assert.equal(r.messageKey, `error.${code}`);
  }
  // A failed request is "offline" only when the browser says it is offline. Online, it is most likely a refused
  // key: Crossway's 401/403 carry no CORS headers, so the browser cannot read them (checked 2026-12-06).
  const thrower = () => { throw new TypeError('Failed to fetch'); };
  const off = setup({ respond: thrower }).opts;
  assert.equal((await esvPassage(KEY, 'matt', ['14:13-21'], { ...off, online: false })).code, 'offline');
  const on = setup({ respond: thrower }).opts;
  const r = await esvPassage(KEY, 'matt', ['14:13-21'], { ...on, online: true });
  assert.equal(r.code, 'esv-no-answer');
  assert.equal(r.messageKey, 'error.esv-no-answer');
  const t = await esvTestKey(KEY, { ...setup({ respond: thrower }).opts, online: true });
  assert.deepEqual(t, { ok: false, messageKey: 'error.esv-no-answer' });
});

test('canonical mismatch returns no text', async () => {
  for (const respond of [
    () => ok('Matthew 14:13–22'),
    () => ok('Mark 14:13–21'),
    () => reply(200, { passages: [], passage_meta: [] }),
    () => reply(200, { passages: ['<p>[fixture x]</p>', '<p>[fixture y]</p>'], passage_meta: [{ canonical: 'Matthew 14:13–21' }] }),
  ]) {
    const r = await esvPassage(KEY, 'matt', ['14:13-21'], setup({ respond }).opts);
    assert.equal(r.ok, false);
    assert.equal(r.code, 'mismatch');
    assert.equal('fragments' in r, false);
    assert.equal(JSON.stringify(r).includes('fixture'), false);
  }
});

test('invalid ranges and over-500-verse requests are refused without a request', async () => {
  const { calls, opts } = setup();
  assert.equal((await esvPassage(KEY, 'matt', ['99:1'], opts)).code, 'not-found');
  const big = await esvPassage(KEY, 'matt', ['1:1-28:20'], opts);
  assert.equal(big.code, 'unavailable');
  assert.equal(calls.length, 0);
});

test('cache: repeated request is served from memory', async () => {
  const { calls, opts } = setup();
  await esvPassage(KEY, 'matt', ['14:13-21'], opts);
  const again = await esvPassage(KEY, 'matt', ['14:13-21'], opts);
  assert.equal(again.ok, true);
  assert.equal(calls.length, 1);
  await esvPassage(KEY, 'matt', ['14:13-21'], { ...opts, headings: false }); // different options -> new request
  assert.equal(calls.length, 2);
});

test('usage: refuses before exceeding 60/min, 1000/h, 5000/day; counters persist', async () => {
  const { calls, clock, opts } = setup();
  const nowS = Math.floor(clock.t / 1000);
  const fp = keyFingerprint(KEY);
  const seed = (ts) => opts.storage.setItem('ghr.usage', JSON.stringify({ v: 1, esv: { [fp]: ts }, apiBible: {} }));

  seed(Array.from({ length: 60 }, (_, i) => nowS - i));
  let r = await esvPassage(KEY, 'matt', ['14:13-21'], opts);
  assert.equal(r.code, 'rate');
  assert.match(r.detail, /minute/);
  assert.equal(calls.length, 0);

  seed(Array.from({ length: 1000 }, (_, i) => nowS - 61 - i)); // older than a minute, within the hour
  r = await esvPassage(KEY, 'matt', ['14:13-21'], opts);
  assert.equal(r.code, 'rate'); assert.match(r.detail, /hour/);

  seed(Array.from({ length: 5000 }, (_, i) => nowS - 3601 - (i % 80000)));
  r = await esvPassage(KEY, 'matt', ['14:13-21'], opts);
  assert.equal(r.code, 'rate'); assert.match(r.detail, /day/);
  assert.equal(calls.length, 0);

  seed([]);
  r = await esvPassage(KEY, 'matt', ['14:13-21'], opts);
  assert.equal(r.ok, true);
  const u = esvUsage(KEY, opts);
  assert.deepEqual([u.minute, u.hour, u.day], [1, 1, 1]);
  assert.deepEqual(u.limits, { minute: 60, hour: 1000, day: 5000 });
  assert.equal(new UsageStore(opts.storage, opts.now).esvCounts().day, 1);
  clock.t += 61_000;
  assert.equal(esvUsage(KEY, opts).minute, 0);
});

test('throttle: serial and at least 1100 ms apart (fake clock)', async () => {
  let now = 0; const log = [];
  const th = createThrottle({ minGapMs: 1100, now: () => now, sleep: async (ms) => { now += ms; } });
  const a = th.run(async () => { log.push(now); await null; });
  const b = th.run(async () => { log.push(now); });
  const c = th.run(async () => { log.push(now); });
  await Promise.all([a, b, c]);
  assert.deepEqual(log, [0, 1100, 2200]);
});

test('esvTestKey', async () => {
  assert.equal((await esvTestKey(KEY, setup().opts)).ok, true);
  assert.equal((await esvTestKey(KEY, setup({ respond: () => reply(401, {}) }).opts)).messageKey, 'error.bad-key');
  assert.equal((await esvTestKey('', setup().opts)).messageKey, 'error.missing-key');
});

test('VerseLRU: eviction at 500 verses, recency, oversize, expiry', () => {
  const c = new VerseLRU(500);
  for (let i = 0; i < 10; i++) c.set(`k${i}`, i, 60);
  assert.equal(c.verses, 480);            // k0..k7 fit (8 x 60 = 480); k8 pushes out k0
  assert.equal(c.get('k0'), undefined); assert.equal(c.get('k1'), undefined);
  assert.equal(c.get('k9'), 9);
  c.get('k2');                             // k2 becomes most recent
  c.set('big', 'b', 100);
  assert.ok(c.verses <= 500);
  assert.equal(c.get('k2'), 2);
  assert.equal(c.get('k3'), undefined);
  assert.equal(c.set('huge', 'h', 501), false);
  assert.equal(c.get('huge'), undefined);
  let t = 0; const e = new VerseLRU(500, 1000, () => t);
  e.set('a', 1, 1); t = 999; assert.equal(e.get('a'), 1); t = 2000; assert.equal(e.get('a'), undefined);
  assert.equal(e.verses, 0);
});
