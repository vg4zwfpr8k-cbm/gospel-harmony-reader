// i18n.js - UI strings (ARCHITECTURE §3, §5 RTL, §6 ?lang=rtl-test).
// Every visible UI string comes from i18n/<lang>.json (flat keys, {name} placeholders).
// Missing keys fall back to English one by one. `_meta.dir` sets <html dir>.

import { CONFIG } from '../config.js';

let strings = {};
let fallback = {};
let uiLang = 'en';
let meta = { dir: 'ltr', name: 'English' };
const missingWarned = new Set();

function isLocalHost(host = globalThis.location?.hostname || '') {
  const h = String(host).toLowerCase();
  return h === 'localhost' || h === '127.0.0.1' || h === '[::1]' || h === '::1' || isPrivateIPv4(h);
}

// Strict dotted-quad check, the same rule as js/review.js (a name like 10.example.org is not local).
function isPrivateIPv4(host) {
  const m = /^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/.exec(host);
  if (!m) return false;
  const o = m.slice(1).map(Number);
  if (o.some((n) => n > 255)) return false;
  return o[0] === 10 || (o[0] === 172 && o[1] >= 16 && o[1] <= 31) || (o[0] === 192 && o[1] === 168);
}

async function loadJson(rel) {
  const res = await fetch(new URL(rel, import.meta.url));
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
}

/** Resolve 'auto' and unknown codes to a supported UI language code. */
export function resolveLang(requested) {
  const supported = CONFIG.languages.map((l) => l.code);
  if (requested === 'rtl-test') return isLocalHost() ? 'rtl-test' : 'en';
  if (requested && requested !== 'auto' && supported.includes(requested)) return requested;
  const prefs = (globalThis.navigator?.languages?.length ? navigator.languages : [navigator?.language || 'en']);
  for (const p of prefs) {
    const base = String(p || '').toLowerCase().split('-')[0];
    if (supported.includes(base)) return base;
  }
  return 'en';
}

/** Load English (always) and the requested language. Never throws: falls back to English. */
export async function initI18n(lang) {
  const resolved = resolveLang(lang);
  try {
    fallback = await loadJson('../i18n/en.json');
  } catch {
    fallback = {};
  }
  strings = fallback;
  uiLang = 'en';
  meta = { dir: 'ltr', name: 'English', ...(fallback._meta || {}) };
  if (resolved !== 'en') {
    try {
      const file = resolved === 'rtl-test' ? '../tests/fixtures/i18n-rtl.json' : `../i18n/${resolved}.json`;
      const s = await loadJson(file);
      strings = s && typeof s === 'object' ? s : {};
      uiLang = resolved;
      meta = { dir: 'ltr', name: resolved, ...(strings._meta || {}) };
    } catch {
      strings = fallback;
    }
  }
  return uiLang;
}

/** Translate a key; {name} placeholders are replaced from vars. Unknown keys return the key. */
export function t(key, vars) {
  let s = strings[key];
  if (typeof s !== 'string' || !s) s = fallback[key];
  if (typeof s !== 'string') {
    if (!missingWarned.has(key)) { missingWarned.add(key); console.warn(`i18n: missing key "${key}"`); }
    s = key;
  }
  if (!vars) return s;
  return s.replace(/\{(\w+)\}/g, (m, n) => (vars[n] !== undefined && vars[n] !== null ? String(vars[n]) : m));
}

/** True when the key exists in the current language or English. */
export function hasKey(key) { return typeof strings[key] === 'string' || typeof fallback[key] === 'string'; }

/** The UI language code ('en', 'ca', 'es' or 'rtl-test'). */
export function currentLang() { return uiLang; }

/** Language code used to pick {en, ca, es} data fields (rtl-test reads English data). */
export function dataLang() { return uiLang === 'rtl-test' ? 'en' : uiLang; }

/** Text direction of the current language file. */
export function currentDir() { return meta.dir === 'rtl' ? 'rtl' : 'ltr'; }

/** Set <html lang> and <html dir>. */
export function applyDir() {
  const html = document.documentElement;
  html.lang = uiLang === 'rtl-test' ? 'en' : uiLang;
  html.dir = currentDir();
}

/** Pick the current language from a {en, ca, es} object (English fallback). */
export function localized(obj) {
  if (obj === null || obj === undefined) return '';
  if (typeof obj === 'string') return obj;
  return obj[dataLang()] || obj.en || '';
}

/** Locale-aware number formatting. */
export function fmtNumber(n) {
  try { return new Intl.NumberFormat(dataLang()).format(n); } catch { return String(n); }
}

export { isLocalHost };
