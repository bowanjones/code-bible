// jonah.js
// "Jonah": the storm, the great fish, then on to Nineveh (Jonah 1-3).
// Act 1, the storm: “the mariners ... cast forth the wares that were in the ship into the sea,
//   to lighten it of them” (1:5). Crates slide about the tossing deck: tap them to throw them
//   overboard before the ship takes on too much water. Then Jonah tells them the truth (1:12) and
//   the sea goes calm (1:15).
// Act 2, the great fish: “the LORD had prepared a great fish to swallow up Jonah” (1:17). Steer the
//   fish (drag, or the arrow keys) through three days and nights under the sea, round the rocks,
//   gathering the bubbles of Jonah's prayer (2:2), until the fish brings him to dry land (2:10).
// Act 3, Nineveh: “Yet forty days, and Nineveh shall be overthrown” (3:4). Walk the great city and
//   tap the people to give them God's message; they believe and put on sackcloth (3:5). Find the
//   king too (3:6). God saw that they turned, and spared the city (3:10).
//
// JonahLogic (no DOM) is tested in Node (tests/unit/jonah.test.js).

const JonahLogic = (() => {
  const CFG = Object.freeze({
    W: 360, H: 480,
    crates: 10, flood: 30,                // crates to throw; seconds of bailing before the ship fills
    fishTime: 27, fishX: 90, rockR: 20,   // three days and nights: 9 seconds each
    nineveh: 40, people: 26, tapR: 24
  });

  function newState(rng) {
    return { cfg: CFG, rng: rng || Math.random, act: 'storm', t: 0, actT: 0, score: 0, over: false, started: false,
      crates: [], thrown: 0, water: 0, tilt: 0, nextCrate: 0,
      fish: null, rocks: [], bubbles: [], prayers: 0, bumps: 0, nextRock: 0, steer: null,
      people: [], told: 0, king: null, kingTold: false, scene: 0 };
  }

  // ---- act 1 ----
  function spawnCrate(s) {
    const live = s.crates.filter(c => !c.gone);
    if (live.length >= 4 || s.thrown + live.length >= CFG.crates) return;
    s.crates.push({ id: s.t + Math.random(), x: 120 + s.rng() * 120, y: 300, vx: 0, gone: false, fly: 0 });
  }
  function tapCrate(s, x, y) {
    if (s.act !== 'storm') return false;
    s.started = true;
    const c = s.crates.find(k => !k.gone && Math.abs(k.x - x) < 26 && Math.abs(k.y - 8 - y) < 26);
    if (!c) return false;
    c.gone = true; c.fly = 0.01;
    s.thrown++;
    s.water = Math.max(0, s.water - 0.06);
    s.score += 50;
    return true;
  }

  // ---- act 2 ----
  // The great fish is an oval, drawn 62 px long and 32 px deep from its middle; a few are forgiven.
  const FISH = { w: 56, h: 27 };
  const touches = (r, y) => ((r.x - CFG.fishX) / (r.r + FISH.w)) ** 2 + ((r.y - y) / (r.r + FISH.h)) ** 2 < 1;
  function startFish(s) {
    s.act = 'fish'; s.actT = 0;
    s.fish = { y: 240, vy: 0 };
    s.rocks = []; s.bubbles = []; s.nextRock = 1.2;
  }
  function steer(s, y) { s.steer = y; }

  // ---- act 3 ----
  function startNineveh(s) {
    s.act = 'nineveh'; s.actT = 0;
    s.people = [];
    for (let i = 0; i < CFG.people; i++) {
      const a = s.rng() * Math.PI * 2;
      s.people.push({ id: i + 1, x: 30 + s.rng() * 300, y: 120 + s.rng() * 330, vx: Math.cos(a) * 16, vy: Math.sin(a) * 16, told: false, turn: s.rng() * 3, look: Math.floor(s.rng() * 5) });
    }
    s.king = { x: 180, y: 80, told: false };
  }
  function tapPerson(s, x, y) {
    if (s.act !== 'nineveh') return null;
    if (!s.king.told && Math.hypot(s.king.x - x, s.king.y - y) < CFG.tapR + 6) {
      s.king.told = true; s.kingTold = true; s.score += 300;
      s.people.forEach(p => { if (!p.told && Math.hypot(p.x - s.king.x, p.y - s.king.y) < 110) { p.told = true; s.told++; s.score += 50; } });   // the king's decree (3:7)
      return 'king';
    }
    let best = null, bd = CFG.tapR;
    s.people.forEach(p => { if (p.told) return; const d = Math.hypot(p.x - x, p.y - y); if (d < bd) { bd = d; best = p; } });
    if (!best) return null;
    best.told = true; s.told++; s.score += 100;
    return 'told';
  }

  // Advance by dt seconds. Events: 'crate-gone', 'calm', 'bump', 'prayer', 'land', 'all-told', 'spared', 'swamped'.
  function step(s, dt) {
    const ev = [];
    if (s.over) return ev;
    s.t += dt; s.actT += dt;
    if (s.act === 'storm') {
      if (!s.started) return ev;
      s.tilt = Math.sin(s.t * 1.7) * 0.18 + Math.sin(s.t * 0.7) * 0.08;
      s.water = Math.min(1, s.water + dt / CFG.flood);
      s.nextCrate -= dt;
      if (s.nextCrate <= 0) { spawnCrate(s); s.nextCrate = 0.9; }
      s.crates.forEach(c => {
        if (c.gone) { c.fly += dt; return; }
        c.vx += Math.sin(s.tilt) * 260 * dt; c.vx *= 0.96;
        c.x = Math.max(70, Math.min(290, c.x + c.vx * dt));
        if (c.x === 70 || c.x === 290) c.vx *= -0.4;
      });
      s.crates = s.crates.filter(c => !c.gone || c.fly < 1);
      if (s.water >= 1) { s.water = 0.55; s.score = Math.max(0, s.score - 100); ev.push('swamped'); }    // they bail and keep on
      if (s.thrown >= CFG.crates) { s.act = 'cast'; s.actT = 0; s.score += Math.round((1 - s.water) * 200); ev.push('calm'); }
    } else if (s.act === 'cast') {
      if (s.actT >= 3.2) { startFish(s); ev.push('fish'); }
    } else if (s.act === 'fish') {
      const f = s.fish;
      if (s.steer != null) { const dy = s.steer - f.y; f.vy = Math.max(-170, Math.min(170, dy * 6)); } else f.vy *= 0.9;
      f.y = Math.max(70, Math.min(430, f.y + f.vy * dt));
      f.hurt = Math.max(0, (f.hurt || 0) - dt);
      s.nextRock -= dt;
      if (s.nextRock <= 0 && s.actT < CFG.fishTime - 2.5) {
        const gapY = 110 + s.rng() * 260;
        s.rocks.push({ x: CFG.W + 30, y: gapY > 240 ? gapY - 170 : gapY + 170, r: CFG.rockR + s.rng() * 10 });
        for (let i = 0; i < 3; i++) s.bubbles.push({ x: CFG.W + 30 + i * 26, y: gapY + Math.sin(i) * 10, got: false });
        s.nextRock = 1.5 + s.rng() * 0.6;
      }
      const v = 120 * dt;
      s.rocks.forEach(r => { r.x -= v; });
      s.bubbles.forEach(b => { b.x -= v; });
      s.rocks.forEach(r => {
        if (!r.hit && f.hurt <= 0 && touches(r, f.y)) { r.hit = true; f.hurt = 1; s.bumps++; s.score = Math.max(0, s.score - 30); ev.push('bump'); }
      });
      s.bubbles.forEach(b => {
        if (!b.got && Math.hypot(b.x - CFG.fishX, b.y - f.y) < 28) { b.got = true; s.prayers++; s.score += 20; ev.push('prayer'); }
      });
      s.rocks = s.rocks.filter(r => r.x > -40);
      s.bubbles = s.bubbles.filter(b => b.x > -20 && !b.got);
      if (s.actT >= CFG.fishTime) { s.act = 'land'; s.actT = 0; ev.push('land'); }
    } else if (s.act === 'land') {
      if (s.actT >= 3) { startNineveh(s); ev.push('nineveh'); }
    } else if (s.act === 'nineveh') {
      s.people.forEach(p => {
        if (p.told) return;
        p.turn -= dt;
        if (p.turn <= 0) { const a = s.rng() * Math.PI * 2; p.vx = Math.cos(a) * 18; p.vy = Math.sin(a) * 18; p.turn = 1.5 + s.rng() * 2; }
        p.x += p.vx * dt; p.y += p.vy * dt;
        if (p.x < 20 || p.x > 340) { p.vx *= -1; p.x = Math.max(20, Math.min(340, p.x)); }
        if (p.y < 120 || p.y > 455) { p.vy *= -1; p.y = Math.max(120, Math.min(455, p.y)); }
      });
      if (s.told >= CFG.people) { s.score += Math.round((CFG.nineveh - s.actT) * 20); s.act = 'spared'; s.actT = 0; ev.push('all-told'); }
      else if (s.actT >= CFG.nineveh) { s.act = 'spared'; s.actT = 0; ev.push('time'); }
    } else if (s.act === 'spared') {
      if (s.actT >= 2.5) { s.over = true; ev.push('spared'); }
    }
    return ev;
  }

  return { CFG, newState, tapCrate, steer, tapPerson, step, startFish, startNineveh, FISH, touches };
})();

