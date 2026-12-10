// Full-screen games (js/games/layer.js) on an emulated touch phone: the layer covers the screen,
// the page can't scroll, real touch swipes work anywhere and chain without lifting, losing starts
// the same level again with one tap (but not a stray one), and things bump where they are drawn.
const { test, expect, startApp, tab, expectView, unlockEverything } = require('./helpers/fixtures');

test.use({ hasTouch: true, isMobile: true, viewport: { width: 390, height: 844 } });

const st = (page, fn) => page.evaluate(f => new Function('s', f)(currentGame.instance._state()), fn);

async function open(page, id, play = true) {
  await page.evaluate(g => openArcadeGame(g, { returnTab: 'hub' }), id);
  await expectView(page, 'view-arcade');
  if (play && await page.locator('#glGo').isVisible()) await page.locator('#glGo').tap();
}

// A finger: real touch events through the browser, so touch-action, scrolling and pointer events
// all behave as they do on a phone. path: [[x, y], ...]
async function finger(page) {
  const cdp = await page.context().newCDPSession(page);
  const send = (type, pts) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: pts });
  return {
    async draw(path, steps = 4) {
      await send('touchStart', [{ x: path[0][0], y: path[0][1] }]);
      for (let i = 1; i < path.length; i++) {
        const [a, b] = path[i - 1], [c, d] = path[i];
        for (let k = 1; k <= steps; k++) await send('touchMove', [{ x: a + (c - a) * k / steps, y: b + (d - b) * k / steps }]);
      }
      await send('touchEnd', []);
    }
  };
}

for (const size of [{ width: 390, height: 844 }, { width: 375, height: 667 }]) {
  test(`every arcade game fills a ${size.width}x${size.height} phone, with no arrow pad and nothing off the screen`, async ({ page }) => {
    test.setTimeout(150_000);
    await page.setViewportSize(size);
    await startApp(page);
    const ids = await page.evaluate(() => GameRegistry.all().filter(g => g.arcade).map(g => g.id));
    expect(ids.length).toBeGreaterThanOrEqual(19);
    for (const id of ids) {
      await test.step(id, async () => {
        await open(page, id);
        await page.waitForTimeout(150);
        const r = await page.evaluate(() => {
          const box = el => { const b = el.getBoundingClientRect(); return { l: b.left, t: b.top, r: b.right, b: b.bottom, w: b.width, h: b.height }; };
          const layer = document.getElementById('view-arcade'), mount = document.getElementById('arcadeMount');
          const c = mount.querySelector('canvas') || mount.querySelector('.cwd');
          const shown = el => getComputedStyle(el).display !== 'none' && el.getBoundingClientRect().height > 0;
          return {
            layer: box(layer), c: box(c), mount: box(mount),
            nav: shown(document.querySelector('.bottom-nav')),
            pads: [...mount.querySelectorAll('.arcade-dpad, .arcade-controls')].filter(shown).length,
            off: [...mount.children].filter(shown).map(el => ({ c: el.className, ...box(el) })).filter(b => b.b > innerHeight + 1 || b.r > innerWidth + 1 || b.l < -1).map(b => b.c)
          };
        });
        expect([r.layer.l, r.layer.t, Math.round(r.layer.r), Math.round(r.layer.b)], `${id}: the layer covers the screen`).toEqual([0, 0, size.width, size.height]);
        expect(r.nav, `${id}: the bottom menu is hidden`).toBe(false);
        expect(r.pads, `${id}: no arrow pads`).toBe(0);
        expect(r.off, `${id}: nothing hangs off the screen`).toEqual([]);
        expect(r.c.w > size.width * 0.93 || r.c.h > r.mount.h * 0.7, `${id}: the game is as large as fits (${Math.round(r.c.w)}x${Math.round(r.c.h)})`).toBe(true);
      });
    }
  });
}

test('the page cannot scroll while a game is open, and closing puts the reader back where they were', async ({ page }) => {
  await startApp(page);
  await unlockEverything(page);
  await tab(page, 'hub');
  const card = page.locator('.game-card[data-game="pacman"]');
  await card.scrollIntoViewIfNeeded();
  const y = await page.evaluate(() => window.scrollY);
  expect(y).toBeGreaterThan(100);
  await card.tap();
  await page.locator('#glGo').tap();
  const f = await finger(page);
  const top = () => page.evaluate(() => [window.scrollY, document.getElementById('view-arcade').getBoundingClientRect().top, document.getElementById('arcadeMount').scrollTop].join());
  const before = await top();
  await f.draw([[200, 300], [200, 700]], 8);
  await f.draw([[200, 700], [200, 120]], 8);
  expect(await top()).toBe(before);
  await page.locator('#backFromArcade').tap();
  await expectView(page, 'view-hub');
  expect(Math.abs(await page.evaluate(() => window.scrollY) - y)).toBeLessThan(5);
  // Scrolling works again.
  expect(await page.evaluate(() => [document.body.classList.contains('game-open'), document.body.style.top, getComputedStyle(document.body).position].join())).toBe('false,,static');
  await f.draw([[200, 600], [200, 300]], 8);
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(y + 50);
});

