// saulscamp.js
// "Saul's Camp": a quiet game of creeping, from the cave of En-gedi to the hill above Saul's camp.
// Level 1, the cave (1 Samuel 24): “Saul went in to cover his feet: and David and his men remained
//   in the sides of the cave” (24:3). Creep up and cut off the skirt of Saul's robe (24:4) by
//   moving into him, then slip back to the mouth of the cave.
// Level 2, the camp (1 Samuel 26): “Saul lay sleeping within the trench, and his spear stuck in the
//   ground at his bolster: but Abner and the people lay round about him” (26:7). Take the spear and
//   the cruse of water (26:12), then get away.
// Level 3, the hill (26:13): climb to “the top of an hill afar off” before dawn wakes the camp, then
//   call out to Abner (26:14-16), and hear Saul's answer (26:25).
//
// Every step makes a little noise; gravel makes more, dry twigs the most, and hurrying makes it
// louder still. Each sleeper has a wake meter that rises with the noise near him. Hold still and the
// meters settle. If one fills, he wakes and you must try the level again.
//
// SaulsCampLogic (no DOM) is tested in Node (tests/unit/saulscamp.test.js), with a bot that creeps
// through every level.

const SaulsCampLogic = (() => {
  const TILE = 40, COLS = 9, ROWS = 12;
  const NOISE = { '.': 0.07, ',': 0.3, '~': 0.55 };      // quiet ground, gravel, dry twigs
  const HEAR = 4;                                        // how far (in tiles) a sleeper hears
  const RUSH = 0.35, RUSH_X = 1.6;                       // steps closer together than this are louder
  const STILL = 0.6;                                     // seconds without moving before meters settle
  const STIR = 0.6;

  const LEVELS = [
    { id: 'cave', name: 'The cave', ref: '1 Samuel 24', look: 'cave', decay: 0.12, need: ['robe'], goal: 'exit',
      quote: '“Saul went in to cover his feet: and David and his men remained in the sides of the cave.” (1 Samuel 24:3)',
      how: 'Creep up to Saul and move into him to cut off the skirt of his robe. Then slip back to the mouth of the cave.',
      after: '“Then David arose, and cut off the skirt of Saul’s robe privily.” (1 Samuel 24:4) He would not harm the LORD’s anointed (24:6).',
      map: [
        '#########',
        '#m..#..m#',
        '#..~#,..#',
        '#.,.....#',
        '#..,K,~.#',
        '#.~...,.#',
        '##.,#..##',
        '#m..#.,m#',
        '#..,...,#',
        '#,..~...#',
        '#...P...#',
        '#########'] },
    { id: 'camp', name: 'The camp by night', ref: '1 Samuel 26', look: 'night', decay: 0.14, need: ['spear', 'jug'], goal: 'exit',
      quote: '“Saul lay sleeping within the trench, and his spear stuck in the ground at his bolster: but Abner and the people lay round about him.” (1 Samuel 26:7)',
      how: 'Take Saul’s spear and the cruse of water from beside his head, then get back out the way you came.',
      after: '“So David took the spear and the cruse of water from Saul’s bolster; and they gat them away, and no man saw it, nor knew it, neither awaked.” (1 Samuel 26:12)',
      map: [
        '#########',
        '#,.g.~.g#',
        '#..,.,..#',
        '#g.,...,#',
        '#.,.jA.g#',
        '#~.pK,..#',
        '#..,.,.g#',
        '#g,..~..#',
        '#..,.,..#',
        '#.~...,.#',
        '#,..P..~#',
        '#########'] },
    { id: 'hill', name: 'The hill afar off', ref: '1 Samuel 26:13', look: 'dawn', decay: 0.14, need: [], goal: 'top', dawn: 50,
      quote: '“Then David went over to the other side, and stood on the top of an hill afar off; a great space being between them.” (1 Samuel 26:13)',
      how: 'Climb to the hilltop before dawn wakes the camp. The loose stones on the slope are loud.',
      after: '',
      map: [
        '####H####',
        '##..,..##',
        '#..~..,.#',
        '#.,..#..#',
        '#..,.~..#',
        '#,..#..,#',
        '#.~...,.#',
        '##..,..##',
        '#..~.,..#',
        '#g..,..g#',
        '#.gK.A.g#',
        '#...P...#'] }
  ];

  function parse(level) {
    const sleepers = [], items = {}, friends = [];
    let start = null, top = null;
    const ground = level.map.map((row, y) => row.split('').map((ch, x) => {
      if (ch === 'K' || ch === 'A' || ch === 'g') { sleepers.push({ id: sleepers.length, x, y, kind: ch === 'K' ? 'saul' : ch === 'A' ? 'abner' : 'guard', meter: 0, peak: 0, stirring: false }); return '.'; }
      if (ch === 'p') { items.spear = { x, y, got: false }; return '.'; }
      if (ch === 'j') { items.jug = { x, y, got: false }; return '.'; }
      if (ch === 'm') { friends.push({ x, y }); return '#'; }
      if (ch === 'P') { start = { x, y }; return '.'; }
      if (ch === 'H') { top = { x, y }; return '.'; }
      return ch;
    }));
    return { ground, sleepers, items, friends, start, top };
  }

  function newState(levelIndex, ease) {
    const lv = LEVELS[levelIndex], m = parse(lv);
    return { level: levelIndex, cfg: lv, ease: ease || 0, ground: m.ground, sleepers: m.sleepers, items: m.items, friends: m.friends, start: m.start, top: m.top,
      x: m.start.x, y: m.start.y, face: 'up', got: [], t: 0, sinceMove: 9, steps: 0, over: false, won: false, woke: null, cause: null, ripple: null };
  }

  const tileAt = (s, x, y) => (y < 0 || y >= ROWS || x < 0 || x >= COLS) ? '#' : s.ground[y][x];
  const sleeperAt = (s, x, y) => s.sleepers.find(z => z.x === x && z.y === y);
  const hasAll = s => s.cfg.need.every(n => s.got.includes(n));

  // How much noise a step onto (x, y) makes for sleeper z (0 = none).
  function noiseFor(s, z, x, y, loud) {
    const d = Math.hypot(z.x - x, z.y - y);
    const k = Math.max(0, 1 - (d - 1) / HEAR);
    return loud * Math.min(1, k);
  }
  function stepNoise(s, x, y, rushing) { return (NOISE[tileAt(s, x, y)] || 0.07) * (rushing ? RUSH_X : 1); }

  function addNoise(s, x, y, loud, ev) {
    s.ripple = { x, y, loud, t: 0 };
    s.sleepers.forEach(z => {
      z.meter = Math.min(1, z.meter + noiseFor(s, z, x, y, loud) * (1 - s.ease));
      z.peak = Math.max(z.peak, z.meter);
      if (!z.stirring && z.meter >= STIR) { z.stirring = true; ev.push('stir:' + z.id); }
      if (z.meter >= 1 && !s.over) wake(s, z, ev);
    });
  }
  function wake(s, z, ev) { s.over = true; s.won = false; s.woke = z; s.cause = 'woke'; ev.push('woke'); }

  // What a step in direction (dx, dy) would cost, without making it (for the bot and the UI).
  function preview(s, dx, dy) {
    const x = s.x + dx, y = s.y + dy;
    if (tileAt(s, x, y) === '#') return null;
    const z = sleeperAt(s, x, y);
    if (z) return { bump: true, z };
    const loud = stepNoise(s, x, y, s.sinceMove < RUSH);
    return { x, y, loud, worst: Math.max(...s.sleepers.map(q => q.meter + noiseFor(s, q, x, y, loud))) };
  }

  // Take one step. Returns { result, events }: result is 'moved', 'blocked', 'bump', 'cut',
  // 'got:spear', 'got:jug', 'done' or 'over'.
  function move(s, dx, dy) {
    const ev = [];
    if (s.over) return { result: 'over', events: ev };
    s.face = dx < 0 ? 'left' : dx > 0 ? 'right' : dy < 0 ? 'up' : 'down';
    const x = s.x + dx, y = s.y + dy;
    if (tileAt(s, x, y) === '#') return { result: 'blocked', events: ev };
    const z = sleeperAt(s, x, y);
    const rushing = s.sinceMove < RUSH;
    s.sinceMove = 0;
    if (z) {
      // In the cave, moving into Saul cuts off the skirt of his robe; otherwise it's a bump.
      if (z.kind === 'saul' && s.cfg.need.includes('robe') && !s.got.includes('robe')) {
        s.got.push('robe');
        addNoise(s, x, y, 0.18, ev);
        return { result: s.over ? 'over' : 'cut', events: ev };
      }
      addNoise(s, x, y, 0.45, ev);
      return { result: s.over ? 'over' : 'bump', events: ev };
    }
    s.x = x; s.y = y; s.steps++;
    addNoise(s, x, y, stepNoise(s, x, y, rushing), ev);
    if (s.over) return { result: 'over', events: ev };
    let result = 'moved';
    Object.keys(s.items).forEach(k => {
      const it = s.items[k];
      if (!it.got && it.x === x && it.y === y) { it.got = true; s.got.push(k); result = 'got:' + k; addNoise(s, x, y, 0.08, ev); }
    });
    if (s.over) return { result: 'over', events: ev };
    if (hasAll(s) && ((s.cfg.goal === 'exit' && x === s.start.x && y === s.start.y) || (s.cfg.goal === 'top' && x === s.top.x && y === s.top.y))) {
      s.over = true; s.won = true; result = 'done'; ev.push('done');
    }
    return { result, events: ev };
  }

  // Advance time. Meters settle (quickly while you hold still); dawn comes on the hill.
  // Events: 'settled:<id>', 'dawn' (the camp wakes: the level is lost).
  function step(s, dt) {
    const ev = [];
    if (s.over) return ev;
    s.t += dt;
    s.sinceMove += dt;
    if (s.ripple) { s.ripple.t += dt; if (s.ripple.t > 1) s.ripple = null; }
    const rate = s.sinceMove >= STILL ? s.cfg.decay : s.cfg.decay * 0.25;
    s.sleepers.forEach(z => {
      z.meter = Math.max(0, z.meter - rate * dt);
      if (z.stirring && z.meter < STIR * 0.7) { z.stirring = false; ev.push('settled:' + z.id); }
    });
    if (s.cfg.dawn && s.t >= s.cfg.dawn) { s.over = true; s.won = false; s.cause = 'dawn'; ev.push('dawn'); }
    return ev;
  }

  // 3 stars if nobody came near waking, fewer the closer they came.
  function stars(s) {
    const peak = Math.max(0, ...s.sleepers.map(z => z.peak));
    return peak < 0.5 ? 3 : peak < 0.8 ? 2 : 1;
  }
  function score(s) {
    return 400 + stars(s) * 200 + Math.max(0, 300 - s.steps * 6) + (s.cfg.dawn ? Math.round((s.cfg.dawn - s.t) * 10) : 0);
  }

  const loudest = s => s.sleepers.reduce((a, z) => (z.meter > (a ? a.meter : -1) ? z : a), null);

  return { TILE, COLS, ROWS, NOISE, HEAR, RUSH, STILL, STIR, LEVELS, newState, move, step, preview, tileAt, sleeperAt, noiseFor, stars, score, hasAll, loudest };
})();

