// Jordan Crossing's rules (JordanCrossingLogic in js/games/frogger.js), including a bot that
// proves all twelve stones can reach Gilgal before the water returns. See docs/ADDING_A_GAME.md.
const test = require('node:test');
const assert = require('node:assert/strict');
const { loadApp } = require('./helpers/load');

const { JordanCrossingLogic: L, GameRegistry, ArcadeUtil } = loadApp(
  ['js/games/registry.js', 'js/games/arcade-engine.js', 'js/games/frogger.js'],
  ['JordanCrossingLogic', 'GameRegistry', 'ArcadeUtil']
);
const C = L.CFG;
const seeded = ArcadeUtil.seeded;
const run = (s, seconds, dt = 1 / 30) => { const ev = []; for (let t = 0; t < seconds && !s.over; t += dt) ev.push(...L.step(s, dt)); return ev; };
const clone = s => { const c = JSON.parse(JSON.stringify(Object.assign({}, s, { rng: null }))); c.rng = () => 0.5; return c; };
const clearRoads = s => s.lanes.forEach(l => { if (l) l.items = []; });
const carry = seed => { const s = L.newState(seeded(seed)); L.startCarry(s); return s; };

// Looks ahead: tries each move on a copy of the game and keeps the first that isn't bumped soon after.
function botMove(s) {
  if (s.pause > 0 || s.over) return;
  for (const mv of ['up', null, 'left', 'right', 'down']) {
    const c = clone(s);
    if (mv && !L.hop(c, mv).length) continue;
    if (!run(c, 0.7).includes('bump')) { if (mv) L.hop(s, mv); return; }
  }
}

test('Jordan Crossing is registered as a real, finished game', () => {
  const g = GameRegistry.get('frogger');
  assert.ok(g);
  assert.equal(g.title, 'Jordan Crossing');
  assert.ok(!g.stub);
});

test('act 2: you start in the riverbed beside the ark, carrying a stone; the clock waits for your first step', () => {
  const s = carry(1);
  assert.deepEqual([s.px, s.py], [C.start.x, C.start.y]);
  assert.equal(s.carrying, true);
  run(s, 3);
  assert.equal(s.time, C.dayLength);
  L.hop(s, 'up');
  assert.equal(s.py, C.start.y - 1);
  assert.equal(s.score, 5);
});

test('act 2 has no water to fall into: only roads, banks and the dry riverbed', () => {
  L.LANES.forEach(l => { if (l) assert.ok(['cart', 'herd', 'crowd'].includes(l.kind)); });
});

test('you cannot walk onto the priests and the ark, or off the field', () => {
  const s = carry(1);
  L.hop(s, 'down');
  assert.equal(s.py, C.start.y, 'the ark row is not for walking');
  for (let i = 0; i < 12; i++) L.hop(s, 'left');
  assert.equal(s.px, 0);
});

test('a cart, a herd or a crowd bumps you: you drop the stone and go back for another', () => {
  for (const [row, kind] of [[2, 'cart'], [3, 'herd'], [4, 'crowd']]) {
    const s = carry(1);
    s.started = true;
    clearRoads(s);
    s.py = row; s.px = 4;
    s.lanes[row].items = [{ x: 4, len: 1, look: 0 }];
    const ev = L.step(s, 1 / 30);
    assert.ok(ev.includes('bump'), kind);
    assert.equal(s.cause, kind);
    assert.equal(s.carrying, false);
    const ev2 = run(s, 1.2);
    assert.ok(ev2.includes('pickup'));
    assert.deepEqual([s.px, s.py, s.carrying], [C.start.x, C.start.y, true]);
    assert.equal(s.stones, 0);
  }
});

test('reaching Gilgal sets the stone on the memorial, then a new trip starts at the ark', () => {
  const s = carry(1);
  clearRoads(s);
  for (let i = 0; i < C.start.y; i++) L.hop(s, 'up');
  assert.equal(s.stones, 1);
  assert.equal(s.carrying, false);
  run(s, 1);
  assert.deepEqual([s.py, s.carrying], [C.start.y, true]);
});

test('every fourth stone the roads get busier', () => {
  const s = carry(1);
  const speed = s.lanes[2].speed;
  let ev = [];
  for (let k = 0; k < 4; k++) { s.pause = 0; s.carrying = true; s.py = 1; ev = L.hop(s, 'up'); }
  assert.ok(ev.includes('faster'));
  assert.ok(s.lanes[2].speed > speed);
});

test('as the day runs out the water returns, and when time is up the game ends', () => {
  const s = carry(1);
  s.started = true;
  clearRoads(s);
  s.time = C.dayLength * C.warnAt + 0.05;
  assert.equal(L.waterBack(s), 0);
  assert.ok(run(s, 0.2).includes('warn'));
  assert.ok(L.waterBack(s) > 0);
  s.time = 0.05;
  assert.ok(run(s, 0.2).includes('flood'));
  assert.equal(s.over, true);
  assert.equal(s.won, false);
});

