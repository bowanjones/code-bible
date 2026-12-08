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
  const play = page.locator('#glGo');                           // the how-to card of a full-screen game
  if (await play.isVisible()) await play.click();
}
// Go on from a scripture card between levels, checking which verse it showed.
async function readVerse(page, ref) {
  const card = page.locator('.verse-card');
  await expect(card).toContainText(ref, { timeout: 10_000 });
  await card.locator('[data-verse-go]').click();
  await expect(card).toHaveCount(0);
}

const hud = page => page.locator('.arcade-hud-bar');
const st = (page, fn, arg) => page.evaluate(([f, a]) => new Function('s', 'a', f)(currentGame.instance._state(), a), [fn, arg]);

test('Exodus Escape: change lanes, jump and slide, gather jewels, unlock achievements, reach the shore', async ({ page }) => {
  await openGame(page, 'runner');
  await expect(page.locator('.arcade-canvas')).toBeVisible();
  await expect(hud(page)).toContainText('Swipe to run');
  // Keys: left and right change lanes, up jumps, down slides.
  await page.keyboard.press('ArrowLeft');
  expect(await st(page, 'return [s.started, s.lane].join()')).toBe('true,-1');
  await st(page, 's.nextRow = 1e9; s.obstacles = []; s.jewels = [];');
  await page.keyboard.press('ArrowUp');
  expect(await st(page, 'return s.vy > 0 || s.y > 0')).toBe(true);
  await page.keyboard.press('ArrowDown');
  expect(await st(page, 'return s.slide > 0')).toBe(true);
  // The on-screen buttons work too.
  await page.locator('[data-ctl="right"]').dispatchEvent('pointerdown');
  await page.locator('[data-ctl="right"]').dispatchEvent('pointerup');
  expect(await st(page, 'return s.lane')).toBe(0);
  // A jewel straight ahead is picked up, and the achievement shows and is remembered.
  await page.waitForFunction(() => { const s = currentGame.instance._state(); return s.laneX === 0 && s.y === 0; });
  await st(page, 's.jewels.push({ z: 6, lane: 0, h: 0, gold: true });');
  await expect(hud(page)).toContainText('\u{1F48E} 1', { timeout: 5_000 });
  await expect(page.locator('.runner-ach-btn')).toContainText('Achievements 1/');
  await expect(page.locator('.runner-ach-btn')).toBeHidden();               // out of the way while running
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem('codebible.exodus.achievements'))['first-jewel'])).toBe(true);
  // Skip ahead to just short of the shore with a clear path.
  await st(page, 's.dist = s.cfg.goal - 20; s.obstacles = []; s.jewels = []; s.chase = 0;');
  await expect(page.locator('.arcade-over')).toContainText('dry land through the sea', { timeout: 10_000 });
  expect(await page.evaluate(() => Storage.getHighScore('runner'))).toBeGreaterThanOrEqual(2000);
  await page.click('.arcade-restart');
  await expect(page.locator('.arcade-over')).toHaveCount(0);
  await expect(hud(page)).toContainText('Swipe to run');
  await page.click('.runner-ach-btn');
  await expect(page.locator('.runner-ach.got').first()).toContainText('First jewel');
});

test('Exodus Escape: running into a boulder ends the run', async ({ page }) => {
  await openGame(page, 'runner');
  await page.keyboard.press('ArrowUp');
  await page.waitForFunction(() => currentGame.instance._state().y === 0);
  await st(page, 's.nextRow = 1e9; s.obstacles = [{ z: 4, lane: 0, kind: "block", look: 0 }]; s.jewels = [];');
  await expect(page.locator('.arcade-over')).toContainText('ran into a boulder', { timeout: 10_000 });
});

test('Jordan Crossing: carry a stone from the ark to Gilgal, get bumped, and run out of day', async ({ page }) => {
  await openGame(page, 'frogger');
  await expect(page.locator('#arcadeMount .hint').first()).toContainText('The spies return');
  await page.evaluate(() => currentGame.instance._carry());                       // act 2 (act 1 has its own test)
  await expect(page.locator('#arcadeMount .hint').first()).toContainText('Carry each stone from the ark up to Gilgal');
  // Clear the roads so nothing bumps the carrier while we test the controls.
  await st(page, 's.lanes.forEach(l => { if (l) l.items = []; });');
  await page.keyboard.press('ArrowUp');
  expect(await st(page, 'return s.py')).toBe(9);
  await page.locator('.dpad-btn[data-dir="up"]').dispatchEvent('pointerdown');
  expect(await st(page, 'return s.py')).toBe(8);
  for (let i = 0; i < 8; i++) await page.keyboard.press('ArrowUp');
  await expect(hud(page)).toContainText('1/12');
  await page.waitForFunction(() => currentGame.instance._state().carrying === true);   // back at the ark with the next stone
  // A cart in the carrier's way knocks the stone down.
  await st(page, 's.py = 8; s.px = 4; s.lanes[8].items = [{ x: 4, len: 2, look: 0 }];');
  await expect(page.locator('.arcade-banner')).toContainText('cart', { timeout: 5_000 });
  // Then the day runs out and the water returns.
  await st(page, 's.time = 0.3;');
  await expect(page.locator('.arcade-over')).toContainText('1 of 12 stones reached Gilgal', { timeout: 10_000 });
  await expect(page.locator('.arcade-over')).toContainText('Joshua 4:18');
  expect(await page.evaluate(() => Storage.getHighScore('frogger'))).toBeGreaterThanOrEqual(100);
  await page.click('.arcade-restart');
  await expect(hud(page)).toContainText('0/12');
});

test('Manna Maze: gather manna, use the side tunnel, get caught, and gather again', async ({ page }) => {
  await openGame(page, 'pacman');
  await st(page, 's.hazards.forEach(h => { h.wait = 1e9; });');
  await page.keyboard.press('ArrowLeft');
  await expect(hud(page)).toContainText('Score: 30', { timeout: 5_000 });
  await expect(hud(page)).toContainText('Day 1');
  // Walk left into the tunnel and come out on the right.
  await st(page, 'Object.assign(s.player, { x: 1, y: MannaMazeLogic.TUNNEL, dir: "left", want: "left", t: 0, moving: true });');
  await page.waitForFunction(() => currentGame.instance._state().player.x >= MannaMazeLogic.CFG.COLS - 3, null, { timeout: 5_000 });
  await st(page, 's.lives = 1; const h = s.hazards[0]; h.inDen = false; h.fright = false; h.x = s.player.x; h.y = s.player.y; h.t = 0;');
  await expect(page.locator('.arcade-over')).toContainText('Manna Maze', { timeout: 10_000 });
  await expect(page.locator('.arcade-over')).toContainText('Exodus 16:18');
  expect(await page.evaluate(() => Storage.getHighScore('pacman'))).toBeGreaterThanOrEqual(30);
  await page.click('.arcade-restart');
  await expect(hud(page)).toContainText('Score: 0');
});

