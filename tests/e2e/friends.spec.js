// Friends and shared notes, played by several simulated people at once against the fake backend
// (which follows the same rules as supabase/schema.sql). The point: notes are PRIVATE unless the
// owner chooses Friends for a chapter, and then only accepted friends can read them.
const { test, expect, tab, expectView } = require('./helpers/fixtures');

const WIDE = { width: 1280, height: 800 };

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
async function openChapterNotes(page, n = 1) {
  await tab(page, 'bible');
  await page.locator('#bookList .row', { hasText: 'Genesis' }).first().click();
  await page.locator('#chapterList .row').nth(n - 1).click();
  await expectView(page, 'view-detail');
  const notesTab = page.locator('#detailTabs [data-tab="notes"]');
  if (await notesTab.isVisible()) await notesTab.click();
}
async function befriend(asker, askerName, other, otherName) {
  await tab(asker, 'friends');
  await asker.fill('#friendUsername', otherName);
  await asker.click('#friendSendBtn');
  await expect(asker.locator('#friendMsg')).toContainText('Request sent');
  await tab(other, 'friends');
  await other.locator(`.friend-card[data-friend="${askerName}"] button`, { hasText: 'Accept' }).click();
  await expect(other.locator('#friendLists')).toContainText(`@${askerName}`);
}
const friendsNotes = page => page.locator('#nfFriends');
const showFriendsNotes = async page => { await page.click('[data-nftab="friends"]'); };

test.describe('adding friends', () => {
  test('send a request, accept it, and both of you see each other', async ({ newDevice }) => {
    const ann = await newDevice('ann'), bob = await newDevice('bob');
    await signUp(ann, 'ann@example.com', 'ann');
    await signUp(bob, 'bob@example.com', 'bob');

    await tab(ann, 'friends');
    await ann.fill('#friendUsername', 'BOB');                                         // capital letters do not matter
    await ann.click('#friendSendBtn');
    await expect(ann.locator('#friendMsg')).toContainText('Request sent to @BOB');
    await expect(ann.locator('#friendLists')).toContainText('Waiting for them to accept');
    await expect(ann.locator('.friend-card[data-friend="bob"]')).toBeVisible();

    await tab(bob, 'friends');
    await expect(bob.locator('#friendLists')).toContainText('Requests for you');
    await bob.locator('.friend-card[data-friend="ann"] button', { hasText: 'Accept' }).click();
    await expect(bob.locator('#friendLists')).toContainText('Your friends');
    await expect(bob.locator('#friendMsg')).toContainText('now friends');

    await tab(ann, 'story'); await tab(ann, 'friends');                               // ann sees it next time she looks
    await expect(ann.locator('#friendLists')).toContainText('Your friends');
    await expect(ann.locator('.friend-card[data-friend="bob"]')).toBeVisible();
  });

  test('mistakes get clear messages', async ({ newDevice }) => {
    const ann = await newDevice('ann');
    await signUp(ann, 'ann@example.com', 'ann');
    await tab(ann, 'friends');
    for (const [typed, message] of [['nobody_here', 'No one has the username'], ['ann', 'your own username'], ['a b', 'Usernames are 3 to 20'], ['xy', 'Usernames are 3 to 20']]) {
      await ann.fill('#friendUsername', typed);
      await ann.click('#friendSendBtn');
      await expect(ann.locator('#friendMsg')).toContainText(message);
    }
  });

  test('declining and removing both end the friendship', async ({ newDevice, fake }) => {
    const ann = await newDevice('ann'), bob = await newDevice('bob'), cat = await newDevice('cat');
    await signUp(ann, 'ann@example.com', 'ann'); await signUp(bob, 'bob@example.com', 'bob'); await signUp(cat, 'cat@example.com', 'cat');

    await tab(cat, 'friends'); await cat.fill('#friendUsername', 'ann'); await cat.click('#friendSendBtn');
    await tab(ann, 'friends');
    await ann.locator('.friend-card[data-friend="cat"] button', { hasText: 'Decline' }).click();
    await expect(ann.locator('.friend-card[data-friend="cat"]')).toHaveCount(0);
    expect(fake.friendships).toEqual([]);

    await befriend(bob, 'bob', ann, 'ann');                                           // bob asks, ann accepts
    await ann.locator('.friend-card[data-friend="bob"] button', { hasText: 'Remove' }).click();   // the confirm box is accepted
    await expect(ann.locator('.friend-card[data-friend="bob"]')).toHaveCount(0);
    expect(fake.friendships).toEqual([]);
  });

  test('if you both ask each other, you simply become friends', async ({ newDevice }) => {
    const dan = await newDevice('dan'), eve = await newDevice('eve');
    await signUp(dan, 'dan@example.com', 'dan'); await signUp(eve, 'eve@example.com', 'eve');
    await tab(dan, 'friends'); await dan.fill('#friendUsername', 'eve'); await dan.click('#friendSendBtn');
    await tab(eve, 'friends'); await eve.fill('#friendUsername', 'dan'); await eve.click('#friendSendBtn');
    await expect(eve.locator('#friendMsg')).toContainText('now friends');
    await expect(eve.locator('.friend-card[data-friend="dan"]')).toBeVisible();
  });

  test('without an account or a username, the Friends tab says what to do first', async ({ newDevice }) => {
    const page = await newDevice('solo');
    await tab(page, 'friends');
    await expect(page.locator('#linkedFriends')).toContainText('Sign in');
    await page.click('#friendsSignIn');
    await expectView(page, 'view-settings');
    await tab(page, 'settings');
    await page.fill('#authEmail', 'solo@example.com'); await page.click('#authSendBtn');
    await page.fill('#authCode', '123456'); await page.click('#authVerifyBtn');
    await expect(page.locator('#authEmailShown')).toBeVisible();
    await tab(page, 'friends');
    await expect(page.locator('#linkedFriends')).toContainText('Choose a username');
  });
});

