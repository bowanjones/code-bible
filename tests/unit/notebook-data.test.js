// Notes, colours and saved verses: the format, what's stored, and merging between devices.
const test = require('node:test');
const assert = require('node:assert');
const { loadApp } = require('./helpers/load');
const { mergeStates } = require('../../js/cloud.js');

const load = () => {
  const A = loadApp(['js/data.js', 'js/verse-counts.js', 'js/habits.js', 'js/storage.js', 'js/noteformat.js'], ['Storage', 'NoteFormat']);
  A.Storage.load();
  return A;
};
const plain = x => JSON.parse(JSON.stringify(x));

test('references: read, written and linked', () => {
  const F = load().NoteFormat;
  assert.deepEqual(plain(F.parsePassage('luke 1:5-7, 9')), { book: 'Luke', chapter: 1, verses: [5, 6, 7, 9] });
  assert.deepEqual(plain(F.parsePassage('Psalm 23')), { book: 'Psalms', chapter: 23, verses: [] });
  ['Luke 25', 'Luke 1:99', 'Nowhere 3:1', 'hello', ''].forEach(t => assert.equal(F.parsePassage(t), null, t));
  assert.equal(F.refLabel('Luke', 1, [9, 5, 7, 6]), 'Luke 1:5-7, 9');
  const html = F.toHtml('See Luke 1:5-7 and <b>1 John 4:8</b>', { refs: true });
  assert.match(html, /data-ref="Luke 1:5-7"/);
  assert.match(html, /data-ref="1 John 4:8"/);
  assert.ok(!html.includes('<b>'));
  assert.ok(!F.toHtml('See Luke 1:5').includes('button'));
});

test('text colours: on, changed, off, and only known colours', () => {
  const F = load().NoteFormat;
  let r = F.colorize('God is love', 7, 11, 'blue');
  assert.equal(r.text, 'God is {blue:love}');
  assert.equal(F.toHtml(r.text), '<p>God is <span class="nf-c nf-c-blue">love</span></p>');
  assert.equal(F.toPlain(r.text), 'God is love');
  r = F.colorize(r.text, 13, 17, 'red');
  assert.equal(r.text, 'God is {red:love}');
  assert.equal(F.colorize(r.text, r.start, r.end, null).text, 'God is love');
  assert.equal(F.colorize('- one\n- two', 0, 11, 'green').text, '- {green:one}\n- {green:two}');
  assert.ok(!F.toHtml('{x" onclick="1:hi}').includes('span'));
});

test('a verse takes whichever colour was chosen last: its highlight or its note', () => {
  const { Storage } = load();
  const n = Storage.addVerseNote('Luke', 1, [5, 6], 'hi', 'blue');
  assert.deepEqual(plain(Storage.verseColors('Luke', 1)), { 5: 'blue', 6: 'blue' });
  Storage.setHighlight('Luke', 1, [5], 'gold');
  assert.deepEqual(plain(Storage.verseColors('Luke', 1)), { 5: 'gold', 6: 'blue' });
  Storage.setHighlight('Luke', 1, [5, 6], null);
  assert.deepEqual(plain(Storage.verseColors('Luke', 1)), {});
  const until = Date.now() + 3; while (Date.now() < until);
  Storage.updateVerseNote('Luke', 1, n.id, { color: 'red', text: 'edited', verses: [6, 7] });
  assert.deepEqual(plain(Storage.verseColors('Luke', 1)), { 6: 'red', 7: 'red' });
  assert.equal(Storage.getVerseNotes('Luke', 1)[0].text, 'edited');
});

test('saved verses: plus joins neighbours, minus splits or removes', () => {
  const { Storage } = load();
  const s = Storage.addSavedSection('Hope');
  assert.equal(Storage.addSavedSection('hope').id, s.id);
  const verses = () => plain(Storage.savedItems(s.id).map(i => i.verses));
  Storage.changeSaved(s.id, 'Romans', 8, [28], true);
  Storage.changeSaved(s.id, 'Romans', 8, [29, 31], true);
  assert.deepEqual(verses(), [[28, 29], [31]]);
  Storage.changeSaved(s.id, 'Romans', 8, [30], true);
  assert.deepEqual(verses(), [[28, 29, 30, 31]]);
  Storage.changeSaved(s.id, 'Romans', 8, [29], false);
  assert.deepEqual(verses(), [[28], [30, 31]]);
  Storage.removeSavedSection(s.id);
  assert.equal(Storage.savedSections().length, 0);
  assert.equal(Storage.savedItems(s.id).length, 0);
});

test('your own notes: saved, edited, deleted', () => {
  const { Storage } = load();
  const n = Storage.saveFreeNote({ title: ' Sermon ', text: 'one', color: 'green' });
  Storage.saveFreeNote({ id: n.id, title: 'Sermon', text: 'two' });
  assert.equal(Storage.allFreeNotes().length, 1);
  assert.equal(Storage.getFreeNote(n.id).text, 'two');
  Storage.deleteFreeNote(n.id);
  assert.equal(Storage.allFreeNotes().length, 0);
});

test('between devices the newest edit wins, and deleted things stay deleted', () => {
  const base = { progress: {}, notes: {}, verseNotes: {}, devotionals: {} };
  const local = Object.assign({}, base, { freeNotes: { a: { id: 'a', removed: true, updatedAt: 5 }, b: { id: 'b', text: 'new', updatedAt: 9 } }, highlights: { 'Luke-1': { 5: { c: 'blue', at: 2 } } } });
  const cloud = Object.assign({}, base, { freeNotes: { a: { id: 'a', text: 'old', updatedAt: 3 }, b: { id: 'b', text: 'old', updatedAt: 4 } }, highlights: { 'Luke-1': { 5: { c: 'red', at: 7 }, 6: { c: 'gold', at: 1 } } },
    savedVerses: { sections: { s: { id: 's', name: 'Hope', updatedAt: 1 } }, items: {} } });
  const m = plain(mergeStates(local, cloud));
  assert.equal(m.freeNotes.a.removed, true);
  assert.equal(m.freeNotes.b.text, 'new');
  assert.deepEqual(m.highlights['Luke-1'], { 5: { c: 'red', at: 7 }, 6: { c: 'gold', at: 1 } });
  assert.equal(m.savedVerses.sections.s.name, 'Hope');
});
