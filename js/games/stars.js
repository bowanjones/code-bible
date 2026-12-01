// stars.js
// "Count the Stars": a night outside Abram's tent.
// “And he brought him forth abroad, and said, Look now toward heaven, and tell the stars, if
// thou be able to number them: and he said unto him, So shall thy seed be.” (Genesis 15:5)
//
// Stars come out one by one across the sky and fade again. Tap (or click) each one while it
// shines to count it; quick counting builds a streak. Now and then a shooting star streaks
// past: catch it for a bonus. Three nights, each one busier than the last. However many you
// count, there are always more, and at the end the whole sky fills, as the promise said.
//
// StarsLogic (no DOM) is tested in Node (tests/unit/stars.test.js).

const StarsLogic = (() => {
  const CFG = Object.freeze({
    W: 360, H: 480, skyBottom: 360, margin: 22,
    nights: 3, nightLength: 25,          // seconds per night
    hitR: 26,                            // generous tap radius (a fingertip)
    minGap: 40                           // stars don't crowd each other
  });
  // Per night: how often a star appears, and how long it shines.
  const NIGHTS = [
    { every: 0.85, life: 3.2, shooting: 9 },
    { every: 0.6, life: 2.6, shooting: 7 },
    { every: 0.42, life: 2.1, shooting: 5 }
  ];

  function newState(rng) {
    return {
      cfg: CFG, rng: rng || Math.random, night: 0, phase: 'ready', t: 0, nightT: 0,
      stars: [], shooting: null, nextStar: 0, nextShoot: 4,
      counted: 0, missed: 0, streak: 0, bestStreak: 0, caught: 0, score: 0, over: false, nextId: 1, perNight: []
    };
  }

  function startNight(s) {
    if (s.over || s.phase === 'night') return false;
    s.phase = 'night'; s.nightT = 0; s.stars = []; s.shooting = null;
    s.nextStar = 0.3; s.nextShoot = NIGHTS[s.night].shooting * (0.6 + s.rng() * 0.6);
    s.perNight[s.night] = 0;
    return true;
  }

  function spawnStar(s) {
    for (let tries = 0; tries < 20; tries++) {
      const x = CFG.margin + s.rng() * (CFG.W - CFG.margin * 2);
      const y = 40 + s.rng() * (CFG.skyBottom - 70);
      if (s.stars.some(o => Math.hypot(o.x - x, o.y - y) < CFG.minGap)) continue;
      const big = s.rng() < 0.15;
      s.stars.push({ id: s.nextId++, x, y, age: 0, life: NIGHTS[s.night].life * (big ? 0.8 : 1), big, counted: false });
      return true;
    }
    return false;
  }

  // A tap at (x, y). Events: 'count', 'shooting', 'empty'.
  function tap(s, x, y) {
    const ev = [];
    if (s.phase !== 'night') return ev;
    if (s.shooting) {
      const sh = s.shooting;
      if (Math.hypot(sh.x - x, sh.y - y) < CFG.hitR + 12) {
        s.caught++; s.score += 10; s.shooting = null;
        ev.push('shooting');
        return ev;
      }
    }
    let best = null, bd = Infinity;
    s.stars.forEach(o => {
      if (o.counted) return;
      const d = Math.hypot(o.x - x, o.y - y);
      if (d < CFG.hitR && d < bd) { best = o; bd = d; }
    });
    if (!best) { s.streak = 0; ev.push('empty'); return ev; }
    best.counted = true;
    best.countedAt = s.t;
    s.counted++; s.perNight[s.night]++;
    s.streak++; s.bestStreak = Math.max(s.bestStreak, s.streak);
    s.score += (best.big ? 2 : 1) + Math.floor(s.streak / 5);
    best.number = s.counted;
    ev.push('count');
    return ev;
  }

  // Advance by dt seconds. Events: 'star', 'faded', 'shoot', 'night-done', 'over'.
  function step(s, dt) {
    const ev = [];
    if (s.phase !== 'night') return ev;
    s.t += dt; s.nightT += dt;
    const N = NIGHTS[s.night];
    s.nextStar -= dt;
    if (s.nightT < CFG.nightLength) {
      while (s.nextStar <= 0) { if (spawnStar(s)) ev.push('star'); s.nextStar += N.every * (0.7 + s.rng() * 0.6); }
    }
    s.stars.forEach(o => {
      o.age += dt;
      if (!o.counted && !o.faded && o.age > o.life) { o.faded = true; s.missed++; s.streak = 0; ev.push('faded'); }
    });
    s.stars = s.stars.filter(o => (o.counted ? s.t - o.countedAt < 0.7 : o.age < o.life + 0.4));
    // a shooting star now and then
    s.nextShoot -= dt;
    if (!s.shooting && s.nextShoot <= 0 && s.nightT < CFG.nightLength - 2) {
      const fromLeft = s.rng() < 0.5;
      s.shooting = { x: fromLeft ? -10 : CFG.W + 10, y: 40 + s.rng() * 120, vx: (fromLeft ? 1 : -1) * 170, vy: 55, life: 2.6 };
      s.nextShoot = N.shooting * (0.7 + s.rng() * 0.6);
      ev.push('shoot');
    }
    if (s.shooting) {
      const sh = s.shooting;
      sh.x += sh.vx * dt; sh.y += sh.vy * dt; sh.life -= dt;
      if (sh.life <= 0 || sh.x < -30 || sh.x > CFG.W + 30) s.shooting = null;
    }
    if (s.nightT >= CFG.nightLength && !s.stars.some(o => !o.counted && !o.faded)) {
      s.night++;
      s.stars = []; s.shooting = null;
      ev.push('night-done');
      if (s.night >= CFG.nights) { s.phase = 'done'; s.over = true; ev.push('over'); }
      else s.phase = 'ready';
    }
    return ev;
  }

  return { CFG, NIGHTS, newState, startNight, tap, step, spawnStar };
})();

