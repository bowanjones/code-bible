// Journeys: story campaigns that play existing games in Bible order (js/journeys.js). These check
// the screens around the games: the row on the Games page, the journey page, the bar above a
// journey's game, the interlude between chapters, saving progress, resuming and starting over.
// Wins are reported the same way the games report them (ArcadeUtil.report).
const { test, expect, startApp, tab, expectView, unlockEverything } = require('./helpers/fixtures');

async function openGames(page) {
  await startApp(page);
  await unlockEverything(page);
  await tab(page, 'hub');
}
const win = (page, id) => page.evaluate(g => ArcadeUtil.report(g, 'won'), id);

test('the Games page has a Journeys row: Moses, David and Joshua, with their chapters and progress', async ({ page }) => {
  await openGames(page);
  const cards = page.locator('.journey-card');
  await expect(cards).toHaveCount(3);
  await expect(cards.nth(0)).toContainText('Moses');
  await expect(cards.nth(0)).toContainText('4 chapters');
  await expect(cards.nth(0)).toContainText('The golden calf');
  await expect(cards.nth(1)).toContainText('The giants of Gath');
  await expect(cards.nth(2)).toContainText('Joshua');
  // The journeys sit above the games, and the games are all still there on their own.
  const order = await page.evaluate(() => {
    const j = document.querySelector('#hubJourneys'), g = document.querySelector('.game-card[data-game="runner"]');
    return !!(j.compareDocumentPosition(g) & Node.DOCUMENT_POSITION_FOLLOWING);
  });
  expect(order).toBe(true);
  for (const id of ['runner', 'pacman', 'commandments', 'calf', 'slingshot', 'saulscamp', 'giants', 'frogger', 'towerdefense']) {
    await expect(page.locator(`.game-card[data-game="${id}"]`)).toHaveCount(1);
  }
});

test('Moses: begin, win a chapter, read the bridging verse, continue, go back, and resume', async ({ page }) => {
  await openGames(page);
  await page.locator('.journey-card[data-journey="moses"]').click();
  await expectView(page, 'view-journey');
  await expect(page.locator('#journeyBody')).toContainText('Exodus 14:13');
  await expect(page.locator('.journey-ch')).toHaveCount(4);
  await page.click('#journeyGo');
  // Chapter 1: Exodus Escape, with the journey bar above it.
  await expectView(page, 'view-arcade');
  await expect(page.locator('#arcadeTitle')).toHaveText('Exodus Escape');
  await expect(page.locator('#arcadeBeatBar')).toContainText('Moses journey');
  await expect(page.locator('#arcadeBeatBar')).toContainText('Chapter 1 of 4');
  await win(page, 'runner');
  // The interlude: chapter done, the verse that bridges to the manna, and Continue.
  const card = page.locator('.journey-interlude');
  await expect(card).toBeVisible({ timeout: 5_000 });
  await expect(card).toContainText('Chapter 1 of 4 done');
  await expect(card).toContainText('Behold, I will rain bread from heaven for you');
  await expect(card).toContainText('Exodus 16:4');
  expect(await page.evaluate(() => Storage.state.journeys.moses.done)).toBe(1);
  await card.locator('[data-continue]').click();
  await expect(page.locator('#arcadeTitle')).toHaveText('Manna Maze');
  await expect(page.locator('#arcadeBeatBar')).toContainText('Chapter 2 of 4');
  // Back from the game goes to the journey page, which offers to continue at chapter 2.
  await page.click('#backFromArcade');
  await expectView(page, 'view-journey');
  await expect(page.locator('#journeyGo')).toHaveText('Continue: chapter 2');
  await expect(page.locator('.journey-ch.done')).toHaveCount(1);
  // Progress is kept across a reload, and the card on the Games page shows it.
  await page.reload();
  await tab(page, 'hub');
  await expect(page.locator('.journey-card[data-journey="moses"]')).toContainText('1 of 4');
});

test('a game played on its own never moves a journey on', async ({ page }) => {
  await openGames(page);
  await page.locator('.journey-card[data-journey="joshua"]').click();
  await page.click('#journeyGo');
  await expect(page.locator('#arcadeTitle')).toHaveText('Jordan Crossing');
  // Leave, and play the same game from the list instead.
  await page.click('#backFromArcade');
  await page.click('#backFromJourney');
  await page.locator('.game-card[data-game="frogger"]').click();
  await expectView(page, 'view-arcade');
  await expect(page.locator('#arcadeBeatBar')).toBeHidden();
  await win(page, 'frogger');
  await page.waitForTimeout(1800);
  await expect(page.locator('.journey-interlude')).toHaveCount(0);
  expect(await page.evaluate(() => (Storage.state.journeys.joshua || { done: 0 }).done)).toBe(0);
  // A win in a different game than the chapter's doesn't count either.
  await page.click('#backFromArcade');
  await page.locator('.journey-card[data-journey="joshua"]').click();
  await page.click('#journeyGo');
  await win(page, 'towerdefense');
  await page.waitForTimeout(1800);
  await expect(page.locator('.journey-interlude')).toHaveCount(0);
});

