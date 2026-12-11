// Journeys (JourneyLogic in js/journeys.js): story campaigns that chain games in Bible order.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const { loadApp } = require('./helpers/load');

const ROOT = path.join(__dirname, '..', '..');
const gameFiles = fs.readdirSync(path.join(ROOT, 'js', 'games')).filter(f => f.endsWith('.js') && !f.startsWith('_') && f !== 'registry.js' && f !== 'arcade-engine.js').map(f => 'js/games/' + f);
const { JourneyLogic: L, GameRegistry, mergeStates } = loadApp(
  ['js/games/registry.js', 'js/games/arcade-engine.js', 'js/games.js', ...gameFiles, 'js/journeys.js', 'js/cloud.js'],
  ['JourneyLogic', 'GameRegistry', 'mergeStates']
);

test('three journeys: Moses, David and Joshua', () => {
  assert.equal(L.JOURNEYS.map(j => j.id).join(), 'moses,david,joshua');
  assert.equal(L.get('moses').chapters.map(c => c.game).join(), 'runner,pacman,commandments,calf');
  assert.equal(L.get('david').chapters.map(c => c.game).join(), 'slingshot,saulscamp,giants', 'the giants of 2 Samuel 21 come after Saul’s Camp');
  assert.equal(L.get('joshua').chapters.map(c => c.game).join(), 'frogger,towerdefense');
});

test('every chapter is a real game, also playable on its own from the games list', () => {
  const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
  L.JOURNEYS.forEach(j => j.chapters.forEach(c => {
    const g = GameRegistry.get(c.game);
    assert.ok(g && !g.stub, `${c.game} is registered`);
    assert.ok(html.includes(`data-game="${c.game}"`), `${c.game} has its own card`);
  }));
});

test('every chapter after the first has a bridging verse, and every journey an opening and a finale', () => {
  L.JOURNEYS.forEach(j => {
    assert.ok(j.intro && j.finale, j.id);
    j.chapters.forEach((c, i) => assert.equal(!!c.bridge, i > 0, `${j.id} chapter ${i + 1}`));
  });
});

test('the scripture lines are quoted word for word from the KJV', () => {
  const kjv = path.join(ROOT, 'versions', 'KJV'), dirs = fs.readdirSync(kjv);
  const norm = t => t.toLowerCase().replace(/[’]/g, "'").replace(/[^a-z' ]+/g, ' ').replace(/\s+/g, ' ').trim();
  const verses = L.verses();
  assert.equal(verses.length, 3 * 2 + 3 + 2 + 1);
  verses.forEach(v => {
    const m = v.ref.match(/^(.+) (\d+):(\d+)$/);
    const dir = dirs.find(d => d.replace(/^\d+-/, '') === m[1]);
    const text = JSON.parse(fs.readFileSync(path.join(kjv, dir, 'Chapters', `${m[1]}-${m[2]}.json`), 'utf8')).verses.find(x => x.verse === +m[3]).text;
    assert.ok(norm(text).includes(norm(v.text)), `${v.ref}: ${v.text}`);
  });
});

test('progress: winning the next chapter moves the journey on; replaying an earlier one does not', () => {
  const state = {};
  assert.deepEqual(JSON.parse(JSON.stringify(L.progress(state, 'moses'))), { done: 0, total: 4, complete: false, next: 0 });
  assert.equal(L.complete(state, 'moses', 1, 10), false, 'chapters go in order');
  assert.ok(L.complete(state, 'moses', 0, 10));
  assert.ok(L.complete(state, 'moses', 1, 20));
  assert.equal(L.progress(state, 'moses').done, 2);
  assert.equal(L.complete(state, 'moses', 0, 30), false, 'a replay changes nothing');
  assert.equal(L.progress(state, 'moses').next, 2);
  assert.equal(L.progress(state, 'david').done, 0, 'each journey has its own progress');
});

test('the interlude bridges to the next chapter, and the last one shows the finale', () => {
  const a = L.interlude('moses', 0);
  assert.equal(a.last, false);
  assert.equal(a.next.game, 'pacman');
  assert.equal(a.verse.ref, 'Exodus 16:4');
  const z = L.interlude('moses', 3);
  assert.equal(z.last, true);
  assert.equal(z.verse.ref, 'Exodus 34:6');
});

test('finishing every chapter completes the journey; starting over clears it', () => {
  const state = {};
  for (let i = 0; i < 2; i++) L.complete(state, 'joshua', i, i + 1);
  const p = L.progress(state, 'joshua');
  assert.equal(p.complete, true);
  assert.equal(p.next, null);
  assert.equal(L.complete(state, 'joshua', 2, 5), false);
  L.restart(state, 'joshua', 9);
  assert.equal(L.progress(state, 'joshua').done, 0);
});

test('syncing two devices: per journey the newer edit wins, so a restart is not undone', () => {
  const local = { journeys: { moses: { done: 0, updatedAt: 200 }, joshua: { done: 1, updatedAt: 50 } } };
  const cloud = { journeys: { moses: { done: 3, updatedAt: 100 }, david: { done: 2, updatedAt: 70 } } };
  const out = mergeStates(local, cloud);
  assert.equal(out.journeys.moses.done, 0, 'the newer restart wins');
  assert.equal(out.journeys.joshua.done, 1);
  assert.equal(out.journeys.david.done, 2);
});