test.describe('private by default, shared only by choice', () => {
  test('signed out: notes stay private, and choosing Friends explains why it cannot', async ({ newDevice, fake }) => {
    const page = await newDevice('solo');
    await openChapterNotes(page);
    await expect(page.locator('#nfShare [data-vis="private"]')).toHaveClass(/active/);
    await expect(page.locator('#nfShare .nf-share-status')).toContainText('Sign in');
    await page.click('#nfShare [data-vis="friends"]');
    await expect(page.locator('#nfShare .nf-share-status')).toContainText('Sign in');
    await expect(page.locator('#nfShare [data-vis="private"]')).toHaveClass(/active/);
    expect(Object.keys(fake.sharedNotes)).toEqual([]);
  });

  test('signed in but no username yet: it asks for one and shares nothing', async ({ newDevice, fake }) => {
    const page = await newDevice('solo');
    await tab(page, 'settings');
    await page.fill('#authEmail', 'solo@example.com'); await page.click('#authSendBtn');
    await page.fill('#authCode', '123456'); await page.click('#authVerifyBtn');
    await expect(page.locator('#authEmailShown')).toBeVisible();
    await openChapterNotes(page);
    await page.click('#nfShare [data-vis="friends"]');
    await expect(page.locator('#nfShare .nf-share-status')).toContainText('Choose a username');
    expect(Object.keys(fake.sharedNotes)).toEqual([]);
  });

  test('a new note is private: nothing is on the server until the owner chooses Friends', async ({ newDevice, fake }) => {
    const ann = await newDevice('ann');
    await signUp(ann, 'ann@example.com', 'ann');
    await openChapterNotes(ann);
    await ann.fill('#notesArea', 'My private thoughts');
    await expect(ann.locator('#nfShare .nf-share-status')).toContainText('Only you can see this note');
    await ann.waitForTimeout(1800);                                                    // longer than the sharing delay
    expect(fake.sharedNotes).toEqual({});
    expect(fake.shareWrites).toBeUndefined();
  });

  test('sharing: friends can read it, strangers cannot, it follows edits, and Private hides it again', async ({ newDevice, fake }) => {
    const ann = await newDevice('ann'), bob = await newDevice('bob'), cat = await newDevice('cat');
    await signUp(ann, 'ann@example.com', 'ann'); await signUp(bob, 'bob@example.com', 'bob'); await signUp(cat, 'cat@example.com', 'cat');
    await befriend(ann, 'ann', bob, 'bob');                                           // ann and bob are friends; cat is a stranger

    await openChapterNotes(ann);
    await ann.fill('#notesArea', '## Light first\n\nGod speaks and there is light.');
    await ann.click('#nfShare [data-vis="friends"]');                                 // the confirm box is accepted
    await expect(ann.locator('#nfShare [data-vis="friends"]')).toHaveClass(/active/);
    await expect(ann.locator('#nfShare .nf-share-status')).toContainText('Friends can read this note, but not change it');
    expect(Object.values(fake.sharedNotes).map(n => n.chapter_key)).toEqual(['Genesis-1']);

    await openChapterNotes(bob); await showFriendsNotes(bob);                         // a friend reads it...
    const card = friendsNotes(bob).locator('.fn-card');
    await expect(card).toHaveCount(1);
    await expect(card.locator('.fn-head')).toContainText('@ann');
    await expect(card.locator('h4')).toHaveText('Light first');                      // ...formatted
    await expect(card).toContainText('God speaks and there is light.');
    await expect(friendsNotes(bob).locator('textarea, input')).toHaveCount(0);        // and cannot change it

    await openChapterNotes(cat); await showFriendsNotes(cat);                         // a stranger sees nothing
    await expect(friendsNotes(cat)).not.toContainText('Light first');
    await expect(friendsNotes(cat)).toContainText('haven');                           // "You haven't added any friends yet"

    await ann.fill('#notesArea', '## Light first\n\nEdited: it was good.');           // edits follow, after a short delay
    await expect.poll(() => Object.values(fake.sharedNotes)[0].body, { timeout: 6000 }).toContain('Edited: it was good.');
    await bob.click('.nf-refresh');
    await expect(friendsNotes(bob)).toContainText('Edited: it was good.');

    await ann.click('#nfShare [data-vis="private"]');                                 // back to Private: gone from the server
    await expect(ann.locator('#nfShare [data-vis="private"]')).toHaveClass(/active/);
    expect(fake.sharedNotes).toEqual({});
    await bob.click('.nf-refresh');
    await expect(friendsNotes(bob)).toContainText('None of your friends have shared notes on Genesis 1');
    await ann.fill('#notesArea', 'typed while private');
    await ann.waitForTimeout(1800);
    expect(fake.sharedNotes).toEqual({});                                             // typing while private shares nothing
  });

  test('only the chapters you choose are shared', async ({ newDevice, fake }) => {
    const ann = await newDevice('ann'), bob = await newDevice('bob');
    await signUp(ann, 'ann@example.com', 'ann'); await signUp(bob, 'bob@example.com', 'bob');
    await befriend(ann, 'ann', bob, 'bob');
    await ann.evaluate(() => { Storage.setNotes('Genesis', 1, 'shared one'); Storage.setNotes('Genesis', 2, 'PRIVATE two'); });
    await openChapterNotes(ann, 1);
    await ann.click('#nfShare [data-vis="friends"]');
    await expect(ann.locator('#nfShare [data-vis="friends"]')).toHaveClass(/active/);
    expect(Object.values(fake.sharedNotes).map(n => n.body)).toEqual(['shared one']);
    await openChapterNotes(bob, 2); await showFriendsNotes(bob);
    await expect(friendsNotes(bob)).not.toContainText('PRIVATE two');
    await expect(friendsNotes(bob)).toContainText('None of your friends have shared notes on Genesis 2');
  });

  test('after unfriending, the shared note is no longer readable', async ({ newDevice }) => {
    const ann = await newDevice('ann'), bob = await newDevice('bob');
    await signUp(ann, 'ann@example.com', 'ann'); await signUp(bob, 'bob@example.com', 'bob');
    await befriend(ann, 'ann', bob, 'bob');
    await openChapterNotes(ann); await ann.fill('#notesArea', 'for friends only');
    await ann.click('#nfShare [data-vis="friends"]');
    await openChapterNotes(bob); await showFriendsNotes(bob);
    await expect(friendsNotes(bob)).toContainText('for friends only');
    await tab(bob, 'friends');
    await bob.locator('.friend-card[data-friend="ann"] button', { hasText: 'Remove' }).click();
    await openChapterNotes(bob); await showFriendsNotes(bob);
    await expect(friendsNotes(bob)).not.toContainText('for friends only');
  });

  test('a note that is too long to share is refused kindly, and stays private', async ({ newDevice, fake }) => {
    const ann = await newDevice('ann');
    await signUp(ann, 'ann@example.com', 'ann');
    await ann.evaluate(() => Storage.setNotes('Genesis', 1, 'x'.repeat(20001)));
    await openChapterNotes(ann);
    await ann.click('#nfShare [data-vis="friends"]');
    await expect(ann.locator('#nfShare .nf-share-status')).toContainText('too long to share');
    await expect(ann.locator('#nfShare [data-vis="private"]')).toHaveClass(/active/);
    expect(fake.sharedNotes).toEqual({});
  });

  test('if the shared copy cannot be updated, the reader is told and their own note is safe', async ({ newDevice, fake }) => {
    const ann = await newDevice('ann');
    await signUp(ann, 'ann@example.com', 'ann');
    await openChapterNotes(ann);
    await ann.fill('#notesArea', 'first');
    await ann.click('#nfShare [data-vis="friends"]');
    await expect(ann.locator('#nfShare [data-vis="friends"]')).toHaveClass(/active/);
    fake.offline = true;
    await ann.fill('#notesArea', 'second, typed offline');
    await expect(ann.locator('#nfShare .nf-share-status')).toContainText('Couldn\u2019t update the shared copy', { timeout: 6000 });
    expect(await ann.evaluate(() => Storage.state.notes['Genesis-1'])).toBe('second, typed offline');
  });

  test('a friend\u2019s note is shown as text only: it can never run script', async ({ newDevice }) => {
    const ann = await newDevice('ann'), bob = await newDevice('bob');
    await signUp(ann, 'ann@example.com', 'ann'); await signUp(bob, 'bob@example.com', 'bob');
    await befriend(ann, 'ann', bob, 'bob');
    await openChapterNotes(ann);
    await ann.fill('#notesArea', '<img src=x onerror="window.__pwned=1"> <script>window.__pwned=2</script> **bold**');
    await ann.click('#nfShare [data-vis="friends"]');
    await openChapterNotes(bob); await showFriendsNotes(bob);
    await expect(friendsNotes(bob).locator('.fn-body strong')).toHaveText('bold');
    await expect(friendsNotes(bob).locator('img')).toHaveCount(0);
    expect(await bob.evaluate(() => window.__pwned)).toBeUndefined();
  });
});

