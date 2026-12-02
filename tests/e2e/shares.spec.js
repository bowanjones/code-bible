// Sending scripture and notes to friends inside the app, and talking about them, played by several
// simulated people at once against the fake backend (which follows the same rules as
// supabase/schema.sql): only accepted friends can send, read and comment.
const { test, expect, tab, expectView } = require('./helpers/fixtures');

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
async function befriend(asker, other, otherName, askerName) {
  await tab(asker, 'friends');
  await asker.fill('#friendUsername', otherName);
  await asker.click('#friendSendBtn');
  await expect(asker.locator('#friendMsg')).toContainText('Request sent');
  await tab(other, 'friends');
  await other.locator(`.friend-card[data-friend="${askerName}"] button`, { hasText: 'Accept' }).click();
  await expect(other.locator('#friendLists')).toContainText(`@${askerName}`);
}
async function openGenesis1(page) {
  await tab(page, 'bible');
  await page.locator('#bookList .row', { hasText: 'Genesis' }).first().click();
  await page.locator('#chapterList .row').first().click();
  await expectView(page, 'view-detail');
  const scripture = page.locator('#detailTabs [data-tab="scripture"]');
  if (await scripture.isVisible()) await scripture.click();
  await expect(page.locator('#detailBody .verse').first()).toBeVisible();
}

test('send a verse to a friend with a comment, talk about it, and see what is new', async ({ newDevice }) => {
  const ann = await newDevice('ann'), bob = await newDevice('bob');
  await signUp(ann, 'ann@example.com', 'ann');
  await signUp(bob, 'bob@example.com', 'bob');
  await befriend(ann, bob, 'bob', 'ann');

  // Ann selects verse 3 while reading and shares it with Bob.
  await openGenesis1(ann);
  await ann.locator('#detailBody .verse[data-verse="3"]').click();
  await ann.click('#noteFabShare');
  await ann.click('#scFriend');
  await expect(ann.locator('.share-compose')).toContainText('Genesis 1:3 KJV');
  await expect(ann.locator('[data-to="bob"]')).toHaveClass(/active/);                   // her only friend is picked for her
  await ann.fill('#shComment', 'This is where it all starts.');
  await ann.click('#shSendBtn');
  await expect(ann.locator('#appToast')).toContainText('Sent to @bob');

  // Bob sees a dot on the Friends tab, and the share with Ann's comment.
  await tab(bob, 'story');
  await bob.evaluate(() => Shares.refreshBadge());
  await expect(bob.locator('.bottom-nav [data-tab="friends"]')).toHaveClass(/has-news/);
  await tab(bob, 'friends');
  const card = bob.locator('.sh-card').first();
  await expect(card).toHaveClass(/unread/);
  await expect(card).toContainText('@ann sent you');
  await expect(card.locator('.sh-ref')).toHaveText('Genesis 1:3 KJV');
  await expect(card.locator('.sh-quote')).toContainText('Let there be light');
  await expect(card.locator('.sh-says')).toContainText('This is where it all starts.');

  // He replies; opening it clears his dot, and his reply shows up as new for Ann.
  await card.locator('[data-act="thread"]').click();
  await expect(card).not.toHaveClass(/unread/);
  await expect(bob.locator('.bottom-nav [data-tab="friends"]')).not.toHaveClass(/has-news/);
  await card.locator('.sh-reply-text').fill('Light before the sun, even.');
  await card.locator('.sh-reply-btn').click();
  await expect(card.locator('.sh-c')).toHaveCount(1);
  await expect(card.locator('[data-act="thread"]')).toHaveText('Comments (1)');

  await tab(ann, 'friends');
  const annCard = ann.locator('.sh-card').first();
  await expect(annCard).toContainText('You → @bob');
  await expect(annCard).toHaveClass(/unread/);
  await annCard.locator('[data-act="thread"]').click();
  await expect(annCard.locator('.sh-c')).toContainText('Light before the sun, even.');

  // "Open in Bible" goes to the verse.
  await card.locator('[data-act="open"]').click();
  await expectView(bob, 'view-detail');
  await expect(bob.locator('#detailTitle')).toHaveText('Genesis 1');
});

