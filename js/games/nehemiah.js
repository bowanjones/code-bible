// nehemiah.js
// "Nehemiah's Wall": build the wall of Jerusalem and guard it at the same time (Nehemiah 4).
// “They which builded on the wall ... every one with one of his hands wrought in the work, and
// with the other hand held a weapon.” (Nehemiah 4:17)
//
// Sanballat, Tobiah, the Arabians, the Ammonites and the Ashdodites “conspired all of them
// together to come and to fight against Jerusalem” (4:7-8). Raiders come down the road toward the
// breach in the wall. Place your people beside the road (4:13) to stop them:
//   Builder  - a sword in one hand, a trowel in the other: cheap, quick, short reach.
//   Spearman - hits hard and holds raiders back for a moment.
//   Bowman   - long reach.
//   Trumpeter - doesn't fight; everyone near him strikes faster (4:20, "In what place ... ye hear
//               the sound of the trumpet, resort ye thither unto us").
// Tap a post you've placed to see its reach and strength, and to Upgrade it: training makes it
// hit harder, faster and further (three levels). Each raider you turn back pays silver to spend.
// Once started, the waves keep coming on their own, with a short breather between them; there's a
// Pause button and a 1x/2x/3x speed button. Each wave you hold, the builders raise the wall
// higher. Hold eight waves and the wall is finished (Nehemiah 6:15).
//
// NehemiahLogic (no DOM) is tested in Node (tests/unit/nehemiah.test.js).

