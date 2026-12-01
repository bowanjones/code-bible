// runner.js
// "Exodus Escape" — run from Egypt to the far shore of the Red Sea with Pharaoh's
// chariots close behind.
// “But the children of Israel walked upon dry land in the midst of the sea; and the
// waters were a wall unto them on their right hand, and on their left.” (Exodus 14:29)
//
// Tap (or press Space) to jump; hold for a higher jump. Every stumble lets the chariots
// gain on you, and they fall back while you run clean. Gather the jewels of silver and
// gold the Egyptians gave (Exodus 12:35). Reach the far shore to win.
//
// Built like Flappy Dove (see docs/ADDING_A_GAME.md):
//   1. ExodusEscapeLogic: the rules. No DOM, no canvas, so it is unit-tested in Node
//      (tests/unit/runner.test.js), with a bot that proves the run can be finished.
//   2. The registered game below: draws the state on a canvas and wires up input.

const ExodusEscapeLogic = (() => {
  const CFG = Object.freeze({
    W: 360, H: 400,
    ground: 330,                  // y of the path the runner stands on
    px: 78, pw: 20, ph: 36,       // the runner's x, width and height
    gravity: 2100,
    jumpV: -680,                  // a held jump
    cutV: -380,                   // letting go early cuts the jump to this speed
    speed0: 215, speedMax: 365, accel: 5.5,
    pxPerMeter: 10,
    goal: 1500,                   // metres to the far shore
    stages: [                     // where the scenery changes (metres)
      { at: 0, name: 'Goshen' },
      { at: 450, name: 'The wilderness' },
      { at: 950, name: 'The Red Sea parts!' },
      { at: 1400, name: 'The far shore is near' }
    ],
    pursuit0: 30, pursuitDecay: 3.2, pursuitHit: 34,
    stumble: 0.55, invuln: 1.1,
    jewelValue: 25, winBonus: 500
  });
  const TYPES = {
    rock: { w: 28, h: 22 },
    pair: { w: 58, h: 22 },
    tall: { w: 24, h: 44 },
    pot:  { w: 22, h: 30 }
  };

  function newState(rng) {
    const s = {
      cfg: CFG, rng: rng || Math.random,
      started: false, over: false, won: false, cause: null,
      y: CFG.ground, vy: 0, onGround: true, holding: false,
      dist: 0, speed: CFG.speed0, t: 0,
      pursuit: CFG.pursuit0, stumble: 0, invuln: 0, hits: 0,
      jewels: 0, stage: 0,
      obstacles: [], gems: [], nextSpawn: CFG.W + 160
    };
    return s;
  }

  const meters = s => Math.floor(s.dist / CFG.pxPerMeter);
  const score = s => meters(s) + s.jewels * CFG.jewelValue + (s.won ? CFG.winBonus : 0);

  function press(s) {
    if (s.over) return false;
    s.started = true;
    s.holding = true;
    if (s.onGround) { s.vy = CFG.jumpV; s.onGround = false; return true; }
    return false;
  }
  function release(s) {
    s.holding = false;
    if (!s.onGround && s.vy < CFG.cutV) s.vy = CFG.cutV;
  }

  function spawn(s) {
    const r = s.rng();
    const near = s.dist / CFG.pxPerMeter > CFG.goal - 40;        // keep the finish line clear
    if (near) { s.nextSpawn += 200; return; }
    const kinds = meters(s) < 150 ? ['rock', 'pot'] : ['rock', 'pot', 'pair', 'tall'];
    const kind = kinds[Math.floor(r * kinds.length)];
    const T = TYPES[kind];
    const x = s.nextSpawn;
    s.obstacles.push({ kind, x, w: T.w, h: T.h, hit: false });
    // A little arc of jewels over some obstacles, as a reward for a full jump.
    if (s.rng() < 0.45) {
      const n = 3;
      for (let i = 0; i < n; i++) {
        const t = (i + 0.5) / n;
        s.gems.push({ x: x + T.w / 2 + (t - 0.5) * 90, y: CFG.ground - 60 - Math.sin(t * Math.PI) * 38, got: false, kind: i === 1 ? 'gold' : 'silver' });
      }
    } else if (s.rng() < 0.35) {
      s.gems.push({ x: x + T.w + 110, y: CFG.ground - 18, got: false, kind: 'silver' });   // one on the path
    }
    // The gap to the next obstacle: always enough room to land and jump again.
    const minGap = s.speed * 0.78 + 70;
    s.nextSpawn = x + T.w + minGap + s.rng() * 220;
  }

  // Advance by dt seconds. Returns events: 'jump-land', 'jewel', 'hit', 'stage', 'caught', 'win'.
  function step(s, dt) {
    const ev = [];
    if (!s.started || s.over) return ev;
    s.t += dt;
    s.speed = Math.min(CFG.speedMax, s.speed + CFG.accel * dt);
    const v = s.speed * (s.stumble > 0 ? 0.55 : 1);
    s.stumble = Math.max(0, s.stumble - dt);
    s.invuln = Math.max(0, s.invuln - dt);
    const dx = v * dt;
    s.dist += dx;

    // the runner
    if (!s.onGround) {
      s.vy += CFG.gravity * dt;
      s.y += s.vy * dt;
      if (s.y >= CFG.ground) { s.y = CFG.ground; s.vy = 0; s.onGround = true; ev.push('land'); }
    }

    // the world scrolls left
    s.obstacles.forEach(o => { o.x -= dx; });
    s.gems.forEach(g => { g.x -= dx; });
    s.nextSpawn -= dx;
    while (s.nextSpawn < CFG.W + 60) spawn(s);
    s.obstacles = s.obstacles.filter(o => o.x + o.w > -20);
    s.gems = s.gems.filter(g => g.x > -20 && !g.got);

    // collisions, with a few pixels of forgiveness
    const me = { x: CFG.px - CFG.pw / 2 + 3, y: s.y - CFG.ph + 4, w: CFG.pw - 6, h: CFG.ph - 6 };
    for (const o of s.obstacles) {
      if (o.hit || s.invuln > 0) continue;
      const box = { x: o.x + 3, y: CFG.ground - o.h + 3, w: o.w - 6, h: o.h - 3 };
      if (me.x < box.x + box.w && me.x + me.w > box.x && me.y < box.y + box.h && me.y + me.h > box.y) {
        o.hit = true;
        s.hits++;
        s.stumble = CFG.stumble;
        s.invuln = CFG.invuln;
        s.pursuit += CFG.pursuitHit;
        ev.push('hit');
      }
    }
    for (const g of s.gems) {
      if (g.got) continue;
      if (Math.abs(g.x - CFG.px) < 18 && g.y > s.y - CFG.ph - 10 && g.y < s.y + 6) { g.got = true; s.jewels++; ev.push('jewel'); }
    }

    // the chariots
    s.pursuit = Math.max(0, s.pursuit - CFG.pursuitDecay * dt);
    if (s.pursuit >= 100) { s.pursuit = 100; s.over = true; s.cause = 'caught'; ev.push('caught'); return ev; }

    // scenery and the finish
    const m = meters(s);
    while (s.stage + 1 < CFG.stages.length && m >= CFG.stages[s.stage + 1].at) { s.stage++; ev.push('stage'); }
    if (m >= CFG.goal) { s.over = true; s.won = true; s.cause = 'shore'; ev.push('win'); }
    return ev;
  }

  // The nearest obstacle the runner hasn't passed yet (for the bot and the tests).
  function nextObstacle(s) { return s.obstacles.find(o => o.x + o.w > CFG.px - CFG.pw / 2); }

  return { CFG, TYPES, newState, press, release, step, meters, score, nextObstacle };
})();

