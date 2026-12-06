// qr.js - small QR Code encoder written for this app (no third-party code).
// Byte mode (UTF-8), error correction level M, versions 1-15, automatic mask selection,
// format and version information. Output: module matrix and an SVG string.
//
// Layout follows ISO/IEC 18004: finder + separator, timing, alignment, dark module,
// 15-bit format word (BCH 10 bits, xor 0x5412), 18-bit version word (v >= 7).

// Per-version Reed-Solomon structure for ECC M:
// [ecCodewordsPerBlock, group1Blocks, group1DataCodewords, group2Blocks, group2DataCodewords]
const EC_M = [
  null,
  [10, 1, 16, 0, 0], [16, 1, 28, 0, 0], [26, 1, 44, 0, 0], [18, 2, 32, 0, 0],
  [24, 2, 43, 0, 0], [16, 4, 27, 0, 0], [18, 4, 31, 0, 0], [22, 2, 38, 2, 39],
  [22, 3, 36, 2, 37], [26, 4, 43, 1, 44], [30, 1, 50, 4, 51], [22, 6, 36, 2, 37],
  [22, 8, 37, 1, 38], [24, 4, 40, 5, 41], [24, 5, 41, 5, 42],
];
export const MAX_VERSION = 15;

/** Number of data codewords at version v (ECC M). */
function dataCodewords(v) {
  const [, b1, d1, b2, d2] = EC_M[v];
  return b1 * d1 + b2 * d2;
}

/** Maximum number of UTF-8 bytes that fit at version v (byte mode, ECC M). */
export function capacityBytes(v) {
  const countBits = v <= 9 ? 8 : 16;
  return Math.floor((dataCodewords(v) * 8 - 4 - countBits) / 8);
}

// ---------- GF(256) / Reed-Solomon ----------
const EXP = new Uint8Array(512);
const LOG = new Uint8Array(256);
(() => {
  let x = 1;
  for (let i = 0; i < 255; i++) {
    EXP[i] = x; LOG[x] = i;
    x <<= 1; if (x & 0x100) x ^= 0x11d;
  }
  for (let i = 255; i < 512; i++) EXP[i] = EXP[i - 255];
})();
const gfMul = (a, b) => (a === 0 || b === 0 ? 0 : EXP[LOG[a] + LOG[b]]);

function rsGenerator(degree) {
  let poly = [1];
  for (let i = 0; i < degree; i++) {
    const next = new Array(poly.length + 1).fill(0);
    for (let j = 0; j < poly.length; j++) {
      next[j] ^= poly[j];
      next[j + 1] ^= gfMul(poly[j], EXP[i]);
    }
    poly = next;
  }
  return poly; // highest degree first, leading 1
}

function rsRemainder(data, degree) {
  const gen = rsGenerator(degree);
  const rem = new Array(degree).fill(0);
  for (const byte of data) {
    const factor = byte ^ rem.shift();
    rem.push(0);
    if (factor !== 0) for (let i = 0; i < degree; i++) rem[i] ^= gfMul(gen[i + 1], factor);
  }
  return rem;
}

// ---------- data encoding ----------
function chooseVersion(byteLen) {
  for (let v = 1; v <= MAX_VERSION; v++) if (byteLen <= capacityBytes(v)) return v;
  throw new RangeError(`QR: ${byteLen} bytes exceed version ${MAX_VERSION} capacity (${capacityBytes(MAX_VERSION)})`);
}

function buildCodewords(bytes, version) {
  const bits = [];
  const push = (value, len) => { for (let i = len - 1; i >= 0; i--) bits.push((value >>> i) & 1); };
  push(0b0100, 4);                       // byte mode
  push(bytes.length, version <= 9 ? 8 : 16);
  for (const b of bytes) push(b, 8);
  const capBits = dataCodewords(version) * 8;
  push(0, Math.min(4, capBits - bits.length)); // terminator
  while (bits.length % 8) bits.push(0);
  const data = [];
  for (let i = 0; i < bits.length; i += 8) {
    let b = 0; for (let j = 0; j < 8; j++) b = (b << 1) | bits[i + j];
    data.push(b);
  }
  for (let pad = 0xec; data.length < dataCodewords(version); pad ^= 0xec ^ 0x11) data.push(pad);

  // split into blocks, add EC, interleave
  const [ecLen, b1, d1, b2, d2] = EC_M[version];
  const blocks = [];
  let pos = 0;
  for (let i = 0; i < b1 + b2; i++) {
    const len = i < b1 ? d1 : d2;
    const d = data.slice(pos, pos + len); pos += len;
    blocks.push({ d, ec: rsRemainder(d, ecLen) });
  }
  const out = [];
  const maxData = Math.max(d1, d2);
  for (let i = 0; i < maxData; i++) for (const bl of blocks) if (i < bl.d.length) out.push(bl.d[i]);
  for (let i = 0; i < ecLen; i++) for (const bl of blocks) out.push(bl.ec[i]);
  return out;
}

