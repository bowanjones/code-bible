// js/habits.js: the check-in streak, rewards, and the reading goal tracker.
const test = require('node:test');
const assert = require('node:assert/strict');
const { Habits, HABIT_REWARDS } = require('../../js/habits.js');
const { loadApp } = require('./helpers/load');
const { BOOKS } = loadApp(['js/data.js'], ['BOOKS']);

const state = () => ({ checkins: {}, activity: {}, goal: null, profile: {}, progress: {} });
const NOW = new Date(2026, 10, 25, 12);                      // Wednesday 25 Nov 2026
const key = n => Habits.addDays(Habits.dayKey(NOW), n);       // key(-1) = yesterday
const days = (st, list) => list.forEach(n => { st.checkins[key(n)] = true; });

test('dates are local calendar days, and weeks start on Sunday', () => {
  assert.equal(Habits.dayKey(NOW), '2026-11-25');
  assert.equal(Habits.addDays('2026-11-30', 1), '2026-12-01');
  assert.equal(Habits.addDays('2026-03-01', -1), '2026-02-28');
  assert.equal(Habits.weekStart('2026-11-25'), '2026-11-22');
});

test('streak, best streak and total days', () => {
  const st = state();
  days(st, [0, -1, -2, -5, -6, -7, -8]);
  assert.equal(Habits.streak(st, NOW), 3);
  assert.equal(Habits.bestStreak(st), 4);
  assert.equal(Habits.totalDays(st), 7);
  const notYet = state(); days(notYet, [-1, -2]);
  assert.equal(Habits.streak(notYet, NOW), 2, 'not opened yet today: yesterday’s streak still stands');
});

test('checking in once a day unlocks rewards by total days, and they never lock again', () => {
  const st = state();
  const first = Habits.checkIn(st, NOW);
  assert.equal(first.isNewDay, true);
  assert.deepEqual(first.newUnlocks.map(r => r.id).sort(), ['seedling', 'seeker']);
  assert.equal(Habits.checkIn(st, NOW).newUnlocks.length, 0, 'same day: nothing new');
  for (let i = 1; i < 30; i++) st.checkins[key(-i - 5)] = true;          // 30 days, with a gap
  assert.equal(Habits.streak(st, NOW), 1);
  const ids = Habits.unlocked(st).map(r => r.id);
  ['lion', 'disciple', 'bronze'].forEach(id => assert.ok(ids.includes(id), `${id} unlocks at 30 days, streak or not`));
  assert.ok(!ids.includes('gold'), 'gold is a year');
});

test('every reward unlocks by total days, never by a streak, and each list is in order', () => {
  assert.ok(HABIT_REWARDS.every(r => !('streak' in r)), 'no streak rewards');
  ['badge', 'title', 'color', 'style'].forEach(kind => {
    const days = HABIT_REWARDS.filter(r => r.kind === kind && !r.readThroughs).map(r => r.days);
    assert.deepEqual(days, [...days].sort((a, b) => a - b), `${kind}s go from fewest days to most`);
  });
  const gappy = state();
  days(gappy, [0, -2, -4, -6, -8, -10, -12, -14, -16, -18]);       // 10 days, never two in a row
  assert.ok(Habits.isUnlocked(HABIT_REWARDS.find(r => r.id === 'flame'), gappy));
});

test('reading the whole Bible unlocks its own rewards, and they stay after starting again', () => {
  const st = state();
  days(st, [0]);
  const scroll = HABIT_REWARDS.find(r => r.id === 'scroll');
  assert.ok(!Habits.isUnlocked(scroll, st));
  BOOKS.forEach(([b, n]) => { for (let c = 1; c <= n; c++) st.progress[`${b}-${c}`] = true; });
  assert.equal(Habits.readThroughCount(st), 1);
  assert.ok(Habits.isUnlocked(scroll, st));
  st.readThroughs = [{ finished: '2026-11-30' }];
  st.progress = {};
  assert.equal(Habits.readThroughCount(st), 1, 'the finished read-through still counts');
  assert.ok(Habits.isUnlocked(scroll, st) && !Habits.isUnlocked(HABIT_REWARDS.find(r => r.id === 'books'), st));
  assert.ok(Habits.upcoming(st, 50).every(u => !u.reward.readThroughs), 'Coming up lists day rewards only');
});

