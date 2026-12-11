// The public-domain versions that ship: every chapter is there, verses are in order and not empty, and
// any verse a version leaves out is explained to the reader.
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');
const { ROOT, loadApp } = require('./helpers/load');

const { BOOKS } = loadApp(['js/data.js'], ['BOOKS']);
const chapter = (v, i, b, c) => JSON.parse(fs.readFileSync(path.join(ROOT, 'versions', v, `${String(i + 1).padStart(2, '0')}-${b}`, 'Chapters', `${b}-${c}.json`), 'utf8'));

['BSB', 'WEB'].forEach(v => test(`${v} has the whole Bible`, () => {
  BOOKS.forEach(([b, n], i) => {
    for (let c = 1; c <= n; c++) {
      const d = chapter(v, i, b, c), have = d.verses.map(x => x.verse);
      assert.ok(d.verses.every((x, k) => x.text.trim() && (!k || x.verse > have[k - 1])), `${v} ${b} ${c}`);
      const missing = chapter('KJV', i, b, c).verses.filter(x => !have.includes(x.verse));
      assert.equal(missing.length > 0, !!d.note, `${v} ${b} ${c}: a left-out verse needs a note`);
      assert.ok(missing.length <= 3, `${v} ${b} ${c}`);
      assert.match(d.copyright, /public domain/);
    }
  });
}));
