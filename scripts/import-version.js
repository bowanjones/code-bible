// import-version.js
// Turns a downloaded public-domain Bible into the app's files: versions/<ID>/01-Genesis/Chapters/Genesis-1.json ...
//
//   node scripts/import-version.js BSB <folder>/bsb.txt            from https://bereanbible.com/bsb.txt
//   node scripts/import-version.js WEB <folder>/engwebp_vpl.txt    from https://eBible.org/Scriptures/engwebp_vpl.zip
//
// The words are copied exactly as published, never edited (the World English Bible asks that a changed
// text not carry its name). Verses the translation leaves empty are left out, and the chapter gets a
// "note" saying so, which the reader shows under the text.
//
// PUBLIC-DOMAIN TEXT ONLY. To add another version: describe it in SOURCES, import it, then list it in
// Bible.readyVersions (js/bible.js), BIBLE_VERSIONS (js/app.js), PUBLIC_VERSIONS (scripts/build-site.js)
// and the live-site check in .github/workflows/deploy.yml.
'use strict';
const fs = require('fs');
const path = require('path');
const { books } = require('./lib/arcs');

const ROOT = path.resolve(__dirname, '..');
const NAMES = books();
const USFM = 'GEN EXO LEV NUM DEU JOS JDG RUT 1SA 2SA 1KI 2KI 1CH 2CH EZR NEH EST JOB PSA PRO ECC SOL ISA JER LAM EZE DAN HOS JOE AMO OBA JON MIC NAH HAB ZEP HAG ZEC MAL MAT MAR LUK JOH ACT ROM 1CO 2CO GAL EPH PHI COL 1TH 2TH 1TI 2TI TIT PHM HEB JAM 1PE 2PE 1JO 2JO 3JO JUD REV'.split(' ');

const SOURCES = {
  BSB: {
    copyright: 'Berean Standard Bible (public domain, berean.bible)',
    line: l => { const m = l.match(/^(.+?) (\d+):(\d+)\t(.*)$/); return m && [m[1] === 'Psalm' ? 'Psalms' : m[1], +m[2], +m[3], m[4]]; }
  },
  WEB: {
    copyright: 'World English Bible (public domain, worldenglish.bible)',
    line: l => { const m = l.match(/^(\w{3}) (\d+):(\d+) ?(.*)$/); return m && [NAMES[USFM.indexOf(m[1])], +m[2], +m[3], m[4]]; },
    notes: { 'Romans-16': 'In this version, verses 25-27 are at the end of Romans 14.' }
  }
};

function importVersion(id, text) {
  const src = SOURCES[id];
  if (!src) throw new Error(`Unknown version "${id}". Known: ${Object.keys(SOURCES).join(', ')}`);
  const chapters = {};
  text.replace(/^\uFEFF/, '').split(/\r?\n/).forEach(l => {
    const row = src.line(l);
    if (!row) return;
    if (!NAMES.includes(row[0])) throw new Error(`Unknown book in: ${l.slice(0, 60)}`);
    const ch = chapters[`${row[0]}-${row[1]}`] || (chapters[`${row[0]}-${row[1]}`] = { verses: [], empty: [] });
    const words = row[3].trim();
    if (words) ch.verses.push({ verse: row[2], text: words }); else ch.empty.push(row[2]);
  });
  const out = {};
  Object.entries(chapters).forEach(([key, ch]) => {
    const note = (src.notes || {})[key] || (ch.empty.length
      ? `This version leaves out verse${ch.empty.length > 1 ? 's' : ''} ${ch.empty.join(', ')}, which the earliest manuscripts don’t have. The KJV includes ${ch.empty.length > 1 ? 'them' : 'it'}.` : '');
    out[key] = `{\n  "reference": ${JSON.stringify(`${key.replace(/-(\d+)$/, ' $1')} (${id})`)},\n  "copyright": ${JSON.stringify(src.copyright)},\n`
      + (note ? `  "note": ${JSON.stringify(note)},\n` : '')
      + `  "verses": [\n${ch.verses.map(v => `    { "verse": ${v.verse}, "text": ${JSON.stringify(v.text)} }`).join(',\n')}\n  ]\n}\n`;
  });
  return out;
}

if (require.main === module) {
  const [id, file] = process.argv.slice(2);
  if (!id || !file) { console.error('Usage: node scripts/import-version.js <ID> <text file>'); process.exit(1); }
  const files = importVersion(id, fs.readFileSync(file, 'utf8'));
  Object.entries(files).forEach(([key, json]) => {
    const book = key.replace(/-\d+$/, ''), dir = path.join(ROOT, 'versions', id, `${String(NAMES.indexOf(book) + 1).padStart(2, '0')}-${book}`, 'Chapters');
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(path.join(dir, `${key}.json`), json);
  });
  console.log(`${id}: ${Object.keys(files).length} chapters written to versions/${id}`);
}

module.exports = { importVersion, SOURCES };
