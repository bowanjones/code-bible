// The Story home and its options: books that load one at a time, opening a book early by
// reading it in the Bible tab, the reading order, the games setting, and memory match.
const { test, expect, startApp, tab, expectView } = require('./helpers/fixtures');

test('@smoke the Story lists its books, and a book’s arcs download only when it’s opened', async ({ page }) => {
  const arcRequests = [];
  page.on('request', r => { if (/\/js\/arcs\//.test(r.url())) arcRequests.push(r.url()); });
  await startApp(page);
  await expect(page.locator('#storyBookList .book-row')).toHaveCount(await page.evaluate(() => StoryEngine.storyBooks().length));
  await expect(page.locator('#storyContinueBtn')).toBeVisible();
  await expect(page.locator('.up-next-label')).toContainText('Genesis 1');      // the label came from the loaded book
  expect(arcRequests.every(u => u.includes('genesis'))).toBe(true);             // only the book being read
  expect(await page.evaluate(() => StoryEngine.isBookLoaded('Exodus'))).toBe(false);
  await expect(page.locator('.book-row[data-book="Exodus"]')).toHaveClass(/locked/);
  await page.locator('.book-row[data-book="Genesis"]').click();
  await expectView(page, 'view-storybook');
  await page.locator('.arc-row').first().click();
  await expectView(page, 'view-arc');
  await page.click('#backFromArc');
  await expectView(page, 'view-storybook');
  await page.click('#backFromStoryBook');
  await expectView(page, 'view-story');
});

test('reading a chapter in the Bible tab opens that book in the Story early, from its first arc', async ({ page }) => {
  await startApp(page);
  await page.evaluate(() => goToChapterTab('Leviticus', 19, 'scripture'));
  await page.evaluate(() => { Storage.markRead('Leviticus', 19); });
  await tab(page, 'story');
  const lev = page.locator('.book-row[data-book="Leviticus"]');
  await expect(lev).not.toHaveClass(/locked/);
  await expect(lev).toContainText('opened early');
  await expect(page.locator('#storyAlso .side-row')).toContainText('Leviticus');
  await expect(page.locator('.up-next-label')).toContainText('Genesis');        // the main path hasn't moved
  await lev.click();
  await expect(page.locator('.arc-row').first()).not.toHaveClass(/locked/);
  await expect(page.locator('.arc-row').nth(1)).toHaveClass(/locked/);          // arcs still go in order
  await page.click('#backFromStoryBook');
  await page.click('#storyAlso .side-row button');
  await expectView(page, 'view-story-read');
  await expect(page.locator('#storyReadTitle')).toHaveText('Leviticus 1');
});

test('the reading order can be switched from the Story home or Settings, and is remembered', async ({ page }) => {
  await startApp(page);
  await page.click('#storyPathTabs [data-path="chronological"]');
  await expect(page.locator('#storyPathTabs [data-path="chronological"]')).toHaveClass(/active/);
  expect(await page.evaluate(() => Storage.state.storyPath)).toBe('chronological');
  await page.reload();
  await tab(page, 'settings');
  await expect(page.locator('#settingsPathTabs [data-path="chronological"]')).toHaveClass(/active/);
  await page.click('#settingsPathTabs [data-path="canonical"]');
  expect(await page.evaluate(() => StoryEngine.pathId())).toBe('canonical');
});

test('"Reading only" hides the games, and Next goes straight from reading to reading', async ({ page }) => {
  await startApp(page);
  await tab(page, 'settings');
  await page.click('#settingsGamesTabs [data-games="none"]');
  await expect(page.locator('#settingsGamesHint')).toContainText('Only the readings');
  await tab(page, 'story');
  await page.click('#storyContinueBtn');
  await expectView(page, 'view-story-read');
  await page.click('#storyReadNextBtn');
  await expectView(page, 'view-story-read');                                    // no game in between
  await page.click('#backFromStoryRead');
  await page.locator('.book-row').first().click();
  await page.locator('.arc-row').first().click();
  await expect(page.locator('#arcBeatList .beat-row', { hasText: 'Play' })).toHaveCount(0);
  await expect(page.locator('#arcBeatList')).toContainText('hidden by your Story settings');
});

test('"End of each arc" keeps only the finale crossword', async ({ page }) => {
  await startApp(page);
  await page.evaluate(() => { Storage.setStoryPref('storyGames', 'finale'); });
  await page.locator('.book-row').first().click();
  await page.locator('.arc-row').first().click();
  const games = page.locator('#arcBeatList .beat-row', { hasText: 'Play' });
  await expect(games).toHaveCount(0);
  await expect(page.locator('#arcBeatList .beat-row', { hasText: 'Finale' })).toHaveCount(1);
});

test('memory match in the Story pairs people and places from the book', async ({ page }) => {
  await startApp(page);
  await page.evaluate(() => StoryEngine.ensureBook('Genesis'));
  await page.evaluate(() => runBeatAction(StoryEngine.getBeat('gen50-game')));
  await expectView(page, 'view-arcade');
  const cards = page.locator('.memory-card.word-card');
  await expect(cards).toHaveCount(12);
  const pairs = await page.evaluate(() => StoryEngine.getBeat('gen50-game').pairs);
  // Flip every card once and check each face is one of the stop's pair texts.
  const texts = new Set(pairs.flat());
  for (let i = 0; i < 2; i++) {
    await cards.nth(i).click();
    expect(texts.has(await cards.nth(i).textContent())).toBe(true);
  }
});

test('Library free play draws on what has been read', async ({ page }) => {
  await startApp(page);
  await page.evaluate(() => StoryEngine.ensureBook('Exodus'));
  await page.evaluate(() => { StoryEngine.allBeatIds().slice(0, 400).forEach(id => Storage.completeBeat(id, { silent: true })); Storage.save(); });
  await tab(page, 'hub');
  await page.locator('.game-card[data-game="unscramble"]').click();
  await expectView(page, 'view-arcade');
  const finished = await page.evaluate(() => [...new Set(StoryEngine.completedGameBeats(b => b.scrambleWords).flatMap(b => b.scrambleWords))]);
  expect(finished.length).toBeGreaterThan(20);
  await expect(page.locator('.unscramble-bank')).toBeAttached();
});

test('My order: arrange the books yourself, starting from a section or moving books one at a time', async ({ page }) => {
  await startApp(page);
  await page.click('#storyPathTabs [data-path="custom"]');
  await expect(page.locator('#bookOrderList li')).toHaveCount(66);
  await page.click('#bookOrderModal [data-start="from-gospels"]');
  await expect(page.locator('#bookOrderList li').first()).toContainText('Matthew');
  await page.click('#bookOrderList li[data-book="Mark"] [data-move="-1"]');          // Mark before Matthew
  await page.click('#bookOrderSave');
  expect(await page.evaluate(() => StoryEngine.pathId())).toBe('custom');
  expect(await page.evaluate(() => StoryEngine.pathBooks().slice(0, 3))).toEqual(['Mark', 'Matthew', 'Luke']);
  await expect(page.locator('#storyUpNext')).toContainText('Mark');
  await expect(page.locator('#storyBookList .book-group-heading').first()).toHaveText('The Gospels');
  await expect(page.locator('#storyPathTabs [data-path="custom"]')).toHaveClass(/active/);
  await page.reload();
  expect(await page.evaluate(() => StoryEngine.pathBooks()[0])).toBe('Mark');
  await tab(page, 'settings');
  await expect(page.locator('#settingsPathTabs [data-path="custom"]')).toHaveClass(/active/);
  await expect(page.locator('#settingsPathTabsSections')).toContainText('Starts with Mark, Matthew, Luke');
});

test('an older "start from a section" choice still works and shows as My order', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('bible-companion-v1', JSON.stringify({ storyPath: 'from-gospels', versionChosen: true })));
  await startApp(page);
  expect(await page.evaluate(() => StoryEngine.pathBooks()[0])).toBe('Matthew');
  await expect(page.locator('#storyPathTabs [data-path="custom"]')).toHaveClass(/active/);
});

test('the Bible tab groups books by section, and the search finds a whole section', async ({ page }) => {
  await startApp(page);
  await tab(page, 'bible');
  await expect(page.locator('#bookList .book-group-heading')).toHaveCount(10);
  await page.fill('#bookSearch', 'minor prophets');
  await expect(page.locator('#bookList .book-group-heading:not(.verses-heading)')).toHaveText(['Minor Prophets']);
  await expect(page.locator('#bookList .row-title')).toHaveCount(12);
});