test('Armor of God: named temptations; clear a wave for the belt of truth, then fall to the fiery darts', async ({ page }) => {
  await openGame(page, 'galaga');
  await expect(page.locator('#arcadeMount .hint').first()).toContainText('Temptations like Fear, Doubt and Pride');
  await expect(page.locator('.arcade-pill')).toHaveCount(6);
  expect(await st(page, 'return s.foes.every(f => typeof f.name === "string" && f.name.length > 2)')).toBe(true);
  await page.keyboard.down('ArrowRight');
  await page.waitForTimeout(150);
  await page.keyboard.up('ArrowRight');
  expect(await st(page, 'return s.started && s.px > s.cfg.W / 2')).toBe(true);
  // Drag past the edge of the field and let go off it: the drag keeps steering and ends cleanly.
  const box = await page.locator('.arcade-canvas').boundingBox();
  await page.mouse.move(box.x + box.width / 2, box.y + box.height * 0.8);
  await page.mouse.down();
  await page.mouse.move(box.x - 40, box.y + box.height * 0.8, { steps: 6 });
  await page.waitForFunction(() => currentGame.instance._state().px < 40, null, { timeout: 5_000 });
  await page.mouse.up();
  expect(await st(page, 'return s.input.target')).toBe(null);
  await st(page, 's.foes.forEach(f => { f.hp = 0; });');
  await expect(page.locator('.arcade-pill[data-piece="belt"]')).toHaveClass(/on/);
  await readVerse(page, 'Ephesians 6:14');
  await expect(hud(page)).toContainText('Wave 2', { timeout: 6_000 });
  await st(page, 's.lives = 1; s.invuln = 0; s.breast = false; s.darts.push({ x: s.px, y: s.cfg.py, vx: 0, vy: 1 });');
  await expect(page.locator('.arcade-over')).toContainText('1 of 6 pieces', { timeout: 10_000 });
  expect(await page.evaluate(() => Storage.getHighScore('galaga'))).toBeGreaterThan(0);
  await page.click('.arcade-restart');                                       // the same wave, with the belt still on
  await expect(hud(page)).toContainText('Wave 2');
  await expect(page.locator('.arcade-pill.on')).toHaveCount(1);
});

// A throw that the rules say reaches the head, found by trying throws on a copy of the game.
const slingAtHead = page => page.evaluate(() => {
  const s = currentGame.instance._state(), L = SlingshotLogic;
  for (let p = L.CFG.maxSpeed; p >= 300; p -= 10) for (let a = -1.3; a <= 0.1; a += 0.02) {
    const c = JSON.parse(JSON.stringify(Object.assign({}, s, { rng: null }))); c.rng = () => 0.5;
    L.launch(c, Math.cos(a) * p, Math.sin(a) * p);
    const ev = []; for (let i = 0; i < 400 && c.phase === 'flying'; i++) ev.push(...L.step(c, 1 / 60));
    if (ev.includes('forehead')) { L.launch(s, Math.cos(a) * p, Math.sin(a) * p); return true; }
  }
  return false;
});

test("David's Slingshot: the foe ladder, aim from David only, pull past the edge, beat the lion, unlock the bear", async ({ page }) => {
  await page.addInitScript(() => localStorage.removeItem('cb-slingshot-foes'));
  await openGame(page, 'slingshot');
  // The foe ladder: only the lion is open.
  await expect(page.locator('.ds-panel')).toContainText('Choose your foe');
  await expect(page.locator('[data-foe="0"]')).toBeEnabled();
  await expect(page.locator('[data-foe="1"]')).toBeDisabled();
  await page.click('[data-go]');
  await expect(page.locator('.ds-panel')).toContainText('1 Samuel 17:34');
  await page.click('[data-go]');
  await expect(hud(page)).toContainText('The Lion');
  await page.waitForFunction(() => !currentGame.instance._state().paused);
  await page.waitForTimeout(900);                                         // David gathers his five stones
  await st(page, 's.walk = 0;');                                          // hold the lion still while we test aiming
  const box = await page.locator('.arcade-canvas').boundingBox();
  const k = box.width / 360, at = (x, y) => [box.x + x * k, box.y + y * k];
  // Pressing the open field doesn't aim.
  await page.mouse.move(...at(200, 200)); await page.mouse.down(); await page.mouse.move(...at(150, 260), { steps: 4 }); await page.mouse.up();
  expect(await st(page, 'return s.stones')).toBe(5);
  // Press on David's sling, pull back well past the edge of the field, and let go: the stone flies.
  await page.mouse.move(...at(58, 318)); await page.mouse.down();
  await page.mouse.move(box.x - 60, box.y + box.height + 80, { steps: 8 });
  await page.mouse.up();
  expect(await st(page, 'return s.stones')).toBe(4);
  await page.waitForFunction(() => currentGame.instance._state().phase === 'aim');
  // Two rounds against the lion.
  for (let round = 1; round <= 2; round++) {
    if (round === 2) { await page.click('[data-next]'); await expect(hud(page)).toContainText('Round 2/2'); await page.waitForTimeout(900); await st(page, 's.walk = 0;'); }
    expect(await slingAtHead(page)).toBe(true);
    if (round === 1) {
      await expect(page.locator('[data-next]')).toBeVisible({ timeout: 15_000 });
      await expect(page.locator('.ds-panel')).toContainText('Round 1 of 2 won');
    }
  }
  // The lion is beaten: the bear is unlocked, and that is remembered.
  await expect(page.locator('[data-next-foe]')).toBeVisible({ timeout: 15_000 });
  await expect(page.locator('.ds-panel')).toContainText('The Lion has fallen');
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem('cb-slingshot-foes')).cleared)).toBe(1);
  await page.click('[data-next-foe]');
  await expect(page.locator('.ds-panel')).toContainText('The Bear');
  expect(await page.evaluate(() => Storage.getHighScore('slingshot'))).toBeGreaterThan(0);
});