test('notes can be sent to a friend from PDF & share', async ({ newDevice }) => {
  const ann = await newDevice('ann'), bob = await newDevice('bob');
  await signUp(ann, 'ann@example.com', 'ann');
  await signUp(bob, 'bob@example.com', 'bob');
  await befriend(ann, bob, 'bob', 'ann');
  await openGenesis1(ann);
  await ann.click('#detailTabs [data-tab="notes"]');
  await ann.fill('#notesArea', '# Day one\n\nGod brings order out of chaos.');
  await ann.click('[data-nf="print"]');
  await ann.click('#exFriend');
  await ann.click('#shSendBtn');
  await expect(ann.locator('#appToast')).toContainText('Sent to @bob');
  await tab(bob, 'friends');
  const card = bob.locator('.sh-card').first();
  await expect(card.locator('.sh-ref')).toContainText('Genesis 1 notes');
  await expect(card.locator('.sh-note h3')).toHaveText('Day one');              // shown formatted
  await expect(card.locator('.sh-note')).toContainText('order out of chaos');
});

test('only friends can share, and hiding or unfriending takes it away', async ({ newDevice, fake }) => {
  const ann = await newDevice('ann'), bob = await newDevice('bob'), cat = await newDevice('cat');
  await signUp(ann, 'ann@example.com', 'ann'); await signUp(bob, 'bob@example.com', 'bob'); await signUp(cat, 'cat@example.com', 'cat');

  // Cat isn't Ann's friend: the database refuses, and Cat sees nothing of Ann's.
  const refused = await cat.evaluate(() => Shares.send('ann', { kind: 'scripture', book: 'John', chapter: 3, verse: 16, ref: 'John 3:16 KJV', passage: 'For God so loved the world' }, 'hi'));
  expect(refused.text).toContain('aren’t friends');
  expect(fake.shares).toEqual([]);

  await befriend(ann, bob, 'bob', 'ann');
  const sent = await ann.evaluate(() => Shares.send('bob', { kind: 'scripture', book: 'John', chapter: 3, verse: 16, ref: 'John 3:16 KJV', passage: 'For God so loved the world' }, ''));
  expect(sent.text).toBe('Sent to @bob.');
  expect(await cat.evaluate(() => Shares.loadInbox())).toEqual([]);

  // Ann hides it: gone for her, still there for Bob. When Bob hides it too, it's deleted.
  await tab(ann, 'friends');
  await ann.locator('.sh-card [data-act="hide"]').click();                            // the confirm box is accepted
  await expect(ann.locator('.sh-card')).toHaveCount(0);
  expect(await bob.evaluate(async () => (await Shares.loadInbox()).length)).toBe(1);
  await bob.evaluate(id => Cloud.client.rpc('share_hide', { p_share_id: id }), fake.shares[0].id);
  expect(fake.shares).toEqual([]);

  // A share disappears for both if they stop being friends.
  await ann.evaluate(() => Shares.send('bob', { kind: 'scripture', book: 'John', chapter: 1, verse: 1, ref: 'John 1:1 KJV', passage: 'In the beginning was the Word' }, ''));
  expect(await bob.evaluate(async () => (await Shares.loadInbox()).length)).toBe(1);
  await tab(bob, 'friends');
  await bob.locator('.friend-card[data-friend="ann"] button', { hasText: 'Remove' }).click();
  await expect(bob.locator('.friend-card[data-friend="ann"]')).toHaveCount(0);
  expect(await bob.evaluate(async () => (await Shares.loadInbox()).length)).toBe(0);
});

test('without friends, sending says what to do first', async ({ newDevice }) => {
  const solo = await newDevice('solo');
  await openGenesis1(solo);
  await solo.locator('#detailBody .verse[data-verse="1"]').click();
  await solo.click('#noteFabShare');
  await solo.click('#scFriend');
  await expect(solo.locator('.share-compose')).toContainText('Sign in');
  await solo.click('#shGoFriends');
  await expectView(solo, 'view-friends');
  await signUp(solo, 'solo@example.com', 'solo');
  await openGenesis1(solo);
  await solo.locator('#detailBody .verse[data-verse="1"]').click();
  await solo.click('#noteFabShare');
  await solo.click('#scFriend');
  await expect(solo.locator('.share-compose')).toContainText('Add a friend first');
});
