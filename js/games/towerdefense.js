// towerdefense.js (the file keeps its old name; the game is now "Jericho March")
// Lead the march around Jericho, in step and in silence, for seven days, then shout.
// “Ye shall compass the city, all ye men of war, and go round about the city once. Thus shalt
// thou do six days.” (Joshua 6:3) “And the seventh day ye shall compass the city seven times,
// and the priests shall blow with the trumpets.” (Joshua 6:4) “Ye shall not shout, nor make any
// noise with your voice ... until the day I bid you shout” (Joshua 6:10).
//
// 1. Line up the march in the right order, front to back (Joshua 6:13): the armed men, the seven
//    priests with trumpets of rams' horns, the ark of the LORD, then the rereward.
// 2. March in rhythm. Notes slide toward the circle: tap MARCH (or ←, A, Space) for a footstep,
//    and BLOW (or →, L) for a trumpet blast, right as each one reaches the circle.
// 3. Keep silent: the SHOUT button is there all along, but pressing it before Joshua says so
//    breaks the silence. Six days of one lap, then seven laps on the seventh day.
// 4. At the end of the seventh lap Joshua says "Shout!" (Joshua 6:16). Shout, and the wall falls.
// Missing notes shakes the march's steadiness; if it runs out, that day starts again.
//
// JerichoMarchLogic (no DOM) is tested in Node (tests/unit/towerdefense.test.js).

