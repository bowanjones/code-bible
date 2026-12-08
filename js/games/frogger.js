// frogger.js
// "Jordan Crossing": the river in flood, then the waters stand up, then twelve stones for Gilgal.
// The game follows Joshua 2-4 in three acts:
//   Act 1, the spies return: “So the two men returned, and descended from the mountain, and passed
//     over, and came to Joshua” (Joshua 2:23). Jordan “overfloweth all his banks all the time of
//     harvest” (3:15): hop across the flood on drifting logs and on stepping stones (some slip
//     under for a moment: watch them wobble). Fall in and the current carries you back. Bring both
//     spies over.
//   Act 2, the waters stand up: “the waters which came down from above stood and rose up upon an
//     heap” (3:16), and the priests “stood firm on dry ground in the midst of Jordan” (3:17).
//     “Take ye up every man of you a stone upon his shoulder” (4:5): carry each stone from beside
//     the ark up through the camp roads to Gilgal. Carts, herds of sheep and crowds cross the roads;
//     if one bumps you, you drop the stone and start that trip again. The water is only held back
//     for a day, and creeps back as the day goes on.
//   Act 3, the memorial: “those twelve stones, which they took out of Jordan, did Joshua pitch in
//     Gilgal” (4:20), and the waters return to their place (4:18).
//
// Outlines show only on the squares you can safely step onto right now.
//
// Built like Flappy Dove (see docs/ADDING_A_GAME.md): JordanCrossingLogic holds the rules and is
// tested in Node (tests/unit/frogger.test.js); the registered game draws it.

