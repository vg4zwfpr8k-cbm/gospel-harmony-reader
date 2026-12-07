// state.js - settings / progress / personal notes / keys persistence + JSON export/import (§3, §7).
// localStorage only. Keys: ghr.settings, ghr.progress, ghr.notes, ghr.keys, ghr.usage (owned by
// js/texts/cache.js), ghr.invite (owned by js/invite.js), ghr.device (owned by js/texts/cache.js).
// When localStorage is blocked or full the app keeps working from memory and reports it.

import { CONFIG } from '../config.js';

const K = {
  settings: 'ghr.settings', progress: 'ghr.progress', notes: 'ghr.notes', keys: 'ghr.keys',
  usage: 'ghr.usage', invite: 'ghr.invite', device: 'ghr.device',
};
export const STORAGE_KEYS = K;
export const APP_ID = 'gospel-harmony-reader';

export const DEFAULT_SETTINGS = {
  lang: 'auto', theme: 'classic', dark: 'auto', textScale: 1, verseNumbers: true,
  headings: true, footnotes: true, phoneMode: 'stacked', hideEmpty: false, primaryTranslation: 'bsb',
  compareTranslations: [], studyMode: false, sidebarOpen: true, showUnique: true, continuous: false,
  // Additions (UI build):
  syncScroll: true,          // proportional synced scrolling across Gospel columns
  setupDone: false,          // first-launch wizard finished (or "Start reading now" used)
  chosenTranslations: [],    // translation ids picked in the wizard
  apiBibleBibles: [],        // [{bibleId, translationId, abbr, name, copyright, fetchedAt}] (max CONFIG.maxApiBibleBibles)
  sidebarView: 'list',       // sidebar / drawer content: 'list' | 'timeline'
};

const ENUMS = {
  theme: ['classic', 'modern'],
  dark: ['auto', 'light', 'dark'],
  phoneMode: ['stacked', 'tabs', 'swipe', 'merged'],
  sidebarView: ['list', 'timeline'],
};

// ---------- storage with in-memory fallback ----------
const memory = new Map();
let storage = null;
try {
  storage = globalThis.localStorage;
  const probe = '__ghr_probe__';
  storage.setItem(probe, '1');
  storage.removeItem(probe);
} catch {
  storage = null;
}
const errorListeners = new Set();
let lastError = storage ? null : 'unavailable';

/** True when localStorage works (otherwise nothing survives a reload). */
export function storageAvailable() { return Boolean(storage); }
/** 'unavailable' | 'full' | null */
export function storageProblem() { return lastError; }
/** Called with 'unavailable' | 'full' when saving fails. */
export function onStorageError(fn) { errorListeners.add(fn); return () => errorListeners.delete(fn); }

function readRaw(key) {
  try { return storage ? storage.getItem(key) : (memory.has(key) ? memory.get(key) : null); } catch { return memory.get(key) ?? null; }
}
function read(key, fallback) {
  const s = readRaw(key);
  if (s === null || s === undefined) return fallback;
  try { const v = JSON.parse(s); return v ?? fallback; } catch { return fallback; }
}
function write(key, value) {
  const s = JSON.stringify(value);
  memory.set(key, s);
  if (!storage) { errorListeners.forEach((fn) => fn('unavailable')); return false; }
  try {
    storage.setItem(key, s);
    return true;
  } catch {
    lastError = 'full';
    errorListeners.forEach((fn) => fn('full'));
    return false;
  }
}
function remove(key) {
  memory.delete(key);
  try { storage?.removeItem(key); } catch { /* ignore */ }
}

// ---------- settings ----------
function cleanSetting(name, value) {
  const d = DEFAULT_SETTINGS[name];
  if (d === undefined) return undefined;
  if (ENUMS[name]) return ENUMS[name].includes(value) ? value : undefined;
  if (name === 'lang') return typeof value === 'string' && /^(auto|[a-z]{2,3}(-[A-Za-z0-9]+)?|rtl-test)$/.test(value) ? value : undefined;
  if (name === 'textScale') {
    const n = Number(value);
    if (!Number.isFinite(n)) return undefined;
    const { min, max } = CONFIG.textScale;
    return Math.round(Math.min(max, Math.max(min, n)) * 100) / 100;
  }
  if (name === 'compareTranslations' || name === 'chosenTranslations') {
    if (!Array.isArray(value)) return undefined;
    const ids = [...new Set(value.filter((x) => typeof x === 'string' && /^[a-z0-9-]{1,40}$/i.test(x)))];
    return name === 'compareTranslations' ? ids.slice(0, CONFIG.maxCompareTranslations) : ids;
  }
  if (name === 'apiBibleBibles') {
    if (!Array.isArray(value)) return undefined;
    return value.filter((b) => b && typeof b.bibleId === 'string' && typeof b.translationId === 'string')
      .slice(0, CONFIG.maxApiBibleBibles)
      .map((b) => ({
        bibleId: b.bibleId.slice(0, 80), translationId: b.translationId.slice(0, 40),
        abbr: String(b.abbr || '').slice(0, 30), name: String(b.name || '').slice(0, 200),
        copyright: String(b.copyright || '').slice(0, 4000),
        ...(Number.isFinite(b.fetchedAt) ? { fetchedAt: b.fetchedAt } : {}),
      }));
  }
  if (name === 'primaryTranslation') return typeof value === 'string' && /^[a-z0-9-]{1,40}$/i.test(value) ? value : undefined;
  if (typeof d === 'boolean') return typeof value === 'boolean' ? value : undefined;
  return typeof value === typeof d ? value : undefined;
}