test('a careful carrier brings all twelve stones to Gilgal in time', () => {
  for (let seed = 1; seed <= 5; seed++) {
    const s = carry(seed);
    for (let t = 0; t < 400 && !s.over; t += 1 / 30) {
      if (Math.round(t * 30) % 3 === 0) botMove(s);
      L.step(s, 1 / 30);
    }
    assert.equal(s.stones, C.stonesToWin, `seed ${seed}: ${s.stones} stones, ${s.bumps} bumps, ${Math.round(s.time)}s left`);
    assert.ok(['memorial'].includes(s.act) || s.won);
    assert.ok(s.time > 10, `seed ${seed}: only ${s.time.toFixed(1)}s to spare`);
  }
});

// ---- act 1: the spies cross the flood ----
// Hop up whenever the square above will hold you for a moment; otherwise wait (or step aside).
function spyBot(s) {
  if (s.pause > 0 || s.over || s.hop || s.act !== 'river') return;
  for (const mv of ['up', null, 'left', 'right']) {
    const c = clone(s);
    if (mv && !L.hop(c, mv).length) continue;
    const ev = run(c, 0.8);
    if (!ev.includes('swept')) { if (mv) L.hop(s, mv); return; }
  }
}

test('act 1 comes first: the spies cross the flooded Jordan before the waters stand up', () => {
  const s = L.newState(seeded(1));
  assert.equal(s.act, 'river');
  assert.deepEqual([s.px, s.py], [C.riverStart.x, C.riverStart.y]);
  assert.ok(L.RIVER.some(l => l && l.kind === 'logs') && L.RIVER.some(l => l && l.kind === 'stones'));
});

test('stepping into open water: the current carries you back to the bank', () => {
  const s = L.newState(seeded(2));
  s.river.forEach(l => { if (l && l.kind === 'logs') l.items = []; });
  L.hop(s, 'up');                                        // row 10 is the bank: safe
  run(s, 0.3);
  assert.equal(s.py, 10);
  L.hop(s, 'up');                                        // row 9 is flood with no logs
  const ev = run(s, 0.3);
  assert.ok(ev.includes('swept'));
  run(s, 1.5);
  assert.deepEqual([s.px, s.py], [C.riverStart.x, C.riverStart.y]);
});

test('a log carries you with the current; a stepping stone holds you until it slips under', () => {
  const s = L.newState(seeded(3));
  s.px = 4; s.py = 9;
  s.river[9].items = [{ x: 2, len: 6, look: 0 }];
  const x = s.px;
  run(s, 0.5);
  assert.ok(Math.abs(s.px - (x + s.river[9].dir * s.river[9].speed * 0.5)) < 0.05, 'riding the log');
  const t = L.newState(seeded(3));
  const stone = t.river[5].stones.find(st => st.sinks);
  t.px = stone.col; t.py = 5; stone.phase = 0;
  assert.equal(run(t, 1).includes('swept'), false, 'the stone holds you');
  stone.phase = 4.5;
  assert.ok(run(t, 1).includes('swept'), 'then it slips under');
});

test('both spies home: the waters stand up, and act 2 begins in the dry riverbed', () => {
  const s = L.newState(seeded(4));
  s.py = 1; s.px = 4;
  assert.ok(L.hop(s, 'up').includes('spy'));
  assert.equal(s.spies, 1);
  run(s, 1);
  s.py = 1; s.px = 4;
  const ev = L.hop(s, 'up');
  assert.ok(ev.includes('parting'));
  assert.equal(s.act, 'parting');
  assert.ok(run(s, C.partTime + 0.5).includes('carry'));
  assert.equal(s.act, 'carry');
  assert.deepEqual([s.px, s.py, s.carrying], [C.start.x, C.start.y, true]);
});

test('a careful spy gets both spies across the flood', () => {
  for (let seed = 1; seed <= 5; seed++) {
    const s = L.newState(seeded(seed));
    for (let t = 0; t < 120 && s.act === 'river'; t += 1 / 30) {
      if (Math.round(t * 30) % 3 === 0) spyBot(s);
      L.step(s, 1 / 30);
    }
    assert.notEqual(s.act, 'river', `seed ${seed}: ${s.spies} spies across, swept ${s.swept} times`);
  }
});

test('the last stone starts the memorial, and then the game is won', () => {
  const s = carry(5);
  clearRoads(s);
  s.stones = C.stonesToWin - 1;
  s.py = 1; s.carrying = true;
  assert.ok(L.hop(s, 'up').includes('memorial'));
  assert.equal(s.won, false);
  const ev = run(s, C.memorialTime + 0.5);
  assert.ok(ev.includes('win'));
  assert.equal(s.won, true);
  assert.ok(L.waterBack(s) > 0, 'the waters return to their place (Joshua 4:18)');
});
