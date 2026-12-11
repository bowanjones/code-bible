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
const camp = seed => { const s = L.newState(seeded(seed)); L.startSneak(s); return s; };
const repeatRound = s => { run(s, 10); [...s.seq].forEach(a => L.press(s, a)); };

test("Gideon's 300 is registered", () => { const g = GameRegistry.get('gideon'); assert.ok(g && !g.stub); });

test('the watchman looks away, turns, looks, and looks away again', () => {
  const s = camp(1);
  const ev = run(s, 12);
  ['guard:turning', 'guard:looking', 'guard:away'].forEach(e => assert.ok(ev.includes(e), e));
});

test('moving while he looks away gets closer; moving while he looks slips back', () => {
  const s = camp(2);
  assert.equal(L.advance(s, 0), 'moved');
  assert.equal(s.pos[0], 1);
  waitFor(s, 'looking');
  assert.equal(L.advance(s, 0), 'spotted');
  assert.equal(s.pos[0], 0);
  assert.equal(s.spotted, 1);
});

test('all three companies in place: on to the signals', () => {
  const s = camp(3);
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

// ---- part 0: the water ----
const DTW = 1 / 30;
const tick = (s, sec, each) => { const ev = []; for (let t = 0; t < sec && s.phase === 'water'; t += DTW) { if (each) each(s); ev.push(...L.step(s, DTW)); } return ev; };

test('it begins at the water: men come down to drink, and you can only tell them apart once they drink', () => {
  const s = L.newState(seeded(7));
  assert.equal(s.phase, 'water');
  tick(s, 0.6);
  const walking = s.men.find(m => m.state === 'walk');
  assert.ok(walking);
  assert.equal(L.chooseMan(s, walking.id), 'early');
  tick(s, 3);
  assert.ok(L.drinking(s).length > 0);
});

test('choosing a man who laps keeps him; choosing one who kneels is a mistake and he goes home', () => {
  const s = L.newState(seeded(8));
  tick(s, 6);
  const lapper = L.drinking(s).find(m => m.lapper), kneeler = L.drinking(s).find(m => !m.lapper);
  assert.ok(lapper && kneeler);
  assert.equal(L.tapMan(s, lapper.x + 4, lapper.y - 6), 'kept');
  assert.equal(s.kept, 1);
  assert.equal(L.chooseMan(s, kneeler.id), 'wrong');
  assert.equal(s.wrongTaps, 1);
  assert.equal(kneeler.state, 'home');
});

test('a lapper left alone goes home too, and counts as missed', () => {
  const s = L.newState(seeded(9));
  const ev = tick(s, 12);
  assert.ok(ev.includes('missed'));
  assert.ok(s.missedLappers > 0);
});

test('thirty chosen (three hundred men): on to the camp of Midian', () => {
  const s = L.newState(seeded(10));
  const ev = tick(s, 240, x => L.drinking(x).filter(m => m.lapper).forEach(m => L.chooseMan(x, m.id)));
  assert.equal(s.kept, L.CFG.keep);
  assert.equal(s.phase, 'sneak');
  assert.equal(s.wrongTaps, 0);
  assert.ok(s.score > 0);
  assert.ok(ev.length >= 0);
});
