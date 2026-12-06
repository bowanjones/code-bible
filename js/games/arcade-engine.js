// arcade-engine.js
// Small shared toolkit so each arcade game doesn't reinvent canvas setup,
// theming, the game loop, or touch/keyboard input.

const ArcadeUtil = {
  // Read a theme color from CSS variables so games match light/dark mode.
  css(varName, fallback) {
    const v = getComputedStyle(document.body).getPropertyValue(varName).trim();
    return v || fallback;
  },

  // Creates a canvas with a fixed internal resolution that scales to fit its container.
  //   opts.hidpi: draw at the screen's pixel density so it stays sharp on a phone. The
  //   canvas then keeps logicalWidth/logicalHeight (= w, h) and ArcadeUtil.context(c)
  //   returns a 2D context already scaled, so the game still draws in w x h units.
  makeCanvas(w, h, opts) {
    const c = document.createElement('canvas');
    const r = opts && opts.hidpi ? Math.min(2, Math.max(1, (typeof window !== 'undefined' && window.devicePixelRatio) || 1)) : 1;
    c.width = Math.round(w * r);
    c.height = Math.round(h * r);
    c.logicalWidth = w;
    c.logicalHeight = h;
    c.pixelRatio = r;
    c.style.width = '100%';
    c.style.maxWidth = w + 'px';
    c.style.display = 'block';
    c.style.margin = '0 auto';
    c.style.touchAction = 'none';
    c.style.borderRadius = '12px';
    c.className = 'arcade-canvas';
    c.addEventListener('contextmenu', e => e.preventDefault());
    return c;
  },

  // The canvas's 2D context, scaled for a hidpi canvas so drawing uses logical units.
  context(canvas) {
    const ctx = canvas.getContext('2d');
    const r = canvas.pixelRatio || 1;
    ctx.setTransform(r, 0, 0, r, 0, 0);
    return ctx;
  },

  // requestAnimationFrame loop with delta-time (seconds) passed to fn. Returns a stop function.
  loop(fn) {
    let raf;
    let running = true;
    let last = performance.now();
    function frame(t) {
      if (!running) return;
      const dt = Math.min((t - last) / 1000, 0.05); // clamp so tab-switches don't jump
      last = t;
      fn(dt, t);
      raf = requestAnimationFrame(frame);
    }
    raf = requestAnimationFrame(frame);
    return () => { running = false; cancelAnimationFrame(raf); };
  },

  // Maps pointer/touch events on a canvas to a simple onDown/onMove/onUp callback set,
  // with coordinates converted into the canvas's own internal (unscaled) pixel space.
  bindPointer(canvas, { onDown, onMove, onUp } = {}) {
    // Once a press starts on the canvas, the drag is followed on the whole window until the
    // finger or button lets go, even if it wanders off the canvas (or the canvas edge).
    // Points outside the canvas come back in canvas pixels, possibly beyond 0..width.
    function toLocal(e) {
      const rect = canvas.getBoundingClientRect();
      const scaleX = (canvas.logicalWidth || canvas.width) / rect.width;
      const scaleY = (canvas.logicalHeight || canvas.height) / rect.height;
      return { x: (e.clientX - rect.left) * scaleX, y: (e.clientY - rect.top) * scaleY };
    }
    let active = null;
    const move = e => {
      if (active == null || e.pointerId !== active) return;
      if (e.cancelable) e.preventDefault();
      onMove && onMove(toLocal(e));
    };
    const hover = e => { if (active == null && onMove) onMove(toLocal(e)); };
    const finish = e => {
      if (active == null || e.pointerId !== active) return;
      active = null;
      stopWindow();
      onUp && onUp(toLocal(e));
    };
    const lost = () => { if (active == null) return; active = null; stopWindow(); onUp && onUp(null); };
    const stopWindow = () => {
      window.removeEventListener('pointermove', move, true);
      window.removeEventListener('pointerup', finish, true);
      window.removeEventListener('pointercancel', finish, true);
      window.removeEventListener('blur', lost);
    };
    const down = e => {
      if (e.button > 0) return;
      e.preventDefault();
      if (active != null) lost();
      active = e.pointerId;
      try { canvas.setPointerCapture(e.pointerId); } catch (err) { /* fine: the window listeners still follow it */ }
      window.addEventListener('pointermove', move, { capture: true, passive: false });
      window.addEventListener('pointerup', finish, true);
      window.addEventListener('pointercancel', finish, true);
      window.addEventListener('blur', lost);
      onDown && onDown(toLocal(e));
    };
    canvas.style.touchAction = 'none';
    canvas.addEventListener('pointerdown', down);
    canvas.addEventListener('pointermove', hover);
    return () => {
      stopWindow();
      canvas.removeEventListener('pointerdown', down);
      canvas.removeEventListener('pointermove', hover);
    };
  },

  // Tracks currently-held keys. Returns { isDown(key), stop() }.
  bindKeys() {
    const held = new Set();
    const down = e => held.add(e.key);
    const up = e => held.delete(e.key);
    window.addEventListener('keydown', down);
    window.addEventListener('keyup', up);
    return {
      isDown: k => held.has(k),
      stop: () => { window.removeEventListener('keydown', down); window.removeEventListener('keyup', up); }
    };
  },

  // Builds a small HUD bar (score / lives / status) above the canvas.
  makeHud() {
    const bar = document.createElement('div');
    bar.className = 'arcade-hud-bar';
    const score = document.createElement('span');
    const status = document.createElement('span');
    bar.appendChild(score);
    bar.appendChild(status);
    return {
      el: bar,
      setScore: text => { score.textContent = text; },
      setStatus: text => { status.textContent = text; }
    };
  },

  // Builds a 4-direction on-screen D-pad for grid games. onDir receives 'up'|'down'|'left'|'right'.
  makeDpad(onDir) {
    const wrap = document.createElement('div');
    wrap.className = 'arcade-dpad';
    const layout = [
      [null, 'up', null],
      ['left', null, 'right'],
      [null, 'down', null]
    ];
    layout.forEach(row => {
      const rowEl = document.createElement('div');
      rowEl.className = 'dpad-row';
      row.forEach(dir => {
        const cell = document.createElement('button');
        cell.type = 'button';
        cell.className = 'dpad-btn';
        if (dir) {
          cell.textContent = { up: '\u2191', down: '\u2193', left: '\u2190', right: '\u2192' }[dir];
          cell.setAttribute('aria-label', dir);
          cell.dataset.dir = dir;
          // React on press, not release, so it feels instant on a phone. A keyboard
          // "click" (Enter/Space on a focused button, detail === 0) still works.
          cell.addEventListener('pointerdown', e => { e.preventDefault(); onDir(dir); });
          cell.addEventListener('click', e => { if (e.detail === 0) onDir(dir); });
          cell.addEventListener('contextmenu', e => e.preventDefault());
        } else {
          cell.style.visibility = 'hidden';
        }
        rowEl.appendChild(cell);
      });
      wrap.appendChild(rowEl);
    });
    return wrap;
  },

  // Simple restartable "game over" overlay button, appended inside container.
  makeOverlayButton(label, onClick) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'primary-btn arcade-restart';
    btn.textContent = label;
    btn.onclick = onClick;
    return btn;
  },

  // Keeps a canvas small enough that it, plus `reserve` pixels of page around it
  // (header, HUD, controls), fits on one screen, so a phone never has to scroll mid-game.
  // Measures the page on mount and on every resize: the canvas shrinks until the canvas and
  // everything after it in `container` (controls) fit above the bottom navigation bar, and if
  // the controls still start out hidden behind that bar, scrolls them into view once.
  // Returns a function that stops listening.
  autoFit(canvas, container, opts) {
    opts = opts || {};
    const lw = canvas.logicalWidth || canvas.width, lh = canvas.logicalHeight || canvas.height;
    const fit = () => {
      if (!canvas.isConnected) return;
      let navH = 0;
      const nav = document.querySelector('.bottom-nav');
      if (nav) {
        const r = nav.getBoundingClientRect();
        if (r.height && r.width > window.innerWidth * 0.6 && r.top < window.innerHeight) navH = window.innerHeight - r.top;
      }
      const cr = canvas.getBoundingClientRect(), box = container.getBoundingClientRect();
      const top = cr.top + window.scrollY;
      const below = Math.max(0, box.bottom - cr.bottom);
      const min = opts.min || 230;
      // First try to fit with the page scrolled to the top. When there's too much above the game
      // for that (a Journey's bar, a long hint), fit it with the game's own top at the top of the
      // screen instead; showControls() then scrolls it there.
      let avail = window.innerHeight - navH - top - below - 10;
      if (Math.floor(avail * lw / lh) < min) avail = window.innerHeight - navH - Math.max(0, cr.top - box.top) - below - 18;
      const maxW = Math.max(min, Math.floor(avail * lw / lh));
      canvas.style.maxWidth = Math.min(Math.round(lw * (opts.grow || 1)), maxW) + 'px';
    };
    // If the controls under the game end up behind the bottom navigation bar, scroll just enough
    // to show them (never past the top of the game), so a phone can play without scrolling first.
    const showControls = () => {
      if (!container.isConnected) return;
      const nav = document.querySelector('.bottom-nav');
      const r = nav && nav.getBoundingClientRect();
      const limit = r && r.height && r.top < window.innerHeight ? r.top : window.innerHeight;
      const box = container.getBoundingClientRect();
      const hidden = box.bottom + 8 - limit;
      if (hidden > 0) window.scrollBy(0, Math.min(hidden, Math.max(0, box.top - 8)));
    };
    fit();
    const raf = requestAnimationFrame(() => { fit(); requestAnimationFrame(showControls); });
    window.addEventListener('resize', fit);
    return () => { cancelAnimationFrame(raf); window.removeEventListener('resize', fit); };
  },

  // Wraps the canvas so a game-over card can sit on top of it rather than below it
  // (below would be off-screen on a phone).
  makeStage(canvas) {
    const stage = document.createElement('div');
    stage.className = 'arcade-stage';
    stage.appendChild(canvas);
    return stage;
  },

  escape(t) {
    return String(t == null ? '' : t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  },

  // A game reports that it was won (or lost). Games call this at the moment the story goal is
  // reached; Journeys (js/journeys.js) listen for it to move on to the next chapter. Playing a
  // game on its own, nothing listens, so it does nothing.
  report(gameId, outcome) {
    if (typeof window === 'undefined' || typeof window.dispatchEvent !== 'function' || typeof CustomEvent !== 'function') return;
    try { window.dispatchEvent(new CustomEvent('cb:game-result', { detail: { id: gameId, outcome } })); } catch (err) { /* nothing listening */ }
  },

  // The end-of-round card, laid over the stage. Returns the element (remove() it to dismiss).
  //   opts: { game, score, scoreLabel, isNewBest, best, title, text, verse, button, onRestart, extra }
  showResult(stage, opts) {
    const esc = ArcadeUtil.escape;
    const card = document.createElement('div');
    card.className = 'quiz-result arcade-over';
    card.innerHTML = `
      <div class="arcade-over-card" role="dialog" aria-label="${esc(opts.game)} results">
        <div class="arcade-over-kicker">${esc(opts.game)}</div>
        <div class="score">${esc(opts.score)}${opts.scoreLabel ? `<span class="arcade-over-unit"> ${esc(opts.scoreLabel)}</span>` : ''}</div>
        ${opts.isNewBest && Number(opts.score) > 0 ? '<p class="arcade-over-best new">⭐ New high score!</p>' : `<p class="arcade-over-best">Best: ${esc(opts.best)}</p>`}
        ${opts.title ? `<p class="arcade-over-title">${esc(opts.title)}</p>` : ''}
        ${opts.text ? `<p class="hint arcade-over-text">${esc(opts.text)}</p>` : ''}
        ${opts.verse ? `<p class="arcade-over-verse">${esc(opts.verse)}</p>` : ''}
      </div>`;
    const inner = card.firstElementChild;
    if (opts.extra) inner.appendChild(opts.extra);
    const btn = ArcadeUtil.makeOverlayButton(opts.button || 'Play again', opts.onRestart);
    inner.appendChild(btn);
    stage.appendChild(card);
    // A win or a new best gets a little confetti (Celebrate respects reduced motion).
    const party = opts.celebrate || (opts.isNewBest && Number(opts.score) > 0 ? 'confetti' : null);
    if (party && typeof Celebrate !== 'undefined' && Celebrate.effect) { try { Celebrate.effect(party); } catch (e) { /* decorative */ } }
    setTimeout(() => { try { btn.focus({ preventScroll: true }); } catch (e) { /* old browsers */ } }, 50);
    return card;
  },

  // A short banner across the top of the stage ("Wave 3", "The sea parts!"). Fades by itself.
  toast(stage, text, ms) {
    const el = document.createElement('div');
    el.className = 'arcade-banner';
    el.textContent = text;
    stage.appendChild(el);
    setTimeout(() => el.classList.add('out'), ms || 1600);
    setTimeout(() => el.remove(), (ms || 1600) + 500);
    return el;
  },

  // Swipes and taps on an element. A short press is a tap; a drag of 22px+ is a swipe.
  //   onSwipe('up'|'down'|'left'|'right'), onTap({x,y}) in canvas pixels.
  bindSwipe(el, { onSwipe, onTap } = {}) {
    // Works with pointer events (mouse, pen, touch) and falls back to touch events on old
    // browsers. The finger is captured, so a swipe that leaves the element still counts, and a
    // quick flick that sends few move events is caught when the finger lifts.
    let start = null;
    const local = (cx, cy) => {
      const r = el.getBoundingClientRect();
      return { x: (cx - r.left) * ((el.logicalWidth || el.width || r.width) / r.width), y: (cy - r.top) * ((el.logicalHeight || el.height || r.height) / r.height) };
    };
    const onControl = e => e.target && e.target.closest && e.target.closest('button, a, input, select, textarea');
    const dirOf = (dx, dy) => (Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up'));
    const begin = (id, cx, cy) => { start = { id, x: cx, y: cy, p: local(cx, cy), done: false }; };
    const drag = (cx, cy) => {
      if (!start || start.done) return;
      const dx = cx - start.x, dy = cy - start.y;
      if (Math.max(Math.abs(dx), Math.abs(dy)) >= 20) {
        start.done = true;                       // a swipe fires mid-drag, so it feels immediate
        onSwipe && onSwipe(dirOf(dx, dy));
      }
    };
    const finish = (cx, cy, cancelled) => {
      if (!start) return;
      if (!start.done && !cancelled && cx != null) {
        const dx = cx - start.x, dy = cy - start.y;
        if (Math.max(Math.abs(dx), Math.abs(dy)) >= 12) onSwipe && onSwipe(dirOf(dx, dy));   // a quick flick
        else if (onTap) onTap(start.p);
      }
      start = null;
    };
    const down = e => {
      if (onControl(e) || (start && start.id !== e.pointerId)) return;
      e.preventDefault();
      begin(e.pointerId, e.clientX, e.clientY);
      try { el.setPointerCapture(e.pointerId); } catch (err) { /* fine */ }
    };
    const move = e => { if (start && start.id === e.pointerId) { e.preventDefault(); drag(e.clientX, e.clientY); } };
    const up = e => { if (start && start.id === e.pointerId) { e.preventDefault(); finish(e.clientX, e.clientY, false); } };
    const cancel = e => { if (start && start.id === e.pointerId) finish(null, null, true); };
    const tStart = e => { if (onControl(e)) return; const t = e.changedTouches[0]; e.preventDefault(); begin('t' + t.identifier, t.clientX, t.clientY); };
    const tMove = e => { const t = e.changedTouches[0]; if (start) { e.preventDefault(); drag(t.clientX, t.clientY); } };
    const tEnd = e => { const t = e.changedTouches[0]; if (start) finish(t.clientX, t.clientY, e.type === 'touchcancel'); };
    const usePointer = typeof window !== 'undefined' && 'PointerEvent' in window;
    const pairs = usePointer
      ? [['pointerdown', down], ['pointermove', move], ['pointerup', up], ['pointercancel', cancel]]
      : [['touchstart', tStart], ['touchmove', tMove], ['touchend', tEnd], ['touchcancel', tEnd]];
    pairs.forEach(([type, fn]) => el.addEventListener(type, fn, { passive: false }));
    return () => pairs.forEach(([type, fn]) => el.removeEventListener(type, fn, { passive: false }));
  },

  // A row of big on-screen buttons that can be held down (move left/right, fire...).
  //   buttons: [{ label, aria, id, onPress, onRelease, wide, accent }]
  makeControls(buttons) {
    const row = document.createElement('div');
    row.className = 'arcade-controls';
    buttons.forEach(b => {
      const el = document.createElement('button');
      el.type = 'button';
      el.className = 'arcade-ctl' + (b.wide ? ' wide' : '') + (b.accent ? ' accent' : '');
      el.textContent = b.label;
      if (b.aria) el.setAttribute('aria-label', b.aria);
      if (b.id) el.dataset.ctl = b.id;
      let held = false;
      const press = e => { e.preventDefault(); if (held) return; held = true; el.classList.add('held'); b.onPress && b.onPress(); };
      const release = e => { if (e && e.cancelable) e.preventDefault(); if (!held) return; held = false; el.classList.remove('held'); b.onRelease && b.onRelease(); };
      el.addEventListener('pointerdown', e => { try { el.setPointerCapture(e.pointerId); } catch (err) { /* fine */ } press(e); });
      el.addEventListener('pointerup', release);
      el.addEventListener('pointercancel', release);
      el.addEventListener('lostpointercapture', () => release());
      el.addEventListener('click', e => { if (e.detail === 0) { b.onPress && b.onPress(); b.onRelease && b.onRelease(); } });
      el.addEventListener('contextmenu', e => e.preventDefault());
      row.appendChild(el);
    });
    return row;
  },

  // Keys that would otherwise scroll the page while a game is open.
  isGameKey(e) {
    return ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' ', 'Spacebar'].includes(e.key);
  },

  // Is the player typing somewhere (a note, a search box)? Then games leave keys alone.
  typingInField(e) {
    const t = e.target;
    return !!(t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName)));
  },

  // Small seeded random number generator (mulberry32), for repeatable levels and tests.
  seeded(a) {
    return () => { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  },

  // Rounded rectangle path (ctx.roundRect isn't in every Safari yet).
  roundRect(ctx, x, y, w, h, r) {
    r = Math.max(0, Math.min(r, w / 2, h / 2));
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  },

  // Save a score and report whether it's a new best. Safe when Storage isn't loaded (unit tests).
  saveScore(id, score) {
    return typeof Storage !== 'undefined' && Storage.saveHighScore ? !!Storage.saveHighScore(id, score) : false;
  },
  bestScore(id) {
    return typeof Storage !== 'undefined' && Storage.getHighScore ? (Storage.getHighScore(id) || 0) : 0;
  },

  rectsOverlap(a, b) {
    return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
  },

  // Friendly placeholder for a game that's registered but not built yet.
  // Every stub game file (see js/games/_stub-template.js) calls this from its
  // mount() so it shows up correctly in the Library and can still be
  // story-gated, even before there's a real game behind it.
  stubScreen(container, opts) {
    opts = opts || {};
    container.innerHTML = `
      <div class="stub-screen">
        <div class="stub-icon">${opts.icon || '\u{1F6E0}\uFE0F'}</div>
        <p class="section-heading" style="margin-top:0;">${opts.title || 'Coming soon'}</p>
        <p class="hint">${opts.note || "This game isn't built yet — check back after a future update."}</p>
      </div>`;
    return { unmount() {} };
  }
};