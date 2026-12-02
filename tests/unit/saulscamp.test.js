// Saul's Camp (SaulsCampLogic in js/games/saulscamp.js), with a bot that creeps through every level.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const { loadApp } = require('./helpers/load');

const { SaulsCampLogic: L, GameRegistry } = loadApp(
  ['js/games/registry.js', 'js/games/arcade-engine.js', 'js/games/saulscamp.js'],
  ['SaulsCampLogic', 'GameRegistry']
);
const DIRS = [[0, -1], [0, 1], [-1, 0], [1, 0]];
const wait = (s, sec) => { const ev = []; for (let t = 0; t < sec && !s.over; t += 0.05) ev.push(...L.step(s, 0.05)); return ev; };

// The quietest path from where David is to any of the goal tiles (Dijkstra on noise).
function quietPath(s, goals) {
  const key = (x, y) => x + ',' + y, cost = { [key(s.x, s.y)]: 0 }, prev = {}, open = [[0, s.x, s.y]];
  const isGoal = (x, y) => goals.some(g => g.x === x && g.y === y);
  while (open.length) {
    open.sort((a, b) => a[0] - b[0]);
    const [c, x, y] = open.shift();
    if (isGoal(x, y)) { const out = []; let k = key(x, y); while (prev[k]) { out.unshift(prev[k].d); k = prev[k].from; } return out; }
    DIRS.forEach(d => {
      const nx = x + d[0], ny = y + d[1];
      if (L.tileAt(s, nx, ny) === '#' || L.sleeperAt(s, nx, ny)) return;
      const loud = L.NOISE[L.tileAt(s, nx, ny)];
      const nc = c + 0.02 + s.sleepers.reduce((a, z) => a + L.noiseFor(s, z, nx, ny, loud) ** 2, 0);
      if (nc < (cost[key(nx, ny)] ?? Infinity)) { cost[key(nx, ny)] = nc; prev[key(nx, ny)] = { from: key(x, y), d }; open.push([nc, nx, ny]); }
    });
  }
  return null;
}

// Creep: before each step, hold still until the step won't stir anyone.
function creep(s, dirs) {
  for (const [dx, dy] of dirs) {
    for (let i = 0; i < 200; i++) {
      const p = L.preview(s, dx, dy);
      if (!p || p.bump || p.worst < L.STIR - 0.05 || s.sleepers.every(z => z.meter < 0.02)) break;
      wait(s, 0.1);
    }
    wait(s, L.STILL);
    const r = L.move(s, dx, dy);
    if (s.over) return r;
  }
  return { result: 'moved', events: [] };
}

function playLevel(i) {
  const s = L.newState(i);
  if (s.cfg.id === 'cave') {
    const saul = s.sleepers.find(z => z.kind === 'saul');
    const beside = DIRS.map(d => ({ x: saul.x + d[0], y: saul.y + d[1] })).filter(p => L.tileAt(s, p.x, p.y) !== '#');
    creep(s, quietPath(s, beside));
    wait(s, 1.5);
    assert.equal(L.move(s, Math.sign(saul.x - s.x), Math.sign(saul.y - s.y)).result, 'cut');
    creep(s, quietPath(s, [s.start]));
  } else if (s.cfg.id === 'camp') {
    creep(s, quietPath(s, [s.items.spear]));
    creep(s, quietPath(s, [s.items.jug]));
    creep(s, quietPath(s, [s.start]));
  } else {
    creep(s, quietPath(s, [s.top]));
  }
  return s;
}

test("Saul's Camp is registered", () => { const g = GameRegistry.get('saulscamp'); assert.ok(g && !g.stub); });

test('three levels that follow the story: the cave, the camp, the hill', () => {
  assert.equal(L.LEVELS.map(l => l.id).join(), 'cave,camp,hill');
  L.LEVELS.forEach(l => { assert.equal(l.map.length, L.ROWS); l.map.forEach(r => assert.equal(r.length, L.COLS, l.id)); });
});

