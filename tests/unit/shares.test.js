// Sharing with friends (js/shares.js): the messages, labels and checks that need no browser.
// The full flow (two people sending and replying) is in tests/e2e/shares.spec.js.
const test = require('node:test');
const assert = require('node:assert/strict');
const { Shares: S } = require('../../js/shares.js');

test('every answer from the database gets a clear message', () => {
  assert.deepEqual(S.sendMessage('sent', 'bob'), { kind: 'ok', text: 'Sent to @bob.' });
  ['not_friends', 'not_found', 'need_username', 'too_many', 'something odd'].forEach(code =>
    assert.equal(S.sendMessage(code, 'bob').kind, 'bad', code));
  assert.match(S.sendMessage('not_friends', 'bob').text, /aren.t friends/);
});

test('times read the way people say them', () => {
  const now = Date.parse('2026-12-01T12:00:00Z');
  assert.equal(S.timeLabel('2026-12-01T11:59:40Z', now), 'just now');
  assert.equal(S.timeLabel('2026-12-01T11:45:00Z', now), '15 min ago');
  assert.equal(S.timeLabel('2026-12-01T07:00:00Z', now), '5 h ago');
  assert.equal(S.timeLabel('2026-11-30T09:00:00Z', now), 'yesterday');
  assert.equal(S.timeLabel('nonsense', now), '');
});

test('a share must have something in it, and stay within the limits', () => {
  const item = { kind: 'scripture', book: 'John', chapter: 3, passage: 'For God so loved the world' };
  assert.equal(S.problemWith(item, ''), null);
  assert.equal(S.problemWith({ ...item, passage: '' }, 'just a thought'), null);
  assert.ok(S.problemWith({ ...item, passage: '  ' }, ''));
  assert.ok(S.problemWith({ ...item, chapter: 0 }, ''));
  assert.ok(S.problemWith(item, 'x'.repeat(S.MAX_NOTE + 1)));
  assert.ok(S.problemWith({ ...item, passage: 'x'.repeat(20001) }, ''));
});

test('chapter titles split into book and chapter, numbered books included', () => {
  assert.deepEqual(S.parseChapterTitle('Genesis 1'), { book: 'Genesis', chapter: 1 });
  assert.deepEqual(S.parseChapterTitle('1 Samuel 17'), { book: '1 Samuel', chapter: 17 });
  assert.deepEqual(S.parseChapterTitle('Song of Solomon 2'), { book: 'Song of Solomon', chapter: 2 });
  assert.equal(S.parseChapterTitle('Genesis'), null);
});

test('the unread count counts only what is new', () => {
  assert.equal(S.unreadCount([{ unread: true }, { unread: false }, { unread: true }, null]), 2);
  assert.equal(S.unreadCount(null), 0);
});
