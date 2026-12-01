// Armor of God's rules (ArmorOfGodLogic in js/games/galaga.js), including a bot that
// proves the whole armor can be earned. See docs/ADDING_A_GAME.md.
const test = require('node:test');
const assert = require('node:assert/strict');
const { loadApp } = require('./helpers/load');

const { ArmorOfGodLogic: L, GameRegistry, ArcadeUtil } = loadApp(
  ['js/games/registry.js', 'js/games/arcade-engine.js', 'js/games/galaga.js'],
  ['ArmorOfGodLogic', 'GameRegistry', 'ArcadeUtil']
);
const C = L.CFG;
const seeded = ArcadeUtil.seeded;
const run = (s, seconds, dt = 1 / 60, each) => { const ev = []; for (let t = 0; t < seconds && !s.over; t += dt) { if (each) each(s); ev.push(...L.step(s, dt)); } return ev; };

// Stands under the nearest shadow, but steps aside from any fiery dart about to land.
function bot(s) {
  const danger = s.darts.filter(d => d.y > C.py - 140 && d.y < C.py + 10 && Math.abs(d.x - s.px) < 30);
  const divers = s.foes.filter(f => f.hp > 0 && f.mode === 'dive' && f.y > C.py - 150 && Math.abs(f.x - s.px) < 40);
  const threats = danger.concat(divers);
  if (threats.length) {
    const avg = threats.reduce((n, d) => n + d.x, 0) / threats.length;
    let go = avg > s.px ? s.px - 60 : s.px + 60;
    if (go < 20) go = s.px + 70; if (go > C.W - 20) go = s.px - 70;
    L.aim(s, go);
    return;
  }
  const live = s.foes.filter(f => f.hp > 0 && f.mode === 'form');
  if (!live.length) return L.aim(s, C.W / 2);
  const t = live.reduce((a, b) => Math.abs(b.x - s.px) < Math.abs(a.x - s.px) ? b : a);
  L.aim(s, t.x);
}

test('Armor of God is registered as a real, finished game', () => {
  const g = GameRegistry.get('galaga');
  assert.ok(g);
  assert.equal(g.title, 'Armor of God');
  assert.ok(!g.stub);
});

test('six pieces of armor, in the order of Ephesians 6', () => {
  assert.deepEqual(L.ARMOR.map(a => a.id).join(','), 'belt,breastplate,shoes,shield,helmet,sword');
});

test('nothing happens until the player moves', () => {
  const s = L.newState(seeded(1));
  assert.deepEqual(run(s, 2).length, 0);
  assert.equal(s.shots.length, 0);
});

test('the sword fires by itself and strikes down a shadow', () => {
  const s = L.newState(seeded(1));
  L.move(s, 0);
  run(s, 2);                                     // let the formation fly in
  const f = s.foes.find(x => x.kind === 'wisp');
  s.foes.forEach(x => { if (x !== f) x.hp = 0; });
  s.foes.forEach(x => { x.hp = x === f ? 1 : 0; });
  f.mode = 'form';
  s.dartT = 99; s.diveT = 99;
  const ev = run(s, 3, 1 / 60, st => { L.aim(st, f.x); });
  assert.ok(ev.includes('kill'));
  assert.ok(s.score >= 50);
});

test('clearing a wave puts on the next piece of armor', () => {
  const s = L.newState(seeded(1));
  L.move(s, 0);
  s.foes.forEach(f => { f.hp = 0; });
  const ev = L.step(s, 1 / 60);
  assert.ok(ev.includes('wave-clear') && ev.includes('armor'));
  assert.equal(s.armor, 1);
  assert.equal(s.lives, C.lives + 1, 'the belt of truth adds a life');
  run(s, 3);
  assert.equal(s.wave, 2);
});

test('a fiery dart costs a life, unless the breastplate or the shield stops it', () => {
  const s = L.newState(seeded(1));
  L.move(s, 0);
  s.dartT = 99; s.diveT = 99;
  s.darts.push({ x: s.px, y: C.py - 4, vx: 0, vy: 100 });
  assert.ok(L.step(s, 1 / 60).includes('hit'));
  assert.equal(s.lives, C.lives - 1);

  s.invuln = 0; s.armor = 2; s.breast = true;
  s.darts.push({ x: s.px, y: C.py - 4, vx: 0, vy: 100 });
  assert.ok(L.step(s, 1 / 60).includes('armor-saved'));
  assert.equal(s.lives, C.lives - 1);

  s.invuln = 0; s.armor = 4; s.shield = 1;
  s.darts.push({ x: s.px, y: C.py - 40, vx: 0, vy: 100 });
  assert.ok(L.step(s, 1 / 60).includes('quench'));
  assert.equal(s.shield, 0);
  assert.equal(s.lives, C.lives - 1);
});

test('losing every life ends the game', () => {
  const s = L.newState(seeded(1));
  L.move(s, 0);
  let ev = [];
  for (let i = 0; i < C.lives; i++) { s.invuln = 0; s.darts.push({ x: s.px, y: C.py, vx: 0, vy: 1 }); ev = ev.concat(L.step(s, 1 / 60)); }
  assert.ok(ev.includes('over'));
  assert.equal(s.over, true);
});

test('a steady player earns the whole armor of God', () => {
  let wins = 0;
  for (let seed = 1; seed <= 5; seed++) {
    const s = L.newState(seeded(seed));
    L.move(s, 0);
    run(s, 400, 1 / 60, bot);
    if (s.armor === L.ARMOR.length) wins++;
  }
  assert.ok(wins >= 4, `only ${wins} of 5 bot runs earned all six pieces`);
});

test('the enemies are named temptations', () => {
  const s = L.newState(seeded(3));
  const all = Object.values(L.NAMES).flat();
  assert.ok(s.foes.every(f => all.includes(f.name)));
  assert.ok(all.includes('Fear') && all.includes('Doubt') && all.includes('Pride') && all.includes('Envy'));
  assert.ok(new Set(s.foes.map(f => f.name)).size >= 3, 'a wave shows several different temptations');
});
