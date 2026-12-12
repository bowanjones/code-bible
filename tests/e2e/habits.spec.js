// The daily habit: the check-in streak, rewards beside your name, the reading goal, and
// the offline download.
const { test, expect, startApp, tab, expectView } = require('./helpers/fixtures');

test('@smoke opening the app counts today, and the Story home shows the streak', async ({ page }) => {
  await startApp(page);
  expect(await page.evaluate(() => Habits.totalDays(Storage.state))).toBe(1);
  await expect(page.locator('#storyStatStreak')).toHaveText('1');
  await expect(page.locator('.profile-card')).toBeVisible();
});

test('a long run of days unlocks badges, titles and colours, which show beside your name', async ({ page }) => {
  await startApp(page);
  await page.evaluate(() => {
    for (let i = 1; i < 40; i++) Storage.state.checkins[Habits.addDays(Habits.dayKey(), -i)] = true;
    Storage.save();
  });
  await page.reload();
  await expect(page.locator('#storyStatStreak')).toHaveText('40');
  await page.click('.profile-edit');
  await expectView(page, 'view-settings');
  await page.fill('#profileName', 'Bowan');
  await page.locator('#profileName').press('Tab');
  await page.locator('#badgeGrid .reward-chip', { hasText: 'Lion' }).click();
  await page.locator('#titleGrid .reward-chip', { hasText: 'Disciple' }).click();
  await page.locator('#colorGrid .reward-chip', { hasText: 'Bronze' }).click();
  await expect(page.locator('#badgeGrid .reward-chip.locked', { hasText: 'Crown' })).toContainText('365 days');
  await page.locator('#badgeGrid .reward-chip', { hasText: 'Crown' }).click();      // locked: just explains
  await expect(page.locator('#appToast')).toContainText('365');
  await tab(page, 'story');
  await expect(page.locator('.profile-name')).toContainText('Bowan');
  await expect(page.locator('.profile-name')).toContainText('40');
  await expect(page.locator('.profile-badge')).toHaveText('\u{1F981}');
  await expect(page.locator('#storyProfile .profile-title')).toHaveText('Disciple');
  await expect(page.locator('#storyProfile .profile-title')).toHaveCSS('color', 'rgb(154, 106, 47)');
});

test('a reading goal: set it, read, and watch the tracker fill', async ({ page }) => {
  await startApp(page);
  await expect(page.locator('#storyGoal .goal-empty')).toBeVisible();
  await page.click('#storyGoal .goal-empty .goal-more');
  await expectView(page, 'view-settings');
  await page.selectOption('#goalType', 'chapters');
  await page.fill('#goalAmount', '2');
  await page.selectOption('#goalPer', 'day');
  await page.click('#goalSaveBtn');
  await expect(page.locator('#goalSettingsTracker .goal-title')).toHaveText('2 chapters a day');
  await page.evaluate(() => { Storage.markRead('Psalms', 23); Storage.markRead('Psalms', 1); });
  // Meeting it is celebrated once, with that day's reward verse.
  await expect(page.locator('#celebrateOverlay')).toContainText('Goal met today!');
  await expect(page.locator('#celebrateOverlay .celebrate-verse')).toContainText('KJV');
  await page.locator('#celebrateOverlay [data-close]').click();
  await page.evaluate(() => Storage.markRead('Psalms', 2));
  await expect(page.locator('#celebrateOverlay')).toHaveCount(0);
  await tab(page, 'story');
  await expect(page.locator('#storyGoal .goal-count')).toHaveText('3 / 2 today');
  await expect(page.locator('#storyGoal .goal-card')).toHaveClass(/met/);
  await expect(page.locator('#storyGoal .goal-met-banner')).toContainText('Goal met today!');   // the home screen shows it too
  await expect(page.locator('#storyGoal .goal-reward')).toBeVisible();
  await expect(page.locator('#storyGoal .goal-day.current')).toHaveClass(/met/);
  // The week runs Sunday to Saturday, with three-letter day names (today shows a check mark: the goal is met).
  await expect(page.locator('#storyGoal .goal-day')).toHaveCount(7);
  await expect(page.locator('#storyGoal .goal-day').first()).toContainText(/Sun|✓/);
  await expect(page.locator('#storyGoal .goal-day').last()).toContainText(/Sat|✓/);
});

test('a days-a-week goal, and reading time counts toward a minutes goal', async ({ page }) => {
  await startApp(page);
  await page.evaluate(() => Storage.setGoal({ type: 'days', amount: 3 }));
  await tab(page, 'story');
  await expect(page.locator('#storyGoal .goal-title')).toHaveText('Read on 3 days a week');
  await page.evaluate(() => { Storage.setGoal({ type: 'minutes', amount: 1, per: 'day' }); Storage.addReadingSeconds(75); });
  await page.locator('#celebrateOverlay [data-close]').click();
  await tab(page, 'story');
  await expect(page.locator('#storyGoal .goal-count')).toHaveText('1 / 1 today');
});

test('Settings > Offline reports what is saved and can save everything', async ({ page }) => {
  test.setTimeout(120_000);
  await startApp(page);
  await tab(page, 'settings');
  await expect(page.locator('#offlineStatus')).toContainText('files saved');
  await page.click('#offlineDownloadBtn');
  await expect(page.locator('#offlineStatus')).toContainText('Done', { timeout: 90_000 });
  const s = await page.evaluate(() => Offline.status());
  expect(s.saved).toBe(s.total);
  expect(s.total).toBeGreaterThan(1189);
  // Switching it off removes the saved copy; switching it on saves it again by itself.
  await expect(page.locator('#offlineAutoSetting')).toHaveAttribute('aria-checked', 'true');
  await page.click('#offlineAutoSetting');
  await expect(page.locator('#offlineAutoSetting')).toHaveAttribute('aria-checked', 'false');
  await expect.poll(() => page.evaluate(async () => (await Offline.status()).saved), { timeout: 20_000 }).toBeLessThan(10);
  await page.evaluate(() => { window.CODE_BIBLE_NO_AUTO_DOWNLOAD = false; });
  await page.click('#offlineAutoSetting');
  await expect.poll(() => page.evaluate(async () => { const st = await Offline.status(); return st.saved === st.total; }), { timeout: 90_000 }).toBe(true);
});

test('going offline shows a reassuring pill, and coming back removes it', async ({ page, context }) => {
  await startApp(page);
  await context.setOffline(true);
  await expect(page.locator('#offlinePill')).toBeVisible();
  await page.evaluate(() => Storage.markRead('John', 3));                       // still saved locally
  await context.setOffline(false);
  await expect(page.locator('#offlinePill')).toHaveCount(0);
  expect(await page.evaluate(() => Storage.state.progress['John-3'])).toBe(true);
});

test('a reward message waits its turn instead of covering what the reader just did', async ({ page }) => {
  await startApp(page);
  await page.evaluate(() => {
    const el = document.getElementById('appToast');
    if (el) el.style.display = 'none';
    toastQueue.length = 0;                     // start from a quiet screen (no start-up reward news waiting)
    toast('Added to your chapter notes.');
    toastWhenFree('New reward unlocked: test. Choose it in Settings.');
  });
  await page.waitForTimeout(1000);
  await expect(page.locator('#appToast')).toHaveText('Added to your chapter notes.');
  await expect(page.locator('#appToast')).toContainText('New reward unlocked', { timeout: 6000 });
});