const JordanCrossingLogic = (() => {
  const CFG = Object.freeze({
    COLS: 9, ROWS: 12,
    start: { x: 4, y: 10 },              // act 2: beside the ark, in the dry riverbed
    ark: { x: 4, y: 11 },                // the priests and the ark (row 11 can't be walked on)
    riverStart: { x: 4, y: 11 },         // act 1: the near bank, below the mountain
    spies: 2,
    stonesToWin: 12,
    dayLength: 180,                      // seconds the water stays heaped up
    warnAt: 0.3,                         // the water starts visibly returning in the last 30%
    hopTime: 0.12,
    bumpPause: 0.9, placePause: 0.45, sweptPause: 1.1,
    partTime: 1.5, memorialTime: 2.5,
    cell: 40,                            // pixels per cell (the sizes below are in pixels, as drawn)
    halfW: 6 / 40                        // half the carrier's width: his robe is 18 px wide, and 3 px each side is forgiven
  });
  // Act 2 rows from the top: 0 Gilgal, 1 the camp's edge, 2-4 roads, 5 the riverbank,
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
  // Act 1 rows from the top: 0 Joshua's camp, 1 the far bank, 2-3 flood, 4 a reedy bar,
  // 5 stepping stones, 6-9 flood, 10 the near bank, 11 the foot of the mountain.
  const RIVER = [
    null, null,
    { kind: 'logs', dir: 1, speed: 1.3, len: 3, gap: 2.4 },
    { kind: 'logs', dir: -1, speed: 1.0, len: 2, gap: 2.2 },
    null,
    { kind: 'stones', cols: [0, 1, 2, 3, 4, 5, 6, 7, 8], sinkers: 4 },
    { kind: 'logs', dir: -1, speed: 1.5, len: 2, gap: 2.6 },
    { kind: 'logs', dir: 1, speed: 0.9, len: 3, gap: 2.0 },
    { kind: 'stones', cols: [0, 2, 4, 6, 8], sinkers: 2 },
    { kind: 'logs', dir: 1, speed: 1.15, len: 2, gap: 2.2 },
    null, null
  ];
  // How far each thing on the road really reaches, as it is drawn: from `l` to `r` pixels after its
  // own x, for something `len` cells long going in direction `dir`. The drawing below places the
  // sheep and people by the same numbers (STEP, FIRST), so what you see is what bumps you.
  const FIRST = 10, STEP = 19, GRACE = 2;       // GRACE: pixels of forgiveness at each end
  function shape(kind, len, dir) {
    const last = FIRST + (len * 2 - 1) * STEP, w = len * CFG.cell;
    if (kind === 'herd') return dir > 0 ? { l: FIRST - 11, r: last + 13 } : { l: FIRST - 13, r: last + 10 };
    if (kind === 'crowd') return { l: FIRST - 6, r: last + 6 };
    return dir > 0 ? { l: 2, r: w + 1 } : { l: -1, r: w - 2 };                 // an ox and its cart
  }
  // The part of the road (in cells) that bumps the carrier.
  function solid(lane, it) {
    const b = shape(lane.kind, it.len, lane.dir);
    return { l: it.x + (b.l + GRACE) / CFG.cell, r: it.x + (b.r - GRACE) / CFG.cell };
  }
  const SPAN = CFG.COLS + 6;            // things wrap round a loop a little wider than the field

  function fill(def, s, mult) {
    const items = [];
    let x = -3 + s.rng() * 2;
    while (x < SPAN - 3 - def.len) {
      items.push({ x, len: def.len, look: Math.floor(s.rng() * 4) });
      x += def.len + def.gap + s.rng() * 1.2;
    }
    return { kind: def.kind, dir: def.dir, speed: def.speed * mult, items };
  }

  function makeLanes(s) {
    const mult = (0.8 + Math.floor(s.stones / 4) * 0.2) * (1 - (s.ease || 0));    // gentle for the first four stones
    s.lanes = LANES.map((def, row) => def ? Object.assign(fill(def, s, mult), { row }) : null);
  }

  function makeRiver(s) {
    const mult = 0.75 + s.spies * 0.2;                                             // the first spy has the easier crossing
    s.river = RIVER.map((def, row) => {
      if (!def) return null;
      if (def.kind === 'logs') return Object.assign(fill(def, s, mult), { row });
      // stepping stones: some slip under the water for a moment, in turn
      const picks = def.cols.slice().sort(() => s.rng() - 0.5).slice(0, def.sinkers);
      return { kind: 'stones', row, stones: def.cols.map(c => ({ col: c, sinks: picks.includes(c), phase: s.rng() * 6, under: false })) };
    });
  }

  function newState(rng, ease) {
    const s = {
      ease: ease || 0,
      cfg: CFG, rng: rng || Math.random, act: 'river', actT: 0,
      spies: 0, stones: 0, score: 0, carrying: false,
      px: CFG.riverStart.x, py: CFG.riverStart.y, best: CFG.riverStart.y,
      time: CFG.dayLength, pause: 0, cause: null, over: false, won: false,
      hop: null, t: 0, started: false, bumps: 0, swept: 0, lanes: [], river: []
    };
    makeRiver(s);
    makeLanes(s);
    return s;
  }

  // Skip straight to act 2 (used when the spies are home, and by the tests).
  function startCarry(s) {
    s.act = 'carry'; s.actT = 0; s.started = false; s.time = CFG.dayLength;
    s.px = CFG.start.x; s.py = CFG.start.y; s.best = CFG.start.y; s.carrying = true; s.pause = 0; s.cause = null; s.hop = null;
    makeLanes(s);
  }

  // How far the water has come back, 0 (held far upstream) to 1 (flowing again).
  function waterBack(s) {
    if (s.act !== 'carry') return s.act === 'memorial' ? Math.min(1, s.actT / 3) : 0;
    const left = s.time / CFG.dayLength;
    return left >= CFG.warnAt ? 0 : 1 - left / CFG.warnAt;
  }

  function backToArk(s) {
    s.px = CFG.start.x; s.py = CFG.start.y; s.best = CFG.start.y;
    s.carrying = true; s.hop = null; s.cause = null;
  }
  function backToBank(s) {
    s.px = CFG.riverStart.x; s.py = CFG.riverStart.y; s.best = CFG.riverStart.y; s.hop = null; s.cause = null;
  }

  // ---- act 1: what holds you up in the flood ----
  const isWater = (s, row) => !!(s.river[row]);
  const stoneAt = (lane, x) => lane.stones.find(st => st.col === Math.round(x));
  const logAt = (lane, x) => { const cx = x + 0.5; return lane.items.find(it => cx > it.x + 0.05 && cx < it.x + it.len - 0.05); };
  // Would standing at (x, row) in the river be safe right now?
  function supported(s, x, row) {
    const lane = s.river[row];
    if (!lane) return x >= -0.01 && x <= CFG.COLS - 0.99;
    if (lane.kind === 'stones') { const st = stoneAt(lane, x); return !!(st && !st.under); }
    return !!logAt(lane, x) && x > -0.45 && x < CFG.COLS - 0.55;
  }

  // Try a step. dir: 'up'|'down'|'left'|'right'. Events: 'step', 'forward', 'spy', 'parting',
  // 'stone', 'faster', 'memorial'.
  function hop(s, dir) {
    const ev = [];
    if (s.over || s.pause > 0 || s.act === 'parting' || s.act === 'memorial') return ev;
    s.started = true;
    let nx = s.px, ny = s.py;
    if (dir === 'up') ny--; else if (dir === 'down') ny++;
    else if (dir === 'left') nx--; else if (dir === 'right') nx++;
    const bottom = s.act === 'river' ? CFG.riverStart.y : CFG.start.y;           // the priests' row is not for walking
    if (ny < 0 || ny > bottom || nx < -0.5 || nx > CFG.COLS - 0.5) return ev;
    if (s.act === 'river' && (!isWater(s, ny) || (s.river[ny] && s.river[ny].kind === 'stones'))) nx = Math.max(0, Math.min(CFG.COLS - 1, Math.round(nx)));
    if (s.act === 'carry') nx = Math.max(0, Math.min(CFG.COLS - 1, Math.round(nx)));
    s.hop = { fx: s.px, fy: s.py, t: 0 };
    s.px = nx; s.py = ny;
    ev.push('step');
    if (ny < s.best) { s.best = ny; s.score += 5; ev.push('forward'); }
    if (s.act === 'river' && ny === 0) {
      s.spies++;
      s.score += 150;
      ev.push('spy');
      if (s.spies >= CFG.spies) { s.act = 'parting'; s.actT = 0; s.score += Math.max(0, 300 - s.swept * 60); ev.push('parting'); return ev; }
      makeRiver(s);
      s.pause = CFG.placePause; s.cause = 'spy';
      return ev;
    }
    if (s.act === 'carry' && ny === 0 && s.carrying) {
      s.carrying = false;
      s.stones++;
      s.score += 100;
      ev.push('stone');
      if (s.stones >= CFG.stonesToWin) {
        s.act = 'memorial'; s.actT = 0;
        s.score += Math.ceil(s.time) * 10 + 500;
        ev.push('memorial');
        return ev;
      }
      if (s.stones % 4 === 0) { makeLanes(s); ev.push('faster'); }
      s.pause = CFG.placePause; s.cause = 'placed';
    }
    return ev;
  }

  function hitAt(lane, x) {
    const cx = x + 0.5;
    return lane.items.find(it => { const b = solid(lane, it); return cx + CFG.halfW > b.l && cx - CFG.halfW < b.r; });
  }

  function moveItems(lane, dt) {
    lane.items.forEach(it => {
      it.x += lane.dir * lane.speed * dt;
      if (lane.dir > 0 && it.x > SPAN - 3) it.x -= SPAN;
      if (lane.dir < 0 && it.x + it.len < -3) it.x += SPAN;
    });
  }

  // Advance by dt seconds. Events: 'bump', 'swept', 'pickup', 'warn', 'flood', 'carry', 'win'.
  function step(s, dt) {
    const ev = [];
    if (s.over) return ev;
    s.t += dt; s.actT += dt;
    if (s.hop) { s.hop.t += dt; if (s.hop.t >= CFG.hopTime) s.hop = null; }
    if (s.act === 'parting') { if (s.actT >= CFG.partTime) { startCarry(s); ev.push('carry'); } return ev; }
    if (s.act === 'memorial') { if (s.actT >= CFG.memorialTime) { s.won = true; s.over = true; ev.push('win'); } return ev; }
    if (s.act === 'river') {
      s.river.forEach(lane => {
        if (!lane) return;
        if (lane.kind === 'logs') moveItems(lane, dt);
        else lane.stones.forEach(st => { if (st.sinks) { st.phase += dt; st.under = (st.phase % 6) > 4.6; } });
      });
      if (s.pause > 0) {
        s.pause -= dt;
        if (s.pause <= 0) { s.pause = 0; backToBank(s); }
        return ev;
      }
      const lane = s.river[s.py];
      if (lane && lane.kind === 'logs' && !s.hop) {                       // ride the log
        const it = logAt(lane, s.px);
        if (it) s.px += lane.dir * lane.speed * dt;
      }
      if (!s.hop && !supported(s, s.px, s.py)) {
        s.swept++;
        s.cause = 'swept';
        s.pause = CFG.sweptPause;
        ev.push('swept');
      }
      return ev;
    }
    // act 2: carrying the stones
    s.lanes.forEach(lane => { if (lane) moveItems(lane, dt); });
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
    // in the first half of a step he is still where he was
    const from = s.hop && s.hop.t < CFG.hopTime / 2 ? s.hop : null;
    const lane = s.lanes[from ? from.fy : s.py];
    if (lane && hitAt(lane, from ? from.fx : s.px)) {
      s.bumps++;
      s.carrying = false;
      s.cause = lane.kind;
      s.pause = CFG.bumpPause;
      ev.push('bump');
    }
    return ev;
  }

  // Is standing at (x, row) safe for a moment, with a margin? Used by the outlines, the bot and the tests.
  function safeAt(s, x, row, margin) {
    if (s.act === 'river') return supported(s, x, row);
    const lane = s.lanes[row];
    if (!lane) return true;
    const cx = x + 0.5, m = CFG.halfW + (margin == null ? 0.45 : margin);
    return !lane.items.some(it => { const b = solid(lane, it); return cx + m > b.l && cx - m < b.r; });
  }

  return { CFG, LANES, RIVER, SPAN, newState, startCarry, hop, step, safeAt, supported, waterBack, shape, solid, FIRST, STEP, GRACE };
})();

