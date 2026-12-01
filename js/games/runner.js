// runner.js
// "Exodus Escape": run the dry path through the Red Sea, three lanes wide, with Pharaoh's
// chariots behind you. “And the children of Israel went into the midst of the sea upon the dry
// ground: and the waters were a wall unto them on their right hand, and on their left.”
// (Exodus 14:22)
//
// The path runs away from you into the sea, between two walls of water. Swipe (or use the
// arrow keys or the buttons) left and right to change lanes, up to jump, and down to slide.
//   - Driftwood and rocks lie low across a lane: jump them.
//   - Spray arches over a lane from the wall of water: slide under it.
//   - Coral and boulders fill a lane: change lanes.
// Gather jewels of silver and gold as you go (Exodus 12:35). Stumbling lets the chariots close
// in; stumble again while they're close (or run into a boulder) and they catch you. The path
// speeds up as you go, and reaching the far shore wins. Achievements pop up along the way.
//
// Built like Flappy Dove (see docs/ADDING_A_GAME.md): ExodusEscapeLogic holds the rules and is
// tested in Node (tests/unit/runner.test.js); the registered game draws it.

const ExodusEscapeLogic = (() => {
  const CFG = Object.freeze({
    goal: 2000,                           // metres to the far shore
    startSpeed: 12, maxSpeed: 25, rampEvery: 110,   // m/s, and +1 m/s per rampEvery metres
    jumpV: 9.2, gravity: 26,              // jump height in metres-ish units
    slideTime: 0.65, laneTime: 0.14,
    clearJump: 0.55,                      // how high you must be to clear a low obstacle
    hitZ: 0.7,                            // an obstacle hits within this many metres
    spawnAhead: 70,
    chaseStumble: 0.55, chaseDecay: 0.06, // how far the chariots close in, and fall back each second
    jewelValue: 10
  });
  const ACHIEVEMENTS = [
    { id: 'first-jewel', name: 'First jewel', desc: 'Pick up a jewel' },
    { id: 'm250', name: 'Into the sea', desc: 'Run 250 m' },
    { id: 'jumper', name: 'Over it', desc: 'Jump 10 obstacles' },
    { id: 'slider', name: 'Under the spray', desc: 'Slide under 10 arches of spray' },
    { id: 'jewels25', name: 'Silver and gold', desc: 'Gather 25 jewels in one run' },
    { id: 'escape', name: 'Close call', desc: 'Shake off the chariots after a stumble' },
    { id: 'm1000', name: 'Halfway', desc: 'Run 1000 m' },
    { id: 'clean500', name: 'Sure-footed', desc: 'Run 500 m without a stumble' },
    { id: 'shore', name: 'Dry ground', desc: 'Reach the far shore' },
    { id: 'jewels75', name: 'Treasure of Egypt', desc: 'Gather 75 jewels in one run' }
  ];

  function newState(rng) {
    return {
      cfg: CFG, rng: rng || Math.random,
      lane: 0, laneX: 0, y: 0, vy: 0, slide: 0,
      dist: 0, speed: CFG.startSpeed, t: 0,
      started: false, over: false, won: false, cause: null,
      obstacles: [], jewels: [], nextRow: 30,
      chase: 0.35, stumbleT: -99, cleanSince: 0,
      jewelCount: 0, score: 0, jumps: 0, slides: 0, got: {}
    };
  }

  const onGround = s => s.y <= 0.0001;

  function input(s, dir) {
    if (s.over) return false;
    s.started = true;
    if (dir === 'left' && s.lane > -1) { s.lane--; return true; }
    if (dir === 'right' && s.lane < 1) { s.lane++; return true; }
    if (dir === 'up' && onGround(s)) { s.vy = CFG.jumpV; s.slide = 0; return true; }
    if (dir === 'down') {
      if (!onGround(s)) s.vy = Math.min(s.vy, -CFG.jumpV);  // slam back down, then slide
      s.slide = CFG.slideTime;
      return true;
    }
    return false;
  }

  // A row of things across the three lanes at distance z ahead. Always leaves a way through.
  function spawnRow(s, z) {
    const progress = Math.min(1, s.dist / CFG.goal);
    const r = s.rng();
    const lanes = [-1, 0, 1];
    const pick = () => lanes.splice(Math.floor(s.rng() * lanes.length), 1)[0];
    if (r < 0.32) {                                     // one low thing to jump
      s.obstacles.push({ z, lane: pick(), kind: 'low', look: Math.floor(s.rng() * 2) });
    } else if (r < 0.52) {                              // spray to slide under
      s.obstacles.push({ z, lane: pick(), kind: 'high' });
    } else if (r < 0.74) {                              // a boulder: go round
      s.obstacles.push({ z, lane: pick(), kind: 'block', look: Math.floor(s.rng() * 2) });
      if (progress > 0.35 && s.rng() < 0.5) s.obstacles.push({ z, lane: pick(), kind: s.rng() < 0.5 ? 'low' : 'high' });
    } else if (r < 0.88) {                              // two boulders: one lane open
      const open = pick();
      lanes.forEach(l => s.obstacles.push({ z, lane: l, kind: 'block', look: Math.floor(s.rng() * 2) }));
      lanes.length = 0; lanes.push(open);
    } else {                                            // a full-width log: everyone jumps
      [-1, 0, 1].forEach(l => s.obstacles.push({ z, lane: l, kind: 'low', look: 0, wide: true }));
      lanes.length = 0;
    }
    // jewels: a line in a free lane (or over the log), sometimes in an arc for a jump
    const free = lanes.length ? lanes[Math.floor(s.rng() * lanes.length)] : Math.floor(s.rng() * 3) - 1;
    const arc = !lanes.length || s.obstacles.some(o => o.z === z && o.lane === free && o.kind === 'low');
    for (let i = 0; i < 5; i++) {
      const dz = (i - 2) * 1.6;
      s.jewels.push({ z: z + dz, lane: free, h: arc ? Math.max(0, 1.6 - dz * dz * 0.12) : 0, gold: s.rng() < 0.25 });
    }
  }

  function unlock(s, id, ev) { if (!s.got[id]) { s.got[id] = true; ev.push('ach:' + id); } }

  function stumble(s, ev) {
    if (s.t - s.stumbleT < 0.6) return;                 // one stumble per obstacle, please
    const close = s.chase > 0.45;
    s.stumbleT = s.t;
    s.cleanSince = s.dist;
    s.chase = Math.min(1, s.chase + CFG.chaseStumble);
    s.speed = Math.max(CFG.startSpeed, s.speed * 0.8);
    ev.push('stumble');
    if (close || s.chase >= 1) { s.over = true; s.cause = 'caught'; ev.push('caught'); }
  }

  // Advance by dt seconds, in small sub-steps (so a slow frame can't step past a jewel or a log).
  // Events: 'jewel', 'stumble', 'caught', 'crash', 'jumped', 'slid', 'win', 'ach:<id>'.
  function step(s, dt) {
    const ev = [];
    for (let left = dt; left > 1e-9 && !s.over; left -= 1 / 120) ev.push(...tick(s, Math.min(left, 1 / 120)));
    return ev;
  }

  function tick(s, dt) {
    const ev = [];
    if (s.over || !s.started) return ev;
    s.t += dt;
    // speed ramps up with distance (and recovers after a stumble)
    const target = Math.min(CFG.maxSpeed, CFG.startSpeed + s.dist / CFG.rampEvery);
    s.speed += Math.sign(target - s.speed) * Math.min(Math.abs(target - s.speed), 4 * dt);
    const dz = s.speed * dt;
    s.dist += dz;
    // the runner: lane slide, jump, slide-under
    s.laneX += Math.sign(s.lane - s.laneX) * Math.min(Math.abs(s.lane - s.laneX), dt / CFG.laneTime);
    if (s.vy !== 0 || s.y > 0) { s.vy -= CFG.gravity * dt; s.y = Math.max(0, s.y + s.vy * dt); if (s.y === 0) s.vy = 0; }
    if (s.slide > 0) s.slide = Math.max(0, s.slide - dt);
    // the chariots fall back while you run well
    const wasClose = s.chase > 0.6;
    s.chase = Math.max(0, s.chase - CFG.chaseDecay * dt);
    if (wasClose && s.chase <= 0.6 && s.stumbleT > 0) unlock(s, 'escape', ev);
    // move the world toward you
    s.obstacles.forEach(o => { o.z -= dz; });
    s.jewels.forEach(j => { j.z -= dz; });
    s.nextRow -= dz;
    while (s.nextRow < CFG.spawnAhead && s.dist + s.nextRow < CFG.goal - 30) {
      spawnRow(s, s.nextRow);
      s.nextRow += Math.max(11, 20 - s.dist / 160) + s.rng() * 6 + s.speed * 0.35;
    }
    if (s.dist + s.nextRow >= CFG.goal - 30) s.nextRow = Math.max(s.nextRow, CFG.goal - s.dist + 100);
    // what's in your lane right now? (use the lane you're mostly in)
    const myLane = Math.round(s.laneX);
    for (const o of s.obstacles) {
      if (o.done || o.z > CFG.hitZ || o.z < -CFG.hitZ) {
        if (!o.done && o.z < -CFG.hitZ) { o.done = true; if (o.lane === myLane && !o.hit) { if (o.kind === 'low') { s.jumps++; ev.push('jumped'); } else if (o.kind === 'high') { s.slides++; ev.push('slid'); } } }
        continue;
      }
      if (o.lane !== myLane || o.hit) continue;
      if (o.kind === 'block') { o.hit = true; s.over = true; s.cause = 'crash'; ev.push('crash'); return ev; }
      if (o.kind === 'low' && s.y < CFG.clearJump) { o.hit = true; stumble(s, ev); }
      if (o.kind === 'high' && s.slide <= 0) { o.hit = true; stumble(s, ev); }
      if (s.over) return ev;
    }
    for (const j of s.jewels) {
      if (j.taken || Math.abs(j.z) > 0.8 || j.lane !== myLane) continue;
      if (Math.abs(j.h - s.y) > 1.1) continue;
      j.taken = true;
      s.jewelCount++;
      s.score += CFG.jewelValue * (j.gold ? 3 : 1);
      ev.push('jewel');
    }
    s.obstacles = s.obstacles.filter(o => o.z > -6);
    s.jewels = s.jewels.filter(j => j.z > -3 && !j.taken);
    // achievements
    if (s.jewelCount >= 1) unlock(s, 'first-jewel', ev);
    if (s.jewelCount >= 25) unlock(s, 'jewels25', ev);
    if (s.jewelCount >= 75) unlock(s, 'jewels75', ev);
    if (s.dist >= 250) unlock(s, 'm250', ev);
    if (s.dist >= 1000) unlock(s, 'm1000', ev);
    if (s.jumps >= 10) unlock(s, 'jumper', ev);
    if (s.slides >= 10) unlock(s, 'slider', ev);
    if (s.dist - s.cleanSince >= 500) unlock(s, 'clean500', ev);
    if (s.dist >= CFG.goal) {
      s.dist = CFG.goal;
      s.over = true; s.won = true;
      s.score += 1000;
      unlock(s, 'shore', ev);
      ev.push('win');
    }
    return ev;
  }

  function total(s) { return Math.floor(s.dist) + s.score; }

  return { CFG, ACHIEVEMENTS, newState, input, step, total, onGround };
})();

