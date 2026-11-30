// Reading tools: Continue, search, Go to a reference, cross-references, the Aa menu,
// reading only, Start over and Read it again.
const { test, expect, startApp, tab, expectView } = require('./helpers/fixtures');

test('the Bible tab offers to continue where you left off, then the next chapter once it is read', async ({ page }) => {
  await startApp(page);
  await tab(page, 'bible');
  await expect(page.locator('.continue-card')).toHaveCount(0);           // nothing opened yet
  await page.locator('#bookList .row', { hasText: 'Romans' }).first().click();
  await page.locator('#chapterList .row').nth(4).click();               // Romans 5
  await tab(page, 'bible');
  await expect(page.locator('.continue-card')).toContainText('Continue reading');
  await expect(page.locator('.continue-card')).toContainText('Romans 5');
  await page.evaluate(() => Storage.markRead('Romans', 5));
  await tab(page, 'bible');
  await expect(page.locator('.continue-card')).toContainText('Up next');
  await expect(page.locator('.continue-card')).toContainText('Romans 6');
  await page.click('.continue-card');
  await expectView(page, 'view-detail');
  await expect(page.locator('#detailTitle')).toHaveText('Romans 6');
});

test('search every verse, with quotes for an exact phrase, and open a result at its verse', async ({ page }) => {
  test.setTimeout(60_000);
  await startApp(page);
  await tab(page, 'bible');
  await page.fill('#bookSearch', '"love one another"');
  await expect(page.locator('#verseResults .search-head')).toContainText('verses with', { timeout: 30_000 });
  await expect(page.locator('.search-hit', { hasText: 'John 13:34' })).toHaveCount(1);
  await expect(page.locator('.search-hit mark').first()).toHaveText(/love one another/i);
  await page.locator('.search-hit', { hasText: 'John 13:34' }).click();
  await expectView(page, 'view-detail');
  await expect(page.locator('#detailTitle')).toHaveText('John 13');
  await expect(page.locator('.verse[data-verse="34"]')).toHaveClass(/verse-flash/);
});

test('typing a reference offers to go straight there', async ({ page }) => {
  await startApp(page);
  await tab(page, 'bible');
  for (const [typed, shown] of [['John 3:16', 'John 3:16'], ['1 cor 13', '1 Corinthians 13'], ['ps 23:1', 'Psalms 23:1']]) {
    await page.fill('#bookSearch', typed);
    await expect(page.locator('.go-to-ref')).toContainText(shown);
  }
  await page.fill('#bookSearch', 'John 99');                              // no such chapter
  await expect(page.locator('.go-to-ref')).toHaveCount(0);
  await page.fill('#bookSearch', 'John 3:16');
  await page.click('.go-to-ref');
  await expect(page.locator('#detailTitle')).toHaveText('John 3');
  await expect(page.locator('.verse[data-verse="16"]')).toHaveClass(/verse-flash/);
});

test('Study help shows cross-references for the selected verse, with the credit, and opens one', async ({ page }) => {
  await page.route('**/data/cross-refs/index.json', r => r.fulfill({ contentType: 'application/json',
    body: JSON.stringify({ credit: 'Cross-references from OpenBible.info, CC-BY', files: ['43-john.json'] }) }));
  await page.route('**/data/cross-refs/43-john.json', r => r.fulfill({ contentType: 'application/json',
    body: JSON.stringify({ '3:16': [[45, 5, 8], [62, 4, 9, 4, 10]] }) }));
  await startApp(page);
  await page.evaluate(() => goToChapterTab('John', 3, 'scripture'));
  await page.locator('.verse[data-verse="16"]').click();
  await page.click('#noteFabLookup');
  const xrefs = page.locator('#studyXrefs');
  await expect(xrefs.locator('.xref')).toHaveCount(2);
  await expect(xrefs.locator('.xref').first()).toContainText('Romans 5:8');
  await expect(xrefs.locator('.xref').first()).toContainText('commendeth his love');
  await expect(xrefs.locator('.xref').nth(1)).toContainText('1 John 4:9-10');
  await expect(xrefs).toContainText('OpenBible.info, CC-BY');
  await xrefs.locator('.xref').first().click();
  await expect(page.locator('#studyModal')).toBeHidden();
  await expect(page.locator('#detailTitle')).toHaveText('Romans 5');
  await expect(page.locator('.verse[data-verse="8"]')).toHaveClass(/verse-flash/);
});

