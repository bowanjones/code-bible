// Study help: look things up (always available, free) and ask an AI a question (hidden until
// switched on, and only for signed-in readers). The AI function is faked: see FakeSupabase._ask.
const { test, expect, startApp, tab, expectView } = require('./helpers/fixtures');

const PHONE = { width: 390, height: 800 };
const WIDE = { width: 1280, height: 800 };

async function openChapter(page, n = 1) {
  await tab(page, 'bible');
  await page.locator('#bookList .row', { hasText: 'Genesis' }).first().click();
  await page.locator('#chapterList .row').nth(n - 1).click();
  await expectView(page, 'view-detail');
}
async function signIn(page, email) {
  await tab(page, 'settings');
  await page.fill('#authEmail', email);
  await page.click('#authSendBtn');
  await page.fill('#authCode', '123456');
  await page.click('#authVerifyBtn');
  await expect(page.locator('#authEmailShown')).toHaveText(email);
}
const askOn = (page, on = true) => page.evaluate(v => { Cloud.askEnabled = v; }, on);
const V3_TEXT = '3 And God said, Let there be light: and there was light.';

test.describe('look it up', () => {
  test('@smoke Study help opens from the Scripture screen with lookups for the chapter', async ({ page }) => {
    await page.setViewportSize(PHONE);
    await startApp(page);
    await openChapter(page);
    await page.click('#studyHelpOpen');
    await expect(page.locator('#studyModal')).toBeVisible();
    await expect(page.locator('#studyRef')).toHaveText('Genesis 1');
    const links = page.locator('#studyLinks a');
    await expect(links).toHaveCount(6);
    await expect(page.locator('[data-link="google"]')).toHaveAttribute('href', 'https://www.google.com/search?q=Genesis%201%20meaning%20and%20context');
    await expect(page.locator('[data-link="biblehub"]')).toHaveAttribute('href', 'https://biblehub.com/genesis/1.htm');
    for (let i = 0; i < 6; i++) {                                                  // every link opens in a new tab, safely
      await expect(links.nth(i)).toHaveAttribute('target', '_blank');
      await expect(links.nth(i)).toHaveAttribute('rel', /noopener/);
      await expect(links.nth(i)).toHaveAttribute('href', /^https:\/\//);
    }
    await askOn(page, false);
    await page.click('#studyClose'); await page.click('#studyHelpOpen');
    await expect(page.locator('#studyAskBox')).toHaveCount(0);                      // no AI box unless it is switched on
  });

  test('it closes with the button, Escape, or a click outside, and focus returns to where you were', async ({ page }) => {
    await page.setViewportSize(PHONE);
    await startApp(page);
    await openChapter(page);
    for (const how of ['button', 'escape', 'outside']) {
      await page.click('#studyHelpOpen');
      await expect(page.locator('#studyModal')).toBeVisible();
      if (how === 'button') await page.click('#studyClose');
      if (how === 'escape') await page.keyboard.press('Escape');
      if (how === 'outside') await page.mouse.click(5, 5);
      await expect(page.locator('#studyModal')).toBeHidden();
      await expect(page.locator('#studyHelpOpen')).toBeFocused();
    }
  });

  test('selected verses become the lookup: the passage, the reference and the links all follow', async ({ page }) => {
    await page.setViewportSize(PHONE);
    await startApp(page);
    await openChapter(page);
    await page.locator('.verse[data-verse="3"]').click();
    await page.locator('.verse[data-verse="4"]').click();
    await page.click('#noteFabLookup');
    await expect(page.locator('#studyRef')).toHaveText('Genesis 1:3-4');
    await expect(page.locator('.study-quote')).toContainText('And God said, Let there be light');
    await expect(page.locator('.study-quote')).toContainText('And God saw the light');
    await expect(page.locator('[data-link="biblehub"]')).toHaveAttribute('href', 'https://biblehub.com/kjv/genesis/1.htm');
    await expect(page.locator('[data-link="blueletter"]')).toHaveAttribute('href', 'https://www.blueletterbible.org/kjv/gen/1/3/');
    await expect(page.locator('[data-link="biblegateway"]')).toHaveAttribute('href', /search=Genesis%201%3A3-4&version=KJV$/);
    await page.click('#studyClose');
    await page.evaluate(() => { Storage.state.bibleVersion = 'ESV'; });              // the translation actually shown is used
    await page.click('#noteFabLookup');                                              // (only KJV is ready, so KJV)
    await expect(page.locator('[data-link="biblegateway"]')).toHaveAttribute('href', /version=KJV$/);
  });

  test('the search box opens a Google search in a new tab', async ({ page }) => {
    await page.setViewportSize(PHONE);
    await startApp(page);
    await page.evaluate(() => { window.__opened = []; window.open = (...args) => { window.__opened.push(args); return null; }; });
    await openChapter(page);
    await page.click('#studyHelpOpen');
    await page.click('#studySearchBtn');                                             // empty: nothing happens
    expect(await page.evaluate(() => window.__opened)).toEqual([]);
    await page.fill('#studySearchInput', 'who were the Nephilim?');
    await page.click('#studySearchBtn');
    await page.locator('#studySearchInclude').uncheck();                                // or search anything on its own
    await page.fill('#studySearchInput', 'Melchizedek');
    await page.keyboard.press('Enter');
    expect(await page.evaluate(() => window.__opened)).toEqual([
      ['https://www.google.com/search?q=who%20were%20the%20Nephilim%3F%20Genesis%201', '_blank', 'noopener,noreferrer'],   // the chapter is added for you
      ['https://www.google.com/search?q=Melchizedek', '_blank', 'noopener,noreferrer']
    ]);
  });
});

test.describe('ask a question', () => {
  test('signed out, the reader is asked to sign in, and the button takes them to Settings', async ({ newDevice }) => {
    const page = await newDevice('reader');
    await askOn(page);
    await openChapter(page);
    await page.click('#studyHelpOpen');
    await expect(page.locator('#studyAskBox')).toContainText('Sign in to ask questions');
    await expect(page.locator('#studyQuestion')).toHaveCount(0);
    await page.click('#studySignIn');
    await expect(page.locator('#studyModal')).toBeHidden();
    await expectView(page, 'view-settings');
  });

  test('signed in: pick a starting question, ask, read the answer, and add it to your notes', async ({ newDevice, fake }) => {
    const page = await newDevice('reader');
    await signIn(page, 'bo@example.com');
    await askOn(page);
    await openChapter(page);
    await page.locator('.verse[data-verse="3"]').click();
    await page.click('#noteFabLookup');
    await expect(page.locator('#studyChips .study-chip')).toHaveCount(6);
    await page.locator('#studyChips .study-chip').first().click();
    await expect(page.locator('#studyQuestion')).toHaveValue('Explain Genesis 1:3 in simple terms.');
    await expect(page.locator('#studyAskBtn')).toBeEnabled();
    await page.click('#studyAskBtn');

    await expect(page.locator('#studyAnswerText')).toContainText('stand-in answer');
    await expect(page.locator('#studyAnswerText li')).toHaveCount(2);                 // the answer is formatted
    await expect(page.locator('#studyRemaining')).toHaveText('14 questions left today');
    expect(fake.askCalls).toEqual([{ question: 'Explain Genesis 1:3 in simple terms.', reference: 'Genesis 1:3', passage: V3_TEXT.replace('light: and', 'light: and'), version: 'KJV' }]);

    await page.click('#studyToNotes');
    await expect(page.locator('#studyModal')).toBeHidden();
    await expect(page.locator('#appToast')).toContainText('Added to your chapter notes');
    const note = await page.evaluate(() => Storage.state.notes['Genesis-1']);
    expect(note).toContain('> **Question:** Explain Genesis 1:3 in simple terms.');
    expect(note).toContain('stand-in answer');
    expect(note).toContain('AI study helper');
  });

  test('beside the reading, the answer goes into the notes at the cursor', async ({ newDevice }) => {
    const page = await newDevice('reader');
    await page.setViewportSize(WIDE);
    await signIn(page, 'bo@example.com');
    await askOn(page);
    await openChapter(page);
    await page.click('#splitToggleDetail');
    await page.fill('#notesArea', 'Intro\n\nOutro');
    await page.evaluate(() => { const t = document.getElementById('notesArea'); t.focus(); t.setSelectionRange(7, 7); });
    await page.click('#studyHelpOpen');
    await page.fill('#studyQuestion', 'What is the firmament?');
    await page.keyboard.press('Control+Enter');                                       // the keyboard shortcut asks
    await expect(page.locator('#studyAnswerText')).toBeVisible();
    await page.click('#studyToNotes');
    const value = await page.inputValue('#notesArea');
    expect(value.startsWith('Intro\n\n> **Question:** What is the firmament?')).toBe(true);
    expect(value.endsWith('\n\nOutro')).toBe(true);
  });

  test('an empty question is not sent', async ({ newDevice, fake }) => {
    const page = await newDevice('reader');
    await signIn(page, 'bo@example.com');
    await askOn(page);
    await openChapter(page);
    await page.click('#studyHelpOpen');
    await page.click('#studyAskBtn');
    await expect(page.locator('.study-error')).toHaveText('Type a question first.');
    expect(fake.askCalls).toEqual([]);
  });

  test('problems are explained kindly, and the reader can try again', async ({ newDevice, fake }) => {
    const page = await newDevice('reader');
    await signIn(page, 'bo@example.com');
    await askOn(page);
    await openChapter(page);
    await page.click('#studyHelpOpen');
    await page.fill('#studyQuestion', 'Who was Melchizedek?');

    fake.askFail = { status: 503, error: 'Question answering isn\u2019t set up yet.' };
    await page.click('#studyAskBtn');
    await expect(page.locator('.study-error')).toHaveText('Question answering isn\u2019t set up yet.');
    await expect(page.locator('#studyAskBtn')).toBeEnabled();

    fake.askFail = null; fake.askLimit = 1; fake.askUsed = {};
    await page.click('#studyAskBtn');
    await expect(page.locator('#studyAnswerText')).toBeVisible();
    await page.click('#studyAskBtn');                                                 // the second question hits the daily limit
    await expect(page.locator('.study-error')).toContainText('used today\u2019s 1 questions');

    fake.offline = true;
    await page.click('#studyAskBtn');
    await expect(page.locator('.study-error')).toContainText('Couldn\u2019t reach the study helper');
  });

  test('the answer is shown as text only: it can never inject markup', async ({ newDevice, fake }) => {
    const page = await newDevice('reader');
    await signIn(page, 'bo@example.com');
    await askOn(page);
    fake.askAnswer = () => '<img src=x onerror="window.__pwned=1"><script>window.__pwned=2</script> A **bold** point';
    await openChapter(page);
    await page.click('#studyHelpOpen');
    await page.fill('#studyQuestion', 'Anything?');
    await page.click('#studyAskBtn');
    await expect(page.locator('#studyAnswerText strong')).toHaveText('bold');
    await expect(page.locator('#studyAnswerText img')).toHaveCount(0);
    expect(await page.evaluate(() => window.__pwned)).toBeUndefined();
    await page.click('#studyToNotes');                                                // and it is safe in the notes too
    await page.click('#detailTabs [data-tab="notes"]');
    await page.click('[data-nf="preview"]');
    await expect(page.locator('#notesPreview img')).toHaveCount(0);
  });

  test('the reader is told what is sent, and that AI can be wrong', async ({ newDevice }) => {
    const page = await newDevice('reader');
    await signIn(page, 'bo@example.com');
    await askOn(page);
    await openChapter(page);
    await page.click('#studyHelpOpen');
    await expect(page.locator('#studyAskBox')).toContainText('sent to an AI service');
    await expect(page.locator('#studyAskBox')).toContainText('AI can be wrong');
  });
});
