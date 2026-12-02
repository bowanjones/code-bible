// Jonah (JonahLogic in js/games/jonah.js): the storm, the great fish, Nineveh.
const test = require('node:test');
const assert = require('node:assert/strict');
const { loadApp } = require('./helpers/load');

const { JonahLogic: L, GameRegistry, ArcadeUtil } = loadApp(
  ['js/games/registry.js', 'js/games/arcade-engine.js', 'js/games/jonah.js'],
  ['JonahLogic', 'GameRegistry', 'ArcadeUtil']
);
const C = L.CFG;
const seeded = ArcadeUtil.seeded;
const DT = 1 / 30;
const run = (s, sec, each) => { const ev = []; for (let t = 0; t < sec && !s.over; t += DT) { if (each) each(s); ev.push(...L.step(s, DT)); } return ev; };
const throwAll = s => s.crates.forEach(c => { if (!c.gone) L.tapCrate(s, c.x, c.y - 8); });

test('Jonah is registered', () => { const g = GameRegistry.get('jonah'); assert.ok(g && !g.stub); });

test('the storm: crates appear on deck, and tapping one throws it overboard', () => {
  const s = L.newState(seeded(1));
  s.started = true;
  run(s, 2);
  assert.ok(s.crates.length > 0);
  const c = s.crates[0];
  assert.ok(L.tapCrate(s, c.x, c.y - 8));
  assert.equal(s.thrown, 1);
  assert.equal(L.tapCrate(s, 5, 5), false);
});

test('throwing all the wares overboard calms the storm and leads to the great fish', () => {
  const s = L.newState(seeded(2));
  s.started = true;
  const ev = run(s, 30, throwAll);
  assert.ok(ev.includes('calm'));
  assert.ok(ev.includes('fish'));
  assert.equal(s.act, 'fish');
});

test('a ship left too long takes on water, but the sailors bail and carry on', () => {
  const s = L.newState(seeded(3));
  s.started = true;
  const ev = run(s, C.flood + 1);
  assert.ok(ev.includes('swamped'));
  assert.equal(s.over, false);
  assert.equal(s.act, 'storm');
});

test('the great fish: rocks bump, prayers are gathered, and after three days, dry land', () => {
  const s = L.newState(seeded(4));
  L.startFish(s);
  // steer toward the nearest bubble, away from rocks
  const ev = run(s, C.fishTime + 1, x => {
    const b = x.bubbles.find(b => !b.got && b.x > C.fishX - 10);
    L.steer(x, b ? b.y : 240);
  });
  assert.ok(ev.includes('prayer'));
  assert.ok(ev.includes('land'));
  assert.ok(s.prayers >= 10, `${s.prayers}`);
  const t = L.newState(seeded(4));
  L.startFish(t);
  t.rocks.push({ x: C.fishX + 5, y: t.fish.y, r: 20 });
  assert.ok(L.step(t, DT).includes('bump'));
});

test('Nineveh: tap the people; the king tells those near him too; all told spares the city', () => {
  const s = L.newState(seeded(5));
  L.startNineveh(s);
  const p = s.people[0];
  assert.equal(L.tapPerson(s, p.x + 5, p.y), 'told');
  assert.equal(s.told, 1);
  assert.equal(L.tapPerson(s, s.king.x, s.king.y), 'king');
  assert.ok(s.kingTold);
  s.people.forEach(q => { if (!q.told) L.tapPerson(s, q.x, q.y); });
  assert.equal(s.told, C.people);
  const ev = run(s, 4);
  assert.ok(ev.includes('all-told'));
  assert.ok(ev.includes('spared'));
  assert.equal(s.over, true);
});

test('when the forty days run out, the game still ends with Nineveh spared', () => {
  const s = L.newState(seeded(6));
  L.startNineveh(s);
  const ev = run(s, C.nineveh + 4);
  assert.ok(ev.includes('time') && ev.includes('spared'));
});