test('with no cross-reference data on the site, Study help simply leaves it out', async ({ page }) => {
  await page.route('**/data/cross-refs/index.json', r => r.fulfill({ status: 404, body: '' }));
  await startApp(page);
  await page.evaluate(() => goToChapterTab('John', 3, 'scripture'));
  await page.locator('.verse[data-verse="16"]').click();
  await page.click('#noteFabLookup');
  await expect(page.locator('#studyLinks')).toBeVisible();
  await expect(page.locator('#studyXrefs')).toBeEmpty();
});

test('the Aa menu changes text size, dark mode and reading only, and Settings agrees', async ({ page }) => {
  await startApp(page);
  await page.evaluate(() => goToChapterTab('Psalms', 23, 'scripture'));
  await page.click('#aaDetail');
  const menu = page.locator('.aa-menu');
  await expect(menu.locator('[data-size]')).toHaveCount(5);
  await menu.locator('[data-size="xxl"]').click();
  await expect(page.locator('body')).toHaveClass(/text-xxl/);
  expect(await page.locator('.bible-text').evaluate(e => parseFloat(getComputedStyle(e).fontSize))).toBeGreaterThan(24);
  await menu.locator('.aa-theme').click();
  await expect(page.locator('body')).toHaveClass(/theme-dark/);
  await menu.locator('.aa-focus').click();
  await expect(page.locator('header.top')).toBeHidden();
  await expect(page.locator('.bottom-nav')).toBeHidden();
  await expect(page.locator('#aaDetail')).toBeVisible();                  // the way back out
  await page.mouse.click(30, 500);                                         // tapping away closes the menu
  await expect(menu).toHaveCount(0);
  await page.click('#backToChapters');
  await expect(page.locator('.bottom-nav')).toBeVisible();                 // only the reading screens are bare
  await tab(page, 'settings');
  await expect(page.locator('#themeToggleSettings')).toHaveAttribute('aria-checked', 'true');
  await expect(page.locator('#focusModeSetting')).toHaveAttribute('aria-checked', 'true');
  await expect(page.locator('#textSizeTabs [data-size="xxl"]')).toHaveClass(/active/);
});

test('Start over clears only the parts you check', async ({ page }) => {
  await startApp(page);
  await page.evaluate(() => { Storage.markRead('John', 3); Storage.setNotes('John', 3, 'keep me'); Storage.addFriend('Sam', ''); });
  await tab(page, 'settings');
  await expect(page.locator('#resetSelectedBtn')).toBeDisabled();
  await page.check('#resetOptions [data-reset="reading"]');
  await page.click('#resetSelectedBtn');
  await expect.poll(() => page.evaluate(() => Object.keys(Storage.state.progress).length)).toBe(0);
  expect(await page.evaluate(() => Storage.getNotes ? Storage.state.notes['John-3'] : Storage.state.notes['John-3'])).toBe('keep me');
  expect(await page.evaluate(() => Storage.state.friends.length)).toBe(1);
});

test('after the whole Bible, Read it again keeps the finished read-through and its rewards', async ({ page }) => {
  await startApp(page);
  await page.evaluate(() => { BOOKS.forEach(([b, n]) => { for (let c = 1; c <= n; c++) Storage.state.progress[`${b}-${c}`] = true; }); Storage.save(); });
  await tab(page, 'bible');
  await expect(page.locator('.read-again-card')).toContainText('You’ve read the whole Bible');
  await page.click('.read-again-card .read-again-btn');
  await expect(page.locator('#bookList')).toContainText('0 of 1189 chapters read');
  expect(await page.evaluate(() => Storage.state.readThroughs.length)).toBe(1);
  expect(await page.evaluate(() => Habits.isUnlocked(Habits.REWARDS.find(r => r.id === 'scroll'), Storage.state))).toBe(true);
  await tab(page, 'settings');
  await expect(page.locator('#readAgainCard')).toContainText('Read-through 2');
});

test('game cards are readable in dark mode, and messages appear at the top', async ({ page }) => {
  await startApp(page);
  await page.evaluate(() => applyTheme('dark'));
  await tab(page, 'hub');
  const color = await page.locator('.game-card .gc-title').first().evaluate(e => getComputedStyle(e).color);
  const [r, g, b] = color.match(/\d+/g).map(Number);
  expect(r + g + b).toBeGreaterThan(600);                                  // light text on the dark card
  await page.evaluate(() => toast('Hello'));
  const box = await page.locator('#appToast').boundingBox();
  expect(box.y).toBeLessThan(100);
});
