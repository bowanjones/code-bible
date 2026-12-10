// Getting around the Bible tab on a phone: turning chapters, going back to the same spot, the
// timeline, and comparing passages.
const { test, expect, startApp, tab, expectView } = require('./helpers/fixtures');

test.beforeEach(async ({ page }) => { await page.setViewportSize({ width: 375, height: 740 }); });

const open = async (page, book, ch) => {
  await tab(page, 'bible');
  await page.locator(`#bookList .row[data-book="${book}"]`).click();
  await page.locator(`#chapterList .row[data-ch="${ch}"]`).click();
  await expect(page.locator('#detailBody .verse').first()).toBeVisible();
};
const swipe = (page, x1, x2, y2 = 400) => page.evaluate(([a, b, y]) => {
  const el = document.querySelector('#detailBody .verse'), at = (x, yy) => new Touch({ identifier: 1, target: el, clientX: x, clientY: yy });
  el.dispatchEvent(new TouchEvent('touchstart', { bubbles: true, touches: [at(a, 400)], changedTouches: [at(a, 400)] }));
  el.dispatchEvent(new TouchEvent('touchend', { bubbles: true, touches: [], changedTouches: [at(b, y)] }));
}, [x1, x2, y2]);
const inView = (page, sel) => page.locator(sel).evaluate(e => { const r = e.getBoundingClientRect(); return r.top >= 0 && r.bottom <= window.innerHeight; });

test('next and previous chapter: arrows at the top and bottom, swipes and keys, across books', async ({ page }) => {
  await startApp(page);
  await open(page, 'Luke', 24);
  const title = page.locator('#detailTitle');
  await page.click('#nextChapterTop');
  await expect(title).toHaveText('John 1');
  await expect(page.locator('#detailBody .chapter-info')).not.toBeEmpty();
  await page.locator('.ch-foot-btn.next').click();
  await expect(title).toHaveText('John 2');
  expect(await page.evaluate(() => window.scrollY)).toBe(0);
  await expect(page.locator('#detailBody .verse').first()).toBeVisible();
  await swipe(page, 300, 120);
  await expect(title).toHaveText('John 3');
  await expect(page.locator('#detailBody .verse').first()).toBeVisible();
  await swipe(page, 120, 300);
  await expect(title).toHaveText('John 2');
  await expect(page.locator('#detailBody .verse').first()).toBeVisible();
  await swipe(page, 300, 200, 100);                                       // mostly up: that's scrolling
  await swipe(page, 5, 250);                                              // from the edge: the phone's own gesture
  await expect(title).toHaveText('John 2');
  await page.keyboard.press('ArrowLeft');
  await expect(title).toHaveText('John 1');
  await page.evaluate(() => goToChapterTab('Genesis', 1, 'scripture'));
  await expect(page.locator('#prevChapterTop')).toBeHidden();
  await page.evaluate(() => goToChapterTab('Revelation', 22, 'scripture'));
  await expect(page.locator('#nextChapterTop')).toBeHidden();
});

test('the back arrow returns to the same spot', async ({ page }) => {
  await startApp(page);
  await tab(page, 'bible');
  await page.locator('#bookList .row[data-book="Luke"]').scrollIntoViewIfNeeded();
  const before = await page.evaluate(() => window.scrollY);
  expect(before).toBeGreaterThan(1000);
  await page.locator('#bookList .row[data-book="Luke"]').click();
  await page.locator('#chapterList .row[data-ch="20"]').click();
  await expectView(page, 'view-detail');
  await page.click('#backToChapters');
  expect(await inView(page, '#chapterList .row[data-ch="20"]')).toBe(true);
  await page.click('#backToLibrary');
  expect(await inView(page, '#bookList .row[data-book="Luke"]')).toBe(true);
  expect(Math.abs(await page.evaluate(() => window.scrollY) - before)).toBeLessThan(5);
  await page.evaluate(() => goToChapterTab('Luke', 24, 'scripture'));       // read on into another book
  await page.click('#nextChapterTop');
  await page.click('#backToChapters');
  await expect(page.locator('#chaptersBookTitle')).toHaveText('John');
  await page.click('#backToLibrary');
  expect(await inView(page, '#bookList .row[data-book="John"]')).toBe(true);
});

