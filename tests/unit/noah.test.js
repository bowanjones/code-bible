// Noah's Ark (NoahLogic in js/games/noah.js): five chapters of Genesis 6-9.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const { loadApp } = require('./helpers/load');

const { NoahLogic: L, GameRegistry, ArcadeUtil } = loadApp(
  ['js/games/registry.js', 'js/games/arcade-engine.js', 'js/games/noah.js'],
  ['NoahLogic', 'GameRegistry', 'ArcadeUtil']
);
const C = L.CFG;
const seeded = ArcadeUtil.seeded;
const DT = 1 / 30;
const run = (s, sec, each) => { const ev = []; for (let t = 0; t < sec && !s.over; t += DT) { if (each) each(s); ev.push(...L.step(s, DT)); } return ev; };
const pairUp = s => { const seen = {}; s.animals.forEach(a => { (seen[a.k] = seen[a.k] || []).push(a.id); }); return Object.values(seen); };
// wait until the mark is on the target, then stop it
const measureWell = s => { const r = C.rulers[s.ruler]; for (let i = 0; i < 2000 && Math.abs(L.rulerValue(s) - r.target) / r.max > C.tolerance / 3; i++) L.step(s, 1 / 240); return L.measure(s); };
const pitchAll = s => { const Hh = C.hull; for (let y = Hh.y; y <= Hh.y + Hh.h; y += 10) for (let x = Hh.x; x <= Hh.x + Hh.w; x += 10) L.pitch(s, x, y); };
const at = chapter => { const s = L.newState(seeded(9)); while (s.chapter !== chapter) L.nextChapter(s); return s; };

test("Noah's Ark is registered", () => { const g = GameRegistry.get('noah'); assert.ok(g && !g.stub); });

test('five chapters that follow Genesis 6-9', () => {
  assert.equal(L.CHAPTERS.join(), 'build,pairs,flood,birds,rainbow');
});