GameRegistry.register({
  id: 'saulscamp',
  arcade: true,
  title: "Saul's Camp",
  sub: 'Creep past the sleepers, take the spear, and call from the hill',
  mount(container) {
    const L = SaulsCampLogic, T = L.TILE, W = L.COLS * T, H = L.ROWS * T;

    const hint = document.createElement('p');
    hint.className = 'hint';
    hint.style.margin = '0 0 8px';
    hint.innerHTML = '<strong>Swipe</strong> (or use the arrow keys, or tap beside David) to take a step. <strong>Hold still</strong> to let the sleepers settle. Pale stones (gravel) and sticks (dry twigs) are loud, and so is hurrying.';
    const hud = ArcadeUtil.makeHud();
    const canvas = ArcadeUtil.makeCanvas(W, H, { hidpi: true });
    const ctx = ArcadeUtil.context(canvas);
    const stage = ArcadeUtil.makeStage(canvas);
    const dpad = ArcadeUtil.makeDpad(dir => tryMove(dir));
    dpad.classList.add('sc-dpad');
    container.appendChild(hint);
    container.appendChild(hud.el);
    container.appendChild(stage);
    container.appendChild(dpad);

    let level = 0, state, panel = null, overlay = null, total = 0, levelScores = [], shown = '', paused = true, bits = [];
    let best = ArcadeUtil.bestScore('saulscamp');

    // ---- cards ----
    function clearPanel() { if (panel) { panel.remove(); panel = null; } }
    function card(html, button, onGo, extra) {
      clearPanel();
      paused = true;
      panel = document.createElement('div');
      panel.className = 'jm-panel sc-panel';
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

    // Caught: the same level again, straight away. The level card is only for the first time.
    function startLevel(i, again) {
      level = i;
      state = L.newState(i, ArcadeUtil.ease('saulscamp', i));
      bits = []; shown = '';
      const lv = state.cfg;
      if (again) { clearPanel(); paused = false; updateHud(); return; }
      card(`<p class="jm-kicker">Level ${i + 1} of ${L.LEVELS.length} · ${lv.ref}</p><h3>${lv.name}</h3>
        <p class="sc-quote">${lv.quote}</p><p>${lv.how}</p>`, 'Begin', () => { paused = false; state.t = 0; });
      updateHud();
    }

    function levelDone() {
      ArcadeUtil.wonLevel('saulscamp', level);
      const st = L.stars(state), sc = L.score(state);
      levelScores[level] = sc;
      total = levelScores.reduce((a, b) => a + (b || 0), 0);
      if (state.cfg.goal === 'top') { finale(st); return; }
      card(`<div class="sc-stars">${'★'.repeat(st)}<span>${'★'.repeat(3 - st)}</span></div><h3>${state.cfg.name}: done</h3>
        <p class="sc-quote">${state.cfg.after}</p><p>Score ${sc}</p>`, 'Next: ' + L.LEVELS[level + 1].name, () => startLevel(level + 1));
      panel.querySelector('[data-go]').dataset.next = '1';
    }

    // The hilltop: David calls to Abner, and Saul answers.
    function finale(st) {
      const lines = [
        ['David cries out', '“And David cried to the people, and to Abner the son of Ner, saying, Answerest thou not, Abner?” (1 Samuel 26:14)', 'Call again'],
        ['Abner answers', '“Who art thou that criest to the king?” (1 Samuel 26:14)', 'Hold up the spear'],
        ['David shows the spear', '“Art not thou a valiant man? ... And now see where the king’s spear is, and the cruse of water that was at his bolster.” (1 Samuel 26:15-16)', 'Listen'],
        ['Saul answers', '“Blessed be thou, my son David: thou shalt both do great things, and also shalt still prevail.” (1 Samuel 26:25)', 'Finish']
      ];
      let i = 0;
      const next = () => {
        if (i >= lines.length) { showEnd(true); return; }
        const [title, text, btn] = lines[i++];
        card(`${i === 1 ? `<div class="sc-stars">${'★'.repeat(st)}<span>${'★'.repeat(3 - st)}</span></div>` : ''}<p class="jm-kicker">On the hilltop</p><h3>${title}</h3><p class="sc-quote">${text}</p>`, btn, next);
        panel.querySelector('[data-go]').dataset.line = String(i);
      };
      next();
    }

    function caught() {
      ArcadeUtil.lostLevel('saulscamp', level);
      const z = state.woke, who = state.cause === 'dawn' ? 'Dawn came, and the camp woke' : z.kind === 'saul' ? 'Saul woke' : z.kind === 'abner' ? 'Abner woke' : 'A soldier woke';
      card(`<p class="jm-kicker">${state.cfg.name}</p><h3>${who}!</h3><p>${state.cause === 'dawn' ? 'Climb sooner, and wait less near the top where nobody can hear you.' : 'Watch the meters over the sleepers. Hold still to let them settle, and keep off gravel and twigs near them.'}</p>`,
        'Try again', () => startLevel(level, true));
      panel.querySelector('[data-go]').dataset.retry = '1';
    }

    function showEnd(won) {
      const isNewBest = ArcadeUtil.saveScore('saulscamp', total);
      ArcadeUtil.report('saulscamp', won ? 'won' : 'lost');
      if (isNewBest) best = total;
      overlay = ArcadeUtil.showResult(stage, {
        game: "Saul's Camp", score: total, isNewBest, best,
        title: won ? 'David spared the LORD’s anointed' : 'The camp woke',
        text: 'Twice David could have struck Saul, and twice he would not. He left it to the LORD.',
        verse: '“The LORD render to every man his righteousness and his faithfulness: for the LORD delivered thee into my hand to day, but I would not stretch forth mine hand against the LORD’S anointed.” (1 Samuel 26:23)',
        button: 'Play again', onRestart: () => { if (overlay) { overlay.remove(); overlay = null; } levelScores = []; total = 0; startLevel(0); },
        celebrate: won ? 'confetti' : undefined
      });
    }

    function updateHud() {
      const s = state, lz = L.loudest(s);
      const dawnLeft = s.cfg.dawn ? Math.max(0, Math.ceil(s.cfg.dawn - s.t)) : 0;
      const items = s.cfg.need.map(n => (s.got.includes(n) ? '✓ ' : '') + { robe: 'robe', spear: 'spear', jug: 'cruse' }[n]).join(' · ');
      const key = [total, s.level, items, dawnLeft, lz && lz.stirring].join('|');
      if (key === shown) return;
      shown = key;
      hud.setScore('Score: ' + total + '   ⭐ Best: ' + Math.max(best, total));
      hud.setStatus([lz && lz.stirring ? '🤫 Hold still!' : s.cfg.name, items, s.cfg.dawn ? `🌅 ${dawnLeft}s` : ''].filter(Boolean).join(' · '));
    }

    // ---- moving ----
    const DIRS = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };
    function tryMove(dir) {
      if (paused || !state || state.over) return;
      const [dx, dy] = DIRS[dir];
      const r = L.move(state, dx, dy);
      handle(r);
    }
    function handle(r) {
      if (r.result === 'cut') { ArcadeUtil.toast(stage, 'You cut off the skirt of Saul’s robe! Now back to the mouth of the cave.', 2000); sparkle(state.x, state.y, '#e9d8ff'); }
      if (r.result === 'bump') ArcadeUtil.toast(stage, 'You bumped a sleeper! Hold still…', 1200);
      if (r.result.startsWith('got:')) {
        const what = r.result.slice(4);
        sparkle(state.x, state.y, '#ffe9a8');
        ArcadeUtil.toast(stage, (what === 'spear' ? 'You took Saul’s spear.' : 'You took the cruse of water.') + (L.hasAll(state) ? ' Now get away!' : ''), 1500);
      }
      r.events.forEach(e => { if (e.startsWith('stir:')) { const z = state.sleepers[+e.slice(5)]; ArcadeUtil.toast(stage, (z.kind === 'saul' ? 'Saul' : z.kind === 'abner' ? 'Abner' : 'A soldier') + ' stirs… hold still!', 1100); } });
      if (r.result === 'done') setTimeout(levelDone, 500);
      if (r.result === 'over' || state.cause) setTimeout(caught, 700);
      updateHud();
    }
    function sparkle(tx, ty, c) { for (let i = 0; i < 12; i++) { const a = Math.random() * Math.PI * 2, v = 30 + Math.random() * 60; bits.push({ x: tx * T + T / 2, y: ty * T + T / 2, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 0.7, c }); } }

    const unbindPointer = ArcadeUtil.bindSwipe(canvas, {
      onSwipe: tryMove,
      onTap: p => {
        if (paused || !state || state.over) return;
        const dx = p.x - (state.x * T + T / 2), dy = p.y - (state.y * T + T / 2);
        if (Math.max(Math.abs(dx), Math.abs(dy)) < T * 0.5) return;           // on David: stay still
        tryMove(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up'));
      }
    });
    const KEYS = { ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right', w: 'up', s: 'down', a: 'left', d: 'right', W: 'up', S: 'down', A: 'left', D: 'right' };
    function onKey(e) {
      if (ArcadeUtil.typingInField(e)) return;
      if (e.target && e.target.tagName === 'BUTTON' && (e.key === ' ' || e.key === 'Enter')) return;
      if (paused) { if (panel && (e.key === ' ' || e.key === 'Enter')) { e.preventDefault(); const b = panel.querySelector('[data-go]'); if (b) b.click(); } return; }
      const dir = KEYS[e.key];
      if (!dir) return;
      e.preventDefault();
      if (e.repeat) return;                                                 // one step per press: creeping is deliberate
      tryMove(dir);
    }
    window.addEventListener('keydown', onKey);

    // ---- drawing ----
    const LOOKS = {
      cave: { floor: '#6a5440', floor2: '#5f4a38', wall: '#2c221c', wallTop: '#3d3028', sky: null },
      night: { floor: '#3c5a44', floor2: '#365240', wall: '#1f2f29', wallTop: '#2b3f36', sky: '#141d33' },
      dawn: { floor: '#566b4c', floor2: '#4f6446', wall: '#2f3b33', wallTop: '#3f4d42', sky: '#3a4a6a' }
    };
    function tiles(now) {
      const s = state, lk = LOOKS[s.cfg.look];
      for (let y = 0; y < L.ROWS; y++) for (let x = 0; x < L.COLS; x++) {
        const ch = L.tileAt(s, x, y), px = x * T, py = y * T;
        if (ch === '#') {
          ctx.fillStyle = lk.wall; ctx.fillRect(px, py, T, T);
          ctx.fillStyle = lk.wallTop; ArcadeUtil.roundRect(ctx, px + 3, py + 3, T - 6, T - 10, 8); ctx.fill();
          continue;
        }
        ctx.fillStyle = (x + y) % 2 ? lk.floor : lk.floor2; ctx.fillRect(px, py, T, T);
        if (ch === ',') {                                                       // gravel: loud
          ctx.fillStyle = 'rgba(225,215,195,0.75)';
          for (let i = 0; i < 9; i++) { ctx.beginPath(); ctx.arc(px + 6 + (i * 13) % 28, py + 7 + (i * 7) % 26, 2.4, 0, Math.PI * 2); ctx.fill(); }
        } else if (ch === '~') {                                                // dry twigs: loudest
          ctx.strokeStyle = '#c9a56a'; ctx.lineWidth = 2.5; ctx.lineCap = 'round';
          [[6, 10, 30, 18], [10, 30, 32, 22], [18, 6, 14, 34], [26, 8, 34, 32]].forEach(([a, b, c, d]) => { ctx.beginPath(); ctx.moveTo(px + a, py + b); ctx.lineTo(px + c, py + d); ctx.stroke(); });
        }
      }
      // the trench round Saul (26:7)
      if (s.cfg.id === 'camp') {
        const k = s.sleepers.find(z => z.kind === 'saul');
        ctx.strokeStyle = 'rgba(20,28,24,0.55)'; ctx.lineWidth = 6;
        ctx.beginPath(); ctx.ellipse(k.x * T + T / 2, k.y * T + T / 2 - 6, T * 1.55, T * 1.25, 0, 0, Math.PI * 2); ctx.stroke();
      }
      // David's men in the sides of the cave (24:3)
      s.friends.forEach(f => { person(f.x * T + T / 2, f.y * T + T / 2 + 4, '#7a6a4a', 0.85, false); });
      // goals
      if (s.cfg.goal === 'exit' && L.hasAll(s)) glow(s.start.x, s.start.y, now, 'Out');
      if (s.cfg.goal === 'top') glow(s.top.x, s.top.y, now, 'Top');
    }
    function glow(tx, ty, now, label) {
      const a = 0.35 + Math.sin(now / 250) * 0.2;
      ctx.fillStyle = `rgba(255,230,150,${a})`; ctx.fillRect(tx * T + 2, ty * T + 2, T - 4, T - 4);
      ctx.fillStyle = '#3a2a10'; ctx.font = 'bold 11px sans-serif'; ctx.textAlign = 'center'; ctx.fillText(label, tx * T + T / 2, ty * T + T / 2 + 4); ctx.textAlign = 'start';
    }
    function person(cx, cy, robe, k, up) {
      ctx.fillStyle = robe; ctx.beginPath(); ctx.ellipse(cx, cy + 4 * k, 11 * k, 9 * k, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#c99a6b'; ctx.beginPath(); ctx.arc(cx, cy - 6 * k, 6.5 * k, 0, Math.PI * 2); ctx.fill();
    }
    function sleeper(z, now) {
      const cx = z.x * T + T / 2, cy = z.y * T + T / 2;
      const roll = z.kind === 'saul' ? '#6a3d8a' : z.kind === 'abner' ? '#8a4a2a' : '#4a5f7a';
      const turn = z.stirring ? Math.sin(now / 90) * 2 : 0;
      ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.beginPath(); ctx.ellipse(cx + 2, cy + 4, 17, 11, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = roll; ArcadeUtil.roundRect(ctx, cx - 16 + turn, cy - 8, 32, 20, 9); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.12)'; ArcadeUtil.roundRect(ctx, cx - 12 + turn, cy - 6, 24, 5, 3); ctx.fill();
      ctx.fillStyle = '#c99a6b'; ctx.beginPath(); ctx.arc(cx - 10 + turn, cy - 4, 6.5, 0, Math.PI * 2); ctx.fill();
      if (z.kind === 'saul') { ctx.fillStyle = '#e5b53a'; ctx.fillRect(cx - 15 + turn, cy - 10, 10, 3); }
      if (z.kind === 'saul' && state.cfg.id === 'cave' && !state.got.includes('robe')) {     // the skirt of his robe
        ctx.strokeStyle = `rgba(233,216,255,${0.5 + Math.sin(now / 250) * 0.3})`; ctx.setLineDash([4, 3]); ctx.lineWidth = 2;
        ctx.strokeRect(cx + 4, cy + 4, 12, 9); ctx.setLineDash([]);
      }
      if (z.kind === 'saul' && state.cfg.id === 'cave' && state.got.includes('robe')) { ctx.fillStyle = '#3a2a3a'; ctx.fillRect(cx + 8, cy + 6, 8, 6); }
      // the wake meter
      const m = z.meter, col = m >= L.STIR ? '#e0533a' : m > 0.35 ? '#e0a030' : '#8fc48f';
      ctx.strokeStyle = 'rgba(0,0,0,0.35)'; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(cx + 10, cy - 15, 7, 0, Math.PI * 2); ctx.stroke();
      if (m > 0.01) { ctx.strokeStyle = col; ctx.beginPath(); ctx.arc(cx + 10, cy - 15, 7, -Math.PI / 2, -Math.PI / 2 + m * Math.PI * 2); ctx.stroke(); }
      ctx.fillStyle = '#fff'; ctx.font = 'bold 9px sans-serif'; ctx.textAlign = 'center';
      ctx.fillText(z.stirring ? '!' : 'z', cx + 10, cy - 12 - (z.stirring ? 0 : Math.sin(now / 500 + z.id) * 1.5)); ctx.textAlign = 'start';
    }
    function items(now) {
      const s = state;
      const sp = s.items.spear, jg = s.items.jug;
      if (sp && !sp.got) {                                                     // stuck in the ground at his bolster
        const cx = sp.x * T + T / 2, cy = sp.y * T + T / 2;
        ctx.strokeStyle = '#7a5430'; ctx.lineWidth = 3.5; ctx.beginPath(); ctx.moveTo(cx - 10, cy + 14); ctx.lineTo(cx + 8, cy - 14); ctx.stroke();
        ctx.fillStyle = '#c8d0d8'; ctx.beginPath(); ctx.moveTo(cx + 6, cy - 12); ctx.lineTo(cx + 14, cy - 20); ctx.lineTo(cx + 10, cy - 10); ctx.fill();
        ctx.strokeStyle = `rgba(255,236,150,${0.4 + Math.sin(now / 250) * 0.3})`; ctx.lineWidth = 2; ctx.strokeRect(sp.x * T + 3, sp.y * T + 3, T - 6, T - 6);
      }
      if (jg && !jg.got) {
        const cx = jg.x * T + T / 2, cy = jg.y * T + T / 2;
        ctx.fillStyle = '#b5683a'; ctx.beginPath(); ctx.ellipse(cx, cy + 4, 9, 10, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillRect(cx - 3.5, cy - 12, 7, 8);
        ctx.fillStyle = 'rgba(255,255,255,0.25)'; ctx.beginPath(); ctx.ellipse(cx - 3, cy + 1, 3, 5, 0, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = `rgba(255,236,150,${0.4 + Math.sin(now / 250) * 0.3})`; ctx.lineWidth = 2; ctx.strokeRect(jg.x * T + 3, jg.y * T + 3, T - 6, T - 6);
      }
    }
    function david(now) {
      const s = state, cx = s.x * T + T / 2, cy = s.y * T + T / 2;
      const still = s.sinceMove >= L.STILL;
      ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.beginPath(); ctx.ellipse(cx + 2, cy + 6, 13, 8, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#c96f3b'; ctx.beginPath(); ctx.ellipse(cx, cy + 3, 12, 10, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#d7a77a'; ctx.beginPath(); ctx.arc(cx, cy - 6, 7, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#7a3b18'; ctx.beginPath(); ctx.arc(cx, cy - 8, 7.2, Math.PI, Math.PI * 2); ctx.fill();
      const [fx, fy] = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] }[s.face];
      ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(cx + fx * 13, cy + fy * 13, 2, 0, Math.PI * 2); ctx.fill();
      if (s.got.includes('spear')) { ctx.strokeStyle = '#7a5430'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(cx + 10, cy + 12); ctx.lineTo(cx + 16, cy - 18); ctx.stroke(); }
      if (s.got.includes('jug')) { ctx.fillStyle = '#b5683a'; ctx.beginPath(); ctx.arc(cx - 12, cy + 6, 5, 0, Math.PI * 2); ctx.fill(); }
      if (still) {                                                             // holding still: a calm ring
        ctx.strokeStyle = `rgba(200,230,255,${0.25 + Math.sin(now / 300) * 0.15})`; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(cx, cy, 18, 0, Math.PI * 2); ctx.stroke();
      }
    }
    function ripple() {
      const r = state.ripple;
      if (!r) return;
      const cx = r.x * T + T / 2, cy = r.y * T + T / 2, k = r.t;
      const col = r.loud >= 0.4 ? '224,83,58' : r.loud >= 0.2 ? '224,160,48' : '220,235,255';
      ctx.strokeStyle = `rgba(${col},${(1 - k) * 0.8})`; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(cx, cy, 10 + k * (40 + r.loud * 160), 0, Math.PI * 2); ctx.stroke();
    }
    function sky(now) {
      const s = state, lk = LOOKS[s.cfg.look];
      if (!lk.sky) {                                                           // the cave: dark at the edges, a little light where David is
        const g = ctx.createRadialGradient(s.x * T + T / 2, s.y * T + T / 2, 30, s.x * T + T / 2, s.y * T + T / 2, 300);
        g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,0.45)');
        ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
        return;
      }
      let a = 0.28;
      if (s.cfg.dawn) a = 0.3 * (1 - Math.min(1, s.t / s.cfg.dawn));
      ctx.fillStyle = `rgba(10,16,40,${a})`; ctx.fillRect(0, 0, W, H);
      if (s.cfg.dawn) {                                                        // dawn creeping up from the east
        const k = Math.min(1, s.t / s.cfg.dawn);
        const g = ctx.createLinearGradient(W, 0, 0, 0); g.addColorStop(0, `rgba(255,180,120,${k * 0.35})`); g.addColorStop(1, 'rgba(255,180,120,0)');
        ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
      } else {
        ctx.fillStyle = '#f3ead2'; ctx.beginPath(); ctx.arc(W - 30, 22, 9, 0, Math.PI * 2); ctx.fill();
      }
    }
    function draw(now, dt) {
      tiles(now);
      items(now);
      state.sleepers.forEach(z => sleeper(z, now));
      ripple();
      david(now);
      for (let i = bits.length - 1; i >= 0; i--) {
        const p = bits[i]; p.life -= dt; p.x += p.vx * dt; p.y += p.vy * dt;
        if (p.life <= 0) { bits.splice(i, 1); continue; }
        ctx.fillStyle = p.c; ctx.globalAlpha = Math.min(1, p.life * 2); ctx.beginPath(); ctx.arc(p.x, p.y, 2.4, 0, Math.PI * 2); ctx.fill(); ctx.globalAlpha = 1;
      }
      sky(now);
      // the loudest sleeper's meter, big, at the top
      const lz = L.loudest(state);
      if (lz) {
        ctx.fillStyle = 'rgba(20,26,36,0.75)'; ArcadeUtil.roundRect(ctx, 8, 6, 150, 20, 10); ctx.fill();
        ctx.fillStyle = '#fff'; ctx.font = 'bold 10px sans-serif'; ctx.fillText('NEAREST TO WAKING', 16, 20);
        ctx.fillStyle = 'rgba(255,255,255,0.2)'; ArcadeUtil.roundRect(ctx, 122, 11, 30, 10, 5); ctx.fill();
        ctx.fillStyle = lz.meter >= L.STIR ? '#e0533a' : lz.meter > 0.35 ? '#e0a030' : '#8fc48f'; ArcadeUtil.roundRect(ctx, 122, 11, Math.max(4, 30 * lz.meter), 10, 5); ctx.fill();
      }
    }

    startLevel(0);
    const unfit = ArcadeUtil.autoFit(canvas, container);
    const stopLoop = ArcadeUtil.loop((dt, now) => {
      if (!paused && !state.over) {
        const ev = L.step(state, dt);
        if (ev.includes('dawn')) setTimeout(caught, 400);
      }
      updateHud();
      draw(now, dt);
    });

    return {
      unmount() { stopLoop(); unbindPointer(); unfit(); window.removeEventListener('keydown', onKey); },
      _state: () => state,
      _level: i => startLevel(i)
    };
  }
});
