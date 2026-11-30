#!/usr/bin/env node
// scripts/check-quotes.js
// Authoring helper: every phrase inside “curly quotes” in a Story devotional or recap should
// be real KJV wording from the passage it talks about. This checks each one against the
// chapter text in versions/KJV and lists any that don't match, so a misremembered quote
// gets caught before a reader sees it.
//
//   node scripts/check-quotes.js            check every book in the Story
//   node scripts/check-quotes.js Leviticus  check one book
//
// Reading stops are checked against their own chapter; recaps against every chapter in
// their arc. Spelling, punctuation and capitals are ignored; the words must match in order.
// A quote that's deliberately not from the passage (a word used as a name, say) will show up
// here too; that's fine, it's a list to look over, not a test that fails the build.
'use strict';
const fs = require('fs');
const path = require('path');
const { loadCore, ROOT } = require('../tests/unit/helpers/load');

const { STORY_ARCS } = loadCore();
const only = process.argv[2];

const norm = s => s.toLowerCase().replace(/[’‘]/g, "'").replace(/[^a-z' ]+/g, ' ').replace(/\s+/g, ' ').trim();
const cache = {};
function chapterText(book, ch) {
  const key = book + ' ' + ch;
  if (!(key in cache)) {
    const dir = fs.readdirSync(path.join(ROOT, 'versions', 'KJV')).find(d => d.endsWith('-' + book));
    const file = path.join(ROOT, 'versions', 'KJV', dir, 'Chapters', `${book}-${ch}.json`);
    cache[key] = norm(JSON.parse(fs.readFileSync(file, 'utf8')).verses.map(v => v.text).join(' '));
  }
  return cache[key];
}
const quotesIn = s => [...(s || '').matchAll(/“([^”]+)”/g)].map(m => m[1]);

let checked = 0;
const misses = [];
for (const arc of STORY_ARCS) {
  const reads = arc.beats.filter(b => b.type === 'read');
  const book = reads[0].chapters[0][0];
  if (only && book !== only) continue;
  const arcText = reads.map(b => chapterText(...b.chapters[0])).join(' ');
  for (const b of arc.beats) {
    const hay = b.type === 'read' ? chapterText(...b.chapters[0]) : arcText;
    const texts = [b.devotional && b.devotional.reflection, b.recap];
    for (const q of texts.flatMap(quotesIn)) {
      // An ellipsis ("..." or "…") marks left-out words: each piece must match, in order.
      const parts = q.split(/\.\.\.|…/).map(norm).filter(Boolean);
      if (parts.join(' ').split(' ').length < 2) continue;   // single words are usually names or terms
      checked++;
      let from = 0;
      const ok = parts.every(p => { const at = hay.indexOf(p, from); if (at < 0) return false; from = at + p.length; return true; });
      if (!ok) misses.push(`${b.id}: “${q}”`);
    }
  }
}
console.log(`Checked ${checked} quoted phrases${only ? ' in ' + only : ''}.`);
if (misses.length) {
  console.log(`${misses.length} not found word-for-word in the passage:`);
  misses.forEach(m => console.log('  ' + m));
}
