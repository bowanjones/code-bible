// Notes on a phone: verses inside a note, colours, editing, finding, and saved verses.
const { test, expect, startApp, tab, expectView } = require('./helpers/fixtures');

test.beforeEach(async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 740 });
  await startApp(page);
});
const read = async (page, book, ch) => {
  await page.evaluate(([b, c]) => goToChapterTab(b, c, 'scripture'), [book, ch]);
  await expect(page.locator('#detailBody .verse').first()).toBeVisible();
};
const library = async page => { await tab(page, 'hub'); await page.click('#hubTabs [data-hubtab="notes"]'); };

test('selecting verses: colour them, or cancel with the x', async ({ page }) => {
  await read(page, 'Luke', 1);
  const v = n => page.locator(`#detailBody .verse[data-verse="${n}"]`);
  await v(5).click(); await v(6).click();
  await expect(page.locator('#noteFabLabel')).toHaveText('Verses 5-6');
  const bar = await page.locator('#noteFabBar').boundingBox();
  expect(bar.x >= 0 && bar.x + bar.width <= 375).toBe(true);
  await page.click('#noteFabClear');
  await expect(page.locator('#noteFabBar')).toBeHidden();
  await expect(page.locator('.verse.selected')).toHaveCount(0);
  await v(5).click();
  await page.click('#noteFabBar [data-color="blue"]');
  await expect(v(5)).toHaveClass(/hl-blue/);
  await v(5).click();
  await page.click('#noteFabBtn');
  await expect(page.locator('#noteComposerDots [data-color="blue"]')).toHaveAttribute('aria-pressed', 'true');   // matches the verse
  await page.click('#noteComposerDots [data-color="red"]');
  await page.fill('#noteComposerText', 'Zacharias');
  await page.click('#noteComposerSave');
  await expect(v(5)).toHaveClass(/hl-red/);
  await expect(v(5)).not.toHaveClass(/hl-blue/);
  await v(5).locator('.verse-note-icon').click();
  await page.locator('.note-popover [data-edit]').click();
  await page.click('#noteEditor [data-step="1"]');
  await page.fill('#neText', 'Zacharias and Elisabeth');
  await page.click('#neSave');
  await expect(v(6)).toHaveClass(/hl-red/);
  expect(await page.evaluate(() => Storage.getVerseNotes('Luke', 1)[0])).toMatchObject({ text: 'Zacharias and Elisabeth', verses: [5, 6], color: 'red' });
});

test('a note of my own: verses anywhere in it, coloured words, then found and edited', async ({ page }) => {
  await library(page);
  await page.click('#newNoteBtn');
  await page.fill('#neTitle', 'On hope');
  await page.fill('#neText', 'Before after');
  await page.locator('#neText').evaluate(t => t.setSelectionRange(6, 6));
  await page.click('#noteEditor [data-nt="verse"]');
  await page.fill('#vpRef', 'Romans 15:13');
  await expect(page.locator('#vpPicked')).toHaveText('Romans 15:13');
  await expect(page.locator('.vp-verse[data-v="13"]')).toHaveAttribute('aria-pressed', 'true');
  await page.locator('#versePicker [data-act="0"]').click();
  await expect(page.locator('#neText')).toHaveValue(/^Before\n\n> “Now the God of hope[\s\S]*— Romans 15:13\n\n after$/);
  await page.locator('#neText').evaluate(t => t.setSelectionRange(0, 6));
  await page.click('#noteEditor [data-textcolor="green"]');
  await page.click('#neDots [data-color="purple"]');
  await page.click('#neSave');
  const card = page.locator('#notesList .note-card');
  await expect(card).toHaveClass(/nb-c-purple/);
  await expect(card.locator('.nf-c-green')).toHaveText('Before');
  await page.evaluate(() => Storage.addVerseNote('John', 3, [16], 'love'));
  await library(page);
  await expect(card).toHaveCount(2);
  await page.fill('#noteSearch', 'john 3');
  await expect(card).toHaveCount(1);
  await page.fill('#noteSearch', '');
  await page.click('#noteFilters [data-kind="free"]');
  await expect(card).toHaveCount(1);
  await card.locator('[data-do="edit"]').click();
  await page.fill('#neTitle', 'On joy');
  await page.click('#neSave');
  await expect(card).toContainText('On joy');
  await card.locator('.nf-ref').click();
  await expect(page.locator('#detailTitle')).toHaveText('Romans 15');
  await page.click('#backToChapters');
  await expectView(page, 'view-hub');
  await page.reload();
  await page.waitForFunction(() => document.body.dataset.ready === '1');
  expect(await page.evaluate(() => Storage.allFreeNotes()[0].title)).toBe('On joy');
});

test('the chapter notes box has the same verse and colour buttons, and saves', async ({ page }) => {
  await page.evaluate(() => goToChapterTab('John', 3, 'notes'));
  await page.fill('#notesArea', 'See ');
  await page.click('.nf-mine [data-nt="verse"]');
  await page.locator('.vp-verse[data-v="16"]').click();
  await page.locator('#versePicker [data-act="1"]').click();
  await expect(page.locator('#notesArea')).toHaveValue('See John 3:16');
  expect(await page.evaluate(() => Storage.state.notes['John-3'])).toBe('See John 3:16');
});

test('saved verses: a section, then plus and minus', async ({ page }) => {
  await read(page, 'Romans', 8);
  await page.locator('#detailBody .verse[data-verse="28"]').click();
  await page.click('#noteFabSave');
  await page.fill('#svNew input', 'Hope');
  await page.click('#svNew button');
  await expect(page.locator('.sv-row')).toContainText('Saved here');
  await page.click('.sv-row [data-add="0"]');
  await expect(page.locator('.sv-row')).toContainText('0 saved');
  await page.click('.sv-row [data-add="1"]');
  await page.click('#savedSheet .primary-btn');
  await library(page);
  await page.click('#notebookTabs [data-nb="saved"]');
  const item = page.locator('.sv-item');
  await expect(item).toContainText('And we know that all things work together');
  await item.locator('[data-item="1"]').click();
  await expect(item.locator('b')).toHaveText('Romans 8:28-29');
  await item.locator('[data-item="-1"]').click();
  await expect(item.locator('b')).toHaveText('Romans 8:28');
  await page.click('.sv-section [data-do="add"]');
  await page.fill('#vpRef', 'Psalm 23:1');
  await page.locator('#versePicker [data-act="0"]').click();
  await expect(item).toHaveCount(2);
  await item.first().locator('[data-item="-1"]').click();
  await expect(item).toHaveCount(1);
});

test('closing an unsaved note asks first', async ({ page }) => {
  await library(page);
  await page.click('#newNoteBtn');
  await page.fill('#neText', 'half a thought');
  const asked = new Promise(r => page.once('dialog', d => r(d.message())));
  await page.keyboard.press('Escape');
  expect(await asked).toContain('without saving');
  await expect(page.locator('#noteEditor')).toHaveCount(0);
});
