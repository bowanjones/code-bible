// Notes saved as a PDF (js/pdf.js): a valid file, laid out from the note's formatting.
const test = require('node:test');
const assert = require('node:assert/strict');
const { NotesPdf } = require('../../js/pdf.js');

const pages = s => (s.match(/\/Type \/Page /g) || []).length;

test('it writes a well-formed PDF whose table of contents points at every object', () => {
  const s = NotesPdf.build('Genesis 1 — my notes', '# Day one\nLet there be light.', 'Code Bible');
  assert.ok(s.startsWith('%PDF-1.4\n'));
  assert.ok(s.endsWith('%%EOF\n'));
  const xref = Number(s.match(/startxref\n(\d+)/)[1]);
  assert.equal(s.slice(xref, xref + 4), 'xref');
  const offsets = s.slice(xref).match(/(\d{10}) 00000 n/g).map(x => Number(x.slice(0, 10)));
  offsets.forEach((o, i) => assert.equal(s.slice(o, o + `${i + 1} 0 obj`.length), `${i + 1} 0 obj`, `object ${i + 1}`));
  assert.ok(/[^\x00-\x7f]/.test(s) === false, 'only plain ASCII in the file itself');
});

test('page breaks and long notes make more pages', () => {
  assert.equal(pages(NotesPdf.build('T', 'one')), 1);
  assert.equal(pages(NotesPdf.build('T', 'one\n===page===\ntwo')), 2);
  assert.ok(pages(NotesPdf.build('T', 'word '.repeat(3000))) >= 3);
});

test('the formatting becomes headings, bullets, quotes and dividers', () => {
  const b = NotesPdf.blocks('# Big\n## Small\n- a\n1. b\n> quoted\n> more\n\n> second\n---\nplain\ntext');
  assert.deepEqual(b.map(x => x.kind), ['h1', 'h2', 'li', 'li', 'quote', 'quote', 'rule', 'p']);
  assert.equal(b[4].text, 'quoted more');
  assert.equal(b[7].text, 'plain text');
});

test('curly quotes and dashes print; brackets are escaped; anything else becomes ?', () => {
  assert.equal(NotesPdf.pdfString('“Light” — (v.3)'), '(\\223Light\\224 \\227 \\(v.3\\))');
  assert.equal(NotesPdf.pdfString('א'), '(?)');
});

test('lines wrap to fit the page, and very long words are broken', () => {
  NotesPdf.wrap('word '.repeat(200), 11.5, false, 492).forEach(l => assert.ok(NotesPdf.widthOf(l, 11.5) <= 492));
  NotesPdf.wrap('x'.repeat(400), 11.5, false, 492).forEach(l => assert.ok(NotesPdf.widthOf(l, 11.5) <= 492));
});
