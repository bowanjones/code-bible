// Count the Stars (StarsLogic in js/games/stars.js).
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

// Plays a whole night, tapping every star `delay` seconds after it appears.
function playNight(s, delay, opts = {}) {
  L.startNight(s);
  const ev = [];
  for (let i = 0; i < 60 * 60 && s.phase === 'night'; i++) {
    if (!opts.idle) s.stars.forEach(o => { if (!o.counted && !o.faded && o.age >= delay) ev.push(...L.tap(s, o.x + 5, o.y - 5)); });
    if (opts.catch && s.shooting) ev.push(...L.tap(s, s.shooting.x, s.shooting.y));
    ev.push(...L.step(s, DT));
  }
  return ev;
}

test('Count the Stars is registered as a real game', () => {
  const g = GameRegistry.get('stars');
  assert.ok(g);
  assert.ok(!g.stub);
});

test('nothing happens until the night begins', () => {
  const s = L.newState(seeded(1));
  for (let i = 0; i < 120; i++) L.step(s, DT);
  assert.equal(s.stars.length, 0);
  assert.equal(L.tap(s, 100, 100).length, 0);
});

test('tapping near a shining star counts it; tapping empty sky breaks the streak', () => {
  const s = L.newState(seeded(1));
  L.startNight(s);
  for (let i = 0; i < 60; i++) L.step(s, DT);
  const o = s.stars[0];
  assert.ok(o);
  assert.ok(L.tap(s, o.x + 12, o.y + 12).includes('count'), 'a fingertip near the star is enough');
  assert.equal(s.counted, 1);
  assert.equal(o.number, 1);
  assert.ok(L.tap(s, o.x, o.y).includes('empty'), 'a counted star can’t be counted twice');
  assert.equal(s.streak, 0);
});

test('stars that are not tapped fade away', () => {
  const s = L.newState(seeded(1));
  const ev = playNight(s, 0, { idle: true });
  assert.ok(ev.includes('faded'));
  assert.ok(s.missed > 10);
  assert.equal(s.counted, 0);
});

test('stars never crowd on top of each other or the hills', () => {
  const s = L.newState(seeded(3));
  L.startNight(s);
  for (let i = 0; i < 40; i++) L.spawnStar(s);
  s.stars.forEach((a, i) => {
    assert.ok(a.y < C.skyBottom - 20 && a.x > 10 && a.x < C.W - 10);
    s.stars.slice(i + 1).forEach(b => assert.ok(Math.hypot(a.x - b.x, a.y - b.y) >= C.minGap));
  });
});

test('each night is busier than the last', () => {
  const counts = [];
  const s = L.newState(seeded(2));
  for (let n = 0; n < C.nights; n++) { playNight(s, 0.3); counts.push(s.perNight[n]); }
  assert.ok(counts[1] > counts[0] && counts[2] > counts[1], counts.join(','));
});

test('a shooting star caught is worth a bonus', () => {
  const s = L.newState(seeded(5));
  const ev = playNight(s, 0.3, { catch: true });
  assert.ok(ev.includes('shoot'));
  assert.ok(s.caught >= 1);
});

test('three nights and it ends, with every star counted by a quick counter', () => {
  const s = L.newState(seeded(4));
  let ev = [];
  for (let n = 0; n < C.nights; n++) ev = ev.concat(playNight(s, 0.4));
  assert.ok(ev.includes('over'));
  assert.equal(s.over, true);
  assert.equal(s.missed, 0);
  assert.ok(s.counted > 100, `${s.counted}`);
  assert.ok(s.score >= s.counted);
});
