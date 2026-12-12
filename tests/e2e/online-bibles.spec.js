// The online versions (fetched a chapter at a time, offline version as the stand-in) and the Feedback button.
const { test, expect, startApp, tab } = require('./helpers/fixtures');

const cors = { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*' };
async function fakeBibles(page, { versions = ['ESV', 'NLT'] } = {}) {
  const s = { calls: [], mode: 'ok' };
  await page.addInitScript(() => { window.CODE_BIBLE_ONLINE = true; });
  await page.route(/functions\/v1\/bible/, r => {
    const q = new URL(r.request().url()).searchParams;
    if (q.has('list')) return r.fulfill({ json: { versions }, headers: cors });
    s.calls.push(`${q.get('v')} ${q.get('b')}:${q.get('c')}`);
    if (s.mode === 'down') return r.abort();
    if (s.mode === 'busy') return r.fulfill({ status: 429, json: { error: 'busy' }, headers: cors });
    return r.fulfill({ json: { version: q.get('v'), reference: 'x', copyright: `${q.get('v')} test notice`, verses: [1, 2, 4].map(n => ({ verse: n, text: `${q.get('v')} words ${q.get('c')} number ${n}` })) }, headers: cors });
  });
  return s;
}
const choose = async (page, v) => { await tab(page, 'settings'); await page.locator(`#versionGrid [data-version="${v}"]`).click(); };
const read = (page, b, c) => page.evaluate(([x, y]) => goToChapterTab(x, y, 'scripture'), [b, c]);

test('an online version loads only the chapter that is opened, with its copyright', async ({ page }) => {
  const s = await fakeBibles(page);
  await startApp(page);
  await tab(page, 'settings');
  await expect(page.locator('#versionGrid [data-version="NIV"]')).toBeDisabled();       // no key for it: still "coming soon"
  await choose(page, 'ESV');
  expect(s.calls).toEqual([]);
  await read(page, 'John', 3);
  await expect(page.locator('#detailBody .verse').first()).toContainText('ESV words 3 number 1');
  expect(s.calls).toEqual(['ESV 43:3']);
  await expect(page.locator('#detailMeta')).toContainText('ESV');
  await expect(page.locator('#bibleSourceHint')).toContainText('ESV test notice');
  await expect(page.locator('#bibleSourceHint a')).toHaveAttribute('href', 'https://www.esv.org');
  await expect(page.locator('.version-note')).toContainText('Verse 3 isn’t numbered here');
  await expect(page.locator('.listen-bar')).toContainText('Listening isn’t available for the ESV');
  await page.click('#versionNotice');
  await expect(page.locator('#bibleNotices')).toContainText('Crossway');
  await page.keyboard.press('Escape');

  // Search, quizzes and the offline copy use the version on the device, not 1,189 requests.
  const r = await page.evaluate(async () => {
    const found = await BibleSearch.find('"in the beginning"');
    await ChapterQuiz.generate('Genesis', 1, 3);
    return [found.total > 0, BibleSearch.version, Offline.urlsToSave()[0], StudyHelp.buildAskPayload(VerseNotes.studyContext(), 'what').passage];
  });
  expect(r).toEqual([true, 'KJV', 'versions/KJV/01-Genesis/Chapters/Genesis-1.json', '']);
  expect(s.calls.length).toBe(1);

  // No more than half a book is kept.
  const kept = await page.evaluate(async () => { for (const c of [1, 2, 3, 4]) await Bible.fetchChapter('Ruth', c); return Object.keys(Bible.cache).filter(k => /^Ruth.*ESV/.test(k)).length; });
  expect(kept).toBe(2);
});

test('with no connection or a used-up limit, the offline version is shown and says so', async ({ page }) => {
  const s = await fakeBibles(page);
  await startApp(page);
  await choose(page, 'BSB');
  await choose(page, 'NLT');
  s.mode = 'down';
  await read(page, 'Genesis', 1);
  await expect(page.locator('#versionFallback')).toContainText('The NLT couldn’t load, so this is the BSB.');
  await expect(page.locator('#detailBody .verse')).toHaveCount(31);
  await expect(page.locator('#detailMeta')).toContainText('BSB');
  s.mode = 'busy';
  await page.click('#versionRetry');
  await expect(page.locator('#versionFallback')).toContainText('reached its limit');
  s.mode = 'ok';
  await page.click('#versionRetry');
  await expect(page.locator('#detailBody .verse').first()).toContainText('NLT words');
  await expect(page.locator('#versionFallback')).toHaveCount(0);
  await expect(page.locator('#detailMeta')).toContainText('NLT');
  await expect(page.locator('.listen-bar')).not.toContainText('isn’t available for');    // the NLT allows read-aloud
});

test('feedback can be sent from any screen, and waits on the device when it can’t be sent', async ({ page }) => {
  const sent = [];
  let up = false;
  await page.route(/rpc\/feedback_send/, r => {
    if (r.request().method() === 'OPTIONS') return r.fulfill({ status: 204, headers: cors });
    if (!up) return r.fulfill({ status: 404, json: {}, headers: cors });
    sent.push(r.request().postDataJSON());
    return r.fulfill({ json: 'sent', headers: cors });
  });
  await startApp(page);
  await read(page, 'Genesis', 1);
  await page.click('#feedbackBtn');
  await expect(page.locator('#fbSend')).toBeDisabled();
  await page.click('[data-kind="problem"]');
  await page.fill('#fbBody', 'The button is too small');
  await page.click('#fbSend');
  await expect(page.locator('#feedbackSheet')).toHaveCount(0);
  await expect(page.locator('#appToast')).toContainText('Saved on this device');
  up = true;
  await page.evaluate(() => Feedback.sendWaiting());
  expect(sent.length).toBe(1);
  expect([sent[0].p_kind, sent[0].p_body]).toEqual(['problem', 'The button is too small']);
  expect(sent[0].p_context).toContain('detail Genesis 1 | KJV');
  expect(await page.evaluate(() => Feedback.waiting())).toEqual([]);
  await tab(page, 'settings');
  await page.click('#feedbackSettingsBtn');
  await page.fill('#fbBody', 'Love it');
  await expect(page.locator('#feedbackSheet input')).toHaveCount(0);                     // never asks for an email or phone number
  await page.click('#fbSend');
  await expect(page.locator('#appToast')).toContainText('Thank you');
  expect(sent.map(m => m.p_contact)).toEqual(['', '']);
});
