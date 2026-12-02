// Study help (js/studyhelp.js): the lookup links, question presets and the payload sent to the
// AI function. The pop-up itself is covered by tests/e2e/studyhelp.spec.js.
const test = require('node:test');
const assert = require('node:assert/strict');
const { StudyHelp: S } = require('../../js/studyhelp.js');
const { BOOKS } = require('./helpers/load').loadCore();

test('references are written the way people write them', () => {
  assert.equal(S.refLabel('Genesis', 1, []), 'Genesis 1');
  assert.equal(S.refLabel('Genesis', 1, undefined), 'Genesis 1');
  assert.equal(S.refLabel('Genesis', 1, [3]), 'Genesis 1:3');
  assert.equal(S.refLabel('Genesis', 1, [4, 3]), 'Genesis 1:3-4');
  assert.equal(S.refLabel('Genesis', 1, [3, 7]), 'Genesis 1:3, 7');
  assert.equal(S.refLabel('1 Samuel', 17, [45, 46, 47, 50]), '1 Samuel 17:45-47, 50');
  assert.equal(S.refLabel('John', 3, [16, 16, 16]), 'John 3:16');
  assert.equal(S.refLabel('John', 3, [null, 'x', 16]), 'John 3:16');
});

test('Bible Hub addresses cover every book, including numbered ones and the Song of Solomon', () => {
  assert.equal(S.slug('Genesis'), 'genesis');
  assert.equal(S.slug('1 Samuel'), '1_samuel');
  assert.equal(S.slug('2 Corinthians'), '2_corinthians');
  assert.equal(S.slug('Song of Solomon'), 'songs', 'Bible Hub calls it "songs"');
  for (const [book] of BOOKS) {
    assert.match(S.slug(book), /^[a-z0-9_]+$/, `${book} gives a clean address piece`);
    assert.match(S.links({ book, chapter: 1, verses: [] }).find(l => l.id === 'biblehub').url, /^https:\/\/biblehub\.com\/[a-z0-9_]+\/1\.htm$/, book);
  }
});

test('links point at the right passage', () => {
  const one = Object.fromEntries(S.links({ book: 'Genesis', chapter: 1, verses: [3], version: 'ESV' }).map(l => [l.id, l.url]));
  assert.equal(one.biblehub, 'https://biblehub.com/genesis/1-3.htm');
  assert.equal(one.blueletter, 'https://www.blueletterbible.org/esv/gen/1/3/');
  assert.equal(one.biblegateway, 'https://www.biblegateway.com/passage/?search=Genesis%201%3A3&version=ESV');
  assert.equal(one.google, 'https://www.google.com/search?q=Genesis%201%3A3%20meaning%20and%20context');
  assert.equal(one.wikipedia, 'https://en.wikipedia.org/w/index.php?search=Genesis%20Bible');
  assert.equal(one.videos, 'https://www.youtube.com/results?search_query=Genesis%201%3A3%20explained');

  const chapter = Object.fromEntries(S.links({ book: 'Genesis', chapter: 1, verses: [] }).map(l => [l.id, l.url]));
  assert.equal(chapter.biblehub, 'https://biblehub.com/genesis/1.htm');
  assert.match(chapter.biblegateway, /version=KJV$/, 'the version defaults to KJV');

  const range = S.links({ book: '1 Samuel', chapter: 17, verses: [47, 45, 46] }).find(l => l.id === 'biblehub').url;
  assert.equal(range, 'https://biblehub.com/kjv/1_samuel/17.htm', 'several verses: the whole chapter, so every one is there');
  const many = S.links({ book: 'Genesis', chapter: 1, verses: [3, 4, 7], version: 'KJV' });
  assert.equal(many.find(l => l.id === 'blueletter').url, 'https://www.blueletterbible.org/kjv/gen/1/3/', 'Blue Letter Bible: the chapter, at the first verse');
  assert.equal(many.find(l => l.id === 'biblegateway').url, 'https://www.biblegateway.com/passage/?search=Genesis%201%3A3-4%2C%207&version=KJV', 'Bible Gateway shows exactly those verses');
  assert.equal(S.links({ book: 'Song of Solomon', chapter: 2, verses: [1] }).find(l => l.id === 'blueletter').url, 'https://www.blueletterbible.org/kjv/sng/2/1/');
  assert.equal(S.links({ book: 'Jude', chapter: 1, verses: [] }).find(l => l.id === 'blueletter').url, 'https://www.blueletterbible.org/kjv/jde/1/1/');
});

