// Noah's Ark (NoahLogic in js/games/noah.js).
const test = require('node:test');
const assert = require('node:assert/strict');
const { loadApp } = require('./helpers/load');

const { NoahLogic: L, GameRegistry, ArcadeUtil } = loadApp(
  ['js/games/registry.js', 'js/games/arcade-engine.js', 'js/games/noah.js'],
  ['NoahLogic', 'GameRegistry', 'ArcadeUtil']
);
const C = L.CFG;
const seeded = ArcadeUtil.seeded;
const DT = 1 / 30;
const run = (s, sec) => { const ev = []; for (let t = 0; t < sec && !s.over; t += DT) ev.push(...L.step(s, DT)); return ev; };
const pairUp = s => { const seen = {}; s.animals.forEach(a => { (seen[a.k] = seen[a.k] || []).push(a.id); }); return Object.values(seen); };

test("Noah's Ark is registered", () => { const g = GameRegistry.get('noah'); assert.ok(g && !g.stub); });

test('eight kinds of animal, two of each, spread over the meadow', () => {
  const s = L.newState(seeded(1));
  assert.equal(s.animals.length, C.pairs * 2);
  pairUp(s).forEach(p => assert.equal(p.length, 2));
  s.animals.forEach(a => assert.ok(a.x > C.meadow.x0 && a.x < C.meadow.x1 && a.y > C.meadow.y0 && a.y < C.meadow.y1));
});

test('tap one and then its partner: the pair goes into the ark; a mismatch lets go', () => {
  const s = L.newState(seeded(2));
  const [p, q] = pairUp(s);
  assert.equal(L.pick(s, p[0]), 'select');
  assert.equal(L.pick(s, q[0]), 'wrong');
  assert.equal(s.mistakes, 1);
  assert.equal(s.selected, null);
  L.pick(s, p[0]);
  assert.equal(L.pick(s, p[1]), 'pair');
  const ev = run(s, 5);
  assert.equal(ev.filter(e => e === 'aboard').length, 2);
  assert.equal(s.aboard, 2);
});

test('a tap finds the animal under the finger', () => {
  const s = L.newState(seeded(3));
  const a = s.animals[0];
  assert.equal(L.tap(s, a.x + 6, a.y - 6), 'select');
  assert.equal(s.selected, a.id);
  assert.equal(L.tap(s, a.x, a.y), 'deselect');
});

test('the rain waits for the first tap, then counts down; when it comes, the rest hurry aboard', () => {
  const s = L.newState(seeded(4));
  run(s, 5);
  assert.equal(s.rain, 0);
  L.tap(s, -100, -100);
  s.started = true;
  const ev = run(s, C.rainTime + 15);
  assert.ok(ev.includes('rain'));
  assert.ok(ev.includes('all-aboard'));
});

test('all pairs aboard -> the flood -> the dove fetches the olive leaf and comes home', () => {
  const s = L.newState(seeded(5));
  pairUp(s).forEach(([a, b]) => { L.pick(s, a); L.pick(s, b); });
  let ev = run(s, 12);
  assert.ok(ev.includes('all-aboard'));
  ev = run(s, 4);
  assert.equal(s.phase, 'dove');
  // fly to the tree once it has come up out of the water
  ev = [];
  for (let t = 0; t < 40 && !s.over; t += DT) {
    const target = s.leaf ? { x: C.ark2.x + 6, y: C.ark2.y - 44 } : (L.treeUp(s) > 0.35 ? { x: C.tree.x, y: C.tree.y - 12 } : { x: 200, y: 150 });
    L.steer(s, target.x, target.y);
    ev.push(...L.step(s, DT));
  }
  assert.ok(ev.includes('leaf'));
  assert.ok(ev.includes('home'));
  assert.equal(s.over, true);
  assert.ok(s.score > C.pairs * 100 + 300);
});

test('the olive tree cannot be reached before it rises out of the water', () => {
  const s = L.newState(seeded(6));
  L.startDove(s);
  s.dove.x = C.tree.x; s.dove.y = C.tree.y - 12;
  assert.ok(!L.step(s, DT).includes('leaf'));
  assert.ok(L.treeUp(s) < 0.35);
});

test('a dove that dawdles still comes home in the evening', () => {
  const s = L.newState(seeded(7));
  L.startDove(s);
  const ev = run(s, C.doveTime + 1);
  assert.ok(ev.includes('late'));
  assert.equal(s.over, true);
});