test('swipes register during the move, chain without lifting, and work beside the picture too', async ({ page }) => {
  await startApp(page);
  await open(page, 'pacman');
  await page.evaluate(() => { window.turns = []; const was = window.SW = []; const s = currentGame.instance._state(); Object.defineProperty(s.player, 'want', { set(v) { was.push(v); this._w = v; }, get() { return this._w; } }); });
  const f = await finger(page);
  // One finger, four turns, starting in the empty space under the maze.
  const c = await page.locator('.arcade-canvas').boundingBox();
  const y = c.y + c.height + 40;
  expect(y).toBeLessThan(840);
  await f.draw([[200, y], [130, y], [130, y - 90], [220, y - 90], [220, y - 20]], 6);
  expect(await page.evaluate(() => SW.filter(Boolean).join())).toBe('left,up,right,down');
  // Not on release: with the finger still down the step has already been taken.
  await open(page, 'frogger');
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: 200, y: 500 }] });
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: 200, y: 475 }] });
  expect(await st(page, 'return s.py')).toBe(10);
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: 200, y: 300 }] });
  expect(await st(page, 'return s.py'), 'a long swipe is one step').toBe(10);
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
});

test('pause stops the clock; on-screen buttons can be turned on for anyone who cannot swipe, and are remembered', async ({ page }) => {
  await startApp(page);
  await open(page, 'runner', false);
  await expect(page.locator('.gl-card')).toContainText('change lane');           // the how-to is on the start card
  await page.locator('#glGo').tap();
  await st(page, 's.started = true; s.nextRow = 1e9; s.obstacles = [];');
  await page.waitForFunction(() => currentGame.instance._state().dist > 2);
  await page.locator('#glPause').tap();
  const d = await st(page, 'return s.dist');
  await page.waitForTimeout(400);
  expect(await st(page, 'return s.dist')).toBe(d);
  await page.locator('#glButtons').check();
  await page.locator('#glGo').tap();
  await expect(page.locator('[data-ctl="left"]')).toBeVisible();
  await page.locator('[data-ctl="left"]').tap();
  expect(await st(page, 'return s.lane')).toBe(-1);
  await page.waitForFunction(x => currentGame.instance._state().dist > x, d);
  await open(page, 'saulscamp');
  await expect(page.locator('.sc-dpad')).toBeVisible();
  // Off again from the pause menu (Escape opens it on a computer).
  await page.keyboard.press('Escape');
  await page.locator('#glButtons').uncheck();
  await page.keyboard.press('Escape');
  await expect(page.locator('.gl-menu')).toHaveCount(0);
  await expect(page.locator('.sc-dpad')).toBeHidden();
});

test('losing: a stray tap or key does nothing, then one press plays the same level again', async ({ page }) => {
  await startApp(page);
  await open(page, 'runner');
  await st(page, 's.started = true; s.dist = ExodusEscapeLogic.CFG.desertEnd + ExodusEscapeLogic.CFG.parting + 300; s.zone = "sea"; s.nextRow = 1e9; s.obstacles = [{ z: 0.5, lane: 0, kind: "block", look: 0 }];');
  // Keep hammering, as a player would at the moment of the crash.
  await page.evaluate(() => new Promise(done => {
    window.early = null;
    const t = setInterval(() => {
      window.dispatchEvent(new KeyboardEvent('keydown', { key: ' ', bubbles: true }));
      const b = document.querySelector('.arcade-restart');
      if (b) { window.early = b.disabled; b.click(); clearInterval(t); done(); }
    }, 20);
  }));
  expect(await page.evaluate(() => early)).toBe(true);
  await expect(page.locator('.arcade-over')).toBeVisible();
  const btn = page.locator('.arcade-restart');
  await expect(btn).toHaveText('Try again');
  const b = await btn.boundingBox();
  expect(b.height).toBeGreaterThanOrEqual(52);
  expect(b.y + b.height).toBeLessThan(844);
  await btn.tap();
  await expect(page.locator('.arcade-over, .gl-menu, .jm-panel')).toHaveCount(0);
  expect(await st(page, 'return [s.zone, s.started, s.over].join()')).toBe('sea,true,false');

  // Manna Maze: the day you were on. Enter works as well as a tap.
  await open(page, 'pacman');
  await st(page, 's.started = true; s.day = 4; s.lives = 0; s.dying = 0.05;');
  await expect(page.locator('.arcade-restart')).toBeEnabled({ timeout: 5_000 });
  await page.keyboard.press('Enter');
  await expect(page.locator('.arcade-over')).toHaveCount(0);
  expect(await st(page, 'return [s.day, s.lives, s.over].join()')).toBe('4,3,false');

  // David's Slingshot: the round you were on.
  await open(page, 'slingshot');
  await page.locator('[data-go]').tap();
  await page.locator('[data-go]').tap();
  await page.waitForTimeout(900);
  await st(page, 's.round = 2; s.gx = 151; s.walk = 60; s.surge = false;');
  await expect(page.locator('.arcade-restart')).toBeEnabled({ timeout: 8_000 });
  await page.keyboard.press(' ');
  await expect(page.locator('.arcade-over, .ds-panel')).toHaveCount(0);
  expect(await st(page, 'return [s.round, s.stones, s.over].join()')).toBe('2,5,false');

  // Nehemiah's Wall: the wave you lost, with your posts still standing.
  await open(page, 'nehemiah');
  await page.locator('[data-go]').tap();
  await st(page, 'const L = NehemiahLogic; let n = 0; for (let r = 0; r < L.CFG.ROWS && n < 2; r++) for (let c = 0; c < L.CFG.COLS && n < 2; c++) if (L.build(s, "builder", c, r)) n++; L.start(s);');
  await st(page, 's.queue = []; s.raiders = []; s.breather = 0;');
  await page.waitForFunction(() => currentGame.instance._state().phase === 'break');
  await st(page, 'NehemiahLogic.nextNow(s); s.wall = 0;');
  await expect(page.locator('.arcade-restart')).toHaveText('Try again', { timeout: 8_000 });
  await page.locator('.arcade-restart').tap();
  expect(await st(page, 'return [s.wave, s.phase, s.posts.length, s.over].join()')).toBe('1,break,2,false');
});

