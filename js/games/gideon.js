// gideon.js
// "Gideon's 300": three companies round the camp of Midian at night (Judges 7).
// “He divided the three hundred men into three companies, and he put a trumpet in every man's
// hand, with empty pitchers, and lamps within the pitchers.” (Judges 7:16)
// “Look on me, and do likewise ... as I do, so shall ye do.” (Judges 7:17)
//
// Part 0, the water (7:4-7): “Every one that lappeth of the water with his tongue, as a dog lappeth,
// him shalt thou set by himself.” Men come down to the water and drink. Tap the ones who lap,
// “putting their hand to their mouth” (7:6), and let the ones who bow down on their knees go home.
// Each one you choose stands for ten men: choose thirty to make the three hundred.
// Part 1, take your places: creep each company closer to the camp, one ridge at a time, but only
// while the Midianite watchman looks away (his lantern turns green). Move while he's looking
// (red) and he spots you: that company slips back a ridge.
// Part 2, do as Gideon does: at the middle watch (7:19) Gideon gives the signals, and you repeat
// them in the same order with the buttons (or keys 1-4): blow the trumpets, break the pitchers,
// hold up the lamps, and shout. Each round is longer. The last one is the real thing: they
// “blew the trumpets, and brake the pitchers, and held the lamps ... and they cried, The sword of
// the LORD, and of Gideon” (7:20). Then the whole host runs and flees (7:21).
//
// GideonLogic (no DOM) is tested in Node (tests/unit/gideon.test.js).

