// The Golden Calf (CalfLogic in js/games/calf.js): Exodus 32-34.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const { loadApp } = require('./helpers/load');

const { CalfLogic: L, GameRegistry, ArcadeUtil, CommandmentsLogic } = loadApp(
  ['js/games/registry.js', 'js/games/arcade-engine.js', 'js/games.js', 'js/games/commandments.js', 'js/games/calf.js'],
  ['CalfLogic', 'GameRegistry', 'ArcadeUtil', 'CommandmentsLogic'],
  { document: undefined }
);
const C = L.CFG;
const seeded = ArcadeUtil.seeded;
const run = (s, sec) => { const ev = []; for (let t = 0; t < sec && !s.over; t += 1 / 30) ev.push(...L.step(s, 1 / 30)); return ev; };
const toGrind = s => { L.cast(s); run(s, 2); };
const grindAll = s => { for (let a = 0; s.act === 'calf' && a < 2000; a++) L.grindAt(s, C.calf.x + Math.cos(a * 0.4) * 90, C.calf.y + Math.sin(a * 0.4) * 90); };
const hewAll = s => { while (s.act === 'hew') { const p = s.path[Math.min(s.path.length - 1, s.chisel + 2)]; L.carve(s, p.x + 3, p.y - 3); } };

test('The Golden Calf is registered', () => { const g = GameRegistry.get('calf'); assert.ok(g && !g.stub); });

test('the scripture lines quote the KJV word for word', () => {
  const dir = path.join(__dirname, '..', '..', 'versions', 'KJV', '02-Exodus', 'Chapters');
  const norm = t => t.toLowerCase().replace(/[’]/g, "'").replace(/[^a-z' ]+/g, ' ').replace(/\s+/g, ' ').trim();
  const src = fs.readFileSync(path.join(__dirname, '..', '..', 'js', 'games', 'calf.js'), 'utf8').replace(/',\s*'/g, ' ');
  const re = /“([^”]+)”\s*\((?:Exodus )?(\d+):/g;
  let m, n = 0;
  while ((m = re.exec(src))) {
    n++;
    const text = norm(JSON.parse(fs.readFileSync(path.join(dir, `Exodus-${m[2]}.json`), 'utf8')).verses.map(v => v.text).join(' '));
    m[1].split('...').map(norm).filter(Boolean).forEach(part => assert.ok(text.includes(part), part));
  }
  assert.ok(n >= 6, `${n} quotes checked`);
});

test('act 1: the tables are cast down, then the calf is ground to powder by going round it', () => {
  const s = L.newState(seeded(1));
  assert.equal(L.grindAt(s, 300, 290), 0, 'nothing to grind before the tables are cast down');
  assert.ok(L.cast(s));
  assert.equal(L.cast(s), false);
  assert.ok(run(s, 2).includes('grind'));
  // wiggling back and forth over a tiny arc barely helps; real turns do
  for (let i = 0; i < 40; i++) L.grindAt(s, C.calf.x + 90, C.calf.y + (i % 2 ? 5 : -5));
  assert.ok(s.ground < 0.1);
  grindAll(s);
  assert.equal(s.act, 'hew');
  assert.ok(s.score > 0);
});

test('act 1 by keys: ← and → in turn grind it; pressing one key over and over does not', () => {
  const s = L.newState(seeded(2));
  toGrind(s);
  for (let i = 0; i < 50; i++) L.grindKey(s, 'ArrowLeft');
  assert.ok(s.ground < 0.05);
  for (let i = 0; i < 200 && s.act === 'calf'; i++) L.grindKey(s, i % 2 ? 'ArrowLeft' : 'ArrowRight');
  assert.equal(s.act, 'hew');
});

test('act 2: the outline is a closed table of stone; tracing it hews two tables', () => {
  const s = L.newState(seeded(3));
  const P = s.path, first = P[0], last = P[P.length - 1];
  assert.ok(Math.hypot(first.x - last.x, first.y - last.y) < 30, 'it comes back round');
  toGrind(s); grindAll(s);
  hewAll(s);
  assert.equal(s.tablet, 2);
  assert.equal(s.act, 'write');
  assert.equal(s.slips, 0);
});

test('act 2: wandering off the line slips the chisel; the keyboard steps along it', () => {
  const s = L.newState(seeded(4));
  toGrind(s); grindAll(s);
  assert.equal(L.carve(s, 5, 5), 'slip');
  assert.equal(s.slips, 1);
  assert.equal(s.chisel, 0);
  let r;
  for (let i = 0; i < 400 && s.act === 'hew'; i++) r = L.carveStep(s);
  assert.equal(r, 'hewn');
});

test('act 3: the ten words in order; a word out of turn is a mistake', () => {
  const s = L.newState(seeded(5));
  toGrind(s); grindAll(s); hewAll(s);
  assert.equal(s.order.length, 10);
  assert.notEqual(s.order.join(), '1,2,3,4,5,6,7,8,9,10', 'shuffled');
  assert.equal(L.write(s, 2), 'wrong');
  assert.equal(s.mistakes, 1);
  for (let n = 1; n <= 9; n++) assert.equal(L.write(s, n), 'ok');
  assert.equal(L.write(s, 10), 'written');
  assert.equal(s.act, 'shine');
  assert.ok(run(s, C.shineTime + 0.5).includes('won'));
  assert.equal(s.won, true);
});

test('the ten words follow the order of Exodus 20, as the Ten Commandments game has them', () => {
  assert.equal(L.WORDS.length, 10);
  assert.equal(CommandmentsLogic.LIST.length, 10);
  assert.ok(/other gods/i.test(L.WORDS[0]) && /covet/i.test(L.WORDS[9]) && /sabbath/i.test(L.WORDS[3]));
});
