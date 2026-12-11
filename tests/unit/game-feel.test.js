// How the arcade games feel, across all of them: swipes, gentle starts, quiet help after losses,
// hitboxes, trying again where you lost, and the scripture on the cards between levels.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const { loadApp } = require('./helpers/load');

const ROOT = path.join(__dirname, '..', '..');
const games = ['runner', 'frogger', 'pacman', 'galaga', 'flappy', 'slingshot', 'saulscamp', 'towerdefense', 'swine', 'jonah', 'noah', 'nehemiah'];
const A = loadApp(['js/games/registry.js', 'js/games/arcade-engine.js', ...games.map(g => `js/games/${g}.js`)],
  ['SwipeTracker', 'ArcadeUtil', 'ExodusEscapeLogic', 'JordanCrossingLogic', 'ArmorOfGodLogic', 'FlappyDoveLogic', 'SlingshotLogic', 'SaulsCampLogic', 'JerichoMarchLogic', 'SwineLogic', 'JonahLogic', 'NoahLogic', 'NehemiahLogic', 'GameRegistry']);
const { SwipeTracker: T, ArcadeUtil } = A;
const rnd = ArcadeUtil.seeded;

// Feed a path of [x, y, t] points through the tracker and collect what it fires.
function draw(points) {
  const s = T.start(...points[0]), out = [];
  points.slice(1).forEach(p => { const d = T.move(s, ...p); if (d) out.push(d); });
  const last = points[points.length - 1], end = T.end(s, last[0], last[1]);
  if (end) out.push(end);
  return out.join();
}
const line = (x0, y0, x1, y1, t0, n = 6, ms = 16) => Array.from({ length: n }, (_, i) => [x0 + (x1 - x0) * (i + 1) / n, y0 + (y1 - y0) * (i + 1) / n, t0 + (i + 1) * ms]);

test('a swipe fires as soon as the finger has gone far enough, before it lifts', () => {
  const s = T.start(100, 100, 0);
  assert.equal(T.move(s, 110, 100, 16), null);
  assert.equal(T.move(s, 100 + T.THRESHOLD, 101, 32), 'right');
});

test('a long swipe is one swipe, even when it drifts', () => {
  assert.equal(draw([[0, 0, 0], ...line(0, 0, 260, 50, 0, 14)]), 'right');
});

test('swipes chain without lifting: round a corner, and back again', () => {
  const p = [[100, 100, 0], ...line(100, 100, 170, 102, 0), ...line(170, 102, 172, 30, 100), ...line(172, 30, 100, 28, 200), ...line(100, 28, 160, 28, 300)];
  assert.equal(draw(p), 'right,up,left,right');
});

test('the same way twice needs a short rest, and a tap or a tiny wobble is still a tap', () => {
  assert.equal(draw([[0, 0, 0], ...line(0, 0, 60, 0, 0), ...line(60, 0, 120, 0, 400)]), 'right,right');
  assert.equal(draw([[0, 0, 0], [30, 0, 16], [60, 0, 400], [90, 0, 800]]), 'right', 'a busy phone dropping events is not a rest');
  assert.equal(draw([[50, 50, 0], [53, 52, 20]]), 'tap');
  assert.equal(draw([[50, 50, 0], [50, 38, 20]]), 'up', 'a quick flick that sent only one move');
});

test('quiet help: nothing for the first two tries, then a little more each time, and gone after a win', () => {
  const e = [];
  for (let i = 0; i < 8; i++) { e.push(ArcadeUtil.ease('x', 1)); ArcadeUtil.lostLevel('x', 1); }
  assert.equal(e[0], 0); assert.equal(e[1], 0);
  assert.ok(e[2] > 0 && e[3] > e[2]);
  assert.ok(ArcadeUtil.ease('x', 1) <= 0.3);
  assert.equal(ArcadeUtil.ease('x', 2), 0, 'each level on its own');
  ArcadeUtil.wonLevel('x', 1);
  assert.equal(ArcadeUtil.ease('x', 1), 0);
});

