// The Bible tab's book list: Old / New Testament switch and folding sections (both remembered,
// and a search always looks through everything), and the verse bar never hiding the last verses.
const { test, expect, startApp, tab, expectView } = require('./helpers/fixtures');

const PHONE = { width: 390, height: 844 };
const rows = page => page.locator('#bookList .row');

test('switch between the Old and New Testament, fold sections, and search everything', async ({ page }) => {
  await startApp(page);
  await tab(page, 'bible');
  await expect(rows(page)).toHaveCount(66);

  await page.click('[data-testament="nt"]');
  await expect(rows(page)).toHaveCount(27);
  await expect(rows(page).first()).toContainText('Matthew');
  await page.click('[data-testament="ot"]');
  await expect(rows(page)).toHaveCount(39);
  await expect(rows(page).last()).toContainText('Malachi');

  // Fold The Law away: its heading stays (with how much is read), its five books go.
  await page.click('.section-fold[data-section="law"]');
  await expect(rows(page)).toHaveCount(34);
  await expect(page.locator('.section-fold[data-section="law"]')).toHaveAttribute('aria-expanded', 'false');
  await expect(page.locator('.section-fold[data-section="law"] .fold-meta')).toContainText('5 books');

  // Remembered next time.
  await tab(page, 'story'); await tab(page, 'bible');
  await expect(rows(page)).toHaveCount(34);

  // A search still finds a folded book, and New Testament books while on the Old.
  await page.fill('#bookSearch', 'gen');
  await expect(rows(page).filter({ hasText: 'Genesis' })).toHaveCount(1);
  await page.fill('#bookSearch', 'john');
  await expect(rows(page).filter({ hasText: 'John' }).first()).toBeVisible();
  await page.fill('#bookSearch', '');

  // Fold all, then open all.
  await page.click('[data-testament="all"]');
  await page.click('.fold-all');                       // the Law is folded, so this opens everything
  await expect(rows(page)).toHaveCount(66);
  await page.click('.fold-all');
  await expect(rows(page)).toHaveCount(0);
  await page.click('.fold-all');
  await expect(rows(page)).toHaveCount(66);
});

test('on a phone, the last verse can always be scrolled above the verse bar and the Next bar', async ({ page }) => {
  await page.setViewportSize(PHONE);
  await startApp(page);
  await page.click('#storyContinueBtn');
  await expectView(page, 'view-story-read');
  const verses = page.locator('#storyReadBody .verse');
  await expect(verses).toHaveCount(8);
  await verses.last().click();                                          // select the last verse: the bar appears
  await expect(page.locator('#noteFabBar')).toBeVisible();
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  const last = await verses.last().boundingBox();
  const bar = await page.locator('#noteFabBar').boundingBox();
  expect(last.y + last.height).toBeLessThanOrEqual(bar.y);              // fully above the bar
  await verses.last().click();                                          // unselect: the room goes back
  await expect(page.locator('#noteFabBar')).toBeHidden();
  const next = await page.locator('#storyReadNextBtn').boundingBox();
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  const lastAgain = await verses.last().boundingBox();
  expect(lastAgain.y + lastAgain.height).toBeLessThanOrEqual(next.y);   // and above the Next bar
});
