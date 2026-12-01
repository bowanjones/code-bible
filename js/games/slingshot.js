// slingshot.js
// "David's Slingshot" — five smooth stones, one giant.
// “And David put his hand in his bag, and took thence a stone, and slang it, and smote the
// Philistine in his forehead, that the stone sunk into his forehead; and he fell upon his
// face to the earth.” (1 Samuel 17:49)
//
// Pull back anywhere on the field and let go to sling a stone (or aim with the arrow keys and
// press Space). Only the forehead counts: his bronze helmet, his coat of mail and the shield
// carried before him (1 Samuel 17:5-7) all turn a stone aside. You have five stones
// (1 Samuel 17:40) each round, and Goliath keeps walking closer. Each new round brings wind
// and a busier shield-bearer.
//
// Built like Flappy Dove (see docs/ADDING_A_GAME.md): SlingshotLogic holds the rules and is
// tested in Node (tests/unit/slingshot.test.js), with a bot that proves every round can be won.

const SlingshotLogic = (() => {
  const CFG = Object.freeze({
    W: 360, H: 420, G: 380,                // G: the ground line
    sling: { x: 58, y: 318 },              // where a stone leaves David's sling
    gravity: 520, maxSpeed: 600, minSpeed: 140,
    stones: 5, r: 4,
    startX: 300, loseX: 150                // Goliath starts here; if he reaches loseX, the round is lost
  });

  function newState(rng) {
    const s = { cfg: CFG, rng: rng || Math.random, round: 0, score: 0, over: false, rounds: 0, t: 0 };
    newRound(s);
    return s;
  }

  function newRound(s) {
    s.round++;
    const n = s.round;
    s.stones = CFG.stones;
    s.stone = null;
    s.phase = 'aim';
    s.fall = 0;
    s.gx = CFG.startX - Math.min(30, (n - 1) * 6) + (n > 1 ? Math.floor(s.rng() * 16) : 0);
    s.walk = n === 1 ? 0 : 3 + n * 1.6;                                // pixels per second toward David
    s.wind = n <= 2 ? 0 : Math.round((s.rng() * 2 - 1) * Math.min(90, 20 + n * 10));
    s.bearer = { off: 58, h: n === 1 ? 54 : 66, bob: n >= 3 ? Math.min(46, 14 + n * 4) : 0, speed: 1 + n * 0.12, phase: s.rng() * 6 };
    s.lastHit = null;
  }

  // Geometry of Goliath and his shield-bearer at the current moment (all in game pixels).
  function body(s) {
    const g = CFG.G, gx = s.gx;
    const lift = s.bearer.bob ? (Math.sin(s.t * s.bearer.speed * 2 + s.bearer.phase) * 0.5 + 0.5) * s.bearer.bob : 0;
    return {
      forehead: { x: gx - 7, y: g - 158, r: 8 },
      helmet: { x: gx + 2, y: g - 166, r: 14 },
      mail: { x: gx - 24, y: g - 142, w: 48, h: 74 },
      legs: { x: gx - 16, y: g - 70, w: 32, h: 70 },
      shield: { x: gx - s.bearer.off - 6, y: g - s.bearer.h - lift, w: 12, h: s.bearer.h },
      lift
    };
  }

  // Sling a stone with a velocity (vx, vy), clamped to what a sling can do.
  function launch(s, vx, vy) {
    if (s.over || s.phase !== 'aim' || s.stones <= 0) return false;
    const sp = Math.hypot(vx, vy);
    if (sp < 1) return false;
    const k = Math.max(CFG.minSpeed, Math.min(CFG.maxSpeed, sp)) / sp;
    s.stone = { x: CFG.sling.x, y: CFG.sling.y, vx: vx * k, vy: vy * k, trail: [] };
    s.stones--;
    s.phase = 'flying';
    return true;
  }

  const inRect = (p, r, pad) => p.x + pad > r.x && p.x - pad < r.x + r.w && p.y + pad > r.y && p.y - pad < r.y + r.h;
  const inCircle = (p, c, pad) => Math.hypot(p.x - c.x, p.y - c.y) < c.r + pad;

  function endShot(s, what, ev) {
    s.lastHit = what;
    s.stone = null;
    ev.push(what);
    if (what === 'forehead') {
      s.phase = 'fallen';
      s.rounds++;
      s.score += 100 * s.round + s.stones * 50 + Math.max(0, Math.round(s.gx - CFG.loseX));
      ev.push('round');
    } else if (s.stones <= 0) { s.phase = 'over'; s.over = true; s.cause = 'stones'; ev.push('over'); }
    else s.phase = 'aim';
  }

  // Advance by dt seconds. Events: 'shield', 'helmet', 'mail', 'miss', 'forehead', 'round', 'over'.
  function step(s, dt) {
    const ev = [];
    if (s.over) return ev;
    s.t += dt;
    if (s.phase === 'fallen') { s.fall = Math.min(1, s.fall + dt * 1.6); return ev; }
    if (s.walk && (s.phase === 'aim' || s.phase === 'flying')) {
      s.gx -= s.walk * dt;
      if (s.gx <= CFG.loseX) { s.phase = 'over'; s.over = true; s.cause = 'reached'; ev.push('over'); return ev; }
    }
    if (s.phase !== 'flying' || !s.stone) return ev;
    const st = s.stone, b = body(s);
    // a few small sub-steps so a fast stone can't pass through the forehead
    const n = 4, h = dt / n;
    for (let i = 0; i < n; i++) {
      st.vx += s.wind * h;
      st.vy += CFG.gravity * h;
      st.x += st.vx * h;
      st.y += st.vy * h;
      if (inRect(st, b.shield, CFG.r)) return endShot(s, 'shield', ev), ev;
      if (inCircle(st, b.forehead, CFG.r)) return endShot(s, 'forehead', ev), ev;
      if (inCircle(st, b.helmet, CFG.r)) return endShot(s, 'helmet', ev), ev;
      if (inRect(st, b.mail, CFG.r) || inRect(st, b.legs, CFG.r)) return endShot(s, 'mail', ev), ev;
      if (st.y > CFG.G || st.x > CFG.W + 40 || st.x < -40 || st.y < -600) return endShot(s, 'miss', ev), ev;
    }
    st.trail.push({ x: st.x, y: st.y });
    if (st.trail.length > 14) st.trail.shift();
    return ev;
  }

  function nextRound(s) { if (s.phase === 'fallen') newRound(s); }

  // Where a stone thrown now would go: a list of points (for the aiming guide and the bot).
  function preview(s, vx, vy, seconds) {
    const sp = Math.hypot(vx, vy) || 1, k = Math.max(CFG.minSpeed, Math.min(CFG.maxSpeed, sp)) / sp;
    let x = CFG.sling.x, y = CFG.sling.y, ux = vx * k, uy = vy * k;
    const pts = [], h = 1 / 60;
    for (let t = 0; t < seconds; t += h) { ux += s.wind * h; uy += CFG.gravity * h; x += ux * h; y += uy * h; pts.push({ x, y }); if (y > CFG.G) break; }
    return pts;
  }

  return { CFG, newState, newRound, nextRound, launch, step, body, preview };
})();

