// js/celebrate.js: the verse shown on each month's recap must be real KJV wording.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const { MONTH_VERSES, MONTH_EFFECTS } = require('../../js/celebrate.js');

const KJV = path.join(__dirname, '..', '..', 'versions', 'KJV');
const norm = s => s.toLowerCase().replace(/[’‘]/g, "'").replace(/[^a-z' ]+/g, ' ').replace(/\s+/g, ' ').trim();

test('one verse and one effect for every month', () => {
  assert.equal(MONTH_VERSES.length, 12);
  assert.equal(MONTH_EFFECTS.length, 12);
});

test('each month’s verse is word-for-word KJV', () => {
  MONTH_VERSES.forEach(({ ref, text }) => {
    const m = ref.match(/^(.+) (\d+):(\d+)$/);
    const [, book, ch, v] = m;
    const dir = fs.readdirSync(KJV).find(d => d.replace(/^\d+-/, '') === book);
    assert.ok(dir, `${ref}: no KJV folder for ${book}`);
    const verse = JSON.parse(fs.readFileSync(path.join(KJV, dir, 'Chapters', `${book}-${ch}.json`), 'utf8')).verses.find(x => x.verse === Number(v));
    assert.ok(verse && norm(verse.text).includes(norm(text)), `${ref}: "${text}" is not in "${verse && verse.text}"`);
  });
});
