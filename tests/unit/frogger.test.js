// Jordan Crossing's rules (JordanCrossingLogic in js/games/frogger.js), including a bot that
// proves the twelve memorial stones can all be carried across. See docs/ADDING_A_GAME.md.
const test = require('node:test');
const assert = require('node:assert/strict');
const { loadApp } = require('./helpers/load');

const { JordanCrossingLogic: L, GameRegistry, ArcadeUtil } = loadApp(
  ['js/games/registry.js', 'js/games/arcade-engine.js', 'js/games/frogger.js'],
  ['JordanCrossingLogic', 'GameRegistry', 'ArcadeUtil']
);
const C = L.CFG;
const seeded = ArcadeUtil.seeded;
const run = (s, seconds, dt = 1 / 30) => { const ev = []; for (let t = 0; t < seconds; t += dt) ev.push(...L.step(s, dt)); return ev; };
const clone = s => { const c = JSON.parse(JSON.stringify(Object.assign({}, s, { rng: null }))); c.rng = () => 0.5; return c; };

// Looks ahead: tries each move on a copy of the game and keeps the first that survives.
function botMove(s) {
  if (s.dying > 0 || s.over) return;
  const prefer = ['up', null, 'left', 'right', 'down'];
  if (s.py === 1) {
    const col = Math.round(s.px);
    const open = C.slots.filter((c, i) => !s.filled[i]);
    const target = open.reduce((a, b) => Math.abs(b - s.px) < Math.abs(a - s.px) ? b : a, open[0]);
    if (col === target) prefer.splice(0, 5, 'up', null, 'left', 'right', 'down');
    else prefer.splice(0, 5, target > col ? 'right' : 'left', null, target > col ? 'left' : 'right', 'down');
  }
  for (const mv of prefer) {
    const c = clone(s);
    const lives = c.lives;
    if (mv) { const ev = L.hop(c, mv); if (mv !== 'up' || !ev.includes('stone')) { if (!ev.length) continue; } else return L.hop(s, mv); }
    run(c, 1.0);
    if (c.lives === lives) { if (mv) L.hop(s, mv); return; }
  }
}

test('Jordan Crossing is registered as a real, finished game', () => {
  const g = GameRegistry.get('frogger');
  assert.ok(g);
  assert.equal(g.title, 'Jordan Crossing');
  assert.ok(!g.stub);
});

test('the carrier starts at the camp and the clock waits for the first hop', () => {
  const s = L.newState(seeded(1));
  assert.equal(s.py, C.ROWS - 1);
  run(s, 3);
  assert.equal(s.time, C.timeLimit);
  L.hop(s, 'up');
  assert.equal(s.py, C.ROWS - 2);
  assert.equal(s.score, 10, 'a new row forward scores');
});

test('you cannot hop off the edges of the river', () => {
  const s = L.newState(seeded(1));
  L.hop(s, 'down');
  assert.equal(s.py, C.ROWS - 1);
  for (let i = 0; i < 12; i++) L.hop(s, 'left');
  assert.equal(s.px, 0);
});

test('stepping into deep water with no log under you costs a life', () => {
  const s = L.newState(seeded(1));
  s.started = true;
  s.py = 4; s.px = 4;
  s.lanes[4].items = [];
  const ev = L.step(s, 1 / 30);
  assert.ok(ev.includes('dead'));
  assert.equal(s.cause, 'water');
  assert.equal(s.lives, C.lives - 1);
  run(s, 1.2);
  assert.equal(s.py, C.ROWS - 1, 'back to the camp after a moment');
});

test('a log carries you along with the current', () => {
  const s = L.newState(seeded(1));
  s.started = true;
  s.py = 3; s.px = 4;
  s.lanes[3].items = [{ x: 2, len: 6, look: 0 }];
  run(s, 0.5);
  assert.ok(s.px > 4.2, 'the log should drift the carrier right');
  assert.equal(s.lives, C.lives);
});

test('the flood debris knocks you down in the shallows', () => {
  const s = L.newState(seeded(1));
  s.started = true;
  s.py = 8; s.px = 4;
  s.lanes[8].items = [{ x: 4, len: 1, look: 0 }];
  assert.ok(L.step(s, 1 / 30).includes('dead'));
  assert.equal(s.cause, 'debris');
});

test('a stone can only be set on an empty marker', () => {
  const s = L.newState(seeded(1));
  s.started = true;
  s.py = 1; s.px = 2; s.lanes[1].items = [{ x: -2, len: 13, look: 0 }];
  assert.equal(L.hop(s, 'up').length, 0, 'reeds block column 2');
  s.px = 3;
  assert.ok(L.hop(s, 'up').includes('stone'));
  assert.equal(s.stones, 1);
  assert.ok(s.score >= 100);
  run(s, 1);
  s.py = 1; s.px = 3; s.lanes[1].items = [{ x: -2, len: 13, look: 0 }];
  assert.equal(L.hop(s, 'up').length, 0, 'a finished heap blocks the marker');
});

test('four stones finish a round and the river runs faster', () => {
  const s = L.newState(seeded(1));
  const speed = s.lanes[1].speed;
  let ev = [];
  C.slots.forEach(col => { s.dying = 0; s.py = 1; s.px = col; ev = L.hop(s, 'up'); });
  assert.ok(ev.includes('level'));
  assert.equal(s.level, 2);
  assert.ok(s.lanes[1].speed > speed);
  assert.ok(s.filled.every(f => !f));
});

test('running out of lives ends the game', () => {
  const s = L.newState(seeded(1));
  s.started = true;
  let ev = [];
  for (let i = 0; i < C.lives; i++) { s.dying = 0; s.py = 4; s.lanes[4].items = []; ev = ev.concat(L.step(s, 1 / 30)); }
  assert.ok(ev.includes('over'));
  assert.equal(s.over, true);
  assert.equal(s.won, false);
});

test('a careful carrier sets all twelve stones', () => {
  for (let seed = 1; seed <= 6; seed++) {
    const s = L.newState(seeded(seed));
    for (let t = 0; t < 900 && !s.over; t += 1 / 30) {
      if (Math.round(t * 30) % 2 === 0) botMove(s);
      L.step(s, 1 / 30);
    }
    assert.equal(s.won, true, `seed ${seed}: only ${s.stones} stones, lives ${s.lives}, last cause ${s.cause}`);
    assert.ok(s.score >= 12 * 100 + 500);
  }
});
