// The arcade games and Sudoku, each played end to end in the browser: start, score, finish
// (win or lose), see the result card, save a high score, and play again. The rules themselves
// are covered in tests/unit/<game>.test.js; these check the screens and controls around them.
const { test, expect, startApp, tab, expectView, unlockEverything } = require('./helpers/fixtures');

async function openGame(page, id) {
  await startApp(page);
  await unlockEverything(page);
  await tab(page, 'hub');
  const card = page.locator(`.game-card[data-game="${id}"]`);
  await expect(card).not.toHaveClass(/stub-game/);              // a real game, not "In the works"
  await card.click();
  await expectView(page, 'view-arcade');
}

const hud = page => page.locator('.arcade-hud-bar');
const st = (page, fn, arg) => page.evaluate(([f, a]) => new Function('s', 'a', f)(currentGame.instance._state(), a), [fn, arg]);

test('Exodus Escape: jump, run to the far shore, then run again', async ({ page }) => {
  await openGame(page, 'runner');
  await expect(page.locator('.arcade-canvas')).toBeVisible();
  await expect(hud(page)).toContainText('Tap to run');
  await page.keyboard.press('Space');
  expect(await st(page, 'return s.started && !s.onGround')).toBe(true);
  await expect(hud(page)).toContainText('Goshen');
  // Fast-forward to just short of the shore with a clear path.
  await st(page, 's.dist = (s.cfg.goal - 5) * s.cfg.pxPerMeter; s.stage = 3; s.obstacles = []; s.nextSpawn = 1e9; s.pursuit = 0;');
  await expect(page.locator('.arcade-over')).toContainText('dry ground', { timeout: 10_000 });
  await expect(hud(page)).toContainText('Safe across');
  expect(await page.evaluate(() => Storage.getHighScore('runner'))).toBeGreaterThanOrEqual(1500);
  await page.click('.arcade-restart');
  await expect(page.locator('.arcade-over')).toHaveCount(0);
  await expect(hud(page)).toContainText('Tap to run');
  // The on-screen Jump button works too.
  await page.locator('[data-ctl="jump"]').dispatchEvent('pointerdown');
  expect(await st(page, 'return s.started')).toBe(true);
});

test('Jordan Crossing: hop with keys and the pad, set a stone, then lose every life', async ({ page }) => {
  await openGame(page, 'frogger');
  // Clear the shallows of flood debris, so a stray branch can't knock the carrier down
  // mid-test (hops are ignored while he's down, which made this test flaky).
  await st(page, 'for (let r = 6; r <= 9; r++) s.lanes[r].items = [];');
  await page.keyboard.press('ArrowUp');
  expect(await st(page, 'return s.py')).toBe(9);
  await expect(hud(page)).toContainText('Score: 10');
  await page.locator('.dpad-btn[data-dir="up"]').dispatchEvent('pointerdown');
  expect(await st(page, 'return s.py')).toBe(8);
  // Put the carrier on a long log by the first marker and hop onto it.
  await st(page, 's.dying = 0; s.cause = null; s.py = 1; s.px = 1; s.lanes[1].items = [{ x: -3, len: 15, look: 0 }]; s.lanes[1].speed = 0;');
  await page.keyboard.press('ArrowUp');
  await expect(hud(page)).toContainText('Stones 1/12');
  // Then fall into the deep water three times.
  for (let i = 0; i < 3; i++) {
    await page.waitForFunction(() => currentGame.instance._state().dying === 0);
    await st(page, 's.started = true; s.py = 4; s.px = 4; s.lanes[4].items = [];');
    await page.waitForFunction(n => currentGame.instance._state().lives === n, 2 - i);
  }
  await expect(page.locator('.arcade-over')).toContainText('1 of 12 stones', { timeout: 10_000 });
  expect(await page.evaluate(() => Storage.getHighScore('frogger'))).toBeGreaterThan(100);
  await page.click('.arcade-restart');
  await expect(hud(page)).toContainText('Stones 0/12');
});