GameRegistry.register({
  id: 'jonah',
  arcade: true,
  title: 'Jonah',
  sub: 'The storm, the great fish, and Nineveh',
  mount(container) {
    const L = JonahLogic, C = L.CFG, W = C.W, H = C.H;

    const hint = document.createElement('p');
    hint.className = 'hint';
    hint.style.margin = '0 0 8px';
    const hints = {
      storm: '<strong>The storm:</strong> tap the crates to throw them overboard and lighten the ship (Jonah 1:5).',
      fish: '<strong>The great fish:</strong> drag (or use ↑↓) to steer round the rocks and gather Jonah’s prayers (Jonah 2).',
      nineveh: '<strong>Nineveh:</strong> tap the people to give them God’s message, and find the king (Jonah 3).'
    };
    const hud = ArcadeUtil.makeHud();
    const canvas = ArcadeUtil.makeCanvas(W, H, { hidpi: true });
    const ctx = ArcadeUtil.context(canvas);
    const stage = ArcadeUtil.makeStage(canvas);
    container.appendChild(hint);
    container.appendChild(hud.el);
    container.appendChild(stage);

    let state, overlay, overShown, shown = '', bits = [], rain = [], keys = {};
    let best = ArcadeUtil.bestScore('jonah');

    function reset() {
      state = L.newState();
      if (overlay) { overlay.remove(); overlay = null; }
      overShown = false; shown = ''; bits = [];
      hint.innerHTML = hints.storm;
      updateHud();
    }

    function updateHud() {
      const s = state;
      const key = [s.score, s.act, s.thrown, s.prayers, s.told, Math.ceil(s.act === 'nineveh' ? C.nineveh - s.actT : s.act === 'fish' ? C.fishTime - s.actT : 0)].join('|');
      if (key === shown) return;
      shown = key;
      hud.setScore('Score: ' + s.score + '   ⭐ Best: ' + Math.max(best, s.score));
      hud.setStatus(s.act === 'storm' ? `\u{1F4E6} ${s.thrown}/${C.crates} overboard` : s.act === 'cast' ? 'The sea goes calm' :
        s.act === 'fish' ? `Day ${Math.min(3, Math.floor(s.actT / (C.fishTime / 3)) + 1)} of 3   \u{1FAE7} ${s.prayers}` : s.act === 'land' ? 'Dry land!' :
          s.act === 'nineveh' ? `\u{1F5E3}️ ${s.told}/${C.people}   ⏳ ${Math.max(0, Math.ceil(C.nineveh - s.actT))}` : 'Nineveh spared');
    }

    function showEnd() {
      const isNewBest = ArcadeUtil.saveScore('jonah', state.score);
      if (isNewBest) best = state.score;
      overlay = ArcadeUtil.showResult(stage, {
        game: 'Jonah', score: state.score, isNewBest, best,
        title: state.told >= C.people ? 'All of Nineveh heard, and turned!' : `${state.told} of ${C.people} people heard God’s message`,
        text: `${state.prayers} prayers gathered in the deep` + (state.kingTold ? ', and the king proclaimed a fast.' : '.') + ' God had compassion on the great city.',
        verse: '“And God saw their works, that they turned from their evil way; and God repented of the evil, that he had said that he would do unto them; and he did it not.” (Jonah 3:10)',
        button: 'Play again', onRestart: reset,
        celebrate: 'confetti'
      });
    }

    // ---- drawing ----
    function waves(now, top, c1, c2, amp) {
      const g = ctx.createLinearGradient(0, top, 0, H); g.addColorStop(0, c1); g.addColorStop(1, c2);
      ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(0, H);
      for (let x = 0; x <= W; x += 10) ctx.lineTo(x, top + Math.sin(now / 300 + x / 28) * amp + Math.sin(now / 520 + x / 61) * amp * 0.6);
      ctx.lineTo(W, H); ctx.fill();
    }

    function person(x, y, robe, s) {
      ctx.fillStyle = robe; ArcadeUtil.roundRect(ctx, x - 5 * s, y - 2 * s, 10 * s, 13 * s, 4 * s); ctx.fill();
      ctx.fillStyle = '#c99a6b'; ctx.beginPath(); ctx.arc(x, y - 6 * s, 4.5 * s, 0, Math.PI * 2); ctx.fill();
    }

    function storm(now) {
      const s = state, calm = s.act === 'cast' ? Math.min(1, s.actT / 2) : 0;
      ctx.fillStyle = calm ? `rgb(${80 + calm * 80},${90 + calm * 100},${110 + calm * 110})` : '#4a5466'; ctx.fillRect(0, 0, W, H);
      if (!calm && Math.sin(now / 900) > 0.97) { ctx.fillStyle = 'rgba(255,255,255,0.5)'; ctx.fillRect(0, 0, W, H); }      // lightning
      ctx.fillStyle = `rgba(40,45,58,${0.8 - calm * 0.7})`;
      for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.ellipse(40 + i * 80, 40 + (i % 2) * 14, 60, 22, 0, 0, Math.PI * 2); ctx.fill(); }
      waves(now, 330, '#2d5f86', '#173450', 14 * (1 - calm) + 3);
      // the ship
      ctx.save(); ctx.translate(180, 330); ctx.rotate(s.tilt * (1 - calm));
      ctx.fillStyle = '#7a4f26'; ctx.beginPath(); ctx.moveTo(-130, -20); ctx.lineTo(130, -20); ctx.lineTo(105, 30); ctx.lineTo(-105, 30); ctx.fill();
      ctx.fillStyle = '#5c3a1c'; ctx.fillRect(-130, -24, 260, 6);
      ctx.strokeStyle = '#5c3a1c'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(0, -20); ctx.lineTo(0, -210); ctx.stroke();
      ctx.fillStyle = '#e8dcc0'; ctx.beginPath(); ctx.moveTo(4, -200); ctx.quadraticCurveTo(70 + Math.sin(now / 200) * 8, -140, 4, -60); ctx.fill();
      // sailors and sleeping Jonah below (1:5)
      [[-100, '#3f6a8f'], [-60, '#7c3f58'], [70, '#5d7a3c'], [110, '#a5652e']].forEach(([x, c], i) => {
        const y = -32 + Math.sin(now / 150 + i) * 2; person(x, y, c, 1.4);
        ctx.strokeStyle = '#c99a6b'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x, y - 2); ctx.lineTo(x + 6, y - 18 - Math.abs(Math.sin(now / 200 + i)) * 4); ctx.stroke();    // crying out (1:5)
      });
      ctx.fillStyle = '#d9cdb2'; ArcadeUtil.roundRect(ctx, -40, 6, 26, 10, 4); ctx.fill();
      ctx.fillStyle = '#c99a6b'; ctx.beginPath(); ctx.arc(-44, 10, 5, 0, Math.PI * 2); ctx.fill();
      if (!calm) { ctx.fillStyle = '#fff'; ctx.font = 'bold 10px sans-serif'; ctx.fillText('z z', -40, -2 - Math.sin(now / 400) * 3); }
      ctx.restore();
      // the crates on deck
      s.crates.forEach(c => {
        const dx = c.x - 180, ang = s.tilt * (1 - calm);
        let x = 180 + dx * Math.cos(ang), y = 330 - 28 + dx * Math.sin(ang);
        if (c.gone) { const k = c.fly; x += (c.x > 180 ? 1 : -1) * k * 160; y += -60 * k + 300 * k * k; }
        ctx.save(); ctx.translate(x, y); ctx.rotate(ang + (c.gone ? c.fly * 6 : 0));
        ctx.fillStyle = '#b8894f'; ctx.fillRect(-13, -22, 26, 22);
        ctx.strokeStyle = '#7a5430'; ctx.lineWidth = 2; ctx.strokeRect(-13, -22, 26, 22);
        ctx.beginPath(); ctx.moveTo(-13, -22); ctx.lineTo(13, 0); ctx.moveTo(13, -22); ctx.lineTo(-13, 0); ctx.stroke();
        ctx.restore();
      });
      // water in the ship
      if (s.act === 'storm') {
        ctx.fillStyle = 'rgba(255,255,255,0.85)'; ArcadeUtil.roundRect(ctx, 12, 12, 190, 22, 11); ctx.fill();
        ctx.fillStyle = '#334'; ctx.font = 'bold 10px sans-serif'; ctx.fillText('WATER IN THE SHIP', 20, 27);
        ctx.fillStyle = 'rgba(0,0,0,0.12)'; ArcadeUtil.roundRect(ctx, 136, 18, 56, 10, 5); ctx.fill();
        ctx.fillStyle = s.water > 0.7 ? '#c0392b' : '#3f86b8'; ArcadeUtil.roundRect(ctx, 136, 18, Math.max(6, 56 * s.water), 10, 5); ctx.fill();
        for (let i = 0; i < 3; i++) rain.push({ x: Math.random() * W, y: -10, v: 500 });
        if (!s.started) {
          ctx.fillStyle = 'rgba(20,30,45,0.8)'; ArcadeUtil.roundRect(ctx, W / 2 - 130, 120, 260, 52, 12); ctx.fill();
          ctx.fillStyle = '#fff'; ctx.font = 'bold 14px sans-serif'; ctx.textAlign = 'center';
          ctx.fillText('Tap the deck to begin', W / 2, 142); ctx.font = '12px sans-serif'; ctx.fillText('Then tap crates to throw them overboard', W / 2, 160); ctx.textAlign = 'start';
        }
      } else {
        ctx.fillStyle = 'rgba(20,30,45,0.8)'; ArcadeUtil.roundRect(ctx, 24, 110, W - 48, 70, 12); ctx.fill();
        ctx.fillStyle = '#fff'; ctx.font = 'bold 13px sans-serif'; ctx.textAlign = 'center';
        ctx.fillText('Jonah said, “Take me up, and cast me forth', W / 2, 136);
        ctx.fillText('into the sea; so shall the sea be calm” (1:12)', W / 2, 154);
        ctx.font = '12px sans-serif'; ctx.fillText('…and the sea ceased from her raging (1:15)', W / 2, 172); ctx.textAlign = 'start';
      }
    }

    function deep(now) {
      const s = state, f = s.fish;
      const day = Math.floor(s.actT / (C.fishTime / 3)), dk = (s.actT % (C.fishTime / 3)) / (C.fishTime / 3);
      const light = 0.5 + 0.5 * Math.sin(dk * Math.PI);                 // each day grows light, then dark
      const g = ctx.createLinearGradient(0, 0, 0, H);
      g.addColorStop(0, `rgb(${30 + light * 40},${80 + light * 60},${110 + light * 60})`); g.addColorStop(1, '#0b2236');
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = `rgba(255,255,255,${0.06 + light * 0.06})`;
      for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.moveTo(i * 90 - 20, 0); ctx.lineTo(i * 90 + 20, 0); ctx.lineTo(i * 90 - 40 + Math.sin(now / 900 + i) * 20, H); ctx.lineTo(i * 90 - 70, H); ctx.fill(); }
      ctx.fillStyle = '#3a5a3a';                                         // weeds wrapped about (2:5)
      for (let i = 0; i < 9; i++) { const x = ((i * 47 - s.actT * 60) % (W + 40) + W + 40) % (W + 40) - 20; ctx.beginPath(); ctx.moveTo(x, H); ctx.quadraticCurveTo(x + Math.sin(now / 500 + i) * 10, H - 40, x + 4, H - 70 - (i % 3) * 12); ctx.lineTo(x + 8, H); ctx.fill(); }
      s.rocks.forEach(r => {
        ctx.fillStyle = '#4b4e52'; ctx.beginPath(); ctx.arc(r.x, r.y, r.r, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,0.12)'; ctx.beginPath(); ctx.arc(r.x - r.r * 0.3, r.y - r.r * 0.3, r.r * 0.35, 0, Math.PI * 2); ctx.fill();
      });
      s.bubbles.forEach(b => {
        ctx.strokeStyle = 'rgba(255,250,210,0.9)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(b.x, b.y + Math.sin(now / 200 + b.x) * 3, 7, 0, Math.PI * 2); ctx.stroke();
        ctx.fillStyle = 'rgba(255,240,170,0.35)'; ctx.fill();
      });
      // the great fish, with Jonah praying inside
      ctx.save(); ctx.translate(C.fishX, f.y); ctx.rotate(Math.max(-0.4, Math.min(0.4, f.vy / 400))); ctx.scale(1.35, 1.35);
      if (f.hurt > 0 && Math.floor(now / 100) % 2) ctx.globalAlpha = 0.5;
      ctx.fillStyle = '#4f7d9a'; ctx.beginPath(); ctx.ellipse(0, 0, 46, 24, 0, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.moveTo(-40, 0); ctx.lineTo(-68, -20 + Math.sin(now / 120) * 5); ctx.lineTo(-68, 20 + Math.sin(now / 120) * 5); ctx.fill();
      ctx.fillStyle = '#9cc3d6'; ctx.beginPath(); ctx.ellipse(4, 10, 32, 10, 0, 0, Math.PI); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(30, -7, 5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#122'; ctx.beginPath(); ctx.arc(31, -7, 2.4, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = 'rgba(255,236,170,0.75)'; ctx.beginPath(); ctx.arc(-8, -2, 8, 0, Math.PI * 2); ctx.fill();   // a little light: Jonah praying
      ctx.globalAlpha = 1; ctx.restore();
      for (let d = 0; d < 3; d++) {                                      // three days
        ctx.fillStyle = d < day ? '#e5b53a' : d === day ? `rgba(229,181,58,${0.4 + light * 0.6})` : 'rgba(255,255,255,0.2)';
        ctx.beginPath(); ctx.arc(W - 70 + d * 22, 22, 8, 0, Math.PI * 2); ctx.fill();
      }
    }

    function shore(now) {
      const k = Math.min(1, state.actT / 2);
      const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#9fcbe6'); g.addColorStop(1, '#f2e6c8');
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
      waves(now, 300, '#4f8fbf', '#2a5f86', 4);
      ctx.fillStyle = '#e2cc95'; ctx.beginPath(); ctx.moveTo(140, 330); ctx.quadraticCurveTo(250, 270, W, 280); ctx.lineTo(W, H); ctx.lineTo(160, H); ctx.fill();
      person(200 + k * 60, 300, '#3f6a8f', 1.8);
      ctx.fillStyle = 'rgba(20,30,45,0.8)'; ArcadeUtil.roundRect(ctx, 24, 90, W - 48, 60, 12); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.font = 'bold 13px sans-serif'; ctx.textAlign = 'center';
      ctx.fillText('“Salvation is of the LORD” (Jonah 2:9)', W / 2, 114);
      ctx.font = '12px sans-serif'; ctx.fillText('The fish brought Jonah to dry land. On to Nineveh!', W / 2, 134); ctx.textAlign = 'start';
    }

    function nineveh(now) {
      const s = state;
      ctx.fillStyle = document.body.classList.contains('theme-dark') ? '#b9a57c' : '#e8d6ac'; ctx.fillRect(0, 0, W, H);
      // streets and houses of the great city
      ctx.fillStyle = '#d6bf8f';
      for (let i = 0; i < 4; i++) ctx.fillRect(0, 150 + i * 80, W, 14);
      for (let i = 0; i < 4; i++) ctx.fillRect(40 + i * 95, 110, 12, H);
      ctx.fillStyle = '#c7a978';
      for (let i = 0; i < 16; i++) { const x = (i % 4) * 95 + 58, y = 166 + Math.floor(i / 4) * 80; ctx.fillRect(x, y, 26, 18); ctx.fillStyle = '#b8955f'; ctx.fillRect(x - 2, y - 3, 30, 4); ctx.fillStyle = '#c7a978'; }
      // the palace and the king (3:6)
      ctx.fillStyle = '#b48a5a'; ctx.fillRect(110, 30, 140, 80);
      ctx.fillStyle = '#9a7246'; for (let x = 110; x < 250; x += 14) ctx.fillRect(x, 24, 8, 8);
      const kg = s.king;
      ctx.fillStyle = kg.told ? '#6b5a4a' : '#6a3d8a'; ArcadeUtil.roundRect(ctx, kg.x - 9, kg.y - 4, 18, 22, 6); ctx.fill();
      ctx.fillStyle = '#c99a6b'; ctx.beginPath(); ctx.arc(kg.x, kg.y - 10, 7, 0, Math.PI * 2); ctx.fill();
      if (!kg.told) { ctx.fillStyle = '#e5b53a'; ctx.beginPath(); ctx.moveTo(kg.x - 7, kg.y - 15); ctx.lineTo(kg.x - 7, kg.y - 22); ctx.lineTo(kg.x - 3, kg.y - 18); ctx.lineTo(kg.x, kg.y - 23); ctx.lineTo(kg.x + 3, kg.y - 18); ctx.lineTo(kg.x + 7, kg.y - 22); ctx.lineTo(kg.x + 7, kg.y - 15); ctx.fill();
        ctx.strokeStyle = `rgba(255,236,150,${0.5 + Math.sin(now / 250) * 0.3})`; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(kg.x, kg.y, 26, 0, Math.PI * 2); ctx.stroke(); }
      // the people
      const robes = ['#7c3f58', '#3f6a8f', '#5d7a3c', '#a5652e', '#2f6d6a'];
      s.people.forEach(p => {
        ctx.fillStyle = 'rgba(0,0,0,0.12)'; ctx.beginPath(); ctx.ellipse(p.x, p.y + 12, 8, 3, 0, 0, Math.PI * 2); ctx.fill();
        if (p.told) { person(p.x, p.y + 4, '#6b5a4a', 1.2); ctx.fillStyle = 'rgba(255,255,255,0.5)'; ctx.font = '10px sans-serif'; ctx.fillText('\u{1F64F}', p.x - 6, p.y - 12); }   // in sackcloth, praying
        else person(p.x, p.y + Math.abs(Math.sin(now / 150 + p.id)) * -2, robes[p.look], 1.3);
      });
      // forty days
      const k = Math.max(0, 1 - s.actT / C.nineveh);
      ctx.fillStyle = 'rgba(0,0,0,0.2)'; ArcadeUtil.roundRect(ctx, 12, 8, W - 24, 7, 3.5); ctx.fill();
      ctx.fillStyle = '#c0392b'; ArcadeUtil.roundRect(ctx, 12, 8, Math.max(7, (W - 24) * k), 7, 3.5); ctx.fill();
      if (s.actT < 3.5) {
        ctx.fillStyle = 'rgba(20,30,45,0.8)'; ArcadeUtil.roundRect(ctx, 20, 120, W - 40, 50, 12); ctx.fill();
        ctx.fillStyle = '#fff'; ctx.font = 'bold 13px sans-serif'; ctx.textAlign = 'center';
        ctx.fillText('“Yet forty days, and Nineveh shall be overthrown”', W / 2, 142);
        ctx.font = '12px sans-serif'; ctx.fillText('Tap people to tell them. Find the king!', W / 2, 160); ctx.textAlign = 'start';
      }
    }

    function spared(now) {
      nineveh(now);
      ctx.fillStyle = `rgba(255,240,190,${Math.min(0.5, state.actT / 3)})`; ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = 'rgba(20,30,45,0.82)'; ArcadeUtil.roundRect(ctx, 24, 200, W - 48, 56, 12); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.font = 'bold 14px sans-serif'; ctx.textAlign = 'center';
      ctx.fillText('The people of Nineveh believed God', W / 2, 224);
      ctx.font = '12px sans-serif'; ctx.fillText('…and God spared the city (Jonah 3:5, 10)', W / 2, 243); ctx.textAlign = 'start';
    }

    function draw(now, dt) {
      const a = state.act;
      if (a === 'storm' || a === 'cast') storm(now);
      else if (a === 'fish') deep(now);
      else if (a === 'land') shore(now);
      else if (a === 'nineveh') nineveh(now);
      else spared(now);
      for (let i = rain.length - 1; i >= 0; i--) {
        const d = rain[i]; d.y += d.v * dt;
        if (d.y > H || state.act !== 'storm') { rain.splice(i, 1); continue; }
        ctx.strokeStyle = 'rgba(200,220,240,0.5)'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(d.x, d.y); ctx.lineTo(d.x - 3, d.y + 10); ctx.stroke();
      }
      for (let i = bits.length - 1; i >= 0; i--) {
        const p = bits[i]; p.life -= dt; p.x += p.vx * dt; p.y += p.vy * dt;
        if (p.life <= 0) { bits.splice(i, 1); continue; }
        ctx.fillStyle = p.c; ctx.globalAlpha = Math.min(1, p.life * 2); ctx.beginPath(); ctx.arc(p.x, p.y, 2.5, 0, Math.PI * 2); ctx.fill(); ctx.globalAlpha = 1;
      }
    }
    const burst = (x, y, c) => { for (let i = 0; i < 10; i++) { const a = Math.random() * Math.PI * 2, v = 40 + Math.random() * 80; bits.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 0.6, c }); } };

    // ---- input ----
    let dragging = false;
    const unbindPointer = ArcadeUtil.bindPointer(canvas, {
      onDown: p => {
        const s = state;
        if (s.act === 'storm') {
          // crates are drawn on the tilting deck: undo the tilt to find the one under the finger
          const ang = s.tilt, dx = p.x - 180, dy = p.y - 302;
          const lx = 180 + dx * Math.cos(-ang) - dy * Math.sin(-ang), ly = 302 + dx * Math.sin(-ang) + dy * Math.cos(-ang);
          if (L.tapCrate(s, lx, ly)) burst(p.x, p.y, "#d9b37a");
          s.started = true;
        } else if (s.act === 'fish') { dragging = true; L.steer(s, p.y); }
        else if (s.act === 'nineveh') {
          const res = L.tapPerson(s, p.x, p.y);
          if (res) burst(p.x, p.y - 8, '#ffe08a');
          if (res === 'king') ArcadeUtil.toast(stage, 'The king put on sackcloth and proclaimed a fast! (3:6-7)', 1800);
        }
        updateHud();
      },
      onMove: p => { if (dragging && p) L.steer(state, p.y); },
      onUp: () => { dragging = false; L.steer(state, null); }
    }, { wide: true });
    function onKey(e) {
      if (ArcadeUtil.typingInField(e) || state.act !== 'fish') return;
      if (e.key === 'ArrowUp' || e.key === 'ArrowDown' || e.key === 'w' || e.key === 's') { e.preventDefault(); keys[e.key === 'ArrowUp' || e.key === 'w' ? 'u' : 'd'] = e.type === 'keydown'; }
    }
    window.addEventListener('keydown', onKey);
    window.addEventListener('keyup', onKey);

    reset();
    const unfit = ArcadeUtil.autoFit(canvas, container);
    const stopLoop = ArcadeUtil.loop((dt, now) => {
      if (state.act === 'fish' && !dragging) { const d = (keys.d ? 1 : 0) - (keys.u ? 1 : 0); L.steer(state, d ? state.fish.y + d * 50 : null); }
      const ev = L.step(state, dt);
      ev.forEach(e => {
        if (e === 'swamped') ArcadeUtil.toast(stage, 'The ship takes on water! The sailors bail. Keep throwing!', 1500);
        if (e === 'calm') ArcadeUtil.toast(stage, 'The ship is lightened!', 1200);
        if (e === 'fish') {
          hint.innerHTML = hints.fish; dragging = false;
          ArcadeUtil.verseCard(stage, { kicker: 'The sea is calm', title: 'The great fish', verse: { text: 'Now the LORD had prepared a great fish to swallow up Jonah. And Jonah was in the belly of the fish three days and three nights', ref: 'Jonah 1:17' }, note: 'Drag to steer the fish round the rocks, and gather Jonah’s prayers.' });
        }
        if (e === 'land') dragging = false;
        if (e === 'nineveh') {
          hint.innerHTML = hints.nineveh;
          ArcadeUtil.verseCard(stage, { kicker: 'Dry land', title: 'Nineveh', verse: { text: 'Arise, go unto Nineveh, that great city, and preach unto it the preaching that I bid thee', ref: 'Jonah 3:2' }, note: 'Tap the people to give them God’s message, and find the king.' });
        }
        if (e === 'prayer') burst(C.fishX + 20, state.fish.y, '#fff3b0');
        if (e === 'bump' && navigator.vibrate) { try { navigator.vibrate(50); } catch (err) { /* not supported */ } }
      });
      updateHud();
      if (state.over && !overShown) { overShown = true; setTimeout(() => { if (state.over && !overlay) showEnd(); }, 300); }
      draw(now, dt);
    });

    return {
      unmount() { stopLoop(); unbindPointer(); unfit(); window.removeEventListener('keydown', onKey); window.removeEventListener('keyup', onKey); },
      _state: () => state
    };
  }
});
