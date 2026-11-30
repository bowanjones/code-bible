// js/plans.js: building reading plans, and tracking where you are in one.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const { loadApp, ROOT } = require('./helpers/load');

const app = () => loadApp(['js/data.js', 'js/habits.js', 'js/plans.js'], ['Plans', 'BOOKS', 'Habits', 'PLAN_TEMPLATES', 'TOPICAL_STUDIES']);
const plain = x => JSON.parse(JSON.stringify(x));
const NOW = new Date(2026, 10, 30, 9);

test('chapters are spread evenly, with no empty days and none left out', () => {
  const { Plans } = app();
  const days = Plans.spread(Plans.chaptersOf(['Psalms']), 30);
  assert.equal(days.length, 30);
  assert.ok(days.every(d => d.c.length === 5));
  const odd = Plans.spread(Plans.chaptersOf(['Genesis']), 7);
  assert.deepEqual(odd.map(d => d.c.length).reduce((a, b) => a + b), 50);
  assert.ok(Math.max(...odd.map(d => d.c.length)) - Math.min(...odd.map(d => d.c.length)) <= 1, 'within one chapter of each other');
  assert.equal(Plans.spread(Plans.chaptersOf(['Jude']), 30).length, 1, 'never more days than chapters');
});

test('every ready-made plan covers its books exactly once, in order', () => {
  const { Plans, PLAN_TEMPLATES, BOOKS } = app();
  PLAN_TEMPLATES.forEach(t => {
    const p = Plans.fromTemplate(t.id, NOW);
    const all = p.days.flatMap(d => d.c);
    assert.deepEqual(plain(all), plain(Plans.chaptersOf(Plans.booksFrom(t.books))), t.id);
    assert.equal(p.days.length, Math.min(t.days, all.length), t.id);
  });
  assert.equal(Plans.fromTemplate('bible-year', NOW).days.flatMap(d => d.c).length, BOOKS.reduce((n, b) => n + b[1], 0));
});

test('topical studies only point at real chapters, with a focus for every day', () => {
  const { TOPICAL_STUDIES, BOOKS } = app();
  TOPICAL_STUDIES.forEach(s => {
    assert.ok(s.days.length >= 5, s.id);
    s.days.forEach(([[book, ch], focus]) => {
      const row = BOOKS.find(b => b[0] === book);
      assert.ok(row && ch >= 1 && ch <= row[1], `${s.id}: ${book} ${ch} is not a chapter`);
      assert.ok(focus && focus.length <= 120, `${s.id}: ${book} ${ch} needs a short focus`);
    });
  });
});

test('labels group a run of chapters: "Genesis 1–3; Exodus 1"', () => {
  const { Plans } = app();
  assert.equal(Plans.label({ c: [['Genesis', 1], ['Genesis', 2], ['Genesis', 3], ['Exodus', 1]] }), 'Genesis 1–3; Exodus 1');
  assert.equal(Plans.label({ c: [['Psalms', 23], ['Psalms', 27]] }), 'Psalms 23; Psalms 27');
});

test('where you are: the next day to read, and how that compares with the calendar', () => {
  const { Plans, Habits } = app();
  const p = Plans.fromStudy('peace', NOW);
  p.startDate = Habits.addDays(Habits.dayKey(NOW), -3);          // started 3 days ago: day 4 is today
  let st = Plans.status(p, NOW);
  assert.equal(st.next, 0);
  assert.equal(st.behind, 4);
  p.done = { 0: 'x', 1: 'x', 2: 'x', 3: 'x', 4: 'x' };
  st = Plans.status(p, NOW);
  assert.equal(st.next, 5);
  assert.equal(st.behind, -1);
  assert.equal(Plans.statusText(st), '1 day ahead.');
  p.done = { 0: 'x', 2: 'x' };
  assert.equal(Plans.status(p, NOW).next, 1, 'the first day not done, even if a later one is');
  p.days.forEach((_, i) => { p.done[i] = 'x'; });
  assert.equal(Plans.status(p, NOW).finished, true);
  assert.equal(Plans.status(p, NOW).next, null);
});

test('plans from picked books get a sensible name', () => {
  const { Plans } = app();
  assert.equal(Plans.fromBooks(['Ruth'], 4, '', NOW).title, 'Ruth in 4 days');
  assert.equal(Plans.fromBooks(['John', 'Mark'], 10, '', NOW).title, '2 books in 10 days');
  assert.deepEqual(plain(Plans.fromBooks(['John', 'Mark'], 10, 'x', NOW).days[0].c[0]), ['Mark', 1], 'always in Bible order');
});

test('plans sync between devices: both sides kept, days done on either kept, removed stays removed', () => {
  const { mergeStates } = require('../../js/cloud.js');
  const m = mergeStates(
    { plans: { a: { id: 'a', title: 'A', done: { 0: 'd' }, updatedAt: 5 }, r: { id: 'r', removed: true, updatedAt: 9 } } },
    { plans: { a: { id: 'a', title: 'A edited', done: { 1: 'd' }, updatedAt: 6 }, r: { id: 'r', title: 'R', done: { 0: 'd' }, updatedAt: 8 }, b: { id: 'b', title: 'B', done: {}, updatedAt: 1 } } });
  assert.equal(m.plans.a.title, 'A edited');
  assert.deepEqual(plain(m.plans.a.done), { 0: 'd', 1: 'd' });
  assert.equal(m.plans.r.removed, true);
  assert.ok(m.plans.b);
});

test('the shared-plan database functions are locked down like the friends ones', () => {
  const sql = fs.readFileSync(path.join(ROOT, 'supabase', 'schema.sql'), 'utf8');
  const fns = ['plan_share(text, text, jsonb)', 'plan_get(text)', 'plan_join(text)', 'plan_leave(text)', 'plan_progress(text, jsonb)',
    'plan_comments_list(text, integer)', 'plan_comment_add(text, integer, text)', 'plan_comment_delete(bigint)'];
  fns.forEach(f => {
    const esc = f.replace(/[()]/g, '\\$&');
    assert.match(sql, new RegExp(`revoke all on function public\\.${esc}\\s+from public, anon`), `${f} must be revoked from anon`);
    assert.match(sql, new RegExp(`grant execute on function public\\.${esc}\\s+to authenticated`), `${f} must be granted to signed-in users`);
  });
  ['reading_plans', 'plan_members', 'plan_comments'].forEach(t => assert.match(sql, new RegExp(`revoke all on public\\.${t} from anon, authenticated`), `${t}: no direct access`));
  assert.match(sql, /plan_comments_body check \(char_length\(btrim\(body\)\) between 1 and 500\)/);
});