const GideonLogic = (() => {
  const CFG = Object.freeze({ W: 360, H: 480, steps: 3, companies: 3, showGap: 0.75,
    keep: 30, slots: [36, 84, 132, 180, 228, 276, 324], bankY: 268, startY: 128, tapR: 30, lapShare: 0.36 });
  const ACTIONS = ['horn', 'jar', 'lamp', 'shout'];
  const LABELS = { horn: 'Blow the trumpets', jar: 'Break the pitchers', lamp: 'Hold up the lamps', shout: 'Shout!' };
  // Signal rounds: random ones that grow, then the real order of Judges 7:20.
  const ROUND_LENGTHS = [3, 4, 5];

  function newState(rng) {
    return {
      cfg: CFG, rng: rng || Math.random, phase: 'water', t: 0, score: 0, over: false,
      men: [], kept: 0, wrongTaps: 0, missedLappers: 0, nextMan: 0.3, manId: 1, waterT: 0,
      pos: [0, 0, 0], spotted: 0, guard: 'away', guardT: 2.2, guardAngle: 0, lastMove: null,
      round: 0, seq: [], shown: 0, showT: 0, input: [], slips: 0, finaleT: 0, flash: null
    };
  }

  // ---- part 0: the water ----
  function spawnMan(s) {
    const free = CFG.slots.filter(x => !s.men.some(m => m.slot === x && m.state !== 'gone' && m.state !== 'kept'));
    if (!free.length) return;
    const slot = free[Math.floor(s.rng() * free.length)];
    const lapper = s.rng() < CFG.lapShare;
    const pace = Math.min(1, s.kept / CFG.keep);
    s.men.push({ id: s.manId++, slot, x: slot, y: CFG.startY, lapper, state: 'walk', t: 0, drink: 2.1 - pace * 0.9, look: Math.floor(s.rng() * 5) });
  }
  // Tap a man at (x, y). Returns 'kept', 'wrong', 'early' (not drinking yet) or null.
  function tapMan(s, x, y) {
    if (s.phase !== 'water') return null;
    let best = null, bd = CFG.tapR;
    s.men.forEach(m => { if (m.state !== 'drink' && m.state !== 'walk') return; const d = Math.hypot(m.x - x, m.y - y); if (d < bd) { bd = d; best = m; } });
    if (!best) return null;
    return chooseMan(s, best.id);
  }
  function chooseMan(s, id) {
    const m = s.men.find(q => q.id === id);
    if (!m || s.phase !== 'water') return null;
    if (m.state === 'walk') return 'early';
    if (m.state !== 'drink') return null;
    if (!m.lapper) { s.wrongTaps++; s.score = Math.max(0, s.score - 15); m.state = 'home'; m.t = 0; return 'wrong'; }
    m.state = 'kept'; m.t = 0; s.kept++; s.score += 20;
    if (s.kept >= CFG.keep) { s.phase = 'sneak'; s.score += Math.max(0, 300 - s.wrongTaps * 30 - s.missedLappers * 10); s.men.forEach(q => { if (q.state !== 'kept') q.state = 'gone'; }); }
    return 'kept';
  }
  const drinking = s => s.men.filter(m => m.state === 'drink').sort((a, b) => a.x - b.x);
  // For the tests: skip the water and start at the camp.
  function startSneak(s) { s.phase = 'sneak'; s.kept = CFG.keep; s.men = []; }

  // ---- part 1 ----
  // Move company i one ridge closer. Returns 'moved', 'placed', 'spotted' or null.
  function advance(s, i) {
    if (s.phase !== 'sneak' || s.pos[i] >= CFG.steps) return null;
    s.lastMove = { i, t: s.t };
    if (s.guard === 'looking') {
      s.spotted++;
      s.pos[i] = Math.max(0, s.pos[i] - 1);
      s.score = Math.max(0, s.score - 40);
      return 'spotted';
    }
    s.pos[i]++;
    s.score += s.guard === 'turning' ? 40 : 25;      // a bold move just before he turns back scores more
    if (s.pos.every(p => p >= CFG.steps)) { startSignals(s); return 'placed'; }
    return 'moved';
  }

  // ---- part 2 ----
  function makeSeq(s) {
    const n = ROUND_LENGTHS[s.round];
    if (n == null) return ['horn', 'jar', 'lamp', 'shout'];                          // Judges 7:20
    const out = [];
    for (let i = 0; i < n; i++) {
      let a;
      do { a = ACTIONS[Math.floor(s.rng() * 3)]; } while (out.length && a === out[out.length - 1] && s.rng() < 0.7);
      out.push(a);
    }
    return out;
  }
  function startSignals(s) {
    s.phase = 'watch';
    s.score += Math.max(0, 300 - s.spotted * 60);
    s.round = 0;
    newRound(s);
  }
  function newRound(s) {
    s.seq = makeSeq(s);
    s.shown = 0; s.showT = -0.8; s.input = []; s.phase = 'watch';
  }
  const lastRound = s => s.round >= ROUND_LENGTHS.length;

  // Do one of the four actions. Returns 'ok', 'round', 'wrong', 'early' or 'victory'.
  function press(s, a) {
    if (s.phase === 'watch') return 'early';
    if (s.phase !== 'repeat') return null;
    const want = s.seq[s.input.length];
    if (a !== want) { s.slips++; s.score = Math.max(0, s.score - 50); s.flash = { a, ok: false, t: s.t }; const again = s.seq; newRound(s); s.seq = again; return 'wrong'; }   // the same signal, shown again
    s.input.push(a);
    s.flash = { a, ok: true, t: s.t };
    s.score += 30;
    if (s.input.length === s.seq.length) {
      if (lastRound(s)) { s.phase = 'finale'; s.finaleT = 0; s.score += 500 + Math.max(0, 300 - s.slips * 50); return 'victory'; }
      s.score += 100 * (s.round + 1);
      s.round++;
      newRound(s);
      return 'round';
    }
    return 'ok';
  }

  // Advance by dt seconds. Events: 'guard:<state>', 'show:<action>', 'your-turn', 'fled'.
  function step(s, dt) {
    const ev = [];
    if (s.over) return ev;
    s.t += dt;
    if (s.phase === 'water') {
      s.waterT += dt;
      s.nextMan -= dt;
      if (s.nextMan <= 0) { spawnMan(s); s.nextMan = Math.max(0.4, 0.8 - s.kept / CFG.keep * 0.4) * (0.7 + s.rng() * 0.6); }
      s.men.forEach(m => {
        m.t += dt;
        if (m.state === 'walk') { m.y += 90 * dt; if (m.y >= CFG.bankY) { m.y = CFG.bankY; m.state = 'drink'; m.t = 0; } }
        else if (m.state === 'drink' && m.t >= m.drink) {
          if (m.lapper) { s.missedLappers++; ev.push('missed'); }
          m.state = 'home'; m.t = 0;                                  // “let all the other people go every man unto his place” (7:7)
        } else if (m.state === 'home') { m.y -= 80 * dt; if (m.y < CFG.startY - 20) m.state = 'gone'; }
      });
      s.men = s.men.filter(m => m.state !== 'gone');
    } else if (s.phase === 'sneak') {
      s.guardT -= dt;
      if (s.guard === 'looking') s.guardAngle += dt * 1.5;
      if (s.guardT <= 0) {
        if (s.guard === 'away') { s.guard = 'turning'; s.guardT = 0.7; }
        else if (s.guard === 'turning') { s.guard = 'looking'; s.guardT = 1.3 + s.rng() * 1.2; }
        else { s.guard = 'away'; s.guardT = 1.6 + s.rng() * 1.8; }
        ev.push('guard:' + s.guard);
      }
    } else if (s.phase === 'watch') {
      s.showT += dt;
      while (s.showT >= CFG.showGap && s.shown < s.seq.length) { s.showT -= CFG.showGap; ev.push('show:' + s.seq[s.shown]); s.shown++; }
      if (s.shown >= s.seq.length && s.showT >= CFG.showGap * 0.8) { s.phase = 'repeat'; ev.push('your-turn'); }
    } else if (s.phase === 'finale') {
      s.finaleT += dt;
      if (s.finaleT >= 4) { s.phase = 'done'; s.over = true; ev.push('fled'); }
    }
    return ev;
  }

  return { CFG, ACTIONS, LABELS, ROUND_LENGTHS, newState, advance, press, step, startSignals, tapMan, chooseMan, drinking, startSneak };
})();

