// map.js - an ORIGINAL, simplified SVG map of the Gospel regions (drawn for this app; not copied
// from or traced over any published map). Region shapes are stylised polygons written below in
// longitude/latitude; towns are plotted from the PLACES data it is given.
//
//   renderMap(container, { places, regions, selectedPlaceId, onSelectPlace, lang, labels })
//     places   [{ id, name:{en,ca,es}, region, lat, lon }]    regions [{ id, name:{...} }]
//     returns  { select(id), destroy() }
//
// Accessibility: every place is a focusable role="button" group with an aria-label and aria-pressed;
// Enter/Space activate; the selected place is drawn highlighted. DOM is built with createElementNS
// (no HTML strings). Colours come from CSS custom properties with fallbacks (--map-sea, --map-land,
// --map-region, --map-line, --map-text, --map-place, --map-accent), applied through el.style so
// the page CSP (no inline style attributes) is respected. CSS classes are provided for restyling:
// ghr-map, ghr-map__sea, ghr-map__region, ghr-map__label, ghr-map__place (is-selected).

const SVG_NS = 'http://www.w3.org/2000/svg';
const VIEW = { w: 480, h: 720, pad: 18 };
const BOUNDS = { lonMin: 34.4, lonMax: 36.25, latMin: 31.1, latMax: 33.5 };
const COS_LAT = 0.85; // keeps east-west distances in proportion at about 32 degrees north

// Equirectangular projection into the viewBox.
const SCALE = Math.min(
  (VIEW.w - 2 * VIEW.pad) / ((BOUNDS.lonMax - BOUNDS.lonMin) * COS_LAT),
  (VIEW.h - 2 * VIEW.pad) / (BOUNDS.latMax - BOUNDS.latMin),
);
export function project(lon, lat) {
  return [
    VIEW.pad + (lon - BOUNDS.lonMin) * COS_LAT * SCALE,
    VIEW.pad + (BOUNDS.latMax - lat) * SCALE,
  ];
}

// ---- stylised geography, [lon, lat] pairs (own approximations) ----
const COAST = [[35.17, 33.50], [35.12, 33.20], [35.05, 32.95], [34.97, 32.75], [34.89, 32.50], [34.85, 32.30],
  [34.76, 32.05], [34.66, 31.85], [34.55, 31.60], [34.42, 31.40], [34.40, 31.10]];
const SEA_WATER = [[34.40, 33.50], ...COAST]; // closed by the polygon rule (west edge)
const REGION_SHAPES = {
  phoenicia: [[35.17, 33.50], [35.50, 33.50], [35.50, 33.11], [35.22, 33.05], [35.12, 33.20]],
  'caesarea-philippi': [[35.50, 33.50], [36.10, 33.50], [36.10, 33.06], [35.66, 33.05], [35.50, 33.11]],
  galilee: [[35.12, 33.20], [35.22, 33.05], [35.50, 33.11], [35.62, 33.05], [35.60, 32.75], [35.52, 32.60],
    [35.30, 32.55], [35.05, 32.62], [34.98, 32.76], [35.05, 32.95]],
  samaria: [[34.89, 32.52], [35.05, 32.62], [35.30, 32.55], [35.52, 32.60], [35.55, 32.35], [35.50, 32.15],
    [35.30, 32.10], [35.00, 32.10], [34.85, 32.16], [34.84, 32.40]],
  judea: [[34.85, 32.16], [35.00, 32.10], [35.30, 32.10], [35.50, 32.15], [35.52, 31.78], [35.46, 31.30],
    [35.20, 31.22], [34.95, 31.34], [34.62, 31.45], [34.58, 31.58], [34.68, 31.86]],
  perea: [[35.58, 32.55], [35.85, 32.55], [36.02, 32.30], [36.02, 31.60], [35.66, 31.54], [35.55, 31.78], [35.57, 32.15]],
  decapolis: [[35.66, 32.96], [36.12, 32.96], [36.16, 32.60], [35.86, 32.55], [35.58, 32.55], [35.66, 32.70]],
};
const SEA_OF_GALILEE = [[35.56, 32.90], [35.64, 32.87], [35.66, 32.78], [35.62, 32.70], [35.54, 32.72], [35.52, 32.82]];
const DEAD_SEA = [[35.45, 31.77], [35.52, 31.72], [35.55, 31.40], [35.48, 31.20], [35.42, 31.30], [35.38, 31.55]];
const JORDAN = [[35.62, 33.30], [35.62, 33.05], [35.60, 32.90], [35.57, 32.70], [35.55, 32.55], [35.52, 32.30],
  [35.50, 32.00], [35.50, 31.77]];