GameRegistry.register({
  id: 'runner',
  title: 'Exodus Escape',
  sub: "Outrun Pharaoh's chariots",
  mount(container) {
    const L = ExodusEscapeLogic, C = L.CFG;
    const W = 360, H = 480;
    const ACH_KEY = 'codebible.exodus.achievements';
    const loadAch = () => { try { return JSON.parse(localStorage.getItem(ACH_KEY) || '{}') || {}; } catch (e) { return {}; } };
    const saveAch = a => { try { localStorage.setItem(ACH_KEY, JSON.stringify(a)); } catch (e) { /* storage full or blocked */ } };

    const hint = document.createElement('p');
    hint.className = 'hint';
    hint.style.margin = '0 0 8px';
    hint.innerHTML = 'Swipe or use the arrows: <strong>← →</strong> change lane, <strong>↑</strong> jump the driftwood, <strong>↓</strong> slide under the spray, and steer round the boulders.';

    const hud = ArcadeUtil.makeHud();
    const canvas = ArcadeUtil.makeCanvas(W, H, { hidpi: true });
    const ctx = ArcadeUtil.context(canvas);
    const stage = ArcadeUtil.makeStage(canvas);
    const controls = ArcadeUtil.makeControls([
      { label: '◀', aria: 'Move left', id: 'left', onPress: () => act('left') },
      { label: '▲', aria: 'Jump', id: 'jump', onPress: () => act('up') },
      { label: '▼', aria: 'Slide', id: 'slide', onPress: () => act('down') },
      { label: '▶', aria: 'Move right', id: 'right', onPress: () => act('right') }
    ]);
    controls.classList.add('runner-controls');
    const achBtn = document.createElement('button');
    achBtn.type = 'button';
    achBtn.className = 'secondary-btn runner-ach-btn';
    container.appendChild(hint);
    container.appendChild(hud.el);
    container.appendChild(stage);
    container.appendChild(controls);
    container.appendChild(achBtn);

    let state, overlay, overShown, shown = '', sparkles = [], achieved = loadAch(), achPanel = null;
    let best = ArcadeUtil.bestScore('runner');

    function refreshAchBtn() {
      const n = L.ACHIEVEMENTS.filter(a => achieved[a.id]).length;
      achBtn.textContent = `\u{1F3C5} Achievements ${n}/${L.ACHIEVEMENTS.length}`;
    }
    achBtn.addEventListener('click', () => {
      if (achPanel) { achPanel.remove(); achPanel = null; return; }
      achPanel = document.createElement('div');
      achPanel.className = 'runner-ach-list';
      achPanel.innerHTML = L.ACHIEVEMENTS.map(a => `<div class="runner-ach${achieved[a.id] ? ' got' : ''}"><span>${achieved[a.id] ? '\u{1F3C5}' : '\u{1F512}'}</span><div><strong>${a.name}</strong><small>${a.desc}</small></div></div>`).join('');
      achBtn.after(achPanel);
    });

    function reset() {
      state = L.newState();
      if (overlay) { overlay.remove(); overlay = null; }
      overShown = false; shown = ''; sparkles = [];
      refreshAchBtn();
      updateHud();
    }

    function updateHud() {
      const key = [Math.floor(state.dist / 5), state.jewelCount, state.over, state.started].join('|');
      if (key === shown) return;
      shown = key;
      hud.setScore('\u{1F48E} ' + state.jewelCount + '   ' + Math.floor(state.dist) + ' m');
      hud.setStatus(state.over ? (state.won ? 'Safe across!' : 'Caught!') : !state.started ? 'Swipe to run' : (C.goal - Math.floor(state.dist)) + ' m to the shore');
    }

    function act(dir) {
      if (state.over) return;
      L.input(state, dir);
    }

    function showEnd() {
      const total = L.total(state);
      const isNewBest = ArcadeUtil.saveScore('runner', total);
      if (isNewBest) best = total;
      const got = L.ACHIEVEMENTS.filter(a => state.got[a.id]).map(a => a.name);
      overlay = ArcadeUtil.showResult(stage, {
        game: 'Exodus Escape', score: total, isNewBest, best,
        title: state.won ? 'You walked on dry land through the sea!' : `Caught after ${Math.floor(state.dist)} m`,
        text: (state.won ? '' : state.cause === 'crash' ? 'You ran into a boulder. Change lanes to go round them. ' : 'The chariots caught up after two stumbles. ') + `${state.jewelCount} jewels.` + (got.length ? ' This run: ' + got.join(', ') + '.' : ''),
        verse: '“But the children of Israel walked upon dry land in the midst of the sea; and the waters were a wall unto them on their right hand, and on their left.” (Exodus 14:29)',
        button: 'Run again', onRestart: reset,
        celebrate: state.won ? 'fireworks' : null
      });
    }

    // ---- drawing: a simple pseudo-3D view down the path ----
    const HORIZON = 128, CAM = 11, BOTTOM = H - 46, LANE_W = 70;
    // z metres ahead -> screen scale (1 at the runner's feet)
    const scaleAt = z => CAM / (CAM + Math.max(-CAM * 0.6, z));
    const yAt = z => HORIZON + (BOTTOM - 20 - HORIZON) * scaleAt(z);
    const xAt = (lane, z) => W / 2 + lane * LANE_W * scaleAt(z);

    function drawSky(now) {
      const g = ctx.createLinearGradient(0, 0, 0, HORIZON);
      g.addColorStop(0, '#2b2f5c'); g.addColorStop(0.6, '#c07a6a'); g.addColorStop(1, '#f2c48a');     // dawn over the sea (Exodus 14:27)
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, HORIZON + 2);
      ctx.fillStyle = 'rgba(255,240,200,0.9)';
      ctx.beginPath(); ctx.arc(W / 2, HORIZON - 4, 16, Math.PI, 0); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.7)';
      for (let i = 0; i < 18; i++) { const x = (i * 71) % W, y = (i * 37) % 70; ctx.fillRect(x, y, 1.5, 1.5); }
    }

    function drawWalls(now) {
      // the two walls of water, from the horizon to the bottom of the screen
      const farL = xAt(-1.5, 90), nearL = xAt(-1.75, -2), farR = xAt(1.5, 90), nearR = xAt(1.75, -2);
      [[0, farL, nearL, -1], [W, farR, nearR, 1]].forEach(([edge, far, near, side]) => {
        const g = ctx.createLinearGradient(edge, 0, near, 0);
        g.addColorStop(0, '#174a74'); g.addColorStop(0.6, '#2f86be'); g.addColorStop(1, '#8fd0ee');
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.moveTo(edge, 20); ctx.lineTo(far, HORIZON - 30); ctx.lineTo(far, HORIZON); ctx.lineTo(near, H); ctx.lineTo(edge, H); ctx.closePath(); ctx.fill();
        // the foamy face of the wall
        ctx.strokeStyle = 'rgba(255,255,255,0.75)'; ctx.lineWidth = 2;
        ctx.beginPath();
        for (let k = 0; k <= 20; k++) {
          const t = k / 20, x = far + (near - far) * t, y = HORIZON + (H - HORIZON) * t;
          const wob = Math.sin(now / 300 + k * 0.9) * 3 * t;
          k ? ctx.lineTo(x + wob * side, y) : ctx.moveTo(x, y);
        }
        ctx.stroke();
        // streaks and fish moving past, to feel the speed
        ctx.fillStyle = 'rgba(255,255,255,0.18)';
        for (let i = 0; i < 6; i++) {
          const z = ((i * 12 - state.dist) % 72 + 72) % 72 - 2, sc = scaleAt(z);
          const x = xAt(side * 2.2, z), y = yAt(z) - 60 * sc;
          ctx.fillRect(Math.min(x, edge), y, Math.abs(edge - x) * 0.6, 2 * sc + 1);
        }
        for (let i = 0; i < 3; i++) {
          const z = ((i * 23 + 7 - state.dist * 0.8) % 69 + 69) % 69, sc = scaleAt(z);
          const x = xAt(side * 2.3, z), y = yAt(z) - 90 * sc;
          ctx.fillStyle = 'rgba(15,50,80,0.45)';
          ctx.beginPath(); ctx.ellipse(x, y, 9 * sc + 2, 3.5 * sc + 1, 0, 0, Math.PI * 2); ctx.fill();
          ctx.beginPath(); ctx.moveTo(x - side * (9 * sc + 2), y); ctx.lineTo(x - side * (14 * sc + 3), y - 4 * sc); ctx.lineTo(x - side * (14 * sc + 3), y + 4 * sc); ctx.fill();
        }
      });
    }

    function drawPath() {
      // the dry sea floor
      const l0 = xAt(-1.5, 90), r0 = xAt(1.5, 90), l1 = xAt(-1.75, -2), r1 = xAt(1.75, -2);
      const g = ctx.createLinearGradient(0, HORIZON, 0, H);
      g.addColorStop(0, '#c9ad7c'); g.addColorStop(1, '#e3cb98');
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.moveTo(l0, HORIZON); ctx.lineTo(r0, HORIZON); ctx.lineTo(r1, H); ctx.lineTo(l1, H); ctx.closePath(); ctx.fill();
      // bands across the path, moving toward you
      for (let i = 0; i < 16; i++) {
        const z = ((i * 5 - state.dist) % 80 + 80) % 80 - 2;
        const y = yAt(z), sc = scaleAt(z);
        ctx.fillStyle = `rgba(150,115,60,${0.08 + sc * 0.1})`;
        ctx.fillRect(xAt(-1.5, z), y, xAt(1.5, z) - xAt(-1.5, z), Math.max(1, 3 * sc));
      }
      // lane lines
      ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = 1.5; ctx.setLineDash([10, 12]); ctx.lineDashOffset = -state.dist * 8;
      [-0.5, 0.5].forEach(l => { ctx.beginPath(); ctx.moveTo(xAt(l, 90), HORIZON); ctx.lineTo(xAt(l, -2), H); ctx.stroke(); });
      ctx.setLineDash([]);
      if (state.won || state.dist > C.goal - 120) {                      // the far shore rising ahead
        const z = C.goal - state.dist, y = yAt(z);
        ctx.fillStyle = '#9cbd6c';
        ctx.fillRect(xAt(-1.6, z), y - 6 * scaleAt(z), xAt(1.6, z) - xAt(-1.6, z), 10 * scaleAt(z) + 2);
      }
    }

    function drawObstacle(o, now) {
      const sc = scaleAt(o.z) * 1.25, x = xAt(o.lane, o.z), y = yAt(o.z), w = LANE_W * 0.7 * sc;
      ctx.save(); ctx.translate(x, y);
      ctx.fillStyle = 'rgba(0,0,0,0.18)'; ctx.beginPath(); ctx.ellipse(0, 0, w / 2, 5 * sc, 0, 0, Math.PI * 2); ctx.fill();
      if (o.kind === 'low') {
        if (o.look === 0) {                                // driftwood
          const ww = o.wide ? LANE_W * sc * 1.02 : w;
          ctx.fillStyle = '#7a5430'; ArcadeUtil.roundRect(ctx, -ww / 2, -16 * sc, ww, 14 * sc, 7 * sc); ctx.fill();
          ctx.fillStyle = '#9b6d3f'; ctx.fillRect(-ww / 2 + 6 * sc, -14 * sc, ww - 12 * sc, 4 * sc);
          ctx.fillStyle = '#c49a6c'; ctx.beginPath(); ctx.ellipse(ww / 2 - 2 * sc, -9 * sc, 3 * sc, 7 * sc, 0, 0, Math.PI * 2); ctx.fill();
        } else {                                           // a low ridge of rocks
          ctx.fillStyle = '#8b8478';
          [-0.3, 0, 0.3].forEach((k, i) => { ctx.beginPath(); ctx.ellipse(k * w, -8 * sc, w * 0.2, (10 + i * 2) * sc, 0, Math.PI, 0); ctx.fill(); });
          ctx.fillStyle = '#5e8a4c'; ctx.fillRect(-w * 0.35, -3 * sc, w * 0.7, 3 * sc);
        }
      } else if (o.kind === 'high') {                      // an arch of spray across the lane
        const top = -78 * sc, gap = -34 * sc;
        ctx.strokeStyle = 'rgba(160,215,245,0.95)'; ctx.lineWidth = 12 * sc;
        ctx.beginPath(); ctx.moveTo(-w / 2 - 20 * sc * Math.sign(o.lane || 1), top); ctx.quadraticCurveTo(0, top - 18 * sc, w / 2, gap); ctx.stroke();
        ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.lineWidth = 3 * sc;
        ctx.beginPath(); ctx.moveTo(-w / 2, top + 2 * sc); ctx.quadraticCurveTo(0, top - 14 * sc, w / 2, gap + 2 * sc); ctx.stroke();
        ctx.fillStyle = 'rgba(200,235,255,0.7)';
        for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.arc(w / 2 - i * 3 * sc, gap + 6 * sc + ((now / 40 + i * 7) % 20) * sc, 2 * sc, 0, Math.PI * 2); ctx.fill(); }
      } else {                                             // a boulder or a coral head
        if (o.look === 0) {
          ctx.fillStyle = '#6f6a62'; ctx.beginPath(); ctx.ellipse(0, -30 * sc, w / 2, 32 * sc, 0, Math.PI, 0); ctx.lineTo(w / 2, 0); ctx.lineTo(-w / 2, 0); ctx.fill();
          ctx.fillStyle = 'rgba(255,255,255,0.18)'; ctx.beginPath(); ctx.ellipse(-w * 0.15, -44 * sc, w * 0.15, 8 * sc, -0.4, 0, Math.PI * 2); ctx.fill();
        } else {
          ctx.fillStyle = '#d36a5a';
          for (let i = -2; i <= 2; i++) { ctx.beginPath(); ctx.ellipse(i * w * 0.18, -26 * sc - Math.abs(i) * -4 * sc, w * 0.12, 26 * sc - Math.abs(i) * 6 * sc, i * 0.25, 0, Math.PI * 2); ctx.fill(); }
          ctx.fillStyle = '#b04e44'; ctx.fillRect(-w * 0.4, -10 * sc, w * 0.8, 10 * sc);
        }
        ctx.strokeStyle = 'rgba(180,40,30,0.55)'; ctx.lineWidth = 2;   // a faint red edge: "go round"
        ctx.beginPath(); ctx.moveTo(-w / 2, 1); ctx.lineTo(w / 2, 1); ctx.stroke();
      }
      ctx.restore();
    }

    function drawJewel(j, now) {
      const sc = scaleAt(j.z), x = xAt(j.lane, j.z), y = yAt(j.z) - (14 + j.h * 22) * sc;
      const r = 7 * sc + 1.5, spin = Math.cos(now / 160 + j.z);
      ctx.save(); ctx.translate(x, y + Math.sin(now / 200 + j.z) * 2 * sc);
      ctx.fillStyle = j.gold ? '#f2c94c' : '#dfe6ee';
      ctx.beginPath(); ctx.moveTo(0, -r); ctx.lineTo(r * spin, 0); ctx.lineTo(0, r); ctx.lineTo(-r * spin, 0); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = j.gold ? '#b48a1e' : '#8a98a8'; ctx.lineWidth = 1; ctx.stroke();
      ctx.restore();
    }

    function drawRunner(now) {
      const s = state, x = W / 2 + s.laneX * LANE_W, ground = BOTTOM - 20;
      const sliding = s.slide > 0 && L.onGround(s), lift = s.y * 22;
      ctx.fillStyle = 'rgba(0,0,0,0.22)'; ctx.beginPath(); ctx.ellipse(x, ground + 2, 18 - lift * 0.1, 5, 0, 0, Math.PI * 2); ctx.fill();
      ctx.save(); ctx.translate(x, ground - lift);
      if (sliding) {                                      // low and leaning back
        ctx.fillStyle = '#3f6a8f'; ArcadeUtil.roundRect(ctx, -16, -16, 32, 14, 7); ctx.fill();
        ctx.fillStyle = '#c99a6b'; ctx.beginPath(); ctx.arc(0, -22, 8, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#efe6d2'; ctx.beginPath(); ctx.arc(0, -24, 8.5, Math.PI, 0); ctx.fill();
      } else {
        const run = L.onGround(s) && s.started && !s.over ? Math.sin(now / 70) : 0.5;
        ctx.strokeStyle = '#6b4a2a'; ctx.lineWidth = 5; ctx.lineCap = 'round';      // legs (seen from behind)
        ctx.beginPath(); ctx.moveTo(-5, -14); ctx.lineTo(-6, -2 - run * 5); ctx.moveTo(5, -14); ctx.lineTo(6, -2 + run * 5); ctx.stroke();
        ctx.fillStyle = '#3f6a8f'; ArcadeUtil.roundRect(ctx, -12, -46, 24, 34, 9); ctx.fill();   // robe
        ctx.fillStyle = '#e2c35a'; ctx.fillRect(-12, -26, 24, 3);
        ctx.fillStyle = '#b07a4a'; ArcadeUtil.roundRect(ctx, -9, -44, 18, 16, 5); ctx.fill();   // a bundle on the back
        ctx.strokeStyle = '#7a5430'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-9, -40); ctx.lineTo(9, -32); ctx.stroke();
        ctx.fillStyle = '#efe6d2'; ctx.beginPath(); ctx.arc(0, -54, 9, 0, Math.PI * 2); ctx.fill();   // head-covering from behind
        ctx.fillStyle = '#d9cdb2'; ctx.fillRect(-9, -54, 18, 8);
        ctx.strokeStyle = '#c99a6b'; ctx.lineWidth = 4;                                         // swinging arms
        ctx.beginPath(); ctx.moveTo(-12, -40); ctx.lineTo(-17, -26 + run * 6); ctx.moveTo(12, -40); ctx.lineTo(17, -26 - run * 6); ctx.stroke();
      }
      ctx.restore();
    }

    function drawChariots(now) {
      const k = Math.max(0, (state.chase - 0.15) / 0.85);
      if (k <= 0 && !(state.over && state.cause !== 'crash' && !state.won)) return;
      const show = state.over && !state.won ? 1 : k;
      const y = H + 40 - show * 85;                     // they come up from behind (the bottom of the screen)
      ctx.save();
      ctx.globalAlpha = Math.min(1, 0.4 + show);
      // dust
      ctx.fillStyle = 'rgba(200,170,120,0.55)';
      for (let i = 0; i < 6; i++) { ctx.beginPath(); ctx.arc(40 + i * 56 + Math.sin(now / 120 + i) * 6, y + 20, 26 + (i % 2) * 8, 0, Math.PI * 2); ctx.fill(); }
      [-1, 1].forEach(side => {
        const cx = W / 2 + side * 95 + Math.sin(now / 150 + side) * 4;
        ctx.fillStyle = '#3a2a1c'; ctx.beginPath(); ctx.ellipse(cx - side * 30, y - 6, 16, 9, 0, 0, Math.PI * 2); ctx.fill();     // horse
        ctx.beginPath(); ctx.ellipse(cx - side * 42, y - 16, 6, 9, side * 0.5, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#c99a3a'; ArcadeUtil.roundRect(ctx, cx - 18, y - 16, 36, 22, 5); ctx.fill();                       // chariot
        ctx.strokeStyle = '#7a5a1c'; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(cx, y + 10, 12, 0, Math.PI * 2); ctx.stroke();
        ctx.fillStyle = '#e8dcc0'; ctx.beginPath(); ctx.arc(cx, y - 24, 7, 0, Math.PI * 2); ctx.fill();                     // driver
        ctx.fillStyle = '#2f4a8a'; ctx.fillRect(cx - 7, y - 30, 14, 4);
      });
      ctx.restore();
      if (k > 0.45 && !state.over) {                    // a warning when they're close
        ctx.fillStyle = `rgba(190,40,30,${0.45 + Math.sin(now / 120) * 0.25})`;
        ctx.font = 'bold 13px sans-serif'; ctx.textAlign = 'center';
        ctx.fillText('The chariots are close! Don’t stumble!', W / 2, 44); ctx.textAlign = 'start';
      }
    }

    function draw(now, dt) {
      drawSky(now);
      drawPath();
      drawWalls(now);
      // far to near, so closer things cover farther ones
      const things = state.obstacles.filter(o => o.z > -1.5 && o.z < 75).map(o => ({ z: o.z, f: () => drawObstacle(o, now) }))
        .concat(state.jewels.filter(j => !j.taken && j.z > -1 && j.z < 75).map(j => ({ z: j.z - 0.01, f: () => drawJewel(j, now) })));
      things.sort((a, b) => b.z - a.z);
      things.filter(t => t.z >= 0).forEach(t => t.f());
      drawRunner(now);
      things.filter(t => t.z < 0).forEach(t => t.f());
      drawChariots(now);
      for (let i = sparkles.length - 1; i >= 0; i--) {
        const p = sparkles[i]; p.life -= dt; p.x += p.vx * dt; p.y += p.vy * dt;
        if (p.life <= 0) { sparkles.splice(i, 1); continue; }
        ctx.fillStyle = p.c; ctx.globalAlpha = Math.min(1, p.life * 3); ctx.fillRect(p.x - 2, p.y - 2, 4, 4); ctx.globalAlpha = 1;
      }
      // progress to the far shore
      const k = state.dist / C.goal;
      ctx.fillStyle = 'rgba(0,0,0,0.3)'; ArcadeUtil.roundRect(ctx, 14, 10, W - 28, 8, 4); ctx.fill();
      ctx.fillStyle = '#e5b53a'; ArcadeUtil.roundRect(ctx, 14, 10, Math.max(8, (W - 28) * k), 8, 4); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.font = 'bold 10px sans-serif'; ctx.fillText('\u{1F3C1}', W - 26, 30);
      if (!state.started) {
        ctx.fillStyle = 'rgba(20,30,45,0.78)'; ArcadeUtil.roundRect(ctx, W / 2 - 140, 196, 280, 74, 14); ctx.fill();
        ctx.fillStyle = '#fff'; ctx.font = 'bold 16px sans-serif'; ctx.textAlign = 'center';
        ctx.fillText('Swipe or press an arrow to run', W / 2, 222);
        ctx.font = '12px sans-serif';
        ctx.fillText('← → lanes   ↑ jump   ↓ slide', W / 2, 242);
        ctx.fillText('Reach the far shore!', W / 2, 259);
        ctx.textAlign = 'start';
      }
    }

    function burst(c) {
      const x = W / 2 + state.laneX * LANE_W, y = BOTTOM - 60 - state.y * 22;
      for (let i = 0; i < 8; i++) { const a = Math.random() * Math.PI * 2, v = 60 + Math.random() * 80; sparkles.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 40, life: 0.45, c }); }
    }

    // ---- input and loop ----
    const unbindSwipe = ArcadeUtil.bindSwipe(canvas, { onSwipe: act, onTap: () => act('up') });
    function onKey(e) {
      if (ArcadeUtil.typingInField(e)) return;
      const map = { ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right', w: 'up', s: 'down', a: 'left', d: 'right', W: 'up', S: 'down', A: 'left', D: 'right', ' ': 'up' };
      if (map[e.key]) {
        if (e.key === ' ' && e.target && e.target.tagName === 'BUTTON') return;
        e.preventDefault();
        if (!e.repeat) act(map[e.key]);
      }
    }
    window.addEventListener('keydown', onKey);

    reset();
    const unfit = ArcadeUtil.autoFit(canvas, container);
    const stopLoop = ArcadeUtil.loop((dt, now) => {
      const ev = L.step(state, dt);
      ev.forEach(e => {
        if (e === 'jewel') burst(Math.random() < 0.3 ? '#f2c94c' : '#e8eef5');
        if (e === 'stumble') {
          ArcadeUtil.toast(stage, 'Stumble! The chariots close in.', 1200);
          if (navigator.vibrate) { try { navigator.vibrate(70); } catch (err) { /* not supported */ } }
        }
        if (e.startsWith('ach:')) {
          const a = L.ACHIEVEMENTS.find(x => 'ach:' + x.id === e);
          const fresh = !achieved[a.id];
          achieved[a.id] = true; saveAch(achieved); refreshAchBtn();
          ArcadeUtil.toast(stage, `\u{1F3C5} ${a.name}${fresh ? ' (new!)' : ''}`, 1500);
        }
      });
      updateHud();
      if (state.over && !overShown) { overShown = true; setTimeout(() => { if (state.over && !overlay) showEnd(); }, state.won ? 900 : 700); }
      draw(now, dt);
    });

    return {
      unmount() { stopLoop(); unbindSwipe(); unfit(); window.removeEventListener('keydown', onKey); },
      _state: () => state
    };
  }
});