test('Joshua to the end: the finale, the journey complete, replay a chapter, and start over', async ({ page }) => {
  await openGames(page);
  await page.locator('.journey-card[data-journey="joshua"]').click();
  await page.click('#journeyGo');
  await win(page, 'frogger');
  await expect(page.locator('.journey-interlude')).toContainText('Joshua 6:2', { timeout: 5_000 });
  await page.locator('.journey-interlude [data-continue]').click();
  await expect(page.locator('#arcadeTitle')).toHaveText('Jericho March');
  await win(page, 'towerdefense');
  const card = page.locator('.journey-interlude');
  await expect(card).toContainText('Journey complete', { timeout: 5_000 });
  await expect(card).toContainText('So the LORD was with Joshua');
  await card.locator('[data-continue]').click();
  await expectView(page, 'view-journey');
  await expect(page.locator('#journeyBody')).toContainText('Journey complete!');
  await expect(page.locator('#journeyGo')).toHaveCount(0);
  await expect(page.locator('.jch-replay')).toHaveCount(2);
  await page.locator('.jch-replay').first().click();
  await expect(page.locator('#arcadeTitle')).toHaveText('Jordan Crossing');
  await page.click('#backFromArcade');
  await page.click('#journeyRestart');                                  // the confirm box is accepted
  await expect(page.locator('#journeyGo')).toHaveText('Begin the journey');
  expect(await page.evaluate(() => Storage.state.journeys.joshua.done)).toBe(0);
});

test('David: the giants come after Saul’s Camp, in Bible order', async ({ page }) => {
  await openGames(page);
  await page.locator('.journey-card[data-journey="david"]').click();
  await expect(page.locator('.journey-ch').nth(1)).toContainText("Saul's Camp");
  await expect(page.locator('.journey-ch').nth(2)).toContainText('The Giants of Gath');
  await page.click('#journeyGo');
  await expect(page.locator('#arcadeTitle')).toHaveText("David's Slingshot");
  await win(page, 'slingshot');
  await expect(page.locator('.journey-interlude')).toContainText('And Saul eyed David from that day and forward', { timeout: 5_000 });
  await page.locator('.journey-interlude [data-continue]').click();
  await expect(page.locator('#arcadeTitle')).toHaveText("Saul's Camp");
  await win(page, 'saulscamp');
  await expect(page.locator('.journey-interlude')).toContainText('2 Samuel 21:15', { timeout: 5_000 });
  await page.locator('.journey-interlude [data-continue]').click();
  await expect(page.locator('#arcadeTitle')).toHaveText('The Giants of Gath');
});

test('a real win inside a game moves the journey on (the Golden Calf, played through)', async ({ page }) => {
  await openGames(page);
  await page.evaluate(() => { Storage.state.journeys = { moses: { done: 3, updatedAt: Date.now() } }; Storage.save(); });
  await tab(page, 'hub');
  await page.locator('.journey-card[data-journey="moses"]').click();
  await expect(page.locator('#journeyGo')).toHaveText('Continue: chapter 4');
  await page.click('#journeyGo');
  await expect(page.locator('#arcadeTitle')).toHaveText('The Golden Calf');
  await page.click('#glGo');
  // Play to the end through the game's own rules.
  await page.evaluate(() => {
    const s = currentGame.instance._state(), L = CalfLogic;
    L.cast(s); s.phase = 'grind';
    for (let a = 0; s.act === 'calf'; a++) L.grindAt(s, L.CFG.calf.x + Math.cos(a * 0.4) * 90, L.CFG.calf.y + Math.sin(a * 0.4) * 90);
    for (let i = 0; i < 400 && s.act === 'hew'; i++) L.carveStep(s);
    for (let n = 1; n <= 10; n++) L.write(s, n);
  });
  const card = page.locator('.journey-interlude');
  await expect(card).toContainText('Journey complete', { timeout: 10_000 });
  await expect(card).toContainText('Exodus 34:6');
  expect(await page.evaluate(() => Storage.state.journeys.moses.done)).toBe(4);
});

test('a journey game opens full screen: the chapter is on its start and pause cards, and Back returns to the journey', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await openGames(page);
  await page.locator('.journey-card[data-journey="moses"]').click();
  await page.click('#journeyGo');
  await expect(page.locator('#view-arcade')).toHaveClass(/game-layer/);
  await expect(page.locator('.gl-card')).toContainText('Moses journey');
  await expect(page.locator('.gl-card')).toContainText('Chapter 1 of 4');
  await page.click('#glGo');
  await page.click('#glPause');
  await page.click('#glRestart');                                            // starting over stays in the journey
  await page.click('#glPause');
  await expect(page.locator('.gl-card')).toContainText('Chapter 1 of 4');
  await page.click('#journeyBackBtn');
  await expectView(page, 'view-journey');
  await expect(page.locator('.bottom-nav')).toBeVisible();
});