test('the games start gently and get to full difficulty later', () => {
  const F = A.FlappyDoveLogic;
  assert.ok(F.gapFor(0) >= F.CFG.gap + 40 && F.gapFor(99) === F.CFG.gap);
  const f = F.newState(rnd(1)), slow = F.speedFor(f); f.score = 99;
  assert.ok(slow < F.speedFor(f) * 0.8);
  // Exodus Escape: nothing to crash into on the first stretch
  const R = A.ExodusEscapeLogic;
  for (let seed = 1; seed < 20; seed++) {
    const s = R.newState(rnd(seed)); s.started = true;
    for (let t = 0; t < 8; t += 1 / 30) { R.step(s, 1 / 30); s.chase = 0; s.obstacles.forEach(o => { if (s.dist + o.z < R.CFG.easyFor - 5) assert.notEqual(o.kind, 'block'); o.hit = true; }); }
  }
  // Armor of God: a smaller first wave, and slower darts
  const G = A.ArmorOfGodLogic;
  assert.equal(G.newState(rnd(1)).foes.length, 12);
  assert.equal(G.newState(rnd(1), { wave: 4 }).foes.length, 24);
  // Jericho March: slower, kinder first days
  const J = A.JerichoMarchLogic.CFG;
  for (let d = 1; d < 7; d++) { assert.ok(J.beats[d] <= J.beats[d - 1]); assert.ok(J.goods[d] <= J.goods[d - 1]); }
  assert.ok(J.beats[0] > J.beats[6] * 1.25);
  // Jordan Crossing: the roads quicken every four stones
  const C = A.JordanCrossingLogic, speeds = [0, 4, 8].map(n => { const s = C.newState(rnd(2)); s.stones = n; C.startCarry(s); return s.lanes[2].speed; });
  assert.ok(speeds[0] < speeds[1] && speeds[1] < speeds[2]);
});

test('trying again starts on the level you lost, not the beginning', () => {
  const R = A.ExodusEscapeLogic, s = R.newState(rnd(1), { from: 'sea' });
  assert.equal(R.zoneAt(s.dist), 'sea');
  assert.ok(s.speed > R.CFG.startSpeed);
  const g = A.ArmorOfGodLogic.newState(rnd(1), { wave: 5, armor: 4 });
  assert.equal([g.wave, g.armor, g.shield > 0, g.lives].join(), '5,4,true,4');
  const d = A.SlingshotLogic.newState(rnd(1), 2, { round: 3, score: 700 });
  assert.equal([d.round, d.score, d.stones].join(), '3,700,5');
  // Nehemiah: the wave again, with the posts, and a wall worth defending
  const N = A.NehemiahLogic, n = N.newState(rnd(1));
  const spot = []; for (let r = 0; r < N.CFG.ROWS; r++) for (let c = 0; c < N.CFG.COLS; c++) if (N.buildable(c, r)) spot.push([c, r]);
  N.build(n, 'builder', ...spot[0]);
  N.start(n); n.phase = 'break'; n.wall = 1; N.nextNow(n); n.posts = [];
  const again = N.retry(n, rnd(1), 0.16);
  assert.equal([again.wave, again.phase, again.posts.length, again.over].join(), '1,break,1,false');
  assert.ok(again.wall >= N.newState(rnd(1)).wall / 2);
});

// ---- hitboxes: the sheep, and everything else that bumps you (the browser test in
// tests/e2e/fullscreen.spec.js measures the actual drawings) ----
test('Jordan Crossing: sheep, people and carts bump you where they are drawn, and not beside it', () => {
  const L = A.JordanCrossingLogic, cell = L.CFG.cell;
  for (const [row, def] of L.LANES.entries()) {
    if (!def) continue;
    for (const dir of [1, -1]) {
      const shape = L.shape(def.kind, def.len, dir), it = { x: 4, len: def.len, look: 0 };
      const at = px => {                                          // carrier's middle at this many pixels from the thing's left
        const s = L.newState(rnd(1)); L.startCarry(s); s.started = true;
        s.lanes.forEach(l => { if (l) l.items = []; });
        Object.assign(s.lanes[row], { dir, speed: 0, items: [Object.assign({}, it)] });
        s.py = row; s.px = 4 + px / cell - 0.5;
        return L.step(s, 1 / 120).includes('bump');
      };
      const robe = 9;                                             // half the carrier's drawn robe
      assert.equal(at((shape.l + shape.r) / 2), true, `${def.kind}: standing in the middle of it`);
      assert.equal(at(shape.l - robe), false, `${def.kind}: just touching its left edge`);
      assert.equal(at(shape.r + robe), false, `${def.kind}: just touching its right edge`);
      assert.equal(at(shape.l - robe + 8), true, `${def.kind}: well into its left side`);
      assert.equal(at(shape.r + robe - 8), true, `${def.kind}: well into its right side`);
    }
  }
});