const NehemiahLogic = (() => {
  const COLS = 9, ROWS = 12;
  // The road from the hills (top) to the breach in the wall (bottom middle), as cell corners.
  const ROUTE = [[1, -1], [1, 2], [7, 2], [7, 5], [1, 5], [1, 8], [4, 8], [4, 10]];
  const CFG = Object.freeze({ COLS, ROWS, wall: 20, silver: 120, waves: 8, breather: 7, sellBack: 0.6 });
  const POSTS = {
    builder: { name: 'Builder', cost: 40, range: 1.6, rate: 1.6, dmg: 1.2, shot: 'sword', icon: '\u{1F528}', what: 'Sword in one hand, trowel in the other. Cheap and quick, but short reach.' },
    spear: { name: 'Spearman', cost: 65, range: 1.9, rate: 0.8, dmg: 3.2, hold: 0.5, shot: 'spear', icon: '\u{1F531}', what: 'Hits hard, and each hit holds a raider back for a moment.' },
    bow: { name: 'Bowman', cost: 85, range: 3.0, rate: 0.75, dmg: 2.6, shot: 'arrow', icon: '\u{1F3F9}', what: 'Long reach: covers a big stretch of road.' },
    trumpet: { name: 'Trumpeter', cost: 70, range: 1.8, boost: 0.45, shot: null, icon: '\u{1F4EF}', what: 'Doesn’t fight. Posts in his circle strike 45% faster (more when trained).' }
  };
  const RAIDERS = {
    raider: { name: 'Raider', hp: 6, speed: 0.95, silver: 8, harm: 1 },
    fox: { name: 'Fox', hp: 3, speed: 1.75, silver: 5, harm: 1 },            // “if a fox go up, he shall even break down their stone wall” (4:3)
    band: { name: 'Armed band', hp: 20, speed: 0.6, silver: 22, harm: 2 },
    captain: { name: 'Captain', hp: 70, speed: 0.5, silver: 60, harm: 5 }
  };
  // Each wave: groups of [kind, count, seconds between].
  const WAVES = [
    [['raider', 6, 1.2]],
    [['fox', 8, 0.7], ['raider', 4, 1.1]],
    [['raider', 10, 0.9]],
    [['band', 3, 2.2], ['fox', 10, 0.5]],
    [['raider', 12, 0.7], ['band', 3, 1.8]],
    [['fox', 16, 0.4], ['band', 4, 1.6]],
    [['band', 8, 1.2], ['raider', 12, 0.55]],
    [['raider', 10, 0.5], ['band', 6, 1.2], ['captain', 1, 1], ['fox', 14, 0.35]]
  ];

  const PATH = ROUTE.map(([c, r]) => ({ x: c + 0.5, y: r + 0.5 }));
  const SEGS = [];
  let LENGTH = 0;
  for (let i = 1; i < PATH.length; i++) {
    const a = PATH[i - 1], b = PATH[i], len = Math.hypot(b.x - a.x, b.y - a.y);
    SEGS.push({ a, b, len, from: LENGTH });
    LENGTH += len;
  }
  const ROAD = new Set();
  for (let i = 1; i < ROUTE.length; i++) {
    const [c0, r0] = ROUTE[i - 1], [c1, r1] = ROUTE[i];
    for (let c = Math.min(c0, c1); c <= Math.max(c0, c1); c++) for (let r = Math.min(r0, r1); r <= Math.max(r0, r1); r++) ROAD.add(c + ',' + r);
  }
  const isRoad = (c, r) => ROAD.has(c + ',' + r);
  const buildable = (c, r) => c >= 0 && c < COLS && r >= 0 && r <= 9 && !isRoad(c, r);

  function at(d) {
    d = Math.max(0, Math.min(LENGTH, d));
    const sg = SEGS.find(g => d <= g.from + g.len) || SEGS[SEGS.length - 1];
    const k = sg.len ? (d - sg.from) / sg.len : 0;
    return { x: sg.a.x + (sg.b.x - sg.a.x) * k, y: sg.a.y + (sg.b.y - sg.a.y) * k };
  }

  function newState() {
    return {
      cfg: CFG, silver: CFG.silver, wall: CFG.wall, wave: 0, phase: 'setup', paused: false,
      posts: [], raiders: [], shots: [], hits: [], queue: [], t: 0, waveT: 0, breather: 0,
      stopped: 0, score: 0, over: false, won: false, nextId: 1, built: 0
    };
  }

  const postAt = (s, c, r) => s.posts.find(p => p.c === c && p.r === r);
  const upgradeCost = p => Math.round(POSTS[p.kind].cost * 0.75 * p.level);
  const sellValue = p => Math.round(p.spent * CFG.sellBack);

  // A post's numbers at its level: training adds reach, speed and strength.
  function stats(p, s) {
    const P = POSTS[p.kind], L = p.level - 1;
    const out = { range: P.range * (1 + L * 0.15) };
    if (P.shot) {
      out.dmg = P.dmg * (1 + L * 0.6);
      out.rate = P.rate * (1 + L * 0.25);
      if (s) out.rate *= 1 + boostAt(s, p.c, p.r);
      if (P.hold) out.hold = P.hold + L * 0.15;
    } else out.boost = P.boost + L * 0.15;
    return out;
  }
  function boostAt(s, c, r) {
    let b = 0;
    s.posts.forEach(t => {
      if (t.kind !== 'trumpet') return;
      const st = stats(t);
      if (Math.hypot(t.c - c, t.r - r) <= st.range) b = Math.max(b, st.boost);
    });
    return b;
  }

  function build(s, kind, c, r) {
    const P = POSTS[kind];
    if (!P || s.over || !buildable(c, r) || postAt(s, c, r) || s.silver < P.cost) return false;
    s.silver -= P.cost;
    s.posts.push({ kind, c, r, level: 1, cd: 0, aim: 0, spent: P.cost, swing: 0 });
    return true;
  }

  function upgrade(s, c, r) {
    const p = postAt(s, c, r);
    if (!p || p.level >= 3 || s.over || s.silver < upgradeCost(p)) return false;
    s.silver -= upgradeCost(p);
    p.spent += upgradeCost(p);
    p.level++;
    return true;
  }

  function sell(s, c, r) {
    const p = postAt(s, c, r);
    if (!p || s.over) return false;
    s.silver += sellValue(p);
    s.posts = s.posts.filter(x => x !== p);
    return true;
  }

  // A picture of the wall as each wave begins, so a lost wave can be fought again.
  const KEEP = ['silver', 'wall', 'wave', 'score', 'stopped', 'built', 'nextId'];
  function remember(s) {
    s.mark = { posts: JSON.parse(JSON.stringify(s.posts)) };
    KEEP.forEach(k => { s.mark[k] = s[k]; });
  }
  // Back to the start of the wave that was lost: the same posts, time to change them, the wall
  // patched to at least half, and (after losing it more than once) some silver to help.
  function retry(old, rng, ease) {
    const s = newState(rng);
    if (!old.mark) return s;
    KEEP.forEach(k => { s[k] = old.mark[k]; });
    s.posts = old.mark.posts;
    s.wall = Math.max(s.wall, Math.ceil(newState(rng).wall / 2));
    s.silver += Math.round((ease || 0) * 500);
    if (s.wave > 0) { s.phase = 'break'; s.breather = CFG.breather; s.paused = true; }
    return s;
  }

  function queueWave(s) {
    remember(s);
    s.wave++;
    s.phase = 'wave';
    s.waveT = 0;
    s.queue = [];
    let t = 0.6;
    WAVES[s.wave - 1].forEach(([kind, count, gap]) => { for (let i = 0; i < count; i++) { s.queue.push({ kind, at: t }); t += gap; } t += 1.4; });
  }

  // Start the first wave; after that the waves keep coming by themselves.
  function start(s) {
    if (s.phase !== 'setup' || s.over) return false;
    queueWave(s);
    return true;
  }
  // Skip the breather and call the next wave now.
  function nextNow(s) {
    if (s.phase !== 'break' || s.over) return false;
    s.breather = 0;
    queueWave(s);
    return true;
  }
  function setPaused(s, p) { s.paused = !!p; }

  // Advance by dt seconds. Events: 'stopped', 'harm', 'wave-done', 'wave', 'won', 'lost', 'fire:<kind>'.
  function step(s, dt) {
    const ev = [];
    if (s.over || s.paused || s.phase === 'setup') return ev;
    s.t += dt;
    if (s.phase === 'break') {
      s.breather -= dt;
      if (s.breather <= 0) { queueWave(s); ev.push('wave'); }
      return ev;
    }
    s.waveT += dt;
    while (s.queue.length && s.queue[0].at <= s.waveT) {
      const q = s.queue.shift(), R = RAIDERS[q.kind], hp = R.hp * (1 + (s.wave - 1) * 0.1);
      s.raiders.push({ id: s.nextId++, kind: q.kind, hp, max: hp, d: 0, hold: 0, flash: 0 });
    }
    s.raiders.forEach(e => {
      e.flash = Math.max(0, e.flash - dt);
      if (e.hold > 0) { e.hold -= dt; return; }
      e.d += RAIDERS[e.kind].speed * dt;
      if (e.d >= LENGTH) { e.gone = true; s.wall -= RAIDERS[e.kind].harm; ev.push('harm'); }
    });
    s.posts.forEach(p => {
      p.swing = Math.max(0, p.swing - dt);
      const P = POSTS[p.kind];
      if (!P.shot) return;
      p.cd -= dt;
      if (p.cd > 0) return;
      const st = stats(p, s);
      const inRange = s.raiders.filter(e => !e.gone && e.hp > 0 && Math.hypot(at(e.d).x - (p.c + 0.5), at(e.d).y - (p.r + 0.5)) <= st.range);
      if (!inRange.length) return;
      const target = inRange.reduce((a, b) => (b.d > a.d ? b : a));      // the one nearest the wall
      p.cd = 1 / st.rate;
      p.swing = 0.25;
      const from = { x: p.c + 0.5, y: p.r + 0.5 }, to = at(target.d);
      p.aim = Math.atan2(to.y - from.y, to.x - from.x);
      if (P.shot === 'sword') { target.hp -= st.dmg; target.flash = 0.15; s.hits.push({ x: to.x, y: to.y, life: 0.25 }); }
      else s.shots.push({ x: from.x, y: from.y, target: target.id, dmg: st.dmg, hold: st.hold || 0, kind: P.shot });
      ev.push('fire:' + p.kind);
    });
    s.shots.forEach(sh => {
      const e = s.raiders.find(r => r.id === sh.target && !r.gone);
      if (!e) { sh.done = true; return; }
      const to = at(e.d), dx = to.x - sh.x, dy = to.y - sh.y, dist = Math.hypot(dx, dy), v = (sh.kind === 'arrow' ? 12 : 9) * dt;
      sh.ang = Math.atan2(dy, dx);
      if (dist <= v) { sh.done = true; e.hp -= sh.dmg; e.flash = 0.15; if (sh.hold) e.hold = Math.max(e.hold, sh.hold); s.hits.push({ x: to.x, y: to.y, life: 0.25 }); }
      else { sh.x += dx / dist * v; sh.y += dy / dist * v; }
    });
    s.raiders.forEach(e => {
      if (!e.gone && e.hp <= 0) { e.gone = true; e.down = true; s.stopped++; s.silver += RAIDERS[e.kind].silver; s.score += RAIDERS[e.kind].silver * 3; ev.push('stopped'); }
    });
    s.raiders = s.raiders.filter(e => !e.gone);
    s.shots = s.shots.filter(sh => !sh.done);
    s.hits.forEach(h => { h.life -= dt; });
    s.hits = s.hits.filter(h => h.life > 0);

    if (s.wall <= 0) { s.wall = 0; s.over = true; s.phase = 'lost'; ev.push('lost'); return ev; }
    if (!s.queue.length && !s.raiders.length) {
      s.built = s.wave;
      s.score += 100 + s.wall * 10;
      s.silver += 30 + s.wave * 8;
      ev.push('wave-done');
      if (s.wave >= CFG.waves) { s.won = true; s.over = true; s.phase = 'won'; s.score += s.wall * 60 + s.silver; ev.push('won'); }
      else { s.phase = 'break'; s.breather = CFG.breather; }
    }
    return ev;
  }

  return { retry, CFG, POSTS, RAIDERS, WAVES, ROUTE, PATH, LENGTH, newState, build, upgrade, sell, start, nextNow, setPaused, step, at, isRoad, buildable, postAt, stats, upgradeCost, sellValue, boostAt };
})();

