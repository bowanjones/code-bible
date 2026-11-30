// Reading plans: start one, follow it day by day, build your own, and read one together with
// others through an invite link (against the fake backend, which follows supabase/schema.sql).
const { test, expect, startApp, tab } = require('./helpers/fixtures');

const openPlans = async page => { await tab(page, 'hub'); await page.click('#hubTabs [data-hubtab="plans"]'); };

async function signUp(page, email, username) {
  await tab(page, 'settings');
  await page.fill('#authEmail', email);
  await page.click('#authSendBtn');
  await page.fill('#authCode', '123456');
  await page.click('#authVerifyBtn');
  await expect(page.locator('#authEmailShown')).toHaveText(email);
  await page.fill('#authUsername', username);
  await page.click('#authSaveUsernameBtn');
  await expect(page.locator('#accountBody')).toContainText('Username saved');
}

test('start a topical study, read today’s chapter, and tick days off from the plan or the Story home', async ({ page }) => {
  await startApp(page);
  await openPlans(page);
  await page.click('#hubPlans [data-study="jesus"]');
  await expect(page.locator('#hubPlans h2')).toHaveText('Who is Jesus?');
  await expect(page.locator('#hubPlans .plan-day')).toHaveCount(7);
  await expect(page.locator('#hubPlans .plan-day.next')).toContainText('Day 1 John 1');
  await page.locator('#hubPlans .plan-day.next [data-read="John|1"]').click();
  await expect(page.locator('#detailTitle')).toHaveText('John 1');
  await openPlans(page);                                                    // back where you were: the plan
  await expect(page.locator('#hubPlans h2')).toHaveText('Who is Jesus?');
  await page.click('#hubPlans [data-toggle="0"]');
  await expect(page.locator('#hubPlans .plan-head')).toContainText('1 of 7 days');
  await expect(page.locator('#hubPlans .plan-day.next')).toContainText('John 6');
  // The Story home shows what's next, and can tick it off.
  await tab(page, 'story');
  await expect(page.locator('#storyPlan .plan-today-day')).toHaveText('Day 2 of 7');
  await expect(page.locator('#storyPlan .plan-today-reading')).toHaveText('John 6');
  await page.click('#storyPlan [data-done]');
  await expect(page.locator('#storyPlan .plan-today-day')).toHaveText('Day 3 of 7');
  expect(await page.evaluate(() => Object.keys(Plans.current(Storage.state).done).sort())).toEqual(['0', '1']);
});

test('ready-made plans, and building your own from books or day by day', async ({ page }) => {
  await startApp(page);
  await openPlans(page);
  await page.click('#hubPlans [data-template="psalms-30"]');
  await expect(page.locator('#hubPlans .plan-day')).toHaveCount(30);
  await expect(page.locator('#hubPlans .plan-day').first()).toContainText('Psalms 1–5');
  await page.click('#hubPlans [data-back]');

  await page.click('#hubPlans [data-make="books"]');
  await page.locator('#hubPlans [data-book="Ruth"]').click();
  await page.locator('#hubPlans [data-book="Jonah"]').click();
  await page.locator('#hubPlans [data-days="7"]').click();
  await expect(page.locator('#hubPlans .reminder-summary')).toContainText('8 chapters');
  await page.click('#planCreateBtn');
  await expect(page.locator('#hubPlans h2')).toHaveText('2 books in 7 days');
  await expect(page.locator('#hubPlans .plan-day')).toHaveCount(7);
  await page.click('#hubPlans [data-back]');

  await page.click('#hubPlans [data-make="manual"]');
  await page.fill('#planTitle', 'Creation week');
  const day1 = page.locator('#hubPlans [data-mday="0"]');
  await day1.locator('[data-book-sel]').selectOption('Genesis');
  await day1.locator('[data-to]').fill('2');
  await day1.locator('[data-add]').click();
  await page.click('#manualAddDay');
  const day2 = page.locator('#hubPlans [data-mday="1"]');
  await day2.locator('[data-book-sel]').selectOption('Psalms');
  await day2.locator('[data-from]').fill('104');
  await day2.locator('[data-to]').fill('104');
  await day2.locator('[data-add]').click();
  await page.click('#manualSave');
  await expect(page.locator('#hubPlans h2')).toHaveText('Creation week');
  await expect(page.locator('#hubPlans .plan-day-head')).toHaveText(['Day 1 Genesis 1–2', 'Day 2 Psalms 104']);
  await page.click('#hubPlans [data-back]');
  await expect(page.locator('#hubPlans .plan-card:not(.plan-template)')).toHaveCount(3);
});

