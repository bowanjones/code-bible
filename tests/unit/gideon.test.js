// Gideon's 300 (GideonLogic in js/games/gideon.js).
const test = require('node:test');
const assert = require('node:assert/strict');
const { loadApp } = require('./helpers/load');

const { GideonLogic: L, GameRegistry, ArcadeUtil } = loadApp(
  ['js/games/registry.js', 'js/games/arcade-engine.js', 'js/games/gideon.js'],
  ['GideonLogic', 'GameRegistry', 'ArcadeUtil']
);
const C = L.CFG;
const seeded = ArcadeUtil.seeded;
const DT = 1 / 30;
const run = (s, sec) => { const ev = []; for (let t = 0; t < sec && !s.over; t += DT) ev.push(...L.step(s, DT)); return ev; };
const waitFor = (s, want, max = 20) => { for (let t = 0; t < max && s.guard !== want; t += DT) L.step(s, DT); };
const repeatRound = s => { run(s, 10); [...s.seq].forEach(a => L.press(s, a)); };

test("Gideon's 300 is registered", () => { const g = GameRegistry.get('gideon'); assert.ok(g && !g.stub); });

test('the watchman looks away, turns, looks, and looks away again', () => {
  const s = L.newState(seeded(1));
  const ev = run(s, 12);
  ['guard:turning', 'guard:looking', 'guard:away'].forEach(e => assert.ok(ev.includes(e), e));
});

test('moving while he looks away gets closer; moving while he looks slips back', () => {
  const s = L.newState(seeded(2));
  assert.equal(L.advance(s, 0), 'moved');
  assert.equal(s.pos[0], 1);
  waitFor(s, 'looking');
  assert.equal(L.advance(s, 0), 'spotted');
  assert.equal(s.pos[0], 0);
  assert.equal(s.spotted, 1);
});

test('all three companies in place: on to the signals', () => {
  const s = L.newState(seeded(3));
  let res;
  for (let i = 0; i < 3; i++) for (let k = 0; k < C.steps; k++) { waitFor(s, 'away'); res = L.advance(s, i); }
  assert.equal(res, 'placed');
  assert.equal(s.phase, 'watch');
  assert.equal(s.seq.length, L.ROUND_LENGTHS[0]);
});

test('Gideon shows each signal, then it is your turn; pressing early does nothing', () => {
  const s = L.newState(seeded(4));
  L.startSignals(s);
  assert.equal(L.press(s, 'horn'), 'early');
  const ev = run(s, 10);
  assert.equal(ev.filter(e => e.startsWith('show:')).length, s.seq.length);
  assert.ok(ev.includes('your-turn'));
  assert.equal(s.phase, 'repeat');
});

test('the wrong signal starts the round over; the right order moves on', () => {
  const s = L.newState(seeded(5));
  L.startSignals(s);
  run(s, 10);
  const wrong = L.ACTIONS.find(a => a !== s.seq[0]);
  assert.equal(L.press(s, wrong), 'wrong');
  assert.equal(s.slips, 1);
  assert.equal(s.phase, 'watch');
  repeatRound(s);
  assert.equal(s.round, 1);
});

test('the last signal is the real order of Judges 7:20, ending in the shout; then the host flees', () => {
  const s = L.newState(seeded(6));
  L.startSignals(s);
  for (let r = 0; r < L.ROUND_LENGTHS.length; r++) repeatRound(s);
  assert.equal(s.seq.join(), 'horn,jar,lamp,shout');
  run(s, 10);
  let res;
  s.seq.slice().forEach(a => { res = L.press(s, a); });
  assert.equal(res, 'victory');
  const ev = run(s, 5);
  assert.ok(ev.includes('fled'));
  assert.equal(s.over, true);
  assert.ok(s.score > 1000);
});
