// The note-formatting rules (js/noteformat.js): formatting, safety, quoting verses, and
// inserting at the cursor. All pure, so these run without a browser.
const test = require('node:test');
const assert = require('node:assert/strict');
const { NoteFormat: N } = require('../../js/noteformat.js');

// ---------- rendering ----------
test('headings, bullets, numbers, quotes, dividers and page breaks render', () => {
  const html = N.toHtml('# Big\n## Small\n\n- one\n- two\n\n1. first\n2. second\n\n> a quote\n\n---\n\n===page===\n\nplain');
  assert.match(html, /<h3 class="nf-h1">Big<\/h3>/);
  assert.match(html, /<h4 class="nf-h2">Small<\/h4>/);
  assert.match(html, /<ul><li>one<\/li><li>two<\/li><\/ul>/);
  assert.match(html, /<ol><li>first<\/li><li>second<\/li><\/ol>/);
  assert.match(html, /<blockquote>a quote<\/blockquote>/);
  assert.match(html, /<hr class="nf-rule">/);
  assert.match(html, /<div class="nf-pagebreak" role="separator"><span>Page break<\/span><\/div>/);
  assert.match(html, /<p>plain<\/p>/);
});

test('bold and italic work, and stars in a bullet do not become italics', () => {
  assert.equal(N.toHtml('a **bold** and *slanted* word'), '<p>a <strong>bold</strong> and <em>slanted</em> word</p>');
  assert.equal(N.toHtml('* item'), '<ul><li>item</li></ul>');
  assert.equal(N.toHtml('2 * 3 * 4'), '<p>2 * 3 * 4</p>', 'spaced stars are left alone');
  assert.equal(N.toHtml('**not bold **'), '<p>**not bold **</p>');
});

test('consecutive lines stay together and blank lines separate paragraphs', () => {
  assert.equal(N.toHtml('line one\nline two\n\nnext'), '<p>line one<br>line two</p><p>next</p>');
  assert.equal(N.toHtml('> one\n> two'), '<blockquote>one<br>two</blockquote>');
  assert.equal(N.toHtml(''), '');
  assert.equal(N.toHtml(null), '');
});

