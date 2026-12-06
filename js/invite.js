// invite.js - invite-code normalise / hash / verify / re-check (ARCHITECTURE §2.7, §8).
// It is a courtesy gate, not security. Only salted hashes ever live in the repo.

import { sha256Hex } from './sha256.js';

export const CODE_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const WELL_FORMED = new RegExp(`^GHR-[${CODE_ALPHABET}]{4}-[${CODE_ALPHABET}]{4}$`);
export const INVITE_STORAGE_KEY = 'ghr.invite';
export const INVITE_URL = 'data/invite-codes.json';

/** Trim, uppercase, remove spaces; accept missing dashes ("GHRABCD1234" -> "GHR-ABCD-1234"). */
export function normalizeCode(input) {
  let s = String(input ?? '').trim().toUpperCase().replace(/\s+/g, '');
  const m = /^GHR-?([A-Z0-9]{4})-?([A-Z0-9]{4})$/.exec(s);
  if (m) s = `GHR-${m[1]}-${m[2]}`;
  return s;
}

/** True when the (normalised) code has the GHR-XXXX-XXXX shape and alphabet. */
export function isWellFormed(code) {
  return WELL_FORMED.test(normalizeCode(code));
}

/** sha256-hex(salt + ':' + code) of the normalised code. */
export function hashCode(salt, code) {
  return sha256Hex(`${salt}:${normalizeCode(code)}`);
}

/** Find a code in an invite-codes.json object. Returns the entry id or null. */
export function findCode(codesJson, code) {
  if (!codesJson || !Array.isArray(codesJson.codes) || !isWellFormed(code)) return null;
  for (const entry of codesJson.codes) {
    if (entry && typeof entry.salt === 'string' && typeof entry.hash === 'string'
        && hashCode(entry.salt, code) === entry.hash.toLowerCase()) return entry.id ?? null;
  }
  return null;
}

/** Fetch a fresh invite list (no-store). Throws Error('missing') on HTTP 404 (the list is not
 *  deployed), other Errors on network/HTTP/JSON failure. */
async function loadList(fetchImpl) {
  const res = await fetchImpl(INVITE_URL, { cache: 'no-store' });
  if (res && res.status === 404) throw new Error('missing');
  if (!res || !res.ok) throw new Error('http');
  const json = await res.json();
  if (!json || !Array.isArray(json.codes)) throw new Error('malformed');
  return json;
}

/**
 * Check a typed code against the live list. Resolves
 * { result: 'valid', id } | { result: 'invalid' } | { result: 'offline' } | { result: 'malformed' }
 * | { result: 'missing' } (HTTP 404: the list is not deployed, which is not the same as offline).
 */
export async function checkCode(fetchImpl, code) {
  if (!isWellFormed(code)) return { result: 'malformed' };
  let list;
  try { list = await loadList(fetchImpl); } catch (e) { return { result: e && e.message === 'missing' ? 'missing' : 'offline' }; }
  const id = findCode(list, code);
  return id ? { result: 'valid', id } : { result: 'invalid' };
}

/**
 * Re-check the stored code (localStorage 'ghr.invite' = JSON {code, id}) on launch.
 * 'none' nothing stored / unusable; 'valid'; 'revoked' (stored value is cleared);
 * 'offline' (list unreachable or malformed: keep working); 'missing' (HTTP 404: the list is not
 * deployed; the stored code is kept but the reader is not waved through).
 * `storage` defaults to globalThis.localStorage.
 */
export async function verifyStored(fetchImpl, storage) {
  let stored = null;
  // Reading globalThis.localStorage throws when the browser blocks site data: nothing is stored then.
  try { stored = JSON.parse((storage ?? globalThis.localStorage).getItem(INVITE_STORAGE_KEY)); } catch { stored = null; }
  if (!stored || typeof stored.code !== 'string' || !isWellFormed(stored.code)) return 'none';
  let list;
  try { list = await loadList(fetchImpl); } catch (e) { return e && e.message === 'missing' ? 'missing' : 'offline'; }
  if (findCode(list, stored.code)) return 'valid';
  try { (storage ?? globalThis.localStorage).removeItem(INVITE_STORAGE_KEY); } catch { /* ignore */ }
  return 'revoked';
}

// The accepted code for this session when storage is blocked or full (the reader still gets in).
let sessionInvite = null;
/** The code kept in memory by storeCode() when persisting failed, or null. */
export function sessionCode() { return sessionInvite; }

/**
 * Accept a code: always kept in memory for the session; persisted when storage allows it.
 * Never throws. Returns true when it was persisted, false when only kept in memory.
 */
export function storeCode(code, id, storage) {
  const value = { code: normalizeCode(code), id };
  sessionInvite = value;
  try {
    (storage ?? globalThis.localStorage).setItem(INVITE_STORAGE_KEY, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}
