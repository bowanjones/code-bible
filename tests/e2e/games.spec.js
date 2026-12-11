// Every game in the Library: it opens, draws something, runs for a moment without
// throwing, and goes back cleanly. Add a game and this covers it automatically.
const { test, expect, startApp, tab, expectView, unlockEverything } = require('./helpers/fixtures');

test('@smoke every game opens, runs briefly, and closes without errors', async ({ page }) => {
  test.setTimeout(180_000);
  await startApp(page);
  await unlockEverything(page);
  await tab(page, 'hub');
  await expect(page.locator('.game-card.locked')).toHaveCount(0);

  const ids = await page.$$eval('.game-card[data-game]', cards => cards.map(c => c.dataset.game));
  expect(ids.length).toBeGreaterThanOrEqual(15);

  for (const id of ids) {
    await test.step(`game: ${id}`, async () => {
      await page.locator(`.game-card[data-game="${id}"]`).click();
      await expectView(page, 'view-arcade');
      await expect(page.locator('#arcadeMount > *').first(), `${id} should draw something`).toBeAttached();
      await page.waitForTimeout(250);                       // let animation loops tick a few frames
      await page.click('#backFromArcade');
      await expectView(page, 'view-hub');
    });
  }
});

test('a game played from a Story stop shows the "mark complete" bar and finishes the stop', async ({ page }) => {
  await startApp(page);
  await page.evaluate(() => { Storage.completeBeat('gen1a-read'); Storage.save(); });
  await page.reload();
  await page.click('#storyContinueBtn');
  await expectView(page, 'view-arcade');
  await expect(page.locator('#arcadeBeatBar')).toContainText('Story activity');
  await expect(page.locator('#beatBarBtn')).toContainText('Next reading');
  await page.click('#beatBarBtn');
  expect(await page.evaluate(() => Storage.isBeatComplete('gen1a-game'))).toBe(true);
  // ...and it carries straight on to the next reading, not back to the home screen.
  await expectView(page, 'view-story-read');
  await expect(page.locator('#storyReadLabel')).toContainText('Genesis 1:9-19');
});

test('Flappy Dove plays end to end: flap, score, find the olive leaf, crash, fly again', async ({ page }) => {
  await startApp(page);
  await unlockEverything(page);
  await tab(page, 'hub');
  await expect(page.locator('.game-card[data-game="flappy"]')).not.toHaveClass(/stub-game/);   // no longer "In the works"
  await page.locator('.game-card[data-game="flappy"]').click();
  await expectView(page, 'view-arcade');
  await page.click('#glGo');
  const hud = page.locator('.arcade-hud-bar');
  await expect(page.locator('.arcade-canvas')).toBeVisible();
  await expect(hud).toContainText('Tap to start');

  await page.keyboard.press('Space');                                            // the first flap starts the game
  await expect(hud).toContainText('Score: 0');
  expect(await page.evaluate(() => currentGame.instance._state().started)).toBe(true);

  // Play perfectly: steer the dove to each opening and fast-forward the world.
  await page.evaluate(() => {
    const st = currentGame.instance._state(), L = FlappyDoveLogic;
    for (let i = 0; i < 1500 && st.score < 11; i++) { const p = L.nextPipe(st); st.y = p.gapY; st.vy = 0; L.step(st, 0.05); }
  });
  await expect(hud).toContainText('Olive leaf found');
  await expect(hud).toContainText('Score: 11');

  // Stop helping: she drops into the water and the game-over screen appears.
  await expect(page.locator('.arcade-restart')).toBeVisible({ timeout: 10_000 });
  await expect(page.locator('.quiz-result')).toContainText('olive leaf');        // the Genesis 8:11 verse
  expect(await page.evaluate(() => Storage.getHighScore('flappy'))).toBeGreaterThanOrEqual(11);
  await expect(hud).toContainText('Game over');

  await page.click('.arcade-restart');                                           // fly again
  await expect(page.locator('.quiz-result')).toHaveCount(0);
  await expect(hud).toContainText('Tap to start');
  await page.locator('.arcade-canvas').click();                                  // a tap on the canvas flaps too
  await expect(hud).toContainText('Score: 0');
  expect(await page.evaluate(() => currentGame.instance._state().started)).toBe(true);
});
