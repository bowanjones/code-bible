// Jericho March rules (JerichoMarchLogic in js/games/towerdefense.js).
const test = require('node:test');
const assert = require('node:assert/strict');
const { loadApp } = require('./helpers/load');

const { JerichoMarchLogic: L, GameRegistry } = loadApp(
  ['js/games/registry.js', 'js/games/arcade-engine.js', 'js/games/towerdefense.js'],
  ['JerichoMarchLogic', 'GameRegistry']
);
const C = L.CFG;
const DT = 1 / 120;
const lineUp = s => L.ORDER.forEach(p => L.pick(s, p));

// Plays the current day, pressing each note `offset` seconds after its time (or not at all).
function playDay(s, opts = {}) {
  const ev = [];
  L.startDay(s);
  let guard = 0;
  while (s.phase === 'march' && guard++ < 200000) {
    const due = s.notes.find(n => !n.res && s.clock >= n.t + (opts.offset || 0));
    if (due && !opts.skip) ev.push(...L.press(s, opts.wrong ? (due.kind === 'step' ? 'horn' : 'step') : due.kind));
    ev.push(...L.step(s, DT));
  }
  return ev;
}

test('Jericho March is registered as a real, finished game (and renamed)', () => {
  const g = GameRegistry.get('towerdefense');
  assert.ok(g);
  assert.equal(g.title, 'Jericho March');
  assert.ok(!g.stub);
});

test('the march lines up front to back as in Joshua 6:13', () => {
  assert.equal(L.ORDER.join(), 'armed,priests,ark,rereward');
  const s = L.newState();
  assert.equal(L.pick(s, 'ark'), 'wrong');
  assert.equal(L.pick(s, 'armed'), 'ok');
  assert.equal(L.pick(s, 'priests'), 'ok');
  assert.equal(L.pick(s, 'rereward'), 'wrong');
  assert.equal(L.pick(s, 'ark'), 'ok');
  assert.equal(L.pick(s, 'rereward'), 'done');
  assert.equal(s.phase, 'ready');
  assert.equal(s.day, 1);
});

test('once round on days 1 to 6, seven times on day 7', () => {
  for (let d = 1; d <= 6; d++) assert.equal(L.lapsFor(d), 1);
  assert.equal(L.lapsFor(7), 7);
  const s = L.newState(); lineUp(s);
  L.startDay(s);
  assert.equal(s.notes.length, C.lapBeats);
  assert.ok(s.notes.some(n => n.kind === 'horn') && s.notes.some(n => n.kind === 'step'));
  const t = L.newState(); lineUp(t); t.day = 7;
  L.startDay(t);
  assert.equal(t.notes.length, 7 * C.lapBeats7);
});

test('pressing right on the note is perfect, a little late is good, too late is a miss', () => {
  const s = L.newState(); lineUp(s); L.startDay(s);
  const n = s.notes[0];
  while (s.clock < n.t) L.step(s, DT);
  assert.ok(L.press(s, n.kind)[0].startsWith('perfect'));
  const m = s.notes[1];
  while (s.clock < m.t + C.perfect + 0.03) L.step(s, DT);
  assert.ok(L.press(s, m.kind)[0].startsWith('good'));
  const k = s.notes[2];
  let ev = [];
  while (s.clock < k.t + C.good + 0.05) ev = ev.concat(L.step(s, DT));
  assert.ok(ev.some(e => e.startsWith('miss')));
  assert.ok(s.steady < 100);
});

test('the wrong button (a footstep on a trumpet note) counts against you', () => {
  const s = L.newState(); lineUp(s); L.startDay(s);
  const n = s.notes.find(x => x.kind === 'horn');
  while (s.clock < n.t) L.step(s, DT);
  assert.equal(L.press(s, 'step').join(), 'wrong');
});

test('shouting before Joshua says so breaks the silence', () => {
  const s = L.newState(); lineUp(s); L.startDay(s);
  const ev = L.press(s, 'shout');
  assert.ok(ev.includes('noise'));
  assert.equal(s.noise, 1);
  assert.equal(s.steady, 75);
  assert.equal(s.won, false);
});

test('a perfect day goes on to the next day', () => {
  const s = L.newState(); lineUp(s);
  const ev = playDay(s);
  assert.ok(ev.includes('day-done'));
  assert.equal(s.day, 2);
  assert.equal(s.hits.perfect, C.lapBeats);
  assert.equal(s.phase, 'ready');
});

test('missing every note shakes the march apart and the day starts again', () => {
  const s = L.newState(); lineUp(s);
  const ev = playDay(s, { skip: true });
  assert.ok(ev.includes('falter'));
  assert.equal(s.day, 1);
  assert.equal(s.retries, 1);
  assert.equal(s.phase, 'ready');
});

test('seven days in step, then the shout, and the wall falls', () => {
  const s = L.newState(); lineUp(s);
  for (let d = 1; d <= 7; d++) playDay(s, { offset: d % 2 ? 0 : 0.05 });
  assert.equal(s.phase, 'shout');
  assert.equal(s.won, false, 'not until the people shout');
  assert.ok(L.press(s, 'shout').includes('shout'));
  let ev = [];
  for (let i = 0; i < 600 && !s.over; i++) ev = ev.concat(L.step(s, 1 / 60));
  assert.ok(ev.includes('fallen'));
  assert.equal(s.won, true);
  assert.equal(s.over, true);
  assert.ok(L.accuracy(s) > 0.9);
  assert.ok(s.score > 1000);
});
