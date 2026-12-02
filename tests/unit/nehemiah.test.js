// Nehemiah's Wall (NehemiahLogic in js/games/nehemiah.js), with a bot that holds all eight waves.
const test = require('node:test');
const assert = require('node:assert/strict');
const { loadApp } = require('./helpers/load');

const { NehemiahLogic: L, GameRegistry } = loadApp(
  ['js/games/registry.js', 'js/games/arcade-engine.js', 'js/games/nehemiah.js'],
  ['NehemiahLogic', 'GameRegistry']
);
const C = L.CFG;
const DT = 1 / 30;
const runUntil = (s, done, max = 30 * 600) => { const ev = []; for (let i = 0; i < max && !done(s); i++) ev.push(...L.step(s, DT)); return ev; };

function goodSpots(range) {
  const spots = [];
  for (let c = 0; c < C.COLS; c++) for (let r = 0; r <= 9; r++) {
    if (!L.buildable(c, r)) continue;
    let seen = 0;
    for (let d = 0; d < L.LENGTH; d += 0.25) { const p = L.at(d); if (Math.hypot(p.x - c - 0.5, p.y - r - 0.5) <= range) seen++; }
    spots.push({ c, r, seen });
  }
  return spots.sort((a, b) => b.seen - a.seen);
}

test("Nehemiah's Wall is its own game, with its own high score", () => {
  const g = GameRegistry.get('nehemiah');
  assert.ok(g);
  assert.ok(!g.stub);
  assert.notEqual(g.id, 'towerdefense');
});

test('four kinds of post, each explained', () => {
  assert.equal(Object.keys(L.POSTS).join(), 'builder,spear,bow,trumpet');
  Object.values(L.POSTS).forEach(p => assert.ok(p.what.length > 20 && p.cost > 0));
});

test('build beside the road, not on it; upgrade up to three levels; remove for some silver back', () => {
  const s = L.newState();
  s.silver = 1000;
  assert.equal(L.build(s, 'builder', 1, 0), false, 'the road');
  assert.ok(L.build(s, 'builder', 3, 3));
  assert.equal(L.build(s, 'bow', 3, 3), false, 'already taken');
  const p = L.postAt(s, 3, 3), before = L.stats(p);
  assert.ok(L.upgrade(s, 3, 3));
  const after = L.stats(p);
  assert.ok(after.dmg > before.dmg && after.rate > before.rate && after.range > before.range);
  assert.ok(L.upgrade(s, 3, 3));
  assert.equal(L.upgrade(s, 3, 3), false);
  const silver = s.silver, value = L.sellValue(p);
  assert.ok(L.sell(s, 3, 3));
  assert.equal(s.silver, silver + value);
  assert.equal(s.posts.length, 0);
});

test('a trumpeter makes nearby posts strike faster', () => {
  const s = L.newState();
  s.silver = 1000;
  L.build(s, 'bow', 3, 3);
  const p = L.postAt(s, 3, 3), slow = L.stats(p, s).rate;
  L.build(s, 'trumpet', 4, 3);
  assert.ok(L.stats(p, s).rate > slow * 1.3);
  assert.ok(L.boostAt(s, 3, 3) > 0);
  assert.equal(L.boostAt(s, 8, 9), 0);
});

test('nothing happens until Start; then the waves keep coming by themselves', () => {
  const s = L.newState();
  for (let i = 0; i < 300; i++) L.step(s, DT);
  assert.equal(s.wave, 0);
  assert.ok(L.start(s));
  assert.equal(s.phase, 'wave');
  s.wall = 1000;                                   // no posts: let them all through, and see the next wave arrive on its own
  const ev = runUntil(s, x => x.wave >= 3);
  assert.ok(ev.includes('wave-done') && ev.includes('wave'));
  assert.equal(s.wave, 3);
});

test('Pause stops everything; Next wave now skips the breather', () => {
  const s = L.newState();
  L.start(s);
  runUntil(s, x => x.raiders.length > 0);
  const d = s.raiders[0].d;
  L.setPaused(s, true);
  for (let i = 0; i < 100; i++) L.step(s, DT);
  assert.equal(s.raiders[0].d, d);
  L.setPaused(s, false);
  s.wall = 1000;
  runUntil(s, x => x.phase === 'break');
  assert.ok(s.breather > 0);
  assert.ok(L.nextNow(s));
  assert.equal(s.wave, 2);
  assert.equal(s.phase, 'wave');
});

test('a spearman holds a raider back for a moment', () => {
  const s = L.newState();
  s.silver = 1000;
  const spot = goodSpots(L.POSTS.spear.range)[0];
  L.build(s, 'spear', spot.c, spot.r);
  L.start(s);
  runUntil(s, x => x.raiders.some(e => e.hold > 0), 30 * 60);
  assert.ok(s.raiders.some(e => e.hold > 0));
});

test('with no defence the wall falls', () => {
  const s = L.newState();
  L.start(s);
  const ev = runUntil(s, x => x.over);
  assert.ok(ev.includes('lost'));
  assert.equal(s.won, false);
});

test('a sensible plan holds all eight waves and the wall is finished', () => {
  const s = L.newState();
  const spots = goodSpots(1.9);
  const plan = ['builder', 'spear', 'builder', 'bow', 'trumpet', 'spear', 'bow', 'bow', 'spear', 'trumpet', 'bow', 'bow'];
  let i = 0;
  const spend = () => {
    for (let guard = 0; guard < 100 && !s.over; guard++) {
      const kind = plan[i];
      if (kind && s.silver >= L.POSTS[kind].cost) {
        const spot = spots.find(p => !L.postAt(s, p.c, p.r));
        L.build(s, kind, spot.c, spot.r); i++;
      } else {
        const p = s.posts.filter(q => q.kind !== 'trumpet').find(q => q.level < 3 && s.silver >= L.upgradeCost(q));
        if (!p || (kind && s.silver < L.POSTS[kind].cost + 40 && i < plan.length)) break;
        if (!L.upgrade(s, p.c, p.r)) break;
      }
    }
  };
  spend();
  L.start(s);
  for (let k = 0; k < 30 * 900 && !s.over; k++) {
    const ev = L.step(s, DT);
    if (ev.includes('wave-done')) spend();
  }
  assert.equal(s.won, true, `fell on wave ${s.wave}`);
  assert.ok(s.wall >= 10, `held, but the wall is at ${s.wall}`);
});
