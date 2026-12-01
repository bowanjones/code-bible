// Manna Maze's rules (MannaMazeLogic in js/games/pacman.js). See docs/ADDING_A_GAME.md.
const test = require('node:test');
const assert = require('node:assert/strict');
const { loadApp } = require('./helpers/load');

const { MannaMazeLogic: L, GameRegistry, ArcadeUtil } = loadApp(
  ['js/games/registry.js', 'js/games/arcade-engine.js', 'js/games/pacman.js'],
  ['MannaMazeLogic', 'GameRegistry', 'ArcadeUtil']
);
const C = L.CFG;
const seeded = ArcadeUtil.seeded;
const run = (s, seconds, dt = 1 / 60) => { const ev = []; for (let t = 0; t < seconds; t += dt) ev.push(...L.step(s, dt)); return ev; };
const calm = s => s.hazards.forEach(h => { h.inDen = true; h.wait = 1e9; });

test('Manna Maze is registered as a real, finished game', () => {
  const g = GameRegistry.get('pacman');
  assert.ok(g);
  assert.equal(g.title, 'Manna Maze');
  assert.ok(!g.stub);
});

test('the maze is a closed, symmetric rectangle', () => {
  L.MAP.forEach((row, y) => {
    assert.equal(row.length, C.COLS, `row ${y} is the wrong width`);
    if (y === 0 || y === C.ROWS - 1) assert.match(row, /^#+$/);
    if (y !== L.TUNNEL) { assert.equal(row[0], '#'); assert.equal(row[C.COLS - 1], '#'); }
    else assert.ok(row[0] !== '#' && row[C.COLS - 1] !== '#', 'the tunnel is open at both ends');
    const mirror = row.replace('P', '.').split('').reverse().join('');
    assert.equal(mirror, row.replace('P', '.'), `row ${y} is not symmetric`);
  });
});

test('every flake of manna and every bronze serpent can be reached', () => {
  const seen = L.reachable();
  L.MAP.forEach((row, y) => row.split('').forEach((ch, x) => {
    if (ch === '.' || ch === 'o') assert.ok(seen.has(x + ',' + y), `(${x},${y}) is walled off`);
  }));
  assert.ok(seen.has(C.door.x + ',' + C.door.y), 'the den door opens onto the maze');
});

test('nothing moves until the first swipe', () => {
  const s = L.newState(seeded(1));
  const h = JSON.stringify(s.hazards);
  run(s, 3);
  assert.equal(JSON.stringify(s.hazards), h);
  assert.equal(s.score, 0);
});

test('walking gathers manna and stops at walls', () => {
  const s = L.newState(seeded(1));
  calm(s);
  L.steer(s, 'left');
  const ev = run(s, 2);
  assert.ok(ev.includes('manna'));
  assert.equal(s.player.x, 4, 'stops where the wall is');
  assert.equal(s.score, 30, 'three flakes between the start and the wall');
  assert.equal(s.player.moving, false);
});

test('a turn pressed early is remembered until the corner', () => {
  const s = L.newState(seeded(1));
  calm(s);
  L.steer(s, 'left');
  run(s, 0.1);
  L.steer(s, 'up');                                  // no opening yet: keeps going left, turns at the next gap (x=6)
  run(s, 0.6);
  assert.equal(s.player.x, 6);
  assert.ok(s.player.y < L.START.y, 'should have turned up the side passage');
});

test('a bronze serpent makes the hazards flee, and touching one sends it home', () => {
  const s = L.newState(seeded(1));
  s.started = true;
  s.hazards.forEach(h => { h.inDen = false; h.x = 5; h.y = 10; h.t = 0; });
  s.player.x = 1; s.player.y = 11; s.player.dir = 'down'; s.player.moving = true; s.player.t = 0.9;
  const ev = L.step(s, 1 / 30);
  assert.ok(ev.includes('power'));
  assert.ok(s.hazards.every(h => h.fright));
  const h = s.hazards[0];
  h.x = s.player.x; h.y = s.player.y; h.t = 0;
  const ev2 = L.step(s, 1 / 60);
  assert.ok(ev2.includes('sent-home'));
  assert.equal(h.inDen, true);
  assert.ok(s.score >= 250);
});

test('being caught costs a life; losing them all ends the game', () => {
  const s = L.newState(seeded(1));
  s.started = true;
  for (let i = 0; i < C.lives; i++) {
    const h = s.hazards[0];
    h.inDen = false; h.fright = false; h.x = s.player.x; h.y = s.player.y; h.t = 0;
    assert.ok(L.step(s, 1 / 60).includes('bitten'));
    run(s, 1.5);
  }
  assert.equal(s.over, true);
  assert.equal(s.lives, 0);
});

test('gathering it all finishes the day; the seventh day is a Sabbath rest', () => {
  const s = L.newState(seeded(1));
  s.started = true;
  calm(s);
  for (let day = 1; day <= 6; day++) {
    s.grid.forEach(row => row.fill(0));
    s.left = 0;
    const ev = run(s, 2);
    assert.ok(ev.includes('day'));
    calm(s);
  }
  assert.equal(s.day, 8, 'day 7 is skipped as a rest');
  assert.ok(s.left > 0, 'a fresh maze of manna for the new day');
});

test('a wandering gatherer lasts a while and scores (the hazards are fair)', () => {
  let total = 0;
  for (let seed = 1; seed <= 5; seed++) {
    const s = L.newState(seeded(seed));
    const r = seeded(seed + 100), dirs = ['up', 'down', 'left', 'right'];
    L.steer(s, 'left');
    for (let t = 0; t < 120 && !s.over; t += 1 / 30) {
      if (!s.player.moving || r() < 0.03) L.steer(s, dirs[Math.floor(r() * 4)]);
      L.step(s, 1 / 30);
    }
    total += s.score;
  }
  assert.ok(total > 500, `random play should still gather plenty (got ${total})`);
});

test('the side tunnel takes you out one edge and in at the other', () => {
  const s = L.newState(seeded(1));
  calm(s);
  s.started = true;
  Object.assign(s.player, { x: 1, y: L.TUNNEL, dir: 'left', want: 'left', t: 0, moving: true });
  run(s, 0.5);
  assert.ok(s.player.x >= C.COLS - 2, `should come out on the right (x=${s.player.x})`);
  assert.equal(s.player.y, L.TUNNEL);
  Object.assign(s.player, { x: C.COLS - 2, dir: 'right', want: 'right', t: 0, moving: true });
  run(s, 0.5);
  assert.ok(s.player.x <= 1, `and back out on the left (x=${s.player.x})`);
});

test('a hazard across the tunnel seam still catches you', () => {
  const s = L.newState(seeded(1));
  s.started = true;
  Object.assign(s.player, { x: 0, y: L.TUNNEL, t: 0, moving: false });
  const h = s.hazards[0];
  Object.assign(h, { inDen: false, fright: false, x: C.COLS - 1, y: L.TUNNEL, dir: 'right', t: 0.6 });
  s.hazards.slice(1).forEach(x => { x.inDen = true; x.wait = 1e9; });
  assert.ok(run(s, 0.1).includes('bitten'));
});
