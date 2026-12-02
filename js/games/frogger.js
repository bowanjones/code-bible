// frogger.js
// "Jordan Crossing": carry twelve stones out of the dry bed of the Jordan to Gilgal.
// “The priests that bare the ark of the covenant of the LORD stood firm on dry ground in the
// midst of Jordan” (Joshua 3:17), while the waters from above “stood and rose up upon an heap”
// (Joshua 3:16). “Take ye up every man of you a stone upon his shoulder” (Joshua 4:5), “and
// those twelve stones, which they took out of Jordan, did Joshua pitch in Gilgal” (Joshua 4:20).
//
// You start in the riverbed beside the ark with a stone on your shoulder. Walk up through the
// camp roads (swipe, tap, the arrows, or the arrow keys) and set it on the memorial at Gilgal,
// then you're back by the ark with the next stone. Carts, herds of sheep and crowds of people
// cross the roads in lanes; if one bumps you, you drop your stone and start that trip again.
// Nothing in this game is water you can walk into: the only water is the heap held back
// upstream, and it creeps back as the day goes on. Twelve stones before it returns wins.
//
// Built like Flappy Dove (see docs/ADDING_A_GAME.md): JordanCrossingLogic holds the rules and is
// tested in Node (tests/unit/frogger.test.js); the registered game draws it.

