// flappy.js
// "Flappy Dove" — the arcade finale for the Noah & the Flood arc.
// Noah sent out a dove to see whether the waters had gone down. “And the dove came
// in to him in the evening; and, lo, in her mouth was an olive leaf pluckt off: so
// Noah knew that the waters were abated from off the earth.” (Genesis 8:11)
//
// Tap, click, or press Space to flap. Fly between the storm clouds and the rising
// waves. Pass ten gaps and the dove finds the olive leaf; keep going for a high score.
//
// This file is split in two on purpose, and the split is the pattern to copy for
// the other arcade games (see docs/ADDING_A_GAME.md):
//   1. FlappyDoveLogic: the rules. No DOM, no canvas, no timers, so it is unit-tested
//      in Node (tests/unit/flappy.test.js), including a bot that proves it is winnable.
//   2. The registered game below: draws that state on a canvas and wires up input.

const FlappyDoveLogic = (() => {
  const CFG = Object.freeze({
    W: 360, H: 480,              // the canvas, in game pixels
    gravity: 1100,               // pixels per second, per second
    flapVelocity: -340,          // an upward kick (negative = up)
    maxFall: 520,                // terminal velocity
    startSpeed: 92, speed: 120,  // how fast the world scrolls left: at first, and from `fullAt` on
    startGap: 200, gap: 150,     // the opening between cloud and wave: at first, and from `fullAt` on
    fullAt: 14,                  // openings until it reaches full speed and the narrowest gap
    pipeW: 58,                   // width of a cloud/wave column
    spacing: 210,                // distance from one column to the next
    water: 44,                   // height of the floodwater along the bottom
    doveX: 96, doveR: 13,        // where the dove sits, and her collision radius
    margin: 36,                  // an opening never sits closer than this to the top or the water
    maxShift: 120,               // an opening never moves further than this from the one before
    firstGap: 200,               // the first opening is level with where the dove starts
    leafAt: 10                   // openings passed before the dove finds the olive leaf
  });
  const GAP_MIN = CFG.margin + CFG.gap / 2;
  const GAP_MAX = CFG.H - CFG.water - CFG.margin - CFG.gap / 2;

  // Each opening is a little narrower, and the flight a little faster, until `fullAt`.
  const ramp = n => Math.min(1, n / CFG.fullAt);
  const gapFor = n => CFG.startGap + (CFG.gap - CFG.startGap) * ramp(n);
  const speedFor = s => (CFG.startSpeed + (CFG.speed - CFG.startSpeed) * ramp(s.score)) * (1 - (s.ease || 0));

  function addPipe(s, x) {
    let gapY;
    if (s.lastGap === null) gapY = CFG.firstGap;
    else {
      const wanted = GAP_MIN + s.rng() * (GAP_MAX - GAP_MIN);
      const shift = Math.max(-CFG.maxShift, Math.min(CFG.maxShift, wanted - s.lastGap));
      gapY = Math.max(GAP_MIN, Math.min(GAP_MAX, s.lastGap + shift));
    }
    s.lastGap = gapY;
    s.pipes.push({ x, gapY, gap: gapFor(s.made++) * (1 + (s.ease || 0) * 0.5), passed: false });
  }

  function fillPipes(s) {
    while (s.pipes.length === 0 || s.pipes[s.pipes.length - 1].x < CFG.W + 40) {
      addPipe(s, s.pipes.length ? s.pipes[s.pipes.length - 1].x + CFG.spacing : CFG.W + 80);
    }
  }

  // rng: a function returning a number in [0, 1). Pass a seeded one in tests.
  // ease: 0, or a small share to slow things by after repeated losses (ArcadeUtil.ease).
  function newState(rng, ease) {
    const s = {
      cfg: CFG, rng: rng || Math.random,
      y: CFG.firstGap, vy: 0,
      started: false, dead: false, cause: null,
      score: 0, leaf: false, t: 0,
      pipes: [], lastGap: null, made: 0, ease: ease || 0
    };
    fillPipes(s);
    return s;
  }

  function flap(s) {
    if (s.dead) return false;
    s.started = true;
    s.vy = CFG.flapVelocity;
    return true;
  }

  function die(s, cause, events) { s.dead = true; s.cause = cause; events.push('dead'); }

  // Advance the world by dt seconds. Returns a list of events: 'score', 'leaf', 'dead'.
  function step(s, dt) {
    const events = [];
    if (s.dead || !s.started) return events;
    s.t += dt;
    s.vy = Math.min(s.vy + CFG.gravity * dt, CFG.maxFall);
    s.y += s.vy * dt;
    if (s.y - CFG.doveR < 0) { s.y = CFG.doveR; if (s.vy < 0) s.vy = 0; }   // the sky is a soft ceiling
    const v = speedFor(s);
    s.pipes.forEach(p => { p.x -= v * dt; });

    s.pipes.forEach(p => {
      if (!p.passed && p.x + CFG.pipeW < CFG.doveX - CFG.doveR) {
        p.passed = true;
        s.score++;
        events.push('score');
        if (!s.leaf && s.score >= CFG.leafAt) { s.leaf = true; events.push('leaf'); }
      }
    });

    const r = CFG.doveR * 0.85;                                             // a little forgiveness
    if (s.y + CFG.doveR > CFG.H - CFG.water) die(s, 'water', events);
    else {
      for (const p of s.pipes) {
        if (CFG.doveX + r > p.x && CFG.doveX - r < p.x + CFG.pipeW) {
          if (s.y - r < p.gapY - p.gap / 2) { die(s, 'storm', events); break; }
          if (s.y + r > p.gapY + p.gap / 2) { die(s, 'waves', events); break; }
        }
      }
    }
    s.pipes = s.pipes.filter(p => p.x + CFG.pipeW > -10);
    fillPipes(s);
    return events;
  }

  // The next opening the dove has not flown through yet.
  function nextPipe(s) { return s.pipes.find(p => p.x + CFG.pipeW >= CFG.doveX - CFG.doveR) || s.pipes[0]; }

  return { CFG, GAP_MIN, GAP_MAX, gapFor, speedFor, newState, flap, step, nextPipe };
})();

