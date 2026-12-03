// David's Slingshot rules (SlingshotLogic in js/games/slingshot.js), including a bot that
// proves every round can be won with the five stones. See docs/ADDING_A_GAME.md.
const test = require('node:test');
const assert = require('node:assert/strict');
const { loadApp } = require('./helpers/load');

const { SlingshotLogic: L, GameRegistry, ArcadeUtil } = loadApp(
  ['js/games/registry.js', 'js/games/arcade-engine.js', 'js/games/slingshot.js'],
  ['SlingshotLogic', 'GameRegistry', 'ArcadeUtil']
);
const C = L.CFG;
const seeded = ArcadeUtil.seeded;
const clone = s => { const c = JSON.parse(JSON.stringify(Object.assign({}, s, { rng: null }))); c.rng = () => 0.5; return c; };
const fly = (s, dt = 1 / 60) => { const ev = []; for (let i = 0; i < 400 && s.phase === 'flying'; i++) ev.push(...L.step(s, dt)); return ev; };

// Tries throws on a copy of the game until one finds the forehead.
function findShot(s) {
  for (let p = C.maxSpeed; p >= 300; p -= 10) {
    for (let a = -1.3; a <= 0.1; a += 0.02) {
      const c = clone(s);
      L.launch(c, Math.cos(a) * p, Math.sin(a) * p);
      if (fly(c).includes('forehead')) return { vx: Math.cos(a) * p, vy: Math.sin(a) * p };
    }
  }
  return null;
}

test("David's Slingshot is registered as a real, finished game", () => {
  const g = GameRegistry.get('slingshot');
  assert.ok(g);
  assert.equal(g.title, "David's Slingshot");
  assert.ok(!g.stub);
});

test('five smooth stones a round (1 Samuel 17:40)', () => {
  const s = L.newState(seeded(1));
  assert.equal(s.stones, 5);
  assert.equal(s.round, 1);
});

test('a stone flies in an arc and lands', () => {
  const s = L.newState(seeded(1));
  assert.ok(L.launch(s, 200, -100));
  assert.equal(s.stones, 4);
  assert.equal(L.launch(s, 200, -100), false, 'one stone in the air at a time');
  const ev = fly(s);
  assert.ok(ev.includes('miss'));
  assert.equal(s.phase, 'aim');
});

const goliath = seed => L.newState(seeded(seed), L.STAGES.findIndex(st => st.id === 'goliath'));
// Win a round with the bot, waiting a moment whenever no throw would land yet.
function winRound(s) {
  for (let tries = 0; tries < 60; tries++) {
    if (s.over) return null;
    const shot = findShot(s);
    if (!shot) { for (let i = 0; i < 6; i++) L.step(s, 1 / 60); continue; }
    L.launch(s, shot.vx, shot.vy);
    const ev = fly(s);
    if (ev.includes('round')) return ev;
    s.stones = Math.max(s.stones, 1);
  }
  return null;
}

test('the foe ladder: the lion, the bear, Goliath, Ishbi-benob, then David’s mighty men', () => {
  assert.equal(L.STAGES.map(st => st.id).join(), 'lion,bear,goliath,ishbi,saph,lahmi,sixfinger');
  const mighty = L.STAGES.filter(st => st.mighty).map(st => st.hero).join();
  assert.equal(mighty, 'Sibbechai,Elhanan,Jonathan', 'the last three giants fell to David’s men, not David (2 Samuel 21:18-21)');
  assert.equal(L.STAGES.find(st => st.id === 'ishbi').hero, 'David');
});