test("David's Slingshot: Goliath's shield-bearer, a lost round, the win, then years later the Giants of Gath", async ({ page }) => {
  await page.addInitScript(() => { localStorage.setItem('cb-slingshot-foes', JSON.stringify({ cleared: 2 })); localStorage.removeItem('cb-giants-foes'); });
  await openGame(page, 'slingshot');
  await expect(page.locator('[data-foe]')).toHaveCount(3);                  // the lion, the bear, Goliath: the giants are their own game
  await expect(page.locator('[data-foe="2"]')).toBeEnabled();
  await page.click('[data-foe="2"]');
  await expect(page.locator('.ds-panel')).toContainText('shield-bearer');
  await expect(page.locator('.ds-panel')).toContainText('1 Samuel 17:7');
  await page.click('[data-go]');
  await expect(hud(page)).toContainText('Goliath of Gath · Round 1/4');
  await page.waitForTimeout(900);
  await st(page, 's.stones = 1; s.phase = "aim";');
  await st(page, 'SlingshotLogic.launch(s, 150, 0);');
  await expect(page.locator('.arcade-over')).toContainText('Goliath of Gath still stands', { timeout: 10_000 });
  await page.click('.arcade-over .arcade-restart');                          // straight back into the round, no cards
  await expect(page.locator('.ds-panel')).toHaveCount(0);
  await page.waitForTimeout(900);
  // The last round: fell him, and the game points on to the giants, years later.
  await st(page, 's.round = 4; s.walk = 0;');
  expect(await slingAtHead(page)).toBe(true);
  await expect(page.locator('[data-all-done]')).toBeVisible({ timeout: 15_000 });
  await expect(page.locator('.ds-panel')).toContainText('1 Samuel 17:50');
  await page.locator('.ds-panel button', { hasText: 'Years later' }).click();
  await expect(page.locator('#arcadeTitle')).toHaveText('The Giants of Gath');
  await expect(page.locator('.ds-panel')).toContainText('2 Samuel 21:15');
  await expect(page.locator('[data-foe="3"]')).toBeEnabled();
  await expect(page.locator('[data-foe="4"]')).toBeDisabled();
  // Ishbi-benob: hold on until Abishai comes.
  await page.click('[data-go]');
  await expect(page.locator('.ds-panel')).toContainText('Abishai');
  await page.click('[data-go]');
  await expect(hud(page)).toContainText('Abishai in');
  await page.waitForTimeout(900);
  await st(page, 's.roundT = s.hold - 0.3;');
  await expect(page.locator('.arcade-banner', { hasText: 'Abishai comes to help' })).toBeVisible({ timeout: 5_000 });
  await expect(page.locator('[data-next-foe]')).toBeVisible({ timeout: 10_000 });
  await expect(page.locator('.ds-panel')).toContainText('Abishai the son of Zeruiah');
  await expect(page.locator('.ds-panel')).toContainText('Saph');
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem('cb-giants-foes')).cleared)).toBe(1);
});

test('Jericho March: line up the march, march in step, stay silent, then shout and the wall falls', async ({ page }) => {
  await openGame(page, 'towerdefense');
  // Line up front to back; a wrong pick shows a hint.
  await page.click('.jm-piece[data-piece="ark"]');
  await expect(page.locator('.jm-msg')).toContainText('armed men');
  for (const p of ['armed', 'priests', 'ark', 'rereward']) await page.click(`.jm-piece[data-piece="${p}"]`);
  await expect(page.locator('.jm-slots li.filled')).toHaveCount(4);
  await page.click('[data-go]');
  await expect(hud(page)).toContainText('Day 1 of 7');
  // Shouting now breaks the silence.
  await page.locator('.jm-shout').dispatchEvent('pointerdown');
  expect(await st(page, 'return s.noise')).toBe(1);
  await expect(page.locator('.arcade-banner')).toContainText('Joshua 6:10');
  // Hit the first note with the right key, right on time.
  await page.waitForFunction(() => { const s = currentGame.instance._state(); return s.notes[0] && s.clock >= s.notes[0].t - 0.02; });
  const kind = await st(page, 'return s.notes[0].kind');
  await page.keyboard.press(kind === 'horn' ? 'ArrowRight' : 'ArrowLeft');
  expect(await st(page, 'return s.notes[0].res')).toMatch(/perfect|good/);
  // Skip to the end of the seventh day: Joshua says shout.
  await st(page, 's.day = 7; s.phase = "shout"; s.shoutAt = s.clock;');
  await expect(page.locator('.jm-shout')).toHaveClass(/ready/, { timeout: 5_000 });
  await page.keyboard.press('s');
  await expect(page.locator('.arcade-over')).toContainText('The wall fell down flat', { timeout: 10_000 });
  await expect(page.locator('.arcade-over')).toContainText('Joshua 6:20');
  expect(await page.evaluate(() => Storage.getHighScore('towerdefense'))).toBeGreaterThan(1000);
  await page.click('.arcade-restart');
  await expect(page.locator('.jm-piece')).toHaveCount(4);
});

test('Jericho March: missing every note makes the march fall out of step, and the day starts again', async ({ page }) => {
  await openGame(page, 'towerdefense');
  for (const p of ['armed', 'priests', 'ark', 'rereward']) await page.click(`.jm-piece[data-piece="${p}"]`);
  await page.click('[data-go]');
  await st(page, 's.steady = 5;');
  await expect(page.locator('.jm-note')).toContainText('fell out of step', { timeout: 10_000 });
  await expect(page.locator('[data-go]')).toHaveText('Try again');
  await page.click('[data-go]');
  expect(await st(page, 'return [s.phase, s.day].join()')).toBe('march,1');
});

test('Down the Steep Place: one tap jumps the whole herd, and they run down into the sea', async ({ page }) => {
  await openGame(page, 'swine');
  await expect(hud(page)).toContainText('Tap to start');
  await page.keyboard.press('Space');
  expect(await st(page, 'return s.started')).toBe(true);
  // One rock well ahead, nothing else, so a slow test machine can't run the herd into anything early.
  await st(page, 's.obstacles = [{ x: s.x + 700, kind: "rock", hp: 1, w: 18, h: 15 }];');
  await page.waitForFunction(() => currentGame.instance._state().pigs.every(p => p.y === 0 && !p.pending));
  // Jump the next obstacle with the button at a good moment, and nobody falls.
  // Press the Jump button (inside the page, frame by frame, so a busy test machine can't make us late).
  await page.evaluate(() => new Promise(done => {
    const tick = () => {
      const s = currentGame.instance._state(), o = s.obstacles.find(x => x.x > s.x);
      if (o && o.x - s.x <= 60) {
        s.obstacles = s.obstacles.filter(x => x === o || x.x < s.x);   // just this one obstacle, then a clear run
        const b = document.querySelector('[data-ctl="jump"]');
        b.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, pointerId: 7 }));
        b.dispatchEvent(new PointerEvent('pointerup', { bubbles: true, pointerId: 7 }));
        done();
      } else requestAnimationFrame(tick);
    };
    tick();
  }));
  await page.waitForTimeout(2500);
  expect(await st(page, 'return s.lost')).toBe(0);
  // Skip to the cliff.
  await st(page, 's.obstacles = []; s.x = s.cfg.course - 40;');
  await expect(page.locator('.arcade-over')).toContainText('two thousand', { timeout: 15_000 });
  await expect(page.locator('.arcade-over')).toContainText('Mark 5:19');
  expect(await page.evaluate(() => Storage.getHighScore('swine'))).toBe(2000);
});