test('every link is a plain https address that cannot smuggle anything in', () => {
  const nasty = [
    { book: 'Genesis', chapter: 1, verses: [3], version: 'KJV&redirect=https://evil.example' },
    { book: 'Gen"><script>alert(1)</script>', chapter: 1, verses: [] },
    { book: 'John', chapter: 3, verses: [16], version: 'javascript:alert(1)' }
  ];
  for (const ctx of nasty) for (const l of S.links(ctx)) {
    assert.match(l.url, /^https:\/\/[a-z.]+\//, `${l.id}: not a plain https address: ${l.url}`);
    assert.ok(!/[<>"' ]/.test(l.url), `${l.id}: unescaped character in ${l.url}`);
    assert.ok(!/javascript:/i.test(decodeURIComponent(l.url).split('?')[0]), `${l.id}: script scheme`);
  }
  assert.ok(S.links(nasty[0]).find(l => l.id === 'biblegateway').url.includes('%26redirect%3D'), 'an extra parameter is encoded, not honored');
});

test('the search box builds a safe Google search', () => {
  assert.equal(S.searchUrl('Nephilim'), 'https://www.google.com/search?q=Nephilim');
  assert.equal(S.searchUrl('  who was Melchizedek?  '), 'https://www.google.com/search?q=who%20was%20Melchizedek%3F');
  assert.equal(S.searchUrl('a&b=c#d'), 'https://www.google.com/search?q=a%26b%3Dc%23d');
});

test('the search box adds the passage to the search, unless turned off or a reference is typed', () => {
  globalThis.BOOKS = BOOKS;                       // in the app, data.js provides the book list
  const ctx = { book: 'Genesis', chapter: 1, verses: [6] };
  assert.equal(S.searchQuery('what does firmament mean', ctx, true), 'what does firmament mean Genesis 1:6');
  assert.equal(S.searchQuery('what does firmament mean', ctx, false), 'what does firmament mean');
  assert.equal(S.searchQuery('firmament Psalms 19', ctx, true), 'firmament Psalms 19', 'a reference of their own is left alone');
  assert.equal(S.searchQuery('top 10 facts about creation', ctx, true), 'top 10 facts about creation Genesis 1:6');
  assert.equal(S.searchQuery('   ', ctx, true), '', 'nothing typed: nothing searched');
  assert.equal(S.searchQuery('who wrote it', { book: 'Genesis', chapter: 1, verses: [] }, true), 'who wrote it Genesis 1');
  assert.equal(S.searchQuery('love in 1 John 4', ctx, true), 'love in 1 John 4');
  delete globalThis.BOOKS;
});

test('question presets mention the passage', () => {
  const chips = S.chips('Genesis 1:3');
  assert.ok(chips.length >= 5);
  chips.forEach(c => { assert.ok(c.includes('Genesis 1:3'), c); assert.ok(c.endsWith('.') || c.endsWith('?'), c); });
  assert.equal(new Set(chips).size, chips.length);
});

test('the question sent to the server carries the passage and stays within limits', () => {
  const ctx = { book: 'Genesis', chapter: 1, verses: [4, 3], version: 'NIV', texts: { 3: 'And God said,  Let there be light.', 4: 'And God saw the light.' } };
  const p = S.buildAskPayload(ctx, '  What does this mean?  ');
  assert.deepEqual(p, { question: 'What does this mean?', reference: 'Genesis 1:3-4', passage: '3 And God said, Let there be light. 4 And God saw the light.', version: 'NIV' });

  const long = S.buildAskPayload({ ...ctx, texts: { 3: 'x'.repeat(5000), 4: 'y' } }, 'q'.repeat(900));
  assert.equal(long.question.length, S.MAX_QUESTION);
  assert.ok(long.passage.length <= S.MAX_PASSAGE);

  const none = S.buildAskPayload({ book: 'Genesis', chapter: 2, verses: [] }, 'Who is Adam?');
  assert.deepEqual(none, { question: 'Who is Adam?', reference: 'Genesis 2', passage: '', version: 'KJV' });
});
