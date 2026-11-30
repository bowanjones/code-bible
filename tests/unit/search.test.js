// js/search.js: searching every verse.
const test = require('node:test');
const assert = require('node:assert/strict');
const { matchVerses, searchNormalize, searchHighlight } = require('../../js/search.js');

const v = (book, chapter, verse, text) => ({ book, chapter, verse, text, norm: searchNormalize(text) });
const VERSES = [
  v('John', 3, 16, 'For God so loved the world, that he gave his only begotten Son'),
  v('John', 13, 34, 'A new commandment I give unto you, That ye love one another; as I have loved you'),
  v('1 John', 4, 8, 'He that loveth not knoweth not God; for God is love.'),
  v('Genesis', 1, 1, 'In the beginning God created the heaven and the earth.')
];
const refs = r => r.results.map(x => `${x.book} ${x.chapter}:${x.verse}`);

test('every word must appear, in any order, and a word finds longer forms of itself', () => {
  assert.deepEqual(refs(matchVerses(VERSES, 'love')), ['John 3:16', 'John 13:34', '1 John 4:8']);
  assert.deepEqual(refs(matchVerses(VERSES, 'God love')), ['John 3:16', '1 John 4:8']);
  assert.deepEqual(refs(matchVerses(VERSES, 'GOD, Created!')), ['Genesis 1:1']);
});

test('quotes keep words together and in order', () => {
  assert.deepEqual(refs(matchVerses(VERSES, '"love one another"')), ['John 13:34']);
  assert.deepEqual(refs(matchVerses(VERSES, '"another one"')), []);
});

test('a search can be limited, and still counts every match', () => {
  const r = matchVerses(VERSES, 'god', 1);
  assert.equal(r.total, 3);
  assert.equal(r.results.length, 1);
  assert.equal(matchVerses(VERSES, '  ').total, 0);
});

test('the matched words are highlighted without breaking the escaped text', () => {
  assert.equal(searchHighlight('God &amp; love', 'love'), 'God &amp; <mark>love</mark>');
  assert.equal(searchHighlight('love one another', '"one another"'), 'love <mark>one another</mark>');
});
