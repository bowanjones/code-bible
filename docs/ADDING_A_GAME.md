# Adding an arcade game

Flappy Dove (`js/games/flappy.js`) is the reference. Copy its shape for the next game
(Quiz Duel, Exodus Escape, Jordan Crossing, and the rest of `docs/GAME_IDEAS.md`).

## The shape

A game is one file with two halves.

**1. The rules: pure, no browser.** Everything that decides what happens lives in a plain
object (`FlappyDoveLogic`): `newState(rng)`, an input function (`flap`), and `step(state, dt)`
that returns events like `'score'` or `'dead'`. It touches no DOM, canvas, or timers, and takes
its randomness as a parameter. That means Node can test it in milliseconds, and a **bot** can
play it to prove the game is winnable and fair.

**2. The screen: thin.** `GameRegistry.register({ id, title, sub, mount(container) })` builds the
canvas and HUD with the helpers in `js/games/arcade-engine.js` (`makeCanvas`, `makeHud`, `loop`,
`bindPointer`, `makeOverlayButton`), calls the rules each frame, and draws the state. It returns
`{ unmount() }`, which must stop the loop and remove every listener it added.

Rules of thumb:

- Read the HUD and game-over screen from the **state**, not from events, so tests can steer the
  state directly (Flappy exposes `_state()` on the object `mount` returns for exactly this).
- Save scores with `Storage.saveHighScore(id, score)` (returns `true` for a new best).
- Keep to one file in `js/games/` and give it a Scripture anchor in the header comment.

## Wiring checklist

1. **The file:** `js/games/<id>.js`. If a stub already exists, delete its `stub: true` line.
2. **Load it:** `index.html` and `sw.js` (no `?v=`; the site build versions every file automatically).
   It loads after `arcade-engine.js`.
3. **The Library card:** a `<button class="game-card" data-game="<id>">` in `index.html`
   (stubs already have one).
4. **The Story (optional):** give a beat `gameId: '<id>'` in an arc. A game with a beat is locked in
   the Library until the reader reaches it; a game with no beat is free play. Finish an arc with a
   recap, then the finale game. `tests/unit/arcs.test.js` enforces that and refuses placeholder games.
5. **Tests:**
   - `tests/unit/<id>.test.js` for the rules (copy `flappy.test.js`: movement, scoring, ending,
     fairness of generated levels, and a winnability bot).
   - A browser test in `tests/e2e/games.spec.js` that plays it end to end.
   - `games.spec.js` and `arcs.spec.js` already open every game and every Story stop.

Run `npm test` before you push; the deploy runs the same checks.

## Full-screen games

Register a canvas game with `arcade: true` and it opens in the full-screen layer
(`js/games/layer.js`). The layer takes care of:

- **How to play.** Your `.hint` paragraph is hidden and shown on the start card and in the pause menu.
- **Size and colour.** Call `ArcadeUtil.autoFit(canvas, container)`. The canvas becomes as large as fits,
  and the screen around it takes the colours of its top and bottom edges (so don't draw bars right on the edge).
- **Pause.** Run the game with `ArcadeUtil.loop`; it stands still while a menu or card is up.
- **Swipes.** `ArcadeUtil.bindSwipe` works anywhere on the screen and chains without lifting.
  `makeDpad` / `makeControls` buttons only appear if the player turns on "On-screen buttons".

Between levels use `ArcadeUtil.verseCard(stage, { kicker, title, verse: { text, ref }, note })`. Write the verse as
`{ text: '…', ref: 'Book 1:2' }` and `tests/unit/game-feel.test.js` checks it against the KJV.

When the player loses, call `ArcadeUtil.showResult(stage, { lost: true, onRestart })`, where `onRestart` starts the
*same level* at once, with no cards. `ArcadeUtil.lostLevel(id, level)` and `ArcadeUtil.ease(id, level)` give quiet help
after a few losses.

Keep the size of anything that collides in the Logic, next to what is drawn, and add it to the game's `_sprites()` so
`tests/e2e/fullscreen.spec.js` can measure the drawing against the hitbox.
