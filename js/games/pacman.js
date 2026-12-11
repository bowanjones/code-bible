// pacman.js
// "Manna Maze" — gather the manna each morning in the wilderness.
// “And when the dew that lay was gone up, behold, upon the face of the wilderness there lay
// a small round thing, as small as the hoar frost on the ground.” (Exodus 16:14)
//
// Steer with a swipe, the arrows, or the arrow keys. Gather every flake of manna to finish
// the day. Keep clear of the fiery serpents and scorpions of the wilderness (Deuteronomy 8:15).
// Reach a bronze serpent on its pole and, for a few seconds, they flee from you; touch one
// then and it is sent back to its den (Numbers 21:8-9). Quail come in the evening (Exodus 16:13),
// on the sixth day every flake counts twice (Exodus 16:22), and the seventh is a rest.
//
// Built like Flappy Dove (see docs/ADDING_A_GAME.md): MannaMazeLogic holds the rules and is
// tested in Node (tests/unit/pacman.test.js); the registered game draws it.

const MannaMazeLogic = (() => {
  // # rock   . manna   o bronze serpent   P start   S den   - den door
  const MAP = [
    '###############',
    '#......#......#',
    '#.##.#.#.#.##.#',
    '#o##.#...#.##o#',
    '#.............#',
    '#.##.#####.##.#',
    '...............',          // the tunnel: walk off one side, come in the other
    '####.##-##.####',
    '#....#SSS#....#',
    '####.#####.####',
    '#.............#',
    '#.##.#.#.#.##.#',
    '#o.#...P...#.o#',
    '##.#.#####.#.##',
    '#......#......#',
    '#.###########.#',
    '#.............#',
    '###############'
  ];
  const COLS = MAP[0].length, ROWS = MAP.length;
  const DIRS = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };
  const OPP = { up: 'down', down: 'up', left: 'right', right: 'left' };
  const CFG = Object.freeze({
    COLS, ROWS, lives: 3,
    speed: 4.6, hazardSpeed: 3.5, fleeSpeed: 2.3,    // tiles per second
    dayOne: 0.8, perDay: 0.065,                      // hazards start at 80% of full speed and quicken each day
    power: 9, release: [2, 8, 15, 24],               // power seconds; when each hazard leaves the den (on day 1)
    catchDist: 0.55, quailAfter: 60, quailTime: 9,
    door: { x: 7, y: 6 }, den: { x: 7, y: 8 }
  });

  let START = null;
  const BASE = MAP.map((row, y) => row.split('').map((ch, x) => {
    if (ch === 'P') START = { x, y };
    return ch;
  }));

  // Row TUNNEL is open at both side edges: leaving one side brings you in at the other.
  const TUNNEL = 6;
  const wrapX = x => (x + COLS) % COLS;
  const wall = (x, y) => {
    if (y < 0 || y >= ROWS) return true;
    if (x < 0 || x >= COLS) { if (y !== TUNNEL) return true; x = wrapX(x); }
    return '#S-'.includes(BASE[y][x]);
  };

  // opts.day: start on a later day (trying again where you lost). opts.ease: see ArcadeUtil.ease.
  function newState(rng, opts) {
    opts = opts || {};
    const s = {
      ease: opts.ease || 0,
      cfg: CFG, rng: rng || Math.random,
      day: opts.day || 1, lives: CFG.lives, score: 0, over: false, started: false,
      t: 0, dying: 0, cause: null, combo: 0, power: 0, quail: null, quailDone: false
    };
    newDay(s);
    return s;
  }

  function newDay(s) {
    s.grid = BASE.map(row => row.map(ch => (ch === '.' ? 1 : ch === 'o' ? 2 : 0)));
    s.left = s.grid.reduce((n, row) => n + row.filter(v => v > 0 && v === 1).length, 0);
    s.quail = null; s.quailDone = false; s.eaten = 0;
    resetActors(s);
  }

  function resetActors(s) {
    s.player = { x: START.x, y: START.y, dir: 'left', want: null, t: 0, moving: false };
    const looks = ['serpent', 'scorpion', 'serpent', 'scorpion'];
    s.hazards = looks.map((look, i) => ({
      id: i, look, x: CFG.door.x, y: CFG.door.y, dir: i % 2 ? 'left' : 'right', t: 0,
      inDen: true, wait: CFG.release[i] / (1 + (s.day - 1) * 0.4), fright: false
    }));
    s.power = 0; s.combo = 0;
  }

  function pos(a) { const d = DIRS[a.dir]; return { x: a.x + d[0] * a.t, y: a.y + d[1] * a.t }; }
  const open = (x, y, dir) => !wall(x + DIRS[dir][0], y + DIRS[dir][1]);

  function steer(s, dir) {
    if (s.over || !DIRS[dir]) return;
    s.started = true;
    const p = s.player;
    p.want = dir;
    if (p.moving && dir === OPP[p.dir]) {               // turning right round is instant
      const d = DIRS[p.dir];
      p.x = wrapX(p.x + d[0]); p.y += d[1]; p.t = 1 - p.t; p.dir = dir;
    }
  }

  function eatAt(s, ev) {
    const p = s.player, v = s.grid[p.y][p.x];
    if (v === 1) {
      s.grid[p.y][p.x] = 0; s.left--; s.eaten++;
      s.score += s.day % 7 === 6 ? 20 : 10;             // the sixth day: gather twice as much
      ev.push('manna');
      if (!s.quailDone && s.eaten >= CFG.quailAfter) { s.quailDone = true; s.quail = { x: START.x, y: START.y - 2, time: CFG.quailTime }; ev.push('quail-appears'); }
    } else if (v === 2) {
      s.grid[p.y][p.x] = 0;
      s.score += 50;
      s.power = Math.max(2.5, CFG.power - (s.day - 1) * 0.9);
      s.combo = 0;
      s.hazards.forEach(h => { if (!h.inDen) { h.fright = true; if (h.t > 0) { const d = DIRS[h.dir]; h.x = wrapX(h.x + d[0]); h.y += d[1]; h.t = 1 - h.t; h.dir = OPP[h.dir]; } } });
      ev.push('power');
    }
    if (s.quail && p.x === s.quail.x && p.y === s.quail.y) { s.score += 500; s.quail = null; ev.push('quail'); }
  }

  function movePlayer(s, dt, ev) {
    const p = s.player;
    if (!p.moving) {
      if (p.want && open(p.x, p.y, p.want)) { p.dir = p.want; p.moving = true; }
      else return;
    }
    p.t += CFG.speed * dt;
    while (p.t >= 1) {
      const d = DIRS[p.dir];
      p.x = wrapX(p.x + d[0]); p.y += d[1]; p.t -= 1;
      eatAt(s, ev);
      if (p.want && p.want !== p.dir && open(p.x, p.y, p.want)) p.dir = p.want;
      if (!open(p.x, p.y, p.dir)) { p.t = 0; p.moving = false; break; }
    }
  }

  function chooseDir(s, h) {
    const p = s.player, pp = pos(p);
    let options = Object.keys(DIRS).filter(d => d !== OPP[h.dir] && open(h.x, h.y, d));
    if (!options.length) options = Object.keys(DIRS).filter(d => open(h.x, h.y, d));
    if (!options.length) return h.dir;
    if (s.rng() < (h.fright ? 0.3 : 0.12)) return options[Math.floor(s.rng() * options.length)];
    // Each hazard has its own habit, so they don't bunch up into a single line.
    let tx = pp.x, ty = pp.y;
    if (h.id === 1) { const d = DIRS[p.dir]; tx += d[0] * 4; ty += d[1] * 4; }
    if (h.id === 2 && Math.abs(pp.x - h.x) + Math.abs(pp.y - h.y) < 5) { tx = 1; ty = ROWS - 2; }
    if (h.id === 3) { tx = COLS - 1 - pp.x; ty = pp.y; }
    const score = d => { const nx = h.x + DIRS[d][0], ny = h.y + DIRS[d][1]; return (nx - tx) ** 2 + (ny - ty) ** 2; };
    options.sort((a, b) => h.fright ? score(b) - score(a) : score(a) - score(b));
    return options[0];
  }

  function moveHazard(s, h, dt) {
    if (h.inDen) {
      h.wait -= dt;
      if (h.wait <= 0) { h.inDen = false; h.x = CFG.door.x; h.y = CFG.door.y; h.t = 0; h.dir = s.rng() < 0.5 ? 'left' : 'right'; h.fright = false; }
      return;
    }
    const speed = (h.fright ? CFG.fleeSpeed : CFG.hazardSpeed) * (CFG.dayOne + (s.day - 1) * CFG.perDay) * (1 - s.ease);
    h.t += Math.min(speed, CFG.speed * 0.95) * dt;
    if (h.t === 0 || !open(h.x, h.y, h.dir)) { h.dir = chooseDir(s, h); h.t = 0; }
    while (h.t >= 1) {
      const d = DIRS[h.dir];
      h.x = wrapX(h.x + d[0]); h.y += d[1]; h.t -= 1;
      h.dir = chooseDir(s, h);
      if (!open(h.x, h.y, h.dir)) { h.t = 0; break; }
    }
  }

  // Advance by dt seconds. Events: 'manna', 'power', 'quail', 'sent-home', 'bitten', 'over', 'day'.
  function step(s, dt) {
    const ev = [];
    if (s.over || !s.started) return ev;
    s.t += dt;
    if (s.dying > 0) {
      s.dying -= dt;
      if (s.dying <= 0) { s.dying = 0; if (s.lives <= 0) { s.over = true; ev.push('over'); } else resetActors(s); }
      return ev;
    }
    if (s.dayPause > 0) {
      s.dayPause -= dt;
      if (s.dayPause <= 0) {
        s.dayPause = 0; s.day++;
        if (s.day % 7 === 0) { s.day++; s.score += 250; ev.push('sabbath'); }   // no manna falls on the seventh day: rest
        newDay(s); ev.push('day');
      }
      return ev;
    }
    movePlayer(s, dt, ev);
    if (s.left <= 0) { s.dayPause = 1.4; s.score += 100; ev.push('day-done'); return ev; }
    if (s.power > 0) { s.power -= dt; if (s.power <= 0) { s.power = 0; s.hazards.forEach(h => { h.fright = false; }); } }
    if (s.quail) { s.quail.time -= dt; if (s.quail.time <= 0) s.quail = null; }
    s.hazards.forEach(h => moveHazard(s, h, dt));
    const pp = pos(s.player);
    for (const h of s.hazards) {
      if (h.inDen) continue;
      const hp = pos(h);
      const dx = Math.abs(hp.x - pp.x);
      if (Math.min(dx, COLS - dx) + Math.abs(hp.y - pp.y) < CFG.catchDist) {
        if (h.fright) {
          s.combo++;
          s.score += 100 * Math.pow(2, s.combo);
          h.inDen = true; h.fright = false; h.wait = 3;
          ev.push('sent-home');
        } else {
          s.lives--; s.dying = 1.3; s.cause = h.look;
          ev.push('bitten');
          return ev;
        }
      }
    }
    return ev;
  }

  // Every open tile reachable from the start (for the tests: no manna is ever out of reach).
  function reachable() {
    const seen = new Set([START.x + ',' + START.y]), q = [START];
    while (q.length) {
      const c = q.shift();
      Object.keys(DIRS).forEach(d => {
        const nx = wrapX(c.x + DIRS[d][0]), ny = c.y + DIRS[d][1];
        if (!wall(nx, ny) && !seen.has(nx + ',' + ny)) { seen.add(nx + ',' + ny); q.push({ x: nx, y: ny }); }
      });
    }
    return seen;
  }

  return { CFG, MAP, DIRS, START, TUNNEL, newState, steer, step, pos, wall, reachable };
})();