test('a gold title takes a year, and royal purple two', () => {
  const st = state();
  for (let i = 0; i < 365; i++) st.checkins[key(-i)] = true;
  const colors = Habits.unlocked(st, 'color').map(r => r.id);
  assert.ok(colors.includes('gold') && !colors.includes('purple'));
  assert.ok(Habits.unlocked(st, 'badge').some(r => r.id === 'crown'));
});

test('the profile only shows rewards that are really unlocked', () => {
  const st = state();
  days(st, [0]);
  Habits.setProfile(st, { name: 'Bowan', badge: 'crown', title: 'seeker', color: 'gold' });
  const d = Habits.display(st);
  assert.equal(d.name, 'Bowan');
  assert.equal(d.badge, '', 'crown is not unlocked yet');
  assert.equal(d.title, 'Seeker');
  assert.equal(d.color, '');
});

test('every reward has a name, a kind, and a clear way to unlock it', () => {
  const ids = new Set();
  HABIT_REWARDS.forEach(r => {
    assert.ok(r.id && !ids.has(r.id)); ids.add(r.id);
    assert.ok(['badge', 'title', 'color', 'style'].includes(r.kind));
    assert.ok((r.days >= 0) !== (r.readThroughs >= 1), `${r.id}: days or read-throughs, not both`);
    if (r.kind === 'badge') assert.ok(r.icon, `${r.id} needs an icon`);
  });
});

test('goals: minutes a day, counted from reading time', () => {
  const st = state();
  Habits.setGoal(st, { type: 'minutes', amount: 5, per: 'day' });
  Habits.addActivity(st, 'seconds', 200, NOW);
  let p = Habits.goalProgress(st, NOW);
  assert.equal(p.value, 3); assert.equal(p.met, false); assert.equal(p.history.length, 7);
  Habits.addActivity(st, 'seconds', 100, NOW);
  p = Habits.goalProgress(st, NOW);
  assert.equal(p.value, 5); assert.equal(p.met, true);
  assert.equal(Habits.describeGoal(st.goal), '5 minutes a day');
});

test('goals: days a week, and how many periods in a row were met', () => {
  const st = state();
  Habits.setGoal(st, { type: 'days', amount: 1, per: 'day' });
  assert.equal(st.goal.per, 'week', 'a days goal is always per week');
  [0, -7, -14].forEach(n => Habits.addActivity(st, 'chapters', 1, Habits.keyToDate(key(n))));
  const p = Habits.goalProgress(st, NOW);
  assert.equal(p.met, true);
  assert.equal(p.inRow, 3);
  assert.equal(Habits.describeGoal(st.goal), 'Read on 1 day a week');
  Habits.setGoal(st, null);
  assert.equal(Habits.goalProgress(st, NOW), null);
});

test('old activity is trimmed, check-ins are kept', () => {
  const st = state();
  st.activity[key(-500)] = { seconds: 9 };
  st.checkins[key(-500)] = true;
  Habits.checkIn(st, NOW);
  assert.ok(!st.activity[key(-500)]);
  assert.ok(st.checkins[key(-500)]);
});

test('rest days: every 7 days in a row earns one (up to 2), and a missed day uses one instead of breaking the streak', () => {
  const run = (from, to) => { const out = []; for (let n = from; n <= to; n++) out.push(n); return out; };
  // 7 days in a row (-9..-3), then a missed day (-2), then back (-1, 0).
  const st = state(); days(st, [...run(-9, -3), -1, 0]);
  let i = Habits.streakInfo(st, NOW);
  assert.equal(i.streak, 9, 'the rest day kept the streak going (and does not add to it)');
  assert.deepEqual(i.used, [key(-2)]);
  assert.equal(i.restDays, 0, 'the one rest day earned was used');

  // Only 6 days in a row before the miss: no rest day yet, so the streak starts again.
  const st2 = state(); days(st2, [...run(-8, -3), -1, 0]);
  assert.equal(Habits.streak(st2, NOW), 2);
  assert.deepEqual(Habits.streakInfo(st2, NOW).used, []);

  // 21 days in a row earns 3, but you can only hold 2; then two missed days are both covered.
  const st3 = state(); days(st3, [...run(-23, -3), 0]);
  i = Habits.streakInfo(st3, NOW);
  assert.equal(i.streak, 22);
  assert.deepEqual(i.used, [key(-2), key(-1)]);
  assert.equal(i.restDays, 0);

  // Holding the most rest days: toNext is 0; holding one: days until the next.
  const st4 = state(); days(st4, run(-13, 0));
  assert.equal(Habits.streakInfo(st4, NOW).restDays, 2);
  assert.equal(Habits.streakInfo(st4, NOW).toNext, 0);
  const st5 = state(); days(st5, run(-9, 0));
  assert.equal(Habits.streakInfo(st5, NOW).restDays, 1);
  assert.equal(Habits.streakInfo(st5, NOW).toNext, 4);

  // Today is never "missed": a 7-day run up to yesterday keeps its rest day for now.
  const st6 = state(); days(st6, run(-7, -1));
  assert.equal(Habits.streakInfo(st6, NOW).restDays, 1);
  assert.deepEqual(Habits.streakInfo(st6, NOW).used, []);
});

