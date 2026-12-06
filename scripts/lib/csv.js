// csv.js - minimal RFC 4180 CSV reader/writer for the repo scripts (Node, no dependencies).

/** Parse CSV text into an array of rows (arrays of strings). Handles quotes, "" escapes, CRLF, BOM. */
export function parseCsvRows(text) {
  if (text.charCodeAt(0) === 0xfeff) text = text.slice(1);
  const rows = [];
  let row = [];
  let field = '';
  let quoted = false;
  let i = 0;
  const endField = () => { row.push(field); field = ''; };
  const endRow = () => { endField(); rows.push(row); row = []; };
  while (i < text.length) {
    const c = text[i];
    if (quoted) {
      if (c === '"') {
        if (text[i + 1] === '"') { field += '"'; i += 2; continue; }
        quoted = false; i++; continue;
      }
      field += c; i++; continue;
    }
    if (c === '"') { quoted = true; i++; continue; }
    if (c === ',') { endField(); i++; continue; }
    if (c === '\r') { i++; continue; }
    if (c === '\n') { endRow(); i++; continue; }
    field += c; i++;
  }
  if (field !== '' || row.length) endRow();
  return rows.filter((r) => !(r.length === 1 && r[0] === ''));
}

/** Parse CSV with a header row into an array of objects keyed by header. */
export function parseCsv(text) {
  const rows = parseCsvRows(text);
  if (!rows.length) return { header: [], records: [] };
  const header = rows[0].map((h) => h.trim());
  const records = rows.slice(1).map((r) => {
    const o = {};
    header.forEach((h, k) => { o[h] = r[k] ?? ''; });
    return o;
  });
  return { header, records };
}

const quoteField = (v) => {
  const s = String(v ?? '');
  return /[",\r\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
};

/** Serialise header + records (objects) to CSV text with LF line ends and a trailing newline. */
export function toCsv(header, records) {
  const lines = [header.map(quoteField).join(',')];
  for (const r of records) lines.push(header.map((h) => quoteField(r[h])).join(','));
  return `${lines.join('\n')}\n`;
}
