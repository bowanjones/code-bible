// Keeping people reading: progress rings, gentle streaks with rest days, quick goals,
// the end-of-book celebration, the monthly recap, and calendar reminders.
const { test, expect, startApp, tab } = require('./helpers/fixtures');

const STORE = 'bible-companion-v1';
// Saved data from before today, written before the app starts. `days` are offsets from today.
const seed = (page, data) => page.addInitScript(([key, d]) => {
  if (sessionStorage.getItem('seeded')) return;                // only on the first load
  sessionStorage.setItem('seeded', '1');
  const pad = n => String(n).padStart(2, '0');
  const k = n => { const t = new Date(); t.setDate(t.getDate() + n); return `${t.getFullYear()}-${pad(t.getMonth() + 1)}-${pad(t.getDate())}`; };
  const checkins = {};
  (d.days || []).forEach(n => { checkins[k(n)] = true; });
  localStorage.setItem(key, JSON.stringify(Object.assign({ bibleVersion: 'KJV', versionChosen: true, checkins }, d.extra || {})));
}, [STORE, data]);

test('the Bible tab shows a ring per book that fills as chapters are read, and the Story home rings the whole Bible', async ({ page }) => {
  await startApp(page);
  await page.evaluate(() => { ['Ruth-1', 'Ruth-2'].forEach(k => { Storage.state.progress[k] = true; }); Storage.save(); });
  await tab(page, 'bible');
  await expect(page.locator('#bookList .ring[aria-label="Ruth: 2 of 4 chapters read"]')).toBeVisible();
  await expect(page.locator('#bookList .ring[aria-label="Genesis: 0 of 50 chapters read"] .ring-fill')).toHaveCount(0);
  await page.evaluate(() => { ['Ruth-3', 'Ruth-4'].forEach(k => { Storage.state.progress[k] = true; }); Storage.save(); renderLibrary(''); });
  await expect(page.locator('#bookList .ring.full[aria-label="Ruth: 4 of 4 chapters read"] .ring-tick')).toBeVisible();
  await tab(page, 'story');
  await expect(page.locator('#storyStatRing .ring')).toHaveAttribute('aria-label', '4 of 1189 chapters of the Bible read');
});

test('7 days in a row earns a rest day, and a missed day uses it instead of breaking the streak', async ({ page }) => {
  // Opened 8 days running up to two days ago, missed yesterday, back today.
  await seed(page, { days: [-9, -8, -7, -6, -5, -4, -3, -2] });
  await startApp(page);
  await expect(page.locator('#appToast')).toContainText('A rest day covered the time you were away, so your 9-day streak is safe', { timeout: 8000 });
  await expect(page.locator('#storyStatStreak')).toHaveText('9');
  await expect(page.locator('#storyStatRest')).toHaveText('6 more days to earn a rest day');
});

test('a goal can be set in one tap, from 5 minutes to an hour a day', async ({ page }) => {
  await startApp(page);
  await expect(page.locator('#storyGoal [data-preset]')).toHaveText(['5 min', '10 min', '15 min', '30 min', '45 min', '1 hour']);
  await page.click('#storyGoal [data-preset="15"]');
  expect(await page.evaluate(() => Habits.describeGoal(Habits.activeGoal(Storage.state)))).toBe('15 minutes a day');
  await expect(page.locator('#storyGoal .goal-card:not(.goal-empty)')).toBeVisible();
  // Settings has the same quick choices for a minutes goal.
  await tab(page, 'settings');
  await expect(page.locator('#goalPresets [data-preset="15"]')).toHaveClass(/active/);
  await page.click('#goalPresets [data-preset="45"]');
  await expect(page.locator('#goalAmount')).toHaveValue('45');
});

