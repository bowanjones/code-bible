// Jericho Defense rules (JerichoDefenseLogic in js/games/towerdefense.js), including a bot
// that holds all seven days. See docs/ADDING_A_GAME.md.
const test = require('node:test');
const assert = require('node:assert/strict');
const { loadApp } = require('./helpers/load');

const { JerichoDefenseLogic: L, GameRegistry } = loadApp(
  ['js/games/registry.js', 'js/games/arcade-engine.js', 'js/games/towerdefense.js'],
  ['JerichoDefenseLogic', 'GameRegistry']
);
const C = L.CFG;
const runDay = (s, dt = 1 / 30) => { const ev = []; for (let i = 0; i < 30 * 400 && s.phase === 'wave'; i++) ev.push(...L.step(s, dt)); return ev; };

// Squares beside the road, ordered by how much road each one can see (best first).
function goodSpots(range) {
  const spots = [];
  for (let c = 0; c < C.COLS; c++) for (let r = 1; r < C.ROWS; r++) {
    if (!L.buildable(c, r)) continue;
    let seen = 0;
    for (let d = 0; d < L.LENGTH; d += 0.25) { const p = L.at(d); if (Math.hypot(p.x - c - 0.5, p.y - r - 0.5) <= range) seen++; }
    spots.push({ c, r, seen });
  }
  return spots.sort((a, b) => b.seen - a.seen);
}

test('Jericho Defense is registered as a real, finished game', () => {
  const g = GameRegistry.get('towerdefense');
  assert.ok(g);
  assert.equal(g.title, 'Jericho Defense');
  assert.ok(!g.stub);
});

test('the road runs from the gate to the camp, and there is room to build beside it', () => {
  assert.ok(L.LENGTH > 20);
  assert.ok(L.isRoad(0, 2) && L.isRoad(7, 10));
  assert.equal(L.buildable(3, 2), false, 'not on the road');
  assert.ok(goodSpots(2).length > 30);
  assert.equal(L.DAYS.length, C.days);
});

test('building costs gold; you cannot build on the road or twice in one place', () => {
  const s = L.newState();
  assert.ok(L.build(s, 'watchman', 3, 3));
  assert.equal(s.gold, C.gold - L.POSTS.watchman.cost);
  assert.equal(L.build(s, 'watchman', 3, 3), false);
  assert.equal(L.build(s, 'watchman', 3, 2), false);
  assert.equal(L.build(s, 'bowman', 4, 3), false, 'not enough gold left');
});

test('upgrading makes a post stronger, up to three levels', () => {
  const s = L.newState();
  s.gold = 1000;
  L.build(s, 'watchman', 3, 3);
  const p = L.postAt(s, 3, 3), dmg = L.stat(p, 'dmg');
  assert.ok(L.upgrade(s, 3, 3));
  assert.ok(L.stat(p, 'dmg') > dmg);
  assert.ok(L.upgrade(s, 3, 3));
  assert.equal(L.upgrade(s, 3, 3), false);
  assert.equal(p.level, 3);
});

test('with no posts, raiders reach the camp and cost tents', () => {
  const s = L.newState();
  assert.ok(L.startDay(s));
  assert.equal(L.startDay(s), false, 'one day at a time');
  const ev = runDay(s);
  assert.ok(ev.includes('harm'));
  assert.equal(s.lives, C.lives - 6);
  assert.equal(s.phase, 'build');
});

test('a well-placed watchman turns raiders back and earns gold', () => {
  const s = L.newState();
  const spot = goodSpots(L.POSTS.watchman.range)[0];
  L.build(s, 'watchman', spot.c, spot.r);
  const gold = s.gold;
  L.startDay(s);
  const ev = runDay(s);
  assert.ok(ev.includes('stopped'));
  assert.ok(s.stopped > 0);
  assert.ok(s.gold > gold);
});

test('the trumpeter slows raiders in reach', () => {
  const s = L.newState();
  L.build(s, 'trumpeter', 2, 3);
  L.startDay(s);
  for (let i = 0; i < 30 * 20; i++) { L.step(s, 1 / 30); if (s.raiders.some(e => e.slow > 0)) break; }
  assert.ok(s.raiders.some(e => e.slow > 0));
});

test('losing every tent ends the game', () => {
  const s = L.newState();
  s.lives = 1;
  L.startDay(s);
  const ev = runDay(s);
  assert.ok(ev.includes('over'));
  assert.equal(s.over, true);
  assert.equal(s.won, false);
});

test('a sensible commander holds all seven days and the walls fall', () => {
  const s = L.newState();
  const spots = goodSpots(2.0);
  let i = 0;
  const plan = ['watchman', 'watchman', 'trumpeter', 'bowman', 'watchman', 'bowman', 'trumpeter', 'bowman', 'bowman', 'watchman', 'bowman', 'bowman'];
  for (let day = 1; day <= C.days; day++) {
    // spend the gold: build the next post in the plan, then upgrade the oldest ones
    for (;;) {
      const kind = plan[Math.min(i, plan.length - 1)];
      if (i < plan.length && s.gold >= L.POSTS[kind].cost) {
        const spot = spots.find(p => !L.postAt(s, p.c, p.r));
        L.build(s, kind, spot.c, spot.r); i++;
      } else {
        const p = s.posts.find(q => q.level < 3 && s.gold >= L.upgradeCost(q));
        if (!p) break;
        L.upgrade(s, p.c, p.r);
      }
    }
    L.startDay(s);
    runDay(s);
    assert.ok(!s.over || s.won, `the camp fell on day ${day}`);
  }
  assert.equal(s.won, true);
  assert.ok(s.lives >= 5, `held, but only ${s.lives} tents left`);
});