const JordanCrossingLogic = (() => {
  const CFG = Object.freeze({
    COLS: 9, ROWS: 12,
    start: { x: 4, y: 10 },              // beside the ark, in the dry riverbed
    ark: { x: 4, y: 11 },                // the priests and the ark (row 11 can't be walked on)
    stonesToWin: 12,
    dayLength: 150,                      // seconds the water stays heaped up
    warnAt: 0.3,                         // the water starts visibly returning in the last 30%
    hopTime: 0.12,
    bumpPause: 0.9, placePause: 0.45,
    halfW: 0.3                           // the carrier's half width, in cells
  });
  // Rows from the top: 0 Gilgal, 1 the camp's edge, 2-4 roads, 5 the riverbank,
  // 6-8 roads, 9 the edge of the riverbed, 10 the riverbed, 11 the priests and the ark.
  const LANES = [
    null, null,
    { kind: 'cart', dir: 1, speed: 1.5, len: 2, gap: 3.6 },
    { kind: 'herd', dir: -1, speed: 1.1, len: 2, gap: 2.8 },
    { kind: 'crowd', dir: 1, speed: 0.8, len: 3, gap: 2.6 },
    null,
    { kind: 'crowd', dir: -1, speed: 0.9, len: 2, gap: 2.8 },
    { kind: 'herd', dir: 1, speed: 1.25, len: 1, gap: 2.6 },
    { kind: 'cart', dir: -1, speed: 1.7, len: 2, gap: 3.8 },
    null, null, null
  ];
  const SPAN = CFG.COLS + 6;            // things wrap round a loop a little wider than the field

  function makeLanes(s) {
    const mult = 1 + Math.floor(s.stones / 4) * 0.18;
    s.lanes = LANES.map((def, row) => {
      if (!def) return null;
      const items = [];
      let x = -3 + s.rng() * 2;
      while (x < SPAN - 3 - def.len) {
        items.push({ x, len: def.len, look: Math.floor(s.rng() * 4) });
        x += def.len + def.gap + s.rng() * 1.4;
      }
      return { kind: def.kind, dir: def.dir, speed: def.speed * mult, items, row };
    });
  }

  function newState(rng) {
    const s = {
      cfg: CFG, rng: rng || Math.random,
      stones: 0, score: 0, carrying: true,
      px: CFG.start.x, py: CFG.start.y, best: CFG.start.y,
      time: CFG.dayLength, pause: 0, cause: null, over: false, won: false,
      hop: null, t: 0, started: false, bumps: 0
    };
    makeLanes(s);
    return s;
  }

  // How far the water has come back, 0 (held far upstream) to 1 (flowing again).
  function waterBack(s) {
    const left = s.time / CFG.dayLength;
    return left >= CFG.warnAt ? 0 : 1 - left / CFG.warnAt;
  }

  function backToArk(s) {
    s.px = CFG.start.x; s.py = CFG.start.y; s.best = CFG.start.y;
    s.carrying = true; s.hop = null; s.cause = null;
  }

  // Try a step. dir: 'up'|'down'|'left'|'right'. Events: 'step', 'forward', 'stone', 'faster', 'win'.
  function hop(s, dir) {
    const ev = [];
    if (s.over || s.pause > 0) return ev;
    s.started = true;
    let nx = s.px, ny = s.py;
    if (dir === 'up') ny--; else if (dir === 'down') ny++;
    else if (dir === 'left') nx--; else if (dir === 'right') nx++;
    if (ny < 0 || ny > CFG.start.y || nx < 0 || nx > CFG.COLS - 1) return ev;   // the priests' row is not for walking
    s.hop = { fx: s.px, fy: s.py, t: 0 };
    s.px = nx; s.py = ny;
    ev.push('step');
    if (ny < s.best) { s.best = ny; s.score += 5; ev.push('forward'); }
    if (ny === 0 && s.carrying) {
      s.carrying = false;
      s.stones++;
      s.score += 100;
      ev.push('stone');
      if (s.stones >= CFG.stonesToWin) {
        s.won = true; s.over = true;
        s.score += Math.ceil(s.time) * 10 + 500;
        ev.push('win');
        return ev;
      }
      if (s.stones % 4 === 0) { makeLanes(s); ev.push('faster'); }
      s.pause = CFG.placePause; s.cause = 'placed';
    }
    return ev;
  }

  function hitAt(lane, x) {
    const cx = x + 0.5;
    return lane.items.find(it => cx + CFG.halfW > it.x && cx - CFG.halfW < it.x + it.len);
  }

  // Advance by dt seconds. Events: 'bump', 'pickup', 'warn', 'flood'.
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
    if (!s.started) return ev;
    const wasWarm = waterBack(s) > 0;
    s.time -= dt;
    if (!wasWarm && waterBack(s) > 0) ev.push('warn');
    if (s.time <= 0) { s.time = 0; s.over = true; s.cause = 'flood'; ev.push('flood'); return ev; }
    if (s.pause > 0) {
      s.pause -= dt;
      if (s.pause <= 0) { s.pause = 0; backToArk(s); ev.push('pickup'); }
      return ev;
    }
    const lane = s.lanes[s.py];
    if (lane && hitAt(lane, s.px)) {
      s.bumps++;
      s.carrying = false;
      s.cause = lane.kind;
      s.pause = CFG.bumpPause;
      ev.push('bump');
    }
    return ev;
  }

  // Is standing at (x, row) safe for a moment, with a margin? Used by the bot and the tests.
  function safeAt(s, x, row, margin) {
    const lane = s.lanes[row];
    if (!lane) return true;
    const cx = x + 0.5, m = CFG.halfW + (margin == null ? 0.45 : margin);
    return !lane.items.some(it => cx + m > it.x && cx - m < it.x + it.len);
  }

  return { CFG, LANES, SPAN, newState, hop, step, safeAt, waterBack };
})();