test('read a plan together: share a link, join it, see each other’s progress, and comment on a day', async ({ newDevice }) => {
  const ann = await newDevice('ann'), bob = await newDevice('bob');
  await signUp(ann, 'ann@example.com', 'ann');
  await signUp(bob, 'bob@example.com', 'bob');

  await openPlans(ann);
  await ann.click('#hubPlans [data-study="courage"]');
  await ann.click('#hubPlans [data-share-plan]');
  await expect(ann.locator('#planMembers')).toContainText('You');
  const code = await ann.evaluate(() => Plans.current(Storage.state).shared.code);
  expect(code).toMatch(/^[a-f0-9]{16}$/);

  // Bob opens the invite link and joins.
  await bob.goto('/index.html?plan=' + code);
  await expect(bob.locator('#planInvite')).toBeVisible();
  await expect(bob.locator('#planInviteInfo')).toContainText('“Courage” from @ann: 6 days');
  await bob.click('#planInvite [data-join]');
  await expect(bob.locator('#hubPlans h2')).toHaveText('Courage');
  await expect(bob.locator('#planTogether')).toContainText('Shared by @ann');
  await bob.click('#hubPlans [data-toggle="0"]');
  await expect(bob.locator('#planMembers [data-member="bob"]')).toContainText('1 of 6 days');

  // Ann sees Bob's progress.
  await tab(ann, 'story'); await openPlans(ann);                            // back on the plan she shared
  await expect(ann.locator('#hubPlans h2')).toHaveText('Courage');
  await expect(ann.locator('#planMembers [data-member="bob"]')).toContainText('1 of 6 days');
  await expect(ann.locator('#planMembers [data-member="ann"]')).toContainText('You');

  // Bob comments on day 1; Ann reads it and replies.
  await bob.click('#hubPlans [data-open="0"]');
  await bob.fill('#planCommentInput', 'Be strong and of a good courage: needed that today.');
  await bob.click('#planCommentBtn');
  await expect(bob.locator('#planComments .plan-comment')).toContainText('You Be strong and of a good courage');
  await ann.click('#hubPlans [data-open="0"]');
  await expect(ann.locator('#planComments .plan-comment')).toContainText('@bob Be strong');
  await ann.fill('#planCommentInput', 'Same here!');
  await ann.click('#planCommentBtn');
  await expect(ann.locator('#planComments .plan-comment')).toHaveCount(2);
});

test('an invite link waits while you sign in', async ({ newDevice }) => {
  const ann = await newDevice('ann'), cat = await newDevice('cat');
  await signUp(ann, 'ann@example.com', 'ann');
  await openPlans(ann);
  await ann.click('#hubPlans [data-study="love"]');
  await ann.click('#hubPlans [data-share-plan]');
  await expect(ann.locator('#planMembers')).toContainText('You');
  const code = await ann.evaluate(() => Plans.current(Storage.state).shared.code);
  await cat.goto('/index.html?plan=' + code);
  await expect(cat.locator('#hubPlans .plan-invite')).toContainText('Sign in and choose a username');
  await expect(cat).toHaveURL(/index\.html$/);                                  // the code is tidied out of the address
  await signUp(cat, 'cat@example.com', 'cat');
  await openPlans(cat);
  await cat.click('#planInvite [data-join]');
  await expect(cat.locator('#hubPlans h2')).toHaveText('Love');
});
