// The Ten Commandments game (CommandmentsLogic in js/games/commandments.js).
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const { loadApp, ROOT } = require('./helpers/load');

const { CommandmentsLogic: L, GameRegistry, ArcadeUtil } = loadApp(
  ['js/games/registry.js', 'js/games/arcade-engine.js', 'js/games/commandments.js'],
  ['CommandmentsLogic', 'GameRegistry', 'ArcadeUtil']
);
const seeded = ArcadeUtil.seeded;
const norm = s => s.toLowerCase().replace(/[’‘]/g, "'").replace(/[^a-z' ]+/g, ' ').replace(/\s+/g, ' ').trim();

test('The Ten Commandments is registered', () => {
  const g = GameRegistry.get('commandments');
  assert.ok(g && !g.stub);
});

test('ten commandments, numbered 1 to 10, each quoting Exodus 20 in the KJV', () => {
  assert.equal(L.LIST.length, 10);
  const ch = JSON.parse(fs.readFileSync(path.join(ROOT, 'versions/KJV/02-Exodus/Chapters/Exodus-20.json'), 'utf8'));
  L.LIST.forEach((c, i) => {
    assert.equal(c.n, i + 1);
    const v = +c.ref.split(':')[1];
    const text = norm(ch.verses.find(x => x.verse === v).text);
    assert.ok(text.includes(norm(c.kjv)), `${c.ref}: "${c.kjv}"`);
  });
});

test('the bank starts shuffled; a commandment only goes in its own place', () => {
  const s = L.newState(seeded(2));
  assert.notEqual(s.bank.join(), '1,2,3,4,5,6,7,8,9,10');
  assert.equal(L.place(s, 3, 4), 'wrong');
  assert.equal(s.mistakes, 1);
  assert.equal(L.place(s, 3, 3), 'ok');
  assert.equal(L.place(s, 3, 3), null, 'already placed');
  assert.ok(!s.bank.includes(3));
});

test('all ten placed leads to the quiz', () => {
  const s = L.newState(seeded(3));
  let res;
  for (let n = 1; n <= 10; n++) res = L.place(s, n, n);
  assert.equal(res, 'done');
  assert.equal(s.phase, 'quiz');
  assert.equal(s.quiz.length, L.QUIZ);
  s.quiz.forEach(q => {
    assert.equal(q.options.length, 4);
    assert.ok(q.options.includes(q.answer));
    assert.equal(new Set(q.options).size, 4);
  });
});

test('quiz: right answers score more when quick; a question left too long times out', () => {
  const s = L.newState(seeded(4));
  for (let n = 1; n <= 10; n++) L.place(s, n, n);
  const base = s.score;
  assert.equal(L.answer(s, s.quiz[0].answer), 'right');
  const quick = s.score - base;
  L.next(s);
  L.step(s, 6);
  const before = s.score;
  L.answer(s, s.quiz[1].answer);
  assert.ok(s.score - before < quick);
  L.next(s);
  const ev = L.step(s, L.QUESTION_TIME + 0.1);
  assert.ok(ev.includes('timeout'));
  assert.equal(s.answered.right, false);
  while (L.next(s)) { if (s.phase !== 'quiz') break; L.answer(s, s.quiz[s.qi].answer); }
  assert.equal(s.over, true);
  assert.equal(s.correct, L.QUIZ - 1);
});

test('every everyday moment points to a real commandment', () => {
  L.MOMENTS.forEach(m => assert.ok(m.n >= 1 && m.n <= 10 && m.text.length > 10));
  for (let n = 1; n <= 10; n++) assert.ok(L.MOMENTS.some(m => m.n === n), `no moment for ${n}`);
});