test('Count the Stars: one star at a time, tap it to count, misses cost hearts, then the sky fills', async ({ page }) => {
  await openGame(page, 'stars');
  await expect(page.locator('.st-panel')).toContainText('tap it before it fades');
  await page.click('[data-go]');
  await expect(hud(page)).toContainText('♥♥♥');
  await page.waitForFunction(() => { const s = currentGame.instance._state(); return s.star && s.star.age > 0.1; });
  // Click right on the star (in screen coordinates) to count it.
  const at = () => page.evaluate(() => {
    const s = currentGame.instance._state(), o = s.star;
    const r = document.querySelector('.arcade-canvas').getBoundingClientRect();
    return { x: r.left + o.x / 360 * r.width, y: r.top + o.y / 480 * r.height };
  });
  let pt = await at();
  await page.mouse.click(pt.x, pt.y);
  await expect(hud(page)).toContainText('⭐ 1');
  // The next one comes out; count it too.
  await page.waitForFunction(() => { const s = currentGame.instance._state(); return s.star && s.star.age > 0.05; });
  pt = await at();
  await page.mouse.click(pt.x, pt.y);
  await expect(hud(page)).toContainText('⭐ 2');
  // Let one fade: a heart is lost.
  await page.waitForFunction(() => currentGame.instance._state().star);
  await st(page, 's.star.age = s.star.life - 0.01;');
  await expect(hud(page)).toContainText('♥♥♡');
  // Two more misses end the game, and the sky fills.
  await st(page, 's.lives = 1;');
  await page.waitForFunction(() => currentGame.instance._state().star);
  await st(page, 's.star.age = s.star.life - 0.01;');
  await expect(page.locator('.arcade-over')).toContainText('Genesis 15:5', { timeout: 10_000 });
  expect(await page.evaluate(() => Storage.getHighScore('stars'))).toBeGreaterThanOrEqual(2);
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

test('Catch the Word: catch the words in order, read each whole verse, and finish the round', async ({ page }) => {
  await openGame(page, 'fillblank');
  await expect(hud(page)).toContainText('Verse 1 of 5');
  // A wrong word puts out a lamp.
  await page.waitForFunction(() => currentGame.instance._state().lanterns.some(l => !l.right && l.y > 0.15));
  const bad = await st(page, 'return s.lanterns.find(l => !l.right && l.y > 0.15).id');
  await page.locator(`.cwd-lantern[data-id="${bad}"]`).dispatchEvent('pointerdown');
  await expect(page.locator('.cwd-lamps .lit')).toHaveCount(4);
  for (let v = 0; v < 5; v++) {
    const ref = await st(page, 'return s.verse.ref'), n = await st(page, 'return s.verse.gaps.length');
    for (let k = 0; k < n; k++) {
      if (k === 0) await page.keyboard.press(String(await st(page, 'return s.lanterns.find(l => l.right).lane + 1')));
      else { const id = await st(page, 'return s.lanterns.find(l => l.right).id'); await page.locator(`.cwd-lantern[data-id="${id}"]`).dispatchEvent('pointerdown'); }
    }
    await readVerse(page, ref);
  }
  await expect(page.locator('.arcade-over')).toContainText('5 verses made whole');
  expect(await page.evaluate(() => Storage.getHighScore('fillblank'))).toBeGreaterThan(1000);
});

test("Nehemiah's Wall: how-to, place and upgrade a post, auto waves, pause, speed, and the wall finished", async ({ page }) => {
  await openGame(page, 'nehemiah');
  await expect(page.locator('.nw-guide')).toContainText('Upgrade:');
  await expect(page.locator('.nw-guide')).toContainText('Trumpeter');
  await page.click('.nw-guide [data-go]');
  await expect(page.locator('.nw-guide')).toHaveCount(0);
  // Pick the spearman, tap a square beside the road.
  await page.click('.nw-tool[data-tool="spear"]');
  const box = await page.locator('.arcade-canvas').boundingBox();
  const cell = box.width / 9;
  await page.mouse.click(box.x + cell * 2.5, box.y + cell * 3.5);
  expect(await st(page, 'return s.posts.map(p => p.kind).join()')).toBe('spear');
  await expect(hud(page)).toContainText('55 silver');
  // Tap it again: the info panel with its stats and the upgrade button.
  await page.mouse.click(box.x + cell * 2.5, box.y + cell * 3.5);
  await expect(page.locator('.nw-info')).toBeVisible();
  await expect(page.locator('.nw-info')).toContainText('Spearman');
  await expect(page.locator('.nw-info')).toContainText('Reach');
  await expect(page.locator('.nw-info')).toContainText('trains this post');
  await st(page, 's.silver += 100;');
  await page.click('.nw-info [data-act="upgrade"]');
  expect(await st(page, 'return s.posts[0].level')).toBe(2);
  await expect(page.locator('.nw-info .nw-stars')).toContainText('★★☆');
  // Start: the waves run by themselves.
  await page.click('[data-act="go"]');
  await expect(page.locator('[data-act="go"]')).toContainText('Pause');
  await page.waitForFunction(() => currentGame.instance._state().raiders.length > 0);
  // Pause freezes the raiders; Resume lets them go on.
  await page.click('[data-act="go"]');
  await expect(page.locator('[data-act="go"]')).toContainText('Resume');
  const d = await st(page, 'return s.raiders[0].d');
  await page.waitForTimeout(400);
  expect(await st(page, 'return s.raiders[0].d')).toBe(d);
  await page.click('[data-act="go"]');
  // Speed: 1x -> 2x -> 3x -> 1x.
  const speed = page.locator('[data-act="speed"]');
  await expect(speed).toHaveText('1×');
  await speed.click(); await expect(speed).toHaveText('2×');
  expect(await page.evaluate(() => currentGame.instance._speed())).toBe(2);
  await speed.click(); await expect(speed).toHaveText('3×');
  await speed.click(); await expect(speed).toHaveText('1×');
  // The next wave comes on its own after the breather.
  await st(page, 's.queue = []; s.raiders = [];');
  await expect(page.locator('[data-act="next"]')).toBeVisible();
  await st(page, 's.breather = 0.2;');
  await page.waitForFunction(() => currentGame.instance._state().wave === 2 && currentGame.instance._state().phase === 'wave');
  // Skip to the end of the last wave.
  await st(page, 's.wave = s.cfg.waves; s.queue = []; s.raiders = [];');
  await expect(page.locator('.arcade-over')).toContainText('The wall is finished', { timeout: 10_000 });
  await expect(page.locator('.arcade-over')).toContainText('Nehemiah 6:15');
  expect(await page.evaluate(() => Storage.getHighScore('nehemiah'))).toBeGreaterThan(0);
  expect(await page.evaluate(() => Storage.getHighScore('towerdefense'))).toBe(0);
});

test('The Ten Commandments: place them by tapping and dragging, then the quiz', async ({ page }) => {
  await openGame(page, 'commandments');
  await expect(page.locator('.tc-card')).toHaveCount(10);
  // A wrong place shakes and explains.
  await page.click('.tc-card[data-n="4"]');
  await page.click('.tc-slot[data-slot="5"]');
  await expect(page.locator('.tc-say')).toContainText('fourth one');
  // Tap the right place: it shows the KJV words.
  await page.click('.tc-slot[data-slot="4"]');
  await expect(page.locator('.tc-slot[data-slot="4"]')).toHaveClass(/filled/);
  await expect(page.locator('.tc-say')).toContainText('Remember the sabbath day');
  // Drag one onto its place.
  const card = page.locator('.tc-card[data-n="1"]'), slot = page.locator('.tc-slot[data-slot="1"]');
  const a = await card.boundingBox(), b = await slot.boundingBox();
  await page.mouse.move(a.x + a.width / 2, a.y + a.height / 2); await page.mouse.down();
  await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2, { steps: 10 }); await page.mouse.up();
  await expect(slot).toHaveClass(/filled/);
  // The rest by tapping.
  for (const n of [2, 3, 5, 6, 7, 8, 9, 10]) { await page.click(`.tc-card[data-n="${n}"]`); await page.click(`.tc-slot[data-slot="${n}"]`); }
  await page.click('[data-go]');
  // The quiz: answer each one right (with a number key for the first).
  for (let i = 0; i < 8; i++) {
    await expect(page.locator('.tc-quiz')).toContainText(`${i + 1} of 8`);
    const ans = await st(page, 'return s.quiz[s.qi].answer');
    const idx = await st(page, 'return s.quiz[s.qi].options.indexOf(s.quiz[s.qi].answer)');
    if (i === 0) await page.keyboard.press(String(idx + 1));
    else await page.click(`.quiz-opt[data-n="${ans}"]`);
    await expect(page.locator('.pk-say')).toContainText('Right!');
  }
  await expect(page.locator('.pk-end')).toContainText('8 / 8', { timeout: 10_000 });
  expect(await page.evaluate(() => Storage.getHighScore('commandments'))).toBeGreaterThan(800);
});

test("Noah's Ark: build the ark, two by two, the flood, the raven and the dove, and the rainbow", async ({ page }) => {
  await openGame(page, 'noah');
  await expect(page.locator('.noah-panel')).toContainText('Genesis 6:14-15');
  await page.click('[data-go]');
  // Chapter 1: stop each measuring line on the mark (Space works as well as a tap).
  await expect(hud(page)).toContainText('length: 300 cubits');
  for (let i = 0; i < 3; i++) {
    await page.waitForFunction(() => { const s = currentGame.instance._state(), r = NoahLogic.CFG.rulers[s.ruler]; return Math.abs(NoahLogic.rulerValue(s) - r.target) / r.max < 0.02; });
    if (i === 0) await page.keyboard.press(' ');
    else { const b = await page.locator('.arcade-canvas').boundingBox(); await page.mouse.click(b.x + b.width / 2, b.y + 40); }
    await page.waitForFunction(n => currentGame.instance._state().ruler > n || currentGame.instance._state().measureMisses > 0, i);
    if (await st(page, 'return s.ruler') === i) i--;                       // missed by a frame: try that line again
  }
  await expect(hud(page)).toContainText('pitch');
  // Pitch the hull by drawing across it.
  const box = await page.locator('.arcade-canvas').boundingBox();
  const k = box.width / 360, Hh = { x: 40, y: 250, w: 280, h: 110 };
  for (let y = Hh.y + 8; y < Hh.y + Hh.h; y += 22) {
    await page.mouse.move(box.x + (Hh.x - 10) * k, box.y + y * k); await page.mouse.down();
    await page.mouse.move(box.x + (Hh.x + Hh.w + 10) * k, box.y + y * k, { steps: 12 }); await page.mouse.up();
  }
  await expect(page.locator('.noah-panel')).toContainText('Two by two', { timeout: 6_000 });
  await expect(page.locator('.noah-panel')).toContainText('Thus did Noah');
  await page.click('[data-go]');
  // Chapter 2: a pair by tapping, then the rest hurry in with the rain.
  const pt = await page.evaluate(() => {
    const s = currentGame.instance._state(), seen = {};
    s.animals.forEach(a => { (seen[a.k] = seen[a.k] || []).push(a); });
    const [a, b] = Object.values(seen)[0];
    s.animals.forEach(x => { x.vx = 0; x.vy = 0; x.turn = 99; });
    const r = document.querySelector('.arcade-canvas').getBoundingClientRect(), f = r.width / 360;
    return [{ x: r.left + a.x * f, y: r.top + a.y * f }, { x: r.left + b.x * f, y: r.top + b.y * f }];
  });
  await page.mouse.click(pt[0].x, pt[0].y);
  await page.mouse.click(pt[1].x, pt[1].y);
  await expect(page.locator('.arcade-banner', { hasText: 'into the ark' })).toBeVisible();
  await st(page, 's.rain = s.cfg.rainTime - 0.1;');
  await expect(page.locator('.noah-panel')).toContainText('The flood', { timeout: 15_000 });
  await page.click('[data-go]');
  // Chapter 3: steering and leaning work; forty days pass. The buttons only show if asked for.
  await expect(page.locator('.noah-controls')).toBeHidden();
  await page.evaluate(() => GameLayer.setButtons(true));
  await expect(page.locator('.noah-controls')).toBeVisible();
  await page.keyboard.down('ArrowUp');
  await page.waitForFunction(() => currentGame.instance._state().ark.y < 280);
  await page.keyboard.up('ArrowUp');
  await page.locator('[data-ctl="leanR"]').dispatchEvent('pointerdown');
  await page.waitForFunction(() => currentGame.instance._state().lean === 1);       // the lean is read each frame
  await page.locator('[data-ctl="leanR"]').dispatchEvent('pointerup');
  await page.waitForFunction(() => currentGame.instance._state().lean === 0);
  await expect(hud(page)).toContainText('Day');
  await st(page, 's.chT = s.cfg.floodTime - 0.1;');
  await expect(page.locator('.noah-panel')).toContainText('The raven and the dove', { timeout: 6_000 });
  await page.click('[data-go]');
  await expect(page.locator('.noah-controls')).toBeHidden();
  // Chapter 4: the raven, then the dove twice; the second time she brings the olive leaf.
  await page.keyboard.press(' ');
  await expect(page.locator('.arcade-banner', { hasText: 'to and fro' })).toBeVisible();
  await page.waitForFunction(() => currentGame.instance._state().phase === 'dove1', null, { timeout: 6_000 });
  await st(page, 's.doveT = s.cfg.firstFlight;');
  await page.waitForFunction(() => currentGame.instance._state().phase === 'dove2', null, { timeout: 6_000 });
  await st(page, 's.doveT = 13; s.dove.x = s.cfg.tree.x; s.dove.y = s.cfg.tree.y - 12;');
  await page.waitForFunction(() => currentGame.instance._state().leaf);
  await st(page, 'const w = NoahLogic.windowPos(); s.dove.x = w.x; s.dove.y = w.y;');
  // Chapter 5: the rainbow, then the result.
  await expect(page.locator('.arcade-over')).toContainText('Genesis 9:13', { timeout: 15_000 });
  expect(await page.evaluate(() => Storage.getHighScore('noah'))).toBeGreaterThan(0);
});

test('Jonah: throw the wares overboard, ride the great fish, and tell Nineveh', async ({ page }) => {
  await openGame(page, 'jonah');
  await expect(page.locator('#arcadeMount .hint').first()).toContainText('The storm');
  const box = await page.locator('.arcade-canvas').boundingBox();
  const k = box.width / 360;
  await page.mouse.click(box.x + 180 * k, box.y + 200 * k);              // tap to begin
  await page.waitForFunction(() => currentGame.instance._state().crates.some(c => !c.gone));
  // Tap a crate where it is drawn on the tilting deck.
  const pt = await st(page, 'const c = s.crates.find(x => !x.gone), dx = c.x - 180; return { x: 180 + dx * Math.cos(s.tilt), y: 302 + dx * Math.sin(s.tilt) - 11 };');
  await page.mouse.click(box.x + pt.x * k, box.y + pt.y * k);
  expect(await st(page, 'return s.thrown')).toBe(1);
  // The rest of the crates, then on to the fish.
  await page.evaluate(() => new Promise(done => { const s = currentGame.instance._state(); const t = setInterval(() => { s.crates.forEach(c => { if (!c.gone) JonahLogic.tapCrate(s, c.x, c.y - 8); }); if (s.act !== 'storm') { clearInterval(t); done(); } }, 100); }));
  await readVerse(page, 'Jonah 1:17');
  await expect(page.locator('#arcadeMount .hint').first()).toContainText('great fish');
  // Steer with the keyboard.
  const y0 = await st(page, 'return s.fish.y');
  await page.keyboard.down('ArrowUp');
  await page.waitForFunction(y => currentGame.instance._state().fish.y < y, y0);
  await page.keyboard.up('ArrowUp');
  await st(page, 's.actT = s.cfg.fishTime - 0.2;');
  await readVerse(page, 'Jonah 3:2');
  // Tap the king.
  await page.mouse.click(box.x + 180 * k, box.y + 80 * k);
  expect(await st(page, 'return s.kingTold')).toBe(true);
  await st(page, 's.people.forEach(p => { if (!p.told) JonahLogic.tapPerson(s, p.x, p.y); });');
  await expect(page.locator('.arcade-over')).toContainText('All of Nineveh heard', { timeout: 10_000 });
  await expect(page.locator('.arcade-over')).toContainText('Jonah 3:10');
  expect(await page.evaluate(() => Storage.getHighScore('jonah'))).toBeGreaterThan(500);
});

test("Gideon's 300: choose the men who lap, creep in while the watchman looks away, then do as Gideon does", async ({ page }) => {
  await openGame(page, 'gideon');
  // The water: tap a man who laps with his hand to his mouth (Judges 7:5-6).
  await expect(page.locator('#arcadeMount .hint').first()).toContainText('hand to the mouth');
  await page.waitForFunction(() => GideonLogic.drinking(currentGame.instance._state()).some(m => m.lapper));
  const man = await page.evaluate(() => {
    const s = currentGame.instance._state(), m = GideonLogic.drinking(s).find(x => x.lapper);
    m.drink = 99;                                                          // hold still while we tap him
    const r = document.querySelector('.arcade-canvas').getBoundingClientRect(), f = r.width / 360;
    return { x: r.left + m.x * f, y: r.top + m.y * f };
  });
  await page.mouse.click(man.x, man.y);
  await expect(hud(page)).toContainText('Chosen: 10 of 300');
  // A kneeler chosen by the keyboard is a mistake.
  await page.waitForFunction(() => GideonLogic.drinking(currentGame.instance._state()).some(m => !m.lapper));
  await st(page, 'GideonLogic.drinking(s).forEach(m => { m.drink = 99; }); s.men = s.men.filter(m => m.state !== "drink" || !m.lapper);');
  await page.keyboard.press(' ');
  expect(await st(page, 'return s.wrongTaps')).toBe(1);
  // Three hundred: on to the camp.
  await st(page, 's.kept = s.cfg.keep - 1; const m = s.men.find(x => x.state === "walk") || s.men[0]; m.state = "drink"; m.lapper = true; m.drink = 99; GideonLogic.chooseMan(s, m.id);');
  await readVerse(page, 'Judges 7:7');
  await expect(page.locator('#arcadeMount .hint').first()).toContainText('Take your places');
  // Move a company while he looks away (the button), and get spotted while he looks.
  await st(page, 's.guard = "away"; s.guardT = 30;');
  await page.locator('[data-co="0"]').dispatchEvent('pointerdown');
  expect(await st(page, 'return s.pos[0]')).toBe(1);
  await st(page, 's.guard = "looking"; s.guardT = 30;');
  await page.keyboard.press('1');
  expect(await st(page, 'return [s.pos[0], s.spotted].join()')).toBe('0,1');
  await expect(page.locator('.arcade-banner', { hasText: 'Spotted' })).toBeVisible();
  // Everyone else into place (key presses while he looks away).
  await st(page, 's.guard = "away"; s.guardT = 30;');
  for (const k of ['1', '1', '1', '2', '2', '2', '3', '3', '3']) await page.keyboard.press(k);
  await expect(page.locator('.gd-act')).toHaveCount(4);
  await readVerse(page, 'Judges 7:15');
  // Pressing during Gideon's demonstration does nothing.
  await page.locator('[data-act="horn"]').dispatchEvent('pointerdown');
  expect(await st(page, 'return s.input.length')).toBe(0);
  // Repeat every round, the last one by key presses: 1 trumpets, 2 pitchers, 3 lamps, 4 shout.
  for (let r = 0; r < 4; r++) {
    await page.waitForFunction(() => currentGame.instance._state().phase === 'repeat', null, { timeout: 15_000 });
    const seq = await st(page, 'return s.seq.slice()');
    if (r < 3) for (const a of seq) await page.locator(`[data-act="${a}"]`).dispatchEvent('pointerdown');
    else { expect(seq.join()).toBe('horn,jar,lamp,shout'); for (const k of ['1', '2', '3', '4']) await page.keyboard.press(k); }
  }
  await expect(page.locator('.arcade-over')).toContainText('fled', { timeout: 10_000 });
  await expect(page.locator('.arcade-over')).toContainText('Judges 7:21');
  expect(await page.evaluate(() => Storage.getHighScore('gideon'))).toBeGreaterThan(1000);
});

test('Connect the Dots: draw through the verse, miss on a later word, finish for the picture, next level opens', async ({ page }) => {
  await page.addInitScript(() => localStorage.removeItem('cb-versepath'));
  await openGame(page, 'connectdots');
  await expect(page.locator('.vp-panel')).toContainText('Psalm 23:1');
  await page.locator('.vp-panel .primary-btn').click();
  await expect(page.locator('.vp-lv').nth(1)).toBeDisabled();
  const spot = await page.evaluate(() => {
    const s = currentGame.instance._state(), svg = document.querySelector('.vp-svg');
    svg.scrollIntoView({ block: 'center' });
    const r = svg.getBoundingClientRect(), used = [];
    return s.words.map(w => { const d = s.dots.find(x => x.word === w && !used.includes(x.id)); used.push(d.id); return { x: r.left + d.x / 340 * r.width, y: r.top + d.y / 440 * r.height }; });
  });
  // One drag through the first three words.
  await page.mouse.move(spot[0].x, spot[0].y);
  await page.mouse.down();
  await page.mouse.move(spot[1].x, spot[1].y, { steps: 8 });
  await page.mouse.move(spot[2].x, spot[2].y, { steps: 8 });
  await page.mouse.up();
  await expect(page.locator('.vp-stat')).toContainText('3/9 words');
  // Choosing a word that comes later is a miss.
  await page.mouse.click(spot[6].x, spot[6].y);
  await expect(page.locator('.vp-stat')).toContainText('1 miss');
  // Undo, then tap the rest in order.
  await page.locator('.vp-undo').click();
  await expect(page.locator('.vp-stat')).toContainText('2/9 words');
  for (let i = 2; i < spot.length; i++) await page.mouse.click(spot[i].x, spot[i].y);
  await expect(page.locator('.vp-board')).toHaveClass(/won/);
  await expect(page.locator('.vp-panel')).toContainText('The LORD is my shepherd; I shall not want.');
  await expect(page.locator('.vp-lv').nth(1)).toBeEnabled();
  await page.locator('.vp-panel .primary-btn').click();
  await expect(page.locator('.vp-panel')).toContainText('Genesis 1:1');
});

test('Connect the Dots: a timed level with decoys ends when the clock runs out', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('cb-versepath', JSON.stringify({ stars: [3, 3, 3, 0, 0, 0, 0, 0] })));
  await openGame(page, 'connectdots');
  await expect(page.locator('.vp-panel')).toContainText('Psalm 119:105');
  await page.locator('.vp-panel .primary-btn').click();
  await expect(page.locator('.vp-timebar')).toBeVisible();
  const decoy = await page.evaluate(() => { const s = currentGame.instance._state(), d = s.dots.find(x => x.decoy); document.querySelector(`.vp-dot[data-id="${d.id}"]`).focus(); return d.word; });
  await page.keyboard.press('Enter');
  expect(await st(page, 'return [s.mistakes, s.timeLeft <= s.cfg.time - 5].join()')).toBe('1,true');
  await st(page, 's.timeLeft = 0.2;');
  await expect(page.locator('.vp-panel')).toContainText('Out of time');
  expect(decoy.length).toBeGreaterThan(0);
});

