// Exodus Escape's rules (ExodusEscapeLogic in js/games/runner.js), including a bot that proves
// the far shore can be reached. See docs/ADDING_A_GAME.md.
const test = require('node:test');
const assert = require('node:assert/strict');
const { loadApp } = require('./helpers/load');

const { ExodusEscapeLogic: L, GameRegistry, ArcadeUtil } = loadApp(
  ['js/games/registry.js', 'js/games/arcade-engine.js', 'js/games/runner.js'],
  ['ExodusEscapeLogic', 'GameRegistry', 'ArcadeUtil']
);
const C = L.CFG;
const seeded = ArcadeUtil.seeded;
const run = (s, seconds, dt = 1 / 60) => { const ev = []; for (let t = 0; t < seconds && !s.over; t += dt) ev.push(...L.step(s, dt)); return ev; };
const clone = s => { const c = JSON.parse(JSON.stringify(Object.assign({}, s, { rng: null }))); c.rng = () => 0.99; return c; };
const bad = ev => ev.includes('stumble') || ev.includes('crash') || ev.includes('caught');
const fresh = () => { const s = L.newState(seeded(1)); s.started = true; s.nextRow = 1e9; return s; };

// Looks ahead a second on a copy of the game for each choice, and takes the first that's safe.
function bot(s) {
  if (s.over) return;
  for (const mv of [null, 'left', 'right', 'up', 'down', 'left,left', 'right,right']) {
    const c = clone(s);
    c.nextRow = 1e9;                                      // don't let the copy invent new rows
    if (mv) mv.split(',').forEach(m => L.input(c, m));
    if (!bad(run(c, 0.9))) { if (mv) mv.split(',').forEach(m => L.input(s, m)); return; }
  }
}

test('Exodus Escape is registered as a real, finished game', () => {
  const g = GameRegistry.get('runner');
  assert.ok(g);
  assert.equal(g.title, 'Exodus Escape');
  assert.ok(!g.stub);
});

test('three lanes: left and right move one lane, and stop at the walls of water', () => {
  const s = L.newState(seeded(1));
  L.input(s, 'left'); assert.equal(s.lane, -1);
  L.input(s, 'left'); assert.equal(s.lane, -1);
  L.input(s, 'right'); L.input(s, 'right'); L.input(s, 'right');
  assert.equal(s.lane, 1);
  assert.equal(s.started, true);
});

test('nothing moves before the first swipe', () => {
  const s = L.newState(seeded(1));
  run(s, 2);
  assert.equal(s.dist, 0);
});

test('jumping clears driftwood; standing still stumbles over it', () => {
  const s = fresh();
  s.obstacles.push({ z: 3, lane: 0, kind: 'low', look: 0 });
  L.input(s, 'up');
  const ev = run(s, 1);
  assert.ok(!ev.includes('stumble'));
  assert.ok(ev.includes('jumped'));
  const t = fresh();
  t.obstacles.push({ z: 3, lane: 0, kind: 'low', look: 0 });
  assert.ok(run(t, 1).includes('stumble'));
  assert.ok(t.chase > 0.35);
});

test('sliding goes under the spray', () => {
  const s = fresh();
  s.obstacles.push({ z: 3, lane: 0, kind: 'high' });
  L.input(s, 'down');
  const ev = run(s, 0.5);
  assert.ok(!ev.includes('stumble'));
  assert.ok(ev.includes('slid'));
});

test('running into a boulder is the end; going round it is fine', () => {
  const s = fresh();
  s.obstacles.push({ z: 3, lane: 0, kind: 'block', look: 0 });
  assert.ok(run(s, 1).includes('crash'));
  assert.equal(s.over, true);
  const t = fresh();
  t.obstacles.push({ z: 4, lane: 0, kind: 'block', look: 0 });
  L.input(t, 'right');
  assert.ok(!bad(run(t, 1)));
});

test('two stumbles close together and the chariots catch you', () => {
  const s = fresh();
  s.obstacles.push({ z: 2, lane: 0, kind: 'low', look: 0 }, { z: 14, lane: 0, kind: 'high' });
  const ev = run(s, 2);
  assert.ok(ev.includes('caught'));
  assert.equal(s.cause, 'caught');
});

test('jewels are picked up in your lane, and high ones by jumping', () => {
  const s = fresh();
  s.jewels.push({ z: 2, lane: 0, h: 0, gold: false }, { z: 3, lane: 1, h: 0, gold: true }, { z: 6, lane: 0, h: 1.6, gold: true });
  run(s, 0.25);
  assert.equal(s.jewelCount, 1);
  L.input(s, 'up');
  run(s, 0.5);
  assert.equal(s.jewelCount, 2);
  assert.equal(s.score, C.jewelValue + C.jewelValue * 3);
});

test('the path speeds up the further you run', () => {
  const s = fresh();
  run(s, 30);
  assert.ok(s.speed > C.startSpeed + 2, `speed ${s.speed}`);
  assert.ok(s.speed <= C.maxSpeed);
});

test('every row leaves a way through (no wall of three boulders)', () => {
  for (let seed = 1; seed <= 60; seed++) {
    const t = L.newState(seeded(seed));
    t.started = true;
    run(t, 0.01);
    const rows = {};
    t.obstacles.forEach(o => { (rows[o.z.toFixed(3)] = rows[o.z.toFixed(3)] || []).push(o); });
    Object.values(rows).forEach(r => assert.ok(r.filter(o => o.kind === 'block').length < 3));
  }
});

test('achievements unlock as you go', () => {
  const s = fresh();
  s.jewels.push({ z: 1, lane: 0, h: 0 });
  const ev = run(s, 0.2);
  assert.ok(ev.includes('ach:first-jewel'));
  s.dist = 249;
  assert.ok(run(s, 0.2).includes('ach:m250'));
  assert.ok(L.ACHIEVEMENTS.length >= 8);
});

test('a careful runner reaches the far shore', () => {
  let wins = 0;
  for (let seed = 1; seed <= 4; seed++) {
    const s = L.newState(seeded(seed));
    L.input(s, 'left'); L.input(s, 'right');
    for (let t = 0; t < 240 && !s.over; t += 1 / 60) {
      if (Math.round(t * 60) % 4 === 0) bot(s);
      L.step(s, 1 / 60);
    }
    if (s.won) wins++;
    else console.log(`seed ${seed}: ${s.cause} at ${Math.round(s.dist)} m`);
  }
  assert.ok(wins >= 3, `only ${wins} of 4 bot runs reached the shore`);
});