test('finishing a book is celebrated with its numbers and a verse, once', async ({ page }) => {
  await startApp(page);
  await page.evaluate(() => { ['Ruth-1', 'Ruth-2', 'Ruth-3'].forEach(k => { Storage.state.progress[k] = true; }); Storage.save(); });
  await tab(page, 'bible');
  await page.locator('#bookList .row', { hasText: 'Ruth' }).click();
  await page.locator('#chapterList .row').nth(3).click();
  await page.locator('#detailBody .mark-row .toggle').click();
  const card = page.locator('#celebrateOverlay .celebrate-book');
  await expect(card).toBeVisible();
  await expect(card.locator('.celebrate-title')).toHaveText('You finished Ruth!');
  await expect(card.locator('.celebrate-stats')).toContainText('4chapters');
  await expect(card.locator('.celebrate-stats')).toContainText('85verses');
  await expect(card.locator('.celebrate-verse')).toContainText('KJV');
  expect(await page.evaluate(() => document.body.dataset.lastEffect)).toBeTruthy();
  await card.locator('[data-close]').click();
  await expect(page.locator('#celebrateOverlay')).toHaveCount(0);
  await page.locator('#detailBody .mark-row .toggle').click();                       // un-mark, mark again
  await page.locator('#detailBody .mark-row .toggle').click();
  await page.waitForTimeout(600);
  await expect(page.locator('#celebrateOverlay')).toHaveCount(0);
});

test('the monthly recap steps through the month’s numbers and ends on a verse', async ({ page }) => {
  await startApp(page);
  await page.evaluate(() => {
    const k = Habits.dayKey();
    Storage.state.activity[k] = { seconds: 1800, chapters: 4, verses: 120, notes: 2, stops: 3 };
    Storage.state.readOn = { 'John-1': k, 'John-2': k, 'John-3': k, 'Ruth-1': k };
    Storage.save(); renderStoryHome();
  });
  await page.click('#storyRecap .recap-card');
  const recap = page.locator('#celebrateOverlay .recap');
  await expect(recap).toBeVisible();
  await expect(recap.locator('.recap-slide')).toContainText('So far this month');
  await recap.locator('.recap-next').click();
  await expect(recap.locator('.recap-slide')).toContainText('30');
  await expect(recap.locator('.recap-slide')).toContainText('min');
  await recap.locator('.recap-next').click();
  await expect(recap.locator('.recap-slide')).toContainText('120');
  await recap.locator('.recap-next').click();
  await expect(recap.locator('.recap-slide')).toContainText('John');
  await recap.locator('.recap-prev').click();
  await expect(recap.locator('.recap-slide')).toContainText('120');
  for (let i = 0; i < 5; i++) await recap.locator('.recap-next').click();
  await expect(recap.locator('.recap-verse')).toContainText('KJV');
  await recap.locator('.recap-slide [data-close]').click();
  await expect(page.locator('#celebrateOverlay')).toHaveCount(0);
});

test('reminders: pick how often, what time and how long, then add it to a calendar', async ({ page }) => {
  await startApp(page);
  await tab(page, 'settings');
  const box = page.locator('#reminderPicker');
  await expect(box.locator('#reminderSummary')).toHaveText('Every day at 7:00 AM, 15 minutes');
  await box.locator('[data-freq="weekly"]').click();
  await box.locator('[data-weekday="0"]').click();
  await box.locator('#reminderTime').fill('20:30');
  await box.locator('#reminderTime').dispatchEvent('change');
  await box.locator('[data-minutes="30"]').click();
  await expect(box.locator('#reminderSummary')).toHaveText('Every Sunday at 8:30 PM, 30 minutes');
  expect(await page.evaluate(() => Storage.state.reminder.freq)).toBe('weekly');
  await expect(box.locator('#reminderGoogleBtn')).toBeHidden();       // one button until you choose
  await box.locator('#reminderAddBtn').click();
  await expect(box.locator('#reminderGoogleBtn')).toBeVisible();
  const href = await box.locator('#reminderGoogleBtn').getAttribute('href');
  expect(new URL(href).searchParams.get('recur')).toBe('RRULE:FREQ=WEEKLY;BYDAY=SU');
  const [download] = await Promise.all([page.waitForEvent('download'), box.locator('#reminderIcsBtn').click()]);
  expect(download.suggestedFilename()).toBe('code-bible-reminder.ics');
  const ics = require('fs').readFileSync(await download.path(), 'utf8');
  expect(ics).toContain('RRULE:FREQ=WEEKLY;BYDAY=SU');
  expect(ics).toContain('BEGIN:VALARM');
});
