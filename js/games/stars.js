// stars.js
// "Count the Stars": a night outside Abram's tent, as a speed-reaction game.
// “And he brought him forth abroad, and said, Look now toward heaven, and tell the stars, if
// thou be able to number them: and he said unto him, So shall thy seed be.” (Genesis 15:5)
//
// One star comes out at a time. Tap it before it fades to count it, and the next one appears
// sooner. Each star fades a little faster than the one before, so the counting speeds up until
// you can't keep up. Missing a star costs one of your three lives; a run of quick taps builds a
// streak that multiplies your points. Now and then a shooting star streaks past: catch it for a
// bonus. However many you count, there are always more, and at the end the whole sky fills, as
// the promise said.
//
// StarsLogic (no DOM) is tested in Node (tests/unit/stars.test.js).

const StarsLogic = (() => {
  const CFG = Object.freeze({
    W: 360, H: 480, skyBottom: 360, margin: 26,
    lives: 3,
    firstLife: 2.6, lifeDecay: 0.955, minLife: 0.35,    // how long each star shines: shorter every star
    firstGap: 0.7, gapStep: 0.035, minGap: 0.12,        // the pause before the next star: shorter with each tap in a streak
    missGap: 0.8,                                       // a breath after a miss
    hitR: 30,                                           // a generous fingertip
    minJump: 90,                                        // each star comes out away from the last one
    shootEvery: 9
  });

  function newState(rng) {
    return {
      cfg: CFG, rng: rng || Math.random, phase: 'ready', t: 0,
      star: null, last: null, wait: 0, lives: CFG.lives,
      counted: 0, missed: 0, streak: 0, bestStreak: 0, caught: 0, score: 0, over: false,
      reaction: null, reactions: [], shooting: null, nextShoot: CFG.shootEvery, nextId: 1
    };
  }

  const lifeFor = n => Math.max(CFG.minLife, CFG.firstLife * Math.pow(CFG.lifeDecay, n));
  const gapFor = streak => Math.max(CFG.minGap, CFG.firstGap - streak * CFG.gapStep);
  const multiplier = streak => 1 + Math.floor(streak / 5);

  function start(s) {
    if (s.phase !== 'ready') return false;
    s.phase = 'play'; s.wait = 0.5;
    return true;
  }

  function spawn(s) {
    let x, y;
    for (let tries = 0; tries < 30; tries++) {
      x = CFG.margin + s.rng() * (CFG.W - CFG.margin * 2);
      y = 40 + s.rng() * (CFG.skyBottom - 76);
      if (!s.last || Math.hypot(s.last.x - x, s.last.y - y) >= CFG.minJump) break;
    }
    const big = s.rng() < 0.12;
    s.star = { id: s.nextId++, x, y, age: 0, life: lifeFor(s.counted) * (big ? 0.85 : 1), big };
    s.last = { x, y };
  }

  // A tap at (x, y). Events: 'count', 'streak:<n>' (every 10), 'shooting', 'empty'.
  function tap(s, x, y) {
    const ev = [];
    if (s.phase !== 'play') return ev;
    if (s.shooting && Math.hypot(s.shooting.x - x, s.shooting.y - y) < CFG.hitR + 12) {
      s.caught++; s.score += 10 * multiplier(s.streak); s.shooting = null;
      ev.push('shooting');
      return ev;
    }
    const o = s.star;
    if (!o || Math.hypot(o.x - x, o.y - y) > CFG.hitR) { s.streak = 0; ev.push('empty'); return ev; }
    s.counted++;
    s.streak++; s.bestStreak = Math.max(s.bestStreak, s.streak);
    s.score += (o.big ? 3 : 1) * multiplier(s.streak);
    s.reaction = o.age; s.reactions.push(o.age);
    s.lastCounted = { x: o.x, y: o.y, number: s.counted, t: s.t, big: o.big };
    s.star = null;
    s.wait = gapFor(s.streak);
    ev.push('count');
    if (s.streak % 10 === 0) ev.push('streak:' + s.streak);
    return ev;
  }

  // Advance by dt seconds. Events: 'star', 'missed', 'shoot', 'over'.
  function step(s, dt) {
    const ev = [];
    if (s.phase !== 'play') return ev;
    s.t += dt;
    if (s.star) {
      s.star.age += dt;
      if (s.star.age >= s.star.life) {
        s.missedAt = { x: s.star.x, y: s.star.y, t: s.t };
        s.star = null; s.missed++; s.streak = 0; s.lives--;
        ev.push('missed');
        if (s.lives <= 0) { s.phase = 'done'; s.over = true; s.shooting = null; ev.push('over'); return ev; }
        s.wait = CFG.missGap;
      }
    } else {
      s.wait -= dt;
      if (s.wait <= 0) { spawn(s); ev.push('star'); }
    }
    s.nextShoot -= dt;
    if (!s.shooting && s.nextShoot <= 0) {
      const fromLeft = s.rng() < 0.5;
      s.shooting = { x: fromLeft ? -10 : CFG.W + 10, y: 40 + s.rng() * 120, vx: (fromLeft ? 1 : -1) * 170, vy: 55, life: 2.6 };
      s.nextShoot = CFG.shootEvery * (0.7 + s.rng() * 0.6);
      ev.push('shoot');
    }
    if (s.shooting) {
      const sh = s.shooting;
      sh.x += sh.vx * dt; sh.y += sh.vy * dt; sh.life -= dt;
      if (sh.life <= 0 || sh.x < -30 || sh.x > CFG.W + 30) s.shooting = null;
    }
    return ev;
  }

  const averageReaction = s => s.reactions.length ? s.reactions.reduce((a, b) => a + b, 0) / s.reactions.length : 0;

  return { CFG, newState, start, tap, step, spawn, lifeFor, gapFor, multiplier, averageReaction };
})();

