// calf.js
// "The Golden Calf": Moses comes down from the mount, and goes up again (Exodus 32-34).
// Act 1, the calf: “he saw the calf, and the dancing ... and he cast the tables out of his hands,
//   and brake them beneath the mount” (32:19). Tap to cast down the tables. Then “he took the calf
//   which they had made, and burnt it in the fire, and ground it to powder” (32:20): grind it by
//   drawing circles round it (or press ← and → in turn).
// Act 2, new tables: “Hew thee two tables of stone like unto the first” (34:1). Cut each table out
//   of the rock by tracing its outline with the chisel (drag along the dotted line, or hold →).
//   Wander off the line and the chisel slips.
// Act 3, the words again: “he wrote upon the tables the words of the covenant, the ten
//   commandments” (34:28). Put the ten words on the tables in order, first to tenth.
// Act 4: Moses comes down, and “the skin of his face shone” (34:29).
//
// CalfLogic (no DOM) is tested in Node (tests/unit/calf.test.js).

const CalfLogic = (() => {
  const CFG = Object.freeze({
    W: 360, H: 480,
    calf: { x: 180, y: 290 }, turns: 7,                 // turns of the grindstone to make powder
    tablet: { x: 180, y: 250, w: 150, h: 220 }, points: 56, reach: 26, slipAt: 48,
    shineTime: 3.5
  });
  const WORDS = [
    'No other gods before me', 'No graven image', 'Not take the LORD’s name in vain', 'Remember the sabbath day',
    'Honour thy father and thy mother', 'Thou shalt not kill', 'Thou shalt not commit adultery', 'Thou shalt not steal',
    'Not bear false witness', 'Thou shalt not covet'
  ];

  // The outline of a table of stone (a rounded top), as points to trace, starting at the bottom left.
  function outline() {
    const T = CFG.tablet, pts = [], x0 = T.x - T.w / 2, x1 = T.x + T.w / 2, y0 = T.y - T.h / 2 + T.w / 2, y1 = T.y + T.h / 2;
    const n = CFG.points, side = Math.round(n * 0.27), arc = n - side * 2 - Math.round(n * 0.18), bottom = n - side * 2 - arc;
    for (let i = 0; i < side; i++) pts.push({ x: x0, y: y1 - (y1 - y0) * i / side });                      // up the left side
    for (let i = 0; i < arc; i++) { const a = Math.PI + Math.PI * i / arc; pts.push({ x: T.x + Math.cos(a) * T.w / 2, y: y0 + Math.sin(a) * T.w / 2 }); }   // over the top
    for (let i = 0; i < side; i++) pts.push({ x: x1, y: y0 + (y1 - y0) * i / side });                      // down the right side
    for (let i = 0; i <= bottom; i++) pts.push({ x: x1 - (x1 - x0) * i / bottom, y: y1 });                 // back along the bottom
    return pts;
  }

  function newState(rng) {
    rng = rng || Math.random;
    return { cfg: CFG, rng, act: 'calf', phase: 'cast', t: 0, actT: 0, score: 0, over: false, won: false,
      turned: 0, ground: 0, lastAngle: null, keyTurns: 0,
      tablet: 0, chisel: 0, slips: 0, path: outline(),
      order: shuffle(WORDS.map((w, i) => i + 1), rng), next: 1, mistakes: 0 };
  }
  function shuffle(a, rng) { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; }

  // ---- act 1 ----
  // Cast down the tables. Returns true the first time.
  function cast(s) {
    if (s.act !== 'calf' || s.phase !== 'cast') return false;
    s.phase = 'broken'; s.actT = 0;
    return true;
  }
  // Turn the grindstone by `da` radians (either way counts). Returns how much of the calf is powder, 0..1.
  function grind(s, da) {
    if (s.act !== 'calf' || s.phase !== 'grind') return s.ground;
    s.turned += Math.min(Math.abs(da), 1.2);           // one wild flick can't do it all
    s.ground = Math.min(1, s.turned / (Math.PI * 2 * CFG.turns));
    if (s.ground >= 1) {
      s.score += 200 + Math.max(0, Math.round((25 - s.actT) * 12));
      s.act = 'hew'; s.actT = 0; s.tablet = 0; s.chisel = 0;
    }
    return s.ground;
  }
  // Grinding by the pointer: the angle of (x, y) around the calf, compared with the last one.
  function grindAt(s, x, y) {
    const a = Math.atan2(y - CFG.calf.y, x - CFG.calf.x);
    if (Math.hypot(x - CFG.calf.x, y - CFG.calf.y) < 20) { s.lastAngle = null; return s.ground; }
    if (s.lastAngle == null) { s.lastAngle = a; return s.ground; }
    let da = a - s.lastAngle;
    if (da > Math.PI) da -= Math.PI * 2; else if (da < -Math.PI) da += Math.PI * 2;
    s.lastAngle = a;
    return grind(s, da);
  }
  function grindKey(s, dir) {                          // ← and → in turn: each change of hand is a quarter turn
    if (s.lastKey === dir) return s.ground;
    s.lastKey = dir;
    return grind(s, Math.PI / 2);
  }

  // ---- act 2 ----
  // Move the chisel toward (x, y). Returns 'cut' (it moved on), 'slip' (wandered off the line), or null.
  function carve(s, x, y) {
    if (s.act !== 'hew') return null;
    const P = s.path;
    for (let k = Math.min(P.length - 1, s.chisel + 4); k > s.chisel; k--) {
      if (Math.hypot(P[k].x - x, P[k].y - y) < CFG.reach) { s.chisel = k; s.score += 3; return finishLine(s) || 'cut'; }
    }
    if (Math.hypot(P[s.chisel].x - x, P[s.chisel].y - y) > CFG.slipAt) { s.slips++; s.score = Math.max(0, s.score - 10); return 'slip'; }
    return null;
  }
  // The keyboard way: one step along the line.
  function carveStep(s) {
    if (s.act !== 'hew') return null;
    s.chisel = Math.min(s.path.length - 1, s.chisel + 1); s.score += 2;
    return finishLine(s) || 'cut';
  }
  function finishLine(s) {
    if (s.chisel < s.path.length - 1) return null;
    s.tablet++;
    s.score += Math.max(0, 150 - s.slips * 15);
    if (s.tablet >= 2) { s.act = 'write'; s.actT = 0; return 'hewn'; }
    s.chisel = 0;
    return 'tablet';
  }

  // ---- act 3 ----
  // Put commandment n (1-10) on the tables. Returns 'ok', 'wrong', 'written' (all ten) or null.
  function write(s, n) {
    if (s.act !== 'write') return null;
    if (n !== s.next) { s.mistakes++; s.score = Math.max(0, s.score - 20); return 'wrong'; }
    s.next++; s.score += 30;
    if (s.next > WORDS.length) {
      s.score += Math.max(0, 300 - s.mistakes * 30) + Math.max(0, Math.round((40 - s.actT) * 5));
      s.act = 'shine'; s.actT = 0;
      return 'written';
    }
    return 'ok';
  }

  // Advance by dt. Events: 'grind' (the tables have shattered: start grinding), 'won'.
  function step(s, dt) {
    const ev = [];
    if (s.over) return ev;
    s.t += dt; s.actT += dt;
    if (s.act === 'calf' && s.phase === 'broken' && s.actT >= 1.6) { s.phase = 'grind'; s.actT = 0; ev.push('grind'); }
    if (s.act === 'shine' && s.actT >= CFG.shineTime) { s.over = true; s.won = true; ev.push('won'); }
    return ev;
  }

  return { CFG, WORDS, outline, newState, cast, grind, grindAt, grindKey, carve, carveStep, write, step };
})();