test('Manna Maze: gather manna, get caught, and gather again', async ({ page }) => {
  await openGame(page, 'pacman');
  await st(page, 's.hazards.forEach(h => { h.wait = 1e9; });');
  await page.keyboard.press('ArrowLeft');
  await expect(hud(page)).toContainText('Score: 30', { timeout: 5_000 });
  await expect(hud(page)).toContainText('Day 1');
  await st(page, 's.lives = 1; const h = s.hazards[0]; h.inDen = false; h.fright = false; h.x = s.player.x; h.y = s.player.y; h.t = 0;');
  await expect(page.locator('.arcade-over')).toContainText('Manna Maze', { timeout: 10_000 });
  await expect(page.locator('.arcade-over')).toContainText('Exodus 16:18');
  expect(await page.evaluate(() => Storage.getHighScore('pacman'))).toBe(30);
  await page.click('.arcade-restart');
  await expect(hud(page)).toContainText('Score: 0');
});

test('Armor of God: clear a wave to put on the belt of truth, then fall to the fiery darts', async ({ page }) => {
  await openGame(page, 'galaga');
  await expect(page.locator('.arcade-pill')).toHaveCount(6);
  await page.keyboard.down('ArrowRight');
  await page.waitForTimeout(150);
  await page.keyboard.up('ArrowRight');
  expect(await st(page, 'return s.started && s.px > s.cfg.W / 2')).toBe(true);
  await st(page, 's.foes.forEach(f => { f.hp = 0; });');
  await expect(page.locator('.arcade-pill[data-piece="belt"]')).toHaveClass(/on/);
  await expect(hud(page)).toContainText('Wave 2', { timeout: 6_000 });
  await st(page, 's.lives = 1; s.invuln = 0; s.breast = false; s.darts.push({ x: s.px, y: s.cfg.py, vx: 0, vy: 1 });');
  await expect(page.locator('.arcade-over')).toContainText('1 of 6 pieces', { timeout: 10_000 });
  expect(await page.evaluate(() => Storage.getHighScore('galaga'))).toBeGreaterThan(0);
  await page.click('.arcade-restart');
  await expect(page.locator('.arcade-pill.on')).toHaveCount(0);
});

test("David's Slingshot: pull back and sling, fell the giant, then run out of stones", async ({ page }) => {
  await openGame(page, 'slingshot');
  await expect(hud(page)).toContainText('Round 1');
  // A real pull-back-and-release on the canvas throws a stone.
  const box = await page.locator('.arcade-canvas').boundingBox();
  await page.mouse.move(box.x + box.width * 0.4, box.y + box.height * 0.6);
  await page.mouse.down();
  await page.mouse.move(box.x + box.width * 0.2, box.y + box.height * 0.75, { steps: 5 });
  await page.mouse.up();
  expect(await st(page, 'return s.stones')).toBe(4);
  await page.waitForFunction(() => currentGame.instance._state().phase === 'aim');
  // Now a throw that the rules say reaches the forehead.
  await page.evaluate(() => {
    const s = currentGame.instance._state(), L = SlingshotLogic;
    for (let p = L.CFG.maxSpeed; p >= 300; p -= 10) for (let a = -1.3; a <= 0.1; a += 0.02) {
      const c = JSON.parse(JSON.stringify(Object.assign({}, s, { rng: null }))); c.rng = () => 0.5;
      L.launch(c, Math.cos(a) * p, Math.sin(a) * p);
      const ev = []; for (let i = 0; i < 400 && c.phase === 'flying'; i++) ev.push(...L.step(c, 1 / 60));
      if (ev.includes('forehead')) { L.launch(s, Math.cos(a) * p, Math.sin(a) * p); return; }
    }
  });
  await expect(page.locator('[data-next]')).toBeVisible({ timeout: 10_000 });
  await page.click('[data-next]');
  await expect(hud(page)).toContainText('Round 2');
  await st(page, 's.stones = 1; s.phase = "aim";');
  await st(page, 'SlingshotLogic.launch(s, 150, 0);');
  await expect(page.locator('.arcade-over')).toContainText('felled the giant 1 time', { timeout: 10_000 });
  expect(await page.evaluate(() => Storage.getHighScore('slingshot'))).toBeGreaterThanOrEqual(100);
});

