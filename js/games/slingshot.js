// slingshot.js
// "David's Slingshot" and "The Giants of Gath": two ladders of foes, in Bible order.
// David's Slingshot is the young shepherd: the lion, the bear and Goliath (1 Samuel 17). The Giants
// of Gath come years later, after Saul's Camp, when David is king (2 Samuel 21:15-22); they are a
// game of their own with their own ladder, so the David journey can put them in the right place,
// and the end of David's Slingshot points the way to them.
// “Thy servant kept his father’s sheep, and there came a lion, and a bear, and took a lamb out of
// the flock” (1 Samuel 17:34). Then Goliath (1 Samuel 17), and later the four giants “born to the
// giant in Gath” who “fell by the hand of David, and by the hand of his servants” (2 Samuel 21:22).
//
// Press on the slinger (or his sling) and pull back, away from the foe; let go to sling the stone.
// The further you pull, the harder it flies; the dotted arc shows the start of its path. (Or aim
// with the arrow keys and press Space.) Only the head counts: a giant's helmet of brass, coat of
// mail and his shield-bearer's shield (1 Samuel 17:7, 41) all turn a stone aside.
//
// The foes, each a stage that opens when the one before is beaten (progress is remembered):
//   The Lion    springs forward in bursts.                       1 Samuel 17:34-35
//   The Bear    rears up and drops down; two hits to stop it.    1 Samuel 17:34-36
//   Goliath     four rounds: he walks faster each round, the shield-bearer lifts his shield higher,
//               then wind, then a swaying head.                  1 Samuel 17
//   Ishbi-benob David “waxed faint” (weaker throws): hold the giant back until Abishai comes to
//               help, as he did (2 Samuel 21:15-17).
//   Then David's mighty men: Sibbechai against Saph (21:18), Elhanan against Lahmi, Goliath's brother
//   (21:19; 1 Chronicles 20:5), who charges in surges, and Jonathan, David's nephew, against the
//   tall six-fingered giant (21:20-21) in strong wind.
//
// SlingshotLogic holds the rules and is tested in Node (tests/unit/slingshot.test.js), with a bot
// that proves every round of every stage can be won.

