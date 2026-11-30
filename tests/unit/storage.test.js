// js/storage.js: progress, streaks, notes, devotionals, scores, friends.
const test = require('node:test');
const assert = require('node:assert/strict');
const { loadCore, memoryStorage } = require('./helpers/load');

function fresh() {
  const app = loadCore();
  app.Storage.load();
  return app;
}
// Objects built inside the vm sandbox have a different prototype; compare plain copies.
const plain = x => JSON.parse(JSON.stringify(x));
const day = offset => { const d = new Date(); d.setDate(d.getDate() + offset); return d.toDateString(); };

test('first load starts clean: Genesis 1 is a built-in pack like every chapter, and its notes are empty', () => {
  const { Storage } = fresh();
  assert.deepEqual(Object.keys(Storage.state.gameData), []);
  assert.equal(Storage.state.notes['Genesis-1'], undefined);
  assert.equal(Storage.getPack('Genesis-1').sections[0].heading, 'Days 1 through 3: forming');
});

test('the old starter copies are removed on load, but anything the reader changed is kept', () => {
  const { Storage, STORE_KEY, _sandbox } = fresh();
  const { localStorage } = _sandbox;
  const oldPack = { sections: [{ heading: 'Days 1 through 3: forming', matching: { prompt: 'p', pairs: [['a', 'b']] } }],
    quiz: [{ q: "What Hebrew word is used for God's act of creating, and is only ever used with God as the subject?", options: ['Bara', 'Tov'], answer: 0 }] };
  const sample = 'Genesis 1 is the account of the seven days of creation. God speaks the ordered ' +
    'universe into being, culminating in humanity, made in his image and likeness (v.26-27), and declares it all "very good."';
  localStorage.setItem(STORE_KEY, JSON.stringify({ gameData: { 'Genesis-1': oldPack, 'Genesis-5': { sections: [], quiz: [] } },
    notes: { 'Genesis-1': sample, 'Genesis-2': 'mine' } }));
  Storage.load();
  assert.deepEqual(Object.keys(Storage.state.gameData), ['Genesis-5'], 'the old copy goes; a pack the reader imported stays');
  assert.equal(Storage.state.notes['Genesis-1'], undefined);
  assert.equal(Storage.state.notes['Genesis-2'], 'mine');

  localStorage.setItem(STORE_KEY, JSON.stringify({ notes: { 'Genesis-1': sample + ' And my own thoughts.' } }));
  Storage.state.notes = {};
  Storage.load();
  assert.match(Storage.state.notes['Genesis-1'], /my own thoughts/, 'an edited note is the reader’s, so it stays');
});

test('markRead toggles a chapter and reports the new state', () => {
  const { Storage } = fresh();
  assert.equal(Storage.markRead('Genesis', 1), true);
  assert.equal(Storage.state.progress['Genesis-1'], true);
  assert.equal(Storage.markRead('Genesis', 1), false);
  assert.equal(Storage.state.progress['Genesis-1'], undefined);
});

test('the streak counts days the app is opened: once a day, and a missed day starts it again', () => {
  const { Storage, Habits } = fresh();
  assert.equal(Storage.checkIn().isNewDay, true);
  assert.equal(Storage.state.streak, 1);
  assert.equal(Storage.checkIn().isNewDay, false, 'opening it again the same day adds nothing');
  assert.equal(Storage.state.streak, 1);
  const today = Habits.dayKey();
  Storage.state.checkins = { [Habits.addDays(today, -1)]: true, [Habits.addDays(today, -2)]: true };
  Storage.checkIn();
  assert.equal(Storage.state.streak, 3, 'opened yesterday too -> the streak continues');
  Storage.state.checkins = { [Habits.addDays(today, -3)]: true };
  Storage.checkIn();
  assert.equal(Storage.state.streak, 1, 'missed days -> it starts again');
});

test('an older save keeps its reading streak when it moves to check-in days', () => {
  const { Storage, Habits } = fresh();
  Storage.state.checkins = {};
  Storage.state.lastReadDate = day(-1); Storage.state.streak = 4;
  Habits.migrate(Storage.state);
  Storage.checkIn();
  assert.equal(Storage.state.streak, 5);
});

test('reading a chapter and finishing a Story stop count toward today', () => {
  const { Storage, Habits } = fresh();
  Storage.markRead('Genesis', 1);
  Storage.completeBeat('gen1a-read');
  Storage.completeBeat('gen1a-read');                     // the same stop again doesn't count twice
  Storage.addReadingSeconds(90);
  assert.deepEqual({ ...Habits.day(Storage.state, Habits.dayKey()) }, { seconds: 90, chapters: 1, stops: 1, verses: 31 });
});

test('marking a chapter read never completes Story stops by itself', () => {
  const { Storage, StoryEngine } = fresh();
  StoryEngine.allBeatsFlat().filter(b => b.type === 'read' && b.chapters).forEach(b => {
    Storage.markRead(b.chapters[0][0], b.chapters[0][1]);
  });
  assert.equal(Object.keys(Storage.state.storyProgress.completedBeats).length, 0);
});

test('save() persists and a new load() restores it', () => {
  const ls = memoryStorage();
  const a = loadCore({ localStorage: ls }); a.Storage.load();
  a.Storage.markRead('John', 3); a.Storage.setNotes('John', 3, 'for God so loved');
  const b = loadCore({ localStorage: ls }); b.Storage.load();
  assert.equal(b.Storage.state.progress['John-3'], true);
  assert.equal(b.Storage.state.notes['John-3'], 'for God so loved');
});

