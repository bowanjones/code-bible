// noah.js
// "Noah's Ark": gather the animals two by two before the rain, then send out the dove.
// “There went in two and two unto Noah into the ark, the male and the female, as God had
// commanded Noah.” (Genesis 7:9) “And, lo, in her mouth was an olive leaf pluckt off: so Noah knew
// that the waters were abated from off the earth.” (Genesis 8:11)
//
// Part 1, two by two: animals wander the meadow by the ark. Tap one, then tap its partner (the
// same kind), and the pair walks up the ramp into the ark. A mismatched tap just lets go. The rain
// clouds are gathering: the quicker you load the ark, the more points.
// Part 2, the dove: after the flood, the waters go down. Send the dove out (drag, or the arrow
// keys, to fly her) to the olive tree on the first hilltop to appear, pluck a leaf, and bring it
// back to Noah at the ark's window. Then the ark rests and the rainbow comes out (Genesis 9:13).
//
// NoahLogic (no DOM) is tested in Node (tests/unit/noah.test.js).

const NoahLogic = (() => {
  const CFG = Object.freeze({
    W: 360, H: 480,
    meadow: { x0: 18, y0: 170, x1: 250, y1: 455 },
    door: { x: 296, y: 300 },             // the foot of the ramp
    pairs: 8, rainTime: 70, tapR: 24,
    doveSpeed: 150, doveTime: 45, leafR: 22, windowR: 26,
    ark2: { x: 70, y: 300 },              // where the ark floats in part 2
    tree: { x: 285, y: 250 }
  });
  const KINDS = ['\u{1F981}', '\u{1F418}', '\u{1F992}', '\u{1F411}', '\u{1F42A}', '\u{1F407}', '\u{1F404}', '\u{1F40E}', '\u{1F98A}', '\u{1F43B}', '\u{1F422}', '\u{1F98C}'];
  const NAMES = ['lions', 'elephants', 'giraffes', 'sheep', 'camels', 'rabbits', 'cattle', 'horses', 'foxes', 'bears', 'tortoises', 'deer'];

  function newState(rng) {
    rng = rng || Math.random;
    const order = KINDS.map((k, i) => i).sort(() => rng() - 0.5).slice(0, CFG.pairs);
    const M = CFG.meadow, animals = [];
    let id = 1;
    order.forEach(k => {
      for (let j = 0; j < 2; j++) {
        let x, y, tries = 0;
        do { x = M.x0 + 14 + rng() * (M.x1 - M.x0 - 28); y = M.y0 + 14 + rng() * (M.y1 - M.y0 - 28); tries++; }
        while (tries < 40 && animals.some(a => Math.hypot(a.x - x, a.y - y) < 40));
        const ang = rng() * Math.PI * 2;
        animals.push({ id: id++, k, x, y, vx: Math.cos(ang) * 12, vy: Math.sin(ang) * 12, state: 'roam', turn: rng() * 3 });
      }
    });
    return {
      cfg: CFG, rng, phase: 'pairs', animals, selected: null, aboard: 0, mistakes: 0,
      rain: 0, t: 0, score: 0, over: false, flood: 0,
      dove: null, water: 1, leaf: false, doveT: 0, steer: null, started: false
    };
  }

  const animalAt = (s, x, y) => {
    let best = null, bd = CFG.tapR;
    s.animals.forEach(a => { if (a.state !== 'roam') return; const d = Math.hypot(a.x - x, a.y - y); if (d < bd) { bd = d; best = a; } });
    return best;
  };

  // Tap an animal. Returns 'select', 'deselect', 'pair' or 'wrong' (or null for empty grass).
  function tap(s, x, y) {
    if (s.phase !== 'pairs') return null;
    s.started = true;
    const a = animalAt(s, x, y);
    if (!a) return null;
    return pick(s, a.id);
  }
  function pick(s, id) {
    if (s.phase !== 'pairs') return null;
    s.started = true;
    const a = s.animals.find(x => x.id === id && x.state === 'roam');
    if (!a) return null;
    if (s.selected == null) { s.selected = a.id; return 'select'; }
    if (s.selected === a.id) { s.selected = null; return 'deselect'; }
    const b = s.animals.find(x => x.id === s.selected);
    s.selected = null;
    if (b.k !== a.k) { s.mistakes++; return 'wrong'; }
    [a, b].forEach((x, i) => { x.state = 'boarding'; x.delay = i * 0.25; });
    s.score += 100 + Math.max(0, Math.round((CFG.rainTime - s.rain) * 2));
    return 'pair';
  }

  // Part 2: steer the dove toward (x, y) (null to stop), or by keys with a direction.
  function steer(s, x, y) { s.steer = x == null ? null : { x, y }; }

  function startDove(s) {
    s.phase = 'dove';
    s.dove = { x: CFG.ark2.x + 20, y: CFG.ark2.y - 50, vx: 0, vy: 0, flap: 0 };
    s.water = 1; s.leaf = false; s.doveT = 0;
  }

  // How high the hilltop with the olive tree stands above the water, 0..1 (it needs ~0.35 to show).
  const treeUp = s => Math.max(0, Math.min(1, (1 - s.water) * 1.6));

  // Advance by dt seconds. Events: 'aboard', 'all-aboard', 'rain', 'leaf', 'home', 'late'.
  function step(s, dt) {
    const ev = [];
    if (s.over) return ev;
    s.t += dt;
    const M = CFG.meadow;
    if (s.phase === 'pairs') {
      if (s.started) {
        const before = s.rain;
        s.rain = Math.min(CFG.rainTime, s.rain + dt);
        if (before < CFG.rainTime && s.rain >= CFG.rainTime) {          // the rain begins: Noah's family hurries the rest in
          ev.push('rain');
          s.animals.forEach((a, i) => { if (a.state === 'roam') { a.state = 'boarding'; a.delay = i * 0.05; a.late = true; } });
          s.selected = null;
        }
      }
      s.animals.forEach(a => {
        if (a.state === 'roam') {
          a.turn -= dt;
          if (a.turn <= 0) { const ang = s.rng() * Math.PI * 2, sp = 8 + s.rng() * 10; a.vx = Math.cos(ang) * sp; a.vy = Math.sin(ang) * sp; a.turn = 1.5 + s.rng() * 2.5; }
          if (s.selected === a.id) return;                              // the chosen one waits for its partner
          a.x += a.vx * dt; a.y += a.vy * dt;
          if (a.x < M.x0 + 12 || a.x > M.x1 - 12) { a.vx *= -1; a.x = Math.max(M.x0 + 12, Math.min(M.x1 - 12, a.x)); }
          if (a.y < M.y0 + 12 || a.y > M.y1 - 12) { a.vy *= -1; a.y = Math.max(M.y0 + 12, Math.min(M.y1 - 12, a.y)); }
        } else if (a.state === 'boarding') {
          if (a.delay > 0) { a.delay -= dt; return; }
          const tx = CFG.door.x, ty = CFG.door.y, d = Math.hypot(tx - a.x, ty - a.y), v = (a.late ? 160 : 110) * dt;
          if (d <= v) { a.state = 'aboard'; s.aboard++; ev.push('aboard'); }
          else { a.x += (tx - a.x) / d * v; a.y += (ty - a.y) / d * v; }
        }
      });
      if (s.aboard === s.animals.length) {
        s.phase = 'flood'; s.flood = 0;
        if (s.rain < CFG.rainTime) s.score += Math.round((CFG.rainTime - s.rain) * 10) + Math.max(0, 200 - s.mistakes * 25);
        ev.push('all-aboard');
      }
    } else if (s.phase === 'flood') {
      s.flood += dt;
      if (s.flood >= 3.2) startDove(s);
    } else if (s.phase === 'dove') {
      s.doveT += dt;
      s.water = Math.max(0, 1 - s.doveT / 14);                          // the waters go down (Genesis 8:3)
      const d = s.dove;
      if (s.steer) {
        const dx = s.steer.x - d.x, dy = s.steer.y - d.y, dist = Math.hypot(dx, dy);
        if (dist > 2) { const v = Math.min(dist / dt, CFG.doveSpeed); d.vx = dx / dist * v; d.vy = dy / dist * v; } else { d.vx = d.vy = 0; }
      } else { d.vx *= 0.9; d.vy *= 0.9; }
      d.x = Math.max(10, Math.min(CFG.W - 10, d.x + d.vx * dt));
      d.y = Math.max(20, Math.min(CFG.H - 120, d.y + d.vy * dt));
      d.flap += dt * (Math.hypot(d.vx, d.vy) > 10 ? 14 : 6);
      const T = CFG.tree;
      if (!s.leaf && treeUp(s) > 0.35 && Math.hypot(d.x - T.x, d.y - (T.y - 12)) < CFG.leafR) { s.leaf = true; s.score += 300; ev.push('leaf'); }
      const win = { x: CFG.ark2.x + 6, y: CFG.ark2.y - 44 };
      if (s.leaf && Math.hypot(d.x - win.x, d.y - win.y) < CFG.windowR) {
        s.score += Math.max(0, Math.round((CFG.doveTime - s.doveT) * 20));
        s.phase = 'done'; s.over = true; ev.push('home');
      } else if (s.doveT >= CFG.doveTime) {
        // even a slow dove gets home in the evening (Genesis 8:11)
        s.phase = 'done'; s.over = true; ev.push('late');
      }
    }
    return ev;
  }

  return { CFG, KINDS, NAMES, newState, tap, pick, steer, step, treeUp, animalAt, startDove };
})();