test('a note can never inject HTML or script', () => {
  const nasty = [
    '<script>alert(1)</script>',
    '</textarea><img src=x onerror=alert(1)>',
    '# <b onmouseover=alert(1)>title</b>',
    '> <iframe src="javascript:alert(1)">',
    '- <a href="javascript:alert(1)">x</a>',
    '**<u>bold</u>**',
    '"quoted" & \'single\''
  ];
  for (const note of nasty) {
    const html = N.toHtml(note);
    assert.ok(!/<(script|img|iframe|a|u|b)\b/i.test(html), `markup leaked from: ${note}  ->  ${html}`);
    assert.ok(!/\son\w+\s*=/i.test(html.replace(/&[a-z#0-9]+;/g, '')) || /&lt;/.test(html), `an event handler could be live: ${html}`);
  }
  assert.match(N.toHtml('"a" & \'b\''), /&quot;a&quot; &amp; &#39;b&#39;/);
});

test('plain-text view strips the markers', () => {
  assert.equal(N.toPlain('# Title\n- one\n> “verse” — Genesis 1:1\n---\n**bold** text\n===page===\nend'),
    'Title\n\u2022 one\n\u201cverse\u201d \u2014 Genesis 1:1\n\nbold text\n\nend');
  assert.equal(N.toPlain('a\n\n\n\n\nb'), 'a\n\nb');
});

test('the printable document has a safe title and the notes', () => {
  const html = N.printHtml('Genesis 1 <b>x</b>', 'hello\n===page===\nworld');
  assert.match(html, /<h1 class="nf-print-title">Genesis 1 &lt;b&gt;x&lt;\/b&gt;<\/h1>/);
  assert.equal((html.match(/nf-pagebreak/g) || []).length, 1);
});

// ---------- inserting at the cursor ----------
test('inline insert goes exactly at the cursor and replaces a selection', () => {
  assert.deepEqual(N.insertAt('hello world', 5, 5, ' big', 'inline'), { text: 'hello big world', caret: 9 });
  assert.deepEqual(N.insertAt('hello world', 6, 11, 'there', 'inline'), { text: 'hello there', caret: 11 });
});

test('a heading or bullet starts its own line, with the caret ready to type', () => {
  assert.deepEqual(N.insertAt('', 0, 0, '## ', 'prefix'), { text: '## ', caret: 3 });
  assert.deepEqual(N.insertAt('first line', 10, 10, '- ', 'prefix'), { text: 'first line\n- ', caret: 13 });
  assert.deepEqual(N.insertAt('first\n', 6, 6, '- ', 'prefix'), { text: 'first\n- ', caret: 8 }, 'no extra newline when already at a line start');
});

test('a block (divider, page break, quote) gets blank lines around it and the caret lands after', () => {
  const a = N.insertAt('intro', 5, 5, '---', 'block');
  assert.equal(a.text, 'intro\n\n---\n\n');
  assert.equal(a.caret, a.text.length);

  const b = N.insertAt('intro\n\noutro', 7, 7, '===page===', 'block');
  assert.equal(b.text, 'intro\n\n===page===\n\noutro');
  assert.equal(b.text.slice(b.caret), 'outro', 'the caret sits at the start of the text that followed');

  const c = N.insertAt('', 0, 0, '---', 'block');
  assert.equal(c.text, '---\n\n');

  const d = N.insertAt('intro\n', 6, 6, '---', 'block');
  assert.equal(d.text, 'intro\n\n---\n\n');

  const e = N.insertAt('one two', 3, 4, '---', 'block');                       // replaces the space
  assert.equal(e.text, 'one\n\n---\n\ntwo');
});

test('inserting repeatedly never piles up blank lines', () => {
  let t = 'start', caret = t.length;
  for (let i = 0; i < 4; i++) { const r = N.insertAt(t, caret, caret, '---', 'block'); t = r.text; caret = r.caret; }
  assert.ok(!/\n{3,}/.test(t), JSON.stringify(t));
  assert.equal((t.match(/---/g) || []).length, 4);
});

test('insertAt copes with bad cursor positions', () => {
  assert.deepEqual(N.insertAt('abc', 99, 120, 'X', 'inline'), { text: 'abcX', caret: 4 });
  assert.deepEqual(N.insertAt('abc', -5, -9, 'X', 'inline'), { text: 'Xabc', caret: 1 });
  assert.deepEqual(N.insertAt(undefined, undefined, undefined, 'X', 'inline'), { text: 'X', caret: 1 });
});

// ---------- quoting verses ----------
const texts = { 3: 'And God said, Let there be light: and there was light.', 4: 'And God saw the light, that it was good.', 7: ' And God   made the firmament. ' };

test('a single verse becomes a quote with its reference', () => {
  assert.equal(N.verseQuote('Genesis', 1, [3], texts), '> \u201cAnd God said, Let there be light: and there was light.\u201d \u2014 Genesis 1:3');
});

test('consecutive verses join into one quote with a range', () => {
  assert.equal(N.verseQuote('Genesis', 1, [4, 3], texts),
    '> \u201cAnd God said, Let there be light: and there was light. And God saw the light, that it was good.\u201d \u2014 Genesis 1:3-4');
});

test('separate runs of verses become separate quotes, and spacing is tidied', () => {
  const q = N.verseQuote('Genesis', 1, [3, 7], texts).split('\n\n');
  assert.equal(q.length, 2);
  assert.match(q[1], /^> \u201cAnd God made the firmament\.\u201d \u2014 Genesis 1:7$/);
});

test('quoting copes with duplicates, missing text and junk', () => {
  assert.equal(N.verseQuote('Genesis', 1, [3, 3, 3], texts).match(/Genesis 1:3/g).length, 1);
  assert.equal(N.verseQuote('Genesis', 1, [99], texts), '');
  assert.equal(N.verseQuote('Genesis', 1, [], texts), '');
  assert.equal(N.verseQuote('Genesis', 1, [3, 'x', null], texts).includes('Genesis 1:3'), true);
});

test('a quote renders as a blockquote and survives a round trip through the plain view', () => {
  const quote = N.verseQuote('Genesis', 1, [3], texts);
  assert.match(N.toHtml(quote), /^<blockquote>\u201cAnd God said/);
  assert.equal(N.toPlain(quote), '\u201cAnd God said, Let there be light: and there was light.\u201d \u2014 Genesis 1:3');
});

test('the toolbar snippets are the formats the renderer understands', () => {
  assert.match(N.toHtml(N.SNIPPETS.heading.text + 'Title'), /<h4 class="nf-h2">Title/);
  assert.match(N.toHtml(N.SNIPPETS.bullet.text + 'Item'), /<ul><li>Item/);
  assert.match(N.toHtml(N.SNIPPETS.divider.text), /nf-rule/);
  assert.match(N.toHtml(N.SNIPPETS.pagebreak.text), /nf-pagebreak/);
});

// ---------- saving an AI answer ----------
test('an AI answer is saved as one quote: question, answer, and a reminder to check it', () => {
  const block = N.answerBlock('What is the firmament?', 'The word means an expanse.\n\n- Hebrew: raqia\n- Day 2');
  assert.equal(block, [
    '> **Question:** What is the firmament?', '>', '> The word means an expanse.', '>', '> - Hebrew: raqia', '> - Day 2',
    '>', '> *AI study helper. Check it against Scripture.*'
  ].join('\n'));
  const html = N.toHtml(block);
  assert.equal((html.match(/<blockquote>/g) || []).length, 1, 'stays a single quote');
  assert.match(html, /<strong>Question:<\/strong> What is the firmament\?/);
  assert.match(html, /<em>AI study helper\. Check it against Scripture\.<\/em>/);
  assert.ok(!/\n{3,}/.test(N.insertAt('Intro', 5, 5, block, 'block').text), 'inserts cleanly');
});

test('an AI answer can never inject markup either', () => {
  const html = N.toHtml(N.answerBlock('<b>q</b>', '<script>alert(1)</script>\n</textarea><img src=x onerror=alert(1)>'));
  assert.ok(!/<(script|img|b)\b/i.test(html), html);
  assert.equal(N.answerBlock(null, null).startsWith('> **Question:** '), true);
});