let settingsCache = null;
const settingsListeners = new Set();

export function getSettings() {
  if (!settingsCache) {
    const stored = read(K.settings, {});
    const s = { ...DEFAULT_SETTINGS };
    if (stored && typeof stored === 'object') {
      for (const [k, v] of Object.entries(stored)) {
        const c = cleanSetting(k, v);
        if (c !== undefined) s[k] = c;
      }
    }
    settingsCache = s;
  }
  return { ...settingsCache, compareTranslations: [...settingsCache.compareTranslations],
    chosenTranslations: [...settingsCache.chosenTranslations],
    apiBibleBibles: settingsCache.apiBibleBibles.map((b) => ({ ...b })) };
}

/** Set one setting (validated). Returns true when stored. */
export function setSetting(name, value) {
  const c = cleanSetting(name, value);
  if (c === undefined) return false;
  getSettings();
  const prev = settingsCache[name];
  settingsCache[name] = c;
  write(K.settings, settingsCache);
  if (JSON.stringify(prev) !== JSON.stringify(c)) settingsListeners.forEach((fn) => fn(name, c, getSettings()));
  return true;
}

/** fn(name, value, allSettings) after every change. Returns an unsubscribe function. */
export function onSettingsChange(fn) { settingsListeners.add(fn); return () => settingsListeners.delete(fn); }

// ---------- progress ----------
// ghr.progress = { read: { e001: '2026-12-06T…' }, last: 'e001' | null }
function readProgress() {
  const p = read(K.progress, {});
  return {
    read: p && typeof p.read === 'object' && p.read ? { ...p.read } : {},
    last: p && typeof p.last === 'string' ? p.last : null,
  };
}
const progressListeners = new Set();
export function onProgressChange(fn) { progressListeners.add(fn); return () => progressListeners.delete(fn); }

export function getProgress() { return readProgress(); }
export function markRead(eventId, isRead = true) {
  const p = readProgress();
  if (isRead) p.read[eventId] = new Date().toISOString();
  else delete p.read[eventId];
  write(K.progress, p);
  progressListeners.forEach((fn) => fn(p));
}
export function isRead(eventId) { return Boolean(readProgress().read[eventId]); }
export function getLastEvent() { return readProgress().last; }
export function setLastEvent(id) {
  const p = readProgress();
  if (p.last === id) return;
  p.last = id;
  write(K.progress, p);
}

// ---------- personal notes and highlights ----------
// ghr.notes = { e001: { text: '…', highlights: [{gospel:'matt', key:'1:1'}], updated: ISO } }
function cleanHighlights(list) {
  if (!Array.isArray(list)) return [];
  const seen = new Set();
  const out = [];
  for (const h of list) {
    if (!h || !['matt', 'mark', 'luke', 'john'].includes(h.gospel) || !/^\d{1,3}:\d{1,3}$/.test(String(h.key))) continue;
    const id = `${h.gospel}|${h.key}`;
    if (seen.has(id)) continue;
    seen.add(id);
    out.push({ gospel: h.gospel, key: String(h.key) });
  }
  return out;
}
export function getUserNotes() {
  const n = read(K.notes, {});
  return n && typeof n === 'object' ? n : {};
}
export function getUserNote(eventId) {
  const n = getUserNotes()[eventId];
  return { text: (n && typeof n.text === 'string') ? n.text : '', highlights: cleanHighlights(n && n.highlights), updated: n?.updated || null };
}
/** Save the note for one event. Empty text and no highlights removes the entry. Returns true when stored. */
export function saveUserNote(eventId, { text = '', highlights = [] } = {}) {
  const all = getUserNotes();
  const h = cleanHighlights(highlights);
  const tx = String(text || '').slice(0, 20000);
  if (!tx.trim() && !h.length) delete all[eventId];
  else all[eventId] = { text: tx, highlights: h, updated: new Date().toISOString() };
  return write(K.notes, all);
}