test('a corrupted save does not crash loading', () => {
  const ls = memoryStorage({ 'bible-companion-v1': '{not json' });
  const { Storage } = loadCore({ localStorage: ls });
  assert.doesNotThrow(() => Storage.load());
  assert.deepEqual(plain(Storage.state.progress), {});
});

test('verse notes: add (sorted), update (stamps updatedAt), delete, list', () => {
  const { Storage } = fresh();
  const n = Storage.addVerseNote('Genesis', 1, [3, 1, 2], 'hello');
  assert.deepEqual(plain(n.verses), [1, 2, 3]);
  assert.ok(n.id && n.createdAt);
  assert.equal(Storage.getVerseNotes('Genesis', 1).length, 1);

  Storage.updateVerseNote('Genesis', 1, n.id, 'changed');
  assert.equal(Storage.getVerseNotes('Genesis', 1)[0].text, 'changed');
  assert.ok(Storage.getVerseNotes('Genesis', 1)[0].updatedAt);

  Storage.addVerseNote('Exodus', 2, [5], 'x');
  const all = Storage.allVerseNotes();
  assert.equal(all.length, 2);
  assert.ok(all.every(x => x.chapterKey));

  Storage.deleteVerseNote('Genesis', 1, n.id);
  assert.equal(Storage.getVerseNotes('Genesis', 1).length, 0);
});

test('devotionals: one entry per stop; editing keeps createdAt; empty text deletes', () => {
  const { Storage } = fresh();
  const meta = { book: 'Genesis', chapter: 1, label: 'L', question: 'Q' };
  const first = Storage.saveDevotional('b1', meta, '  my answer  ');
  assert.equal(first.text, 'my answer');
  const again = Storage.saveDevotional('b1', meta, 'edited');
  assert.equal(again.createdAt, first.createdAt);
  assert.equal(Storage.allDevotionals().length, 1);
  assert.equal(Storage.saveDevotional('b1', meta, '   '), null);
  assert.equal(Storage.getDevotional('b1'), null);
});

test('high scores only ever go up', () => {
  const { Storage } = fresh();
  assert.equal(Storage.saveHighScore('g', 10), true);
  assert.equal(Storage.saveHighScore('g', 5), false);
  assert.equal(Storage.saveHighScore('g', 10), false);
  assert.equal(Storage.saveHighScore('g', 11), true);
  assert.equal(Storage.getHighScore('g'), 11);
  assert.equal(Storage.getHighScore('never-played'), 0);
});

test('friends: trimmed, blank rejected, sorted by name, removable', () => {
  const { Storage } = fresh();
  assert.equal(Storage.addFriend('   ', 'x'), null);
  Storage.addFriend('  Zed ', ' note ');
  Storage.addFriend('Amy', '');
  assert.deepEqual(plain(Storage.allFriends().map(f => f.name)), ['Amy', 'Zed']);
  assert.equal(Storage.allFriends()[1].note, 'note');
  Storage.removeFriend(Storage.allFriends()[0].id);
  assert.deepEqual(plain(Storage.allFriends().map(f => f.name)), ['Zed']);
});

test('story stops complete only through completeBeat', () => {
  const { Storage } = fresh();
  assert.equal(Storage.isBeatComplete('x'), false);
  Storage.completeBeat('x');
  assert.equal(Storage.isBeatComplete('x'), true);
});

test('importGamePack stores valid JSON and rejects invalid JSON', () => {
  const { Storage } = fresh();
  Storage.importGamePack('Exodus', 3, '{"sections":[],"quiz":[]}');
  assert.deepEqual(plain(Storage.state.gameData['Exodus-3']), { sections: [], quiz: [] });
  assert.throws(() => Storage.importGamePack('Exodus', 4, '{oops'));
  assert.equal(Storage.state.gameData['Exodus-4'], undefined);
});

test('reading a chapter records the day, its verses, and finishing a book is celebrated once', () => {
  const { Storage, Habits } = fresh();
  const finished = [];
  Storage.onBookFinished = book => finished.push(book);
  const today = Habits.dayKey();
  Storage.markRead('Ruth', 1);
  assert.equal(Storage.state.readOn['Ruth-1'], today);
  assert.equal(Habits.day(Storage.state, today).verses, 22, 'Ruth 1 has 22 verses');
  Storage.markRead('Ruth', 2); Storage.markRead('Ruth', 3);
  assert.deepEqual(finished, []);
  Storage.markRead('Ruth', 4);
  assert.deepEqual(finished, ['Ruth']);
  assert.equal(Storage.state.booksFinished.Ruth, today);
  Storage.markRead('Ruth', 4); Storage.markRead('Ruth', 4);           // un-mark and mark again
  assert.deepEqual(finished, ['Ruth'], 'a book is only celebrated the first time');
  assert.equal(Storage.state.readOn['Ruth-4'], today);
});

test('notes written are counted for the recaps (chapter note, verse note, devotional)', () => {
  const { Storage, Habits } = fresh();
  const n = () => Habits.day(Storage.state, Habits.dayKey()).notes || 0;
  Storage.setNotes('Genesis', 2, 'A first thought');
  Storage.setNotes('Genesis', 2, 'A first thought, edited');            // editing is not a new note
  Storage.addVerseNote('Genesis', 2, [7], 'Breath of life');
  Storage.saveDevotional('gen2-read', { book: 'Genesis', chapter: 2 }, 'My answer');
  Storage.saveDevotional('gen2-read', { book: 'Genesis', chapter: 2 }, 'My answer, edited');
  assert.equal(n(), 3);
});