GameRegistry.register({
  id: 'nehemiah',
  arcade: true,
  title: "Nehemiah's Wall",
  sub: 'Build the wall and guard it',
  mount(container) {
    const L = NehemiahLogic, C = L.CFG;
    const CELL = 40, W = C.COLS * CELL, H = C.ROWS * CELL;

    const hint = document.createElement('p');
    hint.className = 'hint';
    hint.style.margin = '0 0 8px';
    hint.innerHTML = 'Raiders are coming for the breach in the wall. <strong>Pick a post below, tap beside the road to place it</strong>, then press Start. Tap any post to upgrade it.';
    const help = document.createElement('button');
    help.type = 'button'; help.className = 'nw-help-link'; help.textContent = '?'; help.setAttribute('aria-label', 'How to play');

    const hud = ArcadeUtil.makeHud();
    const canvas = ArcadeUtil.makeCanvas(W, H, { hidpi: true });
    const ctx = ArcadeUtil.context(canvas);
    const stage = ArcadeUtil.makeStage(canvas);
    const bar = document.createElement('div');
    bar.className = 'nw-bar';
    bar.innerHTML = Object.keys(L.POSTS).map(k => `<button type="button" class="nw-tool" data-tool="${k}"><span>${L.POSTS[k].icon}</span>${L.POSTS[k].name}<small>${L.POSTS[k].cost} silver</small></button>`).join('');
    const ctl = document.createElement('div');
    ctl.className = 'nw-ctl';
    ctl.innerHTML = `<button type="button" class="nw-go" data-act="go">▶ Start the waves</button>
      <button type="button" class="nw-speed" data-act="speed" aria-label="Game speed">1×</button>
      <button type="button" class="nw-next" data-act="next" hidden>Next wave now</button>`;
    const info = document.createElement('div');
    info.className = 'nw-info';
    info.hidden = true;
    // The story so far: a line from Nehemiah after each wave, like the chapters of a book.
    const STORY = [
      '“So built we the wall; and all the wall was joined together unto the half thereof: for the people had a mind to work.” (Nehemiah 4:6)',
      '“Nevertheless we made our prayer unto our God, and set a watch against them day and night” (Nehemiah 4:9)',
      '“Be not ye afraid of them: remember the Lord, which is great and terrible” (Nehemiah 4:14)',
      '“Every one with one of his hands wrought in the work, and with the other hand held a weapon.” (Nehemiah 4:17)',
      '“In what place therefore ye hear the sound of the trumpet, resort ye thither unto us: our God shall fight for us.” (Nehemiah 4:20)',
      '“Half of them held the spears from the rising of the morning till the stars appeared.” (Nehemiah 4:21)',
      '“I am doing a great work, so that I cannot come down” (Nehemiah 6:3)',
      '“Now therefore, O God, strengthen my hands.” (Nehemiah 6:9)'
    ];
    const story = document.createElement('p');
    story.className = 'nw-story';
    story.setAttribute('aria-live', 'polite');
    container.appendChild(hint);
    container.appendChild(hud.el);
    container.appendChild(story);
    container.appendChild(ctl);
    container.appendChild(stage);
    container.appendChild(bar);
    container.appendChild(info);

    let state, overlay, overShown, tool = 'builder', selected = null, hover = null, speed = 1, panel = null, flashes = [], pops = [], fallen = [];
    let best = ArcadeUtil.bestScore('nehemiah');

    function again() {
      state = L.retry(state, undefined, ArcadeUtil.ease('nehemiah', state.wave));
      overlay.remove(); overlay = null;
      overShown = false; selected = null; flashes = []; pops = []; fallen = [];
      ArcadeUtil.toast(stage, `Wave ${state.wave + 1} again. Change your posts, then press ${state.phase === 'setup' ? 'Start' : 'Resume'}.`, 2600);
      refresh(true);
    }
    function reset() {
      state = L.newState();
      if (overlay) { overlay.remove(); overlay = null; }
      overShown = false; tool = 'builder'; selected = null; speed = 1; flashes = []; pops = []; fallen = [];
      info.hidden = true;
      story.textContent = '“Come, and let us build up the wall of Jerusalem” (Nehemiah 2:17)';
      showHowTo();
      refresh();
    }

    let lastKey = '';
    function refresh(force) {
      const s = state;
      const key = [s.silver, s.wall, s.wave, s.phase, s.paused, tool, speed, s.score, selected && selected.c, selected && selected.r, selected && (L.postAt(s, selected.c, selected.r) || {}).level, Math.ceil(s.breather)].join('|');
      if (!force && key === lastKey) return;
      lastKey = key;
      hud.setScore('\u{1FA99} ' + s.silver + ' silver   ⭐ Best: ' + Math.max(best, s.score));
      hud.setStatus(s.won ? 'The wall is finished!' : s.over ? 'The wall was breached' :
        `Wave ${Math.max(1, s.wave)} of ${C.waves}   \u{1F9F1} ${s.wall}`);
      bar.querySelectorAll('.nw-tool').forEach(b => {
        b.classList.toggle('active', b.dataset.tool === tool && !selected);
        b.disabled = s.over;
        b.classList.toggle('poor', s.silver < L.POSTS[b.dataset.tool].cost);
      });
      const go = ctl.querySelector('[data-act="go"]');
      go.textContent = s.phase === 'setup' ? '▶ Start the waves' : s.paused ? '▶ Resume' : '⏸ Pause';
      go.disabled = s.over;
      go.classList.toggle('paused', s.paused);
      ctl.querySelector('[data-act="speed"]').textContent = speed + '×';
      const next = ctl.querySelector('[data-act="next"]');
      next.hidden = s.phase !== 'break';
      next.textContent = `Next wave now (${Math.max(0, Math.ceil(s.breather))})`;
      renderInfo();
    }

    // ---- the info panel for a placed post ----
    function renderInfo() {
      const p = selected && L.postAt(state, selected.c, selected.r);
      if (!p) { info.hidden = true; return; }
      const P = L.POSTS[p.kind], st = L.stats(p, state), boost = L.boostAt(state, p.c, p.r);
      const nextP = p.level < 3 ? Object.assign({}, p, { level: p.level + 1 }) : null, nx = nextP && L.stats(nextP);
      const row = (label, now, then, fmt) => `<tr><th>${label}</th><td>${fmt(now)}</td>${nx ? `<td class="nw-up">→ ${fmt(then)}</td>` : ''}</tr>`;
      const f1 = v => v.toFixed(1), pct = v => Math.round(v * 100) + '%';
      info.hidden = false;
      info.innerHTML = `<div class="nw-info-head"><span class="nw-info-icon">${P.icon}</span><div><strong>${P.name}</strong> <span class="nw-stars">${'★'.repeat(p.level)}${'☆'.repeat(3 - p.level)}</span><p>${P.what}</p></div><button type="button" class="nw-x" aria-label="Close">✕</button></div>
        <table class="nw-stats">
          ${P.shot ? row('Strength', st.dmg, nx && nx.dmg, f1) + row('Strikes a second', L.stats(p).rate, nx && nx.rate, f1) : row('Speed boost', st.boost, nx && nx.boost, pct)}
          ${row('Reach', st.range, nx && nx.range, v => v.toFixed(1) + ' squares')}
          ${P.hold ? row('Holds back', st.hold, nx && nx.hold, v => v.toFixed(2) + 's') : ''}
        </table>
        ${boost && P.shot ? `<p class="nw-boosted">\u{1F4EF} A trumpeter nearby: striking ${Math.round(boost * 100)}% faster.</p>` : ''}
        <p class="hint nw-what-up">${p.level < 3 ? '<strong>Upgrade</strong> trains this post: stronger, faster and further.' : 'Fully trained.'}</p>
        <div class="nw-info-actions">
          <button type="button" class="primary-btn" data-act="upgrade" ${p.level >= 3 || state.silver < L.upgradeCost(p) ? 'disabled' : ''}>${p.level >= 3 ? 'Max level' : `Upgrade • ${L.upgradeCost(p)} silver`}</button>
          <button type="button" class="secondary-btn" data-act="sell">Remove (+${L.sellValue(p)})</button>
        </div>`;
      info.querySelector('.nw-x').onclick = () => { selected = null; refresh(true); };
      info.querySelector('[data-act="upgrade"]').onclick = () => {
        if (L.upgrade(state, p.c, p.r)) { flashes.push({ c: p.c, r: p.r, life: 0.7, up: true }); pops.push({ x: (p.c + 0.5) * CELL, y: p.r * CELL, text: 'Trained! ★' + p.level, life: 1 }); }
        refresh(true);
      };
      info.querySelector('[data-act="sell"]').onclick = () => { L.sell(state, p.c, p.r); selected = null; refresh(true); };
    }

    // ---- the how-to card ----
    function clearPanel() { if (panel) { panel.remove(); panel = null; } }
    function showHowTo() {
      clearPanel();
      const wasPaused = state.paused;
      if (state.phase !== 'setup') L.setPaused(state, true);
      panel = document.createElement('div');
      panel.className = 'jm-panel nw-guide';
      panel.innerHTML = `<div class="jm-card"><p class="jm-kicker">Nehemiah 4 • how to play</p><h3>Build the wall, guard the breach</h3>
        <p>Raiders come down the road toward the gap in the wall. Every one that gets through weakens the wall \u{1F9F1}.</p>
        <ul class="nw-howto">${Object.keys(L.POSTS).map(k => `<li><span>${L.POSTS[k].icon}</span><div><strong>${L.POSTS[k].name}</strong> (${L.POSTS[k].cost}) ${L.POSTS[k].what}</div></li>`).join('')}</ul>
        <p><strong>Upgrade:</strong> tap a post you placed to see its reach, then Upgrade to train it (up to ★★★).</p>
        <p class="hint">Turning back raiders earns silver. The waves keep coming once started; use ⏸ to pause and 1×/2×/3× for speed.</p></div>`;
      const go = ArcadeUtil.makeOverlayButton(state.phase === 'setup' ? 'Got it' : 'Back to the wall', () => { clearPanel(); if (state.phase !== 'setup') L.setPaused(state, wasPaused); refresh(true); });
      go.dataset.go = '1';
      panel.firstElementChild.appendChild(go);
      stage.appendChild(panel);
    }
    ctl.appendChild(help);
    help.addEventListener('click', showHowTo);

    function showEnd() {
      const isNewBest = ArcadeUtil.saveScore('nehemiah', state.score);
      if (isNewBest) best = state.score;
      if (!state.won) ArcadeUtil.lostLevel('nehemiah', state.wave);
      overlay = ArcadeUtil.showResult(stage, {
        game: "Nehemiah's Wall", score: state.score, isNewBest, best,
        title: state.won ? 'The wall is finished!' : `The breach held for ${state.built} of ${C.waves} waves`,
        text: `${state.stopped} raiders turned back.` + (state.won ? '' : ' Put trumpeters among your fighters, and upgrade the posts nearest the gap.'),
        verse: state.won
          ? '“So the wall was finished in the twenty and fifth day of the month Elul, in fifty and two days.” (Nehemiah 6:15)'
          : '“Be not ye afraid of them: remember the Lord, which is great and terrible, and fight for your brethren.” (Nehemiah 4:14)',
        lost: !state.won, button: state.won ? 'Build again' : 'Try again', onRestart: state.won ? reset : again,
        celebrate: state.won ? 'fireworks' : null
      });
    }

    // ---- controls ----
    bar.querySelectorAll('.nw-tool').forEach(b => b.addEventListener('click', () => { tool = b.dataset.tool; selected = null; refresh(true); }));
    ctl.querySelector('[data-act="go"]').addEventListener('click', () => {
      if (state.phase === 'setup') { if (!state.posts.length) { ArcadeUtil.toast(stage, 'Place at least one post beside the road first', 1500); return; } L.start(state); ArcadeUtil.toast(stage, 'Wave 1: they’re coming!', 1400); }
      else L.setPaused(state, !state.paused);
      refresh(true);
    });
    ctl.querySelector('[data-act="speed"]').addEventListener('click', () => { speed = speed === 3 ? 1 : speed + 1; refresh(true); });
    ctl.querySelector('[data-act="next"]').addEventListener('click', () => { if (L.nextNow(state)) ArcadeUtil.toast(stage, `Wave ${state.wave}!`, 1000); refresh(true); });

    function tapCell(c, r) {
      if (state.over) return;
      const p = L.postAt(state, c, r);
      if (p) {
        selected = selected && selected.c === c && selected.r === r ? null : { c, r };
        refresh(true);
        return;
      }
      selected = null;
      if (!L.buildable(c, r)) { if (L.isRoad(c, r)) ArcadeUtil.toast(stage, 'Posts go beside the road, not on it', 1200); refresh(true); return; }
      if (!L.build(state, tool, c, r)) { ArcadeUtil.toast(stage, `A ${L.POSTS[tool].name} costs ${L.POSTS[tool].cost} silver`, 1300); refresh(true); return; }
      flashes.push({ c, r, life: 0.6 });
      refresh(true);
    }
    const cellOf = p => ({ c: Math.floor(p.x / CELL), r: Math.floor(p.y / CELL) });
    const unbindPointer = ArcadeUtil.bindPointer(canvas, {
      onDown: p => { const { c, r } = cellOf(p); tapCell(c, r); },
      onMove: p => { if (p) hover = cellOf(p); }
    });
    const onLeave = () => { hover = null; };
    canvas.addEventListener('pointerleave', onLeave);
    function onKey(e) {
      if (ArcadeUtil.typingInField(e) || e.repeat) return;
      if (e.target && e.target.tagName === 'BUTTON' && (e.key === ' ' || e.key === 'Enter')) return;
      const map = { 1: 'builder', 2: 'spear', 3: 'bow', 4: 'trumpet' };
      if (map[e.key]) { tool = map[e.key]; selected = null; refresh(true); e.preventDefault(); }
      else if (e.key === ' ' || e.key === 'p' || e.key === 'P') { e.preventDefault(); ctl.querySelector('[data-act="go"]').click(); }
      else if (e.key === 'f' || e.key === 'F') { ctl.querySelector('[data-act="speed"]').click(); }
      else if ((e.key === 'u' || e.key === 'U') && selected) { const b = info.querySelector('[data-act="upgrade"]'); if (b && !b.disabled) b.click(); }
      else if (e.key === 'Escape' && selected) { selected = null; refresh(true); }
    }
    window.addEventListener('keydown', onKey);

    // ---- drawing ----
    const dark = () => document.body.classList.contains('theme-dark');
    function drawGround(now) {
      ctx.fillStyle = dark() ? '#8c9a6a' : '#b9c58b'; ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = 'rgba(70,90,40,0.18)';
      for (let i = 0; i < 90; i++) ctx.fillRect((i * 47) % W, (i * 71) % (CELL * 10), 3, 2);
      // olive trees on the hills
      [[20, 20], [330, 140], [150, 160], [330, 330], [20, 260]].forEach(([x, y]) => {
        if (L.isRoad(Math.floor(x / CELL), Math.floor(y / CELL))) return;
        ctx.fillStyle = 'rgba(0,0,0,0.12)'; ctx.beginPath(); ctx.ellipse(x, y + 10, 10, 3, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#6b8a4a'; ctx.beginPath(); ctx.arc(x - 5, y, 7, 0, Math.PI * 2); ctx.arc(x + 5, y - 2, 8, 0, Math.PI * 2); ctx.arc(x, y - 6, 6, 0, Math.PI * 2); ctx.fill();
      });
      // the road
      ctx.lineJoin = 'round'; ctx.lineCap = 'round';
      ctx.strokeStyle = '#c9ad7a'; ctx.lineWidth = CELL * 0.82;
      ctx.beginPath(); L.PATH.forEach((p, i) => i ? ctx.lineTo(p.x * CELL, p.y * CELL) : ctx.moveTo(p.x * CELL, p.y * CELL)); ctx.stroke();
      ctx.strokeStyle = '#d9c08e'; ctx.lineWidth = CELL * 0.62;
      ctx.beginPath(); L.PATH.forEach((p, i) => i ? ctx.lineTo(p.x * CELL, p.y * CELL) : ctx.moveTo(p.x * CELL, p.y * CELL)); ctx.stroke();
      ctx.strokeStyle = 'rgba(140,105,60,0.35)'; ctx.lineWidth = 2; ctx.setLineDash([3, 9]); ctx.lineDashOffset = -now / 80;
      ctx.beginPath(); L.PATH.forEach((p, i) => i ? ctx.lineTo(p.x * CELL, p.y * CELL) : ctx.moveTo(p.x * CELL, p.y * CELL)); ctx.stroke(); ctx.setLineDash([]);
      // where to build: faint squares while choosing
      if (!state.over && !selected) {
        ctx.strokeStyle = 'rgba(60,70,30,0.13)'; ctx.lineWidth = 1;
        for (let c = 0; c < C.COLS; c++) for (let r = 0; r <= 9; r++) if (L.buildable(c, r) && !L.postAt(state, c, r)) ctx.strokeRect(c * CELL + 3, r * CELL + 3, CELL - 6, CELL - 6);
      }
    }

    function drawWall(now) {
      const y0 = 10 * CELL;
      // the city behind
      ctx.fillStyle = dark() ? '#7f7360' : '#e6d6b4'; ctx.fillRect(0, y0, W, H - y0);
      for (let i = 0; i < 9; i++) { ctx.fillStyle = i % 2 ? '#d9c39b' : '#cdb185'; ctx.fillRect(i * 40 + 6, y0 + 50, 28, 24); ctx.fillStyle = '#efe2c5'; ctx.fillRect(i * 40 + 4, y0 + 47, 32, 4); }
      // the wall: it grows taller with every wave held (Nehemiah 4:6, "joined together unto the half")
      const k = 0.4 + 0.6 * (state.built / C.waves), h = 34 * k;
      const gap = { x: 4 * CELL + 2, w: CELL - 4 };
      for (let x = 0; x < W; x += 20) {
        if (x + 20 > gap.x && x < gap.x + gap.w) continue;
        for (let row = 0; row < h; row += 9) {
          const off = (row / 9) % 2 ? 10 : 0;
          ctx.fillStyle = ((x / 20 + row / 9) % 3) ? '#c2a172' : '#b08f62';
          ctx.fillRect(x - off + 1, y0 + 40 - row - 9, 19, 8);
        }
      }
      ctx.fillStyle = '#9b7b50'; ctx.fillRect(0, y0 + 40 - h - 3, gap.x, 3); ctx.fillRect(gap.x + gap.w, y0 + 40 - h - 3, W - gap.x - gap.w, 3);
      // builders at work on top of the wall, trowel in one hand, sword at the side (4:17-18)
      for (let i = 0; i < 4; i++) {
        const bx = [40, 110, 240, 310][i], by = y0 + 40 - h - 12, bob = Math.sin(now / 200 + i) * 2;
        ctx.fillStyle = ['#7c3f58', '#3f6a8f', '#5d7a3c', '#a5652e'][i]; ArcadeUtil.roundRect(ctx, bx - 4, by, 8, 10, 3); ctx.fill();
        ctx.fillStyle = '#c99a6b'; ctx.beginPath(); ctx.arc(bx, by - 3, 3, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#9aa3ad'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(bx - 5, by + 2); ctx.lineTo(bx - 7, by + 11); ctx.stroke();
        ctx.strokeStyle = '#6b4a2a'; ctx.beginPath(); ctx.moveTo(bx + 4, by + 2); ctx.lineTo(bx + 8, by - 2 + bob); ctx.stroke();
      }
      // the breach: rubble in the gap
      ctx.fillStyle = 'rgba(120,95,60,0.6)';
      [[gap.x + 6, y0 + 36], [gap.x + 18, y0 + 34], [gap.x + 28, y0 + 37]].forEach(([x, y]) => { ctx.beginPath(); ctx.ellipse(x, y, 6, 4, 0, 0, Math.PI * 2); ctx.fill(); });
      // the wall's strength
      ctx.fillStyle = 'rgba(0,0,0,0.25)'; ArcadeUtil.roundRect(ctx, 8, H - 14, W - 16, 7, 3.5); ctx.fill();
      ctx.fillStyle = state.wall > C.wall * 0.5 ? '#4c7a4c' : state.wall > C.wall * 0.25 ? '#e0a030' : '#c0392b';
      ArcadeUtil.roundRect(ctx, 8, H - 14, Math.max(0, (W - 16) * state.wall / C.wall), 7, 3.5); ctx.fill();
    }

    function drawPost(p, now) {
      const x = p.c * CELL + CELL / 2, y = p.r * CELL + CELL / 2, P = L.POSTS[p.kind];
      const sel = selected && selected.c === p.c && selected.r === p.r;
      ctx.fillStyle = 'rgba(0,0,0,0.18)'; ctx.beginPath(); ctx.ellipse(x, y + 14, 14, 4, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = sel ? '#f1d58a' : '#d7c49a'; ArcadeUtil.roundRect(ctx, x - 15, y + 2, 30, 12, 5); ctx.fill();      // a little stone platform
      ctx.strokeStyle = sel ? '#8a6420' : 'rgba(90,70,30,0.4)'; ctx.lineWidth = sel ? 2 : 1; ctx.stroke();
      const robe = { builder: '#7a5a3a', spear: '#3f6a8f', bow: '#5d7a3c', trumpet: '#efe6d2' }[p.kind];
      ctx.fillStyle = robe; ArcadeUtil.roundRect(ctx, x - 6, y - 6, 12, 14, 4); ctx.fill();
      ctx.fillStyle = '#c99a6b'; ctx.beginPath(); ctx.arc(x, y - 10, 5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = p.kind === 'trumpet' ? '#6a8fbf' : '#efe6d2'; ctx.beginPath(); ctx.arc(x, y - 12, 5.3, Math.PI, 0); ctx.fill();
      const sw = p.swing > 0 ? Math.sin((0.25 - p.swing) / 0.25 * Math.PI) : 0;
      ctx.save(); ctx.translate(x, y - 4);
      if (p.kind === 'builder') {
        ctx.rotate(p.aim * 0.3 - 0.6 + sw * 1.4);
        ctx.strokeStyle = '#cfd6de'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(6, 0); ctx.lineTo(16, -4); ctx.stroke();      // sword
        ctx.restore(); ctx.save(); ctx.translate(x, y - 4);
        ctx.fillStyle = '#9aa3ad'; ctx.beginPath(); ctx.moveTo(-6, 2); ctx.lineTo(-13, 0); ctx.lineTo(-11, 6); ctx.fill();           // trowel
      } else if (p.kind === 'spear') {
        ctx.rotate(p.aim);
        ctx.strokeStyle = '#7a5a3a'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-6 + sw * 6, 0); ctx.lineTo(16 + sw * 6, 0); ctx.stroke();
        ctx.fillStyle = '#cfd6de'; ctx.beginPath(); ctx.moveTo(16 + sw * 6, -3); ctx.lineTo(22 + sw * 6, 0); ctx.lineTo(16 + sw * 6, 3); ctx.fill();
      } else if (p.kind === 'bow') {
        ctx.rotate(p.aim);
        ctx.strokeStyle = '#6b4a2a'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(6, 0, 9, -1.2, 1.2); ctx.stroke();
        ctx.strokeStyle = 'rgba(255,255,255,0.7)'; ctx.lineWidth = 0.8; ctx.beginPath(); ctx.moveTo(6 + Math.cos(-1.2) * 9, Math.sin(-1.2) * 9); ctx.lineTo(4 - sw * 4, 0); ctx.lineTo(6 + Math.cos(1.2) * 9, Math.sin(1.2) * 9); ctx.stroke();
      } else {
        ctx.strokeStyle = '#e8d3a0'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(4, -4); ctx.quadraticCurveTo(12, -6, 14, -13); ctx.stroke();
        if (state.phase === 'wave' && !state.paused) {
          const k = (now / 900) % 1;
          ctx.strokeStyle = `rgba(255,220,120,${0.6 * (1 - k)})`; ctx.lineWidth = 2;
          ctx.beginPath(); ctx.arc(0, 0, 10 + k * L.stats(p).range * CELL * 0.8, 0, Math.PI * 2); ctx.stroke();
        }
      }
      ctx.restore();
      for (let i = 0; i < p.level; i++) { ctx.fillStyle = '#e5b53a'; ctx.font = 'bold 9px sans-serif'; ctx.fillText('★', x - 13 + i * 9, y + 12); }
    }

    function drawRaider(e, now) {
      const p = L.at(e.d), x = p.x * CELL, y = p.y * CELL, bob = Math.sin(now / 90 + e.id) * 1.5;
      ctx.save(); ctx.translate(x, y);
      if (e.flash > 0) ctx.globalAlpha = 0.6;
      if (e.kind === 'fox') {
        ctx.fillStyle = '#c8692c'; ctx.beginPath(); ctx.ellipse(0, bob, 9, 5, 0, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.moveTo(6, bob - 2); ctx.lineTo(12, bob - 6); ctx.lineTo(11, bob + 1); ctx.fill();
        ctx.fillStyle = '#f2e6d0'; ctx.beginPath(); ctx.moveTo(-9, bob); ctx.quadraticCurveTo(-16, bob - 6, -14, bob - 9); ctx.lineTo(-10, bob - 3); ctx.fill();
      } else {
        const big = e.kind === 'band' ? 1.25 : e.kind === 'captain' ? 1.6 : 1;
        ctx.scale(big, big);
        ctx.fillStyle = e.kind === 'captain' ? '#5a1f2b' : e.kind === 'band' ? '#5b4a3a' : '#7a3a2a';
        ArcadeUtil.roundRect(ctx, -6, -4 + bob, 12, 13, 4); ctx.fill();
        ctx.fillStyle = '#b5845a'; ctx.beginPath(); ctx.arc(0, -8 + bob, 5, 0, Math.PI * 2); ctx.fill();
        if (e.kind !== 'raider') { ctx.fillStyle = '#9aa3ad'; ctx.beginPath(); ctx.arc(0, -10 + bob, 5.2, Math.PI, 0); ctx.fill(); }
        ctx.fillStyle = '#8a5a2a'; ctx.beginPath(); ctx.arc(-7, 2 + bob, 4, 0, Math.PI * 2); ctx.fill();                // shield
        if (e.kind === 'captain') { ctx.fillStyle = '#e5b53a'; ctx.fillRect(-4, -16 + bob, 8, 3); }
        if (e.hold > 0) { ctx.strokeStyle = 'rgba(120,170,255,0.9)'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(0, 0, 11, 0, Math.PI * 2); ctx.stroke(); }
      }
      ctx.restore();
      const k = Math.max(0, e.hp / e.max), bw = e.kind === 'captain' ? 30 : 20;
      ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.fillRect(x - bw / 2, y - 22, bw, 3);
      ctx.fillStyle = k > 0.5 ? '#5fae5f' : k > 0.25 ? '#e0a030' : '#d04a3a'; ctx.fillRect(x - bw / 2, y - 22, bw * k, 3);
    }

    function draw(now, dt) {
      const s = state;
      drawGround(now);
      drawWall(now);
      // the selected post's reach, or where a new one would reach
      const sel = selected && L.postAt(s, selected.c, selected.r);
      if (sel) {
        const st = L.stats(sel);
        ctx.fillStyle = 'rgba(255,255,255,0.22)'; ctx.strokeStyle = 'rgba(90,60,20,0.65)'; ctx.lineWidth = 1.5; ctx.setLineDash([5, 4]);
        ctx.beginPath(); ctx.arc((sel.c + 0.5) * CELL, (sel.r + 0.5) * CELL, st.range * CELL, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); ctx.setLineDash([]);
      } else if (hover && L.buildable(hover.c, hover.r) && !L.postAt(s, hover.c, hover.r) && !s.over) {
        const ok = s.silver >= L.POSTS[tool].cost;
        ctx.fillStyle = ok ? 'rgba(76,122,76,0.18)' : 'rgba(168,69,47,0.18)';
        ctx.beginPath(); ctx.arc((hover.c + 0.5) * CELL, (hover.r + 0.5) * CELL, L.POSTS[tool].range * CELL, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = ok ? '#4c7a4c' : '#a8452f'; ctx.lineWidth = 2; ctx.strokeRect(hover.c * CELL + 2, hover.r * CELL + 2, CELL - 4, CELL - 4);
      }
      s.posts.forEach(p => drawPost(p, now));
      s.raiders.forEach(e => drawRaider(e, now));
      s.shots.forEach(sh => {
        ctx.save(); ctx.translate(sh.x * CELL, sh.y * CELL); ctx.rotate(sh.ang || 0);
        ctx.strokeStyle = sh.kind === 'arrow' ? '#3a2a1c' : '#7a5a3a'; ctx.lineWidth = sh.kind === 'arrow' ? 1.5 : 2.2;
        ctx.beginPath(); ctx.moveTo(-8, 0); ctx.lineTo(6, 0); ctx.stroke();
        ctx.fillStyle = '#cfd6de'; ctx.beginPath(); ctx.moveTo(6, -2.5); ctx.lineTo(10, 0); ctx.lineTo(6, 2.5); ctx.fill();
        ctx.restore();
      });
      s.hits.forEach(h => { ctx.strokeStyle = `rgba(255,240,200,${h.life * 4})`; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(h.x * CELL, h.y * CELL, 6 + (0.25 - h.life) * 30, 0, Math.PI * 2); ctx.stroke(); });
      for (let i = fallen.length - 1; i >= 0; i--) {
        const f = fallen[i]; f.life -= dt; f.y -= 30 * dt;
        if (f.life <= 0) { fallen.splice(i, 1); continue; }
        ctx.globalAlpha = Math.min(1, f.life * 2); ctx.fillStyle = '#ffe08a'; ctx.strokeStyle = 'rgba(0,0,0,0.4)'; ctx.lineWidth = 2.5; ctx.font = 'bold 11px sans-serif'; ctx.textAlign = 'center';
        ctx.strokeText('+' + f.silver, f.x, f.y); ctx.fillText('+' + f.silver, f.x, f.y); ctx.globalAlpha = 1; ctx.textAlign = 'start';
      }
      for (let i = pops.length - 1; i >= 0; i--) {
        const p = pops[i]; p.life -= dt; p.y -= 20 * dt;
        if (p.life <= 0) { pops.splice(i, 1); continue; }
        ctx.globalAlpha = Math.min(1, p.life * 2); ctx.fillStyle = '#8a6420'; ctx.font = 'bold 12px sans-serif'; ctx.textAlign = 'center'; ctx.fillText(p.text, p.x, p.y); ctx.globalAlpha = 1; ctx.textAlign = 'start';
      }
      for (let i = flashes.length - 1; i >= 0; i--) {
        const f = flashes[i]; f.life -= dt;
        if (f.life <= 0) { flashes.splice(i, 1); continue; }
        ctx.strokeStyle = `rgba(229,181,58,${f.life * 1.4})`; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.arc((f.c + 0.5) * CELL, (f.r + 0.5) * CELL, 20 + (0.7 - f.life) * 30, 0, Math.PI * 2); ctx.stroke();
      }
      if (s.paused) {
        ctx.fillStyle = 'rgba(20,30,45,0.55)'; ctx.fillRect(0, 0, W, H);
        ctx.fillStyle = '#fff'; ctx.font = 'bold 22px sans-serif'; ctx.textAlign = 'center'; ctx.fillText('Paused', W / 2, H / 2 - 6);
        ctx.font = '12px sans-serif'; ctx.fillText('You can still place and upgrade posts', W / 2, H / 2 + 14); ctx.textAlign = 'start';
      } else if (s.phase === 'break') {
        ctx.fillStyle = 'rgba(20,30,45,0.7)'; ArcadeUtil.roundRect(ctx, W / 2 - 110, 8, 220, 30, 15); ctx.fill();
        ctx.fillStyle = '#fff'; ctx.font = 'bold 13px sans-serif'; ctx.textAlign = 'center';
        ctx.fillText(`Wave ${s.wave + 1} in ${Math.ceil(s.breather)}… build and train!`, W / 2, 28); ctx.textAlign = 'start';
      } else if (s.phase === 'setup') {
        ctx.fillStyle = 'rgba(20,30,45,0.7)'; ArcadeUtil.roundRect(ctx, W / 2 - 130, 8, 260, 30, 15); ctx.fill();
        ctx.fillStyle = '#fff'; ctx.font = 'bold 12.5px sans-serif'; ctx.textAlign = 'center';
        ctx.fillText(s.posts.length ? 'Ready? Press ▶ Start the waves' : 'Tap a square beside the road to place a post', W / 2, 28); ctx.textAlign = 'start';
      }
    }

    // ---- loop ----
    reset();
    const unfit = ArcadeUtil.autoFit(canvas, container);
    const stopLoop = ArcadeUtil.loop((dt, now) => {
      for (let i = 0; i < speed; i++) {
        const before = new Map(state.raiders.map(e => [e.id, e]));
        const ev = L.step(state, dt);
        ev.forEach(e => {
          if (e === 'stopped') before.forEach(r => { if (r.hp <= 0 && r.down) { const p = L.at(r.d); fallen.push({ x: p.x * CELL, y: p.y * CELL - 8, life: 0.9, silver: L.RAIDERS[r.kind].silver }); r.down = false; } });
          if (e === 'harm' && navigator.vibrate) { try { navigator.vibrate(40); } catch (err) { /* not supported */ } }
          if (e === 'wave-done') ArcadeUtil.wonLevel('nehemiah', state.wave);
          if (e === 'wave-done' && !state.over) { ArcadeUtil.toast(stage, `Wave ${state.wave} held! The wall rises. +${30 + state.wave * 8} silver`, 1800); story.textContent = STORY[Math.min(STORY.length - 1, state.wave - 1)]; story.classList.remove('new'); void story.offsetWidth; story.classList.add('new'); }
          if (e === 'wave') ArcadeUtil.toast(stage, state.wave === C.waves ? 'The last wave: their captain is with them!' : `Wave ${state.wave}!`, 1300);
        });
      }
      refresh();
      if (state.over && !overShown) { overShown = true; setTimeout(() => { if (state.over && !overlay) showEnd(); }, state.won ? 1000 : 500); }
      draw(now, dt);
    });

    return {
      unmount() { stopLoop(); unbindPointer(); unfit(); canvas.removeEventListener('pointerleave', onLeave); window.removeEventListener('keydown', onKey); },
      _state: () => state,
      _speed: () => speed
    };
  }
});