const REGION_LABEL_AT = {
  phoenicia: [35.33, 33.30], 'caesarea-philippi': [35.80, 33.28], galilee: [35.30, 32.85], samaria: [35.20, 32.35],
  judea: [35.05, 31.70], perea: [35.82, 32.05], decapolis: [35.92, 32.78],
};

const svg = (tag, attrs = {}) => {
  const n = document.createElementNS(SVG_NS, tag);
  for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, String(v));
  return n;
};
const pts = (list) => list.map(([lon, lat]) => project(lon, lat).map((v) => v.toFixed(1)).join(',')).join(' ');
const paint = (n, props) => { for (const [k, v] of Object.entries(props)) n.style.setProperty(k, v); return n; };
const nameOf = (obj, lang) => (obj && (obj[lang] || obj.en)) || '';

const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
const overlap = (p, q) => Math.max(0, Math.min(p[0] + p[2], q[0] + q[2]) - Math.max(p[0], q[0]))
  * Math.max(0, Math.min(p[1] + p[3], q[1] + q[3]) - Math.max(p[1], q[1]));
const inView = (b) => b[0] >= 2 && b[1] >= 2 && b[0] + b[2] <= VIEW.w - 2 && b[1] + b[3] <= VIEW.h - 2;

/** Break a long label into lines of at most maxChars characters (at spaces). */
function wrapWords(text, maxChars) {
  const lines = [];
  let cur = '';
  for (const w of String(text).split(/\s+/)) {
    if (cur && (cur + ' ' + w).length > maxChars) { lines.push(cur); cur = w; } else cur = cur ? cur + ' ' + w : w;
  }
  if (cur) lines.push(cur);
  return lines;
}

/** Measured size of a text node (viewBox units); an estimate when the browser cannot measure (jsdom, hidden). */
function measure(node, text, size, spacing = 0) {
  let w = 0;
  let h = 0;
  try { const bb = node.getBBox && node.getBBox(); if (bb) { w = bb.width; h = bb.height; } } catch { /* not rendered */ }
  if (!(w > 0)) { w = String(text).length * (size * 0.58 + spacing); h = size * 1.2; }
  return { w: w + 3, h: h + 1 };
}

/**
 * Candidate label positions around a dot, nearest first: 8 directions at growing distances.
 * Each: { dx, dy, anchor, box: [x, y, w, h], leader } (dx, dy relative to the dot at x, y).
 */
function* candidates(x, y, w, h, fs) {
  for (const r of [0, 14, 28, 46]) {
    const g = 6 + r;
    const d = g * 0.72;
    const list = [
      { anchor: 'start', dx: g, dy: fs * 0.35, box: [x + g - 1, y - h / 2, w, h] },
      { anchor: 'end', dx: -g, dy: fs * 0.35, box: [x - g + 1 - w, y - h / 2, w, h] },
      { anchor: 'middle', dx: 0, dy: -g, box: [x - w / 2, y - g - h + 2, w, h] },
      { anchor: 'middle', dx: 0, dy: g + fs * 0.8, box: [x - w / 2, y + g - 1, w, h] },
      { anchor: 'start', dx: d, dy: -d + fs * 0.2, box: [x + d - 1, y - d - h / 2 - fs * 0.15, w, h] },
      { anchor: 'end', dx: -d, dy: -d + fs * 0.2, box: [x - d + 1 - w, y - d - h / 2 - fs * 0.15, w, h] },
      { anchor: 'start', dx: d, dy: d + fs * 0.6, box: [x + d - 1, y + d - h / 2 + fs * 0.25, w, h] },
      { anchor: 'end', dx: -d, dy: d + fs * 0.6, box: [x - d + 1 - w, y + d - h / 2 + fs * 0.25, w, h] },
    ];
    for (const c of list) yield { ...c, leader: r > 0 };
  }
}

