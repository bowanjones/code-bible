// Listening: read-aloud goes verse by verse and highlights each one, with pause, skip, speed and
// stop; and the real-voice link goes to the book's free LibriVox recording. The browser's speech
// engine is replaced by a stand-in that "speaks" instantly, so the test is fast and silent.
const { test, expect, startApp, tab, expectView } = require('./helpers/fixtures');

const fakeSpeech = () => {
  window.__spoken = [];
  window.__auto = false;            // when true, each verse "finishes" by itself
  const synth = {
    speaking: false, _cur: null,
    speak(u) { this._cur = u; window.__spoken.push({ text: u.text, rate: u.rate }); if (window.__auto) setTimeout(() => { if (this._cur === u) { this._cur = null; u.onend && u.onend(); } }, 5); },
    cancel() { this._cur = null; },
    pause() {}, resume() {},
    getVoices() { return [{ name: 'Test Voice', lang: 'en-US', localService: true, default: true }]; }
  };
  Object.defineProperty(window, 'speechSynthesis', { value: synth, configurable: true });
  window.SpeechSynthesisUtterance = function (text) { this.text = text; this.rate = 1; };
  window.__finishVerse = () => { const u = synth._cur; synth._cur = null; if (u && u.onend) u.onend(); };
};

async function openGenesis1(page) {
  await tab(page, 'bible');
  await page.locator('#bookList .row', { hasText: 'Genesis' }).first().click();
  await page.locator('#chapterList .row').first().click();
  await expectView(page, 'view-detail');
  const s = page.locator('#detailTabs [data-tab="scripture"]');
  if (await s.isVisible()) await s.click();
  await expect(page.locator('#detailBody .verse').first()).toBeVisible();
}

test('read aloud: verse by verse with the verse highlighted, pause, skip, speed and stop', async ({ page }) => {
  await page.addInitScript(fakeSpeech);
  await startApp(page);
  await openGenesis1(page);
  const bar = page.locator('#detailBody .listen-bar');
  await bar.locator('[data-la="play"]').click();
  await expect(page.locator('#detailBody .verse.speaking')).toHaveAttribute('data-verse', '1');
  expect((await page.evaluate(() => window.__spoken))[0].text).toMatch(/^In the beginning God created/);
  await expect(bar.locator('[data-la="play"]')).toContainText('Pause');

  await page.evaluate(() => window.__finishVerse());                           // verse 1 done -> verse 2
  await expect(page.locator('#detailBody .verse.speaking')).toHaveAttribute('data-verse', '2');
  await bar.locator('[data-la="next"]').click();
  await expect(page.locator('#detailBody .verse.speaking')).toHaveAttribute('data-verse', '3');
  await bar.locator('[data-la="speed"]').click();
  await expect(bar.locator('[data-la="speed"]')).toContainText('1.25');
  expect((await page.evaluate(() => window.__spoken)).pop().rate).toBe(1.25);  // the verse restarts at the new speed

  await bar.locator('[data-la="play"]').click();                                // pause
  await expect(bar.locator('[data-la="play"]')).toContainText('Resume');
  await bar.locator('[data-la="stop"]').click();
  await expect(page.locator('#detailBody .verse.speaking')).toHaveCount(0);
  await expect(bar.locator('[data-la="play"]')).toContainText('Listen');
  expect(await page.evaluate(() => Storage.state.audio.rate)).toBe(1.25);       // the speed is remembered
});

test('read aloud starts at a selected verse and stops when you leave the page', async ({ page }) => {
  await page.addInitScript(fakeSpeech);
  await startApp(page);
  await openGenesis1(page);
  await page.locator('#detailBody .verse[data-verse="26"]').click();
  await page.locator('#detailBody [data-la="play"]').click();
  await expect(page.locator('#detailBody .verse.speaking')).toHaveAttribute('data-verse', '26');
  await tab(page, 'story');
  expect(await page.evaluate(() => ReadAloud.playing)).toBe(false);
});

test('the Story reading reads only its own verses, to the end', async ({ page }) => {
  await page.addInitScript(fakeSpeech);
  await startApp(page);
  await page.click('#storyContinueBtn');
  await expectView(page, 'view-story-read');
  await page.evaluate(() => { window.__auto = true; });
  await page.locator('#storyReadBody [data-la="play"]').click();
  await expect(page.locator('#appToast')).toContainText('Finished reading');
  expect(await page.evaluate(() => window.__spoken.length)).toBe(8);           // Genesis 1:1-8 only
});

test('the real-voice link goes to the book’s free LibriVox recording', async ({ page }) => {
  await startApp(page);
  await openGenesis1(page);
  const link = page.locator('#detailBody .la-human');
  await expect(link).toHaveAttribute('href', 'https://librivox.org/bible-kjv-01-03-genesis-exodus-and-leviticus/');
  await expect(link).toHaveAttribute('target', '_blank');
});
