import test from 'node:test';
import assert from 'node:assert/strict';
import { statusOf, isPublished, readerNote, reviewPreviewEnabled, visible } from '../../js/review.js';

const log = {
  'A': { status: 'approved', note: 'n-a' },
  'B': { status: 'approved-with-note', note: 'caution b' },
  'C': { status: 'needs-review', note: 'n-c' },
  'D': { status: 'on-hold', note: '' },
  'E': { status: 'not-included', note: '' },
};
const items = { 'note:e001': { status: 'approved', note: '' }, 'merged:e001': { status: 'needs-review', note: '' } };

test('statusOf / isPublished / readerNote', () => {
  assert.equal(statusOf('log:A', log, items), 'approved');
  assert.equal(statusOf('note:e001', log, items), 'approved');
  assert.equal(statusOf('log:missing', log, items), 'needs-review');
  assert.equal(statusOf('unique:e999', log, items), 'needs-review');
  assert.equal(statusOf(undefined, log, items), 'needs-review');
  for (const [k, want] of [['A', true], ['B', true], ['C', false], ['D', false], ['E', false]]) {
    assert.equal(isPublished(`log:${k}`, log, items), want, k);
  }
  assert.equal(readerNote('log:B', log, items), 'caution b');
  assert.equal(readerNote('log:A', log, items), '');
  assert.equal(readerNote('log:C', log, items), '');
});

const loc = (hostname, search = '?review=1') => ({ hostname, search });

test('preview only on local/private hosts with ?review=1', () => {
  for (const h of ['localhost', '127.0.0.1', '[::1]', '10.0.0.5', '10.255.1.1', '172.16.0.1', '172.31.255.254', '192.168.1.20']) {
    assert.equal(reviewPreviewEnabled(loc(h)), true, h);
    assert.equal(reviewPreviewEnabled(loc(h, '')), false, `${h} without flag`);
    assert.equal(reviewPreviewEnabled(loc(h, '?review=0')), false);
  }
  for (const h of ['example.org', 'curtmcniff.github.io', '172.15.0.1', '172.32.0.1', '192.169.1.1', '11.0.0.1',
    '10.0.0.5.example.org', 'localhost.example.org', '8.8.8.8', '300.1.1.1', '']) {
    assert.equal(reviewPreviewEnabled(loc(h)), false, h);
  }
  assert.equal(reviewPreviewEnabled(null), false);
});

test('visible = published or preview', () => {
  assert.equal(visible('log:ZZZ-missing', loc('example.org')), false);
  assert.equal(visible('log:ZZZ-missing', loc('localhost')), true);
});