test('a Story stop: the way to the next reading is on the start card, the pause menu and the result', async ({ page }) => {
  await startApp(page);
  await page.evaluate(() => StoryEngine.ensureBooks(['Genesis']));
  await page.evaluate(() => openArcadeGame('fillblank', { returnTab: 'story', beat: StoryEngine.allBeatsFlat().find(b => b.id === 'gen1a-game') }));
  await expect(page.locator('.gl-card #beatBarBtn')).toContainText('Next reading');
  await page.locator('#glGo').tap();
  await page.locator('#glPause').tap();
  await expect(page.locator('.gl-card #beatBarBtn')).toBeVisible();
  await page.locator('#glGo').tap();
  await st(page, 's.lamps = 1;');
  await page.waitForFunction(() => currentGame.instance._state().lanterns.some(l => !l.right));
  const id = await st(page, 'return s.lanterns.find(l => !l.right).id');
  await page.locator(`.cwd-lantern[data-id="${id}"]`).dispatchEvent('pointerdown');
  await page.locator('.arcade-onward').tap();
  await expectView(page, 'view-story-read');
  expect(await page.evaluate(() => StoryEngine.isBeatComplete({ id: 'gen1a-game' }))).toBe(true);
  expect(await page.evaluate(() => document.body.classList.contains('game-open'))).toBe(false);
});

test('hitboxes match the drawings: measured from the pixels, never wider than what you see', async ({ page }) => {
  await startApp(page);
  let checked = 0;
  for (const id of ['frogger', 'swine', 'galaga', 'noah']) {
    await open(page, id);
    const rows = await page.evaluate(() => {
      const c = document.createElement('canvas'); c.width = 260; c.height = 200;
      const g = c.getContext('2d', { willReadFrequently: true });
      const set = currentGame.instance._sprites(g), out = [];
      try {
        set.list.forEach(sp => {
          g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.clearRect(0, 0, 260, 200);
          const hit = sp.draw();
          const d = g.getImageData(0, 0, 260, 200).data;
          let l = 999, r = -1, t = 999, b = -1;
          for (let y = 0; y < 200; y++) for (let x = 0; x < 260; x++) if (d[(y * 260 + x) * 4 + 3] > 110) { l = Math.min(l, x); r = Math.max(r, x + 1); t = Math.min(t, y); b = Math.max(b, y + 1); }
          out.push({ name: sp.name, hit, drawn: { l, r, t, b } });
        });
      } finally { set.done(); }
      return out;
    });
    rows.forEach(({ name, hit, drawn }) => {
      const what = `${id} ${name}: hit ${hit.l.toFixed(0)}..${hit.r.toFixed(0)}, drawn ${drawn.l}..${drawn.r}`;
      expect(hit.l, what).toBeGreaterThanOrEqual(drawn.l - 1.5);
      expect(hit.r, what).toBeLessThanOrEqual(drawn.r + 1.5);
      expect((hit.r - hit.l) / (drawn.r - drawn.l), what + ' (too small to be fair the other way)').toBeGreaterThan(0.55);
      if (hit.t != null) {
        const v = `${id} ${name}: hit ${hit.t.toFixed(0)}..${hit.b.toFixed(0)} down, drawn ${drawn.t}..${drawn.b}`;
        expect(hit.t, v).toBeGreaterThanOrEqual(drawn.t - 1.5);
        expect(hit.b, v).toBeLessThanOrEqual(drawn.b + 1.5);
      }
      checked++;
    });
  }
  expect(checked).toBeGreaterThanOrEqual(19);
});
