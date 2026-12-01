// towerdefense.js
// "Jericho Defense" — guard the camp for seven days while Israel marches around Jericho.
// “And the seventh day ... they compassed the city seven times ... and the wall fell down
// flat.” (Joshua 6:15, 20) “Ye shall compass the city, all ye men of war, and go round about
// the city once. Thus shalt thou do six days.” (Joshua 6:3)
//
// Raiders slip out of the city's gate to harass the camp at Gilgal. Choose a post below the
// field and tap an open square to station it beside the road: watchmen with slings,
// trumpeters whose shofar blast scatters and slows (Joshua 6:4), and bowmen with long reach.
// Tap a post with "Upgrade" to strengthen it. Press "Start day" to begin each day's march.
// Hold out for seven days and the walls fall.
//
// Built like Flappy Dove (see docs/ADDING_A_GAME.md): JerichoDefenseLogic holds the rules and
// is tested in Node (tests/unit/towerdefense.test.js), with a bot that wins all seven days.

const JerichoDefenseLogic = (() => {
  const COLS = 9, ROWS = 11;
  // The road from the city gate (top left) to the camp (bottom right), as cell corners.
  const ROUTE = [[-1, 2], [7, 2], [7, 5], [1, 5], [1, 8], [7, 8], [7, 10]];
  const CFG = Object.freeze({ COLS, ROWS, lives: 10, gold: 130, days: 7 });
  const POSTS = {
    watchman: { name: 'Watchman', cost: 50, range: 2.0, rate: 1.4, dmg: 1.6, shot: 'stone' },
    trumpeter: { name: 'Trumpeter', cost: 70, range: 1.7, rate: 0.5, dmg: 1.0, slow: 1.6, shot: 'blast' },
    bowman: { name: 'Bowman', cost: 90, range: 3.0, rate: 0.7, dmg: 4.0, shot: 'arrow' }
  };
  const RAIDERS = {
    scout: { hp: 3, speed: 1.5, gold: 6, harm: 1 },
    raider: { hp: 7, speed: 0.95, gold: 10, harm: 1 },
    chariot: { hp: 22, speed: 0.7, gold: 30, harm: 2 }
  };

  // Each day: [kind, count, gap seconds]. Day 7 is the long one.
  const DAYS = [
    [['scout', 6, 1.0]],
    [['scout', 6, 0.8], ['raider', 4, 1.2]],
    [['raider', 8, 1.0], ['scout', 6, 0.6]],
    [['raider', 8, 0.9], ['chariot', 1, 1], ['scout', 8, 0.5]],
    [['chariot', 2, 2.5], ['raider', 10, 0.8], ['scout', 10, 0.45]],
    [['raider', 12, 0.7], ['chariot', 3, 2.0], ['scout', 12, 0.4]],
    [['scout', 10, 0.4], ['raider', 14, 0.6], ['chariot', 5, 1.6], ['raider', 8, 0.5]]
  ];

  // The road as a list of points (cell centres) and its length, for moving along it.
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
  const buildable = (c, r) => c >= 0 && c < COLS && r >= 1 && r < ROWS && !isRoad(c, r) && !(c >= 6 && r >= 10);

  function at(d) {
    d = Math.max(0, Math.min(LENGTH, d));
    const sg = SEGS.find(g => d <= g.from + g.len) || SEGS[SEGS.length - 1];
    const k = sg.len ? (d - sg.from) / sg.len : 0;
    return { x: sg.a.x + (sg.b.x - sg.a.x) * k, y: sg.a.y + (sg.b.y - sg.a.y) * k };
  }

  function newState() {
    return {
      cfg: CFG, gold: CFG.gold, lives: CFG.lives, day: 0, phase: 'build',
      posts: [], raiders: [], shots: [], blasts: [], queue: [], t: 0,
      stopped: 0, over: false, won: false, score: 0, nextId: 1
    };
  }

  const upgradeCost = p => Math.round(POSTS[p.kind].cost * 0.7 * p.level);
  const postAt = (s, c, r) => s.posts.find(p => p.c === c && p.r === r);
  const stat = (p, key) => POSTS[p.kind][key] * (key === 'range' ? 1 + (p.level - 1) * 0.15 : key === 'rate' ? 1 + (p.level - 1) * 0.25 : key === 'dmg' ? 1 + (p.level - 1) * 0.6 : 1);

  function build(s, kind, c, r) {
    const P = POSTS[kind];
    if (!P || s.over || !buildable(c, r) || postAt(s, c, r) || s.gold < P.cost) return false;
    s.gold -= P.cost;
    s.posts.push({ kind, c, r, level: 1, cd: 0, aim: 0 });
    return true;
  }

  function upgrade(s, c, r) {
    const p = postAt(s, c, r);
    if (!p || p.level >= 3 || s.gold < upgradeCost(p)) return false;
    s.gold -= upgradeCost(p);
    p.level++;
    return true;
  }

  function startDay(s) {
    if (s.phase !== 'build' || s.over || s.day >= CFG.days) return false;
    s.day++;
    s.phase = 'wave';
    let t = 0.5;
    s.queue = [];
    DAYS[s.day - 1].forEach(([kind, count, gap]) => { for (let i = 0; i < count; i++) { s.queue.push({ kind, at: t }); t += gap; } t += 1.2; });
    s.dayT = 0;
    return true;
  }

  // Advance by dt seconds. Events: 'stopped', 'harm', 'day-done', 'won', 'over', 'fire'.
  function step(s, dt) {
    const ev = [];
    if (s.over || s.phase !== 'wave') return ev;
    s.t += dt; s.dayT += dt;
    while (s.queue.length && s.queue[0].at <= s.dayT) {
      const q = s.queue.shift(), R = RAIDERS[q.kind], hp = R.hp * (1 + (s.day - 1) * 0.08);
      s.raiders.push({ id: s.nextId++, kind: q.kind, hp, max: hp, d: 0, slow: 0 });
    }
    s.raiders.forEach(e => {
      const R = RAIDERS[e.kind];
      e.slow = Math.max(0, e.slow - dt);
      e.d += R.speed * (e.slow > 0 ? 0.5 : 1) * dt;
      if (e.d >= LENGTH) {
        e.gone = true;
        s.lives -= R.harm;
        ev.push('harm');
      }
    });
    // posts
    s.posts.forEach(p => {
      p.cd -= dt;
      if (p.cd > 0) return;
      const range = stat(p, 'range');
      const inRange = s.raiders.filter(e => !e.gone && e.hp > 0 && Math.hypot(at(e.d).x - (p.c + 0.5), at(e.d).y - (p.r + 0.5)) <= range);
      if (!inRange.length) return;
      p.cd = 1 / stat(p, 'rate');
      if (POSTS[p.kind].shot === 'blast') {
        inRange.forEach(e => { e.hp -= stat(p, 'dmg'); e.slow = POSTS.trumpeter.slow; });
        s.blasts.push({ x: p.c + 0.5, y: p.r + 0.5, r: range, life: 0.45 });
      } else {
        const target = inRange.reduce((a, b) => (b.d > a.d ? b : a));
        const from = { x: p.c + 0.5, y: p.r + 0.5 }, to = at(target.d);
        p.aim = Math.atan2(to.y - from.y, to.x - from.x);
        s.shots.push({ x: from.x, y: from.y, target: target.id, dmg: stat(p, 'dmg'), kind: POSTS[p.kind].shot });
      }
      ev.push('fire');
    });
    // shots home in on their raider
    s.shots.forEach(sh => {
      const e = s.raiders.find(r => r.id === sh.target && !r.gone);
      if (!e) { sh.done = true; return; }
      const to = at(e.d), dx = to.x - sh.x, dy = to.y - sh.y, dist = Math.hypot(dx, dy), v = 10 * dt;
      if (dist <= v) { sh.done = true; e.hp -= sh.dmg; }
      else { sh.x += dx / dist * v; sh.y += dy / dist * v; }
    });
    s.raiders.forEach(e => {
      if (!e.gone && e.hp <= 0) { e.gone = true; s.stopped++; s.gold += RAIDERS[e.kind].gold; s.score += RAIDERS[e.kind].gold * 2; ev.push('stopped'); }
    });
    s.raiders = s.raiders.filter(e => !e.gone);
    s.shots = s.shots.filter(sh => !sh.done);
    s.blasts.forEach(b => { b.life -= dt; });
    s.blasts = s.blasts.filter(b => b.life > 0);

    if (s.lives <= 0) { s.lives = 0; s.over = true; s.phase = 'over'; ev.push('over'); return ev; }
    if (!s.queue.length && !s.raiders.length) {
      s.score += 50 + s.lives * 5;
      s.gold += 30 + s.day * 8;
      ev.push('day-done');
      if (s.day >= CFG.days) { s.won = true; s.over = true; s.phase = 'won'; s.score += s.lives * 50 + s.gold; ev.push('won'); }
      else s.phase = 'build';
    }
    return ev;
  }

  return { CFG, POSTS, RAIDERS, DAYS, ROUTE, PATH, LENGTH, newState, build, upgrade, upgradeCost, startDay, step, at, isRoad, buildable, postAt, stat };
})();

