// slingshot.js
// "David's Slingshot": five smooth stones, one giant.
// “And he took his staff in his hand, and chose him five smooth stones out of the brook ... and
// his sling was in his hand: and he drew near to the Philistine.” (1 Samuel 17:40)
// “And David put his hand in his bag, and took thence a stone, and slang it, and smote the
// Philistine in his forehead ... and he fell upon his face to the earth.” (1 Samuel 17:49)
//
// Press on David (or his sling) and pull back, away from Goliath; let go to sling the stone.
// The further you pull, the harder it flies; the dotted arc shows the start of its path. (Or aim
// with the arrow keys and press Space.) Only the forehead counts: his helmet of brass, his coat of
// mail, and the shield his shield-bearer carries before him (1 Samuel 17:7, 41) all turn a stone
// aside. Goliath keeps walking toward David the whole time. Each round he starts closer and walks
// faster; from round 3 there's wind and the shield-bearer lifts his shield, and from round 4
// Goliath sways his head.
//
// SlingshotLogic holds the rules and is tested in Node (tests/unit/slingshot.test.js), with a bot
// that proves every round can be won.

const SlingshotLogic = (() => {
  const CFG = Object.freeze({
    W: 360, H: 420, G: 380,                // G: the ground line
    sling: { x: 58, y: 318 },              // where a stone leaves David's sling
    grab: { x: 50, y: 328, r: 62 },        // press here (David and his sling) to take aim
    maxPull: 110, pullPower: 5.45,         // pull length in pixels -> launch speed
    gravity: 520, maxSpeed: 600, minSpeed: 140,
    stones: 5, r: 4,
    startX: 300, loseX: 150                // Goliath starts here; if he reaches loseX, the round is lost
  });

  function newState(rng) {
    const s = { cfg: CFG, rng: rng || Math.random, round: 0, score: 0, over: false, rounds: 0, t: 0, shots: 0, hits: {} };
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
    s.gx = CFG.startX - Math.min(36, (n - 1) * 6) + (n > 1 ? Math.floor(s.rng() * 14) : 0);
    s.walk = Math.min(20, 3 + (n - 1) * 2.4);                       // pixels per second toward David
    s.wind = n <= 2 ? 0 : Math.round((s.rng() * 2 - 1) * Math.min(90, 20 + n * 10));
    s.bearer = { off: 58, h: n === 1 ? 54 : 66, bob: n >= 3 ? Math.min(46, 14 + n * 4) : 0, speed: 1 + n * 0.12, phase: s.rng() * 6 };
    s.sway = n >= 4 ? Math.min(7, (n - 3) * 2) : 0;                  // Goliath's head moves a little
    s.lastHit = null;
  }

  // Is (x, y) on David or his sling? Aiming starts only there.
  function canGrab(x, y) { return Math.hypot(x - CFG.grab.x, y - CFG.grab.y) <= CFG.grab.r; }

  // The launch velocity for a pull from the sling to (x, y): back and down sends it up and forward.
  function pullVelocity(x, y) {
    let dx = CFG.sling.x - x, dy = CFG.sling.y - y;
    const d = Math.hypot(dx, dy);
    if (d > CFG.maxPull) { dx *= CFG.maxPull / d; dy *= CFG.maxPull / d; }
    return { vx: dx * CFG.pullPower, vy: dy * CFG.pullPower, pull: Math.min(d, CFG.maxPull) };
  }

  // Geometry of Goliath and his shield-bearer at the current moment (all in game pixels).
  function body(s) {
    const g = CFG.G, gx = s.gx;
    const lift = s.bearer.bob ? (Math.sin(s.t * s.bearer.speed * 2 + s.bearer.phase) * 0.5 + 0.5) * s.bearer.bob : 0;
    const hx = s.sway ? Math.sin(s.t * 1.3) * s.sway : 0;
    return {
      forehead: { x: gx - 7 + hx, y: g - 158, r: 8 },
      helmet: { x: gx + 2 + hx, y: g - 166, r: 14 },
      mail: { x: gx - 24, y: g - 142, w: 48, h: 74 },
      legs: { x: gx - 16, y: g - 70, w: 32, h: 70 },
      shield: { x: gx - s.bearer.off - 6, y: g - s.bearer.h - lift, w: 12, h: s.bearer.h },
      lift, hx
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
    s.shots++;
    s.phase = 'flying';
    return true;
  }

  const inRect = (p, r, pad) => p.x + pad > r.x && p.x - pad < r.x + r.w && p.y + pad > r.y && p.y - pad < r.y + r.h;
  const inCircle = (p, c, pad) => Math.hypot(p.x - c.x, p.y - c.y) < c.r + pad;

  function endShot(s, what, ev) {
    s.lastHit = what;
    s.hitAt = s.stone ? { x: s.stone.x, y: s.stone.y } : null;
    s.stone = null;
    s.hits[what] = (s.hits[what] || 0) + 1;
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
    if (s.phase === 'fallen') { s.fall = Math.min(1, s.fall + dt * 1.2); return ev; }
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
    if (st.trail.length > 16) st.trail.shift();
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

  // How close Goliath is, 0 (just started) to 1 (upon David).
  function danger(s) { return Math.max(0, Math.min(1, (CFG.startX - s.gx) / (CFG.startX - CFG.loseX))); }

  return { CFG, newState, newRound, nextRound, launch, step, body, preview, canGrab, pullVelocity, danger };
})();

GameRegistry.register({
  id: 'slingshot',
  title: "David's Slingshot",
  sub: 'Five smooth stones, one giant',
  mount(container) {
    const L = SlingshotLogic, C = L.CFG;

    const hint = document.createElement('p');
    hint.className = 'hint';
    hint.style.margin = '0 0 10px';
    hint.innerHTML = '<strong>Press on David</strong> and pull back, away from Goliath; let go to sling. Hit the forehead before he reaches you. (Keys: ↑↓ aim, ←→ power, Space to sling.)';

    const hud = ArcadeUtil.makeHud();
    const canvas = ArcadeUtil.makeCanvas(C.W, C.H, { hidpi: true });
    const ctx = ArcadeUtil.context(canvas);
    const stage = ArcadeUtil.makeStage(canvas);
    container.appendChild(hint);
    container.appendChild(hud.el);
    container.appendChild(stage);

    let state, overlay, overShown, shown = '', aim = null, keyAim = null, panel = null, bits = [], flash = 0, shake = 0, slow = 0, release = 0, gather = 0, shieldTold = false, tipT = 0;
    let best = ArcadeUtil.bestScore('slingshot');

    function reset() {
      state = L.newState();
      if (overlay) { overlay.remove(); overlay = null; }
      overShown = false; shown = ''; aim = null; keyAim = null; bits = []; flash = 0; shake = 0; slow = 0; shieldTold = false;
      showIntro();
      updateHud();
    }

    function updateHud() {
      const key = [state.score, state.stones, state.round, state.over, state.phase].join('|');
      if (key === shown) return;
      shown = key;
      hud.setScore('Score: ' + state.score + '   ⭐ Best: ' + Math.max(best, state.score));
      hud.setStatus(state.over ? 'Game over' : 'Round ' + state.round + (state.wind ? '   \u{1F32C}️ wind' : ''));
    }

    // ---- cards over the field ----
    function clearPanel() { if (panel) { panel.remove(); panel = null; } }
    function card(html, button, onGo) {
      clearPanel();
      panel = document.createElement('div');
      panel.className = 'jm-panel ds-panel';
      panel.innerHTML = `<div class="jm-card">${html}</div>`;
      const go = ArcadeUtil.makeOverlayButton(button, () => { clearPanel(); onGo(); });
      go.dataset.go = '1';
      panel.firstElementChild.appendChild(go);
      stage.appendChild(panel);
      setTimeout(() => { try { go.focus({ preventScroll: true }); } catch (e) { /* fine */ } }, 50);
    }
    function startRound() { gather = 1; state.paused = false; updateHud(); }
    function showIntro() {
      state.paused = true;
      card(`<p class="jm-kicker">The valley of Elah</p><h3>Five smooth stones</h3>
        <p><strong>Press on David</strong>, pull back away from Goliath, and let go. Pull further to sling harder.</p>
        <p>Only his <strong>forehead</strong> counts: the helmet, the coat of mail and the shield all turn a stone aside.</p>
        <p class="ds-note">Who carries the shield? Goliath’s <strong>shield-bearer</strong>: “one bearing a shield went before him” (1 Samuel 17:7). Sling over him.</p>`,
        'Choose five stones', startRound);
    }
    function showRoundWon() {
      state.paused = true;
      const n = state.round + 1;
      const next = n === 2 ? 'Next time he starts closer and walks faster.' : n === 3 ? 'Next: wind, and the shield-bearer lifts his shield.' : n === 4 ? 'Next: Goliath sways his head. Time your throw.' : 'He comes on faster each round.';
      card(`<p class="jm-kicker">Round ${state.round} won</p><h3>“The battle is the LORD’S”</h3>
        <p>${state.stones} stone${state.stones === 1 ? '' : 's'} to spare • score ${state.score}</p><p class="hint">${next}</p>`,
        'Next round', () => { L.nextRound(state); startRound(); });
      panel.querySelector('[data-go]').dataset.next = '1';
    }

    function showEnd() {
      const isNewBest = ArcadeUtil.saveScore('slingshot', state.score);
      if (isNewBest) best = state.score;
      overlay = ArcadeUtil.showResult(stage, {
        game: "David's Slingshot", score: state.score, isNewBest, best,
        title: state.rounds ? `You felled the giant ${state.rounds} time${state.rounds === 1 ? '' : 's'}!` : 'The giant still stands.',
        text: state.cause === 'reached' ? 'Goliath reached you. Sling sooner, and aim just under the helmet.' : 'Out of stones. Aim for the forehead, just under the helmet of brass.',
        verse: '“Thou comest to me with a sword, and with a spear, and with a shield: but I come to thee in the name of the LORD of hosts.” (1 Samuel 17:45)',
        button: 'Play again', onRestart: reset
      });
    }

    // ---- aiming ----
    function currentVelocity() {
      if (aim) return L.pullVelocity(aim.x, aim.y);
      if (keyAim) return { vx: Math.cos(keyAim.angle) * keyAim.power, vy: Math.sin(keyAim.angle) * keyAim.power, pull: keyAim.power / C.pullPower };
      return null;
    }
    function sling(v) {
      if (!v || v.pull < 14) return false;
      if (L.launch(state, v.vx, v.vy)) { release = 1; whoosh(); return true; }
      return false;
    }

    // ---- a little sound ----
    let audio = null;
    function sound(freq, dur, type, vol, slide) {
      try {
        audio = audio || new (window.AudioContext || window.webkitAudioContext)();
        const o = audio.createOscillator(), g = audio.createGain();
        o.type = type; o.frequency.setValueAtTime(freq, audio.currentTime);
        if (slide) o.frequency.exponentialRampToValueAtTime(freq * slide, audio.currentTime + dur);
        g.gain.setValueAtTime(vol, audio.currentTime); g.gain.exponentialRampToValueAtTime(0.0001, audio.currentTime + dur);
        o.connect(g); g.connect(audio.destination); o.start(); o.stop(audio.currentTime + dur);
      } catch (e) { /* no sound */ }
    }
    const whoosh = () => sound(300, 0.18, 'triangle', 0.08, 2.4);
    const clang = () => { sound(900, 0.25, 'square', 0.04, 0.6); sound(1340, 0.2, 'triangle', 0.04, 0.7); };
    const thud = () => { sound(90, 0.5, 'sine', 0.35, 0.4); setTimeout(() => sound(60, 0.6, 'sine', 0.3, 0.5), 260); };

    // ---- drawing ----
    function scene(now) {
      const sky = ctx.createLinearGradient(0, 0, 0, C.G);
      sky.addColorStop(0, '#8fbfdc'); sky.addColorStop(0.7, '#e7efe2'); sky.addColorStop(1, '#f3ead2');
      ctx.fillStyle = sky; ctx.fillRect(0, 0, C.W, C.H);
      ctx.fillStyle = 'rgba(255,255,255,0.75)';                      // a couple of slow clouds
      [[60, 52, 1], [250, 34, 0.7]].forEach(([x, y, k]) => { const cx = (x + now / 400 * k) % (C.W + 120) - 60; ctx.beginPath(); ctx.ellipse(cx, y, 34, 10, 0, 0, Math.PI * 2); ctx.ellipse(cx + 22, y - 6, 22, 10, 0, 0, Math.PI * 2); ctx.fill(); });
      // the two hills with the valley between (1 Samuel 17:3)
      ctx.fillStyle = '#b9c58f';
      ctx.beginPath(); ctx.moveTo(0, 268); ctx.quadraticCurveTo(70, 200, 160, 290); ctx.lineTo(160, 330); ctx.lineTo(0, 330); ctx.fill();
      ctx.fillStyle = '#a9b67f';
      ctx.beginPath(); ctx.moveTo(150, 320); ctx.quadraticCurveTo(290, 196, C.W, 250); ctx.lineTo(C.W, 330); ctx.fill();
      // Israel's camp (left) and the Philistines' (right), with tiny watchers
      ctx.fillStyle = '#efe4c8'; for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(12 + i * 30, 262 - i * 6); ctx.lineTo(24 + i * 30, 246 - i * 6); ctx.lineTo(36 + i * 30, 262 - i * 6); ctx.fill(); }
      ctx.fillStyle = '#c8b28c'; for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(262 + i * 30, 246 - i * 4); ctx.lineTo(273 + i * 30, 231 - i * 4); ctx.lineTo(284 + i * 30, 246 - i * 4); ctx.fill(); }
      ctx.fillStyle = 'rgba(60,70,90,0.55)';
      for (let i = 0; i < 9; i++) { const x = 18 + i * 13, y = 272 - Math.sin(i) * 6; ctx.fillRect(x, y - 6, 3, 6); ctx.beginPath(); ctx.arc(x + 1.5, y - 8, 2, 0, Math.PI * 2); ctx.fill(); }
      ctx.fillStyle = 'rgba(90,60,50,0.55)';
      for (let i = 0; i < 9; i++) { const x = 232 + i * 13, y = 254 + Math.sin(i) * 5; ctx.fillRect(x, y - 6, 3, 6); ctx.beginPath(); ctx.arc(x + 1.5, y - 8, 2, 0, Math.PI * 2); ctx.fill(); }
      // the valley floor
      const gr = ctx.createLinearGradient(0, C.G - 50, 0, C.H);
      gr.addColorStop(0, '#d8c08a'); gr.addColorStop(1, '#c4a872');
      ctx.fillStyle = gr; ctx.fillRect(0, C.G - 50, C.W, C.H - C.G + 50);
      ctx.fillStyle = 'rgba(120,90,40,0.18)';
      for (let i = 0; i < 26; i++) ctx.fillRect((i * 47) % C.W, C.G - 40 + (i * 13) % 70, 4, 2);
      // the brook, with its smooth stones
      ctx.fillStyle = '#6fa9c6'; ctx.beginPath(); ctx.ellipse(104, C.G + 18, 78, 9, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.45)'; for (let i = 0; i < 4; i++) ctx.fillRect(56 + i * 28 + Math.sin(now / 300 + i) * 4, C.G + 15 + (i % 2) * 4, 12, 1.5);
      ctx.fillStyle = '#ece6d6';
      // (David takes them up into his bag as the round begins)
      [70, 88, 108, 126, 146].forEach((x, i) => { if (!state.paused && (gather <= 0 || i < Math.floor((1 - gather) * 5))) return; ctx.beginPath(); ctx.ellipse(x, C.G + 18 + (i % 2) * 2, 4, 2.6, 0, 0, Math.PI * 2); ctx.fill(); });
      // wind
      if (state.wind) {
        const dir = Math.sign(state.wind), strength = Math.abs(state.wind);
        ctx.strokeStyle = 'rgba(255,255,255,0.6)'; ctx.lineWidth = 1.5;
        for (let i = 0; i < 6; i++) {
          const x = ((now / 1000 * strength * 2 * dir + i * 80) % (C.W + 60) + C.W + 60) % (C.W + 60) - 30, y = 70 + i * 30;
          ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + 12 * dir, y - 3, x + 26 * dir, y); ctx.stroke();
        }
      }
    }

    function goliath(now) {
      const s = state, g = C.G, gx = s.gx, b = L.body(s);
      const walking = s.walk && (s.phase === 'aim' || s.phase === 'flying') && !s.paused;
      const step = walking ? Math.sin(now / 260) : 0;
      ctx.save();
      // he falls upon his face: forward, toward David
      if (s.fall > 0) { const k = 1 - Math.pow(1 - s.fall, 2); ctx.translate(gx - 14, g); ctx.rotate(-k * Math.PI / 2 * 0.98); ctx.translate(-(gx - 14), -g); }
      ctx.translate(0, Math.abs(step) * -2);
      // the spear, "like a weaver's beam" (17:7)
      ctx.strokeStyle = '#5e4128'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(gx + 30, g - 2); ctx.lineTo(gx + 30, g - 212); ctx.stroke();
      ctx.fillStyle = '#8f98a2'; ctx.beginPath(); ctx.moveTo(gx + 24, g - 210); ctx.lineTo(gx + 30, g - 236); ctx.lineTo(gx + 36, g - 210); ctx.fill();
      // legs and greaves of brass, stepping
      [[-1, step], [1, -step]].forEach(([side, k]) => {
        const lx = gx - 8 + side * 9 + k * 4;
        ctx.fillStyle = '#7a5a3a'; ctx.fillRect(lx - 6, b.legs.y, 13, b.legs.h);
        const gg = ctx.createLinearGradient(lx - 6, 0, lx + 7, 0); gg.addColorStop(0, '#b07f2e'); gg.addColorStop(0.5, '#e2b55a'); gg.addColorStop(1, '#a8772a');
        ctx.fillStyle = gg; ctx.fillRect(lx - 6, b.legs.y + 28, 13, 34);
        ctx.fillStyle = '#4a3523'; ctx.fillRect(lx - 7, g - 6, 16, 6);
      });
      // the coat of mail: scales with a sheen
      const mg = ctx.createLinearGradient(b.mail.x, 0, b.mail.x + b.mail.w, 0);
      mg.addColorStop(0, '#7c848c'); mg.addColorStop(0.45, '#b4bcc4'); mg.addColorStop(1, '#6d757d');
      ctx.fillStyle = mg; ArcadeUtil.roundRect(ctx, b.mail.x, b.mail.y, b.mail.w, b.mail.h, 10); ctx.fill();
      ctx.strokeStyle = 'rgba(50,55,62,0.4)'; ctx.lineWidth = 1;
      for (let y = b.mail.y + 7; y < b.mail.y + b.mail.h - 2; y += 7) for (let x = b.mail.x + 4; x < b.mail.x + b.mail.w - 2; x += 7) { ctx.beginPath(); ctx.arc(x + ((y / 7) % 2) * 3.5, y, 3.5, 0, Math.PI); ctx.stroke(); }
      ctx.fillStyle = '#8a5a2a'; ctx.fillRect(b.mail.x, b.mail.y + 46, b.mail.w, 5);                     // belt
      // arms: one on the spear
      ctx.fillStyle = '#a8764d'; ArcadeUtil.roundRect(ctx, gx + 20, g - 138, 10, 54, 5); ctx.fill();
      ArcadeUtil.roundRect(ctx, gx - 32, g - 136, 10, 48, 5); ctx.fill();
      // head, beard and helmet of brass
      const hx = b.hx;
      ctx.fillStyle = '#a8764d'; ctx.beginPath(); ctx.arc(gx - 2 + hx, g - 156, 14, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#3b2a1c'; ctx.beginPath(); ctx.moveTo(gx - 15 + hx, g - 151); ctx.quadraticCurveTo(gx - 6 + hx, g - 124, gx + 8 + hx, g - 147); ctx.fill();
      const hg = ctx.createLinearGradient(gx - 16 + hx, g - 180, gx + 16 + hx, g - 160);
      hg.addColorStop(0, '#e5b85e'); hg.addColorStop(1, '#a9782a');
      ctx.fillStyle = hg; ctx.beginPath(); ctx.arc(gx + 2 + hx, g - 164, 16, Math.PI * 1.02, Math.PI * 1.98); ctx.lineTo(gx + 18 + hx, g - 155); ctx.lineTo(gx + 6 + hx, g - 160); ctx.lineTo(gx - 2 + hx, g - 166); ctx.lineTo(gx - 14 + hx, g - 166); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#c0392b'; ArcadeUtil.roundRect(ctx, gx - 2 + hx, g - 188, 8, 9, 3); ctx.fill();   // plume
      // the forehead: the one spot that counts (a faint glow early on, to teach it)
      if (state.round <= 2 && s.phase === 'aim') { ctx.fillStyle = `rgba(255,240,180,${0.35 + Math.sin(now / 250) * 0.2})`; ctx.beginPath(); ctx.arc(b.forehead.x, b.forehead.y, 9, 0, Math.PI * 2); ctx.fill(); }
      ctx.fillStyle = '#b8835a'; ctx.beginPath(); ctx.arc(b.forehead.x, b.forehead.y, 6, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#1d1a17'; ctx.fillRect(gx - 12 + hx, g - 153, 3, 2.5);
      if (s.phase === 'fallen' && s.fall < 1) { ctx.fillStyle = '#ece6d6'; ctx.beginPath(); ctx.arc(b.forehead.x, b.forehead.y, 3.2, 0, Math.PI * 2); ctx.fill(); }
      ctx.restore();
    }

    function bearer(now) {
      const s = state, b = L.body(s), sh = b.shield, g = C.G;
      if (s.fall >= 1) return;
      const bx = sh.x + 16, step = s.walk && s.phase !== 'fallen' && !s.paused ? Math.sin(now / 240) * 2 : 0;
      ctx.fillStyle = '#6b5a8a'; ArcadeUtil.roundRect(ctx, bx - 2, g - 58, 20, 40, 6); ctx.fill();
      ctx.fillStyle = '#a8764d'; ctx.beginPath(); ctx.arc(bx + 8, g - 66, 8, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#c9a24a'; ctx.beginPath(); ctx.arc(bx + 8, g - 69, 8.3, Math.PI, 0); ctx.fill();
      ctx.fillStyle = '#5a412a'; ctx.fillRect(bx + 1 + step, g - 18, 6, 18); ctx.fillRect(bx + 10 - step, g - 18, 6, 18);
      const sg = ctx.createLinearGradient(sh.x, 0, sh.x + sh.w, 0); sg.addColorStop(0, '#7a4f1e'); sg.addColorStop(0.5, '#b07a35'); sg.addColorStop(1, '#6d4519');
      ctx.fillStyle = sg; ArcadeUtil.roundRect(ctx, sh.x, sh.y, sh.w, sh.h, 5); ctx.fill();
      ctx.strokeStyle = '#e0b35a'; ctx.lineWidth = 2; ctx.stroke();
      ctx.fillStyle = '#e0b35a'; ctx.beginPath(); ctx.arc(sh.x + sh.w / 2, sh.y + sh.h / 2, 3.2, 0, Math.PI * 2); ctx.fill();
    }

    function david(now) {
      const s = state, x = 46, g = C.G;
      const v = currentVelocity();
      const aiming = !!(aim || keyAim) && s.phase === 'aim';
      ctx.fillStyle = 'rgba(0,0,0,0.15)'; ctx.beginPath(); ctx.ellipse(x, g, 16, 4, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#6b4a2a'; ctx.fillRect(x - 6, g - 22, 5, 22); ctx.fillRect(x + 2, g - 22, 5, 22);
      ctx.fillStyle = '#c96f3b'; ArcadeUtil.roundRect(ctx, x - 9, g - 52, 19, 34, 7); ctx.fill();
      ctx.fillStyle = '#8a5a2a'; ctx.fillRect(x - 9, g - 34, 19, 3);
      ctx.fillStyle = '#d7a77a'; ctx.beginPath(); ctx.arc(x, g - 60, 8, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#7a3b18'; ctx.beginPath(); ctx.arc(x, g - 63, 8.4, Math.PI * 0.95, Math.PI * 2.05); ctx.fill();      // ruddy hair (17:42)
      ctx.fillStyle = '#b07a4a'; ArcadeUtil.roundRect(ctx, x - 16, g - 42, 9, 12, 3); ctx.fill();                          // the shepherd's bag
      for (let i = 0; i < s.stones; i++) { ctx.fillStyle = '#ece6d6'; ctx.beginPath(); ctx.arc(x - 13 + (i % 3) * 3, g - 44 - Math.floor(i / 3) * 3, 1.6, 0, Math.PI * 2); ctx.fill(); }
      ctx.strokeStyle = '#7a5a3a'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(x - 22, g); ctx.lineTo(x - 18, g - 60); ctx.stroke();   // his staff, laid by
      // the sling arm and the sling
      ctx.strokeStyle = '#d7a77a'; ctx.lineWidth = 4; ctx.lineCap = 'round';
      if (aiming && v) {
        const k = v.pull / C.maxPull, ang = Math.atan2(v.vy, v.vx);
        const hx = C.sling.x - Math.cos(ang) * v.pull * 0.35, hy = C.sling.y - Math.sin(ang) * v.pull * 0.35;
        ctx.beginPath(); ctx.moveTo(x + 6, g - 48); ctx.lineTo(hx, hy); ctx.stroke();
        const spin = now / (60 - k * 30);                       // whirling faster the harder you pull
        const sx = hx + Math.cos(spin) * (10 + k * 8), sy = hy + Math.sin(spin) * (6 + k * 4);
        ctx.strokeStyle = '#5e4128'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(hx, hy); ctx.lineTo(sx, sy); ctx.stroke();
        ctx.fillStyle = '#ece6d6'; ctx.beginPath(); ctx.arc(sx, sy, C.r, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = `rgba(120,80,40,${0.2 + k * 0.4})`; ctx.lineWidth = 1; ctx.beginPath(); ctx.ellipse(hx, hy, 10 + k * 8, 6 + k * 4, 0, 0, Math.PI * 2); ctx.stroke();
      } else if (release > 0) {                                   // the follow-through
        ctx.beginPath(); ctx.moveTo(x + 6, g - 48); ctx.lineTo(x + 26, g - 70 + (1 - release) * 30); ctx.stroke();
      } else {
        ctx.beginPath(); ctx.moveTo(x + 6, g - 48); ctx.lineTo(C.sling.x, C.sling.y + 4); ctx.stroke();
        ctx.strokeStyle = '#5e4128'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(C.sling.x, C.sling.y + 4); ctx.lineTo(C.sling.x + 2, C.sling.y + 22); ctx.stroke();
        if (s.phase === 'aim' && s.stones > 0) { ctx.fillStyle = '#ece6d6'; ctx.beginPath(); ctx.arc(C.sling.x + 2, C.sling.y + 22, C.r, 0, Math.PI * 2); ctx.fill(); }
      }
      // "press here": a soft ring around David while waiting to aim
      if (s.phase === 'aim' && !aiming && !s.paused && !overlay) {
        const a = 0.25 + Math.sin(now / 300) * 0.15;
        ctx.strokeStyle = `rgba(169,121,63,${a})`; ctx.lineWidth = 2; ctx.setLineDash([5, 5]); ctx.lineDashOffset = -now / 60;
        ctx.beginPath(); ctx.arc(C.grab.x, C.grab.y, C.grab.r - 18, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]);
      }
    }

    function guide() {
      const s = state, v = currentVelocity();
      if (!v || s.phase !== 'aim' || v.pull < 14) return;
      const pts = L.preview(s, v.vx, v.vy, s.round <= 2 ? 0.5 : s.round <= 4 ? 0.32 : 0.22);
      ctx.fillStyle = 'rgba(40,40,60,0.6)';
      pts.forEach((p, i) => { if (i % 4 === 0) { ctx.beginPath(); ctx.arc(p.x, p.y, 2.4 - i / pts.length * 1.5, 0, Math.PI * 2); ctx.fill(); } });
      if (aim) {                                                   // the pull-back band from the sling to your finger
        const px = C.sling.x - v.vx / C.pullPower, py = C.sling.y - v.vy / C.pullPower;
        ctx.strokeStyle = 'rgba(94,65,40,0.75)'; ctx.lineWidth = 2.5;
        ctx.beginPath(); ctx.moveTo(C.sling.x, C.sling.y); ctx.lineTo(px, py); ctx.stroke();
        ctx.fillStyle = '#ece6d6'; ctx.strokeStyle = '#8a8478'; ctx.lineWidth = 1;
        ctx.beginPath(); ctx.arc(px, py, 5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      }
      const power = v.pull / C.maxPull;                            // a power bar
      ctx.fillStyle = 'rgba(255,255,255,0.85)'; ArcadeUtil.roundRect(ctx, 12, 40, 92, 12, 6); ctx.fill();
      ctx.fillStyle = power > 0.92 ? '#c0392b' : '#a9793f'; ArcadeUtil.roundRect(ctx, 14, 42, 88 * power, 8, 4); ctx.fill();
    }

    function stone() {
      const st = state.stone;
      if (!st) return;
      st.trail.forEach((p, i) => { ctx.fillStyle = `rgba(250,245,230,${i / st.trail.length * 0.5})`; ctx.beginPath(); ctx.arc(p.x, p.y, 1.5 + i / st.trail.length * 2, 0, Math.PI * 2); ctx.fill(); });
      ctx.fillStyle = '#ece6d6'; ctx.strokeStyle = '#8a8478'; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.arc(st.x, st.y, C.r + 0.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    }

    function overlayUI(now) {
      // the stones left, top-left
      ctx.fillStyle = 'rgba(255,255,255,0.85)'; ArcadeUtil.roundRect(ctx, 10, 10, 108, 24, 12); ctx.fill();
      for (let i = 0; i < C.stones; i++) {
        ctx.fillStyle = i < state.stones ? '#d9d2c2' : 'rgba(0,0,0,0.12)';
        ctx.strokeStyle = i < state.stones ? '#8a8478' : 'transparent'; ctx.lineWidth = 1;
        ctx.beginPath(); ctx.ellipse(26 + i * 20, 22, 7, 5.5, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      }
      // how close Goliath is, top-right
      const d = L.danger(state);
      ctx.fillStyle = 'rgba(255,255,255,0.85)'; ArcadeUtil.roundRect(ctx, C.W - 128, 10, 118, 24, 12); ctx.fill();
      ctx.fillStyle = '#5a4a3a'; ctx.font = 'bold 10px sans-serif'; ctx.fillText('GOLIATH', C.W - 120, 25);
      ctx.fillStyle = 'rgba(0,0,0,0.12)'; ArcadeUtil.roundRect(ctx, C.W - 70, 17, 54, 9, 4.5); ctx.fill();
      ctx.fillStyle = d > 0.75 ? '#c0392b' : d > 0.45 ? '#e0a030' : '#7a8a5a'; ArcadeUtil.roundRect(ctx, C.W - 70, 17, Math.max(9, 54 * d), 9, 4.5); ctx.fill();
      if (state.wind) {
        const dir = Math.sign(state.wind), n = Math.abs(state.wind) > 60 ? 3 : Math.abs(state.wind) > 30 ? 2 : 1;
        ctx.fillStyle = 'rgba(255,255,255,0.85)'; ArcadeUtil.roundRect(ctx, C.W / 2 - 40, 10, 80, 24, 12); ctx.fill();
        ctx.fillStyle = '#334'; ctx.font = 'bold 11px sans-serif'; ctx.textAlign = 'center';
        ctx.fillText('wind ' + (dir > 0 ? '→' : '←').repeat(n), C.W / 2, 26); ctx.textAlign = 'start';
      }
      if (tipT > 0) {
        ctx.globalAlpha = Math.min(1, tipT * 2);
        ctx.fillStyle = 'rgba(20,30,45,0.8)'; ArcadeUtil.roundRect(ctx, 70, 120, 220, 30, 15); ctx.fill();
        ctx.fillStyle = '#fff'; ctx.font = 'bold 12.5px sans-serif'; ctx.textAlign = 'center'; ctx.fillText('Press on David to take aim', C.W / 2, 139); ctx.textAlign = 'start';
        ctx.globalAlpha = 1;
      }
    }

    function draw(now, dt) {
      ctx.save();
      if (shake > 0) ctx.translate((Math.random() - 0.5) * 10 * shake, (Math.random() - 0.5) * 6 * shake);
      scene(now);
      goliath(now);
      bearer(now);
      david(now);
      guide();
      stone();
      for (let i = bits.length - 1; i >= 0; i--) {
        const p = bits[i]; p.life -= dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += (p.g || 260) * dt;
        if (p.life <= 0) { bits.splice(i, 1); continue; }
        ctx.fillStyle = p.c; ctx.globalAlpha = Math.min(1, p.life * 2);
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r || 2.2, 0, Math.PI * 2); ctx.fill(); ctx.globalAlpha = 1;
      }
      if (flash > 0) {                                             // the moment of the hit
        const b = L.body(state);
        ctx.fillStyle = `rgba(255,250,220,${flash})`; ctx.beginPath(); ctx.arc(b.forehead.x, b.forehead.y, 10 + (1 - flash) * 40, 0, Math.PI * 2); ctx.fill();
      }
      ctx.restore();
      overlayUI(now);
    }

    function spray(x, y, c, n, opts = {}) { for (let i = 0; i < n; i++) bits.push({ x, y, vx: (Math.random() - 0.5) * (opts.spread || 180), vy: -Math.random() * (opts.up || 150), life: opts.life || 0.6, c, r: opts.r, g: opts.g }); }

    // ---- input ----
    const unbindPointer = ArcadeUtil.bindPointer(canvas, {
      onDown: p => {
        if (state.phase !== 'aim' || state.over || state.paused) return;
        if (!L.canGrab(p.x, p.y)) { tipT = 1.6; return; }
        keyAim = null;
        aim = { x: p.x, y: p.y };
      },
      onMove: p => { if (aim && p) { aim.x = p.x; aim.y = p.y; } },
      onUp: () => { if (aim) { const v = L.pullVelocity(aim.x, aim.y); aim = null; sling(v); } }
    });
    function onKey(e) {
      if (ArcadeUtil.typingInField(e)) return;
      if (e.target && e.target.tagName === 'BUTTON' && (e.key === ' ' || e.key === 'Enter')) return;
      if (state.paused) { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); const b = panel && panel.querySelector('[data-go]'); if (b) b.click(); } return; }
      const k = e.key;
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(k)) {
        e.preventDefault();
        keyAim = keyAim || { angle: -0.62, power: 430 };
        if (k === 'ArrowUp') keyAim.angle = Math.max(-1.45, keyAim.angle - 0.03);
        if (k === 'ArrowDown') keyAim.angle = Math.min(0.2, keyAim.angle + 0.03);
        if (k === 'ArrowRight') keyAim.power = Math.min(C.maxSpeed, keyAim.power + 10);
        if (k === 'ArrowLeft') keyAim.power = Math.max(C.minSpeed, keyAim.power - 10);
      } else if ((k === ' ' || k === 'Enter') && !e.repeat) {
        e.preventDefault();
        if (state.phase === 'aim') { keyAim = keyAim || { angle: -0.62, power: 430 }; const v = currentVelocity(); sling(v); }
      }
    }
    window.addEventListener('keydown', onKey);

    reset();
    const unfit = ArcadeUtil.autoFit(canvas, container);
    const stopLoop = ArcadeUtil.loop((dt, now) => {
      release = Math.max(0, release - dt * 4);
      tipT = Math.max(0, tipT - dt);
      flash = Math.max(0, flash - dt * 1.5);
      shake = Math.max(0, shake - dt * 1.8);
      if (gather > 0) gather = Math.max(0, gather - dt * 1.4);
      let gdt = dt;
      if (slow > 0) { slow -= dt; gdt = dt * 0.18; }                // a moment of slow motion on the hit
      const prev = state.stone ? { x: state.stone.x, y: state.stone.y } : null;
      const ev = state.paused || gather > 0 ? [] : L.step(state, gdt);
      if (prev && (ev.includes('shield') || ev.includes('helmet') || ev.includes('mail'))) {
        clang();
        spray(prev.x, prev.y, '#e0b75e', 10);
        const what = ev.includes('shield') ? 'shield' : ev.includes('helmet') ? 'helmet' : 'mail';
        if (what === 'shield' && !shieldTold) { shieldTold = true; ArcadeUtil.toast(stage, 'Blocked! His shield-bearer “went before him” (1 Samuel 17:41). Sling higher.', 2400); }
        else ArcadeUtil.toast(stage, { shield: 'The shield blocked it!', helmet: 'Clang! The helmet of brass. A little lower.', mail: 'The coat of mail turned it. Aim higher!' }[what], 1200);
      }
      if (prev && ev.includes('miss')) spray(prev.x, Math.min(prev.y, C.G), '#b89f6a', 6, { up: 80 });
      if (ev.includes('forehead')) {
        const b = L.body(state);
        flash = 1; slow = 0.55; thud();
        setTimeout(() => { shake = 1; spray(state.gx - 60, C.G - 4, 'rgba(200,170,120,0.8)', 26, { spread: 260, up: 90, life: 1.1, r: 5, g: 60 }); }, 700);
        spray(b.forehead.x, b.forehead.y, '#fff6d0', 16);
        if (navigator.vibrate) { try { navigator.vibrate([40, 60, 120]); } catch (e) { /* not supported */ } }
        setTimeout(() => { if (!state.over && state.phase === 'fallen' && !panel) showRoundWon(); }, 1900);
      }
      updateHud();
      if (state.over && !overShown) { overShown = true; setTimeout(() => { if (state.over && !overlay) showEnd(); }, 500); }
      draw(now, dt);
    });

    return {
      unmount() { stopLoop(); unbindPointer(); unfit(); window.removeEventListener('keydown', onKey); try { if (audio) audio.close(); } catch (e) { /* fine */ } },
      _state: () => state
    };
  }
});