test("Saul's Camp: creep through the cave and cut Saul's robe, get caught in the camp, and call from the hill", async ({ page }) => {
  await openGame(page, 'saulscamp');
  await expect(page.locator('.sc-panel')).toContainText('1 Samuel 24:3');
  await page.click('[data-go]');
  // The arrow keys take one step at a time.
  await page.keyboard.press('ArrowLeft');
  expect(await st(page, 'return [s.x, s.y].join()')).toBe('3,10');
  // The on-screen pad works too.
  await page.evaluate(() => GameLayer.setButtons(true));                     // the pause menu's on-screen buttons
  await page.locator('.sc-dpad .dpad-btn').filter({ hasText: '↑' }).click();
  await page.evaluate(() => GameLayer.setButtons(false));
  expect(await st(page, 'return [s.x, s.y].join()')).toBe('3,9');
  // Tapping beside David steps toward the tap.
  const box = await page.locator('.arcade-canvas').boundingBox();
  const k = box.width / 360;
  await page.mouse.click(box.x + (3 * 40 + 20) * k, box.y + (8 * 40 + 20) * k);
  expect(await st(page, 'return [s.x, s.y].join()')).toBe('3,8');
  // Beside Saul, moving into him cuts off the skirt of his robe; then back to the mouth of the cave.
  await st(page, 'const z = s.sleepers.find(q => q.kind === "saul"); s.x = z.x; s.y = z.y + 1; s.sinceMove = 9;');
  await page.keyboard.press('ArrowUp');
  await expect(page.locator('.arcade-banner')).toContainText('skirt of Saul');
  expect(await st(page, 'return s.got.join()')).toBe('robe');
  await st(page, 's.x = s.start.x; s.y = s.start.y - 1; s.sinceMove = 9; s.sleepers.forEach(z => { z.meter = 0; });');
  await page.keyboard.press('ArrowDown');
  await expect(page.locator('[data-next]')).toBeVisible();
  await expect(page.locator('.sc-panel')).toContainText('cut off the skirt of Saul’s robe privily');
  // The camp: rushing wakes somebody, and the level starts again.
  await page.click('[data-next]');
  await expect(page.locator('.sc-panel')).toContainText('1 Samuel 26:7');
  await page.click('[data-go]');
  // (Everyone is a hair from waking, and the last step was just now, so the meters barely settle
  // before the key press lands. At 0.98 and standing still they could settle too far first.)
  await st(page, 's.sinceMove = 0; s.sleepers.forEach(z => { z.meter = 0.999; });');
  await page.keyboard.press('ArrowUp');
  await expect(page.locator('[data-retry]')).toBeVisible();
  await expect(page.locator('.sc-panel')).toContainText('woke');
  await page.click('[data-retry]');                                          // the same level at once, no card
  await expect(page.locator('.sc-panel')).toHaveCount(0);
  expect(await st(page, 'return [s.level, s.over, s.got.length].join()')).toBe('1,false,0');
  // The hill: reach the top, then call to Abner and hear Saul's answer.
  await page.evaluate(() => currentGame.instance._level(2));
  await page.click('[data-go]');
  await st(page, 's.x = s.top.x; s.y = s.top.y + 1; s.sinceMove = 9;');
  await page.keyboard.press('ArrowUp');
  for (const line of ['Answerest thou not, Abner?', 'Who art thou that criest to the king?', 'see where the king’s spear is', 'Blessed be thou, my son David']) {
    await expect(page.locator('.sc-panel')).toContainText(line);
    await page.click('[data-go]');
  }
  await expect(page.locator('.arcade-over')).toContainText('spared the LORD’s anointed');
  expect(await page.evaluate(() => Storage.getHighScore('saulscamp'))).toBeGreaterThan(0);
});

