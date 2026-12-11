// Chapter notes and the side-by-side layout: reading and notes together on a wide screen
// (a computer, or a phone turned sideways), quoting verses into the notes, formatting, printing.
const { test, expect, startApp, tab, expectView } = require('./helpers/fixtures');

const WIDE = { width: 1280, height: 800 };
const PHONE_SIDEWAYS = { width: 844, height: 390 };
const PHONE_UPRIGHT = { width: 390, height: 800 };

async function openChapter(page, n = 1) {
  await tab(page, 'bible');
  await page.locator('#bookList .row', { hasText: 'Genesis' }).first().click();
  await page.locator('#chapterList .row').nth(n - 1).click();
  await expectView(page, 'view-detail');
}
async function boot(page, size) { await page.setViewportSize(size); await startApp(page); }
const noteText = page => page.evaluate(() => Storage.state.notes['Genesis-1']);
const V3 = '> \u201cAnd God said, Let there be light: and there was light.\u201d \u2014 Genesis 1:3';

test.describe('side by side', () => {
  test('@smoke the switch appears on a wide window and not on a narrow one', async ({ page }) => {
    await boot(page, PHONE_UPRIGHT);
    await openChapter(page);
    await expect(page.locator('#splitToggleDetail')).toBeHidden();
    await page.setViewportSize(WIDE);
    await expect(page.locator('#splitToggleDetail')).toBeVisible();
  });

  for (const [name, size] of [['a computer screen', WIDE], ['a phone turned sideways', PHONE_SIDEWAYS]]) {
    test(`${name}: the reading and the notes sit next to each other, and the choice is remembered`, async ({ page }) => {
      await boot(page, size);
      await openChapter(page);
      await expect(page.locator('#notesArea')).toBeHidden();                      // single column until switched on
      await page.click('#splitToggleDetail');
      await expect(page.locator('#splitToggleDetail')).toHaveAttribute('aria-pressed', 'true');
      await expect(page.locator('.bible-text')).toBeVisible();
      await expect(page.locator('#notesArea')).toBeVisible();
      const reading = await page.locator('.split-left').boundingBox();
      const notes = await page.locator('.split-right').boundingBox();
      expect(reading.x + reading.width, 'the reading ends before the notes begin').toBeLessThanOrEqual(notes.x + 1);
      expect(Math.abs(reading.y - notes.y), 'they start level with each other').toBeLessThan(40);
      await expect(page.locator('#detailTabs [data-tab="notes"]')).toBeHidden();     // the Notes tab is redundant now
      expect(await page.evaluate(() => Storage.state.splitView)).toBe(true);

      await page.reload();
      await openChapter(page);
      await expect(page.locator('#notesArea')).toBeVisible();                         // still on after a reload
      await expect(page.locator('#splitToggleDetail')).toHaveAttribute('aria-pressed', 'true');

      await page.click('#splitToggleDetail');                                          // and it can be turned off again
      await expect(page.locator('#notesArea')).toBeHidden();
      await expect(page.locator('#detailTabs [data-tab="notes"]')).toBeVisible();
    });
  }

  test('the Settings switch turns it on, and says plainly when the window is too narrow', async ({ page }) => {
    await boot(page, PHONE_UPRIGHT);
    await tab(page, 'settings');
    await expect(page.locator('#splitSettingHint')).toContainText('narrower than 800');
    await page.setViewportSize(WIDE);
    await expect(page.locator('#splitSettingHint')).toContainText('Off.');             // the note updates as the window grows
    await page.click('#splitSetting');
    await expect(page.locator('#splitSetting')).toHaveAttribute('aria-pressed', 'true');
    await expect(page.locator('#splitSettingHint')).toContainText('On.');
    await openChapter(page);
    await expect(page.locator('#notesArea')).toBeVisible();                              // beside the reading, with no extra click
    await expect(page.locator('#splitToggleDetail')).toHaveAttribute('aria-pressed', 'true');
    await tab(page, 'settings');
    await page.click('#splitSetting');                                                   // and it turns off again
    await openChapter(page);
    await expect(page.locator('#notesArea')).toBeHidden();
  });

  test('a narrow screen always uses one column, and widening the window switches it on live', async ({ page }) => {
    await boot(page, WIDE);
    await openChapter(page);
    await page.click('#splitToggleDetail');
    await expect(page.locator('#notesArea')).toBeVisible();
    await page.setViewportSize(PHONE_UPRIGHT);                                          // the setting stays on, but there is no room
    await expect(page.locator('#notesArea')).toBeHidden();
    await expect(page.locator('#detailTabs [data-tab="notes"]')).toBeVisible();
    expect(await page.evaluate(() => Storage.state.splitView)).toBe(true);
    await page.setViewportSize(WIDE);
    await expect(page.locator('#notesArea')).toBeVisible();                             // back beside the reading, no click needed
  });

  test('the Story reading screen has it too, with the devotional on the left and notes on the right', async ({ page }) => {
    await boot(page, WIDE);
    await page.click('#storyContinueBtn');
    await expectView(page, 'view-story-read');
    await page.click('#splitToggleRead');
    await expect(page.locator('#storyReadBody .verse').first()).toBeVisible();
    await expect(page.locator('#notesArea')).toBeVisible();
    await expect(page.locator('#storyReadTabs [data-tab="notes"]')).toBeHidden();
    await page.click('#storyReadTabs [data-tab="devotional"]');
    await expect(page.locator('#storyReadBody .devotional-reflection')).toBeVisible();
    await expect(page.locator('#notesArea')).toBeVisible();                              // the notes stay put
    await page.click('#storyReadTabs [data-tab="scripture"]');
    await page.locator('.verse[data-verse="3"]').click();
    await page.click('#noteFabQuote');
    await expect(page.locator('#notesArea')).toHaveValue(new RegExp(V3.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')));
  });

  test('recap stops have no side-by-side switch, because there is nothing to take notes beside', async ({ page }) => {
    await boot(page, WIDE);
    await page.evaluate(() => runBeatAction(STORY_ARCS[0].beats.find(b => b.type === 'summary')));
    await expectView(page, 'view-story-read');
    await expect(page.locator('#splitRowRead')).toBeHidden();
  });
});

test.describe('adding verses to the notes', () => {
  test('Add to notes quotes the selected verse into the notes box', async ({ page }) => {
    await boot(page, WIDE);
    await openChapter(page);
    await page.click('#splitToggleDetail');
    await page.fill('#notesArea', '');
    await page.locator('.verse[data-verse="3"]').click();
    await expect(page.locator('#noteFabQuote')).toBeVisible();
    await page.click('#noteFabQuote');
    await expect(page.locator('#notesArea')).toHaveValue(V3 + '\n\n');
    expect(await noteText(page)).toBe(V3 + '\n\n');                                      // saved, not just shown
    await expect(page.locator('.verse.selected')).toHaveCount(0);                        // the selection clears
  });

  test('it goes in at the cursor, between what you already wrote', async ({ page }) => {
    await boot(page, WIDE);
    await openChapter(page);
    await page.click('#splitToggleDetail');
    await page.fill('#notesArea', 'Intro\n\nOutro');
    await page.evaluate(() => { const t = document.getElementById('notesArea'); t.focus(); t.setSelectionRange(7, 7); });
    await page.locator('.verse[data-verse="4"]').click();
    await page.click('#noteFabQuote');
    const v4 = '> \u201cAnd God saw the light, that it was good: and God divided the light from the darkness.\u201d \u2014 Genesis 1:4';
    await expect(page.locator('#notesArea')).toHaveValue(`Intro\n\n${v4}\n\nOutro`);
  });

  test('neighbouring verses become one quote with a range; separate verses become separate quotes', async ({ page }) => {
    await boot(page, WIDE);
    await openChapter(page);
    await page.click('#splitToggleDetail');
    await page.fill('#notesArea', '');
    await page.locator('.verse[data-verse="3"]').click();
    await page.locator('.verse[data-verse="4"]').click();
    await page.click('#noteFabQuote');
    expect(await noteText(page)).toContain('Genesis 1:3-4');
    await page.fill('#notesArea', '');
    await page.locator('.verse[data-verse="3"]').click();
    await page.locator('.verse[data-verse="7"]').click();
    await page.click('#noteFabQuote');
    const t = await noteText(page);
    expect(t).toContain('Genesis 1:3');
    expect(t).toContain('Genesis 1:7');
    expect(t.split('\n\n').filter(p => p.startsWith('>'))).toHaveLength(2);
  });

  test('on a narrow screen it adds to the end of the chapter notes and says so', async ({ page }) => {
    await boot(page, PHONE_UPRIGHT);
    await openChapter(page);
    await page.evaluate(() => Storage.setNotes('Genesis', 1, 'My first thought'));
    await page.click('#detailTabs [data-tab="scripture"]');
    await page.locator('.verse[data-verse="3"]').click();
    await page.click('#noteFabQuote');
    await expect(page.locator('#appToast')).toContainText('Added to your chapter notes');
    expect(await noteText(page)).toBe('My first thought\n\n' + V3 + '\n\n');
    await page.click('#detailTabs [data-tab="notes"]');
    await expect(page.locator('#notesArea')).toHaveValue('My first thought\n\n' + V3 + '\n\n');
  });
});

test.describe('formatting, preview and printing', () => {
  test('the toolbar inserts headings, bullets, dividers and page breaks, and Preview shows them', async ({ page }) => {
    await boot(page, WIDE);
    await openChapter(page);
    await page.click('#splitToggleDetail');
    await page.fill('#notesArea', '');
    await page.click('[data-nf="heading"]');
    await expect(page.locator('#notesArea')).toHaveValue('## ');
    await page.keyboard.type('Light');
    await page.click('[data-nf="divider"]');
    await page.click('[data-nf="pagebreak"]');
    await page.click('[data-nf="bullet"]');
    await page.keyboard.type('God speaks');
    await expect(page.locator('#notesArea')).toHaveValue('## Light\n\n---\n\n===page===\n\n- God speaks');
    expect(await noteText(page)).toBe('## Light\n\n---\n\n===page===\n\n- God speaks');

    await page.click('[data-nf="preview"]');
    const preview = page.locator('#notesPreview');
    await expect(preview).toBeVisible();
    await expect(page.locator('#notesArea')).toBeHidden();
    await expect(preview.locator('h4.nf-h2')).toHaveText('Light');
    await expect(preview.locator('hr.nf-rule')).toHaveCount(1);
    await expect(preview.locator('.nf-pagebreak')).toHaveCount(1);
    await expect(preview.locator('ul li')).toHaveText('God speaks');
    await page.click('[data-nf="preview"]');                                              // back to editing, nothing lost
    await expect(page.locator('#notesArea')).toBeVisible();
    await expect(page.locator('#notesArea')).toHaveValue('## Light\n\n---\n\n===page===\n\n- God speaks');
  });

  test('a note can never break the page or run script, in the editor or the preview', async ({ page }) => {
    await boot(page, WIDE);
    await page.evaluate(() => Storage.setNotes('Genesis', 1, '</textarea><img src=x onerror="window.__pwned=1"><script>window.__pwned=2</script>'));
    await openChapter(page);
    await page.click('#splitToggleDetail');
    await expect(page.locator('#notesArea')).toHaveValue('</textarea><img src=x onerror="window.__pwned=1"><script>window.__pwned=2</script>');
    await page.click('[data-nf="preview"]');
    await expect(page.locator('#notesPreview img')).toHaveCount(0);
    expect(await page.evaluate(() => window.__pwned)).toBeUndefined();
  });

  test('Print builds a printable page with real page breaks, then cleans up', async ({ page }) => {
    await boot(page, WIDE);
    await page.evaluate(() => { window.__printed = null; window.print = () => {
      const area = document.getElementById('printArea');
      window.__printed = { title: area.querySelector('.nf-print-title').textContent, breaks: area.querySelectorAll('.nf-pagebreak').length,
        text: area.textContent, bodyClass: document.body.classList.contains('printing-notes') };
    }; });
    await openChapter(page);
    await page.click('#splitToggleDetail');
    await page.fill('#notesArea', 'Hello\n\n===page===\n\nWorld');
    await page.click('[data-nf="print"]');                                     // "PDF & share"
    await page.click('#exPrint');
    const printed = await page.evaluate(() => window.__printed);
    expect(printed.title).toBe('Genesis 1 \u2014 my notes');
    expect(printed.breaks).toBe(1);
    expect(printed.text).toContain('Hello');
    expect(printed.text).toContain('World');
    expect(printed.bodyClass).toBe(true);
    await page.evaluate(() => window.dispatchEvent(new Event('afterprint')));
    await expect(page.locator('#printArea')).toHaveCount(0);
    expect(await page.evaluate(() => document.body.classList.contains('printing-notes'))).toBe(false);
  });

  test('notes can be saved as a PDF file, and the text size buttons change the notes too', async ({ page }) => {
    await boot(page, WIDE);
    await openChapter(page);
    await page.click('#splitToggleDetail');
    await page.fill('#notesArea', '# My thoughts\n\nLet there be light.\n\n===page===\n\nPage two');
    await page.click('[data-nf="print"]');
    const [download] = await Promise.all([page.waitForEvent('download'), page.click('#exSave')]);
    expect(download.suggestedFilename()).toBe('genesis-1-notes.pdf');
    const pdf = require('fs').readFileSync(await download.path(), 'latin1');
    expect(pdf.startsWith('%PDF-1.4')).toBe(true);
    expect((pdf.match(/\/Type \/Page /g) || []).length).toBe(2);               // the page break made a second page
    const size = () => page.evaluate(() => parseFloat(getComputedStyle(document.getElementById('notesArea')).fontSize));
    const before = await size();
    await page.click('[data-nf="bigger"]');
    expect(await size()).toBeGreaterThan(before);
  });

  test('the Library shows chapter notes as clean text, without the formatting marks', async ({ page }) => {
    await boot(page, PHONE_UPRIGHT);
    await page.evaluate(() => Storage.setNotes('Exodus', 3, '## The burning bush\n\n- God calls Moses\n\n> \u201cI AM THAT I AM\u201d \u2014 Exodus 3:14'));
    await tab(page, 'hub');
    await page.click('#hubTabs [data-hubtab="notes"]');
    const card = page.locator('#notesList .note-card', { hasText: 'burning bush' });
    await expect(card).toContainText('The burning bush');
    await expect(card.locator('li')).toHaveText('God calls Moses');
    await expect(card).not.toContainText('##');
    await expect(card).not.toContainText('> ');
  });
});
