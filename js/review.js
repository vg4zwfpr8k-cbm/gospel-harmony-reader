// review.js - the review gate (ARCHITECTURE §2.5).
// Only 'approved' and 'approved-with-note' items are shown to readers. Anything unknown is
// 'needs-review' (hidden). The preview switch (?review=1) works on local/LAN hosts only.

import { REVIEW_LOG, ITEM_REVIEW } from '../data/review-status.js';

export const STATUSES = ['approved', 'approved-with-note', 'needs-review', 'on-hold', 'not-included'];
const PUBLISHED = new Set(['approved', 'approved-with-note']);

function entryOf(reviewKey, log = REVIEW_LOG, items = ITEM_REVIEW) {
  if (typeof reviewKey !== 'string') return null;
  if (reviewKey.startsWith('log:')) return log[reviewKey.slice(4)] || null;
  return items[reviewKey] || log[reviewKey] || null;
}

/** Status id for a review key ('log:<Resource>' or 'note:e072' / 'merged:e072' / 'unique:e072'). */
export function statusOf(reviewKey, log, items) {
  const e = entryOf(reviewKey, log, items);
  return e && STATUSES.includes(e.status) ? e.status : 'needs-review';
}

/** True for approved and approved-with-note. */
export function isPublished(reviewKey, log, items) {
  return PUBLISHED.has(statusOf(reviewKey, log, items));
}

/** The reader-facing note: only for 'approved-with-note', taken from the log's cautions/notes text. */
export function readerNote(reviewKey, log, items) {
  if (statusOf(reviewKey, log, items) !== 'approved-with-note') return '';
  const e = entryOf(reviewKey, log, items);
  return (e && e.note) || '';
}

/**
 * Review preview: only on localhost, 127.0.0.1, [::1], 10.x, 172.16-31.x or 192.168.x
 * hosts AND with ?review=1. `location` needs hostname and search (default window.location).
 */
export function reviewPreviewEnabled(location = globalThis.location) {
  if (!location) return false;
  const host = String(location.hostname || '').toLowerCase();
  const isLocal = host === 'localhost' || host === '127.0.0.1' || host === '[::1]' || host === '::1'
    || isPrivateIPv4(host);
  if (!isLocal) return false;
  return new URLSearchParams(String(location.search || '')).get('review') === '1';
}

function isPrivateIPv4(host) {
  const m = /^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/.exec(host);
  if (!m) return false;
  const o = m.slice(1).map(Number);
  if (o.some((n) => n > 255)) return false;
  return o[0] === 10 || (o[0] === 172 && o[1] >= 16 && o[1] <= 31) || (o[0] === 192 && o[1] === 168);
}

/** Published, or preview enabled for this location. */
export function visible(reviewKey, location = globalThis.location) {
  return isPublished(reviewKey) || reviewPreviewEnabled(location);
}
