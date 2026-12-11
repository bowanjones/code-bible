// Flappy Dove's rules (FlappyDoveLogic in js/games/flappy.js). The game is split so the
// rules have no DOM or timers and can be tested here, including a bot that proves the
// game can actually be won. See docs/ADDING_A_GAME.md for why arcade games are built this way.
const test = require('node:test');
const assert = require('node:assert/strict');
const { loadApp } = require('./helpers/load');

const { FlappyDoveLogic: L, GameRegistry } = loadApp(
  ['js/games/registry.js', 'js/games/arcade-engine.js', 'js/games/flappy.js'],
  ['FlappyDoveLogic', 'GameRegistry']
);
const C = L.CFG;

// A small seeded random number generator, so every run plays the same game.
function seeded(a) {
  return () => { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
const run = (s, seconds, dt = 1 / 60) => { const ev = []; for (let t = 0; t < seconds; t += dt) ev.push(...L.step(s, dt)); return ev; };

test('Flappy Dove is registered as a real, finished game', () => {
  const g = GameRegistry.get('flappy');
  assert.ok(g, 'flappy is not registered');
  assert.equal(g.title, 'Flappy Dove');
  assert.ok(!g.stub, 'flappy is still marked as a stub ("In the works")');
  assert.equal(typeof g.mount, 'function');
});

test('nothing moves until the first flap', () => {
  const s = L.newState(seeded(1));
  const first = s.pipes[0].x, y = s.y;
  assert.deepEqual(run(s, 3), []);
  assert.equal(s.pipes[0].x, first);
  assert.equal(s.y, y);
  assert.equal(s.started, false);
});

test('a flap kicks the dove upward, then gravity pulls her back down', () => {
  const s = L.newState(seeded(1));
  L.flap(s);
  assert.equal(s.started, true);
  assert.equal(s.vy, C.flapVelocity);
  const y0 = s.y;
  run(s, 0.15);
  assert.ok(s.y < y0, 'she should rise right after a flap');
  run(s, 0.6);
  assert.ok(s.vy > 0, 'gravity should be pulling her down by now');
});

test('dropping into the floodwater ends the game', () => {
  const s = L.newState(seeded(1));
  L.flap(s);
  const events = run(s, 5);
  assert.ok(events.includes('dead'));
  assert.equal(s.dead, true);
  assert.equal(s.cause, 'water');
});

test('the sky is a soft ceiling: flying too high never ends the game', () => {
  const s = L.newState(seeded(1));
  s.pipes = [];                                    // nothing to hit
  L.flap(s);
  for (let i = 0; i < 400; i++) { L.flap(s); run(s, 1 / 60, 1 / 60); s.pipes = []; }
  assert.equal(s.dead, false);
  assert.ok(s.y >= C.doveR);
});

test('once the game is over nothing changes and flaps are ignored', () => {
  const s = L.newState(seeded(1));
  L.flap(s); run(s, 5);
  assert.equal(s.dead, true);
  const snapshot = JSON.stringify([s.y, s.vy, s.score, s.pipes]);
  assert.equal(L.flap(s), false);
  run(s, 2);
  assert.equal(JSON.stringify([s.y, s.vy, s.score, s.pipes]), snapshot);
});

// Put the dove exactly where she needs to be, and scroll the world.
function steer(s, seconds, fn) { for (let t = 0; t < seconds && !s.dead; t += 0.02) { fn(s); L.step(s, 0.02); } }

test('flying through the openings scores one point each, and the olive leaf arrives at ten', () => {
  const s = L.newState(seeded(7));
  L.flap(s);
  const events = [];
  for (let t = 0; t < 40 && s.score < 12; t += 0.02) {
    const p = L.nextPipe(s); s.y = p.gapY; s.vy = 0;
    events.push(...L.step(s, 0.02));
  }
  assert.equal(s.dead, false, 'perfect flying should never die');
  assert.ok(s.score >= 12);
  assert.equal(events.filter(e => e === 'score').length, s.score, 'one score event per opening');
  assert.equal(events.filter(e => e === 'leaf').length, 1, 'the leaf is found exactly once');
  assert.equal(s.leaf, true);
  assert.equal(events.indexOf('leaf') > events.indexOf('score'), true);
  const tenth = events.reduce((acc, e) => { if (e === 'score') acc.n++; if (e === 'leaf') acc.at = acc.n; return acc; }, { n: 0, at: null });
  assert.equal(tenth.at, 10, 'the on-screen hint promises the olive leaf after ten openings');
  assert.equal(C.leafAt, 10);
});

test('hitting a storm cloud or a wave ends the game, and says which', () => {
  for (const [where, cause] of [[-1, 'storm'], [1, 'waves']]) {
    const s = L.newState(seeded(3));
    L.flap(s);
    const p = s.pipes[0];
    p.x = C.doveX - 10;                                         // the column is right on top of her
    s.y = p.gapY + where * (p.gap / 2 + 4); s.vy = 0;           // just outside the opening
    L.step(s, 0.001);
    assert.equal(s.dead, true, `${cause}: should be dead`);
    assert.equal(s.cause, cause);
  }
});

test('flying through the middle of an opening is safe', () => {
  const s = L.newState(seeded(3));
  L.flap(s);
  const p = s.pipes[0];
  p.x = C.doveX - 10; s.y = p.gapY; s.vy = 0;
  L.step(s, 0.001);
  assert.equal(s.dead, false);
});

// Fly a perfect game and record the height of every opening, in order.
function openingsFor(seed, count) {
  const s = L.newState(seeded(seed));
  const known = new Set(s.pipes), gaps = s.pipes.map(p => p.gapY);
  L.flap(s);
  for (let i = 0; i < 20000 && gaps.length < count; i++) {
    s.y = L.nextPipe(s).gapY; s.vy = 0;                          // keep her alive to see many openings
    L.step(s, 0.05);
    s.pipes.forEach(p => { if (!known.has(p)) { known.add(p); gaps.push(p.gapY); } });
  }
  return { gaps, state: s };
}

test('openings stay on screen, never jump too far, and keep their spacing', () => {
  for (let seed = 1; seed <= 40; seed++) {
    const { gaps, state } = openingsFor(seed, 200);
    assert.ok(gaps.length >= 200, `seed ${seed}: generated only ${gaps.length} openings`);
    gaps.forEach((g, i) => {
      assert.ok(g >= L.GAP_MIN && g <= L.GAP_MAX, `seed ${seed}: opening ${i} at ${g} is off screen`);
      // 130px is the design limit for fairness (a fixed number, not read from the settings it is checking).
      if (i) assert.ok(Math.abs(g - gaps[i - 1]) <= 130, `seed ${seed}: opening ${i} jumps ${Math.abs(g - gaps[i - 1]).toFixed(1)}px`);
    });
    for (let i = 1; i < state.pipes.length; i++) assert.ok(Math.abs(state.pipes[i].x - state.pipes[i - 1].x - C.spacing) < 1e-6, 'columns are evenly spaced');
  }
});

test('the first opening is level with the dove, so the start is gentle', () => {
  const s = L.newState(seeded(12));
  assert.equal(s.pipes[0].gapY, C.firstGap);
  assert.ok(Math.abs(s.y - C.firstGap) < 1);
});

test('the same seed gives the same game, and a different seed gives a different one', () => {
  const a = openingsFor(99, 30).gaps, b = openingsFor(99, 30).gaps, c = openingsFor(100, 30).gaps;
  assert.deepEqual(a, b);
  assert.notDeepEqual(a, c);
});

// The proof that the game is fair: a simple bot (flap when below the opening) can play it.
function bot(seed, dt, want) {
  const s = L.newState(seeded(seed));
  L.flap(s);
  for (let t = 0; t < 600 && !s.dead && s.score < want; t += dt) {
    const target = L.nextPipe(s).gapY + 12;
    if (s.y + s.vy * 0.02 > target && s.vy > -40) L.flap(s);
    L.step(s, dt);
  }
  return s;
}

test('the game is winnable: a simple bot reaches 80 on every seed, even at slow frame rates', () => {
  for (const dt of [1 / 60, 1 / 30, 1 / 20]) {
    for (let seed = 1; seed <= 30; seed++) {
      const s = bot(seed, dt, 80);
      assert.equal(s.dead, false, `bot died at ${s.score} (seed ${seed}, ${Math.round(1 / dt)} fps, ${s.cause})`);
      assert.ok(s.score >= 80);
    }
  }
});

test('the game is not trivial: doing nothing after the first flap loses straight away', () => {
  const s = L.newState(seeded(5));
  L.flap(s); run(s, 4);
  assert.equal(s.dead, true);
  assert.equal(s.score, 0);
});
