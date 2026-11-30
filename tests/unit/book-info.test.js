// "About this book" cards: every book has one, and they stay short.
const test = require('node:test');
const assert = require('node:assert');
const { loadApp } = require('./helpers/load');

const g = loadApp(['js/data.js', 'js/book-info.js'], ['BOOKS', 'BOOK_SECTIONS', 'bookSection', 'BOOK_INFO']);

test('every book of the Bible has an About card, and nothing else does', () => {
  const names = g.BOOKS.map(b => b.name || b[0] || b);
  assert.strictEqual(names.length, 66);
  assert.deepStrictEqual(Object.keys(g.BOOK_INFO).sort(), [...names].sort());
});

test('each card has who, to whom, when and a short summary', () => {
  for (const [book, i] of Object.entries(g.BOOK_INFO)) {
    for (const f of ['by', 'to', 'when', 'about']) {
      assert.ok(typeof i[f] === 'string' && i[f].trim(), `${book} is missing ${f}`);
    }
    assert.ok(i.about.length <= 130, `${book}: summary is ${i.about.length} characters, keep it to 130`);
    assert.ok(i.by.length <= 70 && i.to.length <= 70 && i.when.length <= 50, `${book}: a detail line is too long`);
  }
});
