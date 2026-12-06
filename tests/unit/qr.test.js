import test from 'node:test';
import assert from 'node:assert/strict';
import jsQR from 'jsqr';
import { qrMatrix, qrSvg, capacityBytes } from '../../js/qr.js';

/** Rasterise the module matrix to RGBA (white quiet zone, black modules). */
function raster(modules, size, margin = 4, scale = 4) {
  const dim = (size + margin * 2) * scale;
  const data = new Uint8ClampedArray(dim * dim * 4).fill(255);
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    if (!modules[y][x]) continue;
    for (let dy = 0; dy < scale; dy++) for (let dx = 0; dx < scale; dx++) {
      const o = (((y + margin) * scale + dy) * dim + (x + margin) * scale + dx) * 4;
      data[o] = data[o + 1] = data[o + 2] = 0;
    }
  }
  return { data, dim };
}

function decode(text) {
  const { modules, size, version } = qrMatrix(text);
  const { data, dim } = raster(modules, size);
  const code = jsQR(data, dim, dim);
  assert.ok(code, `jsQR failed to decode (version ${version}, ${text.length} chars)`);
  return { bytes: Buffer.from(code.binaryData), version };
}

test('capacities rise with version and total codewords are consistent', () => {
  for (let v = 2; v <= 15; v++) assert.ok(capacityBytes(v) > capacityBytes(v - 1));
  assert.equal(capacityBytes(1), 14); // known: version 1-M holds 14 bytes
});

test('every version 1-15 decodes (text sized to just fill the version)', () => {
  const seen = new Set();
  for (let v = 1; v <= 15; v++) {
    const n = capacityBytes(v);
    let s = '';
    for (let i = 0; i < n; i++) s += String.fromCharCode(33 + ((i * 7 + v) % 90));
    const r = decode(s);
    assert.equal(r.version, v);
    assert.equal(r.bytes.toString('utf8'), s);
    seen.add(r.version);
  }
  assert.equal(seen.size, 15);
});

test('assorted payloads decode, including Unicode and key-import URLs', () => {
  const samples = [
    'a', 'GHR-TEST-AB23', 'https://example.org/#/import-keys/eyJlc3YiOiJmYWtlIn0',
    'Ünïcödé ✓ 日本語', '😀 emoji', '#/import-keys/' + 'A'.repeat(180),
  ];
  for (let i = 0; i < 30; i++) samples.push(`sample ${i} ` + 'xyz'.repeat(i * 3));
  for (const s of samples) assert.equal(decode(s).bytes.toString('utf8'), s);
});

test('too long input throws', () => {
  assert.throws(() => qrMatrix('x'.repeat(capacityBytes(15) + 1)), RangeError);
});

test('svg output is well formed and decodes when rasterised from its path', () => {
  const svg = qrSvg('GHR-TEST-AB23', { margin: 4, scale: 4, title: 'Invite' });
  assert.match(svg, /^<svg [^>]*viewBox="0 0 (\d+) \1"/);
  assert.ok(svg.includes('aria-label="Invite"'));
  assert.ok(!/<script|on\w+=/i.test(svg));
  const m = /viewBox="0 0 (\d+) /.exec(svg);
  const dim = Number(m[1]);
  const { size, modules } = qrMatrix('GHR-TEST-AB23');
  assert.equal(dim, size + 8);
  // rebuild the matrix from the path commands and compare
  const rebuilt = Array.from({ length: size }, () => new Array(size).fill(false));
  for (const [, x, y, run] of svg.matchAll(/M(\d+) (\d+)h(\d+)v1h-\d+z/g)) {
    for (let k = 0; k < Number(run); k++) rebuilt[Number(y) - 4][Number(x) - 4 + k] = true;
  }
  assert.deepEqual(rebuilt, modules);
});
