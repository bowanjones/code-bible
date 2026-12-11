// Count the Stars (StarsLogic in js/games/stars.js): a speed-reaction game.
const test = require('node:test');
const assert = require('node:assert/strict');
const { loadApp } = require('./helpers/load');

const { StarsLogic: L, GameRegistry, ArcadeUtil } = loadApp(
  ['js/games/registry.js', 'js/games/arcade-engine.js', 'js/games/stars.js'],
  ['StarsLogic', 'GameRegistry', 'ArcadeUtil']
);
const C = L.CFG;
const seeded = ArcadeUtil.seeded;
const DT = 1 / 60;

// Plays until the game ends (or `max` seconds), tapping each star `delay` seconds after it appears.
function play(s, delay, max = 300) {
  L.start(s);
  const ev = [];
  for (let t = 0; t < max && !s.over; t += DT) {
    if (s.star && s.star.age >= delay) ev.push(...L.tap(s, s.star.x + 4, s.star.y - 4));
    ev.push(...L.step(s, DT));
  }
  return ev;
}

test('Count the Stars is registered as a real game', () => {
  const g = GameRegistry.get('stars');
  assert.ok(g && !g.stub);
});

test('nothing happens until you look up', () => {
  const s = L.newState(seeded(1));
  for (let i = 0; i < 120; i++) L.step(s, DT);
  assert.equal(s.star, null);
  assert.ok(L.start(s));
  for (let i = 0; i < 60; i++) L.step(s, DT);
  assert.ok(s.star, 'a star comes out');
});

test('one star at a time: tap it to count it, and the next comes out', () => {
  const s = L.newState(seeded(2));
  L.start(s);
  let ev = [];
  for (let i = 0; i < 60 && !s.star; i++) ev.push(...L.step(s, DT));
  assert.ok(ev.includes('star'));
  const o = s.star;
  assert.ok(L.tap(s, o.x + 6, o.y + 6).includes('count'));
  assert.equal(s.counted, 1);
  assert.equal(s.star, null, 'only one star shines at a time');
  ev = [];
  for (let i = 0; i < 60 && !s.star; i++) ev.push(...L.step(s, DT));
  assert.ok(s.star, 'the next star');
  assert.ok(Math.hypot(s.star.x - o.x, s.star.y - o.y) >= C.minJump - 1e-9, 'away from the last one');
});

test('each star fades faster than the one before, down to a floor', () => {
  for (let n = 1; n < 80; n++) assert.ok(L.lifeFor(n) <= L.lifeFor(n - 1));
  assert.ok(L.lifeFor(0) > 2 * L.lifeFor(25));
  assert.equal(L.lifeFor(500), C.minLife);
});

test('the quicker your streak, the sooner the next star comes', () => {
  assert.ok(L.gapFor(10) < L.gapFor(0));
  assert.equal(L.gapFor(1000), C.minGap);
  assert.ok(L.multiplier(10) > L.multiplier(0));
});

test('a star that fades costs a heart and the streak; three misses end the game', () => {
  const s = L.newState(seeded(3));
  s.streak = 7;
  const ev = play(s, Infinity, 60);
  assert.equal(ev.filter(e => e === 'missed').length, C.lives);
  assert.ok(ev.includes('over'));
  assert.equal(s.lives, 0);
  assert.equal(s.streak, 0);
  assert.equal(s.over, true);
});

test('tapping empty sky breaks the streak but costs no heart', () => {
  const s = L.newState(seeded(4));
  L.start(s);
  s.streak = 4;
  assert.ok(L.tap(s, 1, 1).includes('empty'));
  assert.equal(s.streak, 0);
  assert.equal(s.lives, C.lives);
});

test('it speeds up until even a quick counter misses: a quick player counts far more than a slow one', () => {
  const quick = L.newState(seeded(5)), slow = L.newState(seeded(5));
  const qev = play(quick, 0.4);
  play(slow, 1.2);
  assert.ok(quick.over && slow.over, 'every game ends');
  assert.ok(quick.counted > slow.counted * 2, `${quick.counted} vs ${slow.counted}`);
  assert.ok(quick.bestStreak >= 10);
  assert.ok(qev.includes('streak:10'));
  assert.ok(L.averageReaction(quick) < 0.45);
});

test('streaks multiply the points', () => {
  const s = L.newState(seeded(6));
  L.start(s);
  let gained = [];
  for (let k = 0; k < 12; k++) {
    for (let i = 0; i < 120 && !s.star; i++) L.step(s, DT);
    const before = s.score;
    s.star.big = false;
    L.tap(s, s.star.x, s.star.y);
    gained.push(s.score - before);
  }
  assert.equal(gained[0], 1);
  assert.equal(gained[11], 3, 'twelve in a row: three times the points');
});

test('a shooting star caught is worth a bonus', () => {
  const s = L.newState(seeded(7));
  L.start(s);
  s.shooting = { x: 100, y: 100, vx: 0, vy: 0, life: 2 };
  assert.ok(L.tap(s, 104, 98).includes('shooting'));
  assert.equal(s.caught, 1);
  assert.ok(s.score >= 10);
});