test.describe('beside the reading', () => {
  test('on a wide screen the friends\u2019 notes sit next to the verses', async ({ newDevice }) => {
    const ann = await newDevice('ann'), bob = await newDevice('bob');
    await signUp(ann, 'ann@example.com', 'ann'); await signUp(bob, 'bob@example.com', 'bob');
    await befriend(ann, 'ann', bob, 'bob');
    await openChapterNotes(ann); await ann.fill('#notesArea', 'Ann says: light first.');
    await ann.click('#nfShare [data-vis="friends"]');

    await bob.setViewportSize(WIDE);
    await openChapterNotes(bob);
    await bob.click('#splitToggleDetail');
    await expect(bob.locator('.split-right [data-nftab="mine"]')).toBeVisible();
    await expect(bob.locator('.split-right [data-nftab="friends"]')).toBeVisible();
    await expect(bob.locator('#notesArea')).toBeVisible();
    await showFriendsNotes(bob);
    await expect(friendsNotes(bob)).toContainText('Ann says: light first.');
    await expect(bob.locator('.split-left .verse').first()).toBeVisible();            // the reading is still on the left
    const reading = await bob.locator('.split-left').boundingBox(), theirs = await bob.locator('.split-right').boundingBox();
    expect(reading.x + reading.width).toBeLessThanOrEqual(theirs.x + 1);
    await expect(bob.locator('.nf-verse-notes')).toBeHidden();                         // your own verse notes step aside
    await bob.click('[data-nftab="mine"]');                                           // and back to your own notes
    await expect(bob.locator('.nf-verse-notes')).toBeVisible();
    await expect(bob.locator('#notesArea')).toBeVisible();
    await expect(friendsNotes(bob)).toBeHidden();
  });
});
