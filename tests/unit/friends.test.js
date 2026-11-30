// Friends and shared notes, the parts that need no browser: messages, grouping, and the rules the app
// and the database must agree on. The screens are tested in tests/e2e/friends.spec.js, and the database
// rules are checked in tests/unit/project.test.js.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { Friends: F } = require('../../js/friends.js');
const { loadCore, ROOT } = require('./helpers/load');
const { BOOKS } = loadCore();

const sql = fs.readFileSync(path.join(ROOT, 'supabase', 'schema.sql'), 'utf8');

test('every kind of reply to a friend request has a clear message', () => {
  const ok = ['sent', 'accepted', 'already_friends', 'already_requested'];
  const bad = ['not_found', 'self', 'need_username', 'too_many'];
  ok.forEach(code => assert.equal(F.requestMessage(code, 'ann').kind, 'ok', code));
  bad.forEach(code => assert.equal(F.requestMessage(code, 'ann').kind, 'bad', code));
  assert.match(F.requestMessage('sent', 'ann').text, /@ann/);
  assert.match(F.requestMessage('sent', 'ann').text, /accept/);
  assert.match(F.requestMessage('not_found', 'ann').text, /@ann/);
  assert.match(F.requestMessage('need_username').text, /Settings/);
  assert.equal(F.requestMessage('something-new', 'x').kind, 'bad', 'an unknown reply is never reported as success');
  assert.ok(F.requestMessage('sent').text.includes('them'), 'works without a name');
});

test('the friends list is split into friends, requests for you, and requests you sent', () => {
  const g = F.groupList([
    { username: 'ann', status: 'accepted', direction: 'friend' },
    { username: 'bob', status: 'pending', direction: 'incoming' },
    { username: 'cat', status: 'pending', direction: 'outgoing' },
    { username: 'dan', status: 'accepted', direction: 'friend' },
    { username: 5, direction: 'friend' }, null, { direction: 'friend' }, { username: 'eve', direction: 'mystery' }
  ]);
  assert.deepEqual(g, { friends: ['ann', 'dan'], incoming: ['bob'], outgoing: ['cat'] });
  assert.deepEqual(F.groupList(null), { friends: [], incoming: [], outgoing: [] });
  assert.deepEqual(F.groupList('nope'), { friends: [], incoming: [], outgoing: [] });
});

test('sharing is only offered to people who are signed in and have a username', () => {
  assert.match(F.sharingProblem(false, false), /Sign in/);
  assert.match(F.sharingProblem(false, true), /Sign in/);
  assert.match(F.sharingProblem(true, false), /username/);
  assert.equal(F.sharingProblem(true, true), null);
  assert.match(F.sharingProblem(false, false), /private/i, 'tells them their notes are still private');
});

test('errors are turned into calm messages and never show raw technical text', () => {
  assert.match(F.errorMessage({ message: 'new row for relation "shared_notes" violates check constraint "shared_notes_size"' }), /too long to share/);
  assert.match(F.errorMessage(new Error('Choose a username first')), /username/);
  assert.match(F.errorMessage({ message: 'Not signed in' }), /sign in again/i);
  assert.match(F.errorMessage({ message: 'TypeError: Failed to fetch' }), /Couldn.t reach your account/);
  for (const raw of [{ message: 'duplicate key value violates unique constraint "x"' }, 'weird', null, undefined, {}]) {
    const msg = F.errorMessage(raw);
    assert.match(msg, /Something went wrong/);
    assert.ok(!/constraint|duplicate|relation|sql/i.test(msg));
  }
});

test('"updated" labels are friendly', () => {
  const now = Date.parse('2026-11-10T12:00:00Z');
  assert.equal(F.updatedLabel('2026-11-10T08:00:00Z', now), 'Updated today');
  assert.equal(F.updatedLabel('2026-11-09T08:00:00Z', now), 'Updated yesterday');
  assert.equal(F.updatedLabel('2026-11-06T12:00:00Z', now), 'Updated 4 days ago');
  assert.match(F.updatedLabel('2026-09-01T12:00:00Z', now), /^Updated [A-Z][a-z]+ \d+$/);
  assert.equal(F.updatedLabel('not a date', now), '');
  assert.equal(F.updatedLabel(undefined, now), '');
});

test('every chapter of the Bible fits the database\u2019s rule for a shared note\u2019s chapter key', () => {
  const rule = /^[A-Za-z0-9 ]{1,40}-[0-9]{1,3}$/;                                    // the same pattern as schema.sql
  assert.ok(sql.includes("chapter_key ~ '^[A-Za-z0-9 ]{1,40}-[0-9]{1,3}$'"), 'the rule in the SQL changed: update this test and the app');
  let count = 0;
  for (const [book, chapters] of BOOKS) for (let c = 1; c <= chapters; c++) {
    assert.match(F.chapterKey(book, c), rule, `${book} ${c} could never be shared`);
    count++;
  }
  assert.equal(count, 1189);
  assert.equal(F.chapterKey('1 Samuel', 10), '1 Samuel-10');
});

test('the app and the database agree on usernames and note size', () => {
  assert.equal(F.USERNAME_RE.source, '^[A-Za-z0-9_]{3,20}$');
  assert.ok(sql.includes("username ~ '^[A-Za-z0-9_]{3,20}$'"), 'profiles.username rule changed');
  assert.equal(F.MAX_SHARED_NOTE, 20000);
  assert.ok(sql.includes('char_length(body) <= 20000'), 'shared_notes size limit changed');
  ['ann', 'Bo_Jones', 'a_b', 'x'.repeat(20)].forEach(n => assert.ok(F.USERNAME_RE.test(n), n));
  ['ab', 'x'.repeat(21), 'has space', 'a-b', '@ann', "o'neil", ''].forEach(n => assert.ok(!F.USERNAME_RE.test(n), n));
});