const JerichoMarchLogic = (() => {
  const CFG = Object.freeze({
    beat: 0.6,                          // seconds per beat on the seventh day (100 beats a minute)
    beats: [0.8, 0.76, 0.72, 0.68, 0.65, 0.62, 0.6],    // the first days are slower
    goods: [0.22, 0.21, 0.2, 0.19, 0.18, 0.17, 0.17],   // and their timing is kinder
    leadIn: 3,                          // beats of count-in before the first note
    lapBeats: 12, lapBeats7: 8,         // beats in one lap: days 1-6, and the faster day 7
    perfect: 0.09, good: 0.17,          // timing windows, in seconds either side
    days: 7,
    shoutWindow: 4                      // seconds to shout once Joshua says so
  });
  const ORDER = ['armed', 'priests', 'ark', 'rereward'];
  const PIECES = {
    armed: { name: 'The armed men', short: 'Armed men', icon: '\u{1F6E1}️' },
    priests: { name: 'Seven priests with trumpets of rams’ horns', short: 'Priests with trumpets', icon: '\u{1F4EF}' },
    ark: { name: 'The ark of the LORD', short: 'The ark', icon: '✨' },
    rereward: { name: 'The rereward (the people behind)', short: 'The rereward', icon: '\u{1F465}' }
  };

  function newState() {
    return {
      cfg: CFG, beat: CFG.beats[0], good: CFG.goods[0], ease: 0, phase: 'lineup', lineup: [], day: 0, lap: 0,
      notes: [], clock: 0, steady: 100, combo: 0, bestCombo: 0,
      score: 0, hits: { perfect: 0, good: 0, miss: 0 }, strays: 0, noise: 0, retries: 0,
      over: false, won: false, shoutAt: 0, fall: 0, last: null
    };
  }

  const lapsFor = day => (day >= 7 ? 7 : 1);
  const beatsFor = day => (day >= 7 ? CFG.lapBeats7 : CFG.lapBeats);

  // The pattern of one lap: footsteps, with a trumpet blast every few beats (every other
  // beat on the seventh day, when they went round seven times).
  function lapPattern(day, lap) {
    const n = beatsFor(day), out = [];
    for (let i = 0; i < n; i++) {
      const horn = day >= 7 ? i % 2 === 1 : (i % 4 === 3 || (day >= 4 && i % 4 === 1 && i > 4));
      out.push(horn ? 'horn' : 'step');
    }
    return out;
  }

  // Lining up: tap the pieces of the march front to back. Returns 'ok', 'wrong' or 'done'.
  function pick(s, piece) {
    if (s.phase !== 'lineup') return null;
    if (piece !== ORDER[s.lineup.length]) return 'wrong';
    s.lineup.push(piece);
    if (s.lineup.length === ORDER.length) { s.phase = 'ready'; s.day = 1; return 'done'; }
    return 'ok';
  }

  function startDay(s) {
    if (s.phase !== 'ready' || s.over) return false;
    s.phase = 'march';
    s.clock = 0; s.lap = 0; s.steady = 100; s.combo = 0;
    s.beat = CFG.beats[s.day - 1] * (1 + s.ease);
    s.good = CFG.goods[s.day - 1] * (1 + s.ease);
    s.notes = [];
    let b = CFG.leadIn;
    for (let lap = 0; lap < lapsFor(s.day); lap++) {
      lapPattern(s.day, lap).forEach(kind => { s.notes.push({ t: b * s.beat, kind, lap, res: null }); b++; });
    }
    s.endAt = b * s.beat + s.beat;
    return true;
  }

  // How far round the walls the march is this day, 0..laps (for drawing).
  function progress(s) {
    if (s.phase !== 'march') return s.phase === 'shout' || s.phase === 'fallen' ? lapsFor(s.day) : 0;
    const b = s.clock / s.beat - CFG.leadIn;
    return Math.max(0, Math.min(lapsFor(s.day), b / beatsFor(s.day)));
  }

  function grade(s, n, res, ev) {
    n.res = res;
    if (res === 'miss') {
      s.hits.miss++; s.combo = 0; s.steady -= 12;
    } else {
      s.hits[res]++; s.combo++; s.bestCombo = Math.max(s.bestCombo, s.combo);
      s.score += (res === 'perfect' ? 100 : 50) + Math.min(50, s.combo * 2);
      s.steady = Math.min(100, s.steady + (res === 'perfect' ? 3 : 1));
    }
    ev.push(res + ':' + n.kind);
  }

  function falter(s, ev) {
    s.phase = 'ready';
    s.retries++;
    s.notes = [];
    ev.push('falter');
  }

  // A press: kind is 'step', 'horn' or 'shout'. Events: 'perfect:step', 'good:horn', 'wrong',
  // 'stray', 'noise', 'falter', 'shout', 'won'.
  function press(s, kind) {
    const ev = [];
    if (s.over) return ev;
    if (kind === 'shout') {
      if (s.phase === 'shout') {
        const early = s.clock - s.shoutAt;
        s.score += 1000 + Math.max(0, Math.round((CFG.shoutWindow - early) * 150));
        s.phase = 'fallen'; s.fall = 0; s.won = true;
        ev.push('shout');
        return ev;
      }
      if (s.phase === 'march' || s.phase === 'ready') {         // broke the silence
        s.noise++; s.combo = 0;
        if (s.phase === 'march') { s.steady -= 25; if (s.steady <= 0) { falter(s, ev); return ev; } }
        ev.push('noise');
      }
      return ev;
    }
    if (s.phase !== 'march') return ev;
    // the nearest note still waiting, within the window
    let best = null, bestD = Infinity;
    for (const n of s.notes) {
      if (n.res) continue;
      const d = Math.abs(n.t - s.clock);
      if (d < bestD) { best = n; bestD = d; }
      if (n.t > s.clock + s.good) break;
    }
    if (!best || bestD > s.good) { s.strays++; s.combo = 0; s.steady -= 4; ev.push('stray'); }
    else if (best.kind !== kind) { s.combo = 0; s.steady -= 8; best.res = 'wrong'; s.hits.miss++; ev.push('wrong'); }
    else grade(s, best, bestD <= CFG.perfect ? 'perfect' : 'good', ev);
    if (s.steady <= 0) falter(s, ev);
    return ev;
  }

  // Advance by dt seconds. Events: 'beat', 'miss:<kind>', 'lap', 'day-done', 'falter', 'shout-now', 'fallen'.
  function step(s, dt) {
    const ev = [];
    if (s.over) return ev;
    if (s.phase === 'fallen') {
      s.fall = Math.min(1, s.fall + dt / 2.4);
      if (s.fall >= 1) { s.over = true; ev.push('fallen'); }
      return ev;
    }
    if (s.phase === 'shout') {
      s.clock += dt;
      if (s.clock - s.shoutAt > CFG.shoutWindow * 3) { s.shoutAt = s.clock; ev.push('shout-now'); }   // reminder
      return ev;
    }
    if (s.phase !== 'march') return ev;
    const before = Math.floor(s.clock / s.beat);
    const lapBefore = Math.floor(progress(s));
    s.clock += dt;
    if (Math.floor(s.clock / s.beat) > before) ev.push('beat');
    for (const n of s.notes) {
      if (!n.res && s.clock - n.t > s.good) grade(s, n, 'miss', ev);
    }
    if (s.steady <= 0) { falter(s, ev); return ev; }
    const lapNow = Math.floor(progress(s));
    if (lapNow > lapBefore && lapNow < lapsFor(s.day)) { s.lap = lapNow; ev.push('lap'); }
    if (s.clock >= s.endAt) {
      s.lap = lapsFor(s.day);
      if (s.day < CFG.days) { s.day++; s.phase = 'ready'; ev.push('day-done'); }
      else { s.phase = 'shout'; s.shoutAt = s.clock; ev.push('shout-now'); }
    }
    return ev;
  }

  function accuracy(s) {
    const n = s.hits.perfect + s.hits.good + s.hits.miss;
    return n ? (s.hits.perfect + s.hits.good * 0.6) / n : 0;
  }

  return { CFG, ORDER, PIECES, newState, pick, startDay, press, step, progress, accuracy, lapsFor, beatsFor, lapPattern };
})();