// ---------- matrix ----------
function alignmentPositions(v) {
  if (v === 1) return [];
  const size = 17 + 4 * v;
  const n = Math.floor(v / 7) + 2;
  const step = Math.ceil((v * 4 + 4) / (n * 2 - 2)) * 2;
  const res = [6];
  for (let p = size - 7; res.length < n; p -= step) res.splice(1, 0, p);
  return res;
}

class Grid {
  constructor(version) {
    this.version = version;
    this.size = 17 + 4 * version;
    this.mod = Array.from({ length: this.size }, () => new Array(this.size).fill(false));
    this.fn = Array.from({ length: this.size }, () => new Array(this.size).fill(false));
    this.drawFunctionPatterns();
  }
  setFn(x, y, dark) { this.mod[y][x] = dark; this.fn[y][x] = true; }
  drawFunctionPatterns() {
    const { size, version } = this;
    for (let i = 0; i < size; i++) { this.setFn(6, i, i % 2 === 0); this.setFn(i, 6, i % 2 === 0); }
    this.finder(3, 3); this.finder(size - 4, 3); this.finder(3, size - 4);
    const ap = alignmentPositions(version);
    for (let i = 0; i < ap.length; i++) {
      for (let j = 0; j < ap.length; j++) {
        if ((i === 0 && j === 0) || (i === 0 && j === ap.length - 1) || (i === ap.length - 1 && j === 0)) continue;
        this.alignment(ap[i], ap[j]);
      }
    }
    this.drawFormat(0); // reserve; rewritten once the mask is chosen
    this.drawVersion();
  }
  finder(cx, cy) {
    for (let dy = -4; dy <= 4; dy++) for (let dx = -4; dx <= 4; dx++) {
      const x = cx + dx; const y = cy + dy;
      if (x < 0 || y < 0 || x >= this.size || y >= this.size) continue;
      const d = Math.max(Math.abs(dx), Math.abs(dy));
      this.setFn(x, y, d !== 2 && d !== 4);
    }
  }
  alignment(cx, cy) {
    for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) {
      this.setFn(cx + dx, cy + dy, Math.max(Math.abs(dx), Math.abs(dy)) !== 1);
    }
  }
  drawFormat(mask) {
    const { size } = this;
    const data = (0b00 << 3) | mask; // ECC level M = 00
    let rem = data;
    for (let i = 0; i < 10; i++) rem = (rem << 1) ^ ((rem >>> 9) * 0x537);
    const bits = ((data << 10) | rem) ^ 0x5412;
    const bit = (i) => ((bits >>> i) & 1) !== 0;
    for (let i = 0; i <= 5; i++) this.setFn(8, i, bit(i));
    this.setFn(8, 7, bit(6)); this.setFn(8, 8, bit(7)); this.setFn(7, 8, bit(8));
    for (let i = 9; i < 15; i++) this.setFn(14 - i, 8, bit(i));
    for (let i = 0; i < 8; i++) this.setFn(size - 1 - i, 8, bit(i));
    for (let i = 8; i < 15; i++) this.setFn(8, size - 15 + i, bit(i));
    this.setFn(8, size - 8, true); // dark module
  }
  drawVersion() {
    const { version, size } = this;
    if (version < 7) return;
    let rem = version;
    for (let i = 0; i < 12; i++) rem = (rem << 1) ^ ((rem >>> 11) * 0x1f25);
    const bits = (version << 12) | rem;
    for (let i = 0; i < 18; i++) {
      const dark = ((bits >>> i) & 1) !== 0;
      const a = size - 11 + (i % 3); const b = Math.floor(i / 3);
      this.setFn(a, b, dark); this.setFn(b, a, dark);
    }
  }
  placeData(codewords) {
    const { size } = this;
    let i = 0;
    for (let right = size - 1; right >= 1; right -= 2) {
      if (right === 6) right = 5;
      for (let vert = 0; vert < size; vert++) {
        for (let j = 0; j < 2; j++) {
          const x = right - j;
          const upward = ((right + 1) & 2) === 0;
          const y = upward ? size - 1 - vert : vert;
          if (!this.fn[y][x] && i < codewords.length * 8) {
            this.mod[y][x] = ((codewords[i >>> 3] >>> (7 - (i & 7))) & 1) !== 0;
            i++;
          }
        }
      }
    }
    return i;
  }
  applyMask(mask) {
    for (let y = 0; y < this.size; y++) for (let x = 0; x < this.size; x++) {
      let inv;
      switch (mask) {
        case 0: inv = (x + y) % 2 === 0; break;
        case 1: inv = y % 2 === 0; break;
        case 2: inv = x % 3 === 0; break;
        case 3: inv = (x + y) % 3 === 0; break;
        case 4: inv = (Math.floor(x / 3) + Math.floor(y / 2)) % 2 === 0; break;
        case 5: inv = ((x * y) % 2) + ((x * y) % 3) === 0; break;
        case 6: inv = ((((x * y) % 2) + ((x * y) % 3)) % 2) === 0; break;
        default: inv = ((((x + y) % 2) + ((x * y) % 3)) % 2) === 0;
      }
      if (inv && !this.fn[y][x]) this.mod[y][x] = !this.mod[y][x];
    }
  }
  penalty() {
    const { size, mod } = this;
    let score = 0;
    const line = (get) => {
      // N1 runs and N3 finder-like patterns along one line of modules
      let run = 1;
      for (let i = 1; i < size; i++) {
        if (get(i) === get(i - 1)) { run++; if (run === 5) score += 3; else if (run > 5) score += 1; } else run = 1;
      }
      const a = [1, 0, 1, 1, 1, 0, 1, 0, 0, 0, 0]; const b = [0, 0, 0, 0, 1, 0, 1, 1, 1, 0, 1];
      for (let i = 0; i + 11 <= size; i++) {
        let ma = true; let mb = true;
        for (let k = 0; k < 11 && (ma || mb); k++) {
          const v = get(i + k) ? 1 : 0;
          if (v !== a[k]) ma = false;
          if (v !== b[k]) mb = false;
        }
        if (ma) score += 40;
        if (mb) score += 40;
      }
    };
    for (let y = 0; y < size; y++) line((i) => mod[y][i]);
    for (let x = 0; x < size; x++) line((i) => mod[i][x]);
    for (let y = 0; y < size - 1; y++) for (let x = 0; x < size - 1; x++) {
      const c = mod[y][x];
      if (c === mod[y][x + 1] && c === mod[y + 1][x] && c === mod[y + 1][x + 1]) score += 3; // N2
    }
    let dark = 0;
    for (const row of mod) for (const c of row) if (c) dark++;
    const total = size * size;
    score += (Math.ceil(Math.abs(dark * 20 - total * 10) / total) - 1) * 10; // N4
    return score;
  }
}

