#!/usr/bin/env node
// Builds the cross-references the app shows in Study help ("See also"), from the free
// OpenBible.info data (about 340,000 links between verses, based on the public-domain
// Treasury of Scripture Knowledge).
//
//   1. Download https://a.openbible.info/data/cross-references.zip and unzip it.
//   2. node scripts/build-cross-refs.js path/to/cross_references.txt
//
// It writes data/cross-refs/NN-book.json (01-genesis.json ... 66-revelation.json: one small file per
// book, loaded only when you look something up in that book) and data/cross-refs/index.json (what's there, and the credit the
// licence asks for). Commit the data/cross-refs folder.
//
// Licence: Creative Commons Attribution (CC-BY). The app shows "Cross-references from
// OpenBible.info, CC-BY" wherever they appear, which is the attribution it requires.
//
// Options:
//   --max N     keep at most N links per verse, the most voted first (default 12)
//   --out DIR   where to write (default data/cross-refs)

const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const { books: bookNames, bookFile } = require('./lib/arcs');

// OpenBible uses OSIS book names: Gen, Exod, 1Sam, Ps, Song, Matt, Phlm, Rev, ...
const OSIS = ['Gen', 'Exod', 'Lev', 'Num', 'Deut', 'Josh', 'Judg', 'Ruth', '1Sam', '2Sam', '1Kgs', '2Kgs',
  '1Chr', '2Chr', 'Ezra', 'Neh', 'Esth', 'Job', 'Ps', 'Prov', 'Eccl', 'Song', 'Isa', 'Jer', 'Lam', 'Ezek',
  'Dan', 'Hos', 'Joel', 'Amos', 'Obad', 'Jonah', 'Mic', 'Nah', 'Hab', 'Zeph', 'Hag', 'Zech', 'Mal',
  'Matt', 'Mark', 'Luke', 'John', 'Acts', 'Rom', '1Cor', '2Cor', 'Gal', 'Eph', 'Phil', 'Col', '1Thess',
  '2Thess', '1Tim', '2Tim', 'Titus', 'Phlm', 'Heb', 'Jas', '1Pet', '2Pet', '1John', '2John', '3John', 'Jude', 'Rev'];
const BOOK_NO = Object.fromEntries(OSIS.map((o, i) => [o, i + 1]));       // 1 = Genesis

// "Gen.1.1" -> [1, 1, 1]
function parseOsis(ref) {
  const m = /^([1-3]?[A-Za-z]+)\.(\d+)\.(\d+)$/.exec(String(ref).trim());
  if (!m || !BOOK_NO[m[1]]) return null;
  return [BOOK_NO[m[1]], Number(m[2]), Number(m[3])];
}

// "Prov.8.22-Prov.8.30" -> [20, 8, 22, 8, 30]; "Heb.11.3" -> [58, 11, 3]
function parseTarget(ref) {
  const [a, b] = String(ref).split('-');
  const start = parseOsis(a);
  if (!start) return null;
  if (!b) return start;
  const end = parseOsis(b);
  if (!end || end[0] !== start[0]) return start;          // a range across books: keep where it starts
  return start.concat([end[1], end[2]]);
}

// Lines of cross_references.txt -> { bookNumber: { 'chapter:verse': [[target], ...] } }
function convert(text, max) {
  const byVerse = new Map();
  for (const line of String(text).split(/\r?\n/)) {
    if (!line || line.startsWith('From Verse') || line.startsWith('#')) continue;
    const [from, to, votesRaw] = line.split('\t');
    const src = parseOsis(from), dst = parseTarget(to), votes = Number(votesRaw) || 0;
    if (!src || !dst || votes < 0) continue;              // the community voted these irrelevant
    const key = src.join('.');
    if (!byVerse.has(key)) byVerse.set(key, []);
    byVerse.get(key).push({ dst, votes });
  }
  const books = {};
  for (const [key, list] of byVerse) {
    const [b, c, v] = key.split('.').map(Number);
    list.sort((x, y) => y.votes - x.votes);
    (books[b] = books[b] || {})[`${c}:${v}`] = list.slice(0, max).map(x => x.dst);
  }
  return books;
}

function main(argv) {
  const args = argv.slice(2);
  const opt = (name, fallback) => { const i = args.indexOf(name); return i >= 0 ? args.splice(i, 2)[1] : fallback; };
  const max = Number(opt('--max', 12));
  const outDir = path.resolve(ROOT, opt('--out', 'data/cross-refs'));
  const file = args[0];
  if (!file || !fs.existsSync(file)) {
    console.error('Usage: node scripts/build-cross-refs.js path/to/cross_references.txt [--max 12]');
    console.error('Get the file from https://a.openbible.info/data/cross-references.zip (unzip it first).');
    process.exit(1);
  }
  const books = convert(fs.readFileSync(file, 'utf8'), max);
  fs.mkdirSync(outDir, { recursive: true });
  const files = [];
  let links = 0;
  bookNames().forEach((name, i) => {
    const data = books[i + 1];
    if (!data) return;
    const f = bookFile(name) + '.json';
    fs.writeFileSync(path.join(outDir, f), JSON.stringify(data));
    files.push(f);
    links += Object.values(data).reduce((n, l) => n + l.length, 0);
  });
  fs.writeFileSync(path.join(outDir, 'index.json'), JSON.stringify({
    source: 'OpenBible.info cross references (Treasury of Scripture Knowledge)',
    url: 'https://www.openbible.info/labs/cross-references/',
    license: 'CC-BY',
    credit: 'Cross-references from OpenBible.info, CC-BY',
    perVerse: max,
    files
  }, null, 2));
  console.log(`Wrote ${files.length} books and ${links.toLocaleString()} cross-references to ${path.relative(ROOT, outDir)}/`);
}

if (require.main === module) main(process.argv);
module.exports = { convert, parseOsis, parseTarget, OSIS };