test('Jericho Defense: place a post by tapping, hold a day, and hold all seven', async ({ page }) => {
  await openGame(page, 'towerdefense');
  await expect(page.locator('.arcade-tool[data-tool="watchman"]')).toHaveClass(/active/);
  // Tap the square at column 2, row 3 (beside the road).
  const box = await page.locator('.arcade-canvas').boundingBox();
  const cell = box.width / 9;
  await page.mouse.click(box.x + cell * 2.5, box.y + cell * 3.5);
  expect(await st(page, 'return s.posts.length')).toBe(1);
  await expect(hud(page)).toContainText('80 gold');
  await page.click('.arcade-tool[data-tool="go"]');
  await expect(hud(page)).toContainText('Day 1/7');
  expect(await st(page, 'return s.phase')).toBe('wave');
  // Skip ahead to the last day and clear it.
  await st(page, 's.phase = "build"; s.day = 6; JerichoDefenseLogic.startDay(s); s.queue = []; s.raiders = [];');
  await expect(page.locator('.arcade-over')).toContainText('wall fell down flat', { timeout: 10_000 });
  expect(await page.evaluate(() => Storage.getHighScore('towerdefense'))).toBeGreaterThan(0);
  await page.click('.arcade-restart');
  await expect(hud(page)).toContainText('Day 0/7');
});

test('Sudoku: pick a size, play with the pad and the keyboard, and solve it', async ({ page }) => {
  await openGame(page, 'sudoku');
  await page.click('[data-level="gentle"]');
  await expect(page.locator('.sdk-cell')).toHaveCount(36);
  await expect(page.locator('.sdk-key')).toHaveCount(6);
  // Type the right number into the first empty square with the keyboard...
  const { i, v } = await page.evaluate(() => { const g = currentGame.instance._game(); const i = g.values.findIndex(x => !x); return { i, v: g.game.solution[i] }; });
  await page.locator('.sdk-cell').nth(i).dispatchEvent('pointerdown');
  await page.keyboard.press(String(v));
  await expect(page.locator('.sdk-cell').nth(i)).toHaveText(String(v));
  // ...a wrong one shows up red, and Undo takes it back.
  const j = await page.evaluate(() => { const g = currentGame.instance._game(); return g.values.findIndex(x => !x); });
  const wrong = await page.evaluate(k => { const g = currentGame.instance._game(); return g.game.solution[k] % 6 + 1; }, j);
  await page.locator('.sdk-cell').nth(j).dispatchEvent('pointerdown');
  await page.locator(`.sdk-key[data-v="${wrong}"]`).dispatchEvent('pointerdown');
  await expect(page.locator('.sdk-cell').nth(j)).toHaveClass(/bad/);
  await page.click('[data-act="undo"]');
  await expect(page.locator('.sdk-cell').nth(j)).toHaveText('');
  // Picture mode shows the Bible symbols.
  await page.click('[data-mode="symbols"]');
  await expect(page.locator('.sdk-board')).toHaveClass(/sdk-symbols/);
  // Fill in the rest and it's solved.
  await page.evaluate(() => { const g = currentGame.instance._game(); g.values.forEach((x, k) => { if (!x) currentGame.instance._enter(k, g.game.solution[k]); }); });
  await expect(page.locator('.arcade-over')).toContainText('Solved in', { timeout: 10_000 });
  expect(await page.evaluate(() => Storage.getHighScore('sudoku'))).toBeGreaterThan(0);
  await page.click('.arcade-restart');
  await expect(page.locator('.arcade-over')).toHaveCount(0);
});