GameRegistry.register({
  id: 'gideon',
  arcade: true,
  title: "Gideon's 300",
  sub: 'Choose the 300, then trumpets, pitchers and lamps',
  mount(container) {
    const L = GideonLogic, C = L.CFG, W = C.W, H = C.H;
    const CENTER = { x: 180, y: 250 };
    // three companies, each on its own side, with three ridges from far to near
    const PATHS = [
      [{ x: 40, y: 120 }, { x: 72, y: 160 }, { x: 100, y: 196 }, { x: 118, y: 218 }],
      [{ x: 320, y: 120 }, { x: 288, y: 160 }, { x: 260, y: 196 }, { x: 242, y: 218 }],
      [{ x: 180, y: 455 }, { x: 180, y: 410 }, { x: 180, y: 368 }, { x: 180, y: 338 }]
    ];
    const ICON = { horn: '\u{1F4EF}', jar: '\u{1F3FA}', lamp: '\u{1F525}', shout: '\u{1F4E3}' };

    const hint = document.createElement('p');
    hint.className = 'hint';
    hint.style.margin = '0 0 8px';
    const hud = ArcadeUtil.makeHud();
    const canvas = ArcadeUtil.makeCanvas(W, H, { hidpi: true });
    const ctx = ArcadeUtil.context(canvas);
    const stage = ArcadeUtil.makeStage(canvas);
    const pad = document.createElement('div');
    pad.className = 'gd-pad';
    container.appendChild(hint);
    container.appendChild(hud.el);
    container.appendChild(stage);
    container.appendChild(pad);

    let state, overlay, overShown, shown = '', bits = [], demo = null, shards = [], fleeing = [], cursor = 0, lastPhase = null;
    let best = ArcadeUtil.bestScore('gideon');

    function reset() {
      state = L.newState();
      if (overlay) { overlay.remove(); overlay = null; }
      overShown = false; shown = ''; bits = []; demo = null; shards = []; fleeing = [];
      buildPad();
      updateHud();
    }

    function buildPad() {
      const s = state;
      lastPhase = s.phase;
      if (s.phase === 'water') {
        hint.innerHTML = '<strong>The water (Judges 7:5-6):</strong> tap the men who lap with a <strong>hand to the mouth</strong>. Let the ones who kneel down to drink go home. (Keys: ← → to pick a man, Space to choose him.)';
        pad.className = 'gd-pad';
        pad.innerHTML = '';
        return;
      }
      if (s.phase === 'sneak') {
        hint.innerHTML = '<strong>Take your places:</strong> tap a company to creep it closer, but only while the watchman’s lantern is <strong style="color:#4c7a4c">green</strong>. Red means he’s looking!';
        pad.className = 'gd-pad gd-move';
        pad.innerHTML = ['Left', 'Right', 'Front'].map((n, i) => `<button type="button" class="gd-btn" data-co="${i}">Move ${n.toLowerCase()} company<small>${s.pos[i]}/${C.steps}</small></button>`).join('');
        pad.querySelectorAll('[data-co]').forEach(b => b.addEventListener('pointerdown', e => { e.preventDefault(); move(+b.dataset.co); }));
        pad.querySelectorAll('[data-co]').forEach(b => b.addEventListener('click', e => { if (e.detail === 0) move(+b.dataset.co); }));
      } else {
        hint.innerHTML = '<strong>Do as Gideon does:</strong> watch his signals, then repeat them in the same order (Judges 7:17). Keys 1–4 work too.';
        pad.className = 'gd-pad gd-acts';
        const SHORT = { horn: 'Trumpets', jar: 'Pitchers', lamp: 'Lamps', shout: 'Shout!' };
        pad.innerHTML = L.ACTIONS.map((a, i) => `<button type="button" class="gd-btn gd-act" data-act="${a}" aria-label="${L.LABELS[a]}"><span>${ICON[a]}</span>${SHORT[a]}<small>${i + 1}</small></button>`).join('');
        pad.querySelectorAll('[data-act]').forEach(b => {
          b.addEventListener('pointerdown', e => { e.preventDefault(); act(b.dataset.act); });
          b.addEventListener('click', e => { if (e.detail === 0) act(b.dataset.act); });
        });
      }
    }

    function updateHud() {
      const s = state;
      const key = [s.score, s.phase, s.pos.join(), s.round, s.input.length, s.spotted, s.kept, s.wrongTaps].join('|');
      if (key === shown) return;
      shown = key;
      hud.setScore('Score: ' + s.score + '   ⭐ Best: ' + Math.max(best, s.score));
      hud.setStatus(s.phase === 'water' ? `Chosen: ${s.kept * 10} of 300` + (s.wrongTaps ? `   ✗ ${s.wrongTaps}` : '') : s.phase === 'sneak' ? `In place: ${s.pos.filter(p => p >= C.steps).length}/3` + (s.spotted ? `   \u{1F441}️ ${s.spotted}` : '') :
        s.phase === 'watch' ? 'Watch Gideon…' : s.phase === 'repeat' ? `Your turn: ${s.input.length}/${s.seq.length}` : 'The host fled!');
      pad.querySelectorAll('[data-co]').forEach((b, i) => { b.querySelector('small').textContent = `${s.pos[i]}/${C.steps}`; b.disabled = s.pos[i] >= C.steps; });
      pad.classList.toggle('waiting', s.phase === 'watch');
    }

    function move(i) {
      const res = L.advance(state, i);
      if (res === 'spotted') { ArcadeUtil.toast(stage, 'Spotted! That company slips back. Wait for green.', 1300); if (navigator.vibrate) { try { navigator.vibrate(80); } catch (e) { /* not supported */ } } }
      if (res === 'placed') { buildPad();
        ArcadeUtil.verseCard(stage, { kicker: 'Round about the camp', title: 'The dream in the camp', verse: { text: 'When Gideon heard the telling of the dream, and the interpretation thereof, that he worshipped, and returned into the host of Israel, and said, Arise', ref: 'Judges 7:15' }, note: 'Watch Gideon’s signals, then do the same.' });
      }
      updateHud();
    }

    function act(a) {
      const s = state, res = L.press(s, a);
      const btn = pad.querySelector(`[data-act="${a}"]`);
      if (btn) { btn.classList.remove('hit', 'miss'); void btn.offsetWidth; btn.classList.add(res === 'wrong' ? 'miss' : 'hit'); }
      if (res === 'early') ArcadeUtil.toast(stage, 'Wait: watch Gideon first (“Look on me”, 7:17)', 1200);
      if (res === 'wrong') ArcadeUtil.toast(stage, 'Out of step! Watch again…', 1200);
      if (res && res !== 'wrong' && res !== 'early') effect(a);
      if (res === 'round') ArcadeUtil.toast(stage, 'Just like Gideon!', 900);
      if (res === 'victory') {
        ArcadeUtil.toast(stage, '“The sword of the LORD, and of Gideon!”', 2600);
        for (let i = 0; i < 14; i++) fleeing.push({ x: CENTER.x + (Math.random() - 0.5) * 90, y: CENTER.y + (Math.random() - 0.5) * 50, vx: (Math.random() - 0.5) * 160, vy: (Math.random() - 0.5) * 120 });
      }
      updateHud();
    }

    function effect(a) {
      PATHS.forEach((p, i) => {
        const pt = p[state.pos[i]] || p[C.steps];
        if (a === 'jar') for (let k = 0; k < 8; k++) shards.push({ x: pt.x, y: pt.y - 6, vx: (Math.random() - 0.5) * 120, vy: -Math.random() * 120, life: 0.7 });
        else bits.push({ x: pt.x, y: pt.y - 12, a, life: 0.9 });
      });
    }

    function showEnd() {
      const isNewBest = ArcadeUtil.saveScore('gideon', state.score);
      if (isNewBest) best = state.score;
      overlay = ArcadeUtil.showResult(stage, {
        game: "Gideon's 300", score: state.score, isNewBest, best,
        title: 'All the host ran, and cried, and fled!',
        text: `${state.wrongTaps ? state.wrongTaps + ' kneeler' + (state.wrongTaps === 1 ? '' : 's') + ' chosen by mistake' : 'Chose only men who lapped'} • ` + (state.spotted ? `Spotted ${state.spotted} time${state.spotted === 1 ? '' : 's'}` : 'Never spotted') + (state.slips ? ` • ${state.slips} slip${state.slips === 1 ? '' : 's'} in the signals.` : ' • every signal perfect.') + ' Three hundred were enough, because the LORD fought for them.',
        verse: '“And they stood every man in his place round about the camp: and all the host ran, and cried, and fled.” (Judges 7:21)',
        button: 'Play again', onRestart: reset,
        celebrate: 'fireworks'
      });
    }

    // ---- drawing ----
    const ROBES = ['#7c3f58', '#3f6a8f', '#5d7a3c', '#a5652e', '#6b5a8a'];
    function waterScene(now) {
      const s = state;
      const g = ctx.createLinearGradient(0, 0, 0, H);
      g.addColorStop(0, '#f0b886'); g.addColorStop(0.45, '#c9a97a'); g.addColorStop(1, '#8a9a5a');
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);                                   // evening by the well of Harod (7:1)
      ctx.fillStyle = '#9fb06a'; ctx.beginPath(); ctx.moveTo(0, 110); ctx.quadraticCurveTo(180, 70, W, 110); ctx.lineTo(W, H); ctx.lineTo(0, H); ctx.fill();
      ctx.fillStyle = 'rgba(80,90,40,0.35)'; for (let i = 0; i < 9; i++) { ctx.beginPath(); ctx.moveTo(i * 44, 112); ctx.lineTo(i * 44 + 6, 96); ctx.lineTo(i * 44 + 12, 112); ctx.fill(); }   // the thousands waiting
      const wy = C.bankY + 14;                                                        // the water
      const wg = ctx.createLinearGradient(0, wy, 0, wy + 60); wg.addColorStop(0, '#4f8fbf'); wg.addColorStop(1, '#2a5f86');
      ctx.fillStyle = wg; ctx.beginPath(); ctx.moveTo(0, wy);
      for (let x = 0; x <= W; x += 12) ctx.lineTo(x, wy + Math.sin(now / 400 + x / 30) * 3);
      ctx.lineTo(W, wy + 60); ctx.lineTo(0, wy + 60); ctx.fill();
      ctx.fillStyle = '#8a9a5a'; ctx.fillRect(0, wy + 60, W, H);
      // the chosen, standing by themselves (7:5), and Gideon
      ctx.fillStyle = 'rgba(20,30,45,0.7)'; ArcadeUtil.roundRect(ctx, 10, 410, W - 20, 58, 10); ctx.fill();
      for (let i = 0; i < s.kept; i++) {
        const x = 24 + (i % 15) * 21, y = 426 + Math.floor(i / 15) * 24;
        ctx.fillStyle = ROBES[i % ROBES.length]; ArcadeUtil.roundRect(ctx, x - 5, y, 10, 13, 4); ctx.fill();
        ctx.fillStyle = '#c99a6b'; ctx.beginPath(); ctx.arc(x, y - 3, 4, 0, Math.PI * 2); ctx.fill();
      }
      if (!s.kept) { ctx.fillStyle = '#fff'; ctx.font = 'bold 11px sans-serif'; ctx.textAlign = 'center'; ctx.fillText('The men who lap will stand here', W / 2, 444); ctx.textAlign = 'start'; }
      const sel = L.drinking(s)[cursor];
      s.men.forEach(m => {
        const x = m.x, y = m.y, robe = ROBES[m.look];
        if (m.state === 'kept') return;
        ctx.save(); ctx.translate(x, y); ctx.scale(1.45, 1.45); ctx.translate(-x, -y);      // drawn large enough to tell apart on a phone
        ctx.globalAlpha = m.state === 'home' ? Math.max(0, 1 - m.t) : 1;
        ctx.fillStyle = 'rgba(0,0,0,0.15)'; ctx.beginPath(); ctx.ellipse(x, y + 12, 12, 4, 0, 0, Math.PI * 2); ctx.fill();
        if (m.state === 'drink' && !m.lapper) {                                        // bowed down on his knees, face to the water
          ctx.fillStyle = robe; ArcadeUtil.roundRect(ctx, x - 12, y - 4, 24, 13, 6); ctx.fill();
          ctx.fillStyle = '#c99a6b'; ctx.beginPath(); ctx.arc(x + 2, y + 12, 5, 0, Math.PI * 2); ctx.fill();
          ctx.strokeStyle = 'rgba(255,255,255,0.7)'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(x + 2, y + 17, 6 + Math.sin(now / 150) * 1.5, 0, Math.PI); ctx.stroke();
        } else if (m.state === 'drink') {                                              // lapping, hand to his mouth (7:6)
          ctx.fillStyle = robe; ArcadeUtil.roundRect(ctx, x - 7, y - 10, 14, 20, 5); ctx.fill();
          ctx.fillStyle = '#c99a6b'; ctx.beginPath(); ctx.arc(x, y - 15, 5.5, 0, Math.PI * 2); ctx.fill();
          ctx.strokeStyle = '#c99a6b'; ctx.lineWidth = 3.5; ctx.lineCap = 'round';
          const lift = Math.abs(Math.sin(now / 260 + m.id));
          ctx.beginPath(); ctx.moveTo(x + 5, y - 6); ctx.lineTo(x + 9, y + 6 - lift * 16); ctx.stroke();
          ctx.fillStyle = '#9fd0f0'; ctx.beginPath(); ctx.arc(x + 9, y + 4 - lift * 16, 2.2, 0, Math.PI * 2); ctx.fill();
        } else {                                                                       // walking down to the water, or home again
          const step = Math.sin(now / 110 + m.id) * 2;
          ctx.fillStyle = robe; ArcadeUtil.roundRect(ctx, x - 7, y - 10, 14, 20 + step * 0.2, 5); ctx.fill();
          ctx.fillStyle = '#c99a6b'; ctx.beginPath(); ctx.arc(x, y - 15, 5.5, 0, Math.PI * 2); ctx.fill();
        }
        if (m.state === 'drink') {                                                     // how long he'll drink
          const k = Math.max(0, 1 - m.t / m.drink);
          ctx.strokeStyle = m === sel ? '#ffe08a' : 'rgba(255,255,255,0.55)'; ctx.lineWidth = m === sel ? 3 : 2;
          ctx.beginPath(); ctx.arc(x, y - 2, 17, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * k); ctx.stroke();
        }
        ctx.globalAlpha = 1;
        ctx.restore();
      });
      if (s.waterT < 4) {
        ctx.fillStyle = 'rgba(20,30,45,0.8)'; ArcadeUtil.roundRect(ctx, 18, 150, W - 36, 58, 12); ctx.fill();
        ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.font = 'bold 13px sans-serif';
        ctx.fillText('Tap the men who lap with a hand to the mouth', W / 2, 172);
        ctx.font = 'italic 12px serif'; ctx.fillText('“By the three hundred men that lapped will I save you” (7:7)', W / 2, 192); ctx.textAlign = 'start';
      }
    }

    function sky(now) {
      const g = ctx.createLinearGradient(0, 0, 0, H);
      g.addColorStop(0, '#0a1024'); g.addColorStop(1, '#1d2740');
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = 'rgba(255,255,255,0.7)';
      for (let i = 0; i < 50; i++) { const x = (i * 71) % W, y = (i * 37) % 110; ctx.globalAlpha = 0.4 + Math.sin(now / 600 + i) * 0.3; ctx.fillRect(x, y, 1.6, 1.6); }
      ctx.globalAlpha = 1;
      ctx.fillStyle = '#f3ecd0'; ctx.beginPath(); ctx.arc(310, 40, 12, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#0a1024'; ctx.beginPath(); ctx.arc(315, 36, 11, 0, Math.PI * 2); ctx.fill();
      // hills round the valley
      ctx.fillStyle = '#26304a'; ctx.beginPath(); ctx.moveTo(0, 150); ctx.quadraticCurveTo(90, 100, 180, 140); ctx.quadraticCurveTo(270, 100, W, 150); ctx.lineTo(W, H); ctx.lineTo(0, H); ctx.fill();
      ctx.fillStyle = '#2f3a52'; ctx.beginPath(); ctx.ellipse(CENTER.x, CENTER.y + 10, 120, 70, 0, 0, Math.PI * 2); ctx.fill();   // the valley floor
    }

    function camp(now) {
      const s = state, finale = s.phase === 'finale' || s.phase === 'done';
      // tents of Midian, "like grasshoppers for multitude" (7:12)
      for (let i = 0; i < 11; i++) {
        const a = i * 2.4, r = 22 + (i % 4) * 18, x = CENTER.x + Math.cos(a) * r * 1.6, y = CENTER.y + Math.sin(a) * r * 0.8;
        ctx.fillStyle = finale ? '#6d5a48' : '#4a4052'; ctx.beginPath(); ctx.moveTo(x - 12, y + 8); ctx.lineTo(x, y - 10); ctx.lineTo(x + 12, y + 8); ctx.fill();
      }
      // the campfire's embers
      ctx.fillStyle = `rgba(255,120,40,${0.5 + Math.sin(now / 150) * 0.2})`; ctx.beginPath(); ctx.arc(CENTER.x, CENTER.y + 6, 5, 0, Math.PI * 2); ctx.fill();
      // the watchman and his lantern (part 1)
      if (s.phase === 'sneak') {
        const col = s.guard === 'away' ? '#5fae5f' : s.guard === 'turning' ? '#e0a030' : '#e04a3a';
        const gx = CENTER.x + 6, gy = CENTER.y - 16;
        if (s.guard === 'looking') {                                   // his gaze sweeps the hillsides
          const ang = s.guardAngle;
          ctx.fillStyle = 'rgba(255,90,60,0.18)';
          ctx.beginPath(); ctx.moveTo(gx, gy); ctx.arc(gx, gy, 230, ang - 0.6, ang + 0.6); ctx.closePath(); ctx.fill();
          ctx.beginPath(); ctx.moveTo(gx, gy); ctx.arc(gx, gy, 230, ang + Math.PI - 0.6, ang + Math.PI + 0.6); ctx.closePath(); ctx.fill();
        }
        ctx.fillStyle = '#8a7a6a'; ArcadeUtil.roundRect(ctx, gx - 5, gy - 2, 10, 14, 4); ctx.fill();
        ctx.fillStyle = '#b5845a'; ctx.beginPath(); ctx.arc(gx, gy - 6, 4.5, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = col; ctx.beginPath(); ctx.arc(gx + 9, gy + 2, 6, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = col; ctx.globalAlpha = 0.35; ctx.beginPath(); ctx.arc(gx + 9, gy + 2, 16, 0, Math.PI * 2); ctx.fill(); ctx.globalAlpha = 1;
        // a big, clear light at the top
        ctx.fillStyle = 'rgba(0,0,0,0.5)'; ArcadeUtil.roundRect(ctx, W / 2 - 70, 10, 140, 30, 15); ctx.fill();
        ctx.fillStyle = col; ctx.beginPath(); ctx.arc(W / 2 - 50, 25, 8, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#fff'; ctx.font = 'bold 12px sans-serif'; ctx.fillText(s.guard === 'away' ? 'Move now!' : s.guard === 'turning' ? 'He’s turning…' : 'Freeze!', W / 2 - 36, 29);
      }
      // sleepers / fleeing soldiers
      if (!finale) {
        for (let i = 0; i < 6; i++) { const x = CENTER.x - 60 + i * 24, y = CENTER.y + 26 + (i % 2) * 8; ctx.fillStyle = '#5a5060'; ArcadeUtil.roundRect(ctx, x - 8, y, 16, 6, 3); ctx.fill(); }
      } else {
        fleeing.forEach(f => {
          f.x += f.vx / 60; f.y += f.vy / 60;
          ctx.fillStyle = '#5a5060'; ArcadeUtil.roundRect(ctx, f.x - 4, f.y - 4, 8, 11, 3); ctx.fill();
          ctx.fillStyle = '#b5845a'; ctx.beginPath(); ctx.arc(f.x, f.y - 7, 3.5, 0, Math.PI * 2); ctx.fill();
          ctx.strokeStyle = '#cfd6de'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(f.x + 4, f.y); ctx.lineTo(f.x + 10, f.y - 6 + Math.sin(now / 80) * 3); ctx.stroke();
        });
      }
    }

    function company(i, now) {
      const s = state, p = PATHS[i][s.pos[i]], finale = s.phase === 'finale' || s.phase === 'done';
      // the path of ridges
      PATHS[i].forEach((q, k) => { if (k <= C.steps) { ctx.fillStyle = k <= s.pos[i] ? 'rgba(255,236,170,0.18)' : 'rgba(255,255,255,0.08)'; ctx.beginPath(); ctx.arc(q.x, q.y, 6, 0, Math.PI * 2); ctx.fill(); } });
      const lit = finale || (s.flash && s.flash.a === 'lamp' && s.t - s.flash.t < 0.8);
      ctx.save(); ctx.translate(p.x, p.y); ctx.scale(1.5, 1.5); ctx.translate(-p.x, -p.y);
      for (let m = 0; m < 3; m++) {
        const x = p.x + (m - 1) * 11, y = p.y + (m % 2) * 4;
        if (lit) { const g = ctx.createRadialGradient(x, y - 12, 1, x, y - 12, 22); g.addColorStop(0, 'rgba(255,200,90,0.9)'); g.addColorStop(1, 'rgba(255,150,40,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y - 12, 22, 0, Math.PI * 2); ctx.fill(); }
        ctx.fillStyle = '#3a3a52'; ArcadeUtil.roundRect(ctx, x - 4, y - 4, 8, 11, 3); ctx.fill();
        ctx.fillStyle = '#9a7a5a'; ctx.beginPath(); ctx.arc(x, y - 7, 3.5, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = lit ? '#ffcc55' : '#a0703a'; ctx.beginPath(); ctx.ellipse(x - 5, y + 1, 3, 4, 0, 0, Math.PI * 2); ctx.fill();   // pitcher (or the lamp, uncovered)
      }
      ctx.restore();
    }

    function draw(now, dt) {
      const s = state;
      if (s.phase === 'water') {
        waterScene(now);
        for (let i = shards.length - 1; i >= 0; i--) {
          const p = shards[i]; p.life -= dt; p.x += p.vx * dt; p.y += p.vy * dt;
          if (p.life <= 0) { shards.splice(i, 1); continue; }
          ctx.fillStyle = '#ffe08a'; ctx.fillRect(p.x, p.y, 3, 3);
        }
        return;
      }
      sky(now);
      camp(now);
      for (let i = 0; i < 3; i++) company(i, now);
      // Gideon's signals (part 2): a big card in the middle
      if (s.phase === 'watch' || s.phase === 'repeat') {
        ctx.fillStyle = 'rgba(10,16,36,0.7)'; ArcadeUtil.roundRect(ctx, 30, 52, W - 60, 56, 14); ctx.fill();
        ctx.fillStyle = '#ffe9a8'; ctx.font = 'bold 11px sans-serif'; ctx.textAlign = 'center';
        ctx.fillText(s.phase === 'watch' ? (L.ROUND_LENGTHS[s.round] == null ? 'THE MIDDLE WATCH: GIDEON’S REAL SIGNAL' : `GIDEON’S SIGNAL ${s.round + 1}: WATCH`) : 'NOW YOU: SAME ORDER', W / 2, 68);
        const n = s.seq.length, w = 34;
        for (let k = 0; k < n; k++) {
          const x = W / 2 - (n * w) / 2 + k * w + w / 2, done = s.phase === 'repeat' ? k < s.input.length : k < s.shown;
          const showing = s.phase === 'watch' && k === s.shown - 1;
          ctx.fillStyle = showing ? 'rgba(255,220,120,0.9)' : done ? 'rgba(255,255,255,0.2)' : 'rgba(255,255,255,0.08)';
          ctx.beginPath(); ctx.arc(x, 90, 14, 0, Math.PI * 2); ctx.fill();
          ctx.font = '16px sans-serif'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#000';
          if (done || showing) ctx.fillText(s.phase === 'repeat' ? ICON[s.input[k]] : ICON[s.seq[k]], x, 91);
          else { ctx.fillStyle = 'rgba(255,255,255,0.5)'; ctx.fillText('?', x, 91); }
          ctx.textBaseline = 'alphabetic';
        }
        ctx.textAlign = 'start';
        if (demo && demo.life > 0) {                                    // Gideon doing it
          demo.life -= dt;
          ctx.globalAlpha = Math.min(1, demo.life * 3);
          ctx.fillStyle = 'rgba(10,16,36,0.85)'; ArcadeUtil.roundRect(ctx, W / 2 - 90, 114, 180, 28, 14); ctx.fill();
          ctx.fillStyle = '#ffe9a8'; ctx.font = 'bold 14px sans-serif'; ctx.textAlign = 'center';
          ctx.fillText('Gideon: ' + L.LABELS[demo.a].toLowerCase(), W / 2, 133); ctx.textAlign = 'start'; ctx.globalAlpha = 1;
        }
      }
      // horn blasts, lamps and shouts as little symbols; shards for the pitchers
      for (let i = bits.length - 1; i >= 0; i--) {
        const b = bits[i]; b.life -= dt; b.y -= 26 * dt;
        if (b.life <= 0) { bits.splice(i, 1); continue; }
        ctx.globalAlpha = Math.min(1, b.life * 2);
        if (b.a === 'horn') { ctx.strokeStyle = '#ffe9a8'; ctx.lineWidth = 2; for (let k = 0; k < 2; k++) { ctx.beginPath(); ctx.arc(b.x, b.y, 8 + (0.9 - b.life) * 30 + k * 6, -2.4, -0.7); ctx.stroke(); } }
        else if (b.a === 'shout') { ctx.fillStyle = '#fff'; ctx.font = 'bold 11px sans-serif'; ctx.textAlign = 'center'; ctx.fillText('!!!', b.x, b.y); ctx.textAlign = 'start'; }
        ctx.globalAlpha = 1;
      }
      for (let i = shards.length - 1; i >= 0; i--) {
        const p = shards[i]; p.life -= dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 300 * dt;
        if (p.life <= 0) { shards.splice(i, 1); continue; }
        ctx.fillStyle = '#c98a4a'; ctx.fillRect(p.x, p.y, 3, 2);
      }
      if (s.phase === 'finale' || s.phase === 'done') {
        ctx.fillStyle = 'rgba(10,16,36,0.75)'; ArcadeUtil.roundRect(ctx, 20, 52, W - 40, 50, 14); ctx.fill();
        ctx.fillStyle = '#ffe9a8'; ctx.font = 'bold 15px serif'; ctx.textAlign = 'center';
        ctx.fillText('“The sword of the LORD, and of Gideon”', W / 2, 82); ctx.textAlign = 'start';
      }
    }

    function chooseAt(res, m) {
      if (res === 'kept') { ArcadeUtil.toast(stage, `${state.kept * 10} chosen`, 600); if (m) for (let k = 0; k < 6; k++) shards.push({ x: m.x, y: m.y - 10, vx: (Math.random() - 0.5) * 80, vy: -Math.random() * 90, life: 0.5 }); }
      if (res === 'wrong') ArcadeUtil.toast(stage, 'He bowed down on his knees to drink: let him go home.', 1300);
      if (res === 'early') ArcadeUtil.toast(stage, 'Wait to see how he drinks.', 800);
      updateHud();
    }
    const unbindPointer = ArcadeUtil.bindPointer(canvas, {
      onDown: p => {
        if (state.phase === 'sneak') {                                   // tap a company to creep it closer
          const near = PATHS.map((q, i) => ({ i, d: Math.hypot(q[state.pos[i]].x - p.x, q[state.pos[i]].y - p.y) })).sort((a, b) => a.d - b.d)[0];
          if (near.d < 44) move(near.i);
          return;
        }
        if (state.phase !== 'water') return;
        let near = null, bd = C.tapR;
        state.men.forEach(m => { const d = Math.hypot(m.x - p.x, m.y - p.y); if ((m.state === 'drink' || m.state === 'walk') && d < bd) { bd = d; near = m; } });
        chooseAt(L.tapMan(state, p.x, p.y), near);
      }
    });
    function onKey(e) {
      if (ArcadeUtil.typingInField(e) || e.repeat) return;
      if (state.phase === 'water') {
        const list = L.drinking(state);
        if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { e.preventDefault(); cursor = Math.max(0, Math.min(list.length - 1, cursor + (e.key === 'ArrowRight' ? 1 : -1))); return; }
        if ((e.key === ' ' || e.key === 'Enter') && list.length) { e.preventDefault(); const m = list[Math.min(cursor, list.length - 1)]; chooseAt(L.chooseMan(state, m.id), m); }
        return;
      }
      if (state.phase === 'sneak' && /^[1-3]$/.test(e.key)) { e.preventDefault(); move(+e.key - 1); }
      else if ((state.phase === 'repeat' || state.phase === 'watch') && /^[1-4]$/.test(e.key)) { e.preventDefault(); act(L.ACTIONS[+e.key - 1]); }
    }
    window.addEventListener('keydown', onKey);

    reset();
    const unfit = ArcadeUtil.autoFit(canvas, container);
    const stopLoop = ArcadeUtil.loop((dt, now) => {
      const ev = L.step(state, dt);
      ev.forEach(e => {
        if (e.startsWith('show:')) { const a = e.slice(5); demo = { a, life: 0.7 }; effectGideon(a); }
        if (e === 'your-turn') ArcadeUtil.toast(stage, 'Your turn: do likewise!', 900);
      });
      if (ev.includes('missed')) ArcadeUtil.toast(stage, 'One who lapped went home. Watch for the hand to the mouth!', 1000);
      if (state.phase === 'sneak' && lastPhase === 'water') {
        buildPad();
        ArcadeUtil.verseCard(stage, { kicker: 'Three hundred chosen', title: 'The same night', verse: { text: 'By the three hundred men that lapped will I save you, and deliver the Midianites into thine hand', ref: 'Judges 7:7' }, note: 'Creep the three companies round the camp, but only while the watchman looks away.' });
      }
      const dl = L.drinking(state).length; if (cursor >= dl) cursor = Math.max(0, dl - 1);
      updateHud();
      if (state.over && !overShown) { overShown = true; setTimeout(() => { if (state.over && !overlay) showEnd(); }, 300); }
      draw(now, dt);
    });
    // Gideon's own company (the front one) shows each signal
    function effectGideon(a) {
      const p = PATHS[2][state.pos[2]];
      if (a === 'jar') for (let k = 0; k < 8; k++) shards.push({ x: p.x, y: p.y - 6, vx: (Math.random() - 0.5) * 120, vy: -Math.random() * 120, life: 0.7 });
      else bits.push({ x: p.x, y: p.y - 12, a, life: 0.9 });
      if (a === 'lamp') state.flash = { a: 'lamp', t: state.t, ok: true };
    }

    return {
      unmount() { stopLoop(); unbindPointer(); unfit(); window.removeEventListener('keydown', onKey); },
      _state: () => state
    };
  }
});
