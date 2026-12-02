// David's Slingshot rules (SlingshotLogic in js/games/slingshot.js), including a bot that
// proves every round can be won with the five stones. See docs/ADDING_A_GAME.md.
const test = require('node:test');
const assert = require('node:assert/strict');
const { loadApp } = require('./helpers/load');

const { SlingshotLogic: L, GameRegistry, ArcadeUtil } = loadApp(
  ['js/games/registry.js', 'js/games/arcade-engine.js', 'js/games/slingshot.js'],
  ['SlingshotLogic', 'GameRegistry', 'ArcadeUtil']
);
const C = L.CFG;
const seeded = ArcadeUtil.seeded;
const clone = s => { const c = JSON.parse(JSON.stringify(Object.assign({}, s, { rng: null }))); c.rng = () => 0.5; return c; };
const fly = (s, dt = 1 / 60) => { const ev = []; for (let i = 0; i < 400 && s.phase === 'flying'; i++) ev.push(...L.step(s, dt)); return ev; };

// Tries throws on a copy of the game until one finds the forehead.
function findShot(s) {
  for (let p = C.maxSpeed; p >= 300; p -= 10) {
    for (let a = -1.3; a <= 0.1; a += 0.02) {
      const c = clone(s);
      L.launch(c, Math.cos(a) * p, Math.sin(a) * p);
      if (fly(c).includes('forehead')) return { vx: Math.cos(a) * p, vy: Math.sin(a) * p };
    }
  }
  return null;
}

test("David's Slingshot is registered as a real, finished game", () => {
  const g = GameRegistry.get('slingshot');
  assert.ok(g);
  assert.equal(g.title, "David's Slingshot");
  assert.ok(!g.stub);
});

test('five smooth stones a round (1 Samuel 17:40)', () => {
  const s = L.newState(seeded(1));
  assert.equal(s.stones, 5);
  assert.equal(s.round, 1);
});

test('a stone flies in an arc and lands', () => {
  const s = L.newState(seeded(1));
  assert.ok(L.launch(s, 200, -100));
  assert.equal(s.stones, 4);
  assert.equal(L.launch(s, 200, -100), false, 'one stone in the air at a time');
  const ev = fly(s);
  assert.ok(ev.includes('miss'));
  assert.equal(s.phase, 'aim');
});

test('the helmet, the mail and the shield all turn a stone aside', () => {
  const s = L.newState(seeded(1));
  const b = L.body(s);
  for (const [what, target] of [['helmet', { x: b.helmet.x + 4, y: b.helmet.y - 10 }], ['mail', { x: b.mail.x + 20, y: b.mail.y + 30 }], ['shield', { x: b.shield.x + 6, y: b.shield.y + 20 }]]) {
    const c = clone(s);
    c.phase = 'flying';
    c.stone = { x: target.x - 1, y: target.y, vx: 1, vy: 0, trail: [] };
    assert.ok(L.step(c, 1 / 240).includes(what), `expected ${what}`);
  }
});

test('the forehead fells the giant and wins the round', () => {
  const s = L.newState(seeded(1));
  const shot = findShot(s);
  assert.ok(shot, 'there should be a throw that reaches the forehead');
  L.launch(s, shot.vx, shot.vy);
  const ev = fly(s);
  assert.ok(ev.includes('forehead') && ev.includes('round'));
  assert.equal(s.phase, 'fallen');
  assert.ok(s.score >= 100 + 4 * 50);
  L.nextRound(s);
  assert.equal(s.round, 2);
  assert.equal(s.stones, 5);
});

test('running out of stones ends the game', () => {
  const s = L.newState(seeded(1));
  for (let i = 0; i < 5; i++) { L.launch(s, 150, 0); fly(s); }
  assert.equal(s.over, true);
  assert.equal(s.cause, 'stones');
});

test('if Goliath walks all the way to David, the game is lost', () => {
  const s = L.newState(seeded(1));
  L.newRound(s);
  let ev = [];
  for (let i = 0; i < 60 * 120 && !s.over; i++) ev = ev.concat(L.step(s, 1 / 60));
  assert.ok(ev.includes('over'));
  assert.equal(s.cause, 'reached');
});

test('every round up to round 10 can be won (wind, shield and all)', () => {
  for (let seed = 1; seed <= 3; seed++) {
    const s = L.newState(seeded(seed));
    for (let round = 1; round <= 10; round++) {
      let shot = null;
      for (let wait = 0; wait < 40 && !shot; wait++) { shot = findShot(s); if (!shot) for (let i = 0; i < 6; i++) L.step(s, 1 / 60); }
      assert.ok(shot, `seed ${seed}, round ${round}: no throw reaches the forehead`);
      L.launch(s, shot.vx, shot.vy);
      assert.ok(fly(s).includes('round'));
      L.nextRound(s);
    }
  }
});

test('aiming starts only on David or his sling, not anywhere on the field', () => {
  assert.ok(L.canGrab(C.sling.x, C.sling.y));
  assert.ok(L.canGrab(46, 340), 'on David');
  assert.ok(!L.canGrab(200, 200), 'the open sky');
  assert.ok(!L.canGrab(300, 300), 'Goliath');
});

test('pulling back and down from the sling sends the stone up and forward, harder the further you pull', () => {
  const near = L.pullVelocity(C.sling.x - 20, C.sling.y + 20);
  const far = L.pullVelocity(C.sling.x - 70, C.sling.y + 70);
  assert.ok(near.vx > 0 && near.vy < 0);
  assert.ok(Math.hypot(far.vx, far.vy) > Math.hypot(near.vx, near.vy));
  const tooFar = L.pullVelocity(C.sling.x - 900, C.sling.y + 900);
  assert.ok(Math.abs(tooFar.pull - C.maxPull) < 1e-6, 'the pull is capped at a sling’s reach');
});

test('Goliath walks toward David from the very first round, and faster each round', () => {
  const s = L.newState(seeded(1));
  assert.ok(s.walk > 0);
  const w1 = s.walk;
  const x = s.gx;
  for (let i = 0; i < 60; i++) L.step(s, 1 / 60);
  assert.ok(s.gx < x);
  s.phase = 'fallen'; L.nextRound(s);
  assert.ok(s.walk > w1);
  assert.ok(L.danger(s) >= 0 && L.danger(s) < 1);
});

test('from round 4 Goliath sways his head', () => {
  const s = L.newState(seeded(1));
  for (let r = 1; r < 4; r++) { s.phase = 'fallen'; L.nextRound(s); }
  const a = L.body(s).forehead.x;
  s.t += 1.2;
  assert.notEqual(L.body(s).forehead.x, a);
});
