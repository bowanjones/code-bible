// The Story arcs, played the way a reader would: the path runs from Genesis 1 on
// through every book in the Story, every stop opens, and every finale crossword can
// be solved. (Books load on demand, so these tests load them all first.)
const fs = require('node:fs');
const path = require('node:path');
const { test, expect, startApp, tab, expectView } = require('./helpers/fixtures');

const kjvRoot = path.join(__dirname, '..', '..', 'versions', 'KJV');
const verseCount = (book, chapter) => {
  const dir = fs.readdirSync(kjvRoot).find(d => d.endsWith('-' + book));
  return JSON.parse(fs.readFileSync(path.join(kjvRoot, dir, 'Chapters', `${book}-${chapter}.json`), 'utf8')).verses.length;
};

test('@smoke the Story carries on past Genesis 9: finishing Noah leads to Babel', async ({ page }) => {
  await startApp(page);
  await page.evaluate(() => StoryEngine.loadAll());
  await page.evaluate(() => {
    STORY_ARCS.slice(0, 3).forEach(a => a.beats.forEach(b => Storage.completeBeat(b.id, { silent: true })));
    Storage.save();
  });
  await tab(page, 'story');
  await expect(page.locator('#storyContinueBtn')).toBeVisible();
  await page.click('#storyContinueBtn');
  await expectView(page, 'view-story-read');
  await expect(page.locator('#storyReadTitle')).toHaveText('Genesis 10');
  await expect(page.locator('#storyReadBody .verse')).toHaveCount(verseCount('Genesis', 10));
  await page.click('#storyReadNextBtn');
  await expectView(page, 'view-arcade');                                       // the word search that follows
  await expect(page.locator('.ws-word')).toHaveCount(5);                       // five themed words
  expect(await page.locator('.ws-cell').count()).toBeGreaterThanOrEqual(64);
});

// One test per book, so the browser tests can run books side by side (each worker takes
// a book) and a failure names the book it's in. The book list comes from the generated
// catalog, so new books are picked up automatically.
const vm = require('node:vm');
const catalog = (() => {
  const ctx = {};
  vm.createContext(ctx);
  vm.runInContext(fs.readFileSync(path.join(__dirname, '..', '..', 'js', 'story-catalog.js'), 'utf8') + ';this.C = STORY_CATALOG;', ctx);
  return ctx.C;
})();

test('the Story covers all 66 books of the Bible', () => {
  expect(catalog.length).toBe(66);
});

const beatsOf = (page, book) => page.evaluate(async bk => {
  await StoryEngine.ensureBook(bk);
  const ids = new Set(STORY_CATALOG.find(e => e.book === bk).arcs.map(a => a.id));
  return STORY_ARCS.filter(a => ids.has(a.id)).flatMap(a => a.beats.map(b => ({
    id: b.id, type: b.type, gameId: b.gameId, book: b.chapters && b.chapters[0][0], chapter: b.chapters && b.chapters[0][1], verses: b.verses || null,
    recap: b.recap || null, words: b.crossword ? b.crossword.length : 0, crossword: b.crossword || null
  })));
}, book);

for (const entry of catalog) {
  test(`every stop in ${entry.book} opens and shows its passage, recap or game`, async ({ page }) => {
    test.setTimeout(30_000 + entry.arcs.length * 15_000);
    await startApp(page);
    const beats = await beatsOf(page, entry.book);
    expect(beats.length, `${entry.book} has stops`).toBeGreaterThan(0);
    for (const b of beats) {
      await page.evaluate(id => runBeatAction(STORY_ARCS.flatMap(a => a.beats).find(x => x.id === id)), b.id);
      if (b.type === 'read') {
        await expectView(page, 'view-story-read');
        const expected = b.verses ? b.verses[1] - b.verses[0] + 1 : verseCount(b.book, b.chapter);
        await expect(page.locator('#storyReadBody .verse'), `${b.id} shows its verses`).toHaveCount(expected);
      } else if (b.type === 'summary') {
        await expectView(page, 'view-story-read');
        await expect(page.locator('#storyReadBody .devotional-reflection'), `${b.id} shows its recap`).toContainText(b.recap.slice(0, 40));
      } else {
        await expectView(page, 'view-arcade');
        await expect(page.locator('#arcadeMount > *').first(), `${b.id} draws something`).toBeAttached();
        if (b.gameId === 'wordsearch') await expect(page.locator('.ws-word'), `${b.id} words`).toHaveCount(5);
        if (b.gameId === 'unscramble') await expect(page.locator('.unscramble-bank'), `${b.id} letter bank`).toBeAttached();
        if (b.gameId === 'crossword') await expect(page.locator('.cw-clue'), `${b.id} clues`).toHaveCount(b.words);
      }
    }
  });

  test(`every finale crossword in ${entry.book} can be solved`, async ({ page }) => {
    test.setTimeout(30_000 + entry.arcs.length * 10_000);
    await startApp(page);
    const puzzles = (await beatsOf(page, entry.book)).filter(b => b.crossword);
    for (const { id, crossword: cw } of puzzles) {
      await page.evaluate(i => runBeatAction(STORY_ARCS.flatMap(a => a.beats).find(x => x.id === i)), id);
      await expect(page.locator('.cw-grid')).toBeVisible();
      // Fill every empty square in one go inside the page, firing the same input event a
      // keystroke does (squares shared with a solved word are locked and skipped). The
      // last test in this file still solves one puzzle key by key, like a player.
      await page.evaluate(words => {
        const at = (w, k) => [w.row + (w.dir === 'down' ? k : 0), w.col + (w.dir === 'across' ? k : 0)];
        const keys = new Set(words.flatMap(w => [...w.word].map((_, k) => at(w, k).join(','))));
        const order = [...keys].sort((a, b) => { const [ar, ac] = a.split(',').map(Number), [br, bc] = b.split(',').map(Number); return ar - br || ac - bc; });
        const inputs = document.querySelectorAll('.cw-input');
        for (const w of words) for (let k = 0; k < w.word.length; k++) {
          const input = inputs[order.indexOf(at(w, k).join(','))];
          if (input.value || input.readOnly || input.disabled) continue;
          input.value = w.word[k];
          input.dispatchEvent(new Event('input', { bubbles: true }));
        }
      }, cw);
      await expect(page.locator('.cw-clue-solved'), `${id}: every clue should be solved`).toHaveCount(cw.length);
    }
  });
}

test('a crossword can be solved by clicking squares and typing, like a player', async ({ page }) => {
  await startApp(page);
  const [{ id, crossword: cw }] = (await beatsOf(page, 'Genesis')).filter(b => b.crossword);
  await page.evaluate(i => runBeatAction(STORY_ARCS.flatMap(a => a.beats).find(x => x.id === i)), id);
  const at = (w, k) => [w.row + (w.dir === 'down' ? k : 0), w.col + (w.dir === 'across' ? k : 0)];
  const keys = new Set(cw.flatMap(w => [...w.word].map((_, k) => at(w, k).join(','))));
  const order = [...keys].sort((a, b) => { const [ar, ac] = a.split(',').map(Number), [br, bc] = b.split(',').map(Number); return ar - br || ac - bc; });
  for (const w of cw) for (let k = 0; k < w.word.length; k++) {
    const input = page.locator('.cw-input').nth(order.indexOf(at(w, k).join(',')));
    if (await input.inputValue()) continue;
    await input.click();
    await page.keyboard.type(w.word[k]);
  }
  await expect(page.locator('.cw-clue-solved')).toHaveCount(cw.length);
});
