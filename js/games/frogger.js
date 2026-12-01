// frogger.js
// "Jordan Crossing" — carry twelve memorial stones across the flooded Jordan.
// “Take you up every man of you a stone upon his shoulder, according unto the number of
// the tribes of the children of Israel.” (Joshua 4:5) “And those twelve stones, which they
// took out of Jordan, did Joshua pitch in Gilgal.” (Joshua 4:20)
//
// Hop with the arrows, a swipe, or a tap. Wade the shallows without being hit by the flood
// debris, rest on the sandbar, then ride the floating logs over the deep water and set your
// stone on one of the four markers at Gilgal. Fill all four and the river runs faster.
// Twelve stones, one for each tribe, and the memorial is complete.
//
// Built like Flappy Dove (see docs/ADDING_A_GAME.md): JordanCrossingLogic holds the rules
// and is tested in Node (tests/unit/frogger.test.js); the registered game draws it.

const JordanCrossingLogic = (() => {
  const CFG = Object.freeze({
    COLS: 9, ROWS: 11,
    slots: [1, 3, 5, 7],               // the stone markers along the far bank (row 0)
    startCol: 4,
    lives: 3, timeLimit: 35,
    stonesToWin: 12,
    hopTime: 0.12,                     // seconds a hop takes (for drawing; the move itself is instant)
    respawn: 0.9,
    halfW: 0.32                        // the carrier's half width, in cells
  });
  // Rows from the top. 'log' rows must be ridden; 'debris' rows must be dodged.
  const LANES = [
    null,
    { kind: 'log', dir: 1, speed: 0.95, len: 3, gap: 2.4 },
    { kind: 'log', dir: -1, speed: 1.35, len: 2, gap: 2.2 },
    { kind: 'log', dir: 1, speed: 0.75, len: 4, gap: 2.6 },
    { kind: 'log', dir: -1, speed: 1.15, len: 3, gap: 2.4 },
    null,                               // the sandbar
    { kind: 'debris', dir: -1, speed: 1.45, len: 1, gap: 3.2 },
    { kind: 'debris', dir: 1, speed: 1.0, len: 2, gap: 3.4 },
    { kind: 'debris', dir: -1, speed: 1.9, len: 1, gap: 3.6 },
    { kind: 'debris', dir: 1, speed: 1.2, len: 1, gap: 2.8 },
    null
  ];
  const SPAN = CFG.COLS + 6;           // items wrap around a loop wider than the river

  function makeLanes(s) {
    const mult = 1 + (s.level - 1) * 0.18;
    s.lanes = LANES.map((def, row) => {
      if (!def) return null;
      const items = [];
      let x = -3 + s.rng() * 2;
      while (x < SPAN - 3 - def.len) {
        items.push({ x, len: def.len, look: Math.floor(s.rng() * 3) });
        x += def.len + def.gap + s.rng() * 1.2;
      }
      return { kind: def.kind, dir: def.dir, speed: def.speed * mult, items, row };
    });
  }

  function newState(rng) {
    const s = {
      cfg: CFG, rng: rng || Math.random,
      level: 1, lives: CFG.lives, score: 0, stones: 0,
      filled: CFG.slots.map(() => false),
      px: CFG.startCol, py: CFG.ROWS - 1, best: CFG.ROWS - 1,
      time: CFG.timeLimit, dying: 0, cause: null, over: false, won: false,
      hop: null, t: 0, started: false
    };
    makeLanes(s);
    return s;
  }

  function respawnPlayer(s) {
    s.px = CFG.startCol; s.py = CFG.ROWS - 1; s.best = CFG.ROWS - 1;
    s.time = CFG.timeLimit; s.hop = null; s.cause = null;
  }

  function die(s, cause, ev) {
    if (s.dying > 0 || s.over) return;
    s.cause = cause;
    s.lives--;
    s.dying = CFG.respawn;
    ev.push('dead');
    if (s.lives <= 0) { s.over = true; ev.push('over'); }
  }

  // Try a hop. dir: 'up'|'down'|'left'|'right'. Returns events (e.g. 'stone', 'level', 'win').
  function hop(s, dir) {
    const ev = [];
    if (s.over || s.dying > 0) return ev;
    s.started = true;
    let nx = s.px, ny = s.py;
    if (dir === 'up') ny--; else if (dir === 'down') ny++;
    else if (dir === 'left') nx = Math.round(s.px) - 1; else if (dir === 'right') nx = Math.round(s.px) + 1;
    if (ny > CFG.ROWS - 1 || nx < 0 || nx > CFG.COLS - 1) return ev;
    if (dir === 'up' || dir === 'down') {
      // Stepping onto dry ground or the shallows lines you up with the grid again.
      const lane = s.lanes[ny];
      if (!lane || lane.kind !== 'log') nx = Math.max(0, Math.min(CFG.COLS - 1, Math.round(nx)));
    }
    if (ny === 0) {
      const col = Math.round(nx);
      const slot = CFG.slots.indexOf(col);
      if (slot < 0 || s.filled[slot]) return ev;             // reeds and finished heaps block the way
      s.hop = { fx: s.px, fy: s.py, t: 0 };
      s.px = col; s.py = 0;
      s.filled[slot] = true;
      s.stones++;
      s.score += 100 + Math.ceil(s.time) * 2;
      ev.push('stone');
      if (s.stones >= CFG.stonesToWin) { s.won = true; s.over = true; s.score += 500; ev.push('win'); return ev; }
      if (s.filled.every(Boolean)) {
        s.level++;
        s.filled = CFG.slots.map(() => false);
        makeLanes(s);
        ev.push('level');
      }
      s.dying = 0.5;                                          // a short pause, then back to the camp
      s.cause = 'placed';
      return ev;
    }
    s.hop = { fx: s.px, fy: s.py, t: 0 };
    s.px = nx; s.py = ny;
    if (ny < s.best) { s.best = ny; s.score += 10; ev.push('forward'); }
    ev.push('hop');
    return ev;
  }

  function itemAt(lane, x, pad) {
    return lane.items.find(it => x + pad > it.x && x - pad < it.x + it.len);
  }

  // Advance by dt seconds. Returns events: 'dead', 'over'.
  function step(s, dt) {
    const ev = [];
    if (s.over) return ev;
    s.t += dt;
    if (s.hop) { s.hop.t += dt; if (s.hop.t >= CFG.hopTime) s.hop = null; }
    s.lanes.forEach(lane => {
      if (!lane) return;
      lane.items.forEach(it => {
        it.x += lane.dir * lane.speed * dt;
        if (lane.dir > 0 && it.x > SPAN - 3) it.x -= SPAN;
        if (lane.dir < 0 && it.x + it.len < -3) it.x += SPAN;
      });
    });
    if (s.dying > 0) {
      s.dying -= dt;
      if (s.dying <= 0) { s.dying = 0; if (!s.over) respawnPlayer(s); }
      return ev;
    }
    if (!s.started) return ev;
    s.time -= dt;
    if (s.time <= 0) { s.time = 0; die(s, 'time', ev); return ev; }
    const lane = s.lanes[s.py];
    if (!lane) return ev;
    const cx = s.px + 0.5;                                    // centre of the carrier, in cells
    if (lane.kind === 'log') {
      const log = itemAt(lane, cx, -0.1);                     // you must be properly on it
      if (!log) die(s, 'water', ev);
      else {
        s.px += lane.dir * lane.speed * dt;
        if (s.px < -0.6 || s.px > CFG.COLS - 0.4) die(s, 'swept', ev);
      }
    } else if (lane.kind === 'debris') {
      if (itemAt(lane, cx, CFG.halfW)) die(s, 'debris', ev);
    }
    return ev;
  }

  // Would standing at (x, row) be safe right now, with a margin? Used by the bot and the tests.
  function safeAt(s, x, row) {
    const lane = s.lanes[row];
    if (!lane) return true;
    if (lane.kind === 'log') return !!itemAt(lane, x + 0.5, -0.3);
    return !itemAt(lane, x + 0.5, CFG.halfW + 0.45);
  }

  return { CFG, LANES, SPAN, newState, hop, step, safeAt };
})();