test('Exodus Escape: real touch swipes change lanes, jump and slide; the desert gives way to the sea', async ({ page }) => {
  await openGame(page, 'runner');
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 5 });
  const box = await page.locator('.arcade-canvas').boundingBox();
  const cx = box.x + box.width / 2, cy = box.y + box.height * 0.6;
  // A finger swipe, sent as real touch events: down, a few moves, up.
  async function swipe(dx, dy, steps = 4) {
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: cx, y: cy }] });
    for (let i = 1; i <= steps; i++) await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: cx + dx * i / steps, y: cy + dy * i / steps }] });
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  }
  await swipe(-80, 0);
  expect(await st(page, 'return [s.started, s.lane].join()')).toBe('true,-1');
  await st(page, 's.nextRow = 1e9; s.obstacles = []; s.jewels = [];');
  await swipe(90, 6);
  expect(await st(page, 'return s.lane')).toBe(0);
  // A quick flick with a single move still counts.
  await swipe(0, -60, 1);
  expect(await st(page, 'return s.vy > 0 || s.y > 0')).toBe(true);
  await page.waitForFunction(() => currentGame.instance._state().y === 0);
  await swipe(0, 70);
  expect(await st(page, 'return s.slide > 0')).toBe(true);
  // The desert first, then the sea parts.
  await expect(hud(page)).toContainText('The desert');
  await st(page, 's.dist = ExodusEscapeLogic.CFG.desertEnd - 2; s.chase = 0;');
  await readVerse(page, 'Exodus 14:21');
  await expect(hud(page)).toContainText('The sea parts', { timeout: 5_000 });
  await st(page, 's.dist = ExodusEscapeLogic.CFG.desertEnd + ExodusEscapeLogic.CFG.parting - 1;');
  await expect(page.locator('.arcade-banner', { hasText: 'midst of the sea' })).toBeVisible({ timeout: 5_000 });
  await expect(hud(page)).toContainText('to the far shore');
});