GameRegistry.register({
  id: 'noah',
  title: "Noah's Ark",
  sub: 'Two by two, then the dove',
  mount(container) {
    const L = NoahLogic, C = L.CFG, W = C.W, H = C.H;

    const hint = document.createElement('p');
    hint.className = 'hint';
    hint.style.margin = '0 0 8px';
    hint.innerHTML = '<strong>Tap an animal, then its partner</strong>, to send them into the ark two by two before the rain (Genesis 7:9).';

    const hud = ArcadeUtil.makeHud();
    const canvas = ArcadeUtil.makeCanvas(W, H, { hidpi: true });
    const ctx = ArcadeUtil.context(canvas);
    const stage = ArcadeUtil.makeStage(canvas);
    container.appendChild(hint);
    container.appendChild(hud.el);
    container.appendChild(stage);

    let state, overlay, overShown, shown = '', drops = [], sparkles = [], buzz = null, keys = {};
    let best = ArcadeUtil.bestScore('noah');

    function reset() {
      state = L.newState();
      if (overlay) { overlay.remove(); overlay = null; }
      overShown = false; shown = ''; drops = []; sparkles = []; buzz = null;
      hint.innerHTML = '<strong>Tap an animal, then its partner</strong>, to send them into the ark two by two before the rain (Genesis 7:9).';
      updateHud();
    }

    function updateHud() {
      const s = state;
      const key = [s.score, s.aboard, s.phase, s.leaf, Math.ceil(C.rainTime - s.rain)].join('|');
      if (key === shown) return;
      shown = key;
      hud.setScore('Score: ' + s.score + '   ⭐ Best: ' + Math.max(best, s.score));
      hud.setStatus(s.phase === 'pairs' ? `\u{1F43E} ${s.aboard / 2} of ${C.pairs} pairs   ☁️ ${Math.ceil(C.rainTime - s.rain)}s`
        : s.phase === 'flood' ? 'The LORD shut him in' : s.phase === 'dove' ? (s.leaf ? 'Back to the ark!' : 'Find the olive tree') : 'Dry land!');
    }

    function showEnd() {
      const isNewBest = ArcadeUtil.saveScore('noah', state.score);
      if (isNewBest) best = state.score;
      overlay = ArcadeUtil.showResult(stage, {
        game: "Noah's Ark", score: state.score, isNewBest, best,
        title: state.leaf ? 'The dove brought back an olive leaf!' : 'The dove came home in the evening.',
        text: `All ${C.pairs} pairs were safe in the ark` + (state.mistakes ? ` (${state.mistakes} mix-up${state.mistakes === 1 ? '' : 's'})` : '') + '. And God set His bow in the cloud.',
        verse: '“I do set my bow in the cloud, and it shall be for a token of a covenant between me and the earth.” (Genesis 9:13)',
        button: 'Play again', onRestart: reset,
        celebrate: 'confetti'
      });
    }

    // ---- drawing ----
    function emoji(ch, x, y, size, flip) {
      ctx.save(); ctx.translate(x, y); if (flip) ctx.scale(-1, 1);
      ctx.font = `${size}px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillStyle = '#000'; ctx.globalAlpha = 1;            // emoji take the fill's opacity, so make it solid
      ctx.fillText(ch, 0, 0); ctx.restore();
    }

    function drawArkOnLand(now) {
      const x = 268, y = 236;
      // the ramp
      ctx.fillStyle = '#8a6236'; ctx.beginPath(); ctx.moveTo(C.door.x - 24, C.door.y + 10); ctx.lineTo(x + 6, y + 26); ctx.lineTo(x + 30, y + 26); ctx.lineTo(C.door.x + 14, C.door.y + 10); ctx.fill();
      ctx.strokeStyle = 'rgba(60,40,20,0.4)'; ctx.lineWidth = 1;
      for (let i = 1; i < 6; i++) { const k = i / 6; ctx.beginPath(); ctx.moveTo(C.door.x - 24 + (x + 6 - C.door.x + 24) * k, C.door.y + 10 + (y + 26 - C.door.y - 10) * k); ctx.lineTo(C.door.x + 14 + (x + 30 - C.door.x - 14) * k, C.door.y + 10 + (y + 26 - C.door.y - 10) * k); ctx.stroke(); }
      drawArk(x - 60, y - 90, 1, now);
    }

    function drawArk(x, y, k, now, floating) {
      ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
      if (floating) ctx.rotate(Math.sin(now / 900) * 0.03);
      const hull = ctx.createLinearGradient(0, 60, 0, 120);
      hull.addColorStop(0, '#8a5a2e'); hull.addColorStop(1, '#5c3a1c');
      ctx.fillStyle = hull;
      ctx.beginPath(); ctx.moveTo(-10, 60); ctx.lineTo(140, 60); ctx.quadraticCurveTo(136, 112, 112, 120); ctx.lineTo(18, 120); ctx.quadraticCurveTo(-6, 112, -10, 60); ctx.fill();
      ctx.strokeStyle = 'rgba(30,18,8,0.35)'; ctx.lineWidth = 1.5;
      for (let yy = 72; yy < 120; yy += 10) { ctx.beginPath(); ctx.moveTo(-6, yy); ctx.lineTo(136, yy); ctx.stroke(); }     // planks of gopher wood (6:14)
      ctx.fillStyle = '#a7743e'; ctx.fillRect(20, 26, 96, 36);                                                                 // the house on deck
      ctx.fillStyle = '#7a4f26'; ctx.beginPath(); ctx.moveTo(12, 28); ctx.lineTo(68, 2); ctx.lineTo(124, 28); ctx.fill();        // its roof
      ctx.fillStyle = '#3a2614'; ctx.fillRect(36, 36, 14, 12); ctx.fillRect(86, 36, 14, 12);                                    // windows
      if (!floating) { ctx.fillStyle = '#2e1d0f'; ArcadeUtil.roundRect(ctx, 98, 76, 22, 30, 4); ctx.fill(); }                  // the open door
      ctx.restore();
    }

    function partOne(now, dt) {
      const s = state;
      // sky darkening as the rain comes
      const k = s.rain / C.rainTime;
      const sky = ctx.createLinearGradient(0, 0, 0, 200);
      sky.addColorStop(0, `rgb(${Math.round(150 - k * 70)},${Math.round(196 - k * 90)},${Math.round(226 - k * 90)})`);
      sky.addColorStop(1, `rgb(${Math.round(226 - k * 80)},${Math.round(236 - k * 80)},${Math.round(220 - k * 70)})`);
      ctx.fillStyle = sky; ctx.fillRect(0, 0, W, H);
      // clouds gathering from the left
      for (let i = 0; i < 5; i++) {
        const cx = -60 + k * 220 + i * 70 + Math.sin(now / 2000 + i) * 6, cy = 40 + (i % 2) * 22;
        ctx.fillStyle = `rgba(${90 - k * 30},${100 - k * 30},${115 - k * 30},${0.35 + k * 0.5})`;
        ctx.beginPath(); ctx.ellipse(cx, cy, 46, 18, 0, 0, Math.PI * 2); ctx.ellipse(cx + 30, cy - 10, 30, 16, 0, 0, Math.PI * 2); ctx.fill();
      }
      // the hills and meadow
      ctx.fillStyle = '#9fbd6c'; ctx.beginPath(); ctx.moveTo(0, 190); ctx.quadraticCurveTo(120, 140, 240, 180); ctx.quadraticCurveTo(310, 160, W, 176); ctx.lineTo(W, H); ctx.lineTo(0, H); ctx.fill();
      ctx.fillStyle = '#b3cf7f'; ctx.fillRect(0, 200, W, H);
      ctx.fillStyle = 'rgba(90,120,50,0.25)';
      for (let i = 0; i < 40; i++) { const x = (i * 53) % W, y = 210 + (i * 37) % 260; ctx.fillRect(x, y, 2, 6); ctx.fillRect(x + 3, y + 1, 2, 5); }
      drawArkOnLand(now);
      // Noah at the door
      ctx.fillStyle = '#efe6d2'; ArcadeUtil.roundRect(ctx, 320, 276, 14, 22, 5); ctx.fill();
      ctx.fillStyle = '#c99a6b'; ctx.beginPath(); ctx.arc(327, 270, 6, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#ddd'; ctx.beginPath(); ctx.moveTo(322, 272); ctx.lineTo(327, 284); ctx.lineTo(332, 272); ctx.fill();
      // animals (boarding ones walk up the ramp)
      s.animals.slice().sort((a, b) => a.y - b.y).forEach(a => {
        if (a.state === 'aboard') return;
        const sel = s.selected === a.id;
        const bob = Math.abs(Math.sin(now / 160 + a.id)) * 2;
        if (sel) {
          ctx.fillStyle = 'rgba(255,236,150,0.65)'; ctx.beginPath(); ctx.arc(a.x, a.y, 22, 0, Math.PI * 2); ctx.fill();
          ctx.strokeStyle = '#d6a53a'; ctx.lineWidth = 2.5; ctx.stroke();
        }
        ctx.fillStyle = 'rgba(0,0,0,0.15)'; ctx.beginPath(); ctx.ellipse(a.x, a.y + 13, 12, 3.5, 0, 0, Math.PI * 2); ctx.fill();
        emoji(L.KINDS[a.k], a.x, a.y - bob, sel ? 32 : 28, (a.state === 'boarding' ? 1 : a.vx) > 0);
      });
      if (buzz) {
        buzz.life -= dt;
        if (buzz.life <= 0) buzz = null;
        else { ctx.fillStyle = `rgba(192,57,43,${buzz.life * 2})`; ctx.font = 'bold 13px sans-serif'; ctx.textAlign = 'center'; ctx.fillText('Not a pair!', buzz.x, buzz.y - 26 - (0.6 - buzz.life) * 20); ctx.textAlign = 'start'; }
      }
      // rain once it starts
      if (s.rain >= C.rainTime) for (let i = 0; i < 4; i++) drops.push({ x: Math.random() * W, y: -10, v: 380 + Math.random() * 120 });
      // the rain meter
      ctx.fillStyle = 'rgba(0,0,0,0.25)'; ArcadeUtil.roundRect(ctx, 12, 10, W - 24, 8, 4); ctx.fill();
      ctx.fillStyle = k > 0.8 ? '#5b7fa8' : '#9fc0dd'; ArcadeUtil.roundRect(ctx, 12, 10, Math.max(8, (W - 24) * k), 8, 4); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.font = 'bold 10px sans-serif'; ctx.fillText('☁️ the rain is coming', 16, 32);
      if (!s.started) {
        ctx.fillStyle = 'rgba(20,30,45,0.78)'; ArcadeUtil.roundRect(ctx, W / 2 - 130, 96, 260, 52, 12); ctx.fill();
        ctx.fillStyle = '#fff'; ctx.font = 'bold 14px sans-serif'; ctx.textAlign = 'center';
        ctx.fillText('Tap an animal, then its partner', W / 2, 118);
        ctx.font = '12px sans-serif'; ctx.fillText('Two by two into the ark!', W / 2, 136); ctx.textAlign = 'start';
      }
    }

    function sea(now, level) {
      const top = 300 + (1 - level) * 70;
      const g = ctx.createLinearGradient(0, top, 0, H);
      g.addColorStop(0, '#3f7fae'); g.addColorStop(1, '#1f4f78');
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.moveTo(0, top);
      for (let x = 0; x <= W; x += 12) ctx.lineTo(x, top + Math.sin(now / 400 + x / 30) * 4);
      ctx.lineTo(W, H); ctx.lineTo(0, H); ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = 1.5;
      for (let i = 0; i < 6; i++) { const x = (i * 71 + now / 30) % (W + 40) - 20, y = top + 22 + (i % 3) * 30; ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + 8, y - 4, x + 16, y); ctx.stroke(); }
      return top;
    }

    function partTwo(now, dt) {
      const s = state;
      const flooding = s.phase === 'flood';
      const sky = ctx.createLinearGradient(0, 0, 0, 300);
      if (flooding) { sky.addColorStop(0, '#46546a'); sky.addColorStop(1, '#7d8a98'); }
      else { sky.addColorStop(0, '#8fc3e3'); sky.addColorStop(1, '#e8f1ea'); }
      ctx.fillStyle = sky; ctx.fillRect(0, 0, W, H);
      if (flooding) for (let i = 0; i < 6; i++) drops.push({ x: Math.random() * W, y: -10, v: 420 + Math.random() * 140 });
      // the hilltop with its olive tree, rising as the waters go down
      const up = L.treeUp(s), T = C.tree, base = 300 + 70 - (1 - s.water) * 0;
      if (s.phase === 'dove' || s.phase === 'done') {
        const hy = base - up * 90;
        ctx.fillStyle = '#7f9a5a'; ctx.beginPath(); ctx.moveTo(T.x - 70, base + 40); ctx.quadraticCurveTo(T.x, hy - 10, T.x + 80, base + 40); ctx.fill();
        if (up > 0.35) {
          ctx.strokeStyle = '#6b4a2a'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(T.x, hy + 2); ctx.lineTo(T.x, T.y - 2); ctx.stroke();
          ctx.fillStyle = '#6d8d4a'; ctx.beginPath(); ctx.arc(T.x - 8, T.y - 12, 10, 0, Math.PI * 2); ctx.arc(T.x + 8, T.y - 14, 11, 0, Math.PI * 2); ctx.arc(T.x, T.y - 22, 9, 0, Math.PI * 2); ctx.fill();
          if (!s.leaf) { ctx.strokeStyle = `rgba(255,236,150,${0.5 + Math.sin(now / 200) * 0.3})`; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(T.x, T.y - 14, C.leafR, 0, Math.PI * 2); ctx.stroke(); }
        }
        // the mountains of Ararat far off, as the end comes
        if (s.phase === 'done') { ctx.fillStyle = '#93a4b4'; ctx.beginPath(); ctx.moveTo(150, 330); ctx.lineTo(200, 250); ctx.lineTo(250, 330); ctx.fill(); }
      }
      const top = sea(now, flooding ? 1 : s.water);
      drawArk(C.ark2.x - 70, top - 112, 1, now, true);
      // the dove
      if (s.dove) {
        const d = s.dove, w = Math.sin(d.flap) * 6;
        ctx.save(); ctx.translate(d.x, d.y); if (d.vx < -5) ctx.scale(-1, 1);
        ctx.fillStyle = '#fbfbf7'; ctx.beginPath(); ctx.ellipse(0, 0, 11, 6, 0, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(10, -3, 4.5, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#e0a020'; ctx.beginPath(); ctx.moveTo(14, -3); ctx.lineTo(18, -2); ctx.lineTo(14, -1); ctx.fill();
        ctx.fillStyle = '#e8e8e0'; ctx.beginPath(); ctx.moveTo(-2, -2); ctx.lineTo(-8, -12 - w); ctx.lineTo(4, -3); ctx.fill();
        ctx.fillStyle = '#222'; ctx.fillRect(11, -4.5, 1.6, 1.6);
        if (s.leaf) { ctx.fillStyle = '#5f8a3c'; ctx.beginPath(); ctx.ellipse(19, 0, 5, 2.2, 0.4, 0, Math.PI * 2); ctx.fill(); }
        ctx.restore();
        if (s.leaf && s.phase === 'dove') {                  // the window to fly home to
          const wx = C.ark2.x + 6, wy = C.ark2.y - 44;
          ctx.strokeStyle = `rgba(255,236,150,${0.5 + Math.sin(now / 200) * 0.3})`; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(wx, wy, C.windowR, 0, Math.PI * 2); ctx.stroke();
        }
      }
      if (s.phase === 'done') {                              // the bow in the cloud
        const cols = ['#e74c3c', '#f39c12', '#f1c40f', '#2ecc71', '#3498db', '#6c5ce7'];
        cols.forEach((c, i) => { ctx.strokeStyle = c; ctx.globalAlpha = 0.6; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(W / 2, 330, 170 - i * 6, Math.PI, 0); ctx.stroke(); });
        ctx.globalAlpha = 1;
      }
      if (s.phase === 'dove') {
        const k = Math.max(0, 1 - s.doveT / C.doveTime);
        ctx.fillStyle = 'rgba(0,0,0,0.2)'; ArcadeUtil.roundRect(ctx, 12, 10, W - 24, 8, 4); ctx.fill();
        ctx.fillStyle = '#e5b53a'; ArcadeUtil.roundRect(ctx, 12, 10, Math.max(8, (W - 24) * k), 8, 4); ctx.fill();
        if (s.doveT < 4) {
          ctx.fillStyle = 'rgba(20,30,45,0.75)'; ArcadeUtil.roundRect(ctx, W / 2 - 140, 40, 280, 52, 12); ctx.fill();
          ctx.fillStyle = '#fff'; ctx.font = 'bold 13.5px sans-serif'; ctx.textAlign = 'center';
          ctx.fillText('Drag to fly the dove (or use the arrows)', W / 2, 62);
          ctx.font = '12px sans-serif'; ctx.fillText('Wait for the olive tree to appear, then fetch a leaf', W / 2, 80); ctx.textAlign = 'start';
        }
      }
      if (flooding) {
        ctx.fillStyle = 'rgba(20,30,45,0.75)'; ArcadeUtil.roundRect(ctx, W / 2 - 140, 60, 280, 52, 12); ctx.fill();
        ctx.fillStyle = '#fff'; ctx.font = 'bold 14px sans-serif'; ctx.textAlign = 'center';
        ctx.fillText('“And the LORD shut him in”', W / 2, 82);
        ctx.font = '12px sans-serif'; ctx.fillText('Forty days and forty nights of rain…', W / 2, 100); ctx.textAlign = 'start';
      }
    }

    function draw(now, dt) {
      if (state.phase === 'pairs') partOne(now, dt); else partTwo(now, dt);
      for (let i = drops.length - 1; i >= 0; i--) {
        const d = drops[i]; d.y += d.v * dt;
        if (d.y > H) { drops.splice(i, 1); continue; }
        ctx.strokeStyle = 'rgba(200,220,240,0.6)'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(d.x, d.y); ctx.lineTo(d.x - 2, d.y + 9); ctx.stroke();
      }
      for (let i = sparkles.length - 1; i >= 0; i--) {
        const p = sparkles[i]; p.life -= dt; p.x += p.vx * dt; p.y += p.vy * dt;
        if (p.life <= 0) { sparkles.splice(i, 1); continue; }
        ctx.fillStyle = p.c; ctx.globalAlpha = Math.min(1, p.life * 2); ctx.beginPath(); ctx.arc(p.x, p.y, 2.5, 0, Math.PI * 2); ctx.fill(); ctx.globalAlpha = 1;
      }
    }
    const burst = (x, y, c) => { for (let i = 0; i < 12; i++) { const a = Math.random() * Math.PI * 2, v = 40 + Math.random() * 90; sparkles.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 0.6, c }); } };

    // ---- input ----
    let dragging = false;
    const unbindPointer = ArcadeUtil.bindPointer(canvas, {
      onDown: p => {
        if (state.phase === 'pairs') {
          const a = L.animalAt(state, p.x, p.y);
          const res = L.tap(state, p.x, p.y);
          if (res === 'wrong' && a) buzz = { x: a.x, y: a.y, life: 0.6 };
          if (res === 'pair' && a) { burst(a.x, a.y, '#ffe08a'); const n = L.NAMES[a.k]; ArcadeUtil.toast(stage, `Two ${n}, into the ark!`, 900); }
          updateHud();
        } else if (state.phase === 'dove') { dragging = true; L.steer(state, p.x, p.y); }
      },
      onMove: p => { if (dragging && p) L.steer(state, p.x, p.y); },
      onUp: () => { dragging = false; L.steer(state, null); }
    });
    function onKey(e) {
      if (ArcadeUtil.typingInField(e) || state.phase !== 'dove') return;
      const k = { ArrowLeft: 'l', ArrowRight: 'r', ArrowUp: 'u', ArrowDown: 'd', a: 'l', d: 'r', w: 'u', s: 'd' }[e.key];
      if (!k) return;
      e.preventDefault();
      keys[k] = e.type === 'keydown';
    }
    window.addEventListener('keydown', onKey);
    window.addEventListener('keyup', onKey);

    reset();
    const unfit = ArcadeUtil.autoFit(canvas, container);
    const stopLoop = ArcadeUtil.loop((dt, now) => {
      if (state.phase === 'dove' && !dragging) {
        const dx = (keys.r ? 1 : 0) - (keys.l ? 1 : 0), dy = (keys.d ? 1 : 0) - (keys.u ? 1 : 0);
        if (dx || dy) L.steer(state, state.dove.x + dx * 60, state.dove.y + dy * 60); else if (!dragging) L.steer(state, null);
      }
      const ev = L.step(state, dt);
      ev.forEach(e => {
        if (e === 'rain') ArcadeUtil.toast(stage, 'The rain began! Noah’s family hurries the rest aboard.', 1800);
        if (e === 'all-aboard') { ArcadeUtil.toast(stage, 'Every pair is safe in the ark!', 1500); hint.innerHTML = 'The waters cover the earth. Then the dove: <strong>drag to fly her</strong> to the olive tree, and bring a leaf back to Noah (Genesis 8:11).'; }
        if (e === 'leaf') { burst(state.dove.x, state.dove.y, '#9fd36b'); ArcadeUtil.toast(stage, 'An olive leaf! Now fly home to the ark.', 1500); }
        if (e === 'home') burst(state.dove.x, state.dove.y, '#ffe08a');
      });
      updateHud();
      if (state.over && !overShown) { overShown = true; setTimeout(() => { if (state.over && !overlay) showEnd(); }, 1500); }
      draw(now, dt);
    });

    return {
      unmount() { stopLoop(); unbindPointer(); unfit(); window.removeEventListener('keydown', onKey); window.removeEventListener('keyup', onKey); },
      _state: () => state
    };
  }
});
