// Exodus Escape's rules (ExodusEscapeLogic in js/games/runner.js), including a bot that
// proves the run to the far shore can be finished. See docs/ADDING_A_GAME.md.
const test = require('node:test');
const assert = require('node:assert/strict');
const { loadApp } = require('./helpers/load');

const { ExodusEscapeLogic: L, GameRegistry, ArcadeUtil } = loadApp(
  ['js/games/registry.js', 'js/games/arcade-engine.js', 'js/games/runner.js'],
  ['ExodusEscapeLogic', 'GameRegistry', 'ArcadeUtil']
);
const C = L.CFG;
const seeded = ArcadeUtil.seeded;
const run = (s, seconds, dt = 1 / 60, each) => { const ev = []; for (let t = 0; t < seconds && !s.over; t += dt) { if (each) each(s); ev.push(...L.step(s, dt)); } return ev; };

// Jumps (and holds) when the next obstacle is close enough to clear it at the current speed.
function bot(s) {
  const o = L.nextObstacle(s);
  if (!o) return;
  const gap = o.x - (C.px + C.pw / 2);
  if (s.onGround && gap > 0 && gap < s.speed * 0.2 + 8) L.press(s);
  if (!s.onGround && s.vy > 0) L.release(s);
}

test('Exodus Escape is registered as a real, finished game', () => {
  const g = GameRegistry.get('runner');
  assert.ok(g);
  assert.equal(g.title, 'Exodus Escape');
  assert.ok(!g.stub, 'runner is still marked as a stub');
});

test('nothing moves until the first tap', () => {
  const s = L.newState(seeded(1));
  assert.deepEqual(run(s, 2), []);
  assert.equal(s.dist, 0);
});

test('a jump rises and lands; letting go early makes a shorter jump', () => {
  const full = L.newState(seeded(1)), short = L.newState(seeded(1));
  L.press(full); L.press(short);
  let peakFull = C.ground, peakShort = C.ground;
  for (let i = 0; i < 60; i++) {
    if (i === 2) L.release(short);
    L.step(full, 1 / 60); L.step(short, 1 / 60);
    full.obstacles = []; short.obstacles = [];
    peakFull = Math.min(peakFull, full.y); peakShort = Math.min(peakShort, short.y);
  }
  assert.ok(peakFull < C.ground - 90, 'a held jump should clear the tall stones easily');
  assert.ok(peakShort > peakFull + 30, 'a tap should be a smaller hop');
  assert.ok(full.onGround && short.onGround, 'both should have landed within a second');
});

test('running into an obstacle is a stumble: the chariots gain, then fall back', () => {
  const s = L.newState(seeded(2));
  L.press(s); L.release(s);
  run(s, 0.6);
  s.obstacles = [{ kind: 'rock', x: C.px + 4, w: 28, h: 22, hit: false }];
  const before = s.pursuit;
  const ev = L.step(s, 1 / 60);
  assert.ok(ev.includes('hit'));
  assert.ok(s.pursuit > before + 30);
  s.obstacles = [];
  const after = s.pursuit;
  run(s, 3, 1 / 60, st => { st.obstacles = []; });
  assert.ok(s.pursuit < after, 'running clean lets you pull away');
});

test('three stumbles in a row and the chariots catch you', () => {
  const s = L.newState(seeded(3));
  L.press(s); L.release(s);
  let ev = [];
  for (let i = 0; i < 3; i++) {
    s.invuln = 0;
    s.obstacles = [{ kind: 'rock', x: C.px - 5, w: 28, h: 22, hit: false }];
    s.y = C.ground; s.onGround = true;
    ev = ev.concat(L.step(s, 1 / 60));
  }
  assert.ok(ev.includes('caught'));
  assert.equal(s.over, true);
  assert.equal(s.won, false);
});

test('obstacles are always far enough apart to land and jump again', () => {
  let checked = 0;
  for (let seed = 1; seed <= 20; seed++) {
    const s = L.newState(seeded(seed));
    L.press(s);
    run(s, 50, 1 / 30, st => {
      st.pursuit = 0; st.invuln = 99;
      for (let i = 1; i < st.obstacles.length; i++) {
        const gap = st.obstacles[i].x - (st.obstacles[i - 1].x + st.obstacles[i - 1].w);
        assert.ok(gap >= C.speed0 * 0.78 + 70 - 1, `seed ${seed}: a gap of only ${gap.toFixed(0)}px`);
        checked++;
      }
    });
  }
  assert.ok(checked > 100, 'two obstacles should often be on screen together');
});

test('a careful runner reaches the far shore and wins', () => {
  for (let seed = 1; seed <= 12; seed++) {
    const s = L.newState(seeded(seed));
    L.press(s); L.release(s);
    const ev = run(s, 140, 1 / 60, bot);
    assert.equal(s.won, true, `seed ${seed}: the bot was ${s.cause} at ${L.meters(s)} m after ${s.hits} hits`);
    assert.ok(ev.includes('win'));
    assert.ok(L.score(s) >= C.goal + C.winBonus);
    assert.ok(s.stage === C.stages.length - 1, 'all the scenery stages were passed');
  }
});