test('the scripture lines quote the KJV word for word', () => {
  const kjv = path.join(__dirname, '..', '..', 'versions', 'KJV');
  const chapter = ch => JSON.parse(fs.readFileSync(path.join(kjv, '09-1 Samuel', 'Chapters', `1 Samuel-${ch}.json`), 'utf8')).verses.map(v => v.text).join(' ');
  const norm = t => t.toLowerCase().replace(/[’]/g, "'").replace(/[^a-z' ]+/g, ' ').replace(/\s+/g, ' ').trim();
  const src = fs.readFileSync(path.join(__dirname, '..', '..', 'js', 'games', 'saulscamp.js'), 'utf8');
  const re = /“([^”]+)”\s*\(1 Samuel (\d+):/g;
  let m, n = 0;
  while ((m = re.exec(src))) { n++; m[1].split('...').map(norm).forEach(part => assert.ok(norm(chapter(m[2])).includes(part), part)); }
  assert.ok(n >= 8, `${n} quotes checked`);
});

test('a careful creeper gets through every level without waking anyone', () => {
  L.LEVELS.forEach((lv, i) => {
    const s = playLevel(i);
    assert.equal(s.won, true, `${lv.id}: ${s.cause} ${s.woke ? s.woke.kind : ''}`);
    assert.ok(L.stars(s) >= 2, `${lv.id}: ${L.stars(s)} stars`);
    assert.ok(L.score(s) > 0);
  });
});

test('gravel and twigs are louder than quiet ground, and hurrying is louder still', () => {
  assert.ok(L.NOISE[','] > L.NOISE['.'] && L.NOISE['~'] > L.NOISE[',']);
  const a = L.newState(1), b = L.newState(1);
  L.move(a, 0, -1); wait(a, 1); L.move(a, 0, -1);
  L.move(b, 0, -1); L.move(b, 0, -1);
  const total = s => s.sleepers.reduce((t, z) => t + z.meter, 0);
  assert.ok(total(b) > total(a), 'two quick steps make more noise than two slow ones');
});

test('holding still lets the meters settle; moving keeps them up', () => {
  const s = L.newState(1);
  s.sleepers.forEach(z => { z.meter = 0.5; });
  wait(s, 2);
  const still = s.sleepers[0].meter;
  const t = L.newState(1);
  t.sleepers.forEach(z => { z.meter = 0.5; });
  for (let i = 0; i < 10; i++) { L.step(t, 0.2); t.sinceMove = 0; }
  assert.ok(still < t.sleepers[0].meter);
});

test('rushing straight through the camp wakes somebody', () => {
  const s = L.newState(1);
  const go = (dx, dy, n) => { for (let i = 0; i < n && !s.over; i++) { L.move(s, dx, dy); L.step(s, 0.15); } };
  go(0, -1, 3); go(-1, 0, 1); go(0, -1, 3); go(1, 0, 1);                 // to the spear, then the cruse, without stopping
  assert.equal(s.over, true);
  assert.equal(s.cause, 'woke');
  assert.ok(s.woke);
});

test('bumping into a sleeper is loud; in the cave, moving into Saul cuts his robe instead', () => {
  const s = L.newState(1);
  const g = s.sleepers.find(z => z.kind === 'guard');
  s.x = g.x; s.y = g.y + 1;
  if (L.tileAt(s, s.x, s.y) === '#') { s.y = g.y; s.x = g.x + 1; }
  const before = g.meter;
  const r = L.move(s, Math.sign(g.x - s.x), Math.sign(g.y - s.y));
  assert.equal(r.result, 'bump');
  assert.ok(g.meter - before >= 0.4);
  const c = L.newState(0), saul = c.sleepers.find(z => z.kind === 'saul');
  c.x = saul.x; c.y = saul.y + 1;
  assert.equal(L.move(c, 0, -1).result, 'cut');
  assert.ok(c.got.includes('robe'));
});

test('the way out only counts once you have what you came for', () => {
  const s = L.newState(1);
  L.move(s, 0, -1); wait(s, 1);
  assert.equal(L.move(s, 0, 1).result, 'moved', 'back on the start tile without the spear and cruse');
  assert.equal(s.over, false);
});

test('on the hill, dawn wakes the camp if you are too slow', () => {
  const s = L.newState(2);
  const ev = wait(s, s.cfg.dawn + 1);
  assert.ok(ev.includes('dawn'));
  assert.equal(s.cause, 'dawn');
});