GameRegistry.register({
  id: 'runner',
  title: 'Exodus Escape',
  sub: "Outrun Pharaoh's chariots",
  mount(container) {
    const L = ExodusEscapeLogic, C = L.CFG;

    const hint = document.createElement('p');
    hint.className = 'hint';
    hint.style.margin = '0 0 10px';
    hint.textContent = 'Tap or press Space to jump — hold for a higher jump. Each stumble lets the chariots gain. Reach the far shore of the Red Sea!';

    const hud = ArcadeUtil.makeHud();
    const canvas = ArcadeUtil.makeCanvas(C.W, C.H, { hidpi: true });
    const ctx = ArcadeUtil.context(canvas);
    const stage = ArcadeUtil.makeStage(canvas);
    const controls = ArcadeUtil.makeControls([
      { label: 'Jump', aria: 'Jump (hold for higher)', id: 'jump', wide: true, accent: true, onPress: () => press(), onRelease: () => release() }
    ]);
    container.appendChild(hint);
    container.appendChild(hud.el);
    container.appendChild(stage);
    container.appendChild(controls);

    let state, overlay, overShown, shown = '';
    let best = ArcadeUtil.bestScore('runner');
    const dust = [];

    function reset() {
      state = L.newState();
      if (overlay) { overlay.remove(); overlay = null; }
      overShown = false;
      shown = '';
      dust.length = 0;
      updateHud();
    }

    function updateHud() {
      const sc = L.score(state);
      const key = sc + '|' + state.over + '|' + state.started + '|' + state.stage;
      if (key === shown) return;
      shown = key;
      hud.setScore(L.meters(state) + ' m  •  \u{1F48E} ' + state.jewels + '   ⭐ Best: ' + Math.max(best, sc));
      hud.setStatus(state.over ? (state.won ? 'Safe across!' : 'Caught') : state.started ? C.stages[state.stage].name : 'Tap to run');
    }

    function press() { if (!state.over) L.press(state); }
    function release() { L.release(state); }

    function showEnd() {
      const sc = L.score(state);
      const isNewBest = ArcadeUtil.saveScore('runner', sc);
      if (isNewBest) best = sc;
      overlay = ArcadeUtil.showResult(stage, {
        game: 'Exodus Escape', score: sc, isNewBest, best,
        title: state.won ? 'You crossed on dry ground!' : 'The chariots caught up.',
        text: state.won
          ? `${L.meters(state)} m run, ${state.jewels} jewels gathered, ${state.hits} stumble${state.hits === 1 ? '' : 's'}.`
          : `You made it ${L.meters(state)} m of ${C.goal}. Run clean and the chariots fall back.`,
        verse: state.won
          ? '“But the children of Israel walked upon dry land in the midst of the sea; and the waters were a wall unto them on their right hand, and on their left.” (Exodus 14:29)'
          : '“Fear ye not, stand still, and see the salvation of the LORD.” (Exodus 14:13)',
        button: 'Run again', onRestart: reset,
        celebrate: state.won ? 'confetti' : null
      });
    }

    // ---- drawing ----
    function sky(stageIdx, now) {
      const pal = [
        ['#f6c58f', '#fbe7c6'],      // Goshen at dawn
        ['#e9b36d', '#f8e1b5'],      // the wilderness
        ['#7fb6cc', '#d9eef2'],      // the Red Sea
        ['#f4b78a', '#fde8cf']       // the far shore at sunrise
      ][stageIdx];
      const g = ctx.createLinearGradient(0, 0, 0, C.ground);
      g.addColorStop(0, pal[0]); g.addColorStop(1, pal[1]);
      ctx.fillStyle = g; ctx.fillRect(0, 0, C.W, C.H);
      // the sun, low in the east
      ctx.fillStyle = 'rgba(255,244,214,0.85)';
      ctx.beginPath(); ctx.arc(290, 80, 26, 0, Math.PI * 2); ctx.fill();
      // the pillar of cloud leads the way (Exodus 13:21)
      if (stageIdx >= 1) {
        const px = 300 + Math.sin(now / 1400) * 6;
        ctx.fillStyle = 'rgba(255,255,255,0.75)';
        for (let i = 0; i < 6; i++) { ctx.beginPath(); ctx.ellipse(px + Math.sin(now / 700 + i) * 5, 60 + i * 34, 20 - i, 22, 0, 0, Math.PI * 2); ctx.fill(); }
      }
    }

    function farLayer(stageIdx, offset) {
      if (stageIdx === 0) {                              // brick storehouses of Egypt (Exodus 1:11)
        ctx.fillStyle = 'rgba(160,110,70,0.45)';
        for (let i = -1; i < 5; i++) {
          const x = ((i * 120 - offset * 0.2) % 600 + 600) % 600 - 120;
          ctx.fillRect(x, C.ground - 70, 60, 70);
          ctx.fillRect(x + 66, C.ground - 46, 40, 46);
          ctx.beginPath(); ctx.moveTo(x - 10, C.ground); ctx.lineTo(x + 30, C.ground - 120); ctx.lineTo(x + 70, C.ground); ctx.fill();
        }
      } else if (stageIdx === 1 || stageIdx === 3) {      // dunes
        ctx.fillStyle = stageIdx === 1 ? 'rgba(201,148,86,0.55)' : 'rgba(176,140,98,0.5)';
        ctx.beginPath(); ctx.moveTo(0, C.ground);
        for (let x = 0; x <= C.W; x += 10) ctx.lineTo(x, C.ground - 40 - Math.sin((x + offset * 0.25) / 60) * 18);
        ctx.lineTo(C.W, C.ground); ctx.fill();
      } else {                                           // walls of water on either side of the path
        const top = C.ground - 190;
        const g = ctx.createLinearGradient(0, top, 0, C.ground);
        g.addColorStop(0, '#2f7fa8'); g.addColorStop(1, '#1d5878');
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.moveTo(0, C.ground);
        for (let x = 0; x <= C.W; x += 8) ctx.lineTo(x, top + Math.sin((x + offset * 0.5) / 22) * 6);
        ctx.lineTo(C.W, C.ground); ctx.fill();
        ctx.strokeStyle = 'rgba(220,245,255,0.7)'; ctx.lineWidth = 2; ctx.beginPath();
        for (let x = 0; x <= C.W; x += 8) { const y = top + Math.sin((x + offset * 0.5) / 22) * 6; x ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }
        ctx.stroke();
      }
    }

    function ground(stageIdx, offset) {
      ctx.fillStyle = stageIdx === 2 ? '#c9b58f' : '#d8b27a';
      ctx.fillRect(0, C.ground, C.W, C.H - C.ground);
      ctx.fillStyle = stageIdx === 2 ? '#b19c75' : '#c39a62';
      for (let i = 0; i < 14; i++) {
        const x = ((i * 47 - offset) % (C.W + 40) + C.W + 40) % (C.W + 40) - 20;
        ctx.fillRect(x, C.ground + 12 + (i % 3) * 14, 14, 3);
      }
      ctx.fillStyle = 'rgba(0,0,0,0.12)'; ctx.fillRect(0, C.ground, C.W, 3);
    }

    function obstacle(o) {
      const x = o.x, y = C.ground - o.h;
      if (o.kind === 'pot') {                          // a clay jar left by the way
        ctx.fillStyle = '#a0522d';
        ctx.beginPath(); ctx.ellipse(x + o.w / 2, y + o.h * 0.6, o.w / 2, o.h * 0.42, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillRect(x + o.w * 0.3, y, o.w * 0.4, o.h * 0.3);
        ctx.fillStyle = 'rgba(255,255,255,0.18)'; ctx.fillRect(x + 4, y + o.h * 0.45, 3, o.h * 0.3);
      } else if (o.kind === 'tall') {                   // a cut stone block
        ctx.fillStyle = '#9b8a72'; ArcadeUtil.roundRect(ctx, x, y, o.w, o.h, 4); ctx.fill();
        ctx.strokeStyle = 'rgba(0,0,0,0.2)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(x, y + o.h / 2); ctx.lineTo(x + o.w, y + o.h / 2); ctx.stroke();
      } else {                                         // rocks
        const n = o.kind === 'pair' ? 2 : 1, w = o.w / n;
        for (let i = 0; i < n; i++) {
          ctx.fillStyle = '#8a7b66';
          ctx.beginPath(); ctx.ellipse(x + w * i + w / 2, C.ground - o.h / 2 + 2, w / 2, o.h / 2 + 2, 0, Math.PI, 0); ctx.lineTo(x + w * (i + 1), C.ground); ctx.lineTo(x + w * i, C.ground); ctx.fill();
          ctx.fillStyle = 'rgba(255,255,255,0.22)'; ctx.beginPath(); ctx.ellipse(x + w * i + w * 0.38, C.ground - o.h * 0.7, w * 0.16, 3, -0.3, 0, Math.PI * 2); ctx.fill();
        }
      }
      if (o.hit) { ctx.fillStyle = 'rgba(168,69,47,0.25)'; ctx.fillRect(x - 2, y - 2, o.w + 4, o.h + 2); }
    }

    function gem(g, now) {
      const bob = Math.sin(now / 200 + g.x / 30) * 2;
      ctx.save(); ctx.translate(g.x, g.y + bob);
      ctx.fillStyle = g.kind === 'gold' ? '#e5b53a' : '#d7dde4';
      ctx.strokeStyle = g.kind === 'gold' ? '#9c7414' : '#8a96a3'; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(0, -8); ctx.lineTo(7, -2); ctx.lineTo(0, 8); ctx.lineTo(-7, -2); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,0.7)'; ctx.beginPath(); ctx.moveTo(0, -6); ctx.lineTo(3, -2); ctx.lineTo(0, -1); ctx.fill();
      ctx.restore();
    }

    function runner(now) {
      const s = state, x = C.px, y = s.y;
      const blink = s.invuln > 0 && Math.floor(now / 90) % 2 === 0;
      if (blink) ctx.globalAlpha = 0.45;
      const run = s.started && !s.over && s.onGround ? Math.sin(now / 60) : 0;
      // legs
      ctx.strokeStyle = '#5b3a1e'; ctx.lineWidth = 4; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(x - 2, y - 12); ctx.lineTo(x - 2 + run * 7, y - 1);
      ctx.moveTo(x + 2, y - 12); ctx.lineTo(x + 2 - run * 7, y - 1); ctx.stroke();
      // robe
      ctx.fillStyle = '#3f6a8f';
      ctx.beginPath(); ctx.moveTo(x - 7, y - 30); ctx.lineTo(x + 7, y - 30); ctx.lineTo(x + 10, y - 10); ctx.lineTo(x - 10, y - 10); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#e2c35a'; ctx.fillRect(x - 8, y - 21, 16, 3);           // sash
      // staff
      ctx.strokeStyle = '#7c581f'; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.moveTo(x + 9, y - 34 + run * 2); ctx.lineTo(x + 13, y - 4 + run * 2); ctx.stroke();
      // head and headcloth
      ctx.fillStyle = '#c99a6b'; ctx.beginPath(); ctx.arc(x + 1, y - 36, 6, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#efe6d2'; ctx.beginPath(); ctx.arc(x, y - 38, 6.5, Math.PI, 0); ctx.fill();
      ctx.fillRect(x - 7, y - 38, 4, 9);
      ctx.fillStyle = '#222'; ctx.fillRect(x + 4, y - 37, 1.6, 1.6);
      ctx.globalAlpha = 1;
    }

    function chariot(now) {
      const s = state;
      if (s.won) return;
      const front = -70 + (s.pursuit / 100) * (C.px - 10 + 70);
      const x = front - 70, y = C.ground;
      const gallop = Math.sin(now / 80) * 2;
      ctx.fillStyle = '#3a2a1c';
      // horse
      ctx.beginPath(); ctx.ellipse(x + 50, y - 26 + gallop, 18, 9, 0, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.moveTo(x + 62, y - 30 + gallop); ctx.lineTo(x + 74, y - 46 + gallop); ctx.lineTo(x + 79, y - 41 + gallop); ctx.lineTo(x + 68, y - 26 + gallop); ctx.fill();
      ctx.lineWidth = 3; ctx.strokeStyle = '#3a2a1c';
      ctx.beginPath(); ctx.moveTo(x + 40, y - 20); ctx.lineTo(x + 36 + gallop * 3, y); ctx.moveTo(x + 60, y - 20); ctx.lineTo(x + 64 - gallop * 3, y); ctx.stroke();
      // chariot and wheel
      ctx.fillStyle = '#6b4a2a'; ctx.fillRect(x, y - 34, 26, 18);
      ctx.strokeStyle = '#2b1d12'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(x + 12, y - 12, 11, 0, Math.PI * 2); ctx.stroke();
      const a = now / 90;
      ctx.beginPath(); ctx.moveTo(x + 12 + Math.cos(a) * 11, y - 12 + Math.sin(a) * 11); ctx.lineTo(x + 12 - Math.cos(a) * 11, y - 12 - Math.sin(a) * 11); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(x + 26, y - 26); ctx.lineTo(x + 40, y - 24); ctx.stroke();
      // dust
      if (s.started && !s.over && Math.random() < 0.5) dust.push({ x: x + 4, y: y - 4, r: 3 + Math.random() * 4, life: 0.6 });
    }

    function pursuitMeter() {
      const w = 120, h = 8, x = 12, y = 12;
      ctx.fillStyle = 'rgba(255,255,255,0.65)'; ArcadeUtil.roundRect(ctx, x - 4, y - 4, w + 8, h + 20, 8); ctx.fill();
      ctx.fillStyle = 'rgba(0,0,0,0.15)'; ArcadeUtil.roundRect(ctx, x, y, w, h, 4); ctx.fill();
      const p = state.pursuit / 100;
      ctx.fillStyle = p > 0.7 ? '#b3392a' : p > 0.45 ? '#d08a2a' : '#4c7a4c';
      ArcadeUtil.roundRect(ctx, x, y, Math.max(h, w * p), h, 4); ctx.fill();
      ctx.fillStyle = '#2b2b2b'; ctx.font = 'bold 10px sans-serif'; ctx.fillText('CHARIOTS', x, y + h + 11);
      // progress to the shore
      const gx = C.W - 132, prog = Math.min(1, L.meters(state) / C.goal);
      ctx.fillStyle = 'rgba(255,255,255,0.65)'; ArcadeUtil.roundRect(ctx, gx - 4, y - 4, w + 8, h + 20, 8); ctx.fill();
      ctx.fillStyle = 'rgba(0,0,0,0.15)'; ArcadeUtil.roundRect(ctx, gx, y, w, h, 4); ctx.fill();
      ctx.fillStyle = '#2f7fa8'; ArcadeUtil.roundRect(ctx, gx, y, Math.max(h, w * prog), h, 4); ctx.fill();
      ctx.fillStyle = '#2b2b2b'; ctx.fillText('TO THE SHORE', gx, y + h + 11);
    }

    function draw(now, dt) {
      const off = state.dist;
      sky(state.stage, now);
      farLayer(state.stage, off);
      ground(state.stage, off);
      state.gems.forEach(g => gem(g, now));
      state.obstacles.forEach(obstacle);
      for (let i = dust.length - 1; i >= 0; i--) {
        const d = dust[i]; d.life -= dt; d.x -= 30 * dt; d.r += 10 * dt;
        if (d.life <= 0) { dust.splice(i, 1); continue; }
        ctx.fillStyle = `rgba(190,160,120,${d.life})`; ctx.beginPath(); ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2); ctx.fill();
      }
      chariot(now);
      runner(now);
      pursuitMeter();
      if (!state.started) {
        ctx.fillStyle = 'rgba(30,41,59,0.82)'; ctx.font = 'bold 18px sans-serif'; ctx.textAlign = 'center';
        ctx.fillText('Tap or press Space to run', C.W / 2, 140);
        ctx.font = '13px sans-serif'; ctx.fillText('Hold longer to jump higher', C.W / 2, 162);
        ctx.textAlign = 'start';
      }
    }

    // ---- input and loop ----
    const unbindPointer = ArcadeUtil.bindPointer(canvas, { onDown: press, onUp: release });
    function onKeyDown(e) {
      if (ArcadeUtil.typingInField(e)) return;
      if (e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'KeyW') {
        e.preventDefault();
        if (!e.repeat) press();
      } else if (ArcadeUtil.isGameKey(e)) e.preventDefault();
    }
    function onKeyUp(e) {
      if (e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'KeyW') release();
    }
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);

    reset();
    const unfit = ArcadeUtil.autoFit(canvas, container);
    const stopLoop = ArcadeUtil.loop((dt, now) => {
      const ev = L.step(state, dt);
      if (ev.includes('stage')) ArcadeUtil.toast(stage, C.stages[state.stage].name);
      updateHud();
      if (state.over && !overShown) { overShown = true; setTimeout(() => { if (state.over && !overlay) showEnd(); }, 350); }
      draw(now, dt);
    });

    return {
      unmount() { stopLoop(); unbindPointer(); unfit(); window.removeEventListener('keydown', onKeyDown); window.removeEventListener('keyup', onKeyUp); },
      _state: () => state
    };
  }
});