// ---------- API keys ----------
// ghr.keys = { esv: '…', apiBible: '…' } - sent only to their own API host, never exported.
const SERVICES = ['esv', 'apiBible'];
export function getKeys() {
  const k = read(K.keys, {});
  const out = {};
  for (const s of SERVICES) if (k && typeof k[s] === 'string' && k[s]) out[s] = k[s];
  return out;
}
/**
 * A pasted key, cleaned: all whitespace removed (pasted keys often carry spaces or line breaks) and, for the
 * ESV, a leading "Authorization: Token" dropped - Crossway's application page shows the key on that line.
 */
export function cleanKey(service, value) {
  let v = String(value || '').trim();
  if (service === 'esv') v = v.replace(/^(?:authorization\s*:\s*)?token\s+/i, '');
  return v.replace(/\s+/g, '');
}
/** Store a key, cleaned with cleanKey. */
export function setKey(service, value) {
  if (!SERVICES.includes(service)) return false;
  const v = cleanKey(service, value);
  if (!v) return false;
  const k = getKeys();
  k[service] = v;
  return write(K.keys, k);
}
export function removeKey(service) {
  const k = getKeys();
  delete k[service];
  if (Object.keys(k).length) write(K.keys, k); else remove(K.keys);
}

// ---------- invite (format owned by js/invite.js: JSON {code, id}) ----------
export function hasStoredInvite() { const v = read(K.invite, null); return Boolean(v && v.code); }
export function clearInvite() { remove(K.invite); }

// ---------- export / import ----------
/** Settings + progress + personal notes. Never keys, never the invite code. */
export function exportUserData() {
  const settings = getSettings();
  delete settings.studyMode;
  return {
    app: APP_ID,
    version: CONFIG.version,
    exported: new Date().toISOString(),
    settings,
    progress: readProgress(),
    notes: getUserNotes(),
  };
}

/**
 * Import an export file object. Merges: settings are validated one by one, read marks are
 * united, a note replaces the device's note for the same event only when it is newer.
 * Keys or invite codes in the file are ignored. Throws Error with .messageKey on bad input.
 * Returns { settings: n, read: n, notes: n } (counts applied).
 */
export function importUserData(obj) {
  const bad = (k) => Object.assign(new Error(k), { messageKey: k });
  if (!obj || typeof obj !== 'object') throw bad('data.importBadFile');
  if (obj.app !== APP_ID) throw bad('data.importWrongApp');
  const counts = { settings: 0, read: 0, notes: 0 };
  if (obj.settings && typeof obj.settings === 'object') {
    for (const [k, v0] of Object.entries(obj.settings)) {
      if (k === 'studyMode') continue;
      // Bible choices from a file are re-checked against API.Bible at the next start (no fetchedAt kept).
      const v = k === 'apiBibleBibles' && Array.isArray(v0)
        ? v0.map((b) => (b && typeof b === 'object' ? { ...b, fetchedAt: undefined } : b)) : v0;
      if (cleanSetting(k, v) !== undefined && setSetting(k, v)) counts.settings += 1;
    }
  }
  if (obj.progress && typeof obj.progress === 'object') {
    const p = readProgress();
    const inRead = obj.progress.read && typeof obj.progress.read === 'object' ? obj.progress.read : {};
    for (const [id, when] of Object.entries(inRead)) {
      if (!/^e\d{3,4}[a-z]?$/.test(id)) continue;
      if (!p.read[id]) { p.read[id] = typeof when === 'string' ? when.slice(0, 40) : new Date().toISOString(); counts.read += 1; }
    }
    if (typeof obj.progress.last === 'string' && /^e\d{3,4}[a-z]?$/.test(obj.progress.last) && !p.last) p.last = obj.progress.last;
    write(K.progress, p);
    progressListeners.forEach((fn) => fn(p));
  }
  if (obj.notes && typeof obj.notes === 'object') {
    const all = getUserNotes();
    for (const [id, n] of Object.entries(obj.notes)) {
      if (!/^e\d{3,4}[a-z]?$/.test(id) || !n || typeof n !== 'object') continue;
      const cur = all[id];
      if (cur && cur.updated && n.updated && String(cur.updated) >= String(n.updated)) continue;
      const text = typeof n.text === 'string' ? n.text.slice(0, 20000) : '';
      const highlights = cleanHighlights(n.highlights);
      if (!text.trim() && !highlights.length) continue;
      all[id] = { text, highlights, updated: typeof n.updated === 'string' ? n.updated.slice(0, 40) : new Date().toISOString() };
      counts.notes += 1;
    }
    write(K.notes, all);
  }
  return counts;
}