GameRegistry.register({
  id: 'stars',
  title: 'Count the Stars',
  sub: 'Number the stars with Abram (Genesis 15)',
  mount(container) {
    const L = StarsLogic, C = L.CFG;
    const W = C.W, H = C.H;

    const hint = document.createElement('p');
    hint.className = 'hint';
    hint.style.margin = '0 0 8px';
    hint.innerHTML = '“Look now toward heaven, and <strong>tell the stars</strong>, if thou be able to number them” (Genesis 15:5). Tap each star while it shines to count it.';

    const hud = ArcadeUtil.makeHud();
    const canvas = ArcadeUtil.makeCanvas(W, H, { hidpi: true });
    const ctx = ArcadeUtil.context(canvas);
    const stage = ArcadeUtil.makeStage(canvas);
    container.appendChild(hint);
    container.appendChild(hud.el);
    container.appendChild(stage);

    let state, overlay, overShown, panel = null, pops = [], trail = [], finale = 0;
    let best = ArcadeUtil.bestScore('stars');
    // a faint field of background stars that don't count (they never do: there are too many)
    const dust = []; for (let i = 0; i < 140; i++) dust.push({ x: Math.random() * W, y: Math.random() * C.skyBottom, r: Math.random() * 0.9 + 0.2, tw: Math.random() * 6 });
    // the finale sky: thousands of stars
    const multitude = []; for (let i = 0; i < 2600; i++) multitude.push({ x: Math.random() * W, y: Math.pow(Math.random(), 1.3) * C.skyBottom, r: Math.random() * 1.1 + 0.15 });

    function reset() {
      state = L.newState();
      if (overlay) { overlay.remove(); overlay = null; }
      overShown = false; pops = []; trail = []; finale = 0;
      showNightCard();
      refresh();
    }

    function refresh() {
      hud.setScore('⭐ ' + state.counted + ' counted   Best: ' + Math.max(best, state.score));
      hud.setStatus(state.over ? 'So shall thy seed be' : `Night ${Math.min(state.night + 1, C.nights)} of ${C.nights}` + (state.streak >= 3 ? `  \u{1F525}${state.streak}` : ''));
    }

    function clearPanel() { if (panel) { panel.remove(); panel = null; } }
    function showNightCard() {
      clearPanel();
      const n = state.night;
      panel = document.createElement('div');
      panel.className = 'jm-panel st-panel';
      const lines = [
        'Abram goes out of his tent at night. Count every star you can before it fades.',
        `Night 1: you counted ${state.perNight[0] || 0}. Tonight the stars come faster.`,
        `Night 2: you counted ${state.perNight[1] || 0}. One more night, busier still!`
      ];
      panel.innerHTML = `<div class="jm-card"><p class="jm-kicker">Night ${n + 1} of ${C.nights}</p><h3>Count the stars</h3><p>${lines[n]}</p><p class="hint">Catch a shooting star for +10.</p></div>`;
      const go = ArcadeUtil.makeOverlayButton(n === 0 ? 'Look up' : `Night ${n + 1}`, () => { clearPanel(); L.startNight(state); refresh(); });
      go.dataset.go = '1';
      panel.firstElementChild.appendChild(go);
      stage.appendChild(panel);
    }

    function showEnd() {
      const isNewBest = ArcadeUtil.saveScore('stars', state.score);
      if (isNewBest) best = state.score;
      overlay = ArcadeUtil.showResult(stage, {
        game: 'Count the Stars', score: state.score, isNewBest, best,
        title: `You counted ${state.counted} stars, and the sky still has more than anyone can number.`,
        text: `Best streak ${state.bestStreak}` + (state.caught ? ` • ${state.caught} shooting star${state.caught === 1 ? '' : 's'}` : '') + '. God promised Abram children as many as the stars.',
        verse: '“Tell the stars, if thou be able to number them: and he said unto him, So shall thy seed be.” (Genesis 15:5)',
        button: 'Another night', onRestart: reset,
        celebrate: 'stars'
      });
    }

    // ---- drawing ----
    function drawStar(x, y, r, glow, color) {
      ctx.save(); ctx.translate(x, y);
      if (glow > 0) {
        const g = ctx.createRadialGradient(0, 0, 0, 0, 0, r * 3.2);
        g.addColorStop(0, `rgba(255,244,200,${0.55 * glow})`); g.addColorStop(1, 'rgba(255,244,200,0)');
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, r * 3.2, 0, Math.PI * 2); ctx.fill();
      }
      ctx.fillStyle = color;
      ctx.beginPath();
      for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * 0.42 : r; ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); }
      ctx.closePath(); ctx.fill();
      ctx.restore();
    }

    function draw(now, dt) {
      const s = state;
      const g = ctx.createLinearGradient(0, 0, 0, H);
      g.addColorStop(0, '#070b1f'); g.addColorStop(0.65, '#1c2350'); g.addColorStop(1, '#3a2f4a');
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
      dust.forEach(d => { ctx.fillStyle = `rgba(255,255,255,${0.25 + Math.sin(now / 700 + d.tw) * 0.15})`; ctx.fillRect(d.x, d.y, d.r * 2, d.r * 2); });
      if (s.over) {                                               // the promise: the sky fills
        finale = Math.min(1, finale + dt / 2.5);
        const n = Math.floor(multitude.length * finale);
        ctx.fillStyle = 'rgba(255,250,225,0.85)';
        for (let i = 0; i < n; i++) { const m = multitude[i]; ctx.fillRect(m.x, m.y, m.r * 2, m.r * 2); }
      }
      // the stars that count
      s.stars.forEach(o => {
        const fadeIn = Math.min(1, o.age / 0.3), left = o.life - o.age;
        const alpha = o.counted ? 1 : Math.max(0, Math.min(fadeIn, left / 0.6));
        const r = (o.big ? 11 : 8) * (0.7 + 0.3 * fadeIn) * (o.counted ? 1 + (s.t - o.countedAt) * 0.8 : 1 + Math.sin(now / 180 + o.id) * 0.06);
        ctx.globalAlpha = o.counted ? Math.max(0, 1 - (s.t - o.countedAt) / 0.7) : alpha;
        drawStar(o.x, o.y, r, 1, o.counted ? '#ffe27a' : '#fff8e0');
        if (!o.counted && left < 1) {                              // a ring shrinking as it's about to fade
          ctx.strokeStyle = 'rgba(255,220,140,0.7)'; ctx.lineWidth = 1.5;
          ctx.beginPath(); ctx.arc(o.x, o.y, 14, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * Math.max(0, left)); ctx.stroke();
        }
        if (o.counted) { ctx.fillStyle = '#ffe27a'; ctx.font = 'bold 13px sans-serif'; ctx.textAlign = 'center'; ctx.fillText(String(o.number), o.x, o.y - 16 - (s.t - o.countedAt) * 20); ctx.textAlign = 'start'; }
        ctx.globalAlpha = 1;
      });
      // a shooting star and its trail
      if (s.shooting) {
        const sh = s.shooting;
        trail.push({ x: sh.x, y: sh.y, life: 0.4 });
        drawStar(sh.x, sh.y, 7, 1, '#fff');
      }
      for (let i = trail.length - 1; i >= 0; i--) {
        const t = trail[i]; t.life -= dt;
        if (t.life <= 0) { trail.splice(i, 1); continue; }
        ctx.fillStyle = `rgba(255,240,200,${t.life * 1.6})`; ctx.beginPath(); ctx.arc(t.x, t.y, 3 * t.life / 0.4 + 0.5, 0, Math.PI * 2); ctx.fill();
      }
      // the hills, Abram's tent, and Abram looking up
      ctx.fillStyle = '#1a1a2a';
      ctx.beginPath(); ctx.moveTo(0, C.skyBottom + 10); ctx.quadraticCurveTo(90, C.skyBottom - 30, 190, C.skyBottom + 8); ctx.quadraticCurveTo(280, C.skyBottom - 26, W, C.skyBottom); ctx.lineTo(W, H); ctx.lineTo(0, H); ctx.fill();
      ctx.fillStyle = '#2a2433'; ctx.fillRect(0, C.skyBottom + 30, W, H);
      ctx.fillStyle = '#4a3a2c'; ctx.beginPath(); ctx.moveTo(40, 440); ctx.lineTo(95, 384); ctx.lineTo(150, 440); ctx.fill();          // the tent
      ctx.fillStyle = 'rgba(255,190,90,0.55)'; ctx.beginPath(); ctx.moveTo(84, 440); ctx.lineTo(95, 404); ctx.lineTo(106, 440); ctx.fill();
      ctx.fillStyle = '#121220';                                                                                                   // Abram, head tipped back
      ArcadeUtil.roundRect(ctx, 228, 404, 22, 38, 8); ctx.fill();
      ctx.beginPath(); ctx.arc(240, 396, 9, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.moveTo(244, 404); ctx.lineTo(252, 410); ctx.lineTo(244, 412); ctx.fill();                                // beard
      ctx.strokeStyle = '#121220'; ctx.lineWidth = 4; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(232, 412); ctx.lineTo(214, 380); ctx.stroke();                                                    // a hand raised to the sky
      ctx.beginPath(); ctx.moveTo(262, 440); ctx.lineTo(258, 380); ctx.stroke();                                                    // his staff
      // the night's time
      if (s.phase === 'night') {
        const k = Math.max(0, 1 - s.nightT / C.nightLength);
        ctx.fillStyle = 'rgba(255,255,255,0.15)'; ArcadeUtil.roundRect(ctx, 14, 12, W - 28, 6, 3); ctx.fill();
        ctx.fillStyle = '#ffe27a'; ArcadeUtil.roundRect(ctx, 14, 12, Math.max(6, (W - 28) * k), 6, 3); ctx.fill();
      }
      for (let i = pops.length - 1; i >= 0; i--) {
        const p = pops[i]; p.life -= dt; p.y -= 26 * dt;
        if (p.life <= 0) { pops.splice(i, 1); continue; }
        ctx.globalAlpha = Math.min(1, p.life * 2); ctx.fillStyle = p.c; ctx.font = 'bold 13px sans-serif'; ctx.textAlign = 'center'; ctx.fillText(p.text, p.x, p.y); ctx.textAlign = 'start'; ctx.globalAlpha = 1;
      }
    }

    // ---- input and loop ----
    const unbindPointer = ArcadeUtil.bindPointer(canvas, {
      onDown: p => {
        const ev = L.tap(state, p.x, p.y);
        if (ev.includes('shooting')) pops.push({ x: p.x, y: p.y - 10, text: '+10 shooting star!', c: '#ffe27a', life: 1 });
        if (ev.includes('count') && state.streak > 0 && state.streak % 5 === 0) pops.push({ x: p.x, y: p.y - 26, text: state.streak + ' in a row!', c: '#9fe0a0', life: 1 });
        refresh();
      }
    });
    function onKey(e) {
      if (ArcadeUtil.typingInField(e)) return;
      if ((e.key === ' ' || e.key === 'Enter') && panel && !(e.target && e.target.tagName === 'BUTTON')) { e.preventDefault(); const b = panel.querySelector('[data-go]'); if (b) b.click(); }
    }
    window.addEventListener('keydown', onKey);

    reset();
    const unfit = ArcadeUtil.autoFit(canvas, container);
    const stopLoop = ArcadeUtil.loop((dt, now) => {
      const ev = L.step(state, dt);
      if (ev.includes('night-done') && !state.over) showNightCard();
      if (ev.length) refresh();
      if (state.over && !overShown) { overShown = true; setTimeout(() => { if (state.over && !overlay) showEnd(); }, 2600); }
      draw(now, dt);
    });

    return {
      unmount() { stopLoop(); unbindPointer(); unfit(); window.removeEventListener('keydown', onKey); },
      _state: () => state
    };
  }
});
