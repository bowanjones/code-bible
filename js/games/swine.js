// swine.js
// "Down the Steep Place": the herd of swine in the country of the Gadarenes (Mark 5:1-13).
// “And the unclean spirits went out, and entered into the swine: and the herd ran violently
// down a steep place into the sea, (they were about two thousand;)” (Mark 5:13). The man who
// had the legion was left “sitting, and clothed, and in his right mind” (Mark 5:15).
//
// The herd is already running and won't stop. Tap (or press Space or ↑) to make the lead pig
// jump; every pig behind it jumps at the very same spot, so one well-timed tap carries the whole
// herd over a rock, a bush or a tomb. A pig that runs into something tumbles out of the herd
// (and knocks the obstacle aside for the ones behind). Each pig on screen stands for 100 of the
// "about two thousand". At the bottom of the hill, the herd runs off the cliff into the sea.
//
// Built like Flappy Dove (see docs/ADDING_A_GAME.md): SwineLogic holds the rules and is tested
// in Node (tests/unit/swine.test.js); the registered game draws it.

const SwineLogic = (() => {
  const CFG = Object.freeze({
    herd: 20, spacing: 13, perPig: 100,
    leadX: 290,                         // where the lead pig runs on screen
    startSpeed: 125, maxSpeed: 215,     // pixels per second (it quickens all the way down)
    jumpV: 400, gravity: 940,
    pig: { back: 9, front: 11 },        // how far a pig reaches behind and ahead of its middle (its body, without tail and snout)
    course: 6200                        // the cliff edge, in world pixels from the start
  });
  const KINDS = {
    rock: { w: 18, h: 15, hp: 1 },
    bush: { w: 24, h: 15, hp: 1 },
    tomb: { w: 22, h: 24, hp: 2 }       // the man had his dwelling among the tombs (Mark 5:3)
  };

  function newState(rng, ease) {
    rng = rng || Math.random;
    const s = { ease: ease || 0, cfg: CFG, rng, t: 0, x: 0, speed: CFG.startSpeed, started: false, over: false, phase: 'run', markers: [], obstacles: [], pigs: [], lost: 0, splashed: 0, taps: 0 };
    for (let i = 0; i < CFG.herd; i++) s.pigs.push({ i, y: 0, vy: 0, lost: false, gone: false, jitter: i === 0 ? 0 : (rng() - 0.5) * 6, tumble: 0 });
    // the course: obstacles spaced so each can be jumped, with now and then a quick pair
    let x = 520;
    while (x < CFG.course - 260) {
      const kinds = Object.keys(KINDS);
      const kind = x < 1400 ? (rng() < 0.6 ? 'rock' : 'bush') : kinds[Math.floor(rng() * kinds.length)];
      s.obstacles.push({ x, kind, hp: KINDS[kind].hp, w: KINDS[kind].w, h: KINDS[kind].h });
      const pair = x > 2200 && rng() < 0.28;
      x += pair ? 175 + rng() * 30 : (x < 1800 ? 330 : 240) + rng() * 170;      // wide apart at first
    }
    return s;
  }

  // World x of pig i right now.
  const pigX = (s, p) => s.x - p.i * CFG.spacing;

  function jump(s) {
    if (s.over || s.phase !== 'run') return false;
    s.started = true;
    s.taps++;
    s.markers.push(s.x);                 // every pig jumps here, in turn
    const lead = s.pigs.find(p => !p.lost && !p.gone && !p.falling);
    if (lead && pigX(s, lead) >= s.x - 0.5) lead.pending = true;     // the leader jumps right now
    return true;
  }

  // Advance by dt seconds, in small sub-steps (a slow frame on a phone can't skip anything).
  // Events: 'jump', 'follow', 'tumble', 'cliff', 'splash', 'over'.
  function step(s, dt) {
    const ev = [];
    for (let left = dt; left > 1e-9 && !s.over; left -= 1 / 120) ev.push(...tick(s, Math.min(left, 1 / 120)));
    return ev;
  }

  function tick(s, dt) {
    const ev = [];
    if (s.over || !s.started) return ev;
    s.t += dt;
    s.speed = Math.min(CFG.maxSpeed, CFG.startSpeed + s.x / 62) * (1 - s.ease);
    const prevX = s.x;
    s.x += s.speed * dt;
    for (const p of s.pigs) {
      if (p.gone) continue;
      if (p.lost) { p.tumble += dt; if (p.tumble > 1.2) p.gone = true; continue; }
      const now = pigX(s, p), before = now - (s.x - prevX);
      // jump when passing a marker (and on the ground)
      // (a marker passed in mid-air is remembered, and taken the moment the pig lands)
      if (s.markers.some(m => before < m + p.jitter && now >= m + p.jitter)) p.pending = true;
      if (p.y <= 0 && p.pending) { p.pending = false; p.vy = CFG.jumpV; ev.push(p.i === 0 ? 'jump' : 'follow'); }
      if (p.vy !== 0 || p.y > 0) { p.vy -= CFG.gravity * dt; p.y = Math.max(0, p.y + p.vy * dt); if (p.y === 0) p.vy = 0; }
      // past the cliff edge: off into the sea
      if (now > CFG.course) {
        if (!p.falling) { p.falling = true; ev.push('cliff'); }
        p.drop = (p.drop || 0) + dt;
        if (p.drop > 0.9) { p.gone = true; s.splashed++; ev.push('splash'); }
        continue;
      }
      for (const o of s.obstacles) {
        if (o.hp <= 0) continue;
        if (now + CFG.pig.front > o.x && now - CFG.pig.back < o.x + o.w && p.y < o.h - 2) {
          p.lost = true; s.lost++;
          o.hp--;
          ev.push('tumble');
          break;
        }
      }
    }
    s.markers = s.markers.filter(m => m > s.x - CFG.spacing * CFG.herd - 20);
    if (s.pigs.every(p => p.gone)) { s.over = true; s.phase = 'done'; ev.push('over'); }
    return ev;
  }

  const saved = s => s.splashed * CFG.perPig;
  const score = s => s.splashed * CFG.perPig + Math.max(0, 30 - s.taps) * 0;

  return { CFG, KINDS, newState, jump, step, pigX, saved, score };
})();

