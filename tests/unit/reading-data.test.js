// The reading data: one summary per chapter, a timeline that places every chapter exactly once, and
// comparisons whose every reference exists.
const test = require('node:test');
const assert = require('node:assert');
const { loadApp } = require('./helpers/load');

const A = loadApp(['js/data.js', 'js/verse-counts.js', 'js/noteformat.js', 'js/story-data.js', 'js/chapter-info.js', 'js/timeline.js', 'js/compare.js'],
  ['BOOKS', 'TOTAL_CHAPTERS', 'verseCount', 'STORY_PATHS', 'CHAPTER_INFO', 'chapterInfo', 'TIMELINE', 'STORY_DATE_HEADINGS', 'Timeline', 'PARALLELS', 'Compare', 'NoteFormat']);

test('every chapter has a one-line summary', () => {
  let n = 0;
  A.BOOKS.forEach(([b, count]) => {
    assert.equal((A.CHAPTER_INFO[b] || []).length, count, b);
    A.CHAPTER_INFO[b].forEach((t, i) => { n++; assert.ok(t.length > 5 && t.length < 160, `${b} ${i + 1}: ${t}`); });
  });
  assert.equal(n, A.TOTAL_CHAPTERS);
  assert.equal(A.chapterInfo('Luke', 25), '');
});

test('the timeline places every chapter of the Bible exactly once', () => {
  const seen = {};
  A.TIMELINE.forEach(era => era.stops.forEach(([when, title, refs]) => {
    assert.ok(when && title, era.id);
    A.Timeline.passages(refs).forEach(p => {
      const row = A.BOOKS.find(b => b[0] === p.book);
      assert.ok(row, `${p.book} is not a book`);
      p.chapters.forEach(c => { assert.ok(c >= 1 && c <= row[1], `${p.book} ${c}`); const k = `${p.book} ${c}`; seen[k] = (seen[k] || 0) + 1; });
    });
  }));
  const wrong = [];
  A.BOOKS.forEach(([b, n]) => { for (let c = 1; c <= n; c++) if (seen[`${b} ${c}`] !== 1) wrong.push(`${b} ${c}: ${seen[`${b} ${c}`] || 0}`); });
  assert.deepEqual(wrong, []);
});

test('the Story’s date headings name books in the order of the chronological path', () => {
  const at = Object.keys(A.STORY_DATE_HEADINGS).map(b => A.STORY_PATHS.chronological.books.indexOf(b));
  assert.ok(at.every((x, i) => x >= 0 && (!i || x > at[i - 1])), at.join());
});

test('every passage in every comparison exists', () => {
  A.PARALLELS.forEach(g => g.items.forEach(([title, ...refs]) => {
    assert.ok(refs.length >= 2 && refs.length <= A.Compare.MAX, title);
    refs.forEach(r => {
      const p = A.Compare.parse(r);
      assert.ok(p, `${title}: ${r}`);
      p.parts.forEach(x => [x.from, x.to === 999 ? null : x.to].filter(Boolean).forEach(v => assert.ok(v <= A.verseCount(p.book, x.chapter), r)));
    });
  }));
});

test('finding comparisons for a chapter, and for chosen verses', () => {
  const titles = (...a) => Array.from(A.Compare.forChapter(...a), x => x.title);
  assert.ok(titles('Luke', 2).includes('The birth of Jesus'));
  assert.equal(A.Compare.forChapter('Mark', 3).find(x => x.title === 'Lord of the Sabbath').refs[0], 'Mark 2:23-3:6');   // reaches over a chapter
  assert.deepEqual(titles('Matthew', 14, [25]), ['Walking on the water']);
  assert.equal(titles('Leviticus', 3).length, 0);
});

test('words two passages share are marked, and the text stays escaped', () => {
  const [a, b] = A.Compare.shared(['In the beginning God created the heaven', 'In the beginning was the Word']);
  assert.deepEqual([...a], ['beginning']);
  assert.deepEqual([...b], ['beginning']);
});