test('Jordan Crossing: the spies cross the flood on logs and stepping stones, then the waters stand up', async ({ page }) => {
  await openGame(page, 'frogger');
  await expect(hud(page)).toContainText('spies 0/2');
  // Onto the near bank, then a stepping stone that holds; outlines show only safe squares.
  await page.keyboard.press('ArrowUp');
  expect(await st(page, 'return s.py')).toBe(10);
  await st(page, 's.river[9].items = [{ x: 3, len: 3, look: 0 }]; s.river[9].speed = 0;');
  await page.keyboard.press('ArrowUp');
  await page.waitForTimeout(300);
  expect(await st(page, 'return [s.py, s.cause].join()')).toBe('9,');
  // Open water carries you back.
  await st(page, 's.river[8].stones.forEach(t => { t.under = true; t.sinks = true; t.phase = 5; });');
  await page.keyboard.press('ArrowUp');
  await expect(page.locator('.arcade-banner')).toContainText('current carries you back');
  await page.waitForFunction(() => currentGame.instance._state().py === 11);
  // Both spies home: the waters stand up, and act 2 begins.
  await st(page, 's.py = 1; s.px = 4; s.pause = 0;');
  await page.keyboard.press('ArrowUp');
  await readVerse(page, 'Joshua 2:24');
  await expect(hud(page)).toContainText('spies 1/2');
  await page.waitForFunction(() => currentGame.instance._state().py === 11);
  await st(page, 's.py = 1; s.px = 4;');
  await page.keyboard.press('ArrowUp');
  await expect(hud(page)).toContainText('The waters stand up');
  await readVerse(page, 'Joshua 3:16');
  await expect(hud(page)).toContainText('0/12', { timeout: 8_000 });
  await expect(page.locator('#arcadeMount .hint').first()).toContainText('Carry each stone');
  // The last stone: the memorial, then the result.
  await st(page, 's.lanes.forEach(l => { if (l) l.items = []; }); s.stones = 11; s.started = true; s.py = 1; s.carrying = true;');
  await page.keyboard.press('ArrowUp');
  await expect(hud(page)).toContainText('Twelve stones at Gilgal');
  await readVerse(page, 'Joshua 4:22');
  await expect(page.locator('.arcade-over')).toContainText('All twelve stones', { timeout: 10_000 });
});

