// Catch the Word (CatchWordLogic in js/games/catchword.js), which took over the 'fillblank' id.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const { loadApp } = require('./helpers/load');

const { CatchWordLogic: L, GameRegistry, ArcadeUtil, WORD_GAME_VERSES: ALL } = loadApp(
  ['js/games/registry.js', 'js/games/arcade-engine.js', 'js/games.js', 'js/games/wordgames.js', 'js/games/catchword.js'],
  ['CatchWordLogic', 'GameRegistry', 'ArcadeUtil', 'WORD_GAME_VERSES']
);
const seeded = ArcadeUtil.seeded;
const right = s => s.lanterns.find(l => l.right);

test('it keeps the id that Story stops and saved progress use', () => {
  const g = GameRegistry.get('fillblank');
  assert.equal(g.title, 'Catch the Word');
  assert.ok(g.arcade && !g.stub);
  const catalog = fs.readFileSync(path.join(__dirname, '..', '..', 'js', 'story-catalog.js'), 'utf8');
  assert.ok((catalog.match(/"game","fillblank"/g) || []).length > 200, 'hundreds of Story stops still point at it');
});

test('every verse can be cut into gaps and comes back whole', () => {
  ALL.forEach((v, i) => {
    for (const n of [1, 2, 4]) {
      const c = L.cut(v, n, seeded(i + n));
      assert.equal(c.parts.map(p => (p.gap == null ? p.text : p.word)).join(''), L.whole(v), v.ref);
      assert.ok(c.gaps.length >= 1 && c.gaps.length <= n, v.ref);
      assert.ok(c.gaps.includes(v.answer), `${v.ref}: the key word is always one of the gaps`);
    }
  });
});

test('the next word is always among the lanterns, once, and the others are wrong for that gap', () => {
  for (let seed = 1; seed <= 40; seed++) {
    const s = L.newState(ALL.slice(0, 30), seeded(seed));
    while (!s.over) {
      const want = s.verse.gaps[s.k];
      assert.equal(s.lanterns.filter(l => l.word.toLowerCase() === want.toLowerCase()).length, 1);
      assert.equal(right(s).word, want);
      assert.equal(new Set(s.lanterns.map(l => l.lane)).size, s.lanterns.length, 'one lantern to a lane');
      if (L.grab(s, right(s).id) === 'verse') L.next(s);
    }
    assert.equal(s.won, true);
    assert.equal(s.slips, 0);
  }
});

test('the first verse has one gap and slow lanterns; later ones have more, and quicker', () => {
  const s = L.newState(ALL.slice(0, 40), seeded(3));
  assert.equal(s.verse.gaps.length, 1);
  const first = L.riseTime(s);
  s.i = 4;
  assert.ok(L.riseTime(s) < first);
  for (let i = 1; i < L.CFG.gaps.length; i++) { assert.ok(L.CFG.gaps[i] >= L.CFG.gaps[i - 1]); assert.ok(L.CFG.rise[i] <= L.CFG.rise[i - 1]); }
});

test('a wrong word puts out a lamp; with the last one the same verse is tried again', () => {
  const s = L.newState(ALL.slice(0, 20), seeded(5));
  L.grab(s, right(s).id); L.next(s);
  const ref = s.verse.ref, score = s.score;
  let r;
  for (let n = 0; n < L.CFG.lamps; n++) {
    let bad = s.lanterns.find(l => !l.right);
    if (!bad) { right(s).y = 2; L.step(s, 0.01); bad = s.lanterns.find(l => !l.right); }
    r = L.grab(s, bad.id);
  }
  assert.equal(r, 'out');
  assert.equal(s.over, true);
  L.retry(s, 0);
  assert.equal(s.over, false);
  assert.equal(s.lamps, L.CFG.lamps);
  assert.equal(s.verse.ref, ref, 'not back to the first verse');
  assert.equal(s.score, score);
});

test('a right word that drifts away comes round again and costs no lamp', () => {
  const s = L.newState(ALL.slice(0, 20), seeded(6));
  let drifted = false;
  for (let t = 0; t < 30 && !drifted; t += 0.05) drifted = L.step(s, 0.05).includes('drift');
  assert.ok(drifted);
  assert.equal(s.lamps, L.CFG.lamps);
  assert.ok(right(s));
});

test('with only one verse read so far there is still a round to play', () => {
  const s = L.newState([ALL[0]], seeded(7));
  assert.equal(s.order.length, L.CFG.minRound);
  assert.equal(s.lanterns.length, L.CFG.lanes);
});