GameRegistry.register({
  id: 'towerdefense',
  title: 'Jericho Defense',
  sub: 'Hold the march around Jericho',
  mount(container) {
    const L = JerichoDefenseLogic, C = L.CFG;
    const CELL = 40, W = C.COLS * CELL, H = C.ROWS * CELL;

    const hint = document.createElement('p');
    hint.className = 'hint';
    hint.style.margin = '0 0 8px';
    hint.textContent = 'Pick a post below, then tap an open square beside the road. Start each day and keep the raiders from the camp. Hold out seven days and the walls fall (Joshua 6).';

    const hud = ArcadeUtil.makeHud();
    const canvas = ArcadeUtil.makeCanvas(W, H, { hidpi: true });
    const ctx = ArcadeUtil.context(canvas);
    const stage = ArcadeUtil.makeStage(canvas);
    const bar = document.createElement('div');
    bar.className = 'arcade-toolbar';
    const tools = [
      { id: 'watchman', label: 'Watchman', sub: () => L.POSTS.watchman.cost + ' gold' },
      { id: 'trumpeter', label: 'Trumpeter', sub: () => L.POSTS.trumpeter.cost + ' gold' },
      { id: 'bowman', label: 'Bowman', sub: () => L.POSTS.bowman.cost + ' gold' },
      { id: 'upgrade', label: 'Upgrade', sub: () => 'tap a post' },
      { id: 'go', label: 'Start day', sub: () => state.phase === 'wave' ? (fast ? 'fast ⏩' : 'tap: faster') : 'Day ' + Math.min(C.days, state.day + 1) + ' of ' + C.days }
    ];
    tools.forEach(t => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'arcade-tool' + (t.id === 'go' ? ' go' : '');
      b.dataset.tool = t.id;
      b.innerHTML = `${t.label}<small></small>`;
      b.addEventListener('click', () => pickTool(t.id));
      bar.appendChild(b);
    });
    container.appendChild(hint);
    container.appendChild(hud.el);
    container.appendChild(stage);
    container.appendChild(bar);

    let state, overlay, overShown, tool = 'watchman', hover = null, selected = null, fast = false, flashes = [], fled = [];
    let best = ArcadeUtil.bestScore('towerdefense');

    function reset() {
      state = L.newState();
      if (overlay) { overlay.remove(); overlay = null; }
      overShown = false; tool = 'watchman'; selected = null; fast = false; flashes = []; fled = [];
      refresh();
    }

    function refresh() {
      hud.setScore('\u{1FA99} ' + state.gold + ' gold   ⭐ Best: ' + Math.max(best, state.score));
      hud.setStatus(state.over ? (state.won ? 'The walls fell!' : 'The camp was overrun') : 'Day ' + state.day + '/' + C.days + '   ⛺ ' + state.lives);
      bar.querySelectorAll('.arcade-tool').forEach(b => {
        const t = tools.find(x => x.id === b.dataset.tool);
        b.querySelector('small').textContent = t.sub();
        b.classList.toggle('active', b.dataset.tool === tool);
        if (L.POSTS[t.id]) b.disabled = state.over || state.gold < L.POSTS[t.id].cost;
        if (t.id === 'go') { b.firstChild.textContent = state.phase === 'wave' ? 'Marching…' : 'Start day'; b.disabled = state.over; }
      });
    }
    let lastHud = '';
    function maybeRefresh() {
      const key = [state.gold, state.lives, state.day, state.phase, state.score, tool, fast].join('|');
      if (key !== lastHud) { lastHud = key; refresh(); }
    }

    function pickTool(id) {
      if (id === 'go') {
        if (state.phase === 'build') { if (L.startDay(state)) ArcadeUtil.toast(stage, state.day === C.days ? 'Day 7: seven times around the city!' : 'Day ' + state.day + ': the march begins', 1400); }
        else if (state.phase === 'wave') fast = !fast;
        maybeRefresh();
        return;
      }
      tool = id;
      maybeRefresh();
    }

    function tapCell(c, r) {
      if (state.over) return;
      const p = L.postAt(state, c, r);
      if (tool === 'upgrade') {
        if (!p) return ArcadeUtil.toast(stage, 'Tap one of your posts to upgrade it', 1200);
        if (p.level >= 3) return ArcadeUtil.toast(stage, 'That post is at its strongest', 1200);
        if (!L.upgrade(state, c, r)) return ArcadeUtil.toast(stage, 'Needs ' + L.upgradeCost(p) + ' gold', 1200);
        flashes.push({ c, r, life: 0.6 });
      } else if (p) {
        selected = selected && selected.c === c && selected.r === r ? null : { c, r };
      } else if (!L.buildable(c, r)) {
        if (L.isRoad(c, r)) ArcadeUtil.toast(stage, 'Posts go beside the road, not on it', 1200);
      } else if (!L.build(state, tool, c, r)) {
        ArcadeUtil.toast(stage, 'Not enough gold — stop more raiders to earn it', 1400);
      } else {
        flashes.push({ c, r, life: 0.6 });
        selected = { c, r };
      }
      maybeRefresh();
    }

    function showEnd() {
      const isNewBest = ArcadeUtil.saveScore('towerdefense', state.score);
      if (isNewBest) best = state.score;
      overlay = ArcadeUtil.showResult(stage, {
        game: 'Jericho Defense', score: state.score, isNewBest, best,
        title: state.won ? 'Seven days held — and the wall fell down flat!' : `The camp held for ${Math.max(0, state.day - 1)} of 7 days`,
        text: `${state.stopped} raiders turned back.` + (state.won ? '' : ' Put trumpeters at the corners to slow them.'),
        verse: state.won
          ? '“So the people shouted when the priests blew with the trumpets ... and the wall fell down flat.” (Joshua 6:20)'
          : '“Be strong and of a good courage; be not afraid ... for the LORD thy God is with thee whithersoever thou goest.” (Joshua 1:9)',
        button: 'Defend again', onRestart: reset,
        celebrate: state.won ? 'fireworks' : null
      });
    }

    // ---- drawing ----
    function drawField(now) {
      ctx.fillStyle = '#cdbf8c'; ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = 'rgba(120,140,70,0.25)';
      for (let i = 0; i < 70; i++) ctx.fillRect((i * 53) % W, (i * 97) % H, 3, 3);
      // the city wall along the top, gate on the left
      ctx.fillStyle = '#b48a5a'; ctx.fillRect(0, 0, W, CELL + 6);
      ctx.fillStyle = '#9a7246';
      for (let x = 0; x < W; x += 20) ctx.fillRect(x, 0, 12, 10);
      ctx.strokeStyle = 'rgba(80,50,20,0.35)'; ctx.lineWidth = 1;
      for (let y = 14; y < CELL + 6; y += 10) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
      ctx.fillStyle = '#e06666'; ctx.fillRect(W - 60, 16, 4, 22);                              // Rahab's scarlet cord (Joshua 2:18)
      ctx.fillStyle = '#5a3d22'; ArcadeUtil.roundRect(ctx, 2, CELL - 6, 30, CELL + 10, 6); ctx.fill();   // the gate
      // the road
      ctx.strokeStyle = '#e8d9ad'; ctx.lineWidth = CELL * 0.78; ctx.lineJoin = 'round'; ctx.lineCap = 'round';
      ctx.beginPath(); L.PATH.forEach((p, i) => i ? ctx.lineTo(p.x * CELL, p.y * CELL) : ctx.moveTo(p.x * CELL, p.y * CELL)); ctx.stroke();
      ctx.strokeStyle = 'rgba(160,130,80,0.35)'; ctx.lineWidth = 2; ctx.setLineDash([6, 8]); ctx.lineDashOffset = -now / 60;
      ctx.beginPath(); L.PATH.forEach((p, i) => i ? ctx.lineTo(p.x * CELL, p.y * CELL) : ctx.moveTo(p.x * CELL, p.y * CELL)); ctx.stroke(); ctx.setLineDash([]);
      // the camp at Gilgal
      for (let i = 0; i < 3; i++) {
        const tx = 6.2 * CELL + i * 30, ty = H - 8;
        ctx.fillStyle = i === 1 ? '#f0e6cf' : '#ddd0b2'; ctx.beginPath(); ctx.moveTo(tx, ty); ctx.lineTo(tx + 14, ty - 26); ctx.lineTo(tx + 28, ty); ctx.fill();
      }
      // build grid hints while choosing a place
      if (!state.over && L.POSTS[tool]) {
        ctx.strokeStyle = 'rgba(90,70,30,0.12)'; ctx.lineWidth = 1;
        for (let c = 0; c < C.COLS; c++) for (let r = 1; r < C.ROWS; r++) if (L.buildable(c, r) && !L.postAt(state, c, r)) { ctx.strokeRect(c * CELL + 3, r * CELL + 3, CELL - 6, CELL - 6); }
      }
    }

    function drawPost(p, now) {
      const x = p.c * CELL + CELL / 2, y = p.r * CELL + CELL / 2;
      ctx.fillStyle = 'rgba(0,0,0,0.15)'; ctx.beginPath(); ctx.ellipse(x, y + 13, 14, 5, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = p.kind === 'watchman' ? '#8a6a4a' : p.kind === 'trumpeter' ? '#7a8a5a' : '#6a5a7a';
      ArcadeUtil.roundRect(ctx, x - 13, y - 4, 26, 18, 5); ctx.fill();                              // a small stone platform
      ctx.fillStyle = '#c99a6b'; ctx.beginPath(); ctx.arc(x, y - 10, 6, 0, Math.PI * 2); ctx.fill(); // head
      ctx.fillStyle = '#efe6d2'; ctx.beginPath(); ctx.arc(x, y - 12, 6.3, Math.PI, 0); ctx.fill();
      ctx.save(); ctx.translate(x, y - 6); ctx.rotate(p.kind === 'trumpeter' ? -0.5 : p.aim);
      if (p.kind === 'trumpeter') {                                                            // a ram's horn
        ctx.strokeStyle = '#e8d3a0'; ctx.lineWidth = 3.5; ctx.beginPath(); ctx.moveTo(2, 0); ctx.quadraticCurveTo(12, -2, 15, -9); ctx.stroke();
      } else if (p.kind === 'bowman') {
        ctx.strokeStyle = '#6b4a2a'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(8, 0, 8, -1.2, 1.2); ctx.stroke();
      } else {
        ctx.strokeStyle = '#6b4a2a'; ctx.lineWidth = 1.5; const sp = Math.sin(now / 80) * 5;
        ctx.beginPath(); ctx.moveTo(4, 0); ctx.lineTo(11, sp); ctx.stroke();
      }
      ctx.restore();
      for (let i = 0; i < p.level; i++) { ctx.fillStyle = '#e5b53a'; ctx.beginPath(); ctx.arc(x - 6 + i * 6, y + 8, 2.3, 0, Math.PI * 2); ctx.fill(); }
    }

    function drawRaider(e, now) {
      const p = L.at(e.d), x = p.x * CELL, y = p.y * CELL;
      const bob = Math.sin(now / 90 + e.id) * 1.5;
      if (e.kind === 'chariot') {
        ctx.fillStyle = '#5a3a24'; ArcadeUtil.roundRect(ctx, x - 12, y - 10 + bob, 24, 14, 4); ctx.fill();
        ctx.strokeStyle = '#2b1d12'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(x, y + 6, 7, 0, Math.PI * 2); ctx.stroke();
        ctx.fillStyle = '#3a2a1c'; ctx.beginPath(); ctx.ellipse(x + 14, y - 6 + bob, 9, 5, 0, 0, Math.PI * 2); ctx.fill();
      } else {
        ctx.fillStyle = e.kind === 'scout' ? '#6b4f7a' : '#7a3a2a';
        ArcadeUtil.roundRect(ctx, x - 6, y - 4 + bob, 12, 13, 4); ctx.fill();
        ctx.fillStyle = '#b5845a'; ctx.beginPath(); ctx.arc(x, y - 8 + bob, 5, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#f2a33a'; ctx.beginPath(); ctx.arc(x + 8, y - 10 + bob + Math.sin(now / 50) * 1, 3, 0, Math.PI * 2); ctx.fill();   // a torch
      }
      if (e.slow > 0) { ctx.strokeStyle = 'rgba(120,170,255,0.8)'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(x, y, 12, 0, Math.PI * 2); ctx.stroke(); }
      const k = Math.max(0, e.hp / e.max);
      ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.fillRect(x - 10, y - 20, 20, 3);
      ctx.fillStyle = k > 0.5 ? '#5fae5f' : k > 0.25 ? '#e0a030' : '#d04a3a'; ctx.fillRect(x - 10, y - 20, 20 * k, 3);
    }

    function draw(now, dt) {
      drawField(now);
      state.posts.forEach(p => drawPost(p, now));
      // range of the selected or hovered square
      const show = selected ? L.postAt(state, selected.c, selected.r) : null;
      if (show) {
        ctx.fillStyle = 'rgba(255,255,255,0.18)'; ctx.strokeStyle = 'rgba(90,60,20,0.5)'; ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.arc((show.c + 0.5) * CELL, (show.r + 0.5) * CELL, L.stat(show, 'range') * CELL, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      }
      if (hover && L.POSTS[tool] && L.buildable(hover.c, hover.r) && !L.postAt(state, hover.c, hover.r)) {
        const ok = state.gold >= L.POSTS[tool].cost;
        ctx.fillStyle = ok ? 'rgba(76,122,76,0.2)' : 'rgba(168,69,47,0.2)';
        ctx.beginPath(); ctx.arc((hover.c + 0.5) * CELL, (hover.r + 0.5) * CELL, L.POSTS[tool].range * CELL, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = ok ? '#4c7a4c' : '#a8452f'; ctx.lineWidth = 2; ctx.strokeRect(hover.c * CELL + 2, hover.r * CELL + 2, CELL - 4, CELL - 4);
      }
      state.raiders.forEach(e => drawRaider(e, now));
      state.blasts.forEach(b => {
        ctx.strokeStyle = `rgba(255,235,170,${b.life * 2})`; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.arc(b.x * CELL, b.y * CELL, b.r * CELL * (1 - b.life), 0, Math.PI * 2); ctx.stroke();
      });
      state.shots.forEach(sh => {
        ctx.fillStyle = sh.kind === 'arrow' ? '#3a2a1c' : '#8a8478';
        ctx.beginPath(); ctx.arc(sh.x * CELL, sh.y * CELL, sh.kind === 'arrow' ? 2 : 3, 0, Math.PI * 2); ctx.fill();
      });
      for (let i = fled.length - 1; i >= 0; i--) {                                  // turned-back raiders run home
        const f = fled[i]; f.life -= dt; f.y -= 40 * dt;
        if (f.life <= 0) { fled.splice(i, 1); continue; }
        ctx.globalAlpha = f.life; ctx.fillStyle = '#ffe08a'; ctx.font = 'bold 11px sans-serif'; ctx.textAlign = 'center';
        ctx.fillText('+' + f.gold, f.x, f.y); ctx.globalAlpha = 1; ctx.textAlign = 'start';
      }
      for (let i = flashes.length - 1; i >= 0; i--) {
        const f = flashes[i]; f.life -= dt;
        if (f.life <= 0) { flashes.splice(i, 1); continue; }
        ctx.strokeStyle = `rgba(229,181,58,${f.life * 1.6})`; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.arc((f.c + 0.5) * CELL, (f.r + 0.5) * CELL, 22 + (0.6 - f.life) * 30, 0, Math.PI * 2); ctx.stroke();
      }
      if (state.phase === 'build' && state.day === 0 && !state.posts.length) {
        ctx.fillStyle = 'rgba(20,30,45,0.75)'; ArcadeUtil.roundRect(ctx, W / 2 - 140, H / 2 - 30, 280, 52, 12); ctx.fill();
        ctx.fillStyle = '#fff'; ctx.font = 'bold 14px sans-serif'; ctx.textAlign = 'center';
        ctx.fillText('Tap beside the road to place a post', W / 2, H / 2 - 8);
        ctx.font = '12px sans-serif'; ctx.fillText('then press Start day', W / 2, H / 2 + 10); ctx.textAlign = 'start';
      }
      if (state.won) {                                                                  // the wall falls
        ctx.fillStyle = 'rgba(180,138,90,0.6)';
        for (let i = 0; i < 12; i++) ctx.fillRect(i * 30 + Math.sin(now / 100 + i) * 3, 30 + Math.abs(Math.sin(now / 200 + i)) * 20, 20, 10);
      }
    }

    // ---- input and loop ----
    const cellOf = p => ({ c: Math.floor(p.x / CELL), r: Math.floor(p.y / CELL) });
    const unbindPointer = ArcadeUtil.bindPointer(canvas, {
      onDown: p => { const { c, r } = cellOf(p); tapCell(c, r); },
      onMove: p => { hover = cellOf(p); }
    });
    const onLeave = () => { hover = null; };
    canvas.addEventListener('pointerleave', onLeave);
    function onKey(e) {
      if (ArcadeUtil.typingInField(e)) return;
      const map = { 1: 'watchman', 2: 'trumpeter', 3: 'bowman', 4: 'upgrade', u: 'upgrade', U: 'upgrade' };
      if (map[e.key]) { pickTool(map[e.key]); e.preventDefault(); }
      else if ((e.key === ' ' || e.key === 'Enter') && !(e.target && e.target.tagName === 'BUTTON')) { pickTool('go'); e.preventDefault(); }
      else if (ArcadeUtil.isGameKey(e)) e.preventDefault();
    }
    window.addEventListener('keydown', onKey);

    reset();
    const unfit = ArcadeUtil.autoFit(canvas, container);
    const stopLoop = ArcadeUtil.loop((dt, now) => {
      const reps = fast ? 2 : 1;
      for (let i = 0; i < reps; i++) {
        const before = new Map(state.raiders.map(e => [e.id, e]));
        const ev = L.step(state, dt);
        if (ev.includes('stopped')) before.forEach(e => { if (e.hp <= 0) { const p = L.at(e.d); fled.push({ x: p.x * CELL, y: p.y * CELL, life: 0.9, gold: L.RAIDERS[e.kind].gold }); } });
        if (ev.includes('harm') && navigator.vibrate) { try { navigator.vibrate(40); } catch (e) { /* not supported */ } }
        if (ev.includes('day-done') && !state.over) { fast = false; ArcadeUtil.toast(stage, `Day ${state.day} held! +${30 + state.day * 8} gold`, 1600); }
      }
      maybeRefresh();
      if (state.over && !overShown) { overShown = true; setTimeout(() => { if (state.over && !overlay) showEnd(); }, state.won ? 1200 : 500); }
      draw(now, dt);
    });

    return {
      unmount() { stopLoop(); unbindPointer(); unfit(); canvas.removeEventListener('pointerleave', onLeave); window.removeEventListener('keydown', onKey); },
      _state: () => state
    };
  }
});