test('The Golden Calf: cast down the tables, grind the calf, hew two tables, write the ten words', async ({ page }) => {
  await openGame(page, 'calf');
  await expect(page.locator('#arcadeMount .hint').first()).toContainText('cast them down');
  await page.keyboard.press(' ');
  await expect(page.locator('#arcadeMount .hint').first()).toContainText('Grind the calf', { timeout: 5_000 });
  // Grind by drawing circles round the calf.
  const box = await page.locator('.arcade-canvas').boundingBox();
  const k = box.width / 360, cx = box.x + 180 * k, cy = box.y + 290 * k;
  await page.mouse.move(cx + 90 * k, cy); await page.mouse.down();
  for (let a = 0; a <= Math.PI * 2 * 3; a += 0.3) await page.mouse.move(cx + Math.cos(a) * 90 * k, cy + Math.sin(a) * 90 * k);
  await page.mouse.up();
  expect(await st(page, 'return s.ground > 0.3')).toBe(true);
  // ...and the keys finish it.
  for (let i = 0; i < 40 && await st(page, 'return s.act') === 'calf'; i++) await page.keyboard.press(i % 2 ? 'ArrowLeft' : 'ArrowRight');
  await readVerse(page, 'Exodus 34:1');
  await expect(page.locator('#arcadeMount .hint').first()).toContainText('Hew two new tables');
  // Trace the first table with the pointer, the second with the keys.
  const pts = await st(page, 'return s.path.map(p => [p.x, p.y])');
  await page.mouse.move(box.x + pts[0][0] * k, box.y + pts[0][1] * k); await page.mouse.down();
  for (const [x, y] of pts) await page.mouse.move(box.x + x * k, box.y + y * k, { steps: 2 });
  await page.mouse.up();
  expect(await st(page, 'return s.tablet')).toBe(1);
  for (let i = 0; i < 80 && await st(page, 'return s.act') === 'hew'; i++) await page.keyboard.press('ArrowRight');
  await readVerse(page, 'Exodus 34:4');
  // Write the ten words in order (one out of turn first).
  await expect(page.locator('.gc-word')).toHaveCount(10);
  await page.locator('.gc-word[data-n="5"]').click();
  expect(await st(page, 'return s.mistakes')).toBe(1);
  for (let n = 1; n <= 10; n++) await page.locator(`.gc-word[data-n="${n}"]`).click();
  await expect(page.locator('.arcade-over')).toContainText('Exodus 34:6', { timeout: 10_000 });
  expect(await page.evaluate(() => Storage.getHighScore('calf'))).toBeGreaterThan(0);
});