GameRegistry.register({
  id: 'swine',
  arcade: true,
  title: 'Down the Steep Place',
  sub: 'The herd of swine (Mark 5)',
  mount(container) {
    const L = SwineLogic, C = L.CFG;
    const W = 360, H = 400, GROUND = 300;

    const hint = document.createElement('p');
    hint.className = 'hint';
    hint.style.margin = '0 0 8px';
    hint.innerHTML = 'The unclean spirits went into the swine, and <strong>the herd ran violently down a steep place</strong> (Mark 5:13). Tap (or press Space) to jump: every pig jumps where the leader did.';

    const hud = ArcadeUtil.makeHud();
    const canvas = ArcadeUtil.makeCanvas(W, H, { hidpi: true });
    let ctx = ArcadeUtil.context(canvas);
    const stage = ArcadeUtil.makeStage(canvas);
    const controls = ArcadeUtil.makeControls([{ label: 'Jump', aria: 'Jump', id: 'jump', wide: true, accent: true, onPress: () => tap() }]);
    container.appendChild(hint);
    container.appendChild(hud.el);
    container.appendChild(stage);
    container.appendChild(controls);

    let state, overlay, overShown, shown = '', drops = [];
    let best = ArcadeUtil.bestScore('swine');

    function reset() {
      state = L.newState(undefined, ArcadeUtil.ease('swine', 1));
      if (overlay) { overlay.remove(); overlay = null; }
      overShown = false; shown = ''; drops = [];
      updateHud();
    }

    function updateHud() {
      const left = state.pigs.filter(p => !p.lost && !p.gone).length + state.splashed;
      const key = [left, state.over, state.started, Math.floor(state.x / 100)].join('|');
      if (key === shown) return;
      shown = key;
      hud.setScore('\u{1F416} ' + left + ' × 100   ⭐ Best: ' + Math.max(best, L.saved(state)));
      hud.setStatus(state.over ? 'Into the sea' : !state.started ? 'Tap to start' : Math.max(0, Math.round((C.course - state.x) / 10)) + ' m to the sea');
    }

    function tap() {
      if (overlay) return;
      if (L.jump(state)) updateHud();
    }

    function showEnd() {
      const n = L.saved(state);
      const isNewBest = ArcadeUtil.saveScore('swine', n);
      if (isNewBest) best = n;
      if (state.splashed * 2 < C.herd) ArcadeUtil.lostLevel('swine', 1); else ArcadeUtil.wonLevel('swine', 1);
      overlay = ArcadeUtil.showResult(stage, {
        game: 'Down the Steep Place', score: n, scoreLabel: 'swine', isNewBest, best,
        title: state.splashed === C.herd ? 'The whole herd: about two thousand!' : `${state.splashed} of ${C.herd} pigs ran down into the sea`,
        text: 'And the man who had the legion was sitting, and clothed, and in his right mind. Jesus told him to go home and tell his friends.',
        verse: '“Go home to thy friends, and tell them how great things the Lord hath done for thee, and hath had compassion on thee.” (Mark 5:19)',
        button: 'Run again', onRestart: reset,
        celebrate: state.splashed >= C.herd - 2 ? 'confetti' : null
      });
    }

    // ---- drawing: the hillside tilts down to the sea on the right ----
    const TILT = 0.16;
    const camX = () => state.x - C.leadX;                        // world x at the left edge

    function drawPig(x, y, p, now) {
      ctx.save(); ctx.translate(x, y);
      if (p.lost) { ctx.rotate(p.tumble * 9); ctx.globalAlpha = Math.max(0, 1 - p.tumble / 1.2); }
      const run = y >= GROUND - 1 && !p.lost ? Math.sin(now / 55 + p.i) * 2.5 : 0;
      ctx.fillStyle = '#5a4436'; ctx.fillRect(-6, -2, 2.5, 5 + run); ctx.fillRect(4, -2, 2.5, 5 - run);
      ctx.fillStyle = '#e9a9a0'; ctx.beginPath(); ctx.ellipse(0, -7, 10, 7, 0, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(9, -9, 5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#d98b82'; ctx.beginPath(); ctx.ellipse(13, -8, 2.4, 2, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#222'; ctx.fillRect(10, -11, 1.6, 1.6);
      ctx.fillStyle = '#e9a9a0'; ctx.beginPath(); ctx.moveTo(7, -13); ctx.lineTo(9, -17); ctx.lineTo(11, -13); ctx.fill();
      ctx.strokeStyle = '#d98b82'; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.arc(-11, -9, 2.5, 0, Math.PI * 1.5); ctx.stroke();
      // the unclean spirit riding it: a small dark wisp
      if (!p.lost) {
        ctx.fillStyle = 'rgba(40,25,50,0.55)';
        ctx.beginPath(); ctx.ellipse(-1 + Math.sin(now / 160 + p.i) * 2, -20, 4, 5, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#ffd36b'; ctx.fillRect(-3, -21, 1.3, 1.3); ctx.fillRect(0.5, -21, 1.3, 1.3);
      }
      ctx.restore();
    }

    function drawObstacle(o, sx) {
      if (o.hp <= 0 && !o.knocked) o.knocked = 0;
      const k = o.hp <= 0 ? Math.min(1, (o.knocked = (o.knocked || 0) + 0.04)) : 0;
      ctx.save(); ctx.translate(sx + o.w / 2, GROUND); ctx.rotate(k * 1.3); ctx.translate(k * 20, -k * 8);
      ctx.globalAlpha = 1 - k * 0.6;
      if (o.kind === 'rock') {
        ctx.fillStyle = '#857d70'; ctx.beginPath(); ctx.ellipse(0, -o.h / 2, o.w / 2, o.h / 2, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,0.2)'; ctx.beginPath(); ctx.ellipse(-3, -o.h + 4, 4, 2, -0.3, 0, Math.PI * 2); ctx.fill();
      } else if (o.kind === 'bush') {
        ctx.fillStyle = '#5c8a40'; ctx.beginPath(); ctx.arc(-6, -6, 7, 0, Math.PI * 2); ctx.arc(5, -7, 8, 0, Math.PI * 2); ctx.arc(0, -11, 6, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#c0392b'; [[-5, -9], [4, -11], [6, -4]].forEach(([x, y]) => { ctx.beginPath(); ctx.arc(x, y, 1.4, 0, Math.PI * 2); ctx.fill(); });
      } else {
        ctx.fillStyle = '#b9ad98'; ArcadeUtil.roundRect(ctx, -o.w / 2, -o.h, o.w, o.h, 6); ctx.fill();
        ctx.fillStyle = '#5c4a38'; ArcadeUtil.roundRect(ctx, -5, -o.h + 7, 10, o.h - 7, 4); ctx.fill();
        ctx.fillStyle = '#9b8f7a'; ctx.beginPath(); ctx.arc(-o.w / 2 + 5, -5, 5, 0, Math.PI * 2); ctx.fill();   // the rolled stone
      }
      ctx.restore();
    }

    function draw(now, dt) {
      const s = state, cam = camX();
      // sky and the Sea of Galilee beyond
      const g = ctx.createLinearGradient(0, 0, 0, H);
      g.addColorStop(0, '#9fc8e0'); g.addColorStop(1, '#e8f1ee');
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
      ctx.save();
      // tilt the whole hillside so it runs downhill to the right
      ctx.translate(W / 2, H / 2); ctx.rotate(TILT); ctx.translate(-W / 2, -H / 2);
      // far mountains, slowly drifting
      ctx.fillStyle = '#a8b99a';
      for (let i = -1; i < 5; i++) { const x = i * 140 - (cam * 0.15) % 140; ctx.beginPath(); ctx.moveTo(x - 40, GROUND - 40); ctx.lineTo(x + 40, GROUND - 120); ctx.lineTo(x + 140, GROUND - 40); ctx.fill(); }
      // the sea at the bottom of the steep place
      const cliffX = C.course - cam;
      ctx.fillStyle = '#3d86b8'; ctx.fillRect(cliffX, GROUND - 4, 900, H);
      ctx.fillStyle = 'rgba(255,255,255,0.4)';
      for (let i = 0; i < 6; i++) ctx.fillRect(cliffX + 20 + i * 50 + Math.sin(now / 400 + i) * 6, GROUND + 30 + (i % 3) * 18, 22, 2);
      // the hillside
      ctx.fillStyle = '#a7b86c'; ctx.fillRect(-200, GROUND, Math.min(W + 400, cliffX + 200), H);
      ctx.fillStyle = '#8fa45a'; ctx.fillRect(-200, GROUND, Math.min(W + 400, cliffX + 200), 5);
      ctx.fillStyle = 'rgba(80,90,40,0.25)';
      for (let i = 0; i < 30; i++) { const x = ((i * 47 - cam) % (W + 200) + W + 200) % (W + 200) - 100; if (x < cliffX) ctx.fillRect(x, GROUND + 12 + (i % 5) * 14, 6, 2); }
      if (cliffX < W + 40) { ctx.fillStyle = '#8a7a5a'; ctx.beginPath(); ctx.moveTo(cliffX, GROUND); ctx.lineTo(cliffX + 18, H + 40); ctx.lineTo(cliffX - 40, H + 40); ctx.fill(); }
      // obstacles
      s.obstacles.forEach(o => { const sx = o.x - cam; if (sx > -60 && sx < W + 40) drawObstacle(o, sx); });
      // the herd
      for (let k = s.pigs.length - 1; k >= 0; k--) {
        const p = s.pigs[k];
        if (p.gone && !p.lost) continue;
        if (p.gone) continue;
        const sx = L.pigX(s, p) - cam;
        let sy = GROUND - p.y;
        if (p.falling) sy = GROUND + p.drop * p.drop * 500;
        if (sx < -20) continue;
        drawPig(sx, sy, p, now);
      }
      // splashes
      for (let i = drops.length - 1; i >= 0; i--) {
        const d = drops[i]; d.life -= dt; d.x += d.vx * dt; d.y += d.vy * dt; d.vy += 500 * dt;
        if (d.life <= 0) { drops.splice(i, 1); continue; }
        ctx.fillStyle = `rgba(220,240,255,${d.life})`; ctx.beginPath(); ctx.arc(d.x, d.y, 2.5, 0, Math.PI * 2); ctx.fill();
      }
      ctx.restore();
      // progress to the sea
      const k = Math.min(1, s.x / C.course);
      ctx.fillStyle = 'rgba(0,0,0,0.2)'; ArcadeUtil.roundRect(ctx, 14, 10, W - 28, 7, 3.5); ctx.fill();
      ctx.fillStyle = '#3d86b8'; ArcadeUtil.roundRect(ctx, 14, 10, Math.max(7, (W - 28) * k), 7, 3.5); ctx.fill();
      if (!s.started) {
        ctx.fillStyle = 'rgba(20,30,45,0.78)'; ArcadeUtil.roundRect(ctx, W / 2 - 140, 70, 280, 66, 14); ctx.fill();
        ctx.fillStyle = '#fff'; ctx.font = 'bold 15px sans-serif'; ctx.textAlign = 'center';
        ctx.fillText('Tap or press Space to jump', W / 2, 96);
        ctx.font = '12px sans-serif'; ctx.fillText('The whole herd jumps where the leader jumps', W / 2, 116);
        ctx.textAlign = 'start';
      }
    }

    const unbindPointer = ArcadeUtil.bindPointer(canvas, { onDown: () => tap() }, { wide: true });
    function onKey(e) {
      if (ArcadeUtil.typingInField(e)) return;
      if (e.key === ' ' || e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') {
        if (e.target && e.target.tagName === 'BUTTON') return;
        e.preventDefault();
        if (!e.repeat) tap();
      }
    }
    window.addEventListener('keydown', onKey);

    reset();
    const unfit = ArcadeUtil.autoFit(canvas, container);
    const stopLoop = ArcadeUtil.loop((dt, now) => {
      const ev = L.step(state, dt);
      ev.forEach(e => {
        if (e === 'splash') {
          const sx = C.course - camX() + 20;
          for (let i = 0; i < 8; i++) drops.push({ x: sx + Math.random() * 30, y: GROUND + 40, vx: (Math.random() - 0.3) * 120, vy: -120 - Math.random() * 160, life: 0.8 });
        }
        if (e === 'cliff' && !state.cliffToast) { state.cliffToast = true; ArcadeUtil.toast(stage, 'Down the steep place into the sea!', 1800); }
      });
      updateHud();
      if (state.over && !overShown) { overShown = true; setTimeout(() => { if (state.over && !overlay) showEnd(); }, 500); }
      draw(now, dt);
    });

    return {
      unmount() { stopLoop(); unbindPointer(); unfit(); window.removeEventListener('keydown', onKey); },
      _state: () => state,
      _sprites(c2) {
        const keep = ctx; ctx = c2;
        const things = Object.keys(L.KINDS).map(kind => ({ name: kind, draw() {
          const o = Object.assign({ kind, x: 0 }, L.KINDS[kind]);
          ctx.save(); ctx.translate(0, 100 - GROUND); drawObstacle(o, 100); ctx.restore();
          return { l: 100, r: 100 + o.w, t: 100 - o.h, b: 100 };
        } }));
        things.push({ name: 'pig', draw() { drawPig(100, 100, { i: 0, lost: false }, 0); return { l: 100 - C.pig.back, r: 100 + C.pig.front }; } });
        return { list: things, done() { ctx = keep; } };
      }
    };
  }
});