test('Unscramble: type the letters on a keyboard to solve a word', async ({ page }) => {
  await openGame(page, 'unscramble');
  await expect(page.locator('.us-slot').first()).toBeAttached();
  const word = await page.evaluate(() => Array.from(document.querySelectorAll('.unscramble-bank .word-chip')).length);
  expect(word).toBeGreaterThan(2);
  // Find the target word from the letters by asking the page which word in the list fits.
  const target = await page.evaluate(() => {
    const letters = Array.from(document.querySelectorAll('.unscramble-bank .word-chip')).map(c => c.dataset.piece).sort().join('');
    const pool = [...new Set(StoryEngine.completedGameBeats(b => b.scrambleWords).flatMap(b => b.scrambleWords))].concat(['CREATION', 'GARDEN', 'SERPENT', 'PROMISE', 'COVENANT']);
    return pool.find(w => w.split('').sort().join('') === letters);
  });
  await page.keyboard.type(target.toLowerCase());
  await expect(page.locator('.unscramble-answer')).toHaveClass(/solved/);
  await expect(page.locator('.pk-say')).toContainText('Perfect');
});

test('Memory Match: find every pair and see the result', async ({ page }) => {
  await openGame(page, 'memorymatch');
  const cards = page.locator('.memory-card');
  // One wrong guess first: both cards turn back over.
  const deck = await page.evaluate(() => currentGame.instance._deck().map(c => String(c.pair)));
  const other = deck.findIndex(p => p !== deck[0]);
  await cards.nth(0).click();
  await cards.nth(other).click();
  await expect(page.locator('.arcade-hud-bar')).toContainText('Moves: 1');
  await expect(cards.nth(0)).toHaveText('?', { timeout: 5_000 });
  // Then every pair in turn.
  const done = new Set();
  for (let i = 0; i < deck.length; i++) {
    if (done.has(i)) continue;
    const j = deck.findIndex((p, k) => k !== i && p === deck[i]);
    done.add(i); done.add(j);
    await cards.nth(i).click();
    await cards.nth(j).click();
    await expect(cards.nth(j)).toHaveClass(/matched/);
  }
  await expect(page.locator('.pk-end')).toContainText('All pairs found', { timeout: 10_000 });
  await expect(page.locator('.pk-end')).toContainText('moves');
  expect(await page.evaluate(() => Storage.getHighScore('memorymatch'))).toBeGreaterThan(0);
});

test('Fill in the Blank: a round of ten verses ends with stars and a best score', async ({ page }) => {
  await openGame(page, 'fillblank');
  await expect(page.locator('.pk-count')).toContainText('Verse 1 of 10');
  for (let i = 0; i < 10; i++) {
    await expect(page.locator('.pk-count')).toContainText(`Verse ${i + 1} of 10`);
    await expect(page.locator('.quiz-opt:not([disabled])')).toHaveCount(4);      // the next verse is ready
    const answer = await page.evaluate(() => {
      // The right option is the one whose word completes the verse in the pool.
      const opts = Array.from(document.querySelectorAll('.quiz-opt')).map(b => b.dataset.opt);
      const ref = document.querySelector('.fb-ref').textContent;
      const v = versePool().find(x => x.ref.toUpperCase() === ref.toUpperCase() && opts.includes(x.answer));
      return v.answer;
    });
    if (i === 0) await page.keyboard.press(String(await page.evaluate(a => Array.from(document.querySelectorAll('.quiz-opt')).findIndex(b => b.dataset.opt === a) + 1, answer)));
    else await page.locator(`.quiz-opt[data-opt="${answer}"]`).click();
    await expect(page.locator('.fb-blank')).toHaveText(answer);
  }
  await expect(page.locator('.pk-end')).toContainText('10 / 10');
  await expect(page.locator('.pk-star.on')).toHaveCount(3);
  expect(await page.evaluate(() => Storage.getHighScore('fillblank'))).toBe(10);
});