const SlingshotLogic = (() => {
  const CFG = Object.freeze({
    W: 360, H: 420, G: 380,                // G: the ground line
    sling: { x: 58, y: 318 },              // where a stone leaves the sling
    grab: { x: 50, y: 328, r: 62 },        // press here (the slinger and his sling) to take aim
    maxPull: 110, pullPower: 5.45,         // pull length in pixels -> launch speed
    gravity: 520, maxSpeed: 600, minSpeed: 140,
    stones: 5, r: 4,
    startX: 300, loseX: 150                // the foe starts near here; if he reaches loseX, the round is lost
  });

  const STAGES = [
    { id: 'lion', foe: 'lion', name: 'The Lion', hero: 'David', rounds: 2, ref: '1 Samuel 17:34-35',
      quote: '“There came a lion, and a bear, and took a lamb out of the flock: and I went out after him, and smote him” (1 Samuel 17:34-35)',
      goal: 'The lion springs forward in bursts. Sling at its head before it reaches the flock.' },
    { id: 'bear', foe: 'bear', name: 'The Bear', hero: 'David', rounds: 2, ref: '1 Samuel 17:36',
      quote: '“Thy servant slew both the lion and the bear” (1 Samuel 17:36)',
      goal: 'The bear rears up and drops down again. It takes two hits to the head.' },
    { id: 'goliath', foe: 'giant', name: 'Goliath of Gath', hero: 'David', rounds: 4, ref: '1 Samuel 17',
      quote: '“Thou comest to me with a sword, and with a spear, and with a shield: but I come to thee in the name of the LORD of hosts” (1 Samuel 17:45)',
      goal: 'Only his forehead counts. Each round he walks faster and his shield-bearer lifts the shield higher; then comes wind, and a swaying head.' },
    { id: 'ishbi', foe: 'giant', name: 'Ishbi-benob', hero: 'David', rounds: 1, hold: 16, ref: '2 Samuel 21:15-17',
      quote: '“David waxed faint. And Ishbi-benob ... thought to have slain David. But Abishai the son of Zeruiah succoured him” (2 Samuel 21:15-17)',
      goal: 'David is faint: your throws are weaker. Each hit drives the giant back. Hold him off until Abishai comes to help.' },
    { id: 'saph', foe: 'giant', name: 'Saph', hero: 'Sibbechai', rounds: 2, ref: '2 Samuel 21:18', mighty: true,
      quote: '“Then Sibbechai the Hushathite slew Saph, which was of the sons of the giant” (2 Samuel 21:18)',
      goal: 'David’s mighty men fight on. You are Sibbechai. Saph’s shield-bearer keeps his shield high.' },
    { id: 'lahmi', foe: 'giant', name: 'Lahmi, Goliath’s brother', hero: 'Elhanan', rounds: 2, surge: true, ref: '1 Chronicles 20:5', mighty: true,
      quote: '“Elhanan the son of Jair slew Lahmi the brother of Goliath the Gittite, whose spear staff was like a weaver’s beam” (1 Chronicles 20:5)',
      goal: 'You are Elhanan. Lahmi charges in surges, then stops to stare you down. Throw while he stands.' },
    { id: 'sixfinger', foe: 'giant', name: 'The six-fingered giant', hero: 'Jonathan', rounds: 3, tall: true, ref: '2 Samuel 21:20-21', mighty: true,
      quote: '“A man of great stature, that had on every hand six fingers ... Jonathan the son of Shimeah the brother of David slew him” (2 Samuel 21:20-21)',
      goal: 'You are Jonathan, David’s nephew. The tallest giant, the strongest wind, and the fastest walk.' }
  ];

  // opts.round: start on a later round (trying again where you lost). opts.ease: see ArcadeUtil.ease.
  function newState(rng, stage, opts) {
    opts = opts || {};
    const s = {
      ease: opts.ease || 0, cfg: CFG, rng: rng || Math.random, stage: stage || 0, round: (opts.round || 1) - 1, score: opts.score || 0, over: false, won: false, rounds: 0, t: 0, shots: 0, hits: {} };
    newRound(s);
    return s;
  }

  // Set up round n of the current stage.
  function newRound(s) {
    s.round++;
    const n = s.round, st = STAGES[s.stage];
    s.stones = CFG.stones;
    s.stone = null;
    s.phase = 'aim';
    s.fall = 0; s.roundT = 0; s.stun = 0; s.held = 0;
    s.hp = 1; s.wind = 0; s.sway = 0; s.surge = false; s.rear = false; s.scale = 1; s.maxSpeed = CFG.maxSpeed;
    s.bearer = null; s.hold = 0; s.abishai = -1;
    const r = s.rng;
    if (st.foe === 'lion') {
      s.gx = 300 + Math.floor(r() * 10);
      s.walk = 10 + n * 5;                          // fast, in bursts (see step)
      s.surge = true;
    } else if (st.foe === 'bear') {
      s.gx = 294 + Math.floor(r() * 10);
      s.walk = 5 + n * 4;
      s.rear = true; s.hp = 2;
    } else if (st.id === 'goliath') {
      s.gx = CFG.startX - (n - 1) * 12 + Math.floor(r() * 10);
      s.walk = [6, 9, 13, 18][n - 1];
      s.bearer = { off: 58, h: [56, 66, 74, 80][n - 1], bob: n >= 2 ? 14 + n * 7 : 0, speed: 1 + n * 0.15, phase: r() * 6 };
      s.wind = n >= 3 ? Math.round((r() < 0.5 ? -1 : 1) * (30 + r() * 30) * (n - 2)) : 0;
      s.sway = n >= 4 ? 5 : 0;
    } else if (st.id === 'ishbi') {
      s.gx = CFG.startX;
      s.walk = 14;
      s.hold = st.hold;                             // seconds until Abishai comes
      s.stones = 6;
      s.maxSpeed = 500;                             // David waxed faint
    } else if (st.id === 'saph') {
      s.gx = 284 + Math.floor(r() * 10);
      s.walk = 15 + n * 3;
      s.bearer = { off: 56, h: 74 + n * 4, bob: 34 + n * 6, speed: 1.5 + n * 0.2, phase: r() * 6 };
      s.wind = Math.round((r() < 0.5 ? -1 : 1) * (40 + r() * 20));
    } else if (st.id === 'lahmi') {
      s.gx = 296 + Math.floor(r() * 10);
      s.walk = 22 + n * 4;                          // fast while he charges, still while he stands (see step)
      s.surge = true;
      s.bearer = { off: 60, h: 72, bob: 30, speed: 1.4, phase: r() * 6 };
      s.sway = 4;
    } else {                                        // the six-fingered giant
      s.gx = 290 + Math.floor(r() * 10);
      s.walk = 18 + n * 3;
      s.tall = true; s.scale = 1.12;
      s.bearer = { off: 58, h: 76, bob: 36, speed: 1.6 + n * 0.2, phase: r() * 6 };
      s.wind = Math.round((r() < 0.5 ? -1 : 1) * (60 + n * 12));
      s.sway = 5 + n;
    }
    s.walk *= 1 - s.ease;
    s.roundScore = s.score;                         // where the score stood as this round began
    s.startGx = s.gx;
    s.lastHit = null;
  }

  // Is (x, y) on the slinger or his sling? Aiming starts only there.
  function canGrab(x, y) { return Math.hypot(x - CFG.grab.x, y - CFG.grab.y) <= CFG.grab.r; }

  // The launch velocity for a pull from the sling to (x, y): back and down sends it up and forward.
  function pullVelocity(x, y) {
    let dx = CFG.sling.x - x, dy = CFG.sling.y - y;
    const d = Math.hypot(dx, dy);
    if (d > CFG.maxPull) { dx *= CFG.maxPull / d; dy *= CFG.maxPull / d; }
    return { vx: dx * CFG.pullPower, vy: dy * CFG.pullPower, pull: Math.min(d, CFG.maxPull) };
  }

  // How far the bear is reared up, 0 (on all fours) to 1 (standing).
  const rearing = s => s.rear ? Math.max(0, Math.sin(s.t * 1.5)) : 0;

  // Geometry of the foe at the current moment (all in game pixels). `forehead` is the target.
  function body(s) {
    const g = CFG.G, gx = s.gx, st = STAGES[s.stage];
    if (st.foe === 'lion') {
      return { forehead: { x: gx - 34, y: g - 46, r: 10 }, helmet: null, mail: { x: gx - 22, y: g - 54, w: 64, h: 36 }, legs: { x: gx - 18, y: g - 20, w: 56, h: 20 }, shield: null, lift: 0, hx: 0 };
    }
    if (st.foe === 'bear') {
      // the body pivots up on the hind legs; the head goes with it
      const k = rearing(s), th = k * 1.3, c = Math.cos(th), sn = Math.sin(th), px = gx + 30, py = g - 20;
      const rot = (x, y) => ({ x: px + x * c - y * sn, y: py + x * sn + y * c });
      const h = rot(-70, -30), box = [rot(-56, -28), rot(0, -28), rot(-56, 2), rot(0, 2)];
      const xs = box.map(p => p.x), ys = box.map(p => p.y);
      return { forehead: { x: h.x, y: h.y, r: 11 }, helmet: null,
        mail: { x: Math.min(...xs), y: Math.min(...ys), w: Math.max(...xs) - Math.min(...xs), h: Math.max(...ys) - Math.min(...ys) },
        legs: { x: gx + 14, y: g - 20, w: 30, h: 20 }, shield: null, lift: 0, hx: 0, rear: k, pivot: { x: px, y: py, th } };
    }
    const k = s.scale || 1, top = y => g - (g - y) * k;
    const lift = s.bearer && s.bearer.bob ? (Math.sin(s.t * s.bearer.speed * 2 + s.bearer.phase) * 0.5 + 0.5) * s.bearer.bob : 0;
    const hx = s.sway ? Math.sin(s.t * 1.3) * s.sway : 0;
    return {
      forehead: { x: gx - 7 + hx, y: top(g - 158), r: 8 },
      helmet: { x: gx + 2 + hx, y: top(g - 166), r: 14 },
      mail: { x: gx - 24, y: top(g - 142), w: 48, h: 74 * k },
      legs: { x: gx - 16, y: top(g - 70), w: 32, h: 70 * k },
      shield: s.bearer ? { x: gx - s.bearer.off - 6, y: g - s.bearer.h - lift, w: 12, h: s.bearer.h } : null,
      lift, hx
    };
  }

  // Sling a stone with a velocity (vx, vy), clamped to what a sling (and a faint arm) can do.
  function launch(s, vx, vy) {
    if (s.over || s.phase !== 'aim' || s.stones <= 0) return false;
    const sp = Math.hypot(vx, vy);
    if (sp < 1) return false;
    const k = Math.max(CFG.minSpeed, Math.min(s.maxSpeed || CFG.maxSpeed, sp)) / sp;
    s.stone = { x: CFG.sling.x, y: CFG.sling.y, vx: vx * k, vy: vy * k, trail: [] };
    s.stones--;
    s.shots++;
    s.phase = 'flying';
    return true;
  }

  const inRect = (p, r, pad) => r && p.x + pad > r.x && p.x - pad < r.x + r.w && p.y + pad > r.y && p.y - pad < r.y + r.h;
  const inCircle = (p, c, pad) => c && Math.hypot(p.x - c.x, p.y - c.y) < c.r + pad;

  function winRound(s, ev) {
    s.phase = 'fallen';
    s.rounds++;
    s.score += 100 * (s.stage + 1) + 50 * s.round + s.stones * 50 + Math.max(0, Math.round(s.gx - CFG.loseX));
    ev.push('round');
    if (s.round >= STAGES[s.stage].rounds) { s.won = true; ev.push('stage'); }
  }

  function endShot(s, what, ev) {
    s.lastHit = what;
    s.hitAt = s.stone ? { x: s.stone.x, y: s.stone.y } : null;
    s.stone = null;
    s.hits[what] = (s.hits[what] || 0) + 1;
    ev.push(what);
    if (what === 'forehead') {
      if (s.hold) {                                  // Ishbi-benob: the hit drives him back
        s.gx = Math.min(s.startGx, s.gx + 55); s.stun = 0.9; s.held++; s.score += 60;
        ev.push('stagger');
      } else if (--s.hp > 0) {                       // the bear: one more
        s.gx = Math.min(s.startGx, s.gx + 30); s.stun = 0.8; s.score += 60;
        ev.push('stagger');
      } else return winRound(s, ev);
    }
    if (s.stones <= 0 && s.phase !== 'fallen') { s.phase = 'over'; s.over = true; s.cause = 'stones'; ev.push('over'); }
    else s.phase = 'aim';
  }

  // How fast the foe is moving right now (pixels per second).
  function speed(s) {
    if (s.stun > 0) return 0;
    if (!s.surge) return s.walk;
    const st = STAGES[s.stage];
    if (st.foe === 'lion') return s.walk * (0.25 + 1.6 * Math.max(0, Math.sin(s.t * 2.4)));
    return Math.sin(s.t * 1.2) > 0.1 ? s.walk * 1.6 : 0;                         // Lahmi: charge, then stand
  }

  // Advance by dt seconds. Events: 'shield', 'helmet', 'mail', 'miss', 'forehead', 'stagger',
  // 'abishai', 'round', 'stage', 'over'.
  function step(s, dt) {
    const ev = [];
    if (s.over) return ev;
    s.t += dt;
    if (s.phase === 'fallen') { s.fall = Math.min(1, s.fall + dt * 1.2); return ev; }
    if (s.phase === 'aim' || s.phase === 'flying') {
      s.roundT += dt;
      s.stun = Math.max(0, s.stun - dt);
      s.gx -= speed(s) * dt;
      if (s.hold && s.roundT >= s.hold) {                                         // Abishai comes to help
        s.abishai = 0; s.stone = null; ev.push('abishai'); winRound(s, ev); return ev;
      }
      if (s.gx <= CFG.loseX) { s.phase = 'over'; s.over = true; s.cause = 'reached'; s.stone = null; ev.push('over'); return ev; }
    }
    if (s.phase !== 'flying' || !s.stone) return ev;
    const stn = s.stone, b = body(s);
    // a few small sub-steps so a fast stone can't pass through the forehead
    const n = 4, h = dt / n;
    for (let i = 0; i < n; i++) {
      stn.vx += s.wind * h;
      stn.vy += CFG.gravity * h;
      stn.x += stn.vx * h;
      stn.y += stn.vy * h;
      if (inRect(stn, b.shield, CFG.r)) return endShot(s, 'shield', ev), ev;
      if (inCircle(stn, b.forehead, CFG.r)) return endShot(s, 'forehead', ev), ev;
      if (inCircle(stn, b.helmet, CFG.r)) return endShot(s, 'helmet', ev), ev;
      if (inRect(stn, b.mail, CFG.r) || inRect(stn, b.legs, CFG.r)) return endShot(s, 'mail', ev), ev;
      if (stn.y > CFG.G || stn.x > CFG.W + 40 || stn.x < -40 || stn.y < -600) return endShot(s, 'miss', ev), ev;
    }
    stn.trail.push({ x: stn.x, y: stn.y });
    if (stn.trail.length > 16) stn.trail.shift();
    return ev;
  }

  function nextRound(s) { if (s.phase === 'fallen' && !s.won) newRound(s); }

  // Where a stone thrown now would go: a list of points (for the aiming guide and the bot).
  function preview(s, vx, vy, seconds) {
    const sp = Math.hypot(vx, vy) || 1, k = Math.max(CFG.minSpeed, Math.min(s.maxSpeed || CFG.maxSpeed, sp)) / sp;
    let x = CFG.sling.x, y = CFG.sling.y, ux = vx * k, uy = vy * k;
    const pts = [], h = 1 / 60;
    for (let t = 0; t < seconds; t += h) { ux += s.wind * h; uy += CFG.gravity * h; x += ux * h; y += uy * h; pts.push({ x, y }); if (y > CFG.G) break; }
    return pts;
  }

  // How close the foe is, 0 (just started) to 1 (upon the slinger).
  function danger(s) { return Math.max(0, Math.min(1, (s.startGx - s.gx) / (s.startGx - CFG.loseX))); }

  // ---- the two foe ladders: which stages are open (remembered between visits) ----
  const LADDERS = {
    slingshot: { key: 'cb-slingshot-foes', stages: [0, 1, 2] },          // 1 Samuel 17
    giants: { key: 'cb-giants-foes', stages: [3, 4, 5, 6] }               // 2 Samuel 21
  };
  function loadLadder(store, which) {
    const L = LADDERS[which || 'slingshot'];
    try { const v = JSON.parse((store || localStorage).getItem(L.key) || 'null'); if (v && typeof v.cleared === 'number') return v; } catch (e) { /* fresh */ }
    return { cleared: 0 };
  }
  function clearStage(ladder, stage, store, which) {
    const L = LADDERS[which || 'slingshot'], pos = L.stages.indexOf(stage);
    ladder.cleared = Math.max(ladder.cleared, pos + 1);
    try { (store || localStorage).setItem(L.key, JSON.stringify(ladder)); } catch (e) { /* storage blocked */ }
    return ladder;
  }
  const isOpen = (ladder, stage, which) => { const L = LADDERS[which || 'slingshot'], pos = L.stages.indexOf(stage); return pos >= 0 && pos <= Math.min(ladder.cleared, L.stages.length - 1); };

  return { CFG, STAGES, LADDERS, newState, newRound, nextRound, launch, step, body, preview, canGrab, pullVelocity, danger, speed, loadLadder, clearStage, isOpen };
})();