test('Jordan Crossing: halfway through a step you are still where you were', () => {
  const L = A.JordanCrossingLogic, s = L.newState(rnd(1));
  L.startCarry(s);
  s.lanes.forEach(l => { if (l) { l.items = []; l.speed = 0; } });
  s.lanes[8].items = [{ x: 4, len: 2, look: 0 }];
  L.hop(s, 'up'); s.hop = null;                                   // row 9, below the road
  L.hop(s, 'up');
  assert.ok(!L.step(s, 0.02).includes('bump'));
  assert.ok(L.step(s, 0.06).includes('bump'));
});

test('Jonah and Noah: the great fish, the ark and the debris touch as ovals and hulls, not circles', () => {
  const J = A.JonahLogic, fx = J.CFG.fishX, rock = (x, y) => ({ x, y, r: 20 });
  assert.equal(J.touches(rock(fx + 70, 240), 240), true, 'a rock at its nose');
  assert.equal(J.touches(rock(fx + 80, 240), 240), false);
  assert.equal(J.touches(rock(fx, 290), 240), false, 'a rock passing just under it');
  assert.equal(J.touches(rock(fx, 284), 240), true);
  const N = A.NoahLogic, log = (x, y) => ({ x, y, r: 20, kind: 0 }), ark = { y: 290 };
  assert.equal(N.touches(ark, log(N.CFG.arkX, 290)), true);
  assert.equal(N.touches(ark, log(N.CFG.arkX, 290 + N.HULL.b + 8)), false, 'a log floating clear below the hull');
  assert.equal(N.touches(ark, log(N.CFG.arkX, 290 + N.HULL.t - 8)), false, 'and behind it');
});

test('every scripture on a card between levels is the KJV, word for word', () => {
  const kjv = path.join(ROOT, 'versions', 'KJV'), dirs = fs.readdirSync(kjv);
  const norm = t => t.toLowerCase().replace(/[’]/g, "'").replace(/[^a-z' ]+/g, ' ').replace(/\s+/g, ' ').trim();
  let n = 0;
  const perGame = {};
  fs.readdirSync(path.join(ROOT, 'js', 'games')).forEach(file => {
    const src = fs.readFileSync(path.join(ROOT, 'js', 'games', file), 'utf8');
    const re = /\{ text: '([^']+)', ref: '((?:\d )?[A-Za-z]+) (\d+):(\d+)' \}/g;
    let m;
    while ((m = re.exec(src))) {
      const dir = dirs.find(d => d.replace(/^\d+-/, '') === m[2]);
      const verse = JSON.parse(fs.readFileSync(path.join(kjv, dir, 'Chapters', `${m[2]}-${m[3]}.json`), 'utf8')).verses.find(v => v.verse === +m[4]).text;
      assert.ok(norm(verse).includes(norm(m[1])), `${file}: ${m[2]} ${m[3]}:${m[4]} “${m[1]}”`);
      n++; perGame[file] = (perGame[file] || 0) + 1;
    }
  });
  assert.ok(n >= 40, `${n} verses checked`);
  ['runner.js', 'frogger.js', 'pacman.js', 'galaga.js', 'slingshot.js', 'towerdefense.js', 'jonah.js', 'gideon.js', 'calf.js'].forEach(f => assert.ok(perGame[f], `${f} has scripture between its levels`));
});
