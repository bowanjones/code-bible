// Connect the Dots, verse path (VersePathLogic in js/games/connectdots.js).
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const { loadApp } = require('./helpers/load');

const { VersePathLogic: L, GameRegistry, ArcadeUtil } = loadApp(
  ['js/games/registry.js', 'js/games/arcade-engine.js', 'js/games/connectdots.js'],
  ['VersePathLogic', 'GameRegistry', 'ArcadeUtil']
);
const seeded = ArcadeUtil.seeded;
const solve = s => s.words.map((w, i) => s.dots.find(d => !d.decoy && d.word === w && !s.path.includes(d.id) && L.check(s, d.id) === 'ok'));

test('Connect the Dots is registered', () => { const g = GameRegistry.get('connectdots'); assert.ok(g && !g.stub); });

test('every verse is quoted word for word from the KJV, and the words to connect come from it', () => {
  const kjv = path.join(__dirname, '..', '..', 'versions', 'KJV');
  const dirs = fs.readdirSync(kjv);
  const norm = t => t.replace(/[’]/g, "'").replace(/[^A-Za-z' ]+/g, ' ').replace(/\s+/g, ' ').trim();
  L.LEVELS.forEach(lv => {
    const m = lv.ref.match(/^(.+) (\d+):(\d+)$/);
    const book = m[1] === 'Psalm' ? 'Psalms' : m[1];
    const dir = dirs.find(d => d.replace(/^\d+-/, '') === book);
    const ch = JSON.parse(fs.readFileSync(path.join(kjv, dir, 'Chapters', `${book}-${m[2]}.json`), 'utf8'));
    const verse = ch.verses.find(v => v.verse === +m[3]).text;
    assert.ok(verse.includes(lv.text.replace(/\.$/, '')), lv.ref);
    assert.ok(norm(verse).includes(lv.words), `${lv.ref} words`);
  });
});

test('the levels get harder: more words, decoys, then the clock, then no crossing', () => {
  const lv = L.LEVELS;
  assert.equal(lv[0].decoys.length, 0);
  assert.ok(lv[lv.length - 1].decoys.length >= 4);
  assert.ok(lv[lv.length - 1].words.split(' ').length > lv[0].words.split(' ').length);
  const firstTimed = lv.findIndex(l => l.time), firstNoCross = lv.findIndex(l => l.noCross);
  assert.ok(firstTimed > 0 && firstNoCross > firstTimed);
  for (let i = firstTimed + 1; i < lv.length; i++) assert.ok(lv[i].time <= lv[i - 1].time, 'less time each level');
  lv.forEach(l => l.decoys.forEach(d => assert.ok(!l.words.split(' ').includes(d), `${d} is a real word of ${l.ref}`)));
});

test('the words never overlap and the verse path never crosses itself or runs through a word', () => {
  L.LEVELS.forEach((lv, li) => {
    for (let seed = 1; seed <= 6; seed++) {
      const dots = L.layout(lv, seeded(seed * 31 + li));
      dots.forEach((a, i) => dots.forEach((b, j) => { if (i < j) assert.ok(!L.rectsOverlap(a, b, 0), `${lv.ref} overlap`); }));
      dots.forEach(d => { assert.ok(d.x - d.w / 2 >= 0 && d.x + d.w / 2 <= L.W && d.y - d.h / 2 >= 0 && d.y + d.h / 2 <= L.H, 'on the board'); });
      const p = dots.filter(d => !d.decoy);
      for (let i = 1; i < p.length; i++) {
        for (let k = 0; k < i - 2; k++) assert.ok(!L.segCross(p[k], p[k + 1], p[i - 1], p[i]), `${lv.ref} crosses`);
        dots.forEach(d => { if (d !== p[i] && d !== p[i - 1]) assert.ok(!L.segHitsRect(p[i - 1], p[i], d, 0), `${lv.ref}: line runs through ${d.word}`); });
      }
    }
  });
});

test('connecting the words in order finishes the level with three stars', () => {
  const s = L.newState(0, seeded(4));
  let res;
  s.words.forEach((w, i) => { const d = s.dots.find(x => x.word === w && !s.path.includes(x.id)); res = L.connect(s, d.id); assert.equal(res, i === s.words.length - 1 ? 'done' : 'ok'); });
  assert.equal(s.won, true);
  assert.equal(s.stars, 3);
});

test('a word out of order or a decoy is a miss when chosen, but not when a finger slides over it', () => {
  const s = L.newState(3, seeded(5));
  const later = s.dots.find(d => !d.decoy && d.word === s.words[4]);
  const decoy = s.dots.find(d => d.decoy);
  assert.equal(L.connect(s, later.id, false), 'wrong');
  assert.equal(s.mistakes, 0);
  assert.equal(L.connect(s, later.id), 'wrong');
  assert.equal(L.connect(s, decoy.id), 'decoy');
  assert.equal(s.mistakes, 2);
  assert.equal(s.timeLeft, s.cfg.time - 5, 'a decoy costs five seconds on a timed level');
});

test('a repeated word can be connected from either of its dots', () => {
  const lv = L.LEVELS.findIndex(l => l.ref === 'Joshua 1:9');
  const s = L.newState(lv, seeded(6));
  const bes = s.dots.filter(d => !d.decoy && d.word === 'be');
  assert.equal(bes.length, 2);   // plus the capital "Be" that starts the verse
  assert.equal(L.connect(s, s.dots.find(d => d.word === 'Be').id), 'ok');
  // the next "be" in the verse is word 7 ("be not afraid"): either "be" dot will do once we get there
  for (let i = 1; i < 7; i++) assert.equal(L.connect(s, solve(s)[i].id), 'ok');
  const free = bes.filter(d => L.check(s, d.id) === 'ok');
  assert.ok(free.length >= 1);
});

test('on a no-crossing level a line that crosses is refused, and Undo takes back the last word', () => {
  const lv = L.LEVELS.findIndex(l => l.noCross);
  const s = L.newState(lv, seeded(7));
  // make a crossing on purpose: put four words in a bow-tie
  const [a, b, c, d] = s.dots.filter(x => !x.decoy);
  Object.assign(a, { x: 50, y: 50 }); Object.assign(b, { x: 150, y: 150 }); Object.assign(c, { x: 150, y: 50 }); Object.assign(d, { x: 50, y: 150 });
  assert.equal(L.connect(s, a.id), 'ok');
  assert.equal(L.connect(s, b.id), 'ok');
  assert.equal(L.connect(s, c.id), 'ok');
  assert.equal(L.connect(s, d.id), 'cross');
  assert.equal(s.crossings, 1);
  assert.equal(s.path.length, 3);
  assert.ok(L.undo(s));
  assert.equal(s.path.length, 2);
});

test('the clock only runs once the level starts, and running out ends it', () => {
  const lv = L.LEVELS.findIndex(l => l.time);
  const s = L.newState(lv, seeded(8));
  assert.equal(L.step(s, 5), null);
  assert.equal(s.timeLeft, s.cfg.time);
  s.started = true;
  let r = null;
  for (let t = 0; t < s.cfg.time + 1 && !r; t += 0.5) r = L.step(s, 0.5);
  assert.equal(r, 'timeup');
  assert.equal(s.over, true);
  assert.equal(s.won, false);
});

test('stars: fast and clean is three, slow or sloppy is fewer', () => {
  const lv = L.LEVELS.findIndex(l => l.time);
  const s = L.newState(lv, seeded(9));
  s.timeLeft = s.cfg.time * 0.8; s.mistakes = 0;
  assert.equal(L.starsFor(s), 3);
  s.mistakes = 1;
  assert.equal(L.starsFor(s), 2);
  s.timeLeft = s.cfg.time * 0.05;
  assert.equal(L.starsFor(s), 1);
});

test('progress: the next level opens after the one before is finished, and the best stars are kept', () => {
  const store = { d: {}, getItem(k) { return this.d[k] || null; }, setItem(k, v) { this.d[k] = v; } };
  let p = L.loadProgress(store);
  assert.ok(L.unlocked(p, 0));
  assert.ok(!L.unlocked(p, 1));
  p = L.saveResult(p, 0, 2, store);
  assert.ok(L.unlocked(L.loadProgress(store), 1));
  L.saveResult(p, 0, 1, store);
  assert.equal(L.loadProgress(store).stars[0], 2);
});
