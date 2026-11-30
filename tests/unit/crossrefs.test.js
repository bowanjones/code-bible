// scripts/build-cross-refs.js: turning OpenBible.info's cross_references.txt into the app's files.
const test = require('node:test');
const assert = require('node:assert/strict');
const { convert, parseOsis, parseTarget, OSIS } = require('../../scripts/build-cross-refs.js');

test('every OpenBible book name maps to a book, in Bible order', () => {
  assert.equal(OSIS.length, 66);
  assert.deepEqual(parseOsis('Gen.1.1'), [1, 1, 1]);
  assert.deepEqual(parseOsis('1John.4.8'), [62, 4, 8]);
  assert.deepEqual(parseOsis('Rev.22.21'), [66, 22, 21]);
  assert.equal(parseOsis('Nope.1.1'), null);
});

test('a passage keeps its end; a passage across two books keeps where it starts', () => {
  assert.deepEqual(parseTarget('Prov.8.22-Prov.8.30'), [20, 8, 22, 8, 30]);
  assert.deepEqual(parseTarget('Heb.11.3'), [58, 11, 3]);
  assert.deepEqual(parseTarget('Mal.4.6-Matt.1.1'), [39, 4, 6]);
});

test('links are kept most-voted first, capped per verse, and voted-down ones are dropped', () => {
  const text = ['From Verse\tTo Verse\tVotes\t#www.openbible.info CC-BY',
    'Gen.1.1\tHeb.11.3\t200', 'Gen.1.1\tJohn.1.1-John.1.3\t300', 'Gen.1.1\tPs.33.6\t-3', 'Gen.1.1\tIsa.45.18\t10',
    'John.3.16\tRom.5.8\t250'].join('\n');
  const books = convert(text, 2);
  assert.deepEqual(books[1]['1:1'], [[43, 1, 1, 1, 3], [58, 11, 3]]);
  assert.deepEqual(books[43]['3:16'], [[45, 5, 8]]);
});