export function renderMap(container, ctx = {}) {
  const { places = [], regions = [], selectedPlaceId = null, onSelectPlace = () => {}, lang = 'en' } = ctx;
  const labels = { map: 'Map of the lands of the Gospels', selected: 'selected', ...(ctx.labels || {}) };
  while (container.firstChild) container.removeChild(container.firstChild);

  const root = svg('svg', {
    class: 'ghr-map', viewBox: `0 0 ${VIEW.w} ${VIEW.h}`, role: 'group', 'aria-label': labels.map, focusable: 'false',
  });
  paint(root, { width: '100%', height: 'auto', 'max-width': '560px', display: 'block' });
  const title = svg('title'); title.textContent = labels.map; root.appendChild(title);

  // backdrop and sea
  paint(root.appendChild(svg('rect', { x: 0, y: 0, width: VIEW.w, height: VIEW.h, class: 'ghr-map__land' })), { fill: 'var(--map-land, #efe8d6)' });
  paint(root.appendChild(svg('polygon', { points: pts(SEA_WATER), class: 'ghr-map__sea' })),
    { fill: 'var(--map-sea, #cfe2ec)', stroke: 'var(--map-line, #8aa3b2)', 'stroke-width': '1' });

  // regions
  const regionName = Object.fromEntries(regions.map((r) => [r.id, nameOf(r.name, lang)]));
  for (const [id, shape] of Object.entries(REGION_SHAPES)) {
    const p = svg('polygon', { points: pts(shape), class: `ghr-map__region ghr-map__region--${id}`, 'data-region': id });
    paint(p, { fill: 'var(--map-region, #e2d6b8)', stroke: 'var(--map-line, #9b8f73)', 'stroke-width': '1', 'stroke-linejoin': 'round', 'fill-opacity': '0.85' });
    root.appendChild(p);
  }
  // lakes and river (drawn above regions)
  for (const [shape, cls] of [[SEA_OF_GALILEE, 'ghr-map__lake'], [DEAD_SEA, 'ghr-map__lake']]) {
    paint(root.appendChild(svg('polygon', { points: pts(shape), class: cls })),
      { fill: 'var(--map-sea, #cfe2ec)', stroke: 'var(--map-line, #8aa3b2)', 'stroke-width': '1' });
  }
  paint(root.appendChild(svg('polyline', { points: pts(JORDAN), class: 'ghr-map__river', fill: 'none' })),
    { stroke: 'var(--map-river, #6f9db8)', 'stroke-width': '2', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' });

  const textStyle = (t, size, extra = {}) => paint(t, {
    fill: 'var(--map-text, #3b3426)', 'font-size': `${size}px`, 'font-family': 'inherit',
    stroke: 'var(--map-halo, #fbf7ec)', 'stroke-width': '2.5px', 'paint-order': 'stroke', 'stroke-linejoin': 'round', ...extra,
  });
  // Water and region names (decorative: the accessible names are on the places). They are laid out
  // by layoutLabels() so they stay inside the map and wrap when long.
  const decor = [];
  const addDecor = (text, lon, lat, size, extra, wrap) => {
    const node = svg('text', { 'aria-hidden': 'true', class: 'ghr-map__label' });
    root.appendChild(node);
    decor.push({ node, text, lon, lat, size, extra, wrap });
  };
  for (const [id, [lon, lat]] of Object.entries(REGION_LABEL_AT)) {
    if (regionName[id]) addDecor(regionName[id].toUpperCase(), lon, lat, 10, { 'letter-spacing': '1.5px', opacity: '0.75' }, 14);
  }
  const water = ctx.waterNames || { sea: 'Sea of Galilee', dead: 'Dead Sea', med: 'Mediterranean Sea', jordan: 'Jordan' };
  addDecor(water.med, 34.62, 32.55, 10, { 'font-style': 'italic', fill: 'var(--map-river-text, #3a6178)' }, 12);
  addDecor(water.dead, 35.62, 31.45, 9, { 'font-style': 'italic', 'text-anchor': 'start', fill: 'var(--map-river-text, #3a6178)' }, 0);
  addDecor(water.sea, 35.78, 32.84, 9, { 'font-style': 'italic', 'text-anchor': 'start', fill: 'var(--map-river-text, #3a6178)' }, 0);

  // places
  const nodes = new Map();
  const pinned = places.filter((p) => Number.isFinite(p.lat) && Number.isFinite(p.lon))
    .sort((a, b) => b.lat - a.lat || a.lon - b.lon);
  const applySelected = (id) => {
    for (const [pid, n] of nodes) {
      const on = pid === id;
      n.group.setAttribute('aria-pressed', String(on));
      n.group.classList.toggle('is-selected', on);
      n.dot.setAttribute('r', on ? '7' : '4');
      paint(n.dot, { fill: on ? 'var(--map-accent, #9c4a3a)' : 'var(--map-place, #3b3426)', stroke: 'var(--map-halo, #fbf7ec)', 'stroke-width': on ? '2.5px' : '1.5px' });
      paint(n.text, { 'font-weight': on ? '700' : '400' });
      const base = nameOf(n.place.name, lang);
      const region = regionName[n.place.region];
      n.group.setAttribute('aria-label', `${base}${region ? `, ${region}` : ''}${on ? `, ${labels.selected}` : ''}`);
    }
  };
  for (const place of pinned) {
    const [x, y] = project(place.lon, place.lat);
    const g = svg('g', { class: 'ghr-map__place', role: 'button', tabindex: '0', 'data-place': place.id, 'aria-pressed': 'false' });
    paint(g, { cursor: 'pointer', outline: 'none' });
    const ring = svg('circle', { cx: x.toFixed(1), cy: y.toFixed(1), r: 11, fill: 'transparent' }); // larger hit area
    paint(ring, { fill: 'transparent', stroke: 'var(--map-accent, #9c4a3a)', 'stroke-width': '0' });
    const leader = svg('line', { x1: x.toFixed(1), y1: y.toFixed(1), x2: x.toFixed(1), y2: y.toFixed(1), 'aria-hidden': 'true' });
    paint(leader, { stroke: 'var(--map-text, #3b3426)', 'stroke-width': '0.8', opacity: '0.6', display: 'none' });
    const dot = svg('circle', { cx: x.toFixed(1), cy: y.toFixed(1), r: 4 });
    const text = svg('text', { 'aria-hidden': 'true' });
    text.textContent = nameOf(place.name, lang);
    g.append(ring, leader, dot, text);
    const choose = () => { applySelected(place.id); onSelectPlace(place.id); };
    g.addEventListener('click', choose);
    g.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ' || e.key === 'Spacebar') { e.preventDefault(); choose(); }
    });
    g.addEventListener('focus', () => paint(ring, { 'stroke-width': '2.5px' }));
    g.addEventListener('blur', () => paint(ring, { 'stroke-width': '0' }));
    root.appendChild(g);
    nodes.set(place.id, { group: g, dot, text, leader, place, x, y });
  }
  applySelected(selectedPlaceId);
  container.appendChild(root);

  // Label layout. Text is sized to stay about 11 px on screen (the map scales with its container),
  // long names wrap, and place names are positioned so they neither overlap each other nor run
  // outside the map; crowded towns get a short leader line.
  function layoutLabels(scale) {
    const fs = clamp(11 / scale, 9.5, 16);
    const taken = [];
    for (const d of decor) {
      const size = d.size * (fs / 9.5) * 0.95;
      const lines = d.wrap ? wrapWords(d.text, d.wrap) : [d.text];
      const [x0, y] = project(d.lon, d.lat);
      while (d.node.firstChild) d.node.removeChild(d.node.firstChild);
      textStyle(d.node, size, d.extra);
      const anchor = d.extra['text-anchor'] || 'middle';
      d.node.setAttribute('text-anchor', anchor);
      lines.forEach((ln, i) => {
        const ts = svg('tspan', { x: x0.toFixed(1), dy: i ? (size * 1.15).toFixed(1) : '0' });
        ts.textContent = ln;
        d.node.appendChild(ts);
      });
      d.node.setAttribute('y', y.toFixed(1));
      d.node.setAttribute('x', x0.toFixed(1));
      const longest = lines.reduce((m, l) => Math.max(m, l.length), 0);
      const sp = parseFloat(d.extra['letter-spacing'] || '0') || 0;
      const w = measure(d.node, 'x'.repeat(longest), size, sp).w;
      const h = size * 1.15 * lines.length + 2;
      let left = anchor === 'start' ? x0 : x0 - w / 2;
      const shift = clamp(left, 4, VIEW.w - 4 - w) - left; // keep inside the map
      if (shift) {
        for (const ts of d.node.childNodes) ts.setAttribute('x', (x0 + shift).toFixed(1));
        d.node.setAttribute('x', (x0 + shift).toFixed(1));
        left += shift;
      }
      taken.push([left, y - size, w, h]);
    }
    const dots = [...nodes.values()].map((n) => ({ n, box: [n.x - 6, n.y - 6, 12, 12] }));
    for (const n of nodes.values()) {
      const name = nameOf(n.place.name, lang);
      textStyle(n.text, fs);
      n.text.setAttribute('text-anchor', 'start');
      n.text.setAttribute('x', '0');
      n.text.setAttribute('y', '0');
      const { w, h } = measure(n.text, name, fs);
      const others = dots.filter((d) => d.n !== n).map((d) => d.box);
      let best = null;
      let bestScore = Infinity;
      for (const c of candidates(n.x, n.y, w, h, fs)) {
        const penalty = [...taken, ...others].reduce((a, t) => a + overlap(c.box, t), 0) + (inView(c.box) ? 0 : 1e6);
        const score = penalty * 1000 + (c.leader ? 1 : 0);
        if (score < bestScore) { best = c; bestScore = score; }
        if (penalty === 0) break;
      }
      n.text.setAttribute('text-anchor', best.anchor);
      n.text.setAttribute('x', (n.x + best.dx).toFixed(1));
      n.text.setAttribute('y', (n.y + best.dy).toFixed(1));
      taken.push(best.box);
      const lx = best.anchor === 'start' ? best.box[0] : best.anchor === 'end' ? best.box[0] + best.box[2] : best.box[0] + best.box[2] / 2;
      n.leader.setAttribute('x2', lx.toFixed(1));
      n.leader.setAttribute('y2', (best.box[1] + best.box[3] / 2).toFixed(1));
      paint(n.leader, { display: best.leader ? '' : 'none' });
    }
  }
  const scaleNow = () => {
    const wpx = ctx.width || (container.clientWidth ? Math.min(container.clientWidth, 560) : 0);
    return wpx ? wpx / VIEW.w : 1;
  };
  let laidOutAt = scaleNow();
  layoutLabels(laidOutAt);
  let ro = null;
  if (typeof ResizeObserver === 'function') {
    ro = new ResizeObserver(() => {
      const s = scaleNow();
      if (Math.abs(s - laidOutAt) / laidOutAt > 0.03) { laidOutAt = s; layoutLabels(s); }
    });
    ro.observe(container);
  }
  return {
    select: (id) => applySelected(id),
    destroy: () => { if (ro) ro.disconnect(); while (container.firstChild) container.removeChild(container.firstChild); },
  };
}