GameRegistry.register({
  id: 'frogger',
  title: 'Jordan Crossing',
  sub: 'Cross the Jordan safely',
  mount(container) {
    const L = JordanCrossingLogic, C = L.CFG;
    const CELL = 40, W = C.COLS * CELL, H = C.ROWS * CELL;

    const hint = document.createElement('p');
    hint.className = 'hint';
    hint.style.margin = '0 0 10px';
    hint.textContent = 'Swipe, tap, or use the arrow keys. Dodge the flood debris, ride the logs, and set your stone on a glowing marker. Twelve stones complete the memorial (Joshua 4).';

    const hud = ArcadeUtil.makeHud();
    const canvas = ArcadeUtil.makeCanvas(W, H, { hidpi: true });
    const ctx = ArcadeUtil.context(canvas);
    const stage = ArcadeUtil.makeStage(canvas);
    const dpad = ArcadeUtil.makeDpad(d => doHop(d));
    dpad.classList.add('compact');
    container.appendChild(hint);
    container.appendChild(hud.el);
    container.appendChild(stage);
    container.appendChild(dpad);

    let state, overlay, overShown, shown = '', splash = [];
    let best = ArcadeUtil.bestScore('frogger');

    function reset() {
      state = L.newState();
      if (overlay) { overlay.remove(); overlay = null; }
      overShown = false; shown = ''; splash = [];
      updateHud();
    }

    function updateHud() {
      const key = [state.score, state.lives, state.stones, state.over].join('|');
      if (key === shown) return;
      shown = key;
      hud.setScore('Score: ' + state.score + '   ⭐ Best: ' + Math.max(best, state.score));
      hud.setStatus(state.over ? (state.won ? 'Memorial complete!' : 'Game over') : 'Stones ' + state.stones + '/' + C.stonesToWin + '   ' + '♥'.repeat(Math.max(0, state.lives)));
    }

    function doHop(dir) {
      const ev = L.hop(state, dir);
      if (ev.includes('stone')) {
        const col = Math.round(state.px);
        for (let i = 0; i < 14; i++) splash.push({ x: (col + 0.5) * CELL, y: CELL / 2, vx: (Math.random() - 0.5) * 120, vy: -Math.random() * 120, life: 0.7 });
      }
      if (ev.includes('level')) ArcadeUtil.toast(stage, 'Four stones set! The river runs faster.');
      else if (ev.includes('stone') && state.stones === 6) ArcadeUtil.toast(stage, 'Halfway: six tribes!');
      updateHud();
    }

    function showEnd() {
      const isNewBest = ArcadeUtil.saveScore('frogger', state.score);
      if (isNewBest) best = state.score;
      const why = { water: 'You slipped into the deep water.', swept: 'The current swept you downstream.', debris: 'The flood debris knocked you over.', time: 'The day ran out.' };
      overlay = ArcadeUtil.showResult(stage, {
        game: 'Jordan Crossing', score: state.score, isNewBest, best,
        title: state.won ? 'All twelve stones are set up at Gilgal!' : `${state.stones} of ${C.stonesToWin} stones carried`,
        text: state.won ? '' : (why[state.cause] || '') + ' Try again!',
        verse: state.won
          ? '“And those twelve stones, which they took out of Jordan, did Joshua pitch in Gilgal.” (Joshua 4:20)'
          : '“The LORD your God dried up the waters of Jordan from before you, until ye were passed over.” (Joshua 4:23)',
        button: 'Cross again', onRestart: reset,
        celebrate: state.won ? 'confetti' : null
      });
    }

    // ---- drawing ----
    const rowY = r => r * CELL;

    function drawWater(r, deep, now) {
      const y = rowY(r);
      ctx.fillStyle = deep ? '#2a6d96' : '#5aa6c4';
      ctx.fillRect(0, y, W, CELL);
      const lane = state.lanes[r];
      const drift = lane ? lane.dir * lane.speed * now / 1000 * CELL : 0;
      ctx.strokeStyle = deep ? 'rgba(200,235,255,0.22)' : 'rgba(255,255,255,0.3)';
      ctx.lineWidth = 1.5;
      for (let i = 0; i < 6; i++) {
        const x = ((i * 67 + drift) % (W + 40) + W + 40) % (W + 40) - 20;
        const yy = y + 10 + (i % 3) * 10;
        ctx.beginPath(); ctx.moveTo(x, yy); ctx.quadraticCurveTo(x + 7, yy - 3, x + 14, yy); ctx.stroke();
      }
    }

    function drawBank(r, color, speck) {
      const y = rowY(r);
      ctx.fillStyle = color; ctx.fillRect(0, y, W, CELL);
      ctx.fillStyle = speck;
      for (let i = 0; i < 18; i++) ctx.fillRect((i * 23 + r * 7) % W, y + 6 + (i * 13) % 28, 3, 3);
    }

    function drawLog(it, r) {
      const x = it.x * CELL, y = rowY(r) + 6, w = it.len * CELL, h = CELL - 12;
      ctx.fillStyle = '#7a4f2a'; ArcadeUtil.roundRect(ctx, x + 2, y, w - 4, h, 12); ctx.fill();
      ctx.fillStyle = '#946238'; ArcadeUtil.roundRect(ctx, x + 4, y + 3, w - 8, h / 2 - 3, 8); ctx.fill();
      ctx.strokeStyle = 'rgba(60,35,15,0.5)'; ctx.lineWidth = 1.2;
      for (let i = 1; i < it.len; i++) { ctx.beginPath(); ctx.moveTo(x + i * CELL, y + 4); ctx.lineTo(x + i * CELL - 4, y + h - 4); ctx.stroke(); }
      ctx.fillStyle = '#c49a6c'; ctx.beginPath(); ctx.ellipse(x + w - 6, y + h / 2, 4, h / 2 - 2, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#7a4f2a'; ctx.beginPath(); ctx.ellipse(x + w - 6, y + h / 2, 2, h / 4, 0, 0, Math.PI * 2); ctx.stroke();
    }

    function drawDebris(it, r, now) {
      const y = rowY(r) + CELL / 2;
      for (let i = 0; i < it.len; i++) {
        const cx = it.x * CELL + i * CELL + CELL / 2;
        const wob = Math.sin(now / 300 + cx / 40) * 2;
        ctx.save(); ctx.translate(cx, y + wob);
        ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.beginPath(); ctx.ellipse(0, 6, 17, 6, 0, 0, Math.PI * 2); ctx.fill();
        if (it.look === 0) {                         // an uprooted bush
          ctx.fillStyle = '#4f7d3a'; ctx.beginPath(); ctx.arc(-6, -2, 9, 0, Math.PI * 2); ctx.arc(6, -3, 10, 0, Math.PI * 2); ctx.arc(0, 4, 9, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = '#6b9a4c'; ctx.beginPath(); ctx.arc(-3, -6, 4, 0, Math.PI * 2); ctx.fill();
        } else if (it.look === 1) {                  // a broken branch
          ctx.strokeStyle = '#5d3b1d'; ctx.lineWidth = 5; ctx.lineCap = 'round';
          ctx.beginPath(); ctx.moveTo(-16, 4); ctx.lineTo(16, -4); ctx.moveTo(2, 0); ctx.lineTo(8, -12); ctx.stroke();
          ctx.fillStyle = '#5c8f40'; ctx.beginPath(); ctx.arc(9, -13, 5, 0, Math.PI * 2); ctx.arc(17, -5, 4, 0, Math.PI * 2); ctx.fill();
        } else {                                     // a tumbling basket
          ctx.fillStyle = '#b8894f'; ArcadeUtil.roundRect(ctx, -13, -10, 26, 18, 5); ctx.fill();
          ctx.strokeStyle = '#8a6232'; ctx.lineWidth = 1.5;
          for (let k = -9; k <= 9; k += 6) { ctx.beginPath(); ctx.moveTo(k, -10); ctx.lineTo(k, 8); ctx.stroke(); }
        }
        ctx.restore();
      }
    }

    function drawGoalBank(now) {
      drawBank(0, '#7da45a', '#6a9149');
      C.slots.forEach((col, i) => {
        const cx = (col + 0.5) * CELL, cy = CELL / 2;
        if (state.filled[i]) {                        // a little cairn of stones
          ctx.fillStyle = '#8d8a83';
          ctx.beginPath(); ctx.ellipse(cx - 6, cy + 7, 9, 6, 0, 0, Math.PI * 2); ctx.ellipse(cx + 7, cy + 7, 8, 6, 0, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = '#a8a49b'; ctx.beginPath(); ctx.ellipse(cx, cy - 3, 9, 7, 0, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.beginPath(); ctx.ellipse(cx - 3, cy - 6, 3, 2, 0, 0, Math.PI * 2); ctx.fill();
        } else {
          const pulse = 0.5 + Math.sin(now / 300 + i) * 0.2;
          ctx.fillStyle = `rgba(255,236,170,${pulse})`;
          ctx.beginPath(); ctx.arc(cx, cy, 13, 0, Math.PI * 2); ctx.fill();
          ctx.strokeStyle = 'rgba(120,90,30,0.6)'; ctx.setLineDash([4, 3]); ctx.lineWidth = 2;
          ctx.beginPath(); ctx.arc(cx, cy, 13, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]);
        }
      });
      ctx.strokeStyle = '#3f6b2c'; ctx.lineWidth = 2;             // reeds between the markers
      for (let c = 0; c < C.COLS; c++) {
        if (C.slots.includes(c)) continue;
        for (let k = 0; k < 4; k++) {
          const x = c * CELL + 8 + k * 8, sway = Math.sin(now / 500 + c + k) * 2;
          ctx.beginPath(); ctx.moveTo(x, CELL - 2); ctx.quadraticCurveTo(x + sway, CELL / 2, x + sway * 2, 6 + (k % 2) * 4); ctx.stroke();
        }
      }
    }

    function drawCarrier() {
      const s = state;
      let x = s.px, y = s.py;
      if (s.hop) {
        const t = Math.min(1, s.hop.t / C.hopTime);
        x = s.hop.fx + (s.px - s.hop.fx) * t; y = s.hop.fy + (s.py - s.hop.fy) * t;
      }
      const cx = (x + 0.5) * CELL, cy = (y + 0.5) * CELL;
      const lift = s.hop ? Math.sin(Math.min(1, s.hop.t / C.hopTime) * Math.PI) * 5 : 0;
      if (s.dying > 0 && s.cause !== 'placed') {                  // ripples where he went down
        const k = s.dying / C.respawn;
        ctx.strokeStyle = `rgba(255,255,255,${k})`; ctx.lineWidth = 2;
        for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.arc(cx, cy, (1 - k) * 22 + i * 6, 0, Math.PI * 2); ctx.stroke(); }
        return;
      }
      ctx.save(); ctx.translate(cx, cy - lift);
      ctx.fillStyle = 'rgba(0,0,0,0.18)'; ctx.beginPath(); ctx.ellipse(0, 12 + lift, 11, 4, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#7c3f58'; ArcadeUtil.roundRect(ctx, -9, -4, 18, 17, 6); ctx.fill();          // robe
      ctx.fillStyle = '#e2c35a'; ctx.fillRect(-9, 4, 18, 3);
      ctx.fillStyle = '#c99a6b'; ctx.beginPath(); ctx.arc(0, -8, 6, 0, Math.PI * 2); ctx.fill();    // head
      ctx.fillStyle = '#efe6d2'; ctx.beginPath(); ctx.arc(0, -10, 6.4, Math.PI, 0); ctx.fill();
      if (s.cause !== 'placed') {                                                                // the stone on his shoulder
        ctx.fillStyle = '#9b978e'; ctx.beginPath(); ctx.ellipse(9, -13, 8, 6, -0.3, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.beginPath(); ctx.ellipse(7, -15, 3, 2, -0.3, 0, Math.PI * 2); ctx.fill();
      }
      ctx.restore();
    }

    function draw(now, dt) {
      const s = state;
      drawGoalBank(now);
      for (let r = 1; r <= 4; r++) drawWater(r, true, now);
      drawBank(5, '#e0c48f', '#cfae73');                     // the sandbar
      for (let r = 6; r <= 9; r++) drawWater(r, false, now);
      drawBank(10, '#b9a36f', '#a48d5a');                    // the camp bank
      for (let i = 0; i < 3; i++) {                          // tents of the camp
        const tx = 20 + i * 140;
        ctx.fillStyle = '#d9cbb0'; ctx.beginPath(); ctx.moveTo(tx, H - 6); ctx.lineTo(tx + 14, H - 30); ctx.lineTo(tx + 28, H - 6); ctx.fill();
      }
      s.lanes.forEach((lane, r) => {
        if (!lane) return;
        ctx.save(); ctx.beginPath(); ctx.rect(0, rowY(r), W, CELL); ctx.clip();
        lane.items.forEach(it => lane.kind === 'log' ? drawLog(it, r) : drawDebris(it, r, now));
        ctx.restore();
      });
      drawCarrier();
      for (let i = splash.length - 1; i >= 0; i--) {         // sparkles when a stone is set
        const p = splash[i]; p.life -= dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 300 * dt;
        if (p.life <= 0) { splash.splice(i, 1); continue; }
        ctx.fillStyle = '#e5b53a'; ctx.globalAlpha = Math.min(1, p.life * 2); ctx.fillRect(p.x - 2, p.y - 2, 4, 4); ctx.globalAlpha = 1;
      }
      const frac = s.time / C.timeLimit;                     // the day's time
      ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.fillRect(0, H - 5, W, 5);
      ctx.fillStyle = frac < 0.25 ? '#c0392b' : '#e5b53a'; ctx.fillRect(0, H - 5, W * frac, 5);
      if (!s.started && !s.over) {
        ctx.fillStyle = 'rgba(20,30,45,0.72)'; ArcadeUtil.roundRect(ctx, W / 2 - 130, H / 2 - 30, 260, 56, 12); ctx.fill();
        ctx.fillStyle = '#fff'; ctx.font = 'bold 16px sans-serif'; ctx.textAlign = 'center';
        ctx.fillText('Swipe up or press ↑ to start', W / 2, H / 2 - 6);
        ctx.font = '12px sans-serif'; ctx.fillText('Carry your stone to a glowing marker', W / 2, H / 2 + 14);
        ctx.textAlign = 'start';
      }
    }

    // ---- input and loop ----
    const unbindSwipe = ArcadeUtil.bindSwipe(canvas, {
      onSwipe: doHop,
      onTap: p => {                                            // tap beside the carrier to hop that way
        const cx = (state.px + 0.5) * CELL, cy = (state.py + 0.5) * CELL;
        const dx = p.x - cx, dy = p.y - cy;
        if (Math.abs(dx) < CELL * 0.4 && Math.abs(dy) < CELL * 0.4) return doHop('up');
        doHop(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up'));
      }
    });
    function onKey(e) {
      if (ArcadeUtil.typingInField(e)) return;
      const map = { ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right', w: 'up', s: 'down', a: 'left', d: 'right', W: 'up', S: 'down', A: 'left', D: 'right' };
      if (map[e.key]) { e.preventDefault(); if (!e.repeat) doHop(map[e.key]); }
      else if (ArcadeUtil.isGameKey(e)) e.preventDefault();
    }
    window.addEventListener('keydown', onKey);

    reset();
    const unfit = ArcadeUtil.autoFit(canvas, container);
    const stopLoop = ArcadeUtil.loop((dt, now) => {
      L.step(state, dt);
      updateHud();
      if (state.over && !overShown) { overShown = true; setTimeout(() => { if (state.over && !overlay) showEnd(); }, state.won ? 700 : 900); }
      draw(now, dt);
    });

    return {
      unmount() { stopLoop(); unbindSwipe(); unfit(); window.removeEventListener('keydown', onKey); },
      _state: () => state,
      _hop: doHop
    };
  }
});