test('a chapter opened from the Library goes back to the Library', async ({ page }) => {
  await startApp(page);
  await page.evaluate(() => Storage.addVerseNote('John', 3, [16], 'hello'));
  await tab(page, 'hub');
  await page.click('#hubTabs [data-hubtab="notes"]');
  await page.locator('#notesList [data-do="read"]').click();
  await expect(page.locator('#backLabel')).toHaveText('Library');
  await page.click('#backToChapters');
  await expectView(page, 'view-hub');
  await expect(page.locator('#notesList .note-card')).toHaveCount(1);
});

test('the timeline: sections by date, down to chapters, and back again', async ({ page }) => {
  await startApp(page);
  await tab(page, 'bible');
  await page.click('#bibleModes [data-mode="timeline"]');
  const era = page.locator('.tl-era[data-era="bc1000s"]');
  await expect(era).toContainText('1000s BC');
  await era.locator('.tl-head').click();
  await era.locator('.tl-ch[data-book="Psalms"][data-ch="51"]').click();
  await expect(page.locator('#detailTitle')).toHaveText('Psalms 51');
  await page.click('#backToChapters');
  await expectView(page, 'view-library');
  expect(await inView(page, '.tl-ch[data-book="Psalms"][data-ch="51"]')).toBe(true);
  await page.evaluate(() => { setStoryPath('chronological'); showTab('story'); });
  await expect(page.locator('#storyBookList .book-group-heading').first()).toContainText('BC');
  await page.click('#openTimeline');
  await expect(page.locator('#bibleTimeline')).toBeVisible();
});

test('compare: from the list, from a chapter, and passages you choose', async ({ page }) => {
  await startApp(page);
  await tab(page, 'bible');
  await page.click('#bibleModes [data-mode="compare"]');
  await page.fill('.cmp-filter', 'storm');
  await page.locator('#bibleCompare .cmp-item').first().click();
  await expectView(page, 'view-compare');
  await expect(page.locator('.cmp-col')).toHaveCount(3);
  await expect(page.locator('.cmp-col').first().locator('.cmp-verse')).toHaveCount(5);
  expect(await page.locator('.cmp-text mark').count()).toBeGreaterThan(3);
  await page.click('[data-layout="side"]');
  await expect(page.locator('.cmp-cols')).toHaveClass(/side/);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  await page.click('.cmp-add');
  await page.fill('#vpRef', 'Psalm 107:28-30');
  await page.locator('#versePicker [data-act="0"]').click();
  await expect(page.locator('.cmp-col').last().locator('.cmp-verse')).toHaveCount(3);
  await page.locator('.cmp-ref').last().click();
  await expect(page.locator('#detailTitle')).toHaveText('Psalms 107');
  await page.click('#backToChapters');
  await expect(page.locator('.cmp-col')).toHaveCount(4);
  await page.click('#backFromCompare');
  await expectView(page, 'view-library');

  await page.evaluate(() => goToChapterTab('John', 6, 'scripture'));
  await page.locator('#detailBody .verse[data-verse="19"]').click();
  await page.click('#noteFabCompare');
  await page.locator('#comparePick .cmp-item', { hasText: 'Walking on the water' }).click();
  await expect(page.locator('.cmp-ref').first()).toHaveText('John 6:16-21');
  await page.click('#backFromCompare');
  await expect(page.locator('#detailTitle')).toHaveText('John 6');
  await page.locator('.cmp-also summary').click();
  await expect(page.locator('.cmp-also .cmp-item')).toHaveCount(2);
});