test('checking in after a missed day says a rest day covered it', () => {
  const st = state(); for (let n = -9; n <= -3; n++) st.checkins[key(n)] = true;   // 7 in a row, then -2 and -1 missed
  st.checkins[key(-1)] = true;                                                       // back yesterday: -2 was covered
  const r = Habits.checkIn(st, NOW);
  assert.ok(r.isNewDay);
  assert.deepEqual(r.restUsed, [], 'the gap was covered before the last visit, so nothing new to announce');
  const st3 = state(); for (let n = -8; n <= -2; n++) st3.checkins[key(n)] = true;  // 7 in a row up to -2, missed -1
  const r3 = Habits.checkIn(st3, NOW);
  assert.deepEqual(r3.restUsed, [key(-1)], 'yesterday was missed and covered by a rest day');
  assert.equal(r3.streakInfo.streak, 8);
});

test('monthly recap: time, chapters, verses, notes, streaks and books for one month', () => {
  const st = state();
  st.activity = {
    '2026-10-30': { seconds: 600, chapters: 2, verses: 50 },
    '2026-11-02': { seconds: 900, chapters: 3, verses: 80, notes: 2, stops: 4 },
    '2026-11-03': { seconds: 300, chapters: 1, verses: 22 },
    '2026-11-05': { seconds: 30 }                                   // under a minute: opened, not "read"
  };
  ['2026-11-01', '2026-11-02', '2026-11-03', '2026-11-05'].forEach(k => { st.checkins[k] = true; });
  st.readOn = { 'Ruth-1': '2026-11-02', 'Ruth-2': '2026-11-02', 'Ruth-3': '2026-11-03', 'John-1': '2026-11-02', 'Mark-1': '2026-10-30' };
  st.booksFinished = { Jonah: '2026-11-03', Ruth: '2026-12-01' };
  const m = Habits.monthSummary(st, 2026, 10, NOW);                 // November, up to the 25th
  assert.equal(m.minutes, 21);                                    // 1,230 seconds
  assert.equal(m.chapters, 4);
  assert.equal(m.verses, 102);
  assert.equal(m.notes, 2);
  assert.equal(m.stops, 4);
  assert.equal(m.daysRead, 2);
  assert.equal(m.daysOpened, 4);
  assert.equal(m.bestStreak, 3);
  assert.deepEqual(m.booksFinished, ['Jonah']);
  assert.deepEqual(m.topBook, { book: 'Ruth', chapters: 3 });
  assert.equal(m.complete, false);
  assert.equal(m.empty, false);
  const c = Habits.monthCompare(st, 2026, 10, NOW);
  assert.equal(c.prev.minutes, 10);
  assert.equal(c.minutesChange, 110);
  assert.equal(Habits.monthSummary(st, 2026, 8, NOW).empty, true, 'September: nothing yet');
});

test('a daily goal shows this week from Sunday to Saturday, with the days to come marked', () => {
  const st = state();
  Habits.setGoal(st, { type: 'chapters', amount: 1, per: 'day' });
  Habits.addActivity(st, 'chapters', 1, Habits.keyToDate(key(-1)));           // Tuesday
  const p = Habits.goalProgress(st, NOW);                                      // Wednesday 25 Nov
  assert.deepEqual(p.history.map(h => h.label), ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']);
  assert.equal(p.history[0].key, '2026-11-22');
  assert.deepEqual(p.history.map(h => h.met), [false, false, true, false, false, false, false]);
  assert.deepEqual(p.history.map(h => h.future), [false, false, false, false, true, true, true]);
  assert.equal(p.history.find(h => h.current).label, 'Wed');
});