GameRegistry.register({
  id: 'frogger',
  title: 'Jordan Crossing',
  sub: 'Carry 12 stones to Gilgal',
  mount(container) {
    const L = JordanCrossingLogic, C = L.CFG;
    const CELL = 40, W = C.COLS * CELL, H = C.ROWS * CELL;

    const hint = document.createElement('p');
    hint.className = 'hint';
    hint.style.margin = '0 0 10px';
    hint.innerHTML = '<strong>Carry each stone from the ark up to Gilgal.</strong> Dodge the carts, sheep and crowds, and hurry: the river is only held back for a day (Joshua 3–4).';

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

    let state, overlay, overShown, shown = '', sparks = [], dust = [];
    let best = ArcadeUtil.bestScore('frogger');

    function reset() {
      state = L.newState();
      if (overlay) { overlay.remove(); overlay = null; }
      overShown = false; shown = ''; sparks = []; dust = [];
      updateHud();
    }

    function updateHud() {
      const secs = Math.ceil(state.time);
      const key = [state.score, state.stones, secs, state.over].join('|');
      if (key === shown) return;
      shown = key;
      hud.setScore('Score: ' + state.score + '   ⭐ Best: ' + Math.max(best, state.score));
      hud.setStatus(state.over ? (state.won ? 'Memorial complete!' : 'The water returned') : '\u{1FAA8} ' + state.stones + '/' + C.stonesToWin + '   ⏳ ' + secs + 's');
    }

    function doHop(dir) {
      const ev = L.hop(state, dir);
      if (ev.includes('stone')) {
        const cx = (state.px + 0.5) * CELL;
        for (let i = 0; i < 16; i++) sparks.push({ x: cx, y: CELL * 0.6, vx: (Math.random() - 0.5) * 140, vy: -Math.random() * 130, life: 0.8 });
        if (state.stones === 6) ArcadeUtil.toast(stage, 'Six stones: half the tribes!', 1400);
      }
      if (ev.includes('faster')) ArcadeUtil.toast(stage, 'The roads get busier!', 1400);
      updateHud();
    }

    function showEnd() {
      const isNewBest = ArcadeUtil.saveScore('frogger', state.score);
      if (isNewBest) best = state.score;
      overlay = ArcadeUtil.showResult(stage, {
        game: 'Jordan Crossing', score: state.score, isNewBest, best,
        title: state.won ? 'All twelve stones are set up at Gilgal!' : `${state.stones} of ${C.stonesToWin} stones reached Gilgal`,
        text: state.won ? `With ${Math.ceil(state.time)} seconds to spare.` : 'The waters of Jordan returned before the twelfth stone. Try again, and keep moving!',
        verse: state.won
          ? '“And those twelve stones, which they took out of Jordan, did Joshua pitch in Gilgal.” (Joshua 4:20)'
          : '“The waters of Jordan returned unto their place, and flowed over all his banks, as they did before.” (Joshua 4:18)',
        button: 'Carry again', onRestart: reset,
        celebrate: state.won ? 'confetti' : null
      });
    }

    // ---- drawing ----
    const rowY = r => r * CELL;

    function ground(r, base, speck) {
      const y = rowY(r);
      ctx.fillStyle = base; ctx.fillRect(0, y, W, CELL);
      ctx.fillStyle = speck;
      for (let i = 0; i < 16; i++) ctx.fillRect((i * 29 + r * 13) % W, y + 5 + (i * 11 + r * 7) % 30, 3, 2);
    }

    function road(r) {
      const y = rowY(r);
      ctx.fillStyle = '#d8c08a'; ctx.fillRect(0, y, W, CELL);
      ctx.fillStyle = 'rgba(120,90,40,0.18)';
      ctx.fillRect(0, y + 9, W, 3); ctx.fillRect(0, y + CELL - 12, W, 3);      // wheel ruts
      ctx.fillStyle = 'rgba(120,90,40,0.12)';
      for (let i = 0; i < 12; i++) ctx.fillRect((i * 37 + r * 19) % W, y + 18 + (i % 3) * 4, 4, 2);
    }

    function gilgal(now) {
      ground(0, '#9cbd6c', '#86a95a');
      ground(1, '#b3c97f', '#9fb76d');
      // tents of the camp
      [[18, 0], [W - 52, 0]].forEach(([x]) => {
        ctx.fillStyle = '#efe4c8'; ctx.beginPath(); ctx.moveTo(x, 34); ctx.lineTo(x + 17, 8); ctx.lineTo(x + 34, 34); ctx.fill();
        ctx.fillStyle = '#c9b48a'; ctx.beginPath(); ctx.moveTo(x + 17, 8); ctx.lineTo(x + 22, 34); ctx.lineTo(x + 12, 34); ctx.fill();
      });
      // the memorial: a heap that grows by one stone per trip
      const cx = W / 2, base = 36;
      ctx.fillStyle = 'rgba(0,0,0,0.12)'; ctx.beginPath(); ctx.ellipse(cx, base, 70, 6, 0, 0, Math.PI * 2); ctx.fill();
      const spots = [];
      for (let i = 0; i < 12; i++) {
        const row = i < 5 ? 0 : i < 9 ? 1 : i < 11 ? 2 : 3;
        const inRow = [5, 4, 2, 1][row], k = i - [0, 5, 9, 11][row];
        spots.push({ x: cx + (k - (inRow - 1) / 2) * 15, y: base - 6 - row * 9 });
      }
      spots.forEach((p, i) => {
        if (i < state.stones) {
          ctx.fillStyle = ['#a8a39a', '#958f86', '#b5afa4'][i % 3];
          ctx.beginPath(); ctx.ellipse(p.x, p.y, 8, 6, 0, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.beginPath(); ctx.ellipse(p.x - 2, p.y - 2, 3, 1.6, 0, 0, Math.PI * 2); ctx.fill();
        } else {
          ctx.strokeStyle = 'rgba(80,60,20,0.35)'; ctx.setLineDash([3, 3]); ctx.lineWidth = 1.2;
          ctx.beginPath(); ctx.ellipse(p.x, p.y, 7, 5, 0, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]);
        }
      });
      if (state.carrying && !state.over) {                     // a soft glow where the stone goes
        const a = 0.25 + Math.sin(now / 250) * 0.12;
        ctx.fillStyle = `rgba(255,236,160,${a})`; ctx.fillRect(0, 0, W, CELL);
      }
      ctx.fillStyle = 'rgba(40,50,20,0.55)'; ctx.font = 'bold 10px sans-serif'; ctx.textAlign = 'center';
      ctx.fillText('GILGAL', cx, 10); ctx.textAlign = 'start';
    }

    function riverbed(now) {
      const back = L.waterBack(state);
      // the dry bed: pebbles and cracked mud
      for (let r = 9; r <= 11; r++) ground(r, r === 9 ? '#c9b385' : '#bda574', '#a68d5c');
      ctx.strokeStyle = 'rgba(110,85,45,0.35)'; ctx.lineWidth = 1;
      for (let i = 0; i < 9; i++) { const x = 14 + i * 40, y = rowY(10) + 8 + (i % 3) * 7; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 9, y + 6); ctx.lineTo(x + 4, y + 14); ctx.stroke(); }
      // the river's banks
      ctx.fillStyle = 'rgba(70,90,40,0.35)'; ctx.fillRect(0, rowY(9) - 3, W, 3);
      // the heap of water, held back upstream (left). It edges in as the day runs out.
      const top = rowY(9), h = CELL * 3, edge = 26 + back * (W * 0.55);
      const g = ctx.createLinearGradient(0, 0, edge + 20, 0);
      g.addColorStop(0, '#1f5f8b'); g.addColorStop(1, '#4b98c4');
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.moveTo(0, top);
      for (let y = 0; y <= h; y += 6) ctx.lineTo(edge + Math.sin(now / 260 + y / 9) * 4, top + y);
      ctx.lineTo(0, top + h); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.7)'; ctx.lineWidth = 2;
      ctx.beginPath();
      for (let y = 0; y <= h; y += 6) { const x = edge + Math.sin(now / 260 + y / 9) * 4; y ? ctx.lineTo(x, top + y) : ctx.moveTo(x, top + y); }
      ctx.stroke();
      if (back > 0) {                                           // trickles running ahead of the water
        ctx.fillStyle = 'rgba(90,160,210,0.5)';
        for (let i = 0; i < 4; i++) { const y = top + 12 + i * 26; ctx.beginPath(); ctx.ellipse(edge + 14 + back * 30 + Math.sin(now / 200 + i) * 6, y, 10 + back * 14, 3, 0, 0, Math.PI * 2); ctx.fill(); }
      }
      // the priests standing firm with the ark
      const ax = (C.ark.x + 0.5) * CELL, ay = rowY(C.ark.y) + CELL / 2 + 2;
      for (let i = -2; i <= 2; i++) {
        if (i === 0) continue;
        const px = ax + i * 22;
        ctx.fillStyle = '#f3ecdc'; ArcadeUtil.roundRect(ctx, px - 6, ay - 6, 12, 15, 4); ctx.fill();
        ctx.fillStyle = '#c99a6b'; ctx.beginPath(); ctx.arc(px, ay - 10, 5, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#6a8fbf'; ctx.fillRect(px - 6, ay + 1, 12, 2);
      }
      ctx.fillStyle = '#d6a53a'; ArcadeUtil.roundRect(ctx, ax - 14, ay - 10, 28, 15, 3); ctx.fill();          // the ark
      ctx.fillStyle = '#f1cf6a'; ctx.fillRect(ax - 14, ay - 10, 28, 3);
      ctx.strokeStyle = '#8a6420'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(ax - 22, ay); ctx.lineTo(ax + 22, ay); ctx.stroke();
      ctx.fillStyle = '#f6dc85';                                                                                     // the cherubim
      ctx.beginPath(); ctx.moveTo(ax - 10, ay - 10); ctx.lineTo(ax - 3, ay - 18); ctx.lineTo(ax - 2, ay - 10); ctx.fill();
      ctx.beginPath(); ctx.moveTo(ax + 10, ay - 10); ctx.lineTo(ax + 3, ay - 18); ctx.lineTo(ax + 2, ay - 10); ctx.fill();
      // a little pile of stones beside the ark (where the next one comes from)
      [[-48, 6], [-40, 9], [44, 7], [52, 4]].forEach(([dx, dy]) => { ctx.fillStyle = '#a8a39a'; ctx.beginPath(); ctx.ellipse(ax + dx, ay + dy, 6, 4, 0, 0, Math.PI * 2); ctx.fill(); });
    }

    function drawCart(it, r, now) {
      const x = it.x * CELL, y = rowY(r), w = it.len * CELL, dir = state.lanes[r].dir;
      const ox = dir > 0 ? x + w - 22 : x + 4;                  // the ox walks in front
      ctx.fillStyle = 'rgba(0,0,0,0.15)'; ctx.beginPath(); ctx.ellipse(x + w / 2, y + 33, w / 2 - 4, 4, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#7b5a3a'; ArcadeUtil.roundRect(ctx, ox, y + 10, 18, 16, 6); ctx.fill();
      ctx.fillStyle = '#5c412a'; ctx.beginPath(); ctx.arc(ox + (dir > 0 ? 18 : 0), y + 15, 5, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#e8dcc0'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(ox + (dir > 0 ? 18 : 0), y + 10, 5, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke();
      const bx = dir > 0 ? x + 2 : x + 24, bw = w - 26;
      ctx.fillStyle = '#a77b4a'; ArcadeUtil.roundRect(ctx, bx, y + 6, bw, 22, 4); ctx.fill();
      ctx.fillStyle = '#c9a46e'; ctx.fillRect(bx + 3, y + 9, bw - 6, 5);
      ctx.fillStyle = '#e9dcc2'; ArcadeUtil.roundRect(ctx, bx + 6, y + 13, bw - 12, 10, 3); ctx.fill();        // a load of goods
      const spin = now / 120 * dir;
      [bx + 8, bx + bw - 8].forEach(wx => {
        ctx.strokeStyle = '#3d2a18'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(wx, y + 30, 6, 0, Math.PI * 2); ctx.stroke();
        ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(wx + Math.cos(spin) * 6, y + 30 + Math.sin(spin) * 6); ctx.lineTo(wx - Math.cos(spin) * 6, y + 30 - Math.sin(spin) * 6); ctx.stroke();
      });
    }

    function drawHerd(it, r, now) {
      const y = rowY(r);
      for (let i = 0; i < it.len * 2; i++) {
        const sx = it.x * CELL + 10 + i * 19, sy = y + 14 + (i % 2) * 10 + Math.sin(now / 140 + i) * 1.2;
        ctx.fillStyle = 'rgba(0,0,0,0.12)'; ctx.beginPath(); ctx.ellipse(sx, sy + 8, 10, 3, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#f7f3ea';
        ctx.beginPath(); ctx.arc(sx - 5, sy, 6, 0, Math.PI * 2); ctx.arc(sx + 3, sy - 1, 7, 0, Math.PI * 2); ctx.arc(sx, sy + 3, 6, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = 'rgba(120,110,90,0.5)'; ctx.lineWidth = 1; ctx.stroke();
        const hx = sx + (state.lanes[r].dir > 0 ? 9 : -9);
        ctx.fillStyle = '#3e3a36'; ctx.beginPath(); ctx.ellipse(hx, sy, 4, 3.4, 0, 0, Math.PI * 2); ctx.fill();
      }
    }

    function drawCrowd(it, r, now) {
      const y = rowY(r);
      const robes = ['#7c3f58', '#3f6a8f', '#5d7a3c', '#a5652e', '#6b5a8a'];
      for (let i = 0; i < it.len * 2; i++) {
        const px = it.x * CELL + 10 + i * 19, py = y + 12 + (i % 2) * 6;
        const step = Math.sin(now / 110 + i * 1.7) * 2;
        ctx.fillStyle = 'rgba(0,0,0,0.12)'; ctx.beginPath(); ctx.ellipse(px, py + 20, 7, 2.5, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = robes[(i + it.look) % robes.length]; ArcadeUtil.roundRect(ctx, px - 6, py + 2, 12, 16 + step * 0.2, 4); ctx.fill();
        ctx.fillStyle = '#c99a6b'; ctx.beginPath(); ctx.arc(px, py - 1, 5, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#efe6d2'; ctx.beginPath(); ctx.arc(px, py - 2.5, 5.3, Math.PI, 0); ctx.fill();
        if ((i + it.look) % 3 === 0) { ctx.fillStyle = '#b8894f'; ArcadeUtil.roundRect(ctx, px + 4, py + 4, 7, 7, 2); ctx.fill(); }   // a bundle
      }
    }

    function drawCarrier() {
      const s = state;
      let x = s.px, y = s.py;
      if (s.hop) {
        const k = Math.min(1, s.hop.t / C.hopTime);
        x = s.hop.fx + (s.px - s.hop.fx) * k; y = s.hop.fy + (s.py - s.hop.fy) * k;
      }
      const cx = (x + 0.5) * CELL, cy = (y + 0.5) * CELL;
      const bumped = s.pause > 0 && s.cause !== 'placed';
      const lift = s.hop ? Math.sin(Math.min(1, s.hop.t / C.hopTime) * Math.PI) * 5 : 0;
      ctx.save(); ctx.translate(cx, cy - lift);
      if (bumped) ctx.rotate(Math.sin(s.t * 30) * 0.25);
      ctx.fillStyle = 'rgba(0,0,0,0.2)'; ctx.beginPath(); ctx.ellipse(0, 13 + lift, 11, 4, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#e2c35a'; ctx.beginPath(); ctx.arc(0, 0, 17, 0, Math.PI * 2); ctx.globalAlpha = 0.25; ctx.fill(); ctx.globalAlpha = 1;  // "this is you"
      ctx.fillStyle = '#2f6d6a'; ArcadeUtil.roundRect(ctx, -9, -4, 18, 17, 6); ctx.fill();
      ctx.fillStyle = '#e2c35a'; ctx.fillRect(-9, 4, 18, 3);
      ctx.fillStyle = '#c99a6b'; ctx.beginPath(); ctx.arc(0, -8, 6, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#efe6d2'; ctx.beginPath(); ctx.arc(0, -10, 6.4, Math.PI, 0); ctx.fill();
      if (s.carrying) {                                         // the stone upon his shoulder
        ctx.fillStyle = '#9b978e'; ctx.beginPath(); ctx.ellipse(9, -13, 9, 7, -0.3, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.beginPath(); ctx.ellipse(6, -15, 3.5, 2, -0.3, 0, Math.PI * 2); ctx.fill();
      }
      ctx.restore();
      if (bumped) {                                             // the dropped stone and a little "oof"
        ctx.fillStyle = '#9b978e'; ctx.beginPath(); ctx.ellipse(cx + 16, cy + 10, 8, 6, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#fff'; ctx.strokeStyle = '#7a3a2a'; ctx.lineWidth = 1.5;
        ArcadeUtil.roundRect(ctx, cx - 18, cy - 44, 36, 18, 8); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#7a3a2a'; ctx.font = 'bold 11px sans-serif'; ctx.textAlign = 'center'; ctx.fillText('Oof!', cx, cy - 31); ctx.textAlign = 'start';
      }
    }

    function draw(now, dt) {
      gilgal(now);
      [2, 3, 4, 6, 7, 8].forEach(road);
      ground(5, '#b9b07a', '#a39a66');                          // the bank: a safe place to stop
      riverbed(now);
      state.lanes.forEach((lane, r) => {
        if (!lane) return;
        ctx.save(); ctx.beginPath(); ctx.rect(0, rowY(r), W, CELL); ctx.clip();
        lane.items.forEach(it => lane.kind === 'cart' ? drawCart(it, r, now) : lane.kind === 'herd' ? drawHerd(it, r, now) : drawCrowd(it, r, now));
        ctx.restore();
      });
      drawCarrier();
      for (let i = sparks.length - 1; i >= 0; i--) {
        const p = sparks[i]; p.life -= dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 300 * dt;
        if (p.life <= 0) { sparks.splice(i, 1); continue; }
        ctx.fillStyle = '#e5b53a'; ctx.globalAlpha = Math.min(1, p.life * 2); ctx.fillRect(p.x - 2, p.y - 2, 4, 4); ctx.globalAlpha = 1;
      }
      // the day's time, along the bottom
      const frac = state.time / C.dayLength;
      ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.fillRect(0, H - 5, W, 5);
      ctx.fillStyle = frac < C.warnAt ? '#2f7fb5' : '#e5b53a'; ctx.fillRect(0, H - 5, W * frac, 5);
      if (!state.started && !state.over) {
        ctx.fillStyle = 'rgba(20,30,45,0.78)'; ArcadeUtil.roundRect(ctx, W / 2 - 140, H / 2 - 34, 280, 60, 12); ctx.fill();
        ctx.fillStyle = '#fff'; ctx.font = 'bold 15px sans-serif'; ctx.textAlign = 'center';
        ctx.fillText('Swipe up or press ↑ to start', W / 2, H / 2 - 9);
        ctx.font = '12px sans-serif'; ctx.fillText('Take your stone up to Gilgal', W / 2, H / 2 + 11);
        ctx.textAlign = 'start';
      }
    }

    // ---- input and loop ----
    const unbindSwipe = ArcadeUtil.bindSwipe(canvas, {
      onSwipe: doHop,
      onTap: p => {                                             // tap beside the carrier to step that way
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
      const ev = L.step(state, dt);
      if (ev.includes('bump')) {
        ArcadeUtil.toast(stage, { cart: 'A cart knocked your stone down!', herd: 'The sheep bumped you!', crowd: 'You bumped into the crowd!' }[state.cause] || 'Bumped!', 1100);
        if (navigator.vibrate) { try { navigator.vibrate(60); } catch (e) { /* not supported */ } }
      }
      if (ev.includes('warn')) ArcadeUtil.toast(stage, 'The water is starting to come back. Hurry!', 1800);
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