/**
 * Encode text (UTF-8, byte mode, ECC M). Returns { version, size, mask, modules } where
 * modules[y][x] === true is a dark module (quiet zone not included).
 */
export function qrMatrix(text, { ecc = 'M' } = {}) {
  if (ecc !== 'M') throw new RangeError('QR: only error correction level M is implemented');
  const bytes = new TextEncoder().encode(String(text));
  const version = chooseVersion(bytes.length);
  const codewords = buildCodewords(bytes, version);
  const g = new Grid(version);
  g.placeData(codewords);
  let best = -1; let bestScore = Infinity; let bestMod = null;
  for (let mask = 0; mask < 8; mask++) {
    g.applyMask(mask);
    g.drawFormat(mask);
    const s = g.penalty();
    if (s < bestScore) { bestScore = s; best = mask; bestMod = g.mod.map((r) => r.slice()); }
    g.applyMask(mask); // XOR again = undo
  }
  g.mod = bestMod;
  return { version, size: g.size, mask: best, modules: g.mod };
}

/**
 * SVG markup for the QR code. Options: ecc ('M'), margin (quiet zone in modules, default 4),
 * scale (pixels per module, default 4), title (accessible name).
 */
export function qrSvg(text, { ecc = 'M', margin = 4, scale = 4, title } = {}) {
  const { size, modules } = qrMatrix(text, { ecc });
  const dim = size + margin * 2;
  let d = '';
  for (let y = 0; y < size; y++) {
    let x = 0;
    while (x < size) {
      if (!modules[y][x]) { x++; continue; }
      let run = 1;
      while (x + run < size && modules[y][x + run]) run++;
      d += `M${x + margin} ${y + margin}h${run}v1h-${run}z`;
      x += run;
    }
  }
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${dim} ${dim}" width="${dim * scale}" height="${dim * scale}" role="img"${title ? ` aria-label="${esc(title)}"` : ''} shape-rendering="crispEdges">`
    + `<rect width="${dim}" height="${dim}" fill="#fff"/><path d="${d}" fill="#000"/></svg>`;
}