test('the scripture lines quote the KJV word for word', () => {
  const kjv = path.join(__dirname, '..', '..', 'versions', 'KJV', '01-Genesis', 'Chapters');
  const norm = t => t.toLowerCase().replace(/[’]/g, "'").replace(/[^a-z' ]+/g, ' ').replace(/\s+/g, ' ').trim();
  const src = fs.readFileSync(path.join(__dirname, '..', '..', 'js', 'games', 'noah.js'), 'utf8');
  const re = /“([^”]+)”\s*\(Genesis (\d+):/g;
  let m, n = 0;
  while ((m = re.exec(src))) {
    n++;
    const text = norm(JSON.parse(fs.readFileSync(path.join(kjv, `Genesis-${m[2]}.json`), 'utf8')).verses.map(v => v.text).join(' '));
    m[1].split('...').map(norm).filter(Boolean).forEach(part => assert.ok(text.includes(part), part));
  }
  assert.ok(n >= 8, `${n} quotes checked`);
});

test('chapter 1: the measures are 300, 50 and 30 cubits; stopping off the mark is a miss', () => {
  assert.equal(C.rulers.map(r => r.target).join(), '300,50,30');
  const s = L.newState(seeded(1));
  // find a moment when the mark is far from the target
  for (let i = 0; i < 2000 && Math.abs(L.rulerValue(s) - 300) / 400 < 0.2; i++) L.step(s, 1 / 240);
  assert.equal(L.measure(s), 'miss');
  assert.equal(s.measureMisses, 1);
  assert.equal(s.ruler, 0);
  ['good', 'good', 'good'].forEach(want => assert.equal(measureWell(s), want));
  assert.equal(s.phase, 'pitch');
  assert.ok(s.measured.every((v, i) => Math.abs(v - C.rulers[i].target) <= C.rulers[i].max * C.tolerance));
});

test('chapter 1: drawing across the hull pitches it; covered, the ark is built', () => {
  const s = L.newState(seeded(2));
  for (let i = 0; i < 3; i++) measureWell(s);
  assert.equal(L.pitch(s, 0, 0), 0, 'nothing off the hull');
  L.pitch(s, C.hull.x + 20, C.hull.y + 20);
  assert.ok(L.pitchCover(s) > 0 && L.pitchCover(s) < C.pitchNeed);
  assert.equal(L.chapterDone(s), false);
  pitchAll(s);
  assert.ok(run(s, 0.1).includes('pitched'));
  assert.ok(L.chapterDone(s));
  assert.equal(L.nextChapter(s), 'pairs');
});

test('chapter 2: eight kinds of animal, two of each; tap one and its partner to send them in', () => {
  const s = at('pairs');
  assert.equal(s.animals.length, C.pairs * 2);
  const [p, q] = pairUp(s);
  assert.equal(L.pick(s, p[0]), 'select');
  assert.equal(L.pick(s, q[0]), 'wrong');
  assert.equal(s.mistakes, 1);
  assert.equal(L.pick(s, p[0]), 'select');
  assert.equal(L.pick(s, p[0]), 'deselect');
  L.pick(s, p[0]);
  assert.equal(L.pick(s, p[1]), 'pair');
  const a = s.animals.find(x => x.id === q[0]);
  assert.equal(L.tap(s, a.x + 4, a.y - 4), 'select', 'a tap finds the animal under the finger');
});

test('chapter 2: when the rain comes, the rest hurry aboard, and then the door is shut', () => {
  const s = at('pairs');
  L.pick(s, s.animals[0].id); L.pick(s, s.animals[0].id);
  const ev = run(s, C.rainTime + 10);
  assert.ok(ev.includes('rain') && ev.includes('all-aboard'));
  assert.equal(s.aboard, C.pairs * 2);
  assert.ok(L.chapterDone(s));
});

test('chapter 3: debris knocks the ark unless she steers round it', () => {
  const s = at('flood');
  L.steerArk(s, 300);
  run(s, 2);
  s.debris = [{ x: C.arkX + 80, y: s.ark.y, r: 18, kind: 0, hit: false, spin: 0 }];
  s.nextDebris = 99;
  assert.ok(run(s, 1.5).includes('knock'));
  const t = at('flood');
  L.steerArk(t, C.arkTop);
  run(t, 3);
  t.debris = [{ x: C.arkX + 80, y: C.arkBottom, r: 18, kind: 0, hit: false, spin: 0 }];
  t.nextDebris = 99;
  assert.ok(!run(t, 1.5).includes('knock'), 'steered clear');
});

test('chapter 3: the waves roll her unless she leans against them', () => {
  const idle = at('flood');
  L.steerArk(idle, 290);
  const ev = run(idle, 20);
  assert.ok(ev.includes('tip'), 'left alone, she rolls');
  const careful = at('flood');
  L.steerArk(careful, 290);
  const ev2 = run(careful, 20, s => { s.debris = []; L.lean(s, Math.abs(s.tilt) < 0.05 ? 0 : Math.sign(s.tilt)); });
  assert.ok(!ev2.includes('tip'), 'leaning keeps her level');
});

test('chapter 3: forty days, and the rain stops', () => {
  const s = at('flood');
  L.steerArk(s, 290);
  assert.equal(L.day(s), 1);
  const ev = run(s, C.floodTime + 1, x => { x.debris = []; L.lean(x, Math.sign(x.tilt)); });
  assert.ok(ev.includes('flood-done'));
  assert.equal(L.day(s), 40);
  assert.ok(L.chapterDone(s));
});

test('chapter 4: the raven goes to and fro; the dove finds no rest and comes back', () => {
  const s = at('birds');
  assert.equal(s.phase, 'raven');
  assert.ok(L.sendRaven(s));
  assert.ok(run(s, 4).includes('raven-gone'));
  assert.equal(s.phase, 'dove1');
  assert.equal(L.treeUp(s), 0, 'the waters still cover everything');
  // fly out, then back to the window
  run(s, 2, x => L.steer(x, 300, 120));
  const w = L.windowPos();
  const ev = run(s, 4, x => L.steer(x, w.x, w.y));
  assert.ok(ev.includes('dove-back'));
  assert.ok(run(s, 3.5).includes('week'));
  assert.equal(s.phase, 'dove2');
});

test('chapter 4: seven days later the dove brings an olive leaf home', () => {
  const s = at('birds');
  s.phase = 'week'; s.chT = 3;
  run(s, 0.1);
  assert.equal(s.phase, 'dove2');
  const T = C.tree, w = L.windowPos();
  run(s, 0.5, x => L.steer(x, T.x, T.y - 12));
  assert.equal(s.leaf, false, 'the tree is still under water');
  let ev = run(s, 14, x => L.steer(x, T.x, T.y - 12));
  assert.ok(ev.includes('leaf'));
  ev = run(s, 6, x => L.steer(x, w.x, w.y));
  assert.ok(ev.includes('home'));
  assert.ok(L.chapterDone(s));
  assert.equal(L.nextChapter(s), 'rainbow');
  assert.ok(run(s, 6).includes('over'));
  assert.equal(s.over, true);
});

test('a dove that dawdles still comes home in the evening', () => {
  const s = at('birds');
  s.phase = 'week'; s.chT = 3;
  const ev = run(s, C.doveTime + 2);
  assert.ok(ev.includes('late'));
  assert.ok(L.chapterDone(s));
});
