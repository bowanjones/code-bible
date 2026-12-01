// Down the Steep Place (SwineLogic in js/games/swine.js), including a bot that brings the whole
// herd down to the sea.
const test = require('node:test');
const assert = require('node:assert/strict');
const { loadApp } = require('./helpers/load');

const { SwineLogic: L, GameRegistry, ArcadeUtil } = loadApp(
  ['js/games/registry.js', 'js/games/arcade-engine.js', 'js/games/swine.js'],
  ['SwineLogic', 'GameRegistry', 'ArcadeUtil']
);
const C = L.CFG;
const seeded = ArcadeUtil.seeded;
const DT = 1 / 60;

// Taps when the next obstacle is a set distance ahead of the leader.
function playBot(s, lead) {
  L.jump(s);                                     // the first tap starts the run (a harmless hop)
  let next = 0;
  for (let i = 0; i < 60 * 120 && !s.over; i++) {
    while (next < s.obstacles.length && s.obstacles[next].x < s.x - 10) next++;
    const o = s.obstacles[next];
    if (o && !o.tapped && o.x - s.x <= lead) { o.tapped = true; L.jump(s); }
    L.step(s, DT);
  }
}

test('Down the Steep Place is registered as a real game', () => {
  const g = GameRegistry.get('swine');
  assert.ok(g);
  assert.ok(!g.stub);
});

test('twenty pigs, a hundred each: "about two thousand" (Mark 5:13)', () => {
  assert.equal(C.herd * C.perPig, 2000);
});

test('nothing moves until the first tap', () => {
  const s = L.newState(seeded(1));
  for (let i = 0; i < 120; i++) L.step(s, DT);
  assert.equal(s.x, 0);
});

test('one tap: the leader jumps, and every pig behind it jumps at the same spot', () => {
  const s = L.newState(seeded(1));
  L.jump(s);
  let jumps = 0;
  for (let i = 0; i < 120; i++) jumps += L.step(s, DT).filter(e => e === 'jump' || e === 'follow').length;
  assert.equal(jumps, C.herd);
});

test('a pig that runs into something tumbles out, and knocks it aside for the rest', () => {
  const s = L.newState(seeded(1));
  s.obstacles = [{ x: 400, kind: 'rock', hp: 1, w: 18, h: 15 }];
  s.started = true;
  const ev = [];
  for (let i = 0; i < 60 * 8; i++) ev.push(...L.step(s, DT));
  assert.equal(ev.filter(e => e === 'tumble').length, 1, 'only the first pig falls; the rock is knocked aside');
  assert.equal(s.lost, 1);
});

test('a tomb takes two pigs to knock over', () => {
  const s = L.newState(seeded(1));
  s.obstacles = [{ x: 400, kind: 'tomb', hp: 2, w: 22, h: 24 }];
  s.started = true;
  for (let i = 0; i < 60 * 8; i++) L.step(s, DT);
  assert.equal(s.lost, 2);
});

test('every course leaves room to jump each obstacle', () => {
  for (let seed = 1; seed <= 30; seed++) {
    const s = L.newState(seeded(seed));
    for (let i = 1; i < s.obstacles.length; i++) assert.ok(s.obstacles[i].x - s.obstacles[i - 1].x >= 150, `seed ${seed}`);
    assert.ok(s.obstacles[s.obstacles.length - 1].x < C.course - 200);
  }
});

test('good timing brings the whole herd down the steep place into the sea', () => {
  for (let seed = 1; seed <= 5; seed++) {
    const s = L.newState(seeded(seed));
    playBot(s, 34);
    assert.equal(s.over, true);
    assert.equal(s.splashed, C.herd, `seed ${seed}: lost ${s.lost}`);
    assert.equal(L.saved(s), 2000);
  }
});

test('never tapping loses pigs at every obstacle, but the rest still reach the sea', () => {
  const s = L.newState(seeded(2));
  s.started = true;
  for (let i = 0; i < 60 * 120 && !s.over; i++) L.step(s, DT);
  assert.equal(s.over, true);
  assert.ok(s.lost > 5);
  assert.equal(s.lost + s.splashed, C.herd);
});
