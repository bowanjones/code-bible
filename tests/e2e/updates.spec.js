// New versions: a phone app on the home screen often just resumes, so the app asks the
// browser to look for a new version whenever it comes back into view (at most once a
// minute), and shows the "new version" bar once one has taken over.
const { test, expect, startApp } = require('./helpers/fixtures');

test('coming back to the app looks for a new version, at most once a minute', async ({ page }) => {
  await startApp(page);
  await page.evaluate(() => {
    window.__checks = 0;
    Offline.registration = { update: () => { window.__checks++; return Promise.resolve(); } };
    Offline.lastUpdateCheck = 0;
  });
  const back = () => page.evaluate(() => document.dispatchEvent(new Event('visibilitychange')));

  await back();
  await expect.poll(() => page.evaluate(() => window.__checks)).toBe(1);
  await back();                                                   // straight away again: no
  await page.evaluate(() => window.dispatchEvent(new Event('focus')));
  expect(await page.evaluate(() => window.__checks)).toBe(1);

  await page.evaluate(() => { Offline.lastUpdateCheck -= Offline.UPDATE_CHECK_GAP; });
  await page.evaluate(() => window.dispatchEvent(new Event('pageshow')));
  await expect.poll(() => page.evaluate(() => window.__checks)).toBe(2);

  // Not while offline, and never an error if the browser can't check.
  expect(await page.evaluate(() => {
    Offline.lastUpdateCheck = 0;
    Object.defineProperty(navigator, 'onLine', { value: false, configurable: true });
    return Offline.checkForUpdate();
  })).toBe(false);
  expect(await page.evaluate(() => {
    Object.defineProperty(navigator, 'onLine', { value: true, configurable: true });
    Offline.registration = { update: () => Promise.reject(new Error('no network')) };
    return Offline.checkForUpdate();
  })).toBe(true);

  await page.evaluate(() => Offline.showUpdateBar());
  await expect(page.locator('#updateBar')).toContainText('A new version of Code Bible is ready');
});