GameRegistry.register({
  id: 'calf',
  arcade: true,
  title: 'The Golden Calf',
  sub: 'The broken tables, and the new ones (Exodus 32–34)',
  mount(container) {
    const L = CalfLogic, C = L.CFG, W = C.W, H = C.H;
    const HINTS = {
      cast: '<strong>Moses comes down from the mount</strong> with the two tables. Tap (or press Space) to cast them down (Exodus 32:19).',
      grind: '<strong>Grind the calf to powder</strong> (32:20): draw circles round it, or press ← and → in turn.',
      hew: '<strong>Hew two new tables</strong> (34:1): drag the chisel along the dotted line, or hold →. Stay on the line or the chisel slips.',
      write: '<strong>Write the words again</strong> (34:28): tap the ten commandments in order, first to tenth (or Tab to one and press Enter).',
      shine: '“The skin of his face shone” (Exodus 34:29).'
    };
    const hint = document.createElement('p');
    hint.className = 'hint';
    hint.style.margin = '0 0 8px';
    const hud = ArcadeUtil.makeHud();
    const canvas = ArcadeUtil.makeCanvas(W, H, { hidpi: true });
    const ctx = ArcadeUtil.context(canvas);
    const stage = ArcadeUtil.makeStage(canvas);
    const pad = document.createElement('div');
    pad.className = 'gc-words';
    container.appendChild(hint);
    container.appendChild(hud.el);
    container.appendChild(stage);
    container.appendChild(pad);

    let state, overlay, overShown, shown = '', shards = [], dust = [], keys = {}, lastAct = null;
    let best = ArcadeUtil.bestScore('calf');

    function reset() {
      state = L.newState();
      if (overlay) { overlay.remove(); overlay = null; }
      overShown = false; shown = ''; shards = []; dust = []; lastAct = null;
      sync();
    }
    function sync() {
      const s = state, key = s.act === 'calf' ? s.phase === 'grind' ? 'grind' : 'cast' : s.act;
      if (key !== lastAct) {
        lastAct = key;
        hint.innerHTML = HINTS[key];
        buildPad();
      }
      updateHud();
    }
    function buildPad() {
      const s = state;
      pad.innerHTML = '';
      pad.hidden = s.act !== 'write';
      if (s.act !== 'write') return;
      s.order.forEach(n => {
        const b = document.createElement('button');
        b.type = 'button'; b.className = 'gc-word'; b.dataset.n = n;
        b.textContent = L.WORDS[n - 1];
        b.addEventListener('click', () => {
          const r = L.write(state, n);
          if (r === 'wrong') { b.classList.remove('miss'); void b.offsetWidth; b.classList.add('miss'); ArcadeUtil.toast(stage, 'Not yet: which comes first?', 900); }
          if (r === 'ok' || r === 'written') { b.disabled = true; b.classList.add('done'); }
          if (r === 'written') ArcadeUtil.toast(stage, 'All ten words, written again', 1400);
          sync();
        });
        pad.appendChild(b);
      });
    }
    function updateHud() {
      const s = state;
      const k = [s.score, s.act, s.phase, Math.round(s.ground * 20), s.tablet, Math.round(s.chisel / s.path.length * 20), s.next, s.slips].join('|');
      if (k === shown) return;
      shown = k;
      hud.setScore('Score: ' + s.score + '   ⭐ Best: ' + Math.max(best, s.score));
      hud.setStatus(s.act === 'calf' ? (s.phase === 'grind' ? `Powder ${Math.round(s.ground * 100)}%` : 'The calf, and the dancing')
        : s.act === 'hew' ? `Table ${Math.min(2, s.tablet + 1)} of 2 · ${Math.round(s.chisel / (s.path.length - 1) * 100)}%` + (s.slips ? ` · slips ${s.slips}` : '')
          : s.act === 'write' ? `Word ${Math.min(10, s.next)} of 10` : 'Down from the mount');
    }

    function showEnd() {
      const isNewBest = ArcadeUtil.saveScore('calf', state.score);
      if (isNewBest) best = state.score;
      ArcadeUtil.report('calf', 'won');
      overlay = ArcadeUtil.showResult(stage, {
        game: 'The Golden Calf', score: state.score, isNewBest, best,
        title: 'The words of the covenant, written again',
        text: `${state.slips ? state.slips + ' slip' + (state.slips === 1 ? '' : 's') + ' of the chisel' : 'A steady chisel'}, ${state.mistakes ? state.mistakes + ' word' + (state.mistakes === 1 ? '' : 's') + ' out of order' : 'every word in its place'}.`,
        verse: '“The LORD, The LORD God, merciful and gracious, longsuffering, and abundant in goodness and truth” (Exodus 34:6)',
        button: 'Play again', onRestart: reset, celebrate: 'confetti'
      });
    }

    // ---- drawing ----
    function person(x, y, robe, k) {
      ctx.fillStyle = robe; ArcadeUtil.roundRect(ctx, x - 5 * k, y - 2 * k, 10 * k, 14 * k, 4 * k); ctx.fill();
      ctx.fillStyle = '#c99a6b'; ctx.beginPath(); ctx.arc(x, y - 6 * k, 4.5 * k, 0, Math.PI * 2); ctx.fill();
    }
    function calfShape(x, y, k, alpha) {
      ctx.save(); ctx.globalAlpha = alpha; ctx.translate(x, y); ctx.scale(k, k);
      const g = ctx.createLinearGradient(-30, -30, 30, 20); g.addColorStop(0, '#f7dc6f'); g.addColorStop(1, '#c9971f');
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.ellipse(0, 0, 26, 14, 0, 0, Math.PI * 2); ctx.fill();                           // body
      ctx.beginPath(); ctx.ellipse(26, -12, 10, 9, 0.3, 0, Math.PI * 2); ctx.fill();                         // head
      ctx.fillRect(-20, 8, 6, 16); ctx.fillRect(-8, 8, 6, 16); ctx.fillRect(8, 8, 6, 16); ctx.fillRect(18, 8, 6, 16);   // legs
      ctx.strokeStyle = '#e8c547'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(22, -20); ctx.lineTo(18, -30); ctx.moveTo(30, -20); ctx.lineTo(34, -30); ctx.stroke();   // horns
      ctx.restore();
    }
    function tables(x, y, k, broken) {
      ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
      [-14, 14].forEach(dx => {
        ctx.fillStyle = '#9a958c'; ctx.beginPath(); ctx.moveTo(dx - 12, 18); ctx.lineTo(dx - 12, -6); ctx.arc(dx, -6, 12, Math.PI, 0); ctx.lineTo(dx + 12, 18); ctx.closePath(); ctx.fill();
        ctx.fillStyle = 'rgba(40,30,20,0.4)'; for (let i = 0; i < 5; i++) ctx.fillRect(dx - 8, -6 + i * 5, 16, 1.4);
      });
      ctx.restore();
    }

    function drawCalf(now, dt) {
      const s = state;
      const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#d9a066'); g.addColorStop(1, '#e8d2a6');
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = '#8a6a4a'; ctx.beginPath(); ctx.moveTo(-20, 210); ctx.lineTo(110, 30); ctx.lineTo(250, 210); ctx.fill();   // the mount
      ctx.fillStyle = '#d8c294'; ctx.fillRect(0, 200, W, H);
      [[40, 250], [310, 240], [60, 420], [300, 430]].forEach(([x, y]) => { ctx.fillStyle = '#efe4c8'; ctx.beginPath(); ctx.moveTo(x - 22, y + 18); ctx.lineTo(x, y - 14); ctx.lineTo(x + 22, y + 18); ctx.fill(); });
      const grinding = s.phase === 'grind';
      // the altar and the fire
      ctx.fillStyle = '#7d6a54'; ctx.fillRect(C.calf.x - 40, C.calf.y + 22, 80, 22);
      if (grinding) {
        for (let i = 0; i < 7; i++) { const fx = C.calf.x - 30 + i * 10, fh = 18 + Math.sin(now / 90 + i * 1.7) * 8; ctx.fillStyle = i % 2 ? '#f39c12' : '#e74c3c'; ctx.beginPath(); ctx.moveTo(fx - 6, C.calf.y + 24); ctx.quadraticCurveTo(fx, C.calf.y + 24 - fh * 2, fx + 6, C.calf.y + 24); ctx.fill(); }
      }
      calfShape(C.calf.x, C.calf.y, 1.15 * (1 - s.ground * 0.85), 1 - s.ground * 0.7);
      if (grinding && s.ground > 0) {                                     // the powder heap
        ctx.fillStyle = '#e8c547'; ctx.beginPath(); ctx.ellipse(C.calf.x, C.calf.y + 50, 10 + s.ground * 40, 4 + s.ground * 10, 0, Math.PI, 0); ctx.fill();
      }
      if (!grinding) {                                                    // the dancing (32:19)
        const robes = ['#7c3f58', '#3f6a8f', '#5d7a3c', '#a5652e', '#6b5a8a', '#2f6d6a'];
        for (let i = 0; i < 9; i++) { const a = now / (s.phase === 'broken' ? 3000 : 700) + i * Math.PI * 2 / 9; person(C.calf.x + Math.cos(a) * 95, C.calf.y + 20 + Math.sin(a) * 42 - Math.abs(Math.sin(now / 160 + i)) * 4, robes[i % robes.length], 1.4); }
        // Moses on the path, with the tables
        ctx.fillStyle = '#efe6d2'; ArcadeUtil.roundRect(ctx, 150, 140, 16, 28, 6); ctx.fill();
        ctx.fillStyle = '#c99a6b'; ctx.beginPath(); ctx.arc(158, 133, 7, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#ddd'; ctx.beginPath(); ctx.moveTo(152, 136); ctx.lineTo(158, 152); ctx.lineTo(164, 136); ctx.fill();
        if (s.phase === 'cast') tables(180, 140, 1.1);
      } else {
        // the grindstone ring: go round it
        ctx.strokeStyle = 'rgba(90,70,40,0.35)'; ctx.lineWidth = 26; ctx.beginPath(); ctx.arc(C.calf.x, C.calf.y, 100, 0, Math.PI * 2); ctx.stroke();
        ctx.strokeStyle = '#a9793f'; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(C.calf.x, C.calf.y, 100, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * s.ground); ctx.stroke();
        const a = now / 400; ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(C.calf.x + Math.cos(a) * 100, C.calf.y + Math.sin(a) * 100, 7, 0, Math.PI * 2); ctx.fill();
      }
      for (let i = shards.length - 1; i >= 0; i--) {                    // the broken tables
        const p = shards[i]; p.life -= dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 420 * dt; p.r += p.spin * dt;
        if (p.life <= 0) { shards.splice(i, 1); continue; }
        ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.r); ctx.fillStyle = '#9a958c'; ctx.fillRect(-p.s / 2, -p.s / 2, p.s, p.s * 0.7); ctx.restore();
      }
      const lines = s.phase === 'cast' ? ['He saw the calf, and the dancing', '“and he cast the tables out of his hands,', 'and brake them beneath the mount” (32:19)', 'Tap to cast down the tables']
        : s.phase === 'broken' ? ['The tables lie broken'] : ['“And he took the calf which they had made,', 'and burnt it in the fire, and ground it', 'to powder” (32:20). Draw circles round it!'];
      box(lines, 20);
    }

    function box(lines, y) {
      ctx.fillStyle = 'rgba(20,30,45,0.8)'; ArcadeUtil.roundRect(ctx, 16, y, W - 32, 14 + lines.length * 17, 12); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.textAlign = 'center';
      lines.forEach((l, i) => { ctx.font = i === 0 ? 'bold 13px sans-serif' : 'italic 12px serif'; ctx.fillText(l, W / 2, y + 20 + i * 17); });
      ctx.textAlign = 'start';
    }

    function drawHew(now) {
      const s = state, T = C.tablet, P = s.path;
      const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#b9a98f'); g.addColorStop(1, '#8a7c66');
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
      // the rock face
      ctx.fillStyle = '#a59f94'; ArcadeUtil.roundRect(ctx, T.x - T.w / 2 - 34, T.y - T.h / 2 - 30, T.w + 68, T.h + 60, 18); ctx.fill();
      ctx.strokeStyle = 'rgba(60,55,50,0.25)'; ctx.lineWidth = 1;
      for (let i = 0; i < 14; i++) { ctx.beginPath(); ctx.moveTo(T.x - T.w / 2 - 30 + (i * 37) % (T.w + 60), T.y - T.h / 2 - 20 + (i * 53) % (T.h + 40)); ctx.lineTo(T.x - T.w / 2 - 18 + (i * 37) % (T.w + 60), T.y - T.h / 2 - 10 + (i * 53) % (T.h + 40)); ctx.stroke(); }
      // the dotted line still to cut
      ctx.strokeStyle = 'rgba(40,30,20,0.55)'; ctx.lineWidth = 2; ctx.setLineDash([4, 6]);
      ctx.beginPath(); P.forEach((p, i) => (i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y))); ctx.stroke(); ctx.setLineDash([]);
      // what's cut so far
      ctx.strokeStyle = '#3a2f24'; ctx.lineWidth = 5; ctx.lineCap = 'round';
      ctx.beginPath(); for (let i = 0; i <= s.chisel; i++) (i ? ctx.lineTo(P[i].x, P[i].y) : ctx.moveTo(P[i].x, P[i].y)); ctx.stroke();
      // where to go next, and the chisel
      for (let k = s.chisel + 1; k <= Math.min(P.length - 1, s.chisel + 4); k++) { ctx.fillStyle = `rgba(255,236,150,${0.9 - (k - s.chisel) * 0.18})`; ctx.beginPath(); ctx.arc(P[k].x, P[k].y, 5, 0, Math.PI * 2); ctx.fill(); }
      const c = P[s.chisel];
      ctx.save(); ctx.translate(c.x, c.y); ctx.rotate(-0.6);
      ctx.fillStyle = '#5a4a3a'; ctx.fillRect(-3, -30, 6, 22); ctx.fillStyle = '#c8d0d8'; ctx.beginPath(); ctx.moveTo(-4, -8); ctx.lineTo(4, -8); ctx.lineTo(0, 2); ctx.fill();
      ctx.restore();
      if (s.tablet === 1) tables(56, 430, 1.3);                           // the first one, done
      box(['Hew thee two tables of stone', '“like unto the first” (Exodus 34:1)'], 14);
    }

    function drawWrite(now) {
      const s = state;
      const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#3a3f5a'); g.addColorStop(1, '#8a7c66');
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = 'rgba(255,255,255,0.08)'; ctx.beginPath(); ctx.arc(W / 2, 40, 120, 0, Math.PI * 2); ctx.fill();     // the glory on the mount
      [[100, 5, 0], [260, 5, 5]].forEach(([cx, n, off]) => {
        const x0 = cx - 72, y0 = 120, w = 144, h = 300;
        ctx.fillStyle = '#b7b1a5'; ctx.beginPath(); ctx.moveTo(x0, y0 + h); ctx.lineTo(x0, y0 + 60); ctx.arc(cx, y0 + 60, 72, Math.PI, 0); ctx.lineTo(x0 + w, y0 + h); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = '#8f897d'; ctx.lineWidth = 3; ctx.stroke();
        for (let i = 0; i < n; i++) {
          const num = off + i + 1, y = y0 + 70 + i * 48, done = num < s.next;
          ctx.fillStyle = done ? '#3a2f24' : 'rgba(60,50,40,0.25)';
          ctx.font = 'bold 14px serif'; ctx.textAlign = 'center';
          ctx.fillText(['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X'][num - 1], cx, y);
          if (done) { ctx.font = '10px serif'; wrap(L.WORDS[num - 1], cx, y + 14, 120); }
          ctx.textAlign = 'start';
        }
      });
      box(['“He wrote upon the tables the words of the', 'covenant, the ten commandments” (34:28)'], 20);
    }
    function wrap(text, x, y, w) {
      const words = text.split(' '); let line = '', yy = y;
      words.forEach(wd => { const t = line ? line + ' ' + wd : wd; if (ctx.measureText(t).width > w) { ctx.fillText(line, x, yy); line = wd; yy += 11; } else line = t; });
      if (line) ctx.fillText(line, x, yy);
    }

    function drawShine(now) {
      const s = state, k = Math.min(1, s.actT / 2);
      const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#f2c48a'); g.addColorStop(1, '#e8d2a6');
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = '#8a6a4a'; ctx.beginPath(); ctx.moveTo(-40, 330); ctx.lineTo(160, 60); ctx.lineTo(380, 330); ctx.fill();
      ctx.fillStyle = '#d8c294'; ctx.fillRect(0, 320, W, H);
      const mx = 160 + k * 30, my = 170 + k * 120;
      ctx.strokeStyle = `rgba(255,240,170,${0.4 + Math.sin(now / 200) * 0.2})`; ctx.lineWidth = 3;          // his face shone
      for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; ctx.beginPath(); ctx.moveTo(mx + Math.cos(a) * 12, my - 14 + Math.sin(a) * 12); ctx.lineTo(mx + Math.cos(a) * 28, my - 14 + Math.sin(a) * 28); ctx.stroke(); }
      ctx.fillStyle = '#efe6d2'; ArcadeUtil.roundRect(ctx, mx - 9, my - 6, 18, 30, 6); ctx.fill();
      ctx.fillStyle = '#c99a6b'; ctx.beginPath(); ctx.arc(mx, my - 14, 8, 0, Math.PI * 2); ctx.fill();
      tables(mx + 22, my + 4, 0.9);
      box(['Moses came down from mount Sinai', '“the skin of his face shone” (Exodus 34:29)'], 380);
    }

    function draw(now, dt) {
      const a = state.act;
      if (a === 'calf') drawCalf(now, dt); else if (a === 'hew') drawHew(now); else if (a === 'write') drawWrite(now); else drawShine(now);
      for (let i = dust.length - 1; i >= 0; i--) {
        const p = dust[i]; p.life -= dt; p.x += p.vx * dt; p.y += p.vy * dt;
        if (p.life <= 0) { dust.splice(i, 1); continue; }
        ctx.fillStyle = p.c; ctx.globalAlpha = Math.min(1, p.life * 2); ctx.fillRect(p.x, p.y, 3, 3); ctx.globalAlpha = 1;
      }
    }
    const puff = (x, y, c) => { for (let i = 0; i < 6; i++) dust.push({ x, y, vx: (Math.random() - 0.5) * 80, vy: -Math.random() * 60, life: 0.5, c }); };

    // ---- input ----
    function doCast() {
      if (!L.cast(state)) return;
      for (let i = 0; i < 18; i++) shards.push({ x: 180, y: 140, vx: (Math.random() - 0.5) * 220, vy: -Math.random() * 160, s: 6 + Math.random() * 10, r: 0, spin: (Math.random() - 0.5) * 10, life: 1.5 });
      if (navigator.vibrate) { try { navigator.vibrate(80); } catch (e) { /* not supported */ } }
      sync();
    }
    let dragging = false;
    const unbindPointer = ArcadeUtil.bindPointer(canvas, {
      onDown: p => {
        const s = state;
        if (s.act === 'calf' && s.phase === 'cast') { doCast(); return; }
        dragging = true;
        if (s.act === 'calf') { s.lastAngle = null; L.grindAt(s, p.x, p.y); }
        else if (s.act === 'hew') L.carve(s, p.x, p.y);
      },
      onMove: p => {
        if (!dragging || !p) return;
        const s = state, before = s.act;
        if (s.act === 'calf') { L.grindAt(s, p.x, p.y); if (Math.random() < 0.3) puff(C.calf.x + (Math.random() - 0.5) * 40, C.calf.y + 30, '#e8c547'); }
        else if (s.act === 'hew') { const r = L.carve(s, p.x, p.y); outcome(r); if (r === 'cut' && Math.random() < 0.4) puff(p.x, p.y, '#cfc9bd'); }
        if (s.act !== before) { dragging = false; afterAct(before); }
        sync();
      },
      onUp: () => { dragging = false; state.lastAngle = null; }
    });
    function outcome(r) {
      if (r === 'slip') ArcadeUtil.toast(stage, 'The chisel slipped! Back to the line.', 900);
      if (r === 'tablet') ArcadeUtil.toast(stage, 'One table hewn. Now the second.', 1300);
    }
    function afterAct(before) {
      if (before === 'calf') ArcadeUtil.verseCard(stage, { kicker: 'Ground to powder', title: 'Two new tables', verse: { text: 'Hew thee two tables of stone like unto the first: and I will write upon these tables the words that were in the first tables, which thou brakest', ref: 'Exodus 34:1' }, note: 'Trace the outline with the chisel.' });
      if (before === 'hew') ArcadeUtil.verseCard(stage, { kicker: 'Two tables of stone', title: 'Up the mount again', verse: { text: 'Moses rose up early in the morning, and went up unto mount Sinai, as the LORD had commanded him, and took in his hand the two tables of stone', ref: 'Exodus 34:4' }, note: 'Put the ten commandments in order.' });
    }
    function onKey(e) {
      if (ArcadeUtil.typingInField(e)) return;
      if (e.target && e.target.tagName === 'BUTTON' && (e.key === ' ' || e.key === 'Enter')) return;
      const s = state, before = s.act;
      if (s.act === 'calf' && s.phase === 'cast' && (e.key === ' ' || e.key === 'Enter')) { e.preventDefault(); doCast(); return; }
      if (s.act === 'calf' && s.phase === 'grind' && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) { e.preventDefault(); if (!e.repeat) L.grindKey(s, e.key); }
      if (s.act === 'hew' && e.key === 'ArrowRight') { e.preventDefault(); outcome(L.carveStep(s)); }
      if (s.act !== before) afterAct(before);
      sync();
    }
    window.addEventListener('keydown', onKey);

    reset();
    const unfit = ArcadeUtil.autoFit(canvas, container);
    const stopLoop = ArcadeUtil.loop((dt, now) => {
      const ev = L.step(state, dt);
      if (ev.length) sync();
      if (state.over && !overShown) { overShown = true; setTimeout(() => { if (state.over && !overlay) showEnd(); }, 300); }
      draw(now, dt);
    });

    return {
      unmount() { stopLoop(); unbindPointer(); unfit(); window.removeEventListener('keydown', onKey); },
      _state: () => state
    };
  }
});