GameRegistry.register({
  id: 'frogger',
  arcade: true,
  title: 'Jordan Crossing',
  sub: 'Cross the flood, then carry 12 stones to Gilgal',
  mount(container) {
    const L = JordanCrossingLogic, C = L.CFG;
    const CELL = 40, W = C.COLS * CELL, H = C.ROWS * CELL;

    const hint = document.createElement('p');
    hint.className = 'hint';
    hint.style.margin = '0 0 10px';
    const HINTS = {
      river: '<strong>The spies return (Joshua 2:23).</strong> Hop across the flooded Jordan on the drifting logs and the stepping stones. A dotted outline shows where you can safely step.',
      carry: '<strong>Carry each stone from the ark up to Gilgal.</strong> Dodge the carts, sheep and crowds, and hurry: the river is only held back for a day (Joshua 3–4).'
    };
    hint.innerHTML = HINTS.river;

    const hud = ArcadeUtil.makeHud();
    const canvas = ArcadeUtil.makeCanvas(W, H, { hidpi: true });
    let ctx = ArcadeUtil.context(canvas);
    const stage = ArcadeUtil.makeStage(canvas);
    const dpad = ArcadeUtil.makeDpad(d => doHop(d));
    dpad.classList.add('compact');
    container.appendChild(hint);
    container.appendChild(hud.el);
    container.appendChild(stage);
    container.appendChild(dpad);

    let state, overlay, overShown, shown = '', sparks = [], dust = [];
    let best = ArcadeUtil.bestScore('frogger');

    // A lost day of carrying starts again with the carrying (the spies are already home).
    function reset(toCarry) {
      state = L.newState(undefined, ArcadeUtil.ease('frogger', 'carry'));
      if (toCarry === true) L.startCarry(state);
      if (overlay) { overlay.remove(); overlay = null; }
      overShown = false; shown = ''; sparks = []; dust = [];
      hint.innerHTML = toCarry === true ? HINTS.carry : HINTS.river;
      updateHud();
    }

    function updateHud() {
      const secs = Math.ceil(state.time);
      const key = [state.score, state.stones, secs, state.over, state.act, state.spies].join('|');
      if (key === shown) return;
      shown = key;
      hud.setScore('Score: ' + state.score + '   ⭐ Best: ' + Math.max(best, state.score));
      hud.setStatus(state.over ? (state.won ? 'Memorial complete!' : 'The water returned') :
        state.act === 'river' ? `The flood · spies ${state.spies}/${C.spies}` :
          state.act === 'parting' ? 'The waters stand up!' : state.act === 'memorial' ? 'Twelve stones at Gilgal' :
            '\u{1FAA8} ' + state.stones + '/' + C.stonesToWin + '   ⏳ ' + secs + 's');
    }

    function doHop(dir) {
      const ev = L.hop(state, dir);
      if (ev.includes('stone')) {
        const cx = (state.px + 0.5) * CELL;
        for (let i = 0; i < 16; i++) sparks.push({ x: cx, y: CELL * 0.6, vx: (Math.random() - 0.5) * 140, vy: -Math.random() * 130, life: 0.8 });
        if (state.stones === 6) ArcadeUtil.toast(stage, 'Six stones: half the tribes!', 1400);
      }
      if (ev.includes('faster')) {
        ArcadeUtil.wonLevel('frogger', 'carry');
        ArcadeUtil.verseCard(stage, state.stones === 4
          ? { kicker: 'Four stones at Gilgal', title: 'A sign among you', note: 'The roads get busier now.', verse: { text: 'That this may be a sign among you, that when your children ask their fathers in time to come, saying, What mean ye by these stones?', ref: 'Joshua 4:6' } }
          : { kicker: 'Eight stones at Gilgal', title: 'A memorial for ever', note: 'Four more, on the busiest roads.', verse: { text: 'The waters of Jordan were cut off: and these stones shall be for a memorial unto the children of Israel for ever', ref: 'Joshua 4:7' } });
      }
      if (ev.includes('memorial')) ArcadeUtil.verseCard(stage, { kicker: 'Twelve stones', title: 'What mean these stones?', verse: { text: 'Then ye shall let your children know, saying, Israel came over this Jordan on dry land', ref: 'Joshua 4:22' } });
      if (ev.includes('parting')) ArcadeUtil.verseCard(stage, { kicker: 'Both spies are home', title: 'The waters stand up', note: 'Now carry twelve stones up to Gilgal, one at a time.', verse: { text: 'The waters which came down from above stood and rose up upon an heap', ref: 'Joshua 3:16' } });
      if (ev.includes('spy') && state.act === 'river') ArcadeUtil.verseCard(stage, { kicker: 'One spy is home', title: 'Now the other', verse: { text: 'Truly the LORD hath delivered into our hands all the land', ref: 'Joshua 2:24' } });
      if (ev.includes('spy') || ev.includes('stone')) {
        const cx = (Math.round(state.px) + 0.5) * CELL;
        for (let i = 0; i < 12; i++) sparks.push({ x: cx, y: CELL * 0.6, vx: (Math.random() - 0.5) * 140, vy: -Math.random() * 130, life: 0.8 });
      }
      updateHud();
    }

    function showEnd() {
      const isNewBest = ArcadeUtil.saveScore('frogger', state.score);
      ArcadeUtil.report('frogger', state.won ? 'won' : 'lost');
      if (!state.won) ArcadeUtil.lostLevel('frogger', 'carry');
      if (isNewBest) best = state.score;
      overlay = ArcadeUtil.showResult(stage, {
        game: 'Jordan Crossing', score: state.score, isNewBest, best,
        title: state.won ? 'All twelve stones are set up at Gilgal!' : `${state.stones} of ${C.stonesToWin} stones reached Gilgal`,
        text: state.won ? `With ${Math.ceil(state.time)} seconds to spare.` : 'The waters of Jordan returned before the twelfth stone. Try again, and keep moving!',
        verse: state.won
          ? '“And those twelve stones, which they took out of Jordan, did Joshua pitch in Gilgal.” (Joshua 4:20)'
          : '“The waters of Jordan returned unto their place, and flowed over all his banks, as they did before.” (Joshua 4:18)',
        lost: !state.won, button: state.won ? 'Play again' : 'Try again', onRestart: () => reset(!state.won && state.act === 'carry'),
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
        const sx = it.x * CELL + L.FIRST + i * L.STEP, sy = y + 14 + (i % 2) * 10 + Math.sin(now / 140 + i) * 1.2;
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
        const px = it.x * CELL + L.FIRST + i * L.STEP, py = y + 12 + (i % 2) * 6;
        const step = Math.sin(now / 110 + i * 1.7) * 2;
        ctx.fillStyle = 'rgba(0,0,0,0.12)'; ctx.beginPath(); ctx.ellipse(px, py + 20, 7, 2.5, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = robes[(i + it.look) % robes.length]; ArcadeUtil.roundRect(ctx, px - 6, py + 2, 12, 16 + step * 0.2, 4); ctx.fill();
        ctx.fillStyle = '#c99a6b'; ctx.beginPath(); ctx.arc(px, py - 1, 5, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#efe6d2'; ctx.beginPath(); ctx.arc(px, py - 2.5, 5.3, Math.PI, 0); ctx.fill();
        if ((i + it.look) % 3 === 0) { ctx.fillStyle = '#b8894f'; ArcadeUtil.roundRect(ctx, px - 3.5, py + 6, 7, 7, 2); ctx.fill(); }   // a bundle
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
      const bumped = s.pause > 0 && s.cause !== 'placed' && s.cause !== 'spy';
      if (s.cause === 'swept' && s.pause > 0) {                // carried off by the current
        ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.lineWidth = 2;
        for (let k = 0; k < 3; k++) { ctx.beginPath(); ctx.arc(cx, cy, 6 + k * 7 + (1 - s.pause) * 10, 0, Math.PI * 2); ctx.stroke(); }
        return;
      }
      const lift = s.hop ? Math.sin(Math.min(1, s.hop.t / C.hopTime) * Math.PI) * 5 : 0;
      ctx.save(); ctx.translate(cx, cy - lift);
      if (bumped) ctx.rotate(Math.sin(s.t * 30) * 0.25);
      ctx.fillStyle = 'rgba(0,0,0,0.2)'; ctx.beginPath(); ctx.ellipse(0, 13 + lift, 11, 4, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#e2c35a'; ctx.beginPath(); ctx.arc(0, 0, 17, 0, Math.PI * 2); ctx.globalAlpha = 0.25; ctx.fill(); ctx.globalAlpha = 1;  // "this is you"
      ctx.fillStyle = s.act === 'river' ? '#7c3f58' : '#2f6d6a'; ArcadeUtil.roundRect(ctx, -9, -4, 18, 17, 6); ctx.fill();
      ctx.fillStyle = '#e2c35a'; ctx.fillRect(-9, 4, 18, 3);
      ctx.fillStyle = '#c99a6b'; ctx.beginPath(); ctx.arc(0, -8, 6, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#efe6d2'; ctx.beginPath(); ctx.arc(0, -10, 6.4, Math.PI, 0); ctx.fill();
      if (s.carrying && s.act === 'carry') {                    // the stone upon his shoulder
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

    // ---- act 1: the river in flood ----
    function flood(r, now, dir) {
      const y = rowY(r);
      const g = ctx.createLinearGradient(0, y, 0, y + CELL); g.addColorStop(0, '#2f78a8'); g.addColorStop(1, '#25628c');
      ctx.fillStyle = g; ctx.fillRect(0, y, W, CELL);
      ctx.strokeStyle = 'rgba(255,255,255,0.28)'; ctx.lineWidth = 1.5;
      for (let i = 0; i < 6; i++) {                                         // ripples flowing with the current
        const x = (((i * 67 + r * 31) + now / 1000 * 40 * (dir || 1)) % (W + 40) + W + 40) % (W + 40) - 20, yy = y + 8 + (i % 3) * 11;
        ctx.beginPath(); ctx.moveTo(x, yy); ctx.quadraticCurveTo(x + 7, yy - 3, x + 14, yy); ctx.stroke();
      }
    }
    function drawLog(it, r, now) {
      const x = it.x * CELL, y = rowY(r), w = it.len * CELL;
      ctx.fillStyle = 'rgba(0,0,0,0.18)'; ArcadeUtil.roundRect(ctx, x + 3, y + 12, w - 4, 22, 10); ctx.fill();
      ctx.fillStyle = '#7a5430'; ArcadeUtil.roundRect(ctx, x + 2, y + 8, w - 4, 24, 11); ctx.fill();
      ctx.fillStyle = '#9b6d3f'; ctx.fillRect(x + 10, y + 12, w - 20, 4);
      ctx.strokeStyle = 'rgba(60,40,20,0.5)'; ctx.lineWidth = 1;
      for (let k = 18; k < w - 10; k += 22) { ctx.beginPath(); ctx.moveTo(x + k, y + 20); ctx.lineTo(x + k + 8, y + 22); ctx.stroke(); }
      ctx.fillStyle = '#c49a6c'; ctx.beginPath(); ctx.ellipse(x + w - 5, y + 20, 4, 11, 0, 0, Math.PI * 2); ctx.fill();
      if (it.look === 1) { ctx.strokeStyle = '#5d7a3c'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x + 14, y + 10); ctx.lineTo(x + 6, y + 2); ctx.stroke(); }   // a leafy branch
    }
    function drawStones(lane, r, now) {
      const y = rowY(r);
      lane.stones.forEach(st => {
        const cx = (st.col + 0.5) * CELL, ph = st.phase % 6;
        const wobble = st.sinks && ph > 3.6 && ph <= 4.6 ? Math.sin(now / 50) * 2 : 0;     // about to slip under
        if (st.under) {
          ctx.strokeStyle = 'rgba(255,255,255,0.45)'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.ellipse(cx, y + 22, 12, 5, 0, 0, Math.PI * 2); ctx.stroke();
          return;
        }
        ctx.fillStyle = 'rgba(0,0,0,0.2)'; ctx.beginPath(); ctx.ellipse(cx + 1, y + 25, 15, 7, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = st.sinks ? '#8f8a80' : '#a8a39a'; ctx.beginPath(); ctx.ellipse(cx + wobble, y + 20, 15, 9, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,0.3)'; ctx.beginPath(); ctx.ellipse(cx - 4 + wobble, y + 16, 5, 2.4, 0, 0, Math.PI * 2); ctx.fill();
        if (st.sinks) { ctx.fillStyle = 'rgba(70,130,80,0.6)'; ctx.fillRect(cx - 8 + wobble, y + 23, 16, 2); }        // slippery moss
      });
    }
    function riverScene(now) {
      ground(0, '#9cbd6c', '#86a95a');                                     // Joshua's camp
      ground(1, '#b3c97f', '#9fb76d');
      [[18], [W - 52]].forEach(([x]) => {
        ctx.fillStyle = '#efe4c8'; ctx.beginPath(); ctx.moveTo(x, 34); ctx.lineTo(x + 17, 8); ctx.lineTo(x + 34, 34); ctx.fill();
      });
      const jx = W / 2;                                                    // Joshua, waiting
      ctx.fillStyle = '#6a3d8a'; ArcadeUtil.roundRect(ctx, jx - 7, 14, 14, 18, 5); ctx.fill();
      ctx.fillStyle = '#c99a6b'; ctx.beginPath(); ctx.arc(jx, 10, 5.5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = 'rgba(40,50,20,0.6)'; ctx.font = 'bold 9px sans-serif'; ctx.textAlign = 'center'; ctx.fillText('JOSHUA', jx, 42); ctx.textAlign = 'start';
      for (let k = 0; k < state.spies; k++) { ctx.fillStyle = '#2f6d6a'; ArcadeUtil.roundRect(ctx, jx + 16 + k * 16, 16, 12, 16, 4); ctx.fill(); ctx.fillStyle = '#c99a6b'; ctx.beginPath(); ctx.arc(jx + 22 + k * 16, 12, 5, 0, Math.PI * 2); ctx.fill(); }
      state.river.forEach((lane, r) => {
        if (!lane) return;
        flood(r, now, lane.dir);
        if (lane.kind === 'logs') { ctx.save(); ctx.beginPath(); ctx.rect(0, rowY(r), W, CELL); ctx.clip(); lane.items.forEach(it => drawLog(it, r, now)); ctx.restore(); }
        else drawStones(lane, r, now);
      });
      ground(4, '#9fb27a', '#8a9c66');                                     // a reedy bar in the middle
      ctx.strokeStyle = '#5d7a3c'; ctx.lineWidth = 2;
      for (let i = 0; i < 14; i++) { const x = 8 + i * 26, y = rowY(4) + 34; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.sin(now / 600 + i) * 3, y - 14 - (i % 3) * 4); ctx.stroke(); }
      ground(10, '#c9b385', '#b39d70');                                    // the near bank
      ground(11, '#a98f68', '#957d58');                                    // the foot of the mountain
      ctx.fillStyle = 'rgba(80,60,40,0.4)'; ctx.font = 'bold 9px sans-serif'; ctx.fillText('FROM THE MOUNTAIN', 8, rowY(11) + 36);
    }

    // Dotted outlines on the squares you can step onto safely right now (and nowhere else).
    function outlines(now) {
      const s = state;
      if (s.over || s.pause > 0 || s.hop || !(s.act === 'river' || s.act === 'carry')) return;
      const a = 0.55 + Math.sin(now / 220) * 0.25;
      ctx.strokeStyle = `rgba(255,244,190,${a})`; ctx.lineWidth = 2; ctx.setLineDash([5, 4]);
      [[0, -1], [-1, 0], [1, 0], [0, 1]].forEach(([dx, dy]) => {
        const ny = s.py + dy;
        let nx = s.px + dx;
        const bottom = s.act === 'river' ? C.riverStart.y : C.start.y;
        if (ny < 0 || ny > bottom || nx < -0.5 || nx > C.COLS - 0.5) return;
        const onLogs = s.act === 'river' && s.river[ny] && s.river[ny].kind === 'logs';
        if (!onLogs) nx = Math.max(0, Math.min(C.COLS - 1, Math.round(nx)));
        const ok = s.act === 'river' ? L.supported(s, nx, ny) : L.safeAt(s, nx, ny, 0.2);
        if (!ok) return;
        ArcadeUtil.roundRect(ctx, nx * CELL + 4, ny * CELL + 4, CELL - 8, CELL - 8, 8); ctx.stroke();
      });
      ctx.setLineDash([]);
    }

    function storyBox(lines, y) {
      ctx.fillStyle = 'rgba(20,30,45,0.82)'; ArcadeUtil.roundRect(ctx, 16, y, W - 32, 18 + lines.length * 17, 12); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.textAlign = 'center';
      lines.forEach((l, i) => { ctx.font = i === 0 ? 'bold 13px sans-serif' : 'italic 12px serif'; ctx.fillText(l, W / 2, y + 20 + i * 17); });
      ctx.textAlign = 'start';
    }

    function draw(now, dt) {
      if (state.act === 'river') {
        riverScene(now);
        drawCarrier();
        outlines(now);
        drawSparks(dt);
        if (!state.started) storyBox(['The spies return', '“So the two men returned, and descended from the', 'mountain, and passed over, and came to Joshua”', '(Joshua 2:23). Swipe up or press ↑ to start.'], H / 2 - 50);
        return;
      }
      drawCarry(now, dt);
      if (state.act === 'parting') {
        const k = Math.min(1, state.actT / 1.5);
        ctx.fillStyle = `rgba(47,120,168,${0.7 * (1 - k)})`; ctx.fillRect(0, rowY(5), W, rowY(12) - rowY(5));
      }
    }

    function drawSparks(dt) {
      for (let i = sparks.length - 1; i >= 0; i--) {
        const p = sparks[i]; p.life -= dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 300 * dt;
        if (p.life <= 0) { sparks.splice(i, 1); continue; }
        ctx.fillStyle = '#e5b53a'; ctx.globalAlpha = Math.min(1, p.life * 2); ctx.fillRect(p.x - 2, p.y - 2, 4, 4); ctx.globalAlpha = 1;
      }
    }

    function drawCarry(now, dt) {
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
      outlines(now);
      drawSparks(dt);
      // the day's time, along the bottom
      const frac = state.time / C.dayLength;
      ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.fillRect(8, H - 12, W - 16, 5);
      ctx.fillStyle = frac < C.warnAt ? '#2f7fb5' : '#e5b53a'; ctx.fillRect(8, H - 12, (W - 16) * frac, 5);
      if (!state.started && !state.over && state.act === 'carry') {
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
      if (ev.includes('swept')) ArcadeUtil.toast(stage, 'Into the flood! The current carries you back.', 1300);
      if (ev.includes('carry')) hint.innerHTML = HINTS.carry;
      updateHud();
      if (state.over && !overShown) { overShown = true; setTimeout(() => { if (state.over && !overlay) showEnd(); }, state.won ? 700 : 900); }
      draw(now, dt);
    });

    return {
      unmount() { stopLoop(); unbindSwipe(); unfit(); window.removeEventListener('keydown', onKey); },
      _state: () => state,
      _hop: doHop,
      // For the tests: draw one thing on its own, with the box the rules use for it (in pixels).
      _sprites(c2) {
        const keep = ctx, lanes = state.lanes, out = [];
        ctx = c2;
        const one = (kind, len, dir) => ({ name: `${kind} ${len} ${dir > 0 ? 'right' : 'left'}`, draw() {
          const lane = { kind, dir, items: [] }, it = { x: 1, len, look: 1 };
          state.lanes = [lane];
          (kind === 'cart' ? drawCart : kind === 'herd' ? drawHerd : drawCrowd)(it, 0, 0);
          state.lanes = lanes;
          const b = L.solid(lane, it);
          return { l: b.l * CELL, r: b.r * CELL };
        } });
        L.LANES.filter(Boolean).forEach(d => out.push(one(d.kind, d.len, d.dir), one(d.kind, d.len, -d.dir)));
        return { list: out, done() { ctx = keep; } };
      },
      _carry: () => { L.startCarry(state); hint.innerHTML = HINTS.carry; updateHud(); }
    };
  }
});