GameRegistry.register({
  id: 'towerdefense',
  arcade: true,
  title: 'Jericho March',
  sub: 'March, blow the trumpets, then shout',
  mount(container) {
    const L = JerichoMarchLogic, C = L.CFG;
    const W = 360, H = 480, CITY = { x: 180, y: 160 }, RING = { rx: 150, ry: 104 };
    const LANE_Y = 410, HIT_X = 62, PX_PER_SEC = 190;
    const MUTE_KEY = 'codebible.jericho.muted';
    let muted = false;
    try { muted = localStorage.getItem(MUTE_KEY) === '1'; } catch (e) { /* fine */ }

    const hint = document.createElement('p');
    hint.className = 'hint';
    hint.style.margin = '0 0 8px';
    hint.innerHTML = 'Lead the march round Jericho: tap <strong>March</strong> on the footsteps and <strong>Blow</strong> on the trumpets as they reach the circle, and keep silent until Joshua says <strong>Shout!</strong> (Joshua 6)';

    const hud = ArcadeUtil.makeHud();
    const canvas = ArcadeUtil.makeCanvas(W, H, { hidpi: true });
    const ctx = ArcadeUtil.context(canvas);
    const stage = ArcadeUtil.makeStage(canvas);
    const controls = document.createElement('div');
    controls.className = 'jm-controls';
    controls.innerHTML = `
      <button type="button" class="jm-btn jm-march" data-press="step"><span>\u{1F463}</span>March<small>← / Space</small></button>
      <button type="button" class="jm-btn jm-blow" data-press="horn"><span>\u{1F4EF}</span>Blow<small>→</small></button>
      <button type="button" class="jm-btn jm-shout" data-press="shout"><span>\u{1F4E3}</span>SHOUT<small>only when Joshua says</small></button>
      <button type="button" class="jm-mute" aria-label="Sound on or off"></button>`;
    container.appendChild(hint);
    container.appendChild(hud.el);
    container.appendChild(stage);
    container.appendChild(controls);

    let lastPhase = null;
    let state, overlay, overShown, panel = null, flashes = [], waves = [], bricks = [], dust = [], judge = null, shake = 0;
    let best = ArcadeUtil.bestScore('towerdefense');

    // ---- a little sound: a drum on the beat, a ram's horn when you blow, a roar for the shout ----
    let audio = null;
    function ac() {
      if (muted) return null;
      try { audio = audio || new (window.AudioContext || window.webkitAudioContext)(); if (audio.state === 'suspended') audio.resume(); } catch (e) { audio = null; }
      return audio;
    }
    function tone(freq, dur, type, vol, slide) {
      const a = ac(); if (!a) return;
      try {
        const o = a.createOscillator(), g = a.createGain(), f = a.createBiquadFilter();
        o.type = type; o.frequency.setValueAtTime(freq, a.currentTime);
        if (slide) o.frequency.exponentialRampToValueAtTime(freq * slide, a.currentTime + dur);
        f.type = 'lowpass'; f.frequency.value = type === 'sawtooth' ? 1400 : 600;
        g.gain.setValueAtTime(0.0001, a.currentTime);
        g.gain.exponentialRampToValueAtTime(vol, a.currentTime + 0.02);
        g.gain.exponentialRampToValueAtTime(0.0001, a.currentTime + dur);
        o.connect(f); f.connect(g); g.connect(a.destination);
        o.start(); o.stop(a.currentTime + dur + 0.05);
      } catch (e) { /* no sound, no matter */ }
    }
    const drum = () => tone(90, 0.16, 'sine', 0.35, 0.5);
    const horn = () => { tone(233, 0.45, 'sawtooth', 0.12, 1.12); tone(350, 0.4, 'sawtooth', 0.05, 1.08); };
    const roar = () => { for (let i = 0; i < 5; i++) setTimeout(() => tone(120 + Math.random() * 80, 0.6, 'sawtooth', 0.1, 0.7), i * 60); };
    function setMute(m) {
      muted = m;
      try { localStorage.setItem(MUTE_KEY, m ? '1' : '0'); } catch (e) { /* fine */ }
      controls.querySelector('.jm-mute').textContent = m ? '\u{1F507}' : '\u{1F50A}';
    }
    setMute(muted);

    function reset() {
      state = L.newState();
      if (overlay) { overlay.remove(); overlay = null; }
      overShown = false; flashes = []; waves = []; bricks = []; dust = []; judge = null;
      showLineup();
      refresh();
    }

    function refresh() {
      const s = state;
      hud.setScore('Score: ' + s.score + '   ⭐ Best: ' + Math.max(best, s.score));
      hud.setStatus(s.phase === 'lineup' ? 'Line up the march' : s.phase === 'fallen' || s.won ? 'The wall fell!' :
        `Day ${s.day} of 7` + (s.day === 7 && s.phase === 'march' ? ` • lap ${Math.min(7, Math.floor(L.progress(s)) + 1)} of 7` : ''));
      controls.querySelector('.jm-shout').classList.toggle('ready', s.phase === 'shout');
      controls.classList.toggle('off', s.phase !== 'march' && s.phase !== 'shout');
    }

    // ---- panels laid over the field: line-up, the start of each day ----
    function clearPanel() { if (panel) { panel.remove(); panel = null; } }
    function showLineup() {
      clearPanel();
      panel = document.createElement('div');
      panel.className = 'jm-panel';
      const shuffled = L.ORDER.slice().sort(() => Math.random() - 0.5);
      if (shuffled.join() === L.ORDER.join()) shuffled.reverse();
      panel.innerHTML = `<div class="jm-card">
        <p class="jm-kicker">Before the first day</p>
        <h3>Line up the march</h3>
        <p class="hint">Tap them in order, front to back (Joshua 6:13).</p>
        <ol class="jm-slots">${L.ORDER.map((_, i) => `<li data-slot="${i}"><span>${i + 1}</span><em>${i === 0 ? 'front' : i === 3 ? 'back' : ''}</em></li>`).join('')}</ol>
        <div class="jm-pieces">${shuffled.map(p => `<button type="button" class="jm-piece" data-piece="${p}"><span>${L.PIECES[p].icon}</span>${L.PIECES[p].short}</button>`).join('')}</div>
        <p class="jm-msg" aria-live="polite"></p></div>`;
      panel.querySelectorAll('.jm-piece').forEach(b => b.addEventListener('click', () => {
        const res = L.pick(state, b.dataset.piece);
        const msg = panel.querySelector('.jm-msg');
        if (res === 'wrong') {
          b.classList.remove('shake'); void b.offsetWidth; b.classList.add('shake');
          const want = L.ORDER[state.lineup.length];
          msg.textContent = { armed: 'Hint: “the armed men went before them” (Joshua 6:13).', priests: 'Hint: the seven priests with trumpets went “before the ark of the LORD”.', ark: 'Hint: next comes the ark the priests went before.', rereward: 'Hint: “the rereward came after the ark of the LORD”.' }[want];
          return;
        }
        const slot = panel.querySelector(`[data-slot="${state.lineup.length - 1}"]`);
        slot.classList.add('filled');
        slot.innerHTML = `<span>${state.lineup.length}</span><b>${L.PIECES[b.dataset.piece].icon}</b><em>${L.PIECES[b.dataset.piece].short}</em>`;
        b.disabled = true; b.classList.add('used');
        msg.textContent = '';
        if (res === 'done') setTimeout(() => showDayCard(), 700);
        refresh();
      }));
      stage.appendChild(panel);
    }

    const DAYS = [
      { text: 'Ye shall compass the city, all ye men of war, and go round about the city once. Thus shalt thou do six days', ref: 'Joshua 6:3' },
      { text: 'And the second day they compassed the city once, and returned into the camp', ref: 'Joshua 6:14' },
      { text: 'The seven priests bearing the seven trumpets of rams’ horns passed on before the LORD, and blew with the trumpets', ref: 'Joshua 6:8' },
      { text: 'Ye shall not shout, nor make any noise with your voice, neither shall any word proceed out of your mouth, until the day I bid you shout', ref: 'Joshua 6:10' },
      { text: 'So the ark of the LORD compassed the city, going about it once: and they came into the camp, and lodged in the camp', ref: 'Joshua 6:11' },
      { text: 'The armed men went before them; but the rereward came after the ark of the LORD', ref: 'Joshua 6:13' },
      { text: 'On the seventh day, that they rose early about the dawning of the day, and compassed the city after the same manner seven times', ref: 'Joshua 6:15' }
    ];
    function showDayCard(note, again) {
      clearPanel();
      const s = state, d = s.day;
      panel = document.createElement('div');
      panel.className = 'jm-panel';
      const text = d < 7
        ? `Go round about the city <strong>once</strong>. The priests blow the trumpets; everyone else stays silent.`
        : `Rise early: today go round the city <strong>seven times</strong>. Listen for Joshua’s command at the end!`;
      panel.innerHTML = `<div class="jm-card">
        ${note ? `<p class="jm-note">${note}</p>` : ''}
        <p class="jm-kicker">Day ${d} of 7</p>
        <div class="jm-days">${[1, 2, 3, 4, 5, 6, 7].map(i => `<span class="${i < d ? 'done' : i === d ? 'now' : ''}">${i}</span>`).join('')}</div>
        ${again ? '' : `<blockquote>“${DAYS[d - 1].text}”<cite>${DAYS[d - 1].ref}</cite></blockquote>`}
        <p>${text}</p>
        <p class="hint">\u{1F463} March on the footsteps, \u{1F4EF} Blow on the horns.</p>
        </div>`;
      const go = ArcadeUtil.makeOverlayButton(again ? 'Try again' : d === 1 ? 'Start marching' : `March day ${d}`, () => { clearPanel(); ac(); L.startDay(state); refresh(); });
      go.dataset.go = '1';
      panel.firstElementChild.appendChild(go);
      stage.appendChild(panel);
      setTimeout(() => { try { go.focus({ preventScroll: true }); } catch (e) { /* fine */ } }, 50);
      refresh();
    }

    function showEnd() {
      const s = state, acc = Math.round(L.accuracy(s) * 100);
      const isNewBest = ArcadeUtil.saveScore('towerdefense', s.score);
      ArcadeUtil.report('towerdefense', s.won ? 'won' : 'lost');
      if (isNewBest) best = s.score;
      overlay = ArcadeUtil.showResult(stage, {
        game: 'Jericho March', score: s.score, isNewBest, best,
        title: 'The wall fell down flat!',
        text: `${acc}% in step • best streak ${s.bestCombo}` + (s.noise ? ` • broke the silence ${s.noise} time${s.noise === 1 ? '' : 's'}` : ' • kept perfect silence') + (s.retries ? ` • ${s.retries} restart${s.retries === 1 ? '' : 's'}` : ''),
        verse: '“So the people shouted when the priests blew with the trumpets: and it came to pass, when the people heard the sound of the trumpet, and the people shouted with a great shout, that the wall fell down flat.” (Joshua 6:20)',
        button: 'March again', onRestart: reset,
        celebrate: 'fireworks'
      });
    }

    // ---- input ----
    function doPress(kind) {
      const s = state;
      if (kind === 'horn' && (s.phase === 'march' || s.phase === 'shout')) horn();
      if (kind === 'step' && s.phase === 'march') tone(140, 0.08, 'triangle', 0.15, 0.6);
      const ev = L.press(s, kind);
      const btn = controls.querySelector(`[data-press="${kind}"]`);
      if (btn) { btn.classList.remove('hit'); void btn.offsetWidth; btn.classList.add('hit'); }
      ev.forEach(e => {
        const [res] = e.split(':');
        if (res === 'perfect' || res === 'good') { judge = { text: res === 'perfect' ? 'Perfect!' : 'Good', good: true, life: 0.6 }; if (kind === 'horn') waves.push({ life: 1 }); }
        if (e === 'wrong') judge = { text: kind === 'horn' ? 'That was a footstep' : 'That was a trumpet', good: false, life: 0.8 };
        if (e === 'stray') judge = { text: 'Off the beat', good: false, life: 0.5 };
        if (e === 'noise') { judge = { text: 'Shh!', good: false, life: 0.9 }; ArcadeUtil.toast(stage, '“Ye shall not shout ... until the day I bid you shout” (Joshua 6:10)', 2200); }
        if (e === 'shout') { roar(); shake = 1; ArcadeUtil.toast(stage, 'The people shouted with a great shout!', 2000); }
        if (e === 'falter') onFalter();
      });
      refresh();
    }
    function onFalter() {
      if (navigator.vibrate) { try { navigator.vibrate(100); } catch (err) { /* not supported */ } }
      ArcadeUtil.lostLevel('towerdefense', state.day);
      state.ease = ArcadeUtil.ease('towerdefense', state.day);
      showDayCard('The march fell out of step. Take a breath, and go round again.', true);
    }
    controls.querySelectorAll('[data-press]').forEach(b => {
      b.addEventListener('pointerdown', e => { e.preventDefault(); doPress(b.dataset.press); });
      b.addEventListener('click', e => { if (e.detail === 0) doPress(b.dataset.press); });
    });
    controls.querySelector('.jm-mute').addEventListener('click', () => setMute(!muted));
    function onKey(e) {
      if (ArcadeUtil.typingInField(e) || e.repeat) return;
      if (e.target && e.target.tagName === 'BUTTON' && (e.key === ' ' || e.key === 'Enter')) return;
      const k = e.key;
      if (k === 'ArrowLeft' || k === 'a' || k === 'A' || k === 'f' || k === 'F' || k === ' ') { e.preventDefault(); doPress('step'); }
      else if (k === 'ArrowRight' || k === 'l' || k === 'L' || k === 'j' || k === 'J') { e.preventDefault(); doPress('horn'); }
      else if (k === 's' || k === 'S' || k === 'Enter') { e.preventDefault(); doPress('shout'); }
      else if (ArcadeUtil.isGameKey(e)) e.preventDefault();
    }
    window.addEventListener('keydown', onKey);

    // ---- drawing ----
    const ringPt = u => { const a = -Math.PI / 2 + u * Math.PI * 2; return { x: CITY.x + Math.cos(a) * RING.rx, y: CITY.y + Math.sin(a) * RING.ry, a }; };

    function drawLand(now) {
      const g = ctx.createLinearGradient(0, 0, 0, 340);
      const dawn = state.day === 7;
      g.addColorStop(0, dawn ? '#f3c995' : '#cfe0b2'); g.addColorStop(1, '#d9c48f');
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, 340);
      ctx.fillStyle = 'rgba(120,140,70,0.25)';
      for (let i = 0; i < 40; i++) ctx.fillRect((i * 53) % W, (i * 31) % 330, 3, 2);
      // the path the march walks
      ctx.strokeStyle = 'rgba(160,130,80,0.45)'; ctx.lineWidth = 22;
      ctx.beginPath(); ctx.ellipse(CITY.x, CITY.y, RING.rx, RING.ry, 0, 0, Math.PI * 2); ctx.stroke();
      ctx.strokeStyle = 'rgba(255,255,255,0.25)'; ctx.lineWidth = 1.5; ctx.setLineDash([4, 7]);
      ctx.beginPath(); ctx.ellipse(CITY.x, CITY.y, RING.rx, RING.ry, 0, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]);
      // palm trees (Jericho, "the city of palm trees", Deuteronomy 34:3)
      [[22, 28], [338, 40], [24, 300], [334, 296]].forEach(([x, y]) => {
        ctx.strokeStyle = '#7a5a3a'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(x, y + 26); ctx.quadraticCurveTo(x + 4, y + 12, x, y); ctx.stroke();
        ctx.strokeStyle = '#4f8a3c'; ctx.lineWidth = 3;
        for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2 + Math.sin(now / 900) * 0.1; ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + Math.cos(a) * 8, y - 6, x + Math.cos(a) * 14, y + Math.sin(a) * 5 + 4); ctx.stroke(); }
      });
    }

    function drawCity(now) {
      const fall = state.phase === 'fallen' ? state.fall : 0;
      const wx = CITY.x, wy = CITY.y, rx = 92, ry = 58;
      // houses inside
      ctx.fillStyle = '#d7c19a';
      for (let i = 0; i < 14; i++) {
        const a = i * 2.399, r = Math.sqrt((i + 0.5) / 14);
        const x = wx + Math.cos(a) * r * (rx - 22), y = wy + Math.sin(a) * r * (ry - 16);
        ctx.fillStyle = i % 3 ? '#e2cfa8' : '#cdb48a'; ctx.fillRect(x - 9, y - 8, 18, 13);
        ctx.fillStyle = i % 3 ? '#f1e2c0' : '#dcc39a'; ctx.fillRect(x - 10, y - 10, 20, 3);      // flat roofs
        ctx.fillStyle = 'rgba(80,50,20,0.4)'; ctx.fillRect(x - 3, y - 2, 5, 7);
      }
      // the wall: a ring of blocks with towers. When it falls, each piece drops and tumbles outward.
      const N = 28;
      for (let i = 0; i < N; i++) {
        const a = i / N * Math.PI * 2;
        const delay = (i % 7) / 7 * 0.35, k = Math.max(0, Math.min(1, (fall - delay) / 0.5));
        const out = 1 + k * 0.25;
        const x = wx + Math.cos(a) * rx * out, y = wy + Math.sin(a) * ry * out + k * 18;
        const tall = i % 4 === 0;
        const h = (tall ? 38 : 26) * (1 - k * 0.8);
        const front = Math.sin(a) > 0;                            // the near side of the wall is lit
        ctx.save(); ctx.translate(x, y); ctx.rotate(k * (i % 2 ? 0.9 : -0.9));
        ctx.fillStyle = 'rgba(60,40,20,0.18)'; ctx.fillRect(-11, -2, 24, 6);
        const g = ctx.createLinearGradient(-11, 0, 11, 0);
        g.addColorStop(0, tall ? '#a87e50' : '#bb915f'); g.addColorStop(1, tall ? (front ? '#d3a874' : '#9a7246') : (front ? '#dcb07a' : '#a98254'));
        ctx.fillStyle = g;
        ctx.fillRect(-11, -h, 22, h);
        ctx.fillStyle = front ? '#e8c48e' : '#c9a06c'; ctx.fillRect(-11, -h, 22, 3);
        ctx.fillStyle = '#9a7246';
        if (k < 0.5) { ctx.fillRect(-11, -h - 4, 6, 4); ctx.fillRect(5, -h - 4, 6, 4); }
        ctx.strokeStyle = 'rgba(80,50,20,0.3)'; ctx.lineWidth = 1;
        for (let r = 6; r < h; r += 6) { ctx.beginPath(); ctx.moveTo(-11, -r); ctx.lineTo(11, -r); ctx.stroke(); }
        ctx.restore();
        if (i === 9 && k < 0.6) {                               // Rahab's window with the scarlet line (Joshua 2:18)
          ctx.fillStyle = '#3a2a1c'; ctx.fillRect(x - 4, y - 16, 8, 7);
          ctx.strokeStyle = '#d0312d'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(x, y - 10); ctx.lineTo(x + 1, y + 6); ctx.stroke();
        }
      }
      ctx.fillStyle = '#6b4a2a'; ArcadeUtil.roundRect(ctx, wx - 10, wy + ry - 18, 20, 16, 4); ctx.fill();     // the shut gate (Joshua 6:1)
      if (fall > 0 && fall < 1) {
        for (let i = 0; i < 3; i++) dust.push({ x: wx + (Math.random() - 0.5) * rx * 2.2, y: wy + (Math.random() - 0.5) * ry * 2, r: 10 + Math.random() * 16, life: 1.2 });
      }
    }

    // The procession: armed men, seven priests with horns, the ark, then the rereward.
    function drawMarch(now) {
      const s = state;
      if (s.phase === 'lineup') return;
      const u0 = L.progress(s) % 1 + (s.phase === 'shout' || s.phase === 'fallen' ? 0 : 0);
      const members = [];
      const line = s.phase === 'lineup' ? [] : L.ORDER;
      line.forEach(p => {
        const n = p === 'armed' ? 4 : p === 'priests' ? 7 : p === 'ark' ? 1 : 5;
        for (let i = 0; i < n; i++) members.push(p);
      });
      const stepBob = s.phase === 'march' ? Math.abs(Math.sin((s.clock / s.beat) * Math.PI)) : 0;
      members.forEach((p, i) => {
        const u = u0 - i * 0.021 - (p === 'rereward' ? 0.014 : 0) - (p === 'ark' ? 0.008 : 0);
        const pt = ringPt(u), bob = stepBob * 2.5;
        ctx.save(); ctx.translate(pt.x, pt.y - bob); ctx.scale(1.5, 1.5);
        if (p === 'ark') {
          ctx.fillStyle = 'rgba(0,0,0,0.15)'; ctx.beginPath(); ctx.ellipse(0, 9, 14, 3, 0, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = '#f3ecdc'; ctx.fillRect(-12, -2, 5, 10); ctx.fillRect(7, -2, 5, 10);          // two bearers
          ctx.fillStyle = '#d6a53a'; ArcadeUtil.roundRect(ctx, -10, -12, 20, 11, 2); ctx.fill();
          ctx.fillStyle = '#f6dc85'; ctx.fillRect(-10, -12, 20, 2.5);
          ctx.beginPath(); ctx.moveTo(-7, -12); ctx.lineTo(-2, -18); ctx.lineTo(-1, -12); ctx.moveTo(7, -12); ctx.lineTo(2, -18); ctx.lineTo(1, -12); ctx.fill();
        } else {
          ctx.fillStyle = 'rgba(0,0,0,0.15)'; ctx.beginPath(); ctx.ellipse(0, 7, 5, 2, 0, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = p === 'armed' ? '#7a5a3a' : p === 'priests' ? '#f3ecdc' : ['#7c3f58', '#3f6a8f', '#5d7a3c', '#a5652e'][i % 4];
          ArcadeUtil.roundRect(ctx, -4, -3, 8, 10, 3); ctx.fill();
          ctx.fillStyle = '#c99a6b'; ctx.beginPath(); ctx.arc(0, -6, 3.2, 0, Math.PI * 2); ctx.fill();
          if (p === 'armed') { ctx.strokeStyle = '#9aa3ad'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(4, 6); ctx.lineTo(4, -12); ctx.stroke(); ctx.fillStyle = '#8a5a2a'; ctx.beginPath(); ctx.arc(-4, 2, 3.2, 0, Math.PI * 2); ctx.fill(); }
          if (p === 'priests') { ctx.strokeStyle = '#e8d3a0'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(2, -5); ctx.quadraticCurveTo(8, -7, 9, -12); ctx.stroke(); }
        }
        ctx.restore();
      });
      // trumpet blasts ripple out from the priests
      for (let i = waves.length - 1; i >= 0; i--) {
        const w = waves[i]; w.life -= 1 / 60;
        if (w.life <= 0) { waves.splice(i, 1); continue; }
        const pt = ringPt(u0 - 0.021 * 7);
        ctx.strokeStyle = `rgba(255,236,170,${w.life})`; ctx.lineWidth = 2;
        for (let k = 0; k < 2; k++) { ctx.beginPath(); ctx.arc(pt.x, pt.y, (1 - w.life) * 40 + k * 8, 0, Math.PI * 2); ctx.stroke(); }
      }
    }

    function drawLane(now) {
      const s = state;
      const y0 = 340;
      ctx.fillStyle = document.body.classList.contains('theme-dark') ? '#1d2430' : '#f4efe3';
      ctx.fillRect(0, y0, W, H - y0);
      ctx.fillStyle = 'rgba(0,0,0,0.08)'; ctx.fillRect(0, y0, W, 2);
      // steadiness and days
      ctx.fillStyle = '#8a7a5a'; ctx.font = 'bold 10px sans-serif'; ctx.fillText('STEADY', 12, y0 + 18);
      ctx.fillStyle = 'rgba(0,0,0,0.12)'; ArcadeUtil.roundRect(ctx, 58, y0 + 10, 110, 9, 4.5); ctx.fill();
      ctx.fillStyle = s.steady > 50 ? '#4c7a4c' : s.steady > 25 ? '#e0a030' : '#c0392b';
      ArcadeUtil.roundRect(ctx, 58, y0 + 10, Math.max(0, 110 * s.steady / 100), 9, 4.5); ctx.fill();
      for (let d = 1; d <= 7; d++) {
        const x = 196 + (d - 1) * 22;
        ctx.fillStyle = d < s.day || s.won ? '#d6a53a' : d === s.day ? '#8a6420' : 'rgba(0,0,0,0.12)';
        ctx.beginPath(); ctx.arc(x, y0 + 14, 8, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = d <= s.day ? '#fff' : '#8a7a5a'; ctx.font = 'bold 9px sans-serif'; ctx.textAlign = 'center'; ctx.fillText(String(d), x, y0 + 17); ctx.textAlign = 'start';
      }
      // the track
      ctx.fillStyle = 'rgba(160,130,80,0.18)'; ArcadeUtil.roundRect(ctx, 10, LANE_Y - 26, W - 20, 52, 26); ctx.fill();
      // beat ticks
      if (s.phase === 'march') {
        const first = Math.floor(s.clock / s.beat);
        for (let b = first; b < first + 12; b++) {
          const x = HIT_X + (b * s.beat - s.clock) * PX_PER_SEC;
          if (x > W - 14) break;
          ctx.fillStyle = 'rgba(120,90,40,0.18)'; ctx.fillRect(x - 0.5, LANE_Y - 18, 1, 36);
        }
      }
      // the hit circle, which pulses on the beat
      const pulse = s.phase === 'march' ? 1 - ((s.clock / s.beat) % 1) : 0;
      ctx.strokeStyle = '#8a6420'; ctx.lineWidth = 3 + pulse * 2;
      ctx.beginPath(); ctx.arc(HIT_X, LANE_Y, 21, 0, Math.PI * 2); ctx.stroke();
      // notes
      if (s.phase === 'march') {
        s.notes.forEach(n => {
          const x = HIT_X + (n.t - s.clock) * PX_PER_SEC;
          if (x < -20 || x > W + 20 || (n.res && n.res !== 'miss' && n.res !== 'wrong')) return;
          const faded = n.res === 'miss' || n.res === 'wrong';
          ctx.globalAlpha = faded ? 0.3 : 1;
          ctx.fillStyle = n.kind === 'horn' ? '#d6a53a' : '#7a5a3a';
          ctx.beginPath(); ctx.arc(x, LANE_Y, 17, 0, Math.PI * 2); ctx.fill();
          ctx.font = '17px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
          ctx.fillText(n.kind === 'horn' ? '\u{1F4EF}' : '\u{1F463}', x, LANE_Y + 1);
          ctx.textAlign = 'start'; ctx.textBaseline = 'alphabetic';
          ctx.globalAlpha = 1;
        });
        const toGo = s.notes.length && s.notes[0].t - s.clock;
        if (toGo > 0) {
          ctx.fillStyle = '#8a6420'; ctx.font = 'bold 26px serif'; ctx.textAlign = 'center';
          ctx.fillText(String(Math.ceil(toGo / s.beat)), W / 2 + 40, LANE_Y + 9); ctx.textAlign = 'start';
        }
      } else if (s.phase === 'shout') {
        const a = 0.6 + Math.sin(now / 120) * 0.4;
        ctx.fillStyle = `rgba(192,57,43,${a})`; ctx.font = 'bold 20px sans-serif'; ctx.textAlign = 'center';
        ctx.fillText('Joshua: “Shout!”  Press SHOUT!', W / 2, LANE_Y + 7); ctx.textAlign = 'start';
      }
      if (judge) {
        judge.life -= 1 / 60;
        if (judge.life <= 0) judge = null;
        else {
          ctx.globalAlpha = Math.min(1, judge.life * 3);
          ctx.fillStyle = judge.good ? '#4c7a4c' : '#c0392b'; ctx.font = 'bold 15px sans-serif'; ctx.textAlign = 'center';
          ctx.fillText(judge.text, HIT_X + 4, LANE_Y - 32 - (1 - judge.life) * 10); ctx.textAlign = 'start'; ctx.globalAlpha = 1;
        }
      }
    }

    function draw(now, dt) {
      ctx.save();
      if (shake > 0) { ctx.translate((Math.random() - 0.5) * 8 * shake, (Math.random() - 0.5) * 8 * shake); shake = Math.max(0, shake - dt * 0.6); }
      drawLand(now);
      drawCity(now);
      drawMarch(now);
      for (let i = dust.length - 1; i >= 0; i--) {
        const p = dust[i]; p.life -= dt; p.y -= 12 * dt; p.r += 10 * dt;
        if (p.life <= 0) { dust.splice(i, 1); continue; }
        ctx.fillStyle = `rgba(210,185,140,${p.life * 0.5})`; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
      }
      ctx.restore();
      drawLane(now);
      if (state.phase === 'shout') {                           // Joshua's command, big and clear
        ctx.fillStyle = 'rgba(20,30,45,0.8)'; ArcadeUtil.roundRect(ctx, 50, 128, 260, 64, 14); ctx.fill();
        ctx.fillStyle = '#fff'; ctx.font = 'bold 22px sans-serif'; ctx.textAlign = 'center';
        ctx.fillText('“Shout!”', W / 2, 156);
        ctx.font = '12px sans-serif'; ctx.fillText('“for the LORD hath given you the city”', W / 2, 177);
        ctx.textAlign = 'start';
      }
    }

    // ---- loop ----
    reset();
    const unfit = ArcadeUtil.autoFit(canvas, container);
    const stopLoop = ArcadeUtil.loop((dt, now) => {
      const ev = L.step(state, dt);
      ev.forEach(e => {
        if (e === 'beat') drum();
        if (e.startsWith('miss:')) judge = { text: 'Missed', good: false, life: 0.5 };
        if (e === 'lap') ArcadeUtil.toast(stage, `Lap ${state.lap + 1} of 7`, 900);
        if (e === 'day-done') state.ease = 0;
        if (e === 'day-done') showDayCard(state.day - 1 === 6 ? 'Six days, once round each day. Now the seventh day!' : `Day ${state.day - 1} done: once around, in silence.`);
        if (e === 'falter') onFalter();
        if (e === 'shout-now') { horn(); refresh(); }
        if (e === 'fallen') refresh();
      });
      if (state.phase === 'fallen' && state.fall > 0.02 && state.fall < 0.05) shake = 1;
      if (ev.length || state.phase !== lastPhase) { lastPhase = state.phase; refresh(); }
      if (state.over && !overShown) { overShown = true; setTimeout(() => { if (state.over && !overlay) showEnd(); }, 500); }
      draw(now, dt);
    });

    return {
      unmount() { stopLoop(); unfit(); window.removeEventListener('keydown', onKey); try { if (audio) audio.close(); } catch (e) { /* fine */ } },
      _state: () => state,
      _press: k => doPress(k)
    };
  }
});
