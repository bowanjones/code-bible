// galaga.js
// "Armor of God" — stand firm against the fiery darts, one piece of armor at a time.
// “Put on the whole armour of God, that ye may be able to stand against the wiles of the
// devil.” (Ephesians 6:11) “Above all, taking the shield of faith, wherewith ye shall be able
// to quench all the fiery darts of the wicked.” (Ephesians 6:16)
//
// Drag (or use the arrow keys or the buttons) to move; the sword of the Spirit fires by
// itself. Clear a wave of shadows and you put on the next piece of armor (Ephesians 6:14-17),
// and each one helps: the belt of truth, the breastplate of righteousness, feet shod with the
// gospel of peace, the shield of faith, the helmet of salvation, and the sword of the Spirit.
//
// Built like Flappy Dove (see docs/ADDING_A_GAME.md): ArmorOfGodLogic holds the rules and is
// tested in Node (tests/unit/galaga.test.js); the registered game draws it.

const ArmorOfGodLogic = (() => {
  const CFG = Object.freeze({
    W: 360, H: 480,
    py: 438, pw: 26, ph: 22,
    speed: 210, fastSpeed: 300,
    fireEvery: 0.3, shotSpeed: 460,
    lives: 3, maxLives: 5, invuln: 1.8,
    shieldCharges: 3, shieldRecharge: 4
  });
  const ARMOR = [
    { id: 'belt', short: 'Belt', name: 'Belt of truth', ref: 'Ephesians 6:14', perk: '+1 life' },
    { id: 'breastplate', short: 'Breastplate', name: 'Breastplate of righteousness', ref: 'Ephesians 6:14', perk: 'Takes one hit each wave' },
    { id: 'shoes', short: 'Shoes', name: 'Gospel of peace', ref: 'Ephesians 6:15', perk: 'Move faster' },
    { id: 'shield', short: 'Shield', name: 'Shield of faith', ref: 'Ephesians 6:16', perk: 'Quenches fiery darts' },
    { id: 'helmet', short: 'Helmet', name: 'Helmet of salvation', ref: 'Ephesians 6:17', perk: '+1 life' },
    { id: 'sword', short: 'Sword', name: 'Sword of the Spirit', ref: 'Ephesians 6:17', perk: 'Twin strikes' }
  ];
  const KINDS = { wisp: { hp: 1, pts: 50, r: 12 }, cloud: { hp: 2, pts: 100, r: 14 }, storm: { hp: 3, pts: 200, r: 16 } };
  // The enemies are temptations, each named, and what they throw are the fiery darts of the
  // wicked (Ephesians 6:16). Stronger temptations take more strikes.
  const NAMES = {
    wisp: ['Fear', 'Doubt', 'Worry', 'Lies', 'Gossip', 'Sloth'],
    cloud: ['Envy', 'Anger', 'Greed', 'Bitter', 'Shame'],
    storm: ['Pride', 'Hate', 'Despair']
  };

  // opts: { wave, armor, ease } to stand again on the wave you fell on, with the armor you had.
  function newState(rng, opts) {
    opts = opts || {};
    const s = {
      ease: opts.ease || 0,
      cfg: CFG, rng: rng || Math.random,
      px: CFG.W / 2, lives: CFG.lives, score: 0, wave: (opts.wave || 1) - 1, armor: opts.armor || 0,
      started: false, over: false, t: 0, invuln: 0, fireT: 0,
      breast: false, shield: 0, shieldT: 0,
      shots: [], darts: [], foes: [], pops: [],
      input: { left: false, right: false, target: null },
      waveDelay: 0, dartT: 1.5, diveT: 3, hits: 0
    };
    if (has(s, 'belt')) s.lives++;
    if (has(s, 'helmet')) s.lives++;
    if (has(s, 'shield')) s.shield = CFG.shieldCharges;
    startWave(s);
    return s;
  }

  // Half the width and height of a temptation's flame as drawn (a little inside its smoky edge).
  const flame = f => ({ w: f.r * 0.62, h: f.r * 0.75 });
  const has = (s, id) => ARMOR.findIndex(a => a.id === id) < s.armor;

  function startWave(s) {
    s.wave++;
    const rows = Math.min(4, 2 + Math.floor(s.wave / 2)), cols = 6;      // 2 rows, then 3, 3, 4
    s.foes = [];
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const kind = r === 0 && s.wave >= 3 ? 'storm' : r === 0 && s.wave === 2 || r <= 1 && s.wave >= 3 ? 'cloud' : 'wisp';
        const K = KINDS[kind];
        s.foes.push({
          kind, hp: K.hp, r: K.r, name: NAMES[kind][(r * 7 + c * 3 + s.wave) % NAMES[kind].length],
          hx: 50 + c * 52, hy: 60 + r * 38,
          x: 50 + c * 52, y: -40 - r * 40 - c * 12,
          mode: 'enter', vx: 0, vy: 0, fired: false
        });
      }
    }
    s.breast = has(s, 'breastplate');
    s.dartT = 1.8; s.diveT = 3.2;
  }

  function slot(s, f) { return { x: f.hx + Math.sin(s.t * 0.7) * 26, y: f.hy + Math.sin(s.t * 1.3 + f.hx) * 3 }; }

  function move(s, dir) { s.started = true; s.input.left = dir < 0; s.input.right = dir > 0; }
  function aim(s, x) { s.started = true; s.input.target = x; }
  function stopAim(s) { s.input.target = null; }

  function hurt(s, ev) {
    if (s.invuln > 0) return;
    if (s.breast) { s.breast = false; s.invuln = 1; ev.push('armor-saved'); return; }
    s.lives--;
    s.hits++;
    s.invuln = CFG.invuln + (has(s, 'helmet') ? 0.8 : 0);
    ev.push('hit');
    if (s.lives <= 0) { s.over = true; ev.push('over'); }
  }

  // Advance by dt seconds. Events: 'kill', 'hit', 'armor-saved', 'quench', 'wave-clear', 'armor', 'wave', 'over'.
  function step(s, dt) {
    const ev = [];
    if (s.over || !s.started) return ev;
    s.t += dt;
    s.invuln = Math.max(0, s.invuln - dt);

    // moving
    const sp = has(s, 'shoes') ? CFG.fastSpeed : CFG.speed;
    if (s.input.target != null) {
      const d = s.input.target - s.px;
      s.px += Math.sign(d) * Math.min(Math.abs(d), sp * 1.6 * dt);
    } else if (s.input.left !== s.input.right) s.px += (s.input.left ? -1 : 1) * sp * dt;
    s.px = Math.max(CFG.pw / 2 + 4, Math.min(CFG.W - CFG.pw / 2 - 4, s.px));

    // the shield of faith recharges
    if (has(s, 'shield') && s.shield < CFG.shieldCharges) {
      s.shieldT += dt;
      if (s.shieldT >= CFG.shieldRecharge) { s.shieldT = 0; s.shield++; }
    }

    // between waves
    if (s.waveDelay > 0) {
      s.waveDelay -= dt;
      s.shots.forEach(b => { b.y -= CFG.shotSpeed * dt; });
      s.darts.forEach(d => { d.x += d.vx * dt; d.y += d.vy * dt; });
      s.shots = s.shots.filter(b => b.y > -20);
      s.darts = s.darts.filter(d => d.y < CFG.H + 20);
      if (s.waveDelay <= 0) { s.darts = []; startWave(s); ev.push('wave'); }
      return ev;
    }

    // the sword fires by itself
    s.fireT -= dt;
    if (s.fireT <= 0) {
      s.fireT = CFG.fireEvery;
      if (has(s, 'sword')) { s.shots.push({ x: s.px - 8, y: CFG.py - 14 }, { x: s.px + 8, y: CFG.py - 14 }); }
      else s.shots.push({ x: s.px, y: CFG.py - 16 });
    }
    s.shots.forEach(b => { b.y -= CFG.shotSpeed * dt; });

    // the shadows
    const live = s.foes.filter(f => f.hp > 0);
    const pace = (0.8 + (s.wave - 1) * 0.1) * (1 - s.ease);
    live.forEach(f => {
      const home = slot(s, f);
      if (f.mode === 'enter' || f.mode === 'return') {
        const dx = home.x - f.x, dy = home.y - f.y, dist = Math.hypot(dx, dy);
        const v = 240 * dt;
        if (dist <= v) { f.x = home.x; f.y = home.y; f.mode = 'form'; }
        else { f.x += dx / dist * v; f.y += dy / dist * v; }
      } else if (f.mode === 'form') {
        f.x = home.x; f.y = home.y;
      } else if (f.mode === 'dive') {
        f.t += dt;
        f.y += f.vy * dt;
        f.x += (f.vx + Math.sin(f.t * 3) * 70) * dt;
        if (!f.fired && f.y > 190) { f.fired = true; s.darts.push({ x: f.x, y: f.y + 10, vx: (s.px - f.x) * 0.25, vy: 200 * pace }); }
        if (f.y > CFG.H + 30) { f.y = -30; f.x = home.x; f.mode = 'return'; }
      }
    });

    // someone dives now and then
    s.diveT -= dt;
    if (s.diveT <= 0) {
      s.diveT = Math.max(1.1, 4.4 - s.wave * 0.38) * (0.7 + s.rng() * 0.6);
      const formed = live.filter(f => f.mode === 'form');
      if (formed.length) {
        const f = formed[Math.floor(s.rng() * formed.length)];
        f.mode = 'dive'; f.t = 0; f.fired = false;
        f.vy = (115 + s.wave * 14) * (1 - s.ease);
        f.vx = (s.px - f.x) / ((CFG.H - f.y) / f.vy);
      }
    }

    // fiery darts from the formation: only from the lowest shadow in a column, never straight down on a whim
    s.dartT -= dt;
    if (s.dartT <= 0) {
      s.dartT = Math.max(0.55, 2.6 - s.wave * 0.24) / (1 - s.ease) * (0.7 + s.rng() * 0.6);
      const formed = live.filter(f => f.mode === 'form');
      if (formed.length) {
        const f = formed[Math.floor(s.rng() * formed.length)];
        s.darts.push({ x: f.x, y: f.y + 12, vx: Math.max(-60, Math.min(60, (s.px - f.x) * 0.2)), vy: (125 + s.wave * 12) * (1 - s.ease) });
      }
    }
    s.darts.forEach(d => { d.x += d.vx * dt; d.y += d.vy * dt; });

    // hits on the shadows
    s.shots.forEach(b => {
      if (b.gone) return;
      for (const f of live) {
        if (f.hp <= 0) continue;
        if (Math.abs(b.x - f.x) < f.r + 2 && Math.abs(b.y - f.y) < f.r + 6) {
          b.gone = true;
          f.hp--;
          if (f.hp <= 0) {
            const pts = KINDS[f.kind].pts * (f.mode === 'dive' ? 2 : 1);
            s.score += pts;
            s.pops.push({ x: f.x, y: f.y, pts, name: f.name, life: 0.9 });
            ev.push('kill');
          }
          break;
        }
      }
    });

    // darts and divers on the player
    const me = { x: s.px - 7, y: CFG.py - 14, w: 14, h: 22 };         // his tunic (18 px wide) and head, 2 px forgiven
    s.darts.forEach(d => {
      if (d.gone) return;
      if (has(s, 'shield') && s.shield > 0 && d.y > CFG.py - 46 && d.y < CFG.py - 20 && Math.abs(d.x - s.px) < 26) {
        d.gone = true; s.shield--; s.shieldT = 0; s.score += 10; ev.push('quench');
        return;
      }
      if (d.x > me.x && d.x < me.x + me.w && d.y + 6 > me.y && d.y - 6 < me.y + me.h) { d.gone = true; hurt(s, ev); }
    });
    live.forEach(f => {
      if (f.hp > 0 && f.mode === 'dive' && Math.abs(f.x - s.px) < flame(f).w + 7 && Math.abs(f.y - CFG.py) < flame(f).h + 8) {
        f.hp = 0; s.score += KINDS[f.kind].pts; ev.push('kill'); hurt(s, ev);
      }
    });

    s.shots = s.shots.filter(b => !b.gone && b.y > -20);
    s.darts = s.darts.filter(d => !d.gone && d.y < CFG.H + 20);
    s.pops.forEach(p => { p.life -= dt; p.y -= 30 * dt; });
    s.pops = s.pops.filter(p => p.life > 0);

    if (!s.over && s.foes.every(f => f.hp <= 0)) {
      s.score += 100 * s.wave;
      ev.push('wave-clear');
      if (s.armor < ARMOR.length) {
        s.armor++;
        const piece = ARMOR[s.armor - 1].id;
        if (piece === 'belt' || piece === 'helmet') s.lives = Math.min(CFG.maxLives, s.lives + 1);
        if (piece === 'shield') s.shield = CFG.shieldCharges;
        ev.push('armor');
      }
      s.waveDelay = 2.2;
    }
    return ev;
  }

  return { CFG, ARMOR, KINDS, NAMES, newState, move, aim, stopAim, step, has, flame };
})();