// One game body for both ladders. `which` is 'slingshot' or 'giants'; opts.journey is set when a
// Journey launched it (then the journey, not this game, decides what comes next).
function mountSlingshot(container, which, opts) {
    opts = opts || {};
    const L = SlingshotLogic, C = L.CFG;
    const LAD = L.LADDERS[which], FOES = LAD.stages;
    const title = which === 'giants' ? 'The Giants of Gath' : "David's Slingshot";
    const pos = st => FOES.indexOf(st);

    const hint = document.createElement('p');
    hint.className = 'hint';
    hint.style.margin = '0 0 10px';
    hint.innerHTML = '<strong>Press on the slinger</strong> and pull back, away from the foe; let go to sling. Hit the head before it reaches you. (Keys: ↑↓ aim, ←→ power, Space to sling.)';

    const hud = ArcadeUtil.makeHud();
    const canvas = ArcadeUtil.makeCanvas(C.W, C.H, { hidpi: true });
    const ctx = ArcadeUtil.context(canvas);
    const stage = ArcadeUtil.makeStage(canvas);
    container.appendChild(hint);
    container.appendChild(hud.el);
    container.appendChild(stage);

    let state, overlay, overShown, shown = '', aim = null, keyAim = null, panel = null, bits = [], flash = 0, shake = 0, slow = 0, release = 0, gather = 0, shieldTold = false, tipT = 0;
    let best = ArcadeUtil.bestScore(which);
    let ladder = L.loadLadder(undefined, which), stageIdx = FOES[Math.min(ladder.cleared, FOES.length - 1)];
    const stageOf = () => L.STAGES[state.stage];

    const lvl = () => state.stage + '.' + state.round;
    // Beaten by a foe: the same round again, straight away (no cards).
    function retry() {
      const { stage: st, round, roundScore } = state;
      state = L.newState(undefined, st, { round, score: roundScore, ease: ArcadeUtil.ease(which, lvl()) });
      if (overlay) { overlay.remove(); overlay = null; }
      overShown = false; shown = ''; aim = null; keyAim = null; bits = []; flash = 0; shake = 0; slow = 0;
      startRound();
    }
    function reset(stage, withLadder) {
      if (stage != null) stageIdx = stage;
      state = L.newState(undefined, stageIdx);
      if (overlay) { overlay.remove(); overlay = null; }
      overShown = false; shown = ''; aim = null; keyAim = null; bits = []; flash = 0; shake = 0; slow = 0; shieldTold = false;
      if (withLadder) showLadder(); else showIntro();
      updateHud();
    }

    function updateHud() {
      const left = state.hold ? Math.max(0, Math.ceil(state.hold - state.roundT)) : 0;
      const key = [state.score, state.stones, state.round, state.over, state.phase, state.stage, left].join('|');
      if (key === shown) return;
      shown = key;
      const st = stageOf();
      hud.setScore('Score: ' + state.score + '   ⭐ Best: ' + Math.max(best, state.score));
      hud.setStatus(state.over ? 'Game over' : st.name + (st.rounds > 1 ? ' · Round ' + state.round + '/' + st.rounds : '') +
        (state.hold ? `   Abishai in ${left}s` : '') + (state.wind ? '   \u{1F32C}️ wind' : ''));
    }

    // ---- cards over the field ----
    function clearPanel() { if (panel) { panel.remove(); panel = null; } }
    function card(html, button, onGo, extra) {
      clearPanel();
      panel = document.createElement('div');
      panel.className = 'jm-panel ds-panel';
      panel.innerHTML = `<div class="jm-card">${html}</div>`;
      const go = ArcadeUtil.makeOverlayButton(button, () => { clearPanel(); onGo(); });
      go.dataset.go = '1';
      panel.firstElementChild.appendChild(go);
      (extra || []).forEach(([label, fn]) => {
        const b = document.createElement('button');
        b.type = 'button'; b.className = 'secondary-btn'; b.textContent = label;
        b.addEventListener('click', () => { clearPanel(); fn(); });
        panel.firstElementChild.appendChild(b);
      });
      stage.appendChild(panel);
      setTimeout(() => { try { go.focus({ preventScroll: true }); } catch (e) { /* fine */ } }, 50);
    }
    // The foe ladder: each foe opens once the one before is beaten.
    function showLadder() {
      state.paused = true;
      const rows = FOES.map((i, k) => {
        const st = L.STAGES[i], open = L.isOpen(ladder, i, which), done = k < ladder.cleared;
        return `<button type="button" class="ds-foe${i === stageIdx ? ' on' : ''}" data-foe="${i}" ${open ? '' : 'disabled'}>
          <span class="ds-foe-n">${done ? '✓' : open ? k + 1 : '🔒'}</span><span><b>${st.name}</b><small>${st.mighty ? 'David’s mighty men · ' : ''}${st.ref}</small></span></button>`;
      }).join('');
      const lead = which === 'giants' ? '<p class="ds-note">Years later, after Saul’s Camp, David is king: “the Philistines had yet war again with Israel” (2 Samuel 21:15).</p>' : '';
      card(`<p class="jm-kicker">The foe ladder</p><h3>Choose your foe</h3>${lead}<div class="ds-ladder">${rows}</div>`,
        'Fight: ' + L.STAGES[stageIdx].name, () => { reset(stageIdx); });
      panel.querySelectorAll('[data-foe]').forEach(b => b.addEventListener('click', () => { clearPanel(); reset(+b.dataset.foe); }));
    }
    function startRound() { gather = 1; state.paused = false; updateHud(); }
    function showIntro() {
      state.paused = true;
      const st = stageOf();
      const note = st.id === 'goliath' ? `<p class="ds-note">Who carries the shield? Goliath’s <strong>shield-bearer</strong>: “one bearing a shield went before him” (1 Samuel 17:7). Sling over him.</p>`
        : st.id === 'ishbi' ? `<p class="ds-note">Hold on for ${st.hold} seconds. Each hit drives him back.</p>` : '';
      card(`<p class="jm-kicker">Foe ${pos(state.stage) + 1} of ${FOES.length}${st.mighty ? ' · David’s mighty men' : ''}</p><h3>${st.name}</h3>
        <p class="ds-quote">${st.quote}</p>
        <p>${st.goal}</p>
        <p><strong>Press on ${st.hero}</strong>, pull back away from the foe, and let go. Pull further to sling harder.</p>${note}`,
        'Choose five stones', startRound, [['Foe ladder', showLadder]]);
    }
    function showRoundWon() {
      ArcadeUtil.wonLevel(which, lvl());
      if (state.won) { showStageWon(); return; }
      state.paused = true;
      const n = state.round + 1, st = stageOf();
      const v = st.id === 'goliath' ? [
        { text: 'I come to thee in the name of the LORD of hosts, the God of the armies of Israel', ref: '1 Samuel 17:45' },
        { text: 'That all the earth may know that there is a God in Israel', ref: '1 Samuel 17:46' },
        { text: 'The LORD saveth not with sword and spear: for the battle is the LORD’S', ref: '1 Samuel 17:47' }
      ][state.round - 1] : st.foe === 'lion' ? { text: 'The LORD that delivered me out of the paw of the lion', ref: '1 Samuel 17:37' }
        : st.foe === 'bear' ? { text: 'And out of the paw of the bear, he will deliver me out of the hand of this Philistine', ref: '1 Samuel 17:37' }
          : st.id === 'saph' ? { text: 'I will call on the LORD, who is worthy to be praised: so shall I be saved from mine enemies', ref: '2 Samuel 22:4' }
            : state.round === 1 ? { text: 'God is my strength and power: and he maketh my way perfect', ref: '2 Samuel 22:33' } : { text: 'He is my shield, and the horn of my salvation, my high tower, and my refuge', ref: '2 Samuel 22:3' };
      const next = st.id === 'goliath' ? (n === 2 ? 'Next he walks faster, and the shield-bearer lifts his shield.' : n === 3 ? 'Next: wind, and a higher shield.' : 'Last round: he sways his head. Time your throw.')
        : st.foe === 'lion' ? 'Another lion. It springs faster.' : st.foe === 'bear' ? 'Another bear. It comes on faster.' : 'He comes on faster.';
      card(`<p class="jm-kicker">Round ${state.round} of ${st.rounds} won</p><h3>${st.name}</h3>
        <blockquote>“${v.text}”<cite>${v.ref}</cite></blockquote><p>${state.stones} stone${state.stones === 1 ? '' : 's'} to spare • score ${state.score}</p><p class="hint">${next}</p>`,
        'Next round', () => { L.nextRound(state); startRound(); });
      panel.querySelector('[data-go]').dataset.next = '1';
    }
    function showStageWon() {
      state.paused = true;
      ladder = L.clearStage(ladder, state.stage, undefined, which);
      const isNewBest = ArcadeUtil.saveScore(which, state.score);
      if (isNewBest) best = state.score;
      const st = stageOf(), nextIdx = FOES[pos(state.stage) + 1], last = nextIdx == null;
      const line = st.id === 'ishbi' ? 'Abishai the son of Zeruiah came to help, and smote the Philistine (2 Samuel 21:17).' : st.mighty ? `${st.hero} prevailed.` : 'The LORD delivered him.';
      if (typeof Celebrate !== 'undefined' && Celebrate.effect) { try { Celebrate.effect('confetti'); } catch (e) { /* decorative */ } }
      if (last) {
        ArcadeUtil.report(which, 'won');
        const closing = which === 'giants'
          ? '<p class="ds-quote">“These four were born to the giant in Gath, and fell by the hand of David, and by the hand of his servants.” (2 Samuel 21:22)</p>'
          : '<p class="ds-quote">“So David prevailed over the Philistine with a sling and with a stone” (1 Samuel 17:50)</p>';
        // On its own, David's Slingshot points on to the giants, which come years later.
        const onward = which === 'slingshot' && !opts.journey && typeof openArcadeGame === 'function'
          ? [['Years later: The Giants of Gath', () => openArcadeGame('giants', { returnTab: 'hub' })]] : [];
        card(`<p class="jm-kicker">Every foe beaten</p><h3>${st.name} has fallen</h3><p>${line}</p>${closing}<p>Score ${state.score}${isNewBest ? ' · new best!' : ''}</p>`,
          'Foe ladder', showLadder, onward);
        panel.querySelector('[data-go]').dataset.allDone = '1';
      } else {
        stageIdx = nextIdx;
        card(`<p class="jm-kicker">Foe ${pos(state.stage) + 1} of ${FOES.length} beaten</p><h3>${st.name} has fallen</h3><p>${line}</p>
          <p>Score ${state.score}${isNewBest ? ' · new best!' : ''}</p><p class="hint">Next foe unlocked: <strong>${L.STAGES[nextIdx].name}</strong></p>`,
          'Next foe: ' + L.STAGES[nextIdx].name, () => reset(nextIdx), [['Foe ladder', showLadder]]);
        panel.querySelector('[data-go]').dataset.nextFoe = '1';
      }
    }

    function showEnd() {
      const isNewBest = ArcadeUtil.saveScore(which, state.score);
      if (isNewBest) best = state.score;
      ArcadeUtil.report(which, 'lost');
      ArcadeUtil.lostLevel(which, lvl());
      overlay = ArcadeUtil.showResult(stage, {
        game: title, score: state.score, isNewBest, best,
        title: state.rounds ? `${stageOf().name}: ${state.rounds} of ${stageOf().rounds} rounds won` : `${stageOf().name} still stands.`,
        text: (state.cause === 'reached' ? `${stageOf().foe === 'giant' ? 'He' : 'It'} reached you. Sling sooner` : 'Out of stones. Aim') + (stageOf().foe === 'giant' ? ', just under the helmet of brass.' : ' for the head.'),
        verse: '“Thou comest to me with a sword, and with a spear, and with a shield: but I come to thee in the name of the LORD of hosts.” (1 Samuel 17:45)',
        lost: true, onRestart: retry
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
    const thudSmall = () => sound(140, 0.25, 'sine', 0.25, 0.5);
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
      const animal = stageOf().foe !== 'giant';
      if (animal) {                                                   // the flock on the hillside behind David
        [[12, 276], [30, 284], [112, 296], [128, 288]].forEach(([x, y], i) => {
          ctx.fillStyle = '#f6f3ea'; ctx.beginPath(); ctx.ellipse(x, y, 9, 6, 0, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = '#4a3b2c'; ctx.beginPath(); ctx.ellipse(x + 8 * (i === 3 ? -1 : 1), y - 3, 3.5, 3, 0, 0, Math.PI * 2); ctx.fill();
        });
      }
      // Israel's camp (left) and the Philistines' (right), with tiny watchers
      if (!animal) {
      ctx.fillStyle = '#efe4c8'; for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(12 + i * 30, 262 - i * 6); ctx.lineTo(24 + i * 30, 246 - i * 6); ctx.lineTo(36 + i * 30, 262 - i * 6); ctx.fill(); }
      ctx.fillStyle = '#c8b28c'; for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(262 + i * 30, 246 - i * 4); ctx.lineTo(273 + i * 30, 231 - i * 4); ctx.lineTo(284 + i * 30, 246 - i * 4); ctx.fill(); }
      ctx.fillStyle = 'rgba(60,70,90,0.55)';
      for (let i = 0; i < 9; i++) { const x = 18 + i * 13, y = 272 - Math.sin(i) * 6; ctx.fillRect(x, y - 6, 3, 6); ctx.beginPath(); ctx.arc(x + 1.5, y - 8, 2, 0, Math.PI * 2); ctx.fill(); }
      ctx.fillStyle = 'rgba(90,60,50,0.55)';
      for (let i = 0; i < 9; i++) { const x = 232 + i * 13, y = 254 + Math.sin(i) * 5; ctx.fillRect(x, y - 6, 3, 6); ctx.beginPath(); ctx.arc(x + 1.5, y - 8, 2, 0, Math.PI * 2); ctx.fill(); }
      }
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

    const LOOK = {
      goliath: { mail: ['#7c848c', '#b4bcc4', '#6d757d'], plume: '#c0392b', skin: '#a8764d' },
      ishbi: { mail: ['#6a5a3a', '#a8946a', '#5a4a2e'], plume: '#2f6d6a', skin: '#9a6a44' },
      saph: { mail: ['#5d6a7a', '#97a6b8', '#4d5a6a'], plume: '#e0a030', skin: '#b07c52' },
      lahmi: { mail: ['#7c848c', '#c4ccd4', '#6d757d'], plume: '#7c3f58', skin: '#a8764d' },
      sixfinger: { mail: ['#6e6250', '#b3a68e', '#5e5240'], plume: '#c0392b', skin: '#9c6c48' }
    };
    function goliath(now) {
      const s = state, g = C.G, gx = s.gx, b = L.body(s), look = LOOK[stageOf().id] || LOOK.goliath;
      const walking = L.speed(s) > 0 && (s.phase === 'aim' || s.phase === 'flying') && !s.paused;
      const step = walking ? Math.sin(now / 260) : 0;
      const k = s.scale || 1;
      ctx.save();
      if (k !== 1) { ctx.translate(gx, g); ctx.scale(k, k); ctx.translate(-gx, -g); }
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
      mg.addColorStop(0, look.mail[0]); mg.addColorStop(0.45, look.mail[1]); mg.addColorStop(1, look.mail[2]);
      ctx.fillStyle = mg; ArcadeUtil.roundRect(ctx, b.mail.x, b.mail.y, b.mail.w, b.mail.h, 10); ctx.fill();
      ctx.strokeStyle = 'rgba(50,55,62,0.4)'; ctx.lineWidth = 1;
      for (let y = b.mail.y + 7; y < b.mail.y + b.mail.h - 2; y += 7) for (let x = b.mail.x + 4; x < b.mail.x + b.mail.w - 2; x += 7) { ctx.beginPath(); ctx.arc(x + ((y / 7) % 2) * 3.5, y, 3.5, 0, Math.PI); ctx.stroke(); }
      ctx.fillStyle = '#8a5a2a'; ctx.fillRect(b.mail.x, b.mail.y + 46, b.mail.w, 5);                     // belt
      // arms: one on the spear
      ctx.fillStyle = look.skin; ArcadeUtil.roundRect(ctx, gx + 20, g - 138, 10, 54, 5); ctx.fill();
      ArcadeUtil.roundRect(ctx, gx - 32, g - 136, 10, 48, 5); ctx.fill();
      if (stageOf().id === 'sixfinger') {                              // six fingers on every hand (2 Samuel 21:20)
        for (let f = 0; f < 6; f++) { ctx.beginPath(); ctx.arc(gx - 33 + f * 2.4, g - 86 + (f % 2), 1.6, 0, Math.PI * 2); ctx.fill(); }
      }
      // head, beard and helmet of brass
      const hx = b.hx;
      ctx.fillStyle = look.skin; ctx.beginPath(); ctx.arc(gx - 2 + hx, g - 156, 14, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#3b2a1c'; ctx.beginPath(); ctx.moveTo(gx - 15 + hx, g - 151); ctx.quadraticCurveTo(gx - 6 + hx, g - 124, gx + 8 + hx, g - 147); ctx.fill();
      const hg = ctx.createLinearGradient(gx - 16 + hx, g - 180, gx + 16 + hx, g - 160);
      hg.addColorStop(0, '#e5b85e'); hg.addColorStop(1, '#a9782a');
      ctx.fillStyle = hg; ctx.beginPath(); ctx.arc(gx + 2 + hx, g - 164, 16, Math.PI * 1.02, Math.PI * 1.98); ctx.lineTo(gx + 18 + hx, g - 155); ctx.lineTo(gx + 6 + hx, g - 160); ctx.lineTo(gx - 2 + hx, g - 166); ctx.lineTo(gx - 14 + hx, g - 166); ctx.closePath(); ctx.fill();
      ctx.fillStyle = look.plume; ArcadeUtil.roundRect(ctx, gx - 2 + hx, g - 188, 8, 9, 3); ctx.fill();   // plume
      // the forehead: the one spot that counts (a faint glow early on, to teach it)
      ctx.fillStyle = '#b8835a'; ctx.beginPath(); ctx.arc(gx - 7 + hx, g - 158, 6, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#1d1a17'; ctx.fillRect(gx - 12 + hx, g - 153, 3, 2.5);
      if (s.phase === 'fallen' && s.fall < 1) { ctx.fillStyle = '#ece6d6'; ctx.beginPath(); ctx.arc(gx - 7 + hx, g - 158, 3.2, 0, Math.PI * 2); ctx.fill(); }
      if (s.stun > 0) stars(gx - 2 + hx, g - 196, now);
      ctx.restore();
      teach(now);
    }
    // the head: the one spot that counts (a soft glow in the first round of the first three foes, to teach it)
    function teach(now) {
      const s = state, b = L.body(s);
      if (s.stage <= 2 && s.round === 1 && s.phase === 'aim' && !s.paused) {
        ctx.strokeStyle = `rgba(255,240,180,${0.55 + Math.sin(now / 250) * 0.3})`; ctx.lineWidth = 2.5;
        ctx.beginPath(); ctx.arc(b.forehead.x, b.forehead.y, b.forehead.r + 5, 0, Math.PI * 2); ctx.stroke();
      }
    }
    function stars(x, y, now) {
      ctx.fillStyle = '#ffe08a';
      for (let i = 0; i < 3; i++) { const a = now / 200 + i * 2.1; ctx.beginPath(); ctx.arc(x + Math.cos(a) * 14, y + Math.sin(a) * 4, 2.5, 0, Math.PI * 2); ctx.fill(); }
    }

    // The lion: it springs forward in bursts.
    function lion(now) {
      const s = state, g = C.G, gx = s.gx, b = L.body(s), h = b.forehead;
      const run = L.speed(s) > s.walk * 0.6 && !s.paused && s.phase !== 'fallen';
      const k = run ? Math.sin(now / 70) : Math.sin(now / 400) * 0.2;
      ctx.save();
      if (s.fall > 0) { ctx.translate(gx, g); ctx.rotate(s.fall * 0.25); ctx.translate(-gx, -g); ctx.globalAlpha = 1 - s.fall * 0.3; }
      ctx.fillStyle = 'rgba(0,0,0,0.15)'; ctx.beginPath(); ctx.ellipse(gx + 8, g, 40, 5, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#b98a3e'; ctx.lineWidth = 4; ctx.lineCap = 'round';                        // tail
      ctx.beginPath(); ctx.moveTo(gx + 40, g - 40); ctx.quadraticCurveTo(gx + 60, g - 56 + k * 6, gx + 56, g - 70); ctx.stroke();
      ctx.fillStyle = '#6b4a1e'; ctx.beginPath(); ctx.arc(gx + 56, g - 70, 4, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#c99a4a';                                                                    // legs
      [[-14, k], [-4, -k], [24, -k], [34, k]].forEach(([x, q]) => { ctx.save(); ctx.translate(gx + x, g - 26); ctx.rotate(q * 0.5); ArcadeUtil.roundRect(ctx, -4, 0, 8, 26, 4); ctx.fill(); ctx.restore(); });
      const bg = ctx.createLinearGradient(0, g - 56, 0, g - 18); bg.addColorStop(0, '#dcae5c'); bg.addColorStop(1, '#b88a3e');
      ctx.fillStyle = bg; ctx.beginPath(); ctx.ellipse(gx + 10, g - 38, 34, 18, 0, 0, Math.PI * 2); ctx.fill();   // body
      ctx.fillStyle = '#8a5a24'; ctx.beginPath(); ctx.arc(h.x + 4, h.y, 18, 0, Math.PI * 2); ctx.fill();         // mane
      ctx.fillStyle = '#a06a2a'; for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 + now / 900; ctx.beginPath(); ctx.arc(h.x + 4 + Math.cos(a) * 17, h.y + Math.sin(a) * 17, 5, 0, Math.PI * 2); ctx.fill(); }
      ctx.fillStyle = '#dcae5c'; ctx.beginPath(); ctx.arc(h.x, h.y, 11, 0, Math.PI * 2); ctx.fill();               // face
      ctx.fillStyle = '#2a1d10'; ctx.beginPath(); ctx.arc(h.x - 4, h.y - 3, 1.8, 0, Math.PI * 2); ctx.arc(h.x + 3, h.y - 3, 1.8, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.moveTo(h.x - 9, h.y + 3); ctx.lineTo(h.x - 5, h.y + 2); ctx.lineTo(h.x - 7, h.y + 6); ctx.fill();   // nose
      if (run) { ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(h.x - 8, h.y + 7); ctx.lineTo(h.x - 2, h.y + 8); ctx.stroke(); }
      ctx.restore();
      teach(now);
    }

    // The bear: it rears up on its hind legs and drops down again.
    function bear(now) {
      const s = state, g = C.G, gx = s.gx, b = L.body(s), h = b.forehead, r = b.rear || 0;
      const walk = L.speed(s) > 0 && !s.paused && s.phase !== 'fallen' ? Math.sin(now / 180) : 0;
      ctx.save();
      if (s.fall > 0) { ctx.translate(gx, g); ctx.rotate(s.fall * 0.3); ctx.translate(-gx, -g); ctx.globalAlpha = 1 - s.fall * 0.3; }
      ctx.fillStyle = 'rgba(0,0,0,0.15)'; ctx.beginPath(); ctx.ellipse(gx + 6, g, 38, 5, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#4e3423';
      [[14, walk], [32, -walk]].forEach(([x, q]) => { ArcadeUtil.roundRect(ctx, gx + x + q * 3, g - 26, 13, 26, 5); ctx.fill(); });       // hind legs
      const pv = b.pivot;
      ctx.save(); ctx.translate(pv.x, pv.y); ctx.rotate(pv.th);                                                                      // the body tips up as it rears
      ctx.fillStyle = '#4e3423';
      [[-60, -walk], [-46, walk]].forEach(([x, q]) => { ArcadeUtil.roundRect(ctx, x + q * 3 * (1 - r), -4, 12, 26 - r * 12, 5); ctx.fill(); });   // front legs, paws up when it stands
      const bg = ctx.createLinearGradient(-60, -30, 0, 10); bg.addColorStop(0, '#6e4a30'); bg.addColorStop(1, '#4e3423');
      ctx.fillStyle = bg; ctx.beginPath(); ctx.ellipse(-30, -13, 40, 22, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.08)'; ctx.beginPath(); ctx.ellipse(-36, -24, 24, 7, 0, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
      ctx.fillStyle = '#5e3e28'; ctx.beginPath(); ctx.arc(h.x, h.y, 13, 0, Math.PI * 2); ctx.fill();                                 // head
      ctx.beginPath(); ctx.arc(h.x + 7, h.y - 11, 4.5, 0, Math.PI * 2); ctx.arc(h.x - 6, h.y - 12, 4.5, 0, Math.PI * 2); ctx.fill(); // ears
      ctx.fillStyle = '#a07a58'; ctx.beginPath(); ctx.ellipse(h.x - 8, h.y + 3, 7, 5, 0, 0, Math.PI * 2); ctx.fill();                 // muzzle
      ctx.fillStyle = '#1a120c'; ctx.beginPath(); ctx.arc(h.x - 12, h.y + 1, 2.2, 0, Math.PI * 2); ctx.arc(h.x - 2, h.y - 4, 1.8, 0, Math.PI * 2); ctx.fill();
      if (s.stun > 0) stars(h.x, h.y - 22, now);
      // two hits: show how many are left
      if (s.hp > 1 && s.phase !== 'fallen') { ctx.fillStyle = 'rgba(255,255,255,0.85)'; ArcadeUtil.roundRect(ctx, h.x - 16, h.y - 40, 32, 12, 6); ctx.fill(); ctx.fillStyle = '#c0392b'; ctx.beginPath(); ctx.arc(h.x - 5, h.y - 34, 3.5, 0, Math.PI * 2); ctx.arc(h.x + 5, h.y - 34, 3.5, 0, Math.PI * 2); ctx.fill(); }
      ctx.restore();
      teach(now);
    }

    // Abishai runs in to help (2 Samuel 21:17).
    function abishai(now) {
      const s = state;
      if (s.abishai < 0) return;
      const k = Math.min(1, s.abishai / 0.9), x = -20 + (s.gx - 70) * k, g = C.G;
      ctx.fillStyle = '#2f6d6a'; ArcadeUtil.roundRect(ctx, x - 9, g - 52, 19, 34, 7); ctx.fill();
      ctx.fillStyle = '#5a412a'; ctx.fillRect(x - 6 + Math.sin(now / 60) * 3, g - 20, 5, 20); ctx.fillRect(x + 2 - Math.sin(now / 60) * 3, g - 20, 5, 20);
      ctx.fillStyle = '#c99a6b'; ctx.beginPath(); ctx.arc(x, g - 60, 8, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#9aa2aa'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x + 8, g - 44); ctx.lineTo(x + 26, g - 70 + (k >= 1 ? 30 : 0)); ctx.stroke();
      ctx.fillStyle = 'rgba(20,30,45,0.8)'; ArcadeUtil.roundRect(ctx, x - 30, g - 92, 60, 16, 8); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.font = 'bold 10px sans-serif'; ctx.textAlign = 'center'; ctx.fillText('Abishai', x, g - 80); ctx.textAlign = 'start';
    }

    function bearer(now) {
      const s = state, b = L.body(s), sh = b.shield, g = C.G;
      if (!sh || s.fall >= 1) return;
      const bx = sh.x + 16, step = L.speed(s) > 0 && s.phase !== 'fallen' && !s.paused ? Math.sin(now / 240) * 2 : 0;
      ctx.fillStyle = '#6b5a8a'; ArcadeUtil.roundRect(ctx, bx - 2, g - 58, 20, 40, 6); ctx.fill();
      ctx.fillStyle = '#a8764d'; ctx.beginPath(); ctx.arc(bx + 8, g - 66, 8, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#c9a24a'; ctx.beginPath(); ctx.arc(bx + 8, g - 69, 8.3, Math.PI, 0); ctx.fill();
      ctx.fillStyle = '#5a412a'; ctx.fillRect(bx + 1 + step, g - 18, 6, 18); ctx.fillRect(bx + 10 - step, g - 18, 6, 18);
      const sg = ctx.createLinearGradient(sh.x, 0, sh.x + sh.w, 0); sg.addColorStop(0, '#7a4f1e'); sg.addColorStop(0.5, '#b07a35'); sg.addColorStop(1, '#6d4519');
      ctx.fillStyle = sg; ArcadeUtil.roundRect(ctx, sh.x, sh.y, sh.w, sh.h, 5); ctx.fill();
      ctx.strokeStyle = '#e0b35a'; ctx.lineWidth = 2; ctx.stroke();
      ctx.fillStyle = '#e0b35a'; ctx.beginPath(); ctx.arc(sh.x + sh.w / 2, sh.y + sh.h / 2, 3.2, 0, Math.PI * 2); ctx.fill();
    }

    const HEROES = { David: ['#c96f3b', '#7a3b18'], Sibbechai: ['#4f6f9a', '#2a1d12'], Elhanan: ['#5d7a3c', '#3b2a1c'], Jonathan: ['#7c3f58', '#5a3418'] };
    function david(now) {
      const s = state, x = 46, g = C.G, hero = stageOf().hero, [tunic, hair] = HEROES[hero] || HEROES.David;
      const v = currentVelocity();
      const aiming = !!(aim || keyAim) && s.phase === 'aim';
      ctx.fillStyle = 'rgba(0,0,0,0.15)'; ctx.beginPath(); ctx.ellipse(x, g, 16, 4, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#6b4a2a'; ctx.fillRect(x - 6, g - 22, 5, 22); ctx.fillRect(x + 2, g - 22, 5, 22);
      ctx.fillStyle = tunic; ArcadeUtil.roundRect(ctx, x - 9, g - 52, 19, 34, 7); ctx.fill();
      ctx.fillStyle = '#8a5a2a'; ctx.fillRect(x - 9, g - 34, 19, 3);
      ctx.fillStyle = '#d7a77a'; ctx.beginPath(); ctx.arc(x, g - 60, 8, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = hair; ctx.beginPath(); ctx.arc(x, g - 63, 8.4, Math.PI * 0.95, Math.PI * 2.05); ctx.fill();      // David: ruddy hair (17:42)
      if (hero !== 'David' || stageOf().id === 'ishbi') {
        const label = stageOf().id === 'ishbi' ? 'David (faint)' : hero;
        ctx.font = 'bold 10px sans-serif'; const w = ctx.measureText(label).width + 12;
        ctx.fillStyle = 'rgba(20,30,45,0.75)'; ArcadeUtil.roundRect(ctx, x - w / 2 + 4, g - 92, w, 15, 7.5); ctx.fill();
        ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.fillText(label, x + 4, g - 81); ctx.textAlign = 'start';
      }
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
      ctx.fillStyle = '#5a4a3a'; ctx.font = 'bold 10px sans-serif'; ctx.fillText(stageOf().foe === 'giant' ? 'GIANT' : stageOf().foe.toUpperCase(), C.W - 120, 25);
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
        ctx.fillStyle = '#fff'; ctx.font = 'bold 12.5px sans-serif'; ctx.textAlign = 'center'; ctx.fillText('Press on ' + stageOf().hero + ' to take aim', C.W / 2, 139); ctx.textAlign = 'start';
        ctx.globalAlpha = 1;
      }
    }

    function draw(now, dt) {
      ctx.save();
      if (shake > 0) ctx.translate((Math.random() - 0.5) * 10 * shake, (Math.random() - 0.5) * 6 * shake);
      scene(now);
      const foe = stageOf().foe;
      if (foe === 'lion') lion(now); else if (foe === 'bear') bear(now); else { goliath(now); bearer(now); }
      david(now);
      abishai(now);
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

    reset(stageIdx, true);
    const unfit = ArcadeUtil.autoFit(canvas, container);
    const stopLoop = ArcadeUtil.loop((dt, now) => {
      release = Math.max(0, release - dt * 4);
      tipT = Math.max(0, tipT - dt);
      flash = Math.max(0, flash - dt * 1.5);
      shake = Math.max(0, shake - dt * 1.8);
      if (gather > 0) gather = Math.max(0, gather - dt * 1.4);
      if (state.abishai >= 0 && !state.paused) state.abishai += dt;
      let gdt = dt;
      if (slow > 0) { slow -= dt; gdt = dt * 0.18; }                // a moment of slow motion on the hit
      const prev = state.stone ? { x: state.stone.x, y: state.stone.y } : null;
      const ev = state.paused || gather > 0 ? [] : L.step(state, gdt);
      if (prev && (ev.includes('shield') || ev.includes('helmet') || ev.includes('mail'))) {
        clang();
        spray(prev.x, prev.y, '#e0b75e', 10);
        const what = ev.includes('shield') ? 'shield' : ev.includes('helmet') ? 'helmet' : 'mail';
        if (what === 'shield' && !shieldTold) { shieldTold = true; ArcadeUtil.toast(stage, 'Blocked! His shield-bearer “went before him” (1 Samuel 17:41). Sling higher.', 2400); }
        else if (stageOf().foe !== 'giant') ArcadeUtil.toast(stage, 'Not the head! Aim for the head.', 1000);
        else ArcadeUtil.toast(stage, { shield: 'The shield blocked it!', helmet: 'Clang! The helmet of brass. A little lower.', mail: 'The coat of mail turned it. Aim higher!' }[what], 1200);
      }
      if (prev && ev.includes('miss')) spray(prev.x, Math.min(prev.y, C.G), '#b89f6a', 6, { up: 80 });
      if (ev.includes('stagger')) {
        const b = L.body(state);
        thudSmall(); spray(b.forehead.x, b.forehead.y, '#fff6d0', 10);
        ArcadeUtil.toast(stage, state.hold ? 'Hit! He staggers back. Hold on!' : 'Hit! Once more!', 900);
      }
      if (ev.includes('abishai')) {
        ArcadeUtil.toast(stage, 'Abishai comes to help! (2 Samuel 21:17)', 1800);
        setTimeout(() => { flash = 0.6; thud(); }, 800);
        setTimeout(() => { if (!state.over && state.phase === 'fallen' && !panel) showRoundWon(); }, 2600);
      }
      if (ev.includes('forehead') && !ev.includes('stagger')) {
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
      _state: () => state,
      _stage: i => reset(i)
    };
}

GameRegistry.register({
  id: 'slingshot',
  arcade: true,
  title: "David's Slingshot",
  sub: 'The lion, the bear, and Goliath',
  mount(container, opts) { return mountSlingshot(container, 'slingshot', opts); }
});

GameRegistry.register({
  id: 'giants',
  arcade: true,
  title: 'The Giants of Gath',
  sub: 'Years later: David and his mighty men (2 Samuel 21)',
  mount(container, opts) { return mountSlingshot(container, 'giants', opts); }
});