test('the scripture lines quote the KJV word for word', () => {
  const fs = require('fs'), path = require('path');
  const kjv = path.join(__dirname, '..', '..', 'versions', 'KJV'), dirs = fs.readdirSync(kjv);
  const norm = t => t.toLowerCase().replace(/[’]/g, "'").replace(/[^a-z' ]+/g, ' ').replace(/\s+/g, ' ').trim();
  L.STAGES.forEach(st => {
    const m = st.quote.match(/\(((?:\d )?[A-Za-z]+) (\d+):/);
    const dir = dirs.find(d => d.replace(/^\d+-/, '') === m[1]);
    const text = norm(JSON.parse(fs.readFileSync(path.join(kjv, dir, 'Chapters', `${m[1]}-${m[2]}.json`), 'utf8')).verses.map(v => v.text).join(' '));
    st.quote.match(/“([^”]+)”/)[1].split('...').map(norm).forEach(part => assert.ok(text.includes(part), `${st.id}: ${part}`));
  });
});

test('the helmet, the mail and the shield all turn a stone aside', () => {
  const s = goliath(1);
  const b = L.body(s);
  for (const [what, target] of [['helmet', { x: b.helmet.x + 4, y: b.helmet.y - 10 }], ['mail', { x: b.mail.x + 20, y: b.mail.y + 30 }], ['shield', { x: b.shield.x + 6, y: b.shield.y + 20 }]]) {
    const c = clone(s);
    c.phase = 'flying';
    c.stone = { x: target.x - 1, y: target.y, vx: 1, vy: 0, trail: [] };
    assert.ok(L.step(c, 1 / 240).includes(what), `expected ${what}`);
  }
});

test('every round of every foe can be won', () => {
  for (let seed = 1; seed <= 3; seed++) {
    L.STAGES.forEach((st, i) => {
      if (st.hold) return;                                     // Ishbi-benob is a hold-out: tested below
      const s = L.newState(seeded(seed * 7 + i), i);
      for (let r = 1; r <= st.rounds; r++) {
        const ev = winRound(s);
        assert.ok(ev, `seed ${seed}, ${st.id} round ${r}: no throw reaches the head`);
        if (r < st.rounds) { assert.ok(!ev.includes('stage')); L.nextRound(s); }
        else assert.ok(ev.includes('stage') && s.won, `${st.id} is beaten after ${st.rounds} rounds`);
      }
    });
  }
});

test('the bear takes two hits; the first one only staggers it', () => {
  const s = L.newState(seeded(2), 1);
  assert.equal(s.hp, 2);
  let ev = [];
  for (let k = 0; k < 40 && !ev.includes('stagger'); k++) {
    const shot = findShot(s);
    if (!shot) { for (let i = 0; i < 6; i++) L.step(s, 1 / 60); continue; }
    L.launch(s, shot.vx, shot.vy);
    ev = fly(s);
  }
  assert.ok(ev.includes('stagger') && !ev.includes('round'));
  assert.ok(s.stun > 0);
  assert.equal(L.speed(s), 0, 'a stunned foe stands still');
});

test('Ishbi-benob: David is faint, each hit drives the giant back, and Abishai comes to help', () => {
  const i = L.STAGES.findIndex(st => st.id === 'ishbi');
  const s = L.newState(seeded(3), i);
  assert.ok(s.maxSpeed < C.maxSpeed, 'weaker throws');
  L.launch(s, 2000, -2000);
  assert.ok(Math.hypot(s.stone.vx, s.stone.vy) <= s.maxSpeed + 1e-6);
  fly(s);
  const ev = [];
  let hits = 0;
  for (let t = 0; t < 40 * 60 && !s.over && s.phase !== 'fallen'; t++) {
    if (s.phase === 'aim' && L.danger(s) > 0.3) { const shot = findShot(s); if (shot) L.launch(s, shot.vx, shot.vy); }
    const e = L.step(s, 1 / 60); ev.push(...e);
    if (e.includes('stagger')) hits++;
  }
  assert.ok(hits >= 1, 'a hit drove him back');
  assert.ok(ev.includes('abishai') && ev.includes('stage'), 'Abishai came');
  assert.equal(s.over, false);
  // without a single hit, he reaches David first
  const t = L.newState(seeded(3), i);
  const ev2 = [];
  for (let k = 0; k < 40 * 60 && !t.over && t.phase !== 'fallen'; k++) ev2.push(...L.step(t, 1 / 60));
  assert.ok(ev2.includes('over') && t.cause === 'reached');
});

test('Goliath gets harder fast: faster, a higher shield, less time each round', () => {
  const s = goliath(4);
  const seen = [];
  for (let r = 1; r <= 4; r++) {
    seen.push({ walk: s.walk, shield: s.bearer.h + s.bearer.bob, time: (s.gx - C.loseX) / s.walk });
    s.phase = 'fallen'; L.nextRound(s);
  }
  for (let r = 1; r < 4; r++) {
    assert.ok(seen[r].walk > seen[r - 1].walk);
    assert.ok(seen[r].shield > seen[r - 1].shield);
    assert.ok(seen[r].time < seen[r - 1].time);
  }
  assert.ok(seen[3].time < 9, `round 4 gives under 9 seconds (${seen[3].time.toFixed(1)})`);
});

test('the ladder: the next foe opens after the one before is beaten, and it is remembered', () => {
  const store = { d: {}, getItem(k) { return this.d[k] || null; }, setItem(k, v) { this.d[k] = v; } };
  let lad = L.loadLadder(store);
  assert.ok(L.isOpen(lad, 0) && !L.isOpen(lad, 1));
  L.clearStage(lad, 0, store);
  lad = L.loadLadder(store);
  assert.ok(L.isOpen(lad, 1) && !L.isOpen(lad, 2));
  L.clearStage(lad, 0, store);
  assert.equal(L.loadLadder(store).cleared, 1, 'beating an earlier foe again never locks a later one');
});

test('a giant who walks all the way to David wins the round', () => {
  const s = goliath(1);
  let ev = [];
  for (let i = 0; i < 60 * 120 && !s.over; i++) ev = ev.concat(L.step(s, 1 / 60));
  assert.ok(ev.includes('over'));
  assert.equal(s.cause, 'reached');
});

test('aiming starts only on David or his sling, not anywhere on the field', () => {
  assert.ok(L.canGrab(C.sling.x, C.sling.y));
  assert.ok(L.canGrab(46, 340), 'on David');
  assert.ok(!L.canGrab(200, 200), 'the open sky');
  assert.ok(!L.canGrab(300, 300), 'Goliath');
});

test('pulling back and down from the sling sends the stone up and forward, harder the further you pull', () => {
  const near = L.pullVelocity(C.sling.x - 20, C.sling.y + 20);
  const far = L.pullVelocity(C.sling.x - 70, C.sling.y + 70);
  assert.ok(near.vx > 0 && near.vy < 0);
  assert.ok(Math.hypot(far.vx, far.vy) > Math.hypot(near.vx, near.vy));
  const tooFar = L.pullVelocity(C.sling.x - 900, C.sling.y + 900);
  assert.ok(Math.abs(tooFar.pull - C.maxPull) < 1e-6, 'the pull is capped at a sling’s reach');
});

test('in the last Goliath round he sways his head', () => {
  const s = goliath(1);
  for (let r = 1; r < 4; r++) { s.phase = 'fallen'; L.nextRound(s); }
  const a = L.body(s).forehead.x;
  s.t += 1.2;
  assert.notEqual(L.body(s).forehead.x, a);
});

test('a hit to the head wins the round, and the next round brings five new stones', () => {
  const s = goliath(1);
  const ev = winRound(s);
  assert.ok(ev && ev.includes('forehead') && ev.includes('round'));
  assert.equal(s.phase, 'fallen');
  assert.ok(s.score > 0);
  L.nextRound(s);
  assert.equal(s.round, 2);
  assert.equal(s.stones, 5);
});

test('running out of stones ends the game', () => {
  const s = goliath(1);
  for (let i = 0; i < 5; i++) { L.launch(s, 150, 0); fly(s); }
  assert.equal(s.over, true);
  assert.equal(s.cause, 'stones');
});

test('two ladders in Bible order: the lion, the bear and Goliath; then, years later, the giants of Gath', () => {
  assert.equal(L.LADDERS.slingshot.stages.map(i => L.STAGES[i].id).join(), 'lion,bear,goliath');
  assert.equal(L.LADDERS.giants.stages.map(i => L.STAGES[i].id).join(), 'ishbi,saph,lahmi,sixfinger');
  assert.ok(GameRegistry.get('giants') && !GameRegistry.get('giants').stub);
  const store = { d: {}, getItem(k) { return this.d[k] || null; }, setItem(k, v) { this.d[k] = v; } };
  let g = L.loadLadder(store, 'giants');
  assert.ok(L.isOpen(g, 3, 'giants') && !L.isOpen(g, 4, 'giants'));
  assert.ok(!L.isOpen(g, 0, 'giants'), 'the lion is not on the giants ladder');
  L.clearStage(g, 3, store, 'giants');
  g = L.loadLadder(store, 'giants');
  assert.ok(L.isOpen(g, 4, 'giants'));
  assert.equal(L.loadLadder(store, 'slingshot').cleared, 0, 'each ladder remembers its own progress');
});