GameRegistry.register({
  id: 'flappy',
  arcade: true,
  title: 'Flappy Dove',
  sub: 'Guide the dove home',
  mount(container) {
    const L = FlappyDoveLogic, C = L.CFG;

    const hint = document.createElement('p');
    hint.className = 'hint';
    hint.style.margin = '0 0 10px';
    hint.textContent = 'Tap, click, or press Space to flap. Fly through the gaps between the storm clouds and the rising waves. Pass ten and the dove finds an olive leaf (Genesis 8:11).';

    const hud = ArcadeUtil.makeHud();
    const canvas = ArcadeUtil.makeCanvas(C.W, C.H, { hidpi: true });
    const ctx = ArcadeUtil.context(canvas);
    const stage = ArcadeUtil.makeStage(canvas);
    container.appendChild(hint);
    container.appendChild(hud.el);
    container.appendChild(stage);

    let state, overlay, overPending, shownScore, shownLeaf, shownDead, shownStarted;
    let best = typeof Storage !== 'undefined' ? Storage.getHighScore('flappy') : 0;

    function reset() {
      state = L.newState(undefined, ArcadeUtil.ease('flappy', 1));
      if (overlay) { overlay.remove(); overlay = null; }
      overPending = false;
      shownScore = shownLeaf = shownDead = shownStarted = undefined;
      updateHud();
    }

    function updateHud() {
      if (shownScore === state.score && shownLeaf === state.leaf && shownDead === state.dead && shownStarted === state.started) return;
      shownScore = state.score; shownLeaf = state.leaf; shownDead = state.dead; shownStarted = state.started;
      hud.setScore('Score: ' + state.score + '   \u2b50 Best: ' + Math.max(best, state.score));
      hud.setStatus(state.dead ? 'Game over' : state.leaf ? '\u{1F33F} Olive leaf found!' : state.started ? '' : 'Tap to start');
    }

    function flap() { if (!state.dead) L.flap(state); }

    function showGameOver() {
      const isNewBest = typeof Storage !== 'undefined' ? Storage.saveHighScore('flappy', state.score) : false;
      if (isNewBest) best = state.score;
      const messages = {
        storm: 'The storm clouds were too thick. Try again.',
        waves: 'The waves were still too high. Try again.',
        water: 'The waters were still too high. Try again.'
      };
      const text = state.leaf
        ? '\u201cAnd the dove came in to him in the evening; and, lo, in her mouth was an olive leaf pluckt off: so Noah knew that the waters were abated from off the earth.\u201d (Genesis 8:11)'
        : '';
      if (state.leaf) ArcadeUtil.wonLevel('flappy', 1); else ArcadeUtil.lostLevel('flappy', 1);
      setTimeout(() => {
        if (!state.dead || overlay) return;
        overlay = ArcadeUtil.showResult(stage, {
          game: 'Flappy Dove', score: state.score, isNewBest, best, lost: true,
          title: state.leaf ? 'The dove found an olive leaf!' : messages[state.cause] || '',
          verse: state.leaf ? text : '“But the dove found no rest for the sole of her foot, and she returned unto him into the ark” (Genesis 8:9)',
          button: 'Fly again', onRestart: reset
        });
      }, 350);
    }

    // ---- drawing ----
    function cloud(x, y, w, h) {                         // a storm cloud hanging from the top
      ctx.fillStyle = '#4b5563';
      const bumps = 3, br = w / (bumps * 2) + 3;
      ctx.fillRect(x, y, w, Math.max(0, h - br));
      ctx.fillStyle = '#6b7280';
      for (let i = 0; i < bumps; i++) {
        const cx = x + br + i * ((w - 2 * br) / (bumps - 1));
        const cy = y + h - br;                             // the rounded end faces the opening, and stops right at it
        ctx.beginPath(); ctx.arc(cx, cy, br, 0, Math.PI * 2); ctx.fill();
      }
    }

    function draw(now) {
      const sky = ctx.createLinearGradient(0, 0, 0, C.H);
      sky.addColorStop(0, '#9dc3dc'); sky.addColorStop(1, '#e6f0f6');
      ctx.fillStyle = sky; ctx.fillRect(0, 0, C.W, C.H);

      state.pipes.forEach(p => {
        const top = p.gapY - p.gap / 2, bottom = p.gapY + p.gap / 2;
        cloud(p.x, 0, C.pipeW, top);                                            // storm cloud from above
        ctx.fillStyle = '#2f6f9f'; ctx.fillRect(p.x, bottom, C.pipeW, C.H - bottom);    // rising wave from below
        ctx.fillStyle = '#cfe8f7'; ctx.fillRect(p.x - 3, bottom, C.pipeW + 6, 6);
      });

      // the floodwater
      const waterTop = C.H - C.water;
      ctx.fillStyle = '#2a6a9a'; ctx.fillRect(0, waterTop, C.W, C.water);
      ctx.strokeStyle = '#cfe8f7'; ctx.lineWidth = 2; ctx.beginPath();
      for (let x = 0; x <= C.W; x += 6) { const y = waterTop + Math.sin((x + now / 6) / 14) * 3; x === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y); }
      ctx.stroke();

      // the dove
      const bob = state.started ? 0 : Math.sin(now / 280) * 4;
      const tilt = Math.max(-0.5, Math.min(0.9, state.vy / 520));
      ctx.save();
      ctx.translate(C.doveX, state.y + bob);
      ctx.rotate(tilt);
      ctx.fillStyle = '#fdfdfd'; ctx.strokeStyle = '#c3cfd8'; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.ellipse(0, 0, 15, 10, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();       // body
      const flapAngle = state.dead ? 0.4 : Math.sin(now / 70) * (state.started ? 0.9 : 0.3);
      ctx.beginPath(); ctx.ellipse(-3, -2, 11, 5, -0.6 - flapAngle, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); // wing
      ctx.beginPath(); ctx.arc(10, -4, 5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();                  // head
      ctx.fillStyle = '#f29c38'; ctx.beginPath(); ctx.moveTo(14, -4); ctx.lineTo(20, -2.5); ctx.lineTo(14, -1.5); ctx.fill(); // beak
      ctx.fillStyle = '#222'; ctx.beginPath(); ctx.arc(11.5, -5.5, 1.1, 0, Math.PI * 2); ctx.fill();   // eye
      if (state.leaf) {                                                                              // the olive leaf
        ctx.fillStyle = '#6a8f3a'; ctx.beginPath(); ctx.ellipse(21, 1, 6, 2.6, 0.5, 0, Math.PI * 2); ctx.fill();
      }
      ctx.restore();

      if (!state.started && !state.dead) {
        ctx.fillStyle = 'rgba(30,41,59,0.78)'; ctx.font = 'bold 18px sans-serif'; ctx.textAlign = 'center';
        ctx.fillText('Tap or press Space to fly', C.W / 2, 110);
        ctx.textAlign = 'start';
      }
    }

    // ---- input and loop ----
    const unbindPointer = ArcadeUtil.bindPointer(canvas, { onDown: flap }, { wide: true });
    function onKey(e) {
      if (e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'KeyW') {
        e.preventDefault();
        if (!e.repeat) flap();
      }
    }
    window.addEventListener('keydown', onKey);

    reset();
    const unfit = ArcadeUtil.autoFit(canvas, container);
    const stopLoop = ArcadeUtil.loop((dt, now) => {
      L.step(state, dt);
      updateHud();
      if (state.dead && !overPending) { overPending = true; showGameOver(); }
      draw(now);
    });

    return {
      unmount() { stopLoop(); unbindPointer(); unfit(); window.removeEventListener('keydown', onKey); },
      _state: () => state            // test hook: lets the browser tests read and steer the game
    };
  }
});