GameRegistry.register({
  id: 'slingshot',
  title: "David's Slingshot",
  sub: 'Aim for Goliath',
  mount(container) {
    const L = SlingshotLogic, C = L.CFG;

    const hint = document.createElement('p');
    hint.className = 'hint';
    hint.style.margin = '0 0 10px';
    hint.textContent = 'Pull back on the field and let go to sling a stone (or use the arrow keys and Space). Only the forehead counts — five stones a round (1 Samuel 17:40).';

    const hud = ArcadeUtil.makeHud();
    const canvas = ArcadeUtil.makeCanvas(C.W, C.H, { hidpi: true });
    const ctx = ArcadeUtil.context(canvas);
    const stage = ArcadeUtil.makeStage(canvas);
    container.appendChild(hint);
    container.appendChild(hud.el);
    container.appendChild(stage);

    let state, overlay, overShown, shown = '', aim = null, keyAim = { angle: -0.62, power: 430 }, roundCard = null, dust = [];
    let best = ArcadeUtil.bestScore('slingshot');

    function reset() {
      state = L.newState();
      if (overlay) { overlay.remove(); overlay = null; }
      if (roundCard) { roundCard.remove(); roundCard = null; }
      overShown = false; shown = ''; aim = null; dust = [];
      updateHud();
    }

    function updateHud() {
      const key = [state.score, state.stones, state.round, state.over, state.phase].join('|');
      if (key === shown) return;
      shown = key;
      hud.setScore('Score: ' + state.score + '   ⭐ Best: ' + Math.max(best, state.score));
      hud.setStatus(state.over ? 'Game over' : 'Round ' + state.round + '   ' + '●'.repeat(state.stones) + '○'.repeat(C.stones - state.stones));
    }

    function aimVelocity() {
      if (aim) {
        const dx = aim.sx - aim.x, dy = aim.sy - aim.y;
        return { vx: dx * 3.4, vy: dy * 3.4, len: Math.hypot(dx, dy) };
      }
      return { vx: Math.cos(keyAim.angle) * keyAim.power, vy: Math.sin(keyAim.angle) * keyAim.power, len: 99 };
    }

    function throwStone() {
      const v = aimVelocity();
      if (v.len < 12) return;
      L.launch(state, v.vx, v.vy);
    }

    function showRoundWon() {
      const card = document.createElement('div');
      card.className = 'quiz-result arcade-over';
      card.innerHTML = `<div class="arcade-over-card">
        <div class="arcade-over-kicker">Round ${state.round}</div>
        <p class="arcade-over-title">“The battle is the LORD’s” (1 Samuel 17:47)</p>
        <p class="hint arcade-over-text">${state.stones} stone${state.stones === 1 ? '' : 's'} to spare. Score: ${state.score}</p></div>`;
      const btn = ArcadeUtil.makeOverlayButton('Next round', () => { card.remove(); roundCard = null; L.nextRound(state); updateHud(); });
      btn.dataset.next = '1';
      card.firstElementChild.appendChild(btn);
      stage.appendChild(card);
      roundCard = card;
      if (state.round === 1 && typeof Celebrate !== 'undefined') { try { Celebrate.effect('confetti'); } catch (e) { /* decorative */ } }
      setTimeout(() => { try { btn.focus({ preventScroll: true }); } catch (e) { /* fine */ } }, 50);
    }

    function showEnd() {
      const isNewBest = ArcadeUtil.saveScore('slingshot', state.score);
      if (isNewBest) best = state.score;
      overlay = ArcadeUtil.showResult(stage, {
        game: "David's Slingshot", score: state.score, isNewBest, best,
        title: state.rounds ? `You felled the giant ${state.rounds} time${state.rounds === 1 ? '' : 's'}!` : 'The giant still stands.',
        text: state.cause === 'reached' ? 'Goliath reached you. Sling sooner!' : 'Out of stones. Aim for the forehead, below the helmet.',
        verse: '“Thou comest to me with a sword, and with a spear, and with a shield: but I come to thee in the name of the LORD of hosts.” (1 Samuel 17:45)',
        button: 'Play again', onRestart: reset
      });
    }

    // ---- drawing ----
    function scene(now) {
      const sky = ctx.createLinearGradient(0, 0, 0, C.G);
      sky.addColorStop(0, '#a7cbe0'); sky.addColorStop(1, '#eef3e8');
      ctx.fillStyle = sky; ctx.fillRect(0, 0, C.W, C.H);
      // the hills on either side of the valley of Elah (1 Samuel 17:3)
      ctx.fillStyle = '#b5c48f';
      ctx.beginPath(); ctx.moveTo(0, 300); ctx.quadraticCurveTo(80, 220, 170, 300); ctx.lineTo(0, 320); ctx.fill();
      ctx.fillStyle = '#a4b57e';
      ctx.beginPath(); ctx.moveTo(150, 320); ctx.quadraticCurveTo(290, 210, C.W, 280); ctx.lineTo(C.W, 330); ctx.fill();
      // tents of the two camps
      ctx.fillStyle = '#e8dcc0'; for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(14 + i * 30, 300); ctx.lineTo(26 + i * 30, 284); ctx.lineTo(38 + i * 30, 300); ctx.fill(); }
      ctx.fillStyle = '#c9b79a'; for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(270 + i * 28, 290); ctx.lineTo(281 + i * 28, 275); ctx.lineTo(292 + i * 28, 290); ctx.fill(); }
      // the ground and the brook
      ctx.fillStyle = '#cdb57f'; ctx.fillRect(0, C.G - 40, C.W, C.H - C.G + 40);
      ctx.fillStyle = '#7fb0c8'; ctx.beginPath(); ctx.ellipse(95, C.G + 14, 70, 8, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#ece6d6'; [70, 86, 101, 115, 128].forEach((x, i) => { ctx.beginPath(); ctx.ellipse(x, C.G + 13 + (i % 2) * 2, 3.5, 2.5, 0, 0, Math.PI * 2); ctx.fill(); });
      ctx.fillStyle = '#b89f6a'; ctx.fillRect(0, C.G, C.W, 2);
      // wind
      if (state.wind) {
        const dir = Math.sign(state.wind), strength = Math.abs(state.wind);
        ctx.fillStyle = 'rgba(255,255,255,0.8)'; ArcadeUtil.roundRect(ctx, C.W / 2 - 56, 10, 112, 26, 13); ctx.fill();
        ctx.fillStyle = '#334'; ctx.font = 'bold 12px sans-serif'; ctx.textAlign = 'center';
        ctx.fillText('Wind ' + (dir > 0 ? '→' : '←').repeat(strength > 60 ? 3 : strength > 30 ? 2 : 1), C.W / 2, 27); ctx.textAlign = 'start';
        ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.lineWidth = 1.5;
        for (let i = 0; i < 5; i++) {
          const x = ((now / 1000 * strength * 2 * dir + i * 90) % (C.W + 60) + C.W + 60) % (C.W + 60) - 30, y = 60 + i * 34;
          ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 22 * dir, y); ctx.stroke();
        }
      }
    }

    function goliath() {
      const s = state, g = C.G, gx = s.gx, b = L.body(s);
      ctx.save();
      if (s.fall > 0) { ctx.translate(gx - 14, g); ctx.rotate(-s.fall * Math.PI / 2); ctx.translate(-(gx - 14), -g); }   // he falls upon his face
      // spear (1 Samuel 17:7)
      ctx.strokeStyle = '#6b4a2a'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(gx + 30, g - 4); ctx.lineTo(gx + 30, g - 205); ctx.stroke();
      ctx.fillStyle = '#9aa3ad'; ctx.beginPath(); ctx.moveTo(gx + 25, g - 203); ctx.lineTo(gx + 30, g - 222); ctx.lineTo(gx + 35, g - 203); ctx.fill();
      // legs with greaves of brass
      ctx.fillStyle = '#7a5a3a'; ctx.fillRect(b.legs.x, b.legs.y, 13, b.legs.h); ctx.fillRect(b.legs.x + 19, b.legs.y, 13, b.legs.h);
      ctx.fillStyle = '#c6953f'; ctx.fillRect(b.legs.x, b.legs.y + 30, 13, 30); ctx.fillRect(b.legs.x + 19, b.legs.y + 30, 13, 30);
      // coat of mail
      ctx.fillStyle = '#8c949c'; ArcadeUtil.roundRect(ctx, b.mail.x, b.mail.y, b.mail.w, b.mail.h, 8); ctx.fill();
      ctx.strokeStyle = 'rgba(60,66,72,0.45)'; ctx.lineWidth = 1;
      for (let y = b.mail.y + 8; y < b.mail.y + b.mail.h; y += 8) for (let x = b.mail.x + 4; x < b.mail.x + b.mail.w - 2; x += 8) { ctx.beginPath(); ctx.arc(x + ((y / 8) % 2) * 4, y, 4, 0, Math.PI); ctx.stroke(); }
      // arms
      ctx.fillStyle = '#b07f55'; ctx.fillRect(gx + 20, g - 136, 9, 52); ctx.fillRect(gx - 30, g - 136, 9, 46);
      // head, beard, helmet of brass
      ctx.fillStyle = '#b07f55'; ctx.beginPath(); ctx.arc(gx - 2, g - 156, 14, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#3b2a1c'; ctx.beginPath(); ctx.moveTo(gx - 14, g - 152); ctx.quadraticCurveTo(gx - 6, g - 128, gx + 6, g - 148); ctx.fill();
      ctx.fillStyle = '#c6953f'; ctx.beginPath(); ctx.arc(gx, g - 162, 16, Math.PI * 1.02, Math.PI * 1.98); ctx.lineTo(gx + 16, g - 154); ctx.lineTo(gx + 6, g - 160); ctx.lineTo(gx - 1, g - 165); ctx.lineTo(gx - 16, g - 164); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#e0b75e'; ctx.fillRect(gx - 4, g - 182, 8, 6);
      // the forehead the stone must find
      ctx.fillStyle = '#c48f62'; ctx.beginPath(); ctx.arc(b.forehead.x, b.forehead.y, 6, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#222'; ctx.fillRect(gx - 11, g - 154, 3, 2.5);
      ctx.restore();
    }

    function bearer() {
      const s = state, b = L.body(s), sh = b.shield;
      const bx = sh.x + 16, g = C.G;
      if (s.fall >= 1) return;
      ctx.fillStyle = '#6b5a8a'; ArcadeUtil.roundRect(ctx, bx - 2, g - 58, 20, 40, 6); ctx.fill();        // the shield-bearer behind his shield
      ctx.fillStyle = '#b07f55'; ctx.beginPath(); ctx.arc(bx + 8, g - 66, 8, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#7a5a3a'; ctx.fillRect(bx + 1, g - 18, 6, 18); ctx.fillRect(bx + 10, g - 18, 6, 18);
      ctx.fillStyle = '#9c6b2e'; ArcadeUtil.roundRect(ctx, sh.x, sh.y, sh.w, sh.h, 5); ctx.fill();
      ctx.strokeStyle = '#d6a64d'; ctx.lineWidth = 2; ctx.stroke();
      ctx.fillStyle = '#d6a64d'; ctx.beginPath(); ctx.arc(sh.x + sh.w / 2, sh.y + sh.h / 2, 3, 0, Math.PI * 2); ctx.fill();
    }

    function david(now) {
      const x = 46, g = C.G;
      ctx.fillStyle = '#7a5a3a'; ctx.fillRect(x - 6, g - 22, 5, 22); ctx.fillRect(x + 2, g - 22, 5, 22);
      ctx.fillStyle = '#c96f3b'; ArcadeUtil.roundRect(ctx, x - 9, g - 52, 19, 34, 6); ctx.fill();             // tunic
      ctx.fillStyle = '#8a5a2a'; ctx.fillRect(x - 9, g - 34, 19, 3);
      ctx.fillStyle = '#d7a77a'; ctx.beginPath(); ctx.arc(x, g - 60, 8, 0, Math.PI * 2); ctx.fill();             // head
      ctx.fillStyle = '#8b4a24'; ctx.beginPath(); ctx.arc(x, g - 63, 8.4, Math.PI, 0); ctx.fill();
      ctx.fillStyle = '#b07a4a'; ArcadeUtil.roundRect(ctx, x - 14, g - 40, 8, 10, 3); ctx.fill();               // shepherd's bag
      // the sling arm
      const s = state;
      const aiming = s.phase === 'aim' && !s.over;
      const spin = aiming ? now / 90 : 0;
      ctx.strokeStyle = '#d7a77a'; ctx.lineWidth = 4; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(x + 6, g - 48); ctx.lineTo(C.sling.x, C.sling.y + 4); ctx.stroke();
      if (aiming) {
        ctx.strokeStyle = '#6b4a2a'; ctx.lineWidth = 1.5;
        const r = aim ? 6 : 11, sx = C.sling.x + Math.cos(spin) * r, sy = C.sling.y - 6 + Math.sin(spin) * r * 0.5;
        ctx.beginPath(); ctx.moveTo(C.sling.x, C.sling.y); ctx.lineTo(sx, sy); ctx.stroke();
        ctx.fillStyle = '#ece6d6'; ctx.beginPath(); ctx.arc(sx, sy, C.r, 0, Math.PI * 2); ctx.fill();
      }
    }

    function guide() {
      const s = state;
      if (s.phase !== 'aim' || s.over) return;
      const v = aimVelocity();
      if (aim && v.len < 12) return;
      const pts = L.preview(s, v.vx, v.vy, s.round <= 2 ? 0.55 : 0.32);
      ctx.fillStyle = 'rgba(40,40,60,0.55)';
      pts.forEach((p, i) => { if (i % 4 === 0) { ctx.beginPath(); ctx.arc(p.x, p.y, 2.2 - i / pts.length, 0, Math.PI * 2); ctx.fill(); } });
      if (aim) {                                                     // the pull-back band
        ctx.strokeStyle = 'rgba(120,80,40,0.6)'; ctx.lineWidth = 2; ctx.setLineDash([5, 4]);
        ctx.beginPath(); ctx.moveTo(aim.sx, aim.sy); ctx.lineTo(aim.x, aim.y); ctx.stroke(); ctx.setLineDash([]);
        ctx.fillStyle = 'rgba(120,80,40,0.35)'; ctx.beginPath(); ctx.arc(aim.sx, aim.sy, 6, 0, Math.PI * 2); ctx.fill();
        const power = Math.min(1, Math.hypot(v.vx, v.vy) / C.maxSpeed);
        ctx.fillStyle = 'rgba(255,255,255,0.8)'; ArcadeUtil.roundRect(ctx, 12, 12, 84, 12, 6); ctx.fill();
        ctx.fillStyle = power > 0.9 ? '#c0392b' : '#a9793f'; ArcadeUtil.roundRect(ctx, 14, 14, 80 * power, 8, 4); ctx.fill();
      }
    }

    function stone() {
      const st = state.stone;
      if (!st) return;
      st.trail.forEach((p, i) => { ctx.fillStyle = `rgba(90,80,60,${i / st.trail.length * 0.35})`; ctx.beginPath(); ctx.arc(p.x, p.y, 2, 0, Math.PI * 2); ctx.fill(); });
      ctx.fillStyle = '#ece6d6'; ctx.strokeStyle = '#8a8478'; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.arc(st.x, st.y, C.r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    }

    function draw(now, dt) {
      scene(now);
      goliath();
      bearer();
      david(now);
      guide();
      stone();
      for (let i = dust.length - 1; i >= 0; i--) {
        const p = dust[i]; p.life -= dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 200 * dt;
        if (p.life <= 0) { dust.splice(i, 1); continue; }
        ctx.fillStyle = p.c; ctx.globalAlpha = Math.min(1, p.life * 2); ctx.beginPath(); ctx.arc(p.x, p.y, 2.2, 0, Math.PI * 2); ctx.fill(); ctx.globalAlpha = 1;
      }
      if (state.round === 1 && state.stones === C.stones && state.phase === 'aim' && !aim) {
        ctx.fillStyle = 'rgba(20,30,45,0.72)'; ArcadeUtil.roundRect(ctx, 70, 60, 220, 50, 12); ctx.fill();
        ctx.fillStyle = '#fff'; ctx.font = 'bold 14px sans-serif'; ctx.textAlign = 'center';
        ctx.fillText('Pull back and let go to sling', 180, 82);
        ctx.font = '12px sans-serif'; ctx.fillText('Aim for the forehead', 180, 99); ctx.textAlign = 'start';
      }
    }

    function spray(x, y, c, n) { for (let i = 0; i < n; i++) dust.push({ x, y, vx: (Math.random() - 0.5) * 160, vy: -Math.random() * 140, life: 0.6, c }); }

    // ---- input and loop ----
    const unbindPointer = ArcadeUtil.bindPointer(canvas, {
      onDown: p => { if (state.phase === 'aim' && !state.over) aim = { sx: p.x, sy: p.y, x: p.x, y: p.y }; },
      onMove: p => {
        if (!aim) return;
        // Keep the pull within a sling's reach, wherever the finger goes (even off the field).
        const MAX = C.maxSpeed / 3.4, dx = p.x - aim.sx, dy = p.y - aim.sy, d = Math.hypot(dx, dy);
        const k = d > MAX ? MAX / d : 1;
        aim.x = aim.sx + dx * k; aim.y = aim.sy + dy * k;
      },
      onUp: () => { if (aim) { throwStone(); aim = null; } }
    });
    function onKey(e) {
      if (ArcadeUtil.typingInField(e)) return;
      if (e.key === 'ArrowUp') { keyAim.angle = Math.max(-1.45, keyAim.angle - 0.03); }
      else if (e.key === 'ArrowDown') { keyAim.angle = Math.min(0.2, keyAim.angle + 0.03); }
      else if (e.key === 'ArrowRight') { keyAim.power = Math.min(C.maxSpeed, keyAim.power + 10); }
      else if (e.key === 'ArrowLeft') { keyAim.power = Math.max(C.minSpeed, keyAim.power - 10); }
      else if (e.key === ' ' || e.key === 'Enter') {
        if (e.target && e.target.tagName === 'BUTTON') return;          // let a focused button take Enter/Space
        if (!e.repeat) { aim = null; throwStone(); }
      } else return;
      e.preventDefault();
    }
    window.addEventListener('keydown', onKey);

    reset();
    const unfit = ArcadeUtil.autoFit(canvas, container);
    const stopLoop = ArcadeUtil.loop((dt, now) => {
      const prev = state.stone ? { x: state.stone.x, y: state.stone.y } : null;
      const ev = L.step(state, dt);
      if (prev && (ev.includes('shield') || ev.includes('helmet') || ev.includes('mail'))) { spray(prev.x, prev.y, '#e0b75e', 10); ArcadeUtil.toast(stage, ev.includes('shield') ? 'Blocked by the shield!' : ev.includes('helmet') ? 'Clang! The helmet of brass.' : 'The coat of mail turned it aside.', 1000); }
      if (prev && ev.includes('miss')) spray(prev.x, Math.min(prev.y, C.G), '#b89f6a', 6);
      if (ev.includes('round')) { spray(state.gx - 7, C.G - 158, '#fff6d0', 18); setTimeout(() => { if (!state.over && state.phase === 'fallen' && !roundCard) showRoundWon(); }, 900); }
      updateHud();
      if (state.over && !overShown) { overShown = true; setTimeout(() => { if (state.over && !overlay) showEnd(); }, 500); }
      draw(now, dt);
    });

    return {
      unmount() { stopLoop(); unbindPointer(); unfit(); window.removeEventListener('keydown', onKey); },
      _state: () => state
    };
  }
});