GameRegistry.register({
  id: 'galaga',
  arcade: true,
  title: 'Armor of God',
  sub: 'Suit up in the full armor',
  mount(container) {
    const L = ArmorOfGodLogic, C = L.CFG;

    const hint = document.createElement('p');
    hint.className = 'hint';
    hint.style.margin = '0 0 8px';
    hint.textContent = 'Temptations like Fear, Doubt and Pride throw fiery darts at you. Drag (or use the arrow keys) to dodge; the sword of the Spirit strikes by itself. Each wave you overcome puts on a piece of armor, and the shield of faith quenches the darts (Ephesians 6:16).';

    const hud = ArcadeUtil.makeHud();
    const pills = document.createElement('div');
    pills.className = 'arcade-pills';
    pills.innerHTML = L.ARMOR.map(a => `<span class="arcade-pill" data-piece="${a.id}" title="${a.name}: ${a.perk}">${a.short}</span>`).join('');
    const canvas = ArcadeUtil.makeCanvas(C.W, C.H, { hidpi: true });
    let ctx = ArcadeUtil.context(canvas);
    const stage = ArcadeUtil.makeStage(canvas);
    const controls = ArcadeUtil.makeControls([
      { label: '◀', aria: 'Move left', id: 'left', onPress: () => hold(-1, true), onRelease: () => hold(-1, false) },
      { label: '▶', aria: 'Move right', id: 'right', onPress: () => hold(1, true), onRelease: () => hold(1, false) }
    ]);
    container.appendChild(hint);
    container.appendChild(hud.el);
    container.appendChild(stage);
    container.appendChild(pills);
    container.appendChild(controls);
    pills.style.margin = '8px 0 0';

    let state, overlay, overShown, shown = '', stars = [], sparks = [];
    let best = ArcadeUtil.bestScore('galaga');
    const held = { l: false, r: false };
    for (let i = 0; i < 60; i++) stars.push({ x: Math.random() * C.W, y: Math.random() * C.H, s: Math.random() * 1.5 + 0.4, v: 10 + Math.random() * 30 });

    const VERSES = [
      { text: 'Stand therefore, having your loins girt about with truth', ref: 'Ephesians 6:14' },
      { text: 'And having on the breastplate of righteousness', ref: 'Ephesians 6:14' },
      { text: 'And your feet shod with the preparation of the gospel of peace', ref: 'Ephesians 6:15' },
      { text: 'Above all, taking the shield of faith, wherewith ye shall be able to quench all the fiery darts of the wicked', ref: 'Ephesians 6:16' },
      { text: 'And take the helmet of salvation', ref: 'Ephesians 6:17' },
      { text: 'And the sword of the Spirit, which is the word of God', ref: 'Ephesians 6:17' }
    ];
    // Falling starts the same wave again, with the armor already won.
    function reset(wave, armor) {
      state = L.newState(undefined, { wave, armor, ease: ArcadeUtil.ease('galaga', wave || 1) });
      if (wave) state.started = true;
      if (overlay) { overlay.remove(); overlay = null; }
      overShown = false; shown = ''; sparks = [];
      updateHud();
    }

    function updateHud() {
      const key = [state.score, state.lives, state.wave, state.armor, state.over].join('|');
      if (key === shown) return;
      shown = key;
      hud.setScore('Score: ' + state.score + '   ⭐ Best: ' + Math.max(best, state.score));
      hud.setStatus(state.over ? 'Game over' : 'Wave ' + state.wave + '   ' + '♥'.repeat(Math.max(0, state.lives)));
      pills.querySelectorAll('.arcade-pill').forEach((p, i) => p.classList.toggle('on', i < state.armor));
    }

    function hold(dir, on) {
      if (dir < 0) held.l = on; else held.r = on;
      L.move(state, held.l === held.r ? 0 : held.l ? -1 : 1);
    }

    function showEnd() {
      const isNewBest = ArcadeUtil.saveScore('galaga', state.score);
      if (isNewBest) best = state.score;
      ArcadeUtil.lostLevel('galaga', state.wave);
      const full = state.armor >= L.ARMOR.length;
      overlay = ArcadeUtil.showResult(stage, {
        game: 'Armor of God', score: state.score, isNewBest, best,
        title: full ? `Fully armored — you stood through ${state.wave - 1} waves!` : `${state.armor} of 6 pieces of armor`,
        text: full ? '' : 'Clear more waves to put on the whole armor of God.',
        verse: '“Wherefore take unto you the whole armour of God, that ye may be able to withstand in the evil day, and having done all, to stand.” (Ephesians 6:13)',
        lost: true, onRestart: () => reset(state.wave, state.armor)
      });
    }

    // ---- drawing ----
    function drawPlayer(now) {
      const s = state, x = s.px, y = C.py;
      if (s.invuln > 0 && Math.floor(now / 90) % 2 === 0) ctx.globalAlpha = 0.4;
      const has = id => L.has(s, id);
      // feet
      ctx.fillStyle = has('shoes') ? '#d9b35a' : '#6b4a2a';
      ctx.fillRect(x - 9, y + 8, 7, 4); ctx.fillRect(x + 2, y + 8, 7, 4);
      // tunic and breastplate
      ctx.fillStyle = '#7c3f58'; ArcadeUtil.roundRect(ctx, x - 9, y - 6, 18, 15, 4); ctx.fill();
      if (has('breastplate')) {
        ctx.fillStyle = state.breast ? '#cfd6de' : '#8d959e'; ArcadeUtil.roundRect(ctx, x - 8, y - 6, 16, 9, 3); ctx.fill();
        ctx.strokeStyle = '#6b737c'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(x, y - 6); ctx.lineTo(x, y + 3); ctx.stroke();
      }
      if (has('belt')) { ctx.fillStyle = '#e5b53a'; ctx.fillRect(x - 9, y + 3, 18, 3); }
      // head and helmet
      ctx.fillStyle = '#c99a6b'; ctx.beginPath(); ctx.arc(x, y - 12, 6, 0, Math.PI * 2); ctx.fill();
      if (has('helmet')) {
        ctx.fillStyle = '#b9c2cc'; ctx.beginPath(); ctx.arc(x, y - 13, 7, Math.PI, 0); ctx.fill();
        ctx.fillStyle = '#c0392b'; ctx.fillRect(x - 1.5, y - 23, 3, 5);
      }
      // the sword raised
      ctx.strokeStyle = '#e8eef5'; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.moveTo(x + 11, y + 2); ctx.lineTo(x + 11, y - (has('sword') ? 22 : 14)); ctx.stroke();
      ctx.fillStyle = '#e5b53a'; ctx.fillRect(x + 7, y - 1, 8, 2.5);
      // the shield of faith
      if (has('shield')) {
        ctx.fillStyle = '#5b6f9e'; ctx.beginPath(); ctx.ellipse(x - 12, y, 6, 9, 0, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#e5b53a'; ctx.lineWidth = 1.5; ctx.stroke();
        if (s.shield > 0) {
          const k = s.shield / C.shieldCharges;
          ctx.strokeStyle = `rgba(160,200,255,${0.35 + 0.4 * k})`; ctx.lineWidth = 3;
          ctx.beginPath(); ctx.arc(x, y + 6, 34, Math.PI * 1.18, Math.PI * 1.82); ctx.stroke();
        }
      }
      ctx.globalAlpha = 1;
    }

    // A temptation: a dark, smoky flame with its name on a tag, so you can see what you're overcoming.
    function drawFoe(f, now) {
      const flick = Math.sin(now / 120 + f.hx) * 1.5;
      const hurt = f.hp < L.KINDS[f.kind].hp;
      ctx.save(); ctx.translate(f.x, f.y);
      const core = f.kind === 'storm' ? '#7a1f2b' : f.kind === 'cloud' ? '#5b2a55' : '#3b2f5c';
      // the smoky flame
      const g = ctx.createRadialGradient(0, 2, 2, 0, 0, f.r + 4);
      g.addColorStop(0, f.kind === 'storm' ? '#ff6b3d' : '#b85cff');
      g.addColorStop(0.45, core); g.addColorStop(1, 'rgba(20,10,30,0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(0, -f.r - 6 - flick);
      ctx.bezierCurveTo(f.r * 0.9, -f.r * 0.4, f.r, f.r * 0.5, 0, f.r * 0.75);
      ctx.bezierCurveTo(-f.r, f.r * 0.5, -f.r * 0.9, -f.r * 0.4, 0, -f.r - 6 + flick);
      ctx.fill();
      ctx.fillStyle = '#ffd36b';                                   // narrowed eyes
      ctx.beginPath(); ctx.ellipse(-4, -2, 2.4, 1.4, 0.3, 0, Math.PI * 2); ctx.ellipse(4, -2, 2.4, 1.4, -0.3, 0, Math.PI * 2); ctx.fill();
      // the name tag
      ctx.font = 'bold 9.5px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      const tw = Math.max(26, Math.min(48, ctx.measureText(f.name).width + 8));
      ctx.fillStyle = hurt ? 'rgba(255,255,255,0.95)' : 'rgba(15,10,25,0.85)';
      ArcadeUtil.roundRect(ctx, -tw / 2, f.r * 0.55, tw, 13, 6.5); ctx.fill();
      ctx.strokeStyle = f.kind === 'storm' ? '#ff8a5a' : '#c9a2ff'; ctx.lineWidth = 1; ctx.stroke();
      ctx.fillStyle = hurt ? '#3b2f5c' : '#fff';
      ctx.fillText(f.name, 0, f.r * 0.55 + 7, tw - 4);
      ctx.textAlign = 'start'; ctx.textBaseline = 'alphabetic';
      if (L.KINDS[f.kind].hp > 1) {                                 // pips: strikes still needed
        for (let i = 0; i < f.hp; i++) { ctx.fillStyle = '#ffd36b'; ctx.beginPath(); ctx.arc(-((f.hp - 1) * 3) + i * 6, -f.r - 9, 1.8, 0, Math.PI * 2); ctx.fill(); }
      }
      ctx.restore();
    }

    function drawDart(d) {
      const ang = Math.atan2(d.vy, d.vx);
      ctx.save(); ctx.translate(d.x, d.y); ctx.rotate(ang);
      const g = ctx.createLinearGradient(-14, 0, 4, 0);
      g.addColorStop(0, 'rgba(255,120,30,0)'); g.addColorStop(1, '#ff8a2a');
      ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(-5, 0, 10, 3.5, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#ffe08a'; ctx.beginPath(); ctx.moveTo(6, 0); ctx.lineTo(0, -2.5); ctx.lineTo(0, 2.5); ctx.fill();
      ctx.restore();
    }

    function draw(now, dt) {
      const s = state;
      const g = ctx.createLinearGradient(0, 0, 0, C.H);
      g.addColorStop(0, '#141a33'); g.addColorStop(1, '#2b2748');
      ctx.fillStyle = g; ctx.fillRect(0, 0, C.W, C.H);
      stars.forEach(st => {
        st.y += st.v * dt; if (st.y > C.H) { st.y = 0; st.x = Math.random() * C.W; }
        ctx.fillStyle = `rgba(255,255,255,${0.35 + st.s * 0.3})`; ctx.fillRect(st.x, st.y, st.s, st.s);
      });
      // the ground the player stands on
      ctx.fillStyle = 'rgba(255,255,255,0.06)'; ctx.fillRect(0, C.py + 14, C.W, C.H - C.py - 14);
      s.foes.forEach(f => { if (f.hp > 0) drawFoe(f, now); });
      ctx.fillStyle = '#fff6d0';
      s.shots.forEach(b => {
        ctx.save(); ctx.shadowColor = '#ffe9a0'; ctx.shadowBlur = 8;
        ArcadeUtil.roundRect(ctx, b.x - 1.8, b.y - 8, 3.6, 14, 2); ctx.fill(); ctx.restore();
      });
      s.darts.forEach(drawDart);
      drawPlayer(now);
      s.pops.forEach(p => {
        ctx.globalAlpha = Math.min(1, p.life * 2); ctx.fillStyle = '#ffe08a'; ctx.font = 'bold 12px sans-serif'; ctx.textAlign = 'center';
        ctx.fillText((p.name ? p.name + ' overcome ' : '') + '+' + p.pts, p.x, p.y); ctx.globalAlpha = 1; ctx.textAlign = 'start';
      });
      for (let i = sparks.length - 1; i >= 0; i--) {
        const p = sparks[i]; p.life -= dt; p.x += p.vx * dt; p.y += p.vy * dt;
        if (p.life <= 0) { sparks.splice(i, 1); continue; }
        ctx.fillStyle = p.c; ctx.globalAlpha = Math.min(1, p.life * 2.5); ctx.fillRect(p.x - 1.5, p.y - 1.5, 3, 3); ctx.globalAlpha = 1;
      }
      if (!s.started) {
        ctx.fillStyle = 'rgba(255,255,255,0.92)'; ctx.font = 'bold 18px sans-serif'; ctx.textAlign = 'center';
        ctx.fillText('Drag or press ← → to begin', C.W / 2, 300);
        ctx.font = '13px sans-serif'; ctx.fillText('Put on the whole armour of God', C.W / 2, 322);
        ctx.textAlign = 'start';
      }
    }

    function burst(x, y, c, n) { for (let i = 0; i < n; i++) { const a = Math.random() * Math.PI * 2, v = 40 + Math.random() * 120; sparks.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 0.5 + Math.random() * 0.3, c }); } }

    // ---- input and loop ----
    let dragging = false;
    const unbindPointer = ArcadeUtil.bindPointer(canvas, {
      onDown: p => { dragging = true; L.aim(state, p.x); },
      onMove: p => { if (dragging) L.aim(state, p.x); },
      onUp: () => { dragging = false; L.stopAim(state); }
    }, { wide: true });
    const keys = { l: false, r: false };
    function onKey(e) {
      if (ArcadeUtil.typingInField(e)) return;
      const down = e.type === 'keydown';
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') keys.l = down;
      else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') keys.r = down;
      else { if (down && ArcadeUtil.isGameKey(e)) { e.preventDefault(); if (e.key === ' ' && !state.started) L.move(state, 0); } return; }
      e.preventDefault();
      L.move(state, keys.l === keys.r ? 0 : keys.l ? -1 : 1);
    }
    window.addEventListener('keydown', onKey);
    window.addEventListener('keyup', onKey);

    reset();
    const unfit = ArcadeUtil.autoFit(canvas, container);
    const stopLoop = ArcadeUtil.loop((dt, now) => {
      const before = state.foes.map(f => f.hp);
      const ev = L.step(state, dt);
      state.foes.forEach((f, i) => { if (before[i] > 0 && f.hp <= 0) burst(f.x, f.y, '#c9b6ff', 12); });
      if (ev.includes('quench')) burst(state.px, C.py - 34, '#a0c8ff', 8);
      if (ev.includes('hit')) { burst(state.px, C.py, '#ff8a2a', 16); if (navigator.vibrate) { try { navigator.vibrate(70); } catch (e) { /* not supported */ } } }
      if (ev.includes('armor-saved')) ArcadeUtil.toast(stage, 'The breastplate held!', 1000);
      if (ev.includes('armor')) {
        const a = L.ARMOR[state.armor - 1];
        ArcadeUtil.wonLevel('galaga', state.wave);
        dragging = false; L.stopAim(state);
        ArcadeUtil.verseCard(stage, { kicker: `Wave ${state.wave} overcome`, title: a.name, verse: VERSES[state.armor - 1], button: 'Put it on', note: a.perk + (state.armor === L.ARMOR.length ? '. The whole armour of God: stand!' : '') });
      } else if (ev.includes('wave-clear')) ArcadeUtil.toast(stage, 'Wave ' + state.wave + ' cleared!', 1400);
      updateHud();
      if (state.over && !overShown) { overShown = true; setTimeout(() => { if (state.over && !overlay) showEnd(); }, 600); }
      draw(now, dt);
    });

    return {
      unmount() { stopLoop(); unbindPointer(); unfit(); window.removeEventListener('keydown', onKey); window.removeEventListener('keyup', onKey); },
      _state: () => state,
      _sprites(c2) {
        const keep = ctx; ctx = c2;
        return { list: Object.keys(L.KINDS).map(kind => ({ name: kind, draw() {
          const f = { kind, hp: L.KINDS[kind].hp, r: L.KINDS[kind].r, name: '', x: 100, y: 100, hx: 0 }, b = L.flame(f);
          drawFoe(f, 0);
          return { l: 100 - b.w, r: 100 + b.w };
        } })), done() { ctx = keep; } };
      }
    };
  }
});