GameRegistry.register({
  id: 'stars',
  arcade: true,
  title: 'Count the Stars',
  sub: 'Number the stars with Abram (Genesis 15)',
  mount(container) {
    const L = StarsLogic, C = L.CFG;
    const W = C.W, H = C.H;

    const hint = document.createElement('p');
    hint.className = 'hint';
    hint.style.margin = '0 0 8px';
    hint.innerHTML = '“Look now toward heaven, and <strong>tell the stars</strong>, if thou be able to number them” (Genesis 15:5). Tap each star before it fades. They come faster and faster.';

    const hud = ArcadeUtil.makeHud();
    const canvas = ArcadeUtil.makeCanvas(W, H, { hidpi: true });
    const ctx = ArcadeUtil.context(canvas);
    const stage = ArcadeUtil.makeStage(canvas);
    container.appendChild(hint);
    container.appendChild(hud.el);
    container.appendChild(stage);

    let state, overlay, overShown, panel = null, pops = [], trail = [], finale = 0, flash = 0, rings = [];
    let best = ArcadeUtil.bestScore('stars');
    // a faint field of background stars that don't count (they never do: there are too many)
    const dust = []; for (let i = 0; i < 140; i++) dust.push({ x: Math.random() * W, y: Math.random() * C.skyBottom, r: Math.random() * 0.9 + 0.2, tw: Math.random() * 6 });
    // the finale sky: thousands of stars
    const multitude = []; for (let i = 0; i < 2600; i++) multitude.push({ x: Math.random() * W, y: Math.pow(Math.random(), 1.3) * C.skyBottom, r: Math.random() * 1.1 + 0.15 });

    function reset() {
      state = L.newState();
      if (overlay) { overlay.remove(); overlay = null; }
      overShown = false; pops = []; trail = []; finale = 0; flash = 0; rings = [];
      showStartCard();
      refresh();
    }

    let shown = '';
    function refresh() {
      const s = state, key = [s.counted, s.lives, s.streak, s.over, s.score].join('|');
      if (key === shown) return;
      shown = key;
      hud.setScore('⭐ ' + s.counted + ' · ' + s.score + ' pts · Best ' + Math.max(best, s.score));
      hud.setStatus(s.over ? 'So shall thy seed be' : '♥'.repeat(Math.max(0, s.lives)) + '♡'.repeat(C.lives - Math.max(0, s.lives)) + (s.streak >= 3 ? ` · \u{1F525}${s.streak} ×${L.multiplier(s.streak)}` : ''));
    }

    function clearPanel() { if (panel) { panel.remove(); panel = null; } }
    function showStartCard() {
      clearPanel();
      panel = document.createElement('div');
      panel.className = 'jm-panel st-panel';
      panel.innerHTML = `<div class="jm-card"><p class="jm-kicker">Genesis 15:5</p><h3>Count the stars</h3>
        <p>Abram goes out of his tent at night. One star comes out at a time: <strong>tap it before it fades</strong>, and the next comes sooner.</p>
        <p>Each star fades faster than the last. Miss one and you lose a heart (you have three). Quick taps in a row build a streak that multiplies your points.</p>
        <p class="hint">Catch a shooting star for a bonus.</p></div>`;
      const go = ArcadeUtil.makeOverlayButton('Look up', () => { clearPanel(); L.start(state); refresh(); });
      go.dataset.go = '1';
      panel.firstElementChild.appendChild(go);
      stage.appendChild(panel);
      setTimeout(() => { try { go.focus({ preventScroll: true }); } catch (e) { /* fine */ } }, 50);
    }

    function showEnd() {
      const isNewBest = ArcadeUtil.saveScore('stars', state.score);
      if (isNewBest) best = state.score;
      const avg = L.averageReaction(state);
      overlay = ArcadeUtil.showResult(stage, {
        game: 'Count the Stars', score: state.score, isNewBest, best,
        title: `You counted ${state.counted} stars, and the sky still has more than anyone can number.`,
        text: `Best streak ${state.bestStreak}` + (avg ? ` • average ${avg.toFixed(2)}s a star` : '') + (state.caught ? ` • ${state.caught} shooting star${state.caught === 1 ? '' : 's'}` : '') + '. God promised Abram children as many as the stars.',
        verse: '“Tell the stars, if thou be able to number them: and he said unto him, So shall thy seed be.” (Genesis 15:5)',
        button: 'Another night', onRestart: () => { reset(); clearPanel(); L.start(state); refresh(); },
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
      dust.forEach(d => { ctx.fillStyle = `rgba(255,255,255,${0.22 + Math.sin(now / 700 + d.tw) * 0.12})`; ctx.fillRect(d.x, d.y, d.r * 2, d.r * 2); });
      // every star you've counted stays in the sky, small, so the count fills the heavens
      const counted = Math.min(s.counted, 400);
      ctx.fillStyle = 'rgba(255,226,122,0.75)';
      for (let i = 0; i < counted; i++) { const m = multitude[i * 6 % multitude.length]; ctx.fillRect(m.x, m.y, 2, 2); }
      if (s.over) {                                               // the promise: the sky fills
        finale = Math.min(1, finale + dt / 2.5);
        const n = Math.floor(multitude.length * finale);
        ctx.fillStyle = 'rgba(255,250,225,0.85)';
        for (let i = 0; i < n; i++) { const m = multitude[i]; ctx.fillRect(m.x, m.y, m.r * 2, m.r * 2); }
      }
      // the one star to tap now, with a ring that runs down as it fades
      const o = s.star;
      if (o) {
        const left = Math.max(0, 1 - o.age / o.life), fadeIn = Math.min(1, o.age / 0.12);
        const r = (o.big ? 15 : 12) * (0.75 + 0.25 * fadeIn) * (1 + Math.sin(now / 120) * 0.05);
        ctx.globalAlpha = Math.max(0.25, Math.min(1, left * 1.6)) * fadeIn;
        drawStar(o.x, o.y, r, 1.1, o.big ? '#ffd76a' : '#fff8e0');
        ctx.globalAlpha = 1;
        ctx.strokeStyle = left < 0.35 ? '#ff8a5a' : 'rgba(255,226,140,0.85)'; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.arc(o.x, o.y, 24, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * left); ctx.stroke();
      }
      // the star just counted flies up with its number
      const lc = s.lastCounted;
      if (lc && s.t >= lc.t && s.t - lc.t < 0.6) {
        const k = (s.t - lc.t) / 0.6;
        ctx.globalAlpha = 1 - k;
        drawStar(lc.x, lc.y - k * 20, 12 * (1 + k), 1, '#ffe27a');
        ctx.fillStyle = '#ffe27a'; ctx.font = 'bold 14px sans-serif'; ctx.textAlign = 'center';
        ctx.fillText(String(lc.number), lc.x, lc.y - 24 - k * 26);
        if (s.reaction != null) { ctx.font = '11px sans-serif'; ctx.fillStyle = '#cfe3ff'; ctx.fillText(s.reaction.toFixed(2) + 's', lc.x, lc.y + 30); }
        ctx.textAlign = 'start'; ctx.globalAlpha = 1;
      }
      // a missed star: a red ring
      if (s.missedAt && s.t - s.missedAt.t < 0.7) {
        const k = (s.t - s.missedAt.t) / 0.7;
        ctx.strokeStyle = `rgba(255,110,90,${1 - k})`; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.arc(s.missedAt.x, s.missedAt.y, 14 + k * 26, 0, Math.PI * 2); ctx.stroke();
      }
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
      // the speed: how long the stars shine now
      if (s.phase === 'play') {
        const k = (L.lifeFor(s.counted) - C.minLife) / (C.firstLife - C.minLife);
        ctx.fillStyle = 'rgba(255,255,255,0.12)'; ArcadeUtil.roundRect(ctx, 14, 12, W - 28, 6, 3); ctx.fill();
        ctx.fillStyle = k < 0.25 ? '#ff8a5a' : '#ffe27a'; ArcadeUtil.roundRect(ctx, 14, 12, Math.max(6, (W - 28) * (1 - k)), 6, 3); ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,0.6)'; ctx.font = 'bold 9px sans-serif'; ctx.fillText('SPEED', 16, 30);
      }
      if (flash > 0) { ctx.fillStyle = `rgba(255,80,60,${flash * 0.25})`; ctx.fillRect(0, 0, W, H); flash = Math.max(0, flash - dt * 2.5); }
      for (let i = pops.length - 1; i >= 0; i--) {
        const p = pops[i]; p.life -= dt; p.y -= 26 * dt;
        if (p.life <= 0) { pops.splice(i, 1); continue; }
        ctx.globalAlpha = Math.min(1, p.life * 2); ctx.fillStyle = p.c; ctx.font = 'bold 15px sans-serif'; ctx.textAlign = 'center'; ctx.fillText(p.text, p.x, p.y); ctx.textAlign = 'start'; ctx.globalAlpha = 1;
      }
    }

    // ---- input and loop ----
    const unbindPointer = ArcadeUtil.bindPointer(canvas, {
      onDown: p => {
        const ev = L.tap(state, p.x, p.y);
        if (ev.includes('shooting')) pops.push({ x: p.x, y: p.y - 10, text: '+ shooting star!', c: '#ffe27a', life: 1 });
        const st = ev.find(e => e.startsWith('streak:'));
        if (st) pops.push({ x: W / 2, y: 70, text: st.slice(7) + ' in a row! ×' + L.multiplier(state.streak), c: '#9fe0a0', life: 1.2 });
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
      if (ev.includes('missed')) {
        flash = 1;
        if (!state.over) pops.push({ x: W / 2, y: 90, text: state.lives === 1 ? 'Missed! Last heart' : 'Missed!', c: '#ff9a80', life: 0.9 });
        if (navigator.vibrate) { try { navigator.vibrate(60); } catch (e) { /* not supported */ } }
      }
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