GameRegistry.register({
  id: 'pacman',
  arcade: true,
  title: 'Manna Maze',
  sub: 'Gather manna in the wilderness',
  mount(container, opts) {
    const L = MannaMazeLogic, C = L.CFG;
    const CELL = 24, W = C.COLS * CELL, H = C.ROWS * CELL;

    const hint = document.createElement('p');
    hint.className = 'hint';
    hint.style.margin = '0 0 10px';
    hint.textContent = 'Swipe or use the arrows to gather every flake of manna. Avoid the serpents and scorpions — reach a bronze serpent and they flee from you (Numbers 21:8-9).';

    const hud = ArcadeUtil.makeHud();
    const canvas = ArcadeUtil.makeCanvas(W, H, { hidpi: true });
    const ctx = ArcadeUtil.context(canvas);
    const stage = ArcadeUtil.makeStage(canvas);
    const dpad = ArcadeUtil.makeDpad(d => steer(d));
    dpad.classList.add('compact');
    container.appendChild(hint);
    container.appendChild(hud.el);
    container.appendChild(stage);
    container.appendChild(dpad);

    let state, overlay, overShown, shown = '', pops = [], colors = null, colorAge = 0;
    let best = ArcadeUtil.bestScore('pacman');

    // A calm palette for each theme: one floor, one wall colour with a slightly darker edge, soft
    // manna, and the player and the creatures in stronger colours so they stand out.
    const PALETTES = {
      light: { floor: '#f4ecdb', wall: '#ddcba6', edge: '#c4ad80', manna: '#ffffff', mannaShade: 'rgba(120,90,40,0.35)', den: 'rgba(120,90,40,0.07)', gate: '#c4ad80', halo: 'rgba(63,106,143,0.22)', ink: '#22303f', arrow: '140,100,35' },
      dark: { floor: '#1b2130', wall: '#2e3648', edge: '#3d475c', manna: '#f2eee2', mannaShade: 'rgba(0,0,0,0.5)', den: 'rgba(255,255,255,0.04)', gate: '#56617a', halo: 'rgba(160,200,240,0.25)', ink: '#f1f4f7', arrow: '255,255,255' }
    };
    function readColors() {
      const dark = document.body.classList.contains('theme-dark');
      colors = Object.assign({ dark }, PALETTES[dark ? 'dark' : 'light']);
    }

    const DAYS = [
      { text: 'When the dew that lay was gone up, behold, upon the face of the wilderness there lay a small round thing, as small as the hoar frost on the ground', ref: 'Exodus 16:14' },
      { text: 'This is the bread which the LORD hath given you to eat', ref: 'Exodus 16:15' },
      { text: 'He that gathered much had nothing over, and he that gathered little had no lack', ref: 'Exodus 16:18' },
      { text: 'They gathered it every morning, every man according to his eating: and when the sun waxed hot, it melted', ref: 'Exodus 16:21' },
      { text: 'On the sixth day they gathered twice as much bread', ref: 'Exodus 16:22' },
      { text: 'Six days ye shall gather it; but on the seventh day, which is the sabbath, in it there shall be none', ref: 'Exodus 16:26' },
      { text: 'It was like coriander seed, white; and the taste of it was like wafers made with honey', ref: 'Exodus 16:31' },
      { text: 'And the children of Israel did eat manna forty years, until they came to a land inhabited', ref: 'Exodus 16:35' }
    ];
    // Losing starts the same day again, not the whole wilderness.
    function reset(day) {
      state = L.newState(undefined, { day: day || 1, ease: ArcadeUtil.ease('pacman', day || 1) });
      if (overlay) { overlay.remove(); overlay = null; }
      overShown = false; shown = ''; pops = [];
      updateHud();
    }

    function updateHud() {
      const key = [state.score, state.lives, state.day, state.over].join('|');
      if (key === shown) return;
      shown = key;
      hud.setScore('Score: ' + state.score + '   ⭐ Best: ' + Math.max(best, state.score));
      hud.setStatus(state.over ? 'Game over' : 'Day ' + state.day + '   ' + '♥'.repeat(Math.max(0, state.lives)));
    }

    function steer(dir) { L.steer(state, dir); }

    function showEnd() {
      const isNewBest = ArcadeUtil.saveScore('pacman', state.score);
      ArcadeUtil.report('pacman', 'lost');
      if (isNewBest) best = state.score;
      ArcadeUtil.lostLevel('pacman', state.day);
      const days = state.day - 1;
      overlay = ArcadeUtil.showResult(stage, {
        game: 'Manna Maze', score: state.score, isNewBest, best,
        title: days > 0 ? `You gathered manna for ${days} day${days === 1 ? '' : 's'}.` : 'The wilderness was hard today.',
        text: state.cause === 'scorpion' ? 'A scorpion caught you.' : 'A fiery serpent caught you.',
        verse: '“He that gathered much had nothing over, and he that gathered little had no lack; they gathered every man according to his eating.” (Exodus 16:18)',
        lost: true, onRestart: () => reset(state.day)
      });
    }

    // ---- drawing ----
    // Walls are drawn as solid joined blocks, with a thin edge only where they meet the path,
    // so the maze reads as a few calm shapes instead of a grid of boxes.
    const isWall = (x, y) => y >= 0 && y < C.ROWS && x >= 0 && x < C.COLS && L.MAP[y][x] === '#';
    function drawMaze() {
      ctx.fillStyle = colors.floor; ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = colors.wall;
      for (let y = 0; y < C.ROWS; y++) for (let x = 0; x < C.COLS; x++) if (isWall(x, y)) ctx.fillRect(x * CELL, y * CELL, CELL, CELL);
      ctx.strokeStyle = colors.edge; ctx.lineWidth = 2; ctx.lineCap = 'round';
      ctx.beginPath();
      for (let y = 0; y < C.ROWS; y++) for (let x = 0; x < C.COLS; x++) {
        if (!isWall(x, y)) continue;
        const x0 = x * CELL, y0 = y * CELL, x1 = x0 + CELL, y1 = y0 + CELL;
        if (y > 0 && !isWall(x, y - 1)) { ctx.moveTo(x0, y0 + 1); ctx.lineTo(x1, y0 + 1); }
        if (y < C.ROWS - 1 && !isWall(x, y + 1)) { ctx.moveTo(x0, y1 - 1); ctx.lineTo(x1, y1 - 1); }
        if (x > 0 && !isWall(x - 1, y)) { ctx.moveTo(x0 + 1, y0); ctx.lineTo(x0 + 1, y1); }
        if (x < C.COLS - 1 && !isWall(x + 1, y)) { ctx.moveTo(x1 - 1, y0); ctx.lineTo(x1 - 1, y1); }
      }
      ctx.stroke();
      for (let y = 0; y < C.ROWS; y++) for (let x = 0; x < C.COLS; x++) {
        const ch = L.MAP[y][x];
        if (ch === 'S' || ch === '-') {
          ctx.fillStyle = colors.den; ctx.fillRect(x * CELL, y * CELL, CELL, CELL);
          if (ch === '-') { ctx.fillStyle = colors.gate; ctx.fillRect(x * CELL + 3, y * CELL + CELL / 2 - 1.5, CELL - 6, 3); }
        }
      }
    }

    function drawTunnel(now) {                                   // soft arrows at the two tunnel mouths
      const y = L.TUNNEL * CELL + CELL / 2, a = 0.35 + Math.sin(now / 400) * 0.15;
      ctx.fillStyle = `rgba(${colors.arrow},${a})`;
      [[5, -1], [W - 5, 1]].forEach(([x, d]) => { ctx.beginPath(); ctx.moveTo(x, y - 6); ctx.lineTo(x + d * 5, y); ctx.lineTo(x, y + 6); ctx.closePath(); ctx.fill(); });
    }

    function drawItems(now) {
      for (let y = 0; y < C.ROWS; y++) {
        for (let x = 0; x < C.COLS; x++) {
          const v = state.grid[y][x], cx = x * CELL + CELL / 2, cy = y * CELL + CELL / 2;
          if (v === 1) {                                   // a flake of manna, white like coriander seed
            ctx.fillStyle = colors.mannaShade; ctx.beginPath(); ctx.arc(cx + 0.8, cy + 1.2, 3.4, 0, Math.PI * 2); ctx.fill();
            ctx.fillStyle = colors.manna; ctx.beginPath(); ctx.arc(cx, cy, 3.4, 0, Math.PI * 2); ctx.fill();
          } else if (v === 2) {                            // the bronze serpent on a pole
            const glow = 0.6 + Math.sin(now / 220) * 0.3;
            ctx.save(); ctx.shadowColor = '#e0a948'; ctx.shadowBlur = 10 * glow;
            ctx.strokeStyle = '#8a5a1c'; ctx.lineWidth = 2.5;
            ctx.beginPath(); ctx.moveTo(cx, cy - 9); ctx.lineTo(cx, cy + 9); ctx.stroke();
            ctx.strokeStyle = '#d39a3a'; ctx.lineWidth = 2.5;
            ctx.beginPath(); ctx.moveTo(cx - 5, cy + 6);
            ctx.bezierCurveTo(cx + 7, cy + 3, cx - 7, cy - 1, cx + 5, cy - 4);
            ctx.quadraticCurveTo(cx + 7, cy - 8, cx + 2, cy - 8); ctx.stroke();
            ctx.restore();
          }
        }
      }
      if (state.quail) {                                    // a quail, for the evening
        const q = state.quail, cx = q.x * CELL + CELL / 2, cy = q.y * CELL + CELL / 2 + Math.sin(now / 150) * 1.5;
        ctx.fillStyle = '#9a7a52'; ctx.beginPath(); ctx.ellipse(cx, cy + 1, 8, 6, 0, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(cx + 6, cy - 4, 4, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#e9d8b8'; ctx.beginPath(); ctx.ellipse(cx - 1, cy + 2, 4, 3, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#222'; ctx.fillRect(cx + 7, cy - 5, 1.5, 1.5);
        ctx.fillStyle = '#e0a020'; ctx.beginPath(); ctx.moveTo(cx + 10, cy - 4); ctx.lineTo(cx + 13, cy - 3); ctx.lineTo(cx + 10, cy - 2); ctx.fill();
      }
    }

    function drawPlayer(now) {
      const s = state, p = L.pos(s.player);
      const cx = p.x * CELL + CELL / 2, cy = p.y * CELL + CELL / 2;
      if (s.dying > 0) {                                     // a fading ring when bitten
        const k = s.dying / 1.3;
        ctx.strokeStyle = `rgba(200,60,40,${k})`; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.arc(cx, cy, 10 + (1 - k) * 14, 0, Math.PI * 2); ctx.stroke();
      }
      const step = s.player.moving ? Math.sin(now / 70) * 1.5 : 0;
      ctx.fillStyle = colors.halo; ctx.beginPath(); ctx.arc(cx, cy, 13, 0, Math.PI * 2); ctx.fill();   // "this is you"
      ctx.fillStyle = 'rgba(0,0,0,0.15)'; ctx.beginPath(); ctx.ellipse(cx, cy + 9, 8, 3, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#3f6a8f'; ArcadeUtil.roundRect(ctx, cx - 7, cy - 3 + step * 0.3, 14, 12, 5); ctx.fill();   // robe
      ctx.fillStyle = '#c99a6b'; ctx.beginPath(); ctx.arc(cx, cy - 6, 5, 0, Math.PI * 2); ctx.fill();            // head
      ctx.fillStyle = '#efe6d2'; ctx.beginPath(); ctx.arc(cx, cy - 7.5, 5.4, Math.PI, 0); ctx.fill();
      const side = s.player.dir === 'left' ? -1 : 1;                                                           // the gathering basket
      ctx.fillStyle = '#b8894f'; ArcadeUtil.roundRect(ctx, cx + side * 6 - 4, cy + step, 8, 6, 2); ctx.fill();
      ctx.fillStyle = '#fffdf2'; ctx.beginPath(); ctx.arc(cx + side * 6, cy + step, 2.5, Math.PI, 0); ctx.fill();
    }

    function drawHazard(h, now) {
      if (h.inDen) {
        const cx = (C.den.x - 1 + h.id * 0.66) * CELL + CELL / 2 + 4, cy = C.den.y * CELL + CELL / 2 + Math.sin(now / 300 + h.id) * 2;
        ctx.globalAlpha = 0.6; drawBody(h, cx, cy, now, 0.7); ctx.globalAlpha = 1;
        return;
      }
      const p = L.pos(h);
      const cx = p.x * CELL + CELL / 2, cy = p.y * CELL + CELL / 2;
      drawBody(h, cx, cy, now, 1.15);
      if (cx < CELL) drawBody(h, cx + W, cy, now, 1.15);           // half-way through the tunnel: show both ends
      if (cx > W - CELL) drawBody(h, cx - W, cy, now, 1.15);
    }

    function drawBody(h, cx, cy, now, scale) {
      const fleeing = h.fright && state.power > 0;
      const ending = fleeing && state.power < 2 && Math.floor(now / 160) % 2 === 0;
      const main = fleeing ? (ending ? '#e8e0cf' : '#8aa0b8') : h.look === 'serpent' ? '#d2452b' : colors.dark ? '#c4834a' : '#7a4a2a';
      ctx.save(); ctx.translate(cx, cy); ctx.scale(scale, scale);
      if (h.look === 'serpent') {
        ctx.strokeStyle = main; ctx.lineWidth = 6; ctx.lineCap = 'round';
        ctx.beginPath();
        for (let i = 0; i <= 8; i++) {
          const x = -10 + i * 2.4, y = Math.sin(now / 120 + i * 0.9) * 3 + 3;
          i ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
        }
        ctx.stroke();
        ctx.fillStyle = main; ctx.beginPath(); ctx.ellipse(8, -3, 6, 5, 0, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = 'rgba(30,20,15,0.45)'; ctx.lineWidth = 1; ctx.stroke();
        if (!fleeing) { ctx.fillStyle = '#f2b134'; ctx.beginPath(); ctx.arc(-4, 2, 1.6, 0, Math.PI * 2); ctx.arc(2, 4, 1.6, 0, Math.PI * 2); ctx.fill(); }
        ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(10, -5, 2, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#111'; ctx.beginPath(); ctx.arc(10.5, -5, 1, 0, Math.PI * 2); ctx.fill();
      } else {
        ctx.strokeStyle = main; ctx.lineWidth = 1.6;
        for (let i = -1; i <= 1; i++) {                       // legs
          const k = Math.sin(now / 90 + i) * 1.5;
          ctx.beginPath(); ctx.moveTo(-2, i * 3); ctx.lineTo(-9, i * 4 + k); ctx.moveTo(2, i * 3); ctx.lineTo(9, i * 4 - k); ctx.stroke();
        }
        ctx.fillStyle = main; ctx.beginPath(); ctx.ellipse(0, 1, 5, 7, 0, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = 'rgba(30,20,15,0.45)'; ctx.lineWidth = 1; ctx.stroke();
        ctx.strokeStyle = main; ctx.lineWidth = 3; ctx.lineCap = 'round';             // the curled tail
        ctx.beginPath(); ctx.moveTo(0, 7); ctx.quadraticCurveTo(0, 14, 6, 11); ctx.quadraticCurveTo(9, 6, 5, 4); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(-3, -6); ctx.lineTo(-7, -10); ctx.moveTo(3, -6); ctx.lineTo(7, -10); ctx.stroke();
        ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(-2, -3, 1.6, 0, Math.PI * 2); ctx.arc(2, -3, 1.6, 0, Math.PI * 2); ctx.fill();
      }
      ctx.restore();
    }

    function draw(now, dt) {
      if (!colors || (colorAge += dt) > 1) { readColors(); colorAge = 0; }
      drawMaze();
      drawTunnel(now);
      drawItems(now);
      state.hazards.forEach(h => drawHazard(h, now));
      drawPlayer(now);
      const px = L.pos(state.player).x;                       // half-way through the tunnel: show him at both ends
      if (px < 0.5 || px > C.COLS - 1.5) { ctx.save(); ctx.translate(px < 0.5 ? W : -W, 0); drawPlayer(now); ctx.restore(); }
      for (let i = pops.length - 1; i >= 0; i--) {
        const p = pops[i]; p.life -= dt; p.y -= 24 * dt;
        if (p.life <= 0) { pops.splice(i, 1); continue; }
        ctx.globalAlpha = Math.min(1, p.life * 2); ctx.fillStyle = colors.ink; ctx.font = 'bold 12px sans-serif'; ctx.textAlign = 'center';
        ctx.fillText(p.text, p.x, p.y); ctx.globalAlpha = 1; ctx.textAlign = 'start';
      }
      if (state.power > 0) {
        ctx.fillStyle = '#d39a3a'; ctx.fillRect(0, 0, W * Math.min(1, state.power / C.power), 3);
      }
      if (!state.started) {
        ctx.fillStyle = 'rgba(20,30,45,0.75)'; ArcadeUtil.roundRect(ctx, W / 2 - 130, H / 2 - 92, 260, 54, 12); ctx.fill();
        ctx.fillStyle = '#fff'; ctx.font = 'bold 15px sans-serif'; ctx.textAlign = 'center';
        ctx.fillText('Swipe or press an arrow to begin', W / 2, H / 2 - 68);
        ctx.font = '12px sans-serif'; ctx.fillText('Gather every flake of manna', W / 2, H / 2 - 50);
        ctx.textAlign = 'start';
      }
    }

    // ---- input and loop ----
    const unbindSwipe = ArcadeUtil.bindSwipe(canvas, {
      onSwipe: steer,
      onTap: p => {                                             // tap toward where you want to go
        const pp = L.pos(state.player);
        const dx = p.x - (pp.x + 0.5) * CELL, dy = p.y - (pp.y + 0.5) * CELL;
        if (Math.abs(dx) < 6 && Math.abs(dy) < 6) return;
        steer(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up'));
      }
    });
    function onKey(e) {
      if (ArcadeUtil.typingInField(e)) return;
      const map = { ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right', w: 'up', s: 'down', a: 'left', d: 'right', W: 'up', S: 'down', A: 'left', D: 'right' };
      if (map[e.key]) { e.preventDefault(); steer(map[e.key]); }
      else if (ArcadeUtil.isGameKey(e)) e.preventDefault();
    }
    window.addEventListener('keydown', onKey);

    reset();
    const unfit = ArcadeUtil.autoFit(canvas, container);
    const stopLoop = ArcadeUtil.loop((dt, now) => {
      const ev = L.step(state, dt);
      const pp = L.pos(state.player), px = (pp.x + 0.5) * CELL, py = pp.y * CELL;
      if (ev.includes('quail')) pops.push({ text: '+500 quail', x: px, y: py, life: 1.2 });
      if (ev.includes('sent-home')) pops.push({ text: '+' + 100 * Math.pow(2, state.combo), x: px, y: py, life: 1 });
      if (ev.includes('quail-appears')) ArcadeUtil.toast(stage, 'Quail in the evening! (Exodus 16:13)');
      if (ev.includes('day-done')) ArcadeUtil.toast(stage, 'Day ' + state.day + ' gathered!');
      if (ev.includes('day')) {
        const rested = ev.includes('sabbath'), gathered = rested ? state.day - 2 : state.day - 1;
        ArcadeUtil.wonLevel('pacman', gathered);
        if (!(opts && opts.journey)) ArcadeUtil.verseCard(stage, {
          kicker: rested ? 'The Sabbath: rest' : `Day ${gathered} gathered`, title: `Day ${state.day}`, verse: DAYS[Math.min(gathered, DAYS.length) - 1],
          note: rested ? 'Rested on the seventh day: +250' : state.day % 7 === 6 ? 'The sixth day: every flake counts double.' : ''
        });
        ArcadeUtil.report('pacman', 'won');             // a whole day's manna gathered (a Journey moves on)
      }
      if (ev.includes('bitten') && navigator.vibrate) { try { navigator.vibrate(80); } catch (e) { /* not supported */ } }
      updateHud();
      if (state.over && !overShown) { overShown = true; setTimeout(() => { if (state.over && !overlay) showEnd(); }, 300); }
      draw(now, dt);
    });

    return {
      unmount() { stopLoop(); unbindSwipe(); unfit(); window.removeEventListener('keydown', onKey); },
      _state: () => state
    };
  }
});
