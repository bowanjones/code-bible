// noah.js
// "Noah's Ark": the story of the flood in five chapters (Genesis 6-9).
//   1. Build the ark (6:14-15): “Make thee an ark of gopher wood ... The length of the ark shall be
//      three hundred cubits, the breadth of it fifty cubits, and the height of it thirty cubits.”
//      Stop each measuring line at the right length, then pitch the hull “within and without with
//      pitch” by drawing across it.
//   2. Two by two (7:9): animals wander the meadow. Tap one, then its partner, and the pair walks up
//      the ramp. The rain clouds are gathering: the quicker, the more points.
//   3. The flood (7:17-18): “the ark went upon the face of the waters.” Steer up and down round
//      the floating debris, and lean against the waves to keep her level, for forty days.
//   4. The raven and the dove (8:6-12): send out the raven, which goes “to and fro”; then the dove,
//      who finds no rest and comes back; then, seven days later, fly her to the olive tree on the
//      first hilltop and bring a leaf home to Noah's window.
//   5. The rainbow (9:13): the ark rests, and God sets His bow in the cloud.
//
// NoahLogic (no DOM) is tested in Node (tests/unit/noah.test.js).

const NoahLogic = (() => {
  const CFG = Object.freeze({
    W: 360, H: 480,
    // 1. building
    rulers: [
      { name: 'length', target: 300, max: 400, speed: 1.5 },
      { name: 'breadth', target: 50, max: 100, speed: 2.0 },
      { name: 'height', target: 30, max: 60, speed: 2.6 }
    ],
    tolerance: 0.045,                     // stop within this share of the ruler to count
    hull: { x: 40, y: 250, w: 280, h: 110, cols: 14, rows: 5 }, pitchR: 24, pitchNeed: 0.9, pitchTime: 25,
    // 2. two by two
    meadow: { x0: 18, y0: 170, x1: 250, y1: 455 },
    door: { x: 296, y: 300 },             // the foot of the ramp
    pairs: 8, rainTime: 70, tapR: 24,
    // 3. the flood
    floodTime: 40, arkX: 96, arkTop: 170, arkBottom: 410, arkSpeed: 190, tipAt: 1,
    // 4. the birds
    doveSpeed: 150, firstFlight: 18, doveTime: 45, leafR: 22, windowR: 26,
    ark2: { x: 70, y: 300 },              // where the ark floats in chapter 4
    tree: { x: 285, y: 250 }
  });
  const CHAPTERS = ['build', 'pairs', 'flood', 'birds', 'rainbow'];
  const KINDS = ['\u{1F981}', '\u{1F418}', '\u{1F992}', '\u{1F411}', '\u{1F42A}', '\u{1F407}', '\u{1F404}', '\u{1F40E}', '\u{1F98A}', '\u{1F43B}', '\u{1F422}', '\u{1F98C}'];
  const NAMES = ['lions', 'elephants', 'giraffes', 'sheep', 'camels', 'rabbits', 'cattle', 'horses', 'foxes', 'bears', 'tortoises', 'deer'];

  function newState(rng) {
    rng = rng || Math.random;
    return {
      cfg: CFG, rng, chapter: 'build', phase: 'measure', t: 0, chT: 0, score: 0, over: false, started: false,
      // build
      ruler: 0, rulerT: 0, measured: [], measureMisses: 0, pitched: [], pitchT: 0,
      // pairs
      animals: [], selected: null, aboard: 0, mistakes: 0, rain: 0,
      // flood
      ark: null, debris: [], nextDebris: 1, tilt: 0, lean: 0, knocks: 0, tips: 0, level: 0,
      // birds
      dove: null, raven: null, water: 1, leaf: false, doveT: 0, steer: null
    };
  }

  // ---------------------------------------------------------------- 1. build the ark
  // Where the moving mark on the current ruler is, in cubits (it sweeps back and forth).
  function rulerValue(s) {
    const r = CFG.rulers[s.ruler];
    return r.max * (0.5 - 0.5 * Math.cos(s.rulerT * r.speed));
  }
  // Stop the mark. Returns 'good' (within tolerance), 'miss', or null if not measuring.
  function measure(s) {
    if (s.chapter !== 'build' || s.phase !== 'measure') return null;
    s.started = true;
    const r = CFG.rulers[s.ruler], v = rulerValue(s), off = Math.abs(v - r.target) / r.max;
    if (off > CFG.tolerance) { s.measureMisses++; return 'miss'; }
    s.measured.push(Math.round(v));
    s.score += Math.round(150 * (1 - off / CFG.tolerance)) + 50;
    s.ruler++; s.rulerT = 0;
    if (s.ruler >= CFG.rulers.length) { s.phase = 'pitch'; s.pitched = new Array(CFG.hull.cols * CFG.hull.rows).fill(false); s.pitchT = 0; }
    return 'good';
  }
  // Brush pitch at (x, y): marks the hull squares under the brush. Returns how many were new.
  function pitch(s, x, y) {
    if (s.chapter !== 'build' || s.phase !== 'pitch') return 0;
    const Hh = CFG.hull, cw = Hh.w / Hh.cols, ch = Hh.h / Hh.rows;
    let n = 0;
    for (let r = 0; r < Hh.rows; r++) for (let c = 0; c < Hh.cols; c++) {
      const cx = Hh.x + (c + 0.5) * cw, cy = Hh.y + (r + 0.5) * ch, i = r * Hh.cols + c;
      if (!s.pitched[i] && Math.hypot(cx - x, cy - y) < CFG.pitchR) { s.pitched[i] = true; n++; }
    }
    return n;
  }
  const pitchCover = s => s.pitched.length ? s.pitched.filter(Boolean).length / s.pitched.length : 0;

  // ---------------------------------------------------------------- 2. two by two
  function startPairs(s) {
    s.chapter = 'pairs'; s.phase = 'pairs'; s.chT = 0; s.started = false;
    const rng = s.rng, order = KINDS.map((k, i) => i).sort(() => rng() - 0.5).slice(0, CFG.pairs);
    const M = CFG.meadow;
    s.animals = [];
    let id = 1;
    order.forEach(k => {
      for (let j = 0; j < 2; j++) {
        let x, y, tries = 0;
        do { x = M.x0 + 14 + rng() * (M.x1 - M.x0 - 28); y = M.y0 + 14 + rng() * (M.y1 - M.y0 - 28); tries++; }
        while (tries < 40 && s.animals.some(a => Math.hypot(a.x - x, a.y - y) < 40));
        const ang = rng() * Math.PI * 2;
        s.animals.push({ id: id++, k, x, y, vx: Math.cos(ang) * 12, vy: Math.sin(ang) * 12, state: 'roam', turn: rng() * 3 });
      }
    });
    s.selected = null; s.aboard = 0; s.rain = 0;
  }
  const animalAt = (s, x, y) => {
    let best = null, bd = CFG.tapR;
    s.animals.forEach(a => { if (a.state !== 'roam') return; const d = Math.hypot(a.x - x, a.y - y); if (d < bd) { bd = d; best = a; } });
    return best;
  };
  // Tap an animal. Returns 'select', 'deselect', 'pair' or 'wrong' (or null for empty grass).
  function tap(s, x, y) {
    if (s.chapter !== 'pairs') return null;
    s.started = true;
    const a = animalAt(s, x, y);
    return a ? pick(s, a.id) : null;
  }
  function pick(s, id) {
    if (s.chapter !== 'pairs') return null;
    s.started = true;
    const a = s.animals.find(x => x.id === id && x.state === 'roam');
    if (!a) return null;
    if (s.selected == null) { s.selected = a.id; return 'select'; }
    if (s.selected === a.id) { s.selected = null; return 'deselect'; }
    const b = s.animals.find(x => x.id === s.selected);
    s.selected = null;
    if (b.k !== a.k) { s.mistakes++; return 'wrong'; }
    [a, b].forEach((x, i) => { x.state = 'boarding'; x.delay = i * 0.25; });
    s.score += 100 + Math.max(0, Math.round((CFG.rainTime - s.rain) * 2));
    return 'pair';
  }

  // ---------------------------------------------------------------- 3. the flood
  // What can touch, as drawn, with a few pixels forgiven: the ark's hull (not her house), and each
  // kind of debris (a log, an uprooted tree, a broken plank).
  const HULL = { l: -70, r: 64, t: -36, b: 16 };
  const debrisBox = d => (d.kind === 0 ? { l: -d.r * 1.6 + 3, r: d.r * 1.6, t: -6, b: 6 }
    : d.kind === 1 ? { l: -d.r + 2, r: d.r * 1.7 - 3, t: -d.r * 0.6 - 3, b: 5 } : { l: -d.r + 2, r: d.r - 2, t: -7, b: 7 });
  function touches(a, d) {
    const b = debrisBox(d);
    return d.x + b.r > CFG.arkX + HULL.l && d.x + b.l < CFG.arkX + HULL.r && d.y + b.b > a.y + HULL.t && d.y + b.t < a.y + HULL.b;
  }
  function startFlood(s) {
    s.chapter = 'flood'; s.phase = 'flood'; s.chT = 0; s.started = false;
    s.ark = { y: (CFG.arkTop + CFG.arkBottom) / 2, target: null, hurt: 0 };
    s.debris = []; s.nextDebris = 1.2; s.tilt = 0; s.lean = 0; s.knocks = 0; s.tips = 0; s.level = 0;
  }
  function steerArk(s, y) { if (s.ark) { s.ark.target = y == null ? null : Math.max(CFG.arkTop, Math.min(CFG.arkBottom, y)); s.started = true; } }
  function lean(s, dir) { s.lean = dir; if (dir) s.started = true; }
  const day = s => Math.min(40, Math.floor(s.chT / CFG.floodTime * 40) + 1);

  // ---------------------------------------------------------------- 4. the raven and the dove
  function startBirds(s) {
    s.chapter = 'birds'; s.phase = 'raven'; s.chT = 0; s.started = false;
    s.raven = null; s.dove = null; s.water = 1; s.leaf = false; s.doveT = 0; s.steer = null;
  }
  function sendRaven(s) {
    if (s.chapter !== 'birds' || s.phase !== 'raven' || s.raven) return false;
    s.raven = { t: 0, x: CFG.ark2.x + 10, y: CFG.ark2.y - 50 };
    s.started = true;
    return true;
  }
  function launchDove(s, phase) {
    s.phase = phase;
    s.dove = { x: CFG.ark2.x + 20, y: CFG.ark2.y - 50, vx: 0, vy: 0, flap: 0, out: false };
    s.doveT = 0; s.steer = null;
  }
  // Steer the dove toward (x, y) (null to stop).
  function steer(s, x, y) { s.steer = x == null ? null : { x, y }; }
  // How high the hilltop with the olive tree stands above the water, 0..1 (it needs ~0.35 to show).
  const treeUp = s => Math.max(0, Math.min(1, (1 - s.water) * 1.6));
  const windowPos = () => ({ x: CFG.ark2.x + 6, y: CFG.ark2.y - 44 });

  function moveDove(s, dt) {
    const d = s.dove;
    if (s.steer) {
      const dx = s.steer.x - d.x, dy = s.steer.y - d.y, dist = Math.hypot(dx, dy);
      if (dist > 2) { const v = Math.min(dist / dt, CFG.doveSpeed); d.vx = dx / dist * v; d.vy = dy / dist * v; } else { d.vx = d.vy = 0; }
    } else { d.vx *= 0.9; d.vy *= 0.9; }
    d.x = Math.max(10, Math.min(CFG.W - 10, d.x + d.vx * dt));
    d.y = Math.max(20, Math.min(CFG.H - 120, d.y + d.vy * dt));
    d.flap += dt * (Math.hypot(d.vx, d.vy) > 10 ? 14 : 6);
    const w = windowPos();
    if (Math.hypot(d.x - w.x, d.y - w.y) > CFG.windowR * 2.5) d.out = true;     // she has really gone out
  }

  // ---------------------------------------------------------------- the clock
  // Advance by dt seconds. Events: 'pitched', 'aboard', 'all-aboard', 'rain', 'knock', 'tip',
  // 'flood-done', 'raven-gone', 'dove-back', 'week', 'leaf', 'home', 'late', 'rest', 'over'.
  function step(s, dt) {
    const ev = [];
    if (s.over) return ev;
    s.t += dt; s.chT += dt;
    if (s.chapter === 'build') {
      if (s.phase === 'measure') s.rulerT += dt;
      else if (s.phase === 'pitch') {
        s.pitchT += dt;
        if (pitchCover(s) >= CFG.pitchNeed) {
          s.score += 200 + Math.max(0, Math.round((CFG.pitchTime - s.pitchT) * 10));
          s.phase = 'built'; ev.push('pitched');
        }
      }
    } else if (s.chapter === 'pairs') {
      const M = CFG.meadow;
      if (s.started) {
        const before = s.rain;
        s.rain = Math.min(CFG.rainTime, s.rain + dt);
        if (before < CFG.rainTime && s.rain >= CFG.rainTime) {        // the rain begins: Noah's family hurries the rest in
          ev.push('rain');
          s.animals.forEach((a, i) => { if (a.state === 'roam') { a.state = 'boarding'; a.delay = i * 0.05; a.late = true; } });
          s.selected = null;
        }
      }
      s.animals.forEach(a => {
        if (a.state === 'roam') {
          a.turn -= dt;
          if (a.turn <= 0) { const ang = s.rng() * Math.PI * 2, sp = 8 + s.rng() * 10; a.vx = Math.cos(ang) * sp; a.vy = Math.sin(ang) * sp; a.turn = 1.5 + s.rng() * 2.5; }
          if (s.selected === a.id) return;                            // the chosen one waits for its partner
          a.x += a.vx * dt; a.y += a.vy * dt;
          if (a.x < M.x0 + 12 || a.x > M.x1 - 12) { a.vx *= -1; a.x = Math.max(M.x0 + 12, Math.min(M.x1 - 12, a.x)); }
          if (a.y < M.y0 + 12 || a.y > M.y1 - 12) { a.vy *= -1; a.y = Math.max(M.y0 + 12, Math.min(M.y1 - 12, a.y)); }
        } else if (a.state === 'boarding') {
          if (a.delay > 0) { a.delay -= dt; return; }
          const tx = CFG.door.x, ty = CFG.door.y, d = Math.hypot(tx - a.x, ty - a.y), v = (a.late ? 160 : 110) * dt;
          if (d <= v) { a.state = 'aboard'; s.aboard++; ev.push('aboard'); }
          else { a.x += (tx - a.x) / d * v; a.y += (ty - a.y) / d * v; }
        }
      });
      if (s.phase === 'pairs' && s.animals.length && s.aboard === s.animals.length) {
        if (s.rain < CFG.rainTime) s.score += Math.round((CFG.rainTime - s.rain) * 10) + Math.max(0, 200 - s.mistakes * 25);
        s.phase = 'shut'; ev.push('all-aboard');
      }
    } else if (s.chapter === 'flood') {
      if (!s.started) return ev;
      const a = s.ark;
      if (a.target != null) { const dy = a.target - a.y; a.y += Math.sign(dy) * Math.min(Math.abs(dy), CFG.arkSpeed * dt); }
      a.hurt = Math.max(0, a.hurt - dt);
      // the waves rock her; leaning pushes back
      const wave = Math.sin(s.chT * 1.25) * 0.55 + Math.sin(s.chT * 0.53 + 1) * 0.35;
      s.tilt += (wave - s.lean * 1.15 - s.tilt * 0.15) * dt;
      if (Math.abs(s.tilt) < 0.35) s.score += Math.round(dt * 12);       // points for a level deck
      if (Math.abs(s.tilt) >= CFG.tipAt) { s.tips++; s.tilt = Math.sign(s.tilt) * 0.45; s.score = Math.max(0, s.score - 60); ev.push('tip'); }
      // debris floating toward her
      s.nextDebris -= dt;
      if (s.nextDebris <= 0 && s.chT < CFG.floodTime - 2) {
        const y = CFG.arkTop + s.rng() * (CFG.arkBottom - CFG.arkTop);
        s.debris.push({ x: CFG.W + 40, y, r: 16 + s.rng() * 10, kind: Math.floor(s.rng() * 3), hit: false, spin: s.rng() * 6 });
        s.nextDebris = Math.max(0.55, 1.5 - s.chT / 40) * (0.7 + s.rng() * 0.6);
      }
      const v = (95 + s.chT * 1.6) * dt;
      s.debris.forEach(d => { d.x -= v; d.spin += dt; });
      s.debris.forEach(d => {
        if (!d.hit && a.hurt <= 0 && touches(a, d)) {
          d.hit = true; a.hurt = 1; s.knocks++; s.tilt += (d.y < a.y ? 0.35 : -0.35); s.score = Math.max(0, s.score - 40); ev.push('knock');
        }
      });
      s.debris = s.debris.filter(d => d.x > -60);
      const nd = day(s);
      if (nd !== s.level) { s.level = nd; }
      if (s.chT >= CFG.floodTime) { s.score += Math.max(0, 300 - s.knocks * 50 - s.tips * 40); s.phase = 'calm'; ev.push('flood-done'); }
    } else if (s.chapter === 'birds') {
      if (s.phase === 'raven' && s.raven) {
        s.raven.t += dt;
        const k = s.raven.t;
        s.raven.x = CFG.ark2.x + 10 + Math.sin(k * 1.4) * 120 + k * 30;  // to and fro (8:7)
        s.raven.y = CFG.ark2.y - 80 - Math.abs(Math.sin(k * 2.1)) * 60 - k * 8;
        if (k >= 3.5) { s.raven = null; ev.push('raven-gone'); launchDove(s, 'dove1'); }
      } else if (s.phase === 'dove1') {
        s.doveT += dt;
        moveDove(s, dt);
        const w = windowPos(), d = s.dove;
        if ((d.out && Math.hypot(d.x - w.x, d.y - w.y) < CFG.windowR) || s.doveT >= CFG.firstFlight) {
          s.score += d.out ? 100 : 0;
          s.phase = 'week'; s.chT = 0; ev.push('dove-back');
        }
      } else if (s.phase === 'week') {
        if (s.chT >= 2.8) { launchDove(s, 'dove2'); s.water = 1; ev.push('week'); }
      } else if (s.phase === 'dove2') {
        s.doveT += dt;
        s.water = Math.max(0, 1 - s.doveT / 14);                       // the waters go down (Genesis 8:3)
        moveDove(s, dt);
        const T = CFG.tree, d = s.dove, w = windowPos();
        if (!s.leaf && treeUp(s) > 0.35 && Math.hypot(d.x - T.x, d.y - (T.y - 12)) < CFG.leafR) { s.leaf = true; s.score += 300; ev.push('leaf'); }
        if (s.leaf && Math.hypot(d.x - w.x, d.y - w.y) < CFG.windowR) {
          s.score += Math.max(0, Math.round((CFG.doveTime - s.doveT) * 20));
          s.phase = 'home'; ev.push('home');
        } else if (s.doveT >= CFG.doveTime) { s.phase = 'home'; ev.push('late'); }   // even a slow dove gets home in the evening (8:11)
      }
    } else if (s.chapter === 'rainbow') {
      if (s.chT >= 5) { s.over = true; s.phase = 'done'; ev.push('over'); }
    }
    return ev;
  }

  // Move on to the next chapter (the UI calls this from each chapter's card).
  function nextChapter(s) {
    const i = CHAPTERS.indexOf(s.chapter);
    const next = CHAPTERS[i + 1];
    if (next === 'pairs') startPairs(s);
    else if (next === 'flood') startFlood(s);
    else if (next === 'birds') startBirds(s);
    else if (next === 'rainbow') { s.chapter = 'rainbow'; s.phase = 'rest'; s.chT = 0; s.water = 0; }
    return s.chapter;
  }
  // Is the current chapter finished (waiting for the next one)?
  const chapterDone = s => (s.chapter === 'build' && s.phase === 'built') || (s.chapter === 'pairs' && s.phase === 'shut') ||
    (s.chapter === 'flood' && s.phase === 'calm') || (s.chapter === 'birds' && s.phase === 'home');

  return { CFG, CHAPTERS, KINDS, NAMES, newState, rulerValue, measure, pitch, pitchCover, startPairs, tap, pick, animalAt,
    HULL, debrisBox, touches, startFlood, steerArk, lean, day, startBirds, sendRaven, steer, treeUp, windowPos, step, nextChapter, chapterDone };
})();

GameRegistry.register({
  id: 'noah',
  arcade: true,
  title: "Noah's Ark",
  sub: 'Build the ark, two by two, the flood, and the dove',
  mount(container) {
    const L = NoahLogic, C = L.CFG, W = C.W, H = C.H;

    const hint = document.createElement('p');
    hint.className = 'hint';
    hint.style.margin = '0 0 8px';
    const HINTS = {
      measure: '<strong>Tap</strong> (or press Space) when the mark reaches the right measure.',
      pitch: '<strong>Draw across the hull</strong> to pitch it, until it is all covered.',
      pairs: '<strong>Tap an animal, then its partner</strong>, to send them into the ark two by two before the rain.',
      flood: '<strong>Drag up and down</strong> (or ↑ ↓) to steer round the debris. <strong>Drag left or right</strong> (or ← →) to lean against the waves and keep her level.',
      birds: '<strong>Tap to send the raven.</strong> Then <strong>drag to fly the dove</strong> (or use the arrows).',
      rainbow: 'The ark rests on the mountains of Ararat, and God sets His bow in the cloud.'
    };
    const hud = ArcadeUtil.makeHud();
    const canvas = ArcadeUtil.makeCanvas(W, H, { hidpi: true });
    let ctx = ArcadeUtil.context(canvas);
    const stage = ArcadeUtil.makeStage(canvas);
    const held = {};
    const controls = ArcadeUtil.makeControls([
      { label: '▲', aria: 'Steer up', id: 'up', onPress: () => { held.up = true; }, onRelease: () => { held.up = false; } },
      { label: '▼', aria: 'Steer down', id: 'down', onPress: () => { held.down = true; }, onRelease: () => { held.down = false; } },
      { label: '⟲', aria: 'Lean left', id: 'leanL', onPress: () => { held.left = true; }, onRelease: () => { held.left = false; } },
      { label: '⟳', aria: 'Lean right', id: 'leanR', onPress: () => { held.right = true; }, onRelease: () => { held.right = false; } }
    ]);
    controls.classList.add('noah-controls');
    container.appendChild(hint);
    container.appendChild(hud.el);
    container.appendChild(stage);
    container.appendChild(controls);

    let state, overlay, overShown, shown = '', drops = [], sparkles = [], buzz = null, keys = {}, panel = null, waiting = false, flashMiss = 0;
    let best = ArcadeUtil.bestScore('noah');

    // ---- the chapter cards ----
    const CARDS = {
      build: { n: 1, title: 'Build the ark', quote: '“Make thee an ark of gopher wood ... The length of the ark shall be three hundred cubits, the breadth of it fifty cubits, and the height of it thirty cubits.” (Genesis 6:14-15)', how: 'Tap when each measuring line reaches the right length. Then draw across the hull to pitch it “within and without”.' },
      pairs: { n: 2, title: 'Two by two', quote: '“There went in two and two unto Noah into the ark, the male and the female, as God had commanded Noah.” (Genesis 7:9)', how: 'Tap an animal, then its partner. Hurry: the rain is coming.' },
      flood: { n: 3, title: 'The flood', quote: '“And the waters prevailed, and were increased greatly upon the earth; and the ark went upon the face of the waters.” (Genesis 7:18)', how: 'For forty days: steer up and down round the floating debris, and lean against the waves to keep the deck level.' },
      birds: { n: 4, title: 'The raven and the dove', quote: '“Noah opened the window of the ark which he had made: And he sent forth a raven, which went forth to and fro” (Genesis 8:6-7)', how: 'Send the raven. Then fly the dove out: the first time she finds no rest and comes back. Seven days later, fetch a leaf from the olive tree.' }
    };
    const DONE = {
      build: '“Thus did Noah; according to all that God commanded him, so did he.” (Genesis 6:22)',
      pairs: '“And the LORD shut him in.” (Genesis 7:16)',
      flood: '“And God remembered Noah ... and God made a wind to pass over the earth, and the waters asswaged” (Genesis 8:1)',
      birds: '“And, lo, in her mouth was an olive leaf pluckt off: so Noah knew that the waters were abated from off the earth.” (Genesis 8:11)'
    };
    function clearPanel() { if (panel) { panel.remove(); panel = null; } }
    function card(chapter, done) {
      clearPanel();
      waiting = true;
      const c = CARDS[chapter];
      panel = document.createElement('div');
      panel.className = 'jm-panel noah-panel';
      panel.innerHTML = `<div class="jm-card">${done ? `<p class="noah-done">${done}</p>` : ''}<p class="jm-kicker">Chapter ${c.n} of 5</p><h3>${c.title}</h3>
        <p class="noah-quote">${c.quote}</p><p>${c.how}</p></div>`;
      const go = ArcadeUtil.makeOverlayButton(c.n === 1 ? 'Begin' : 'Next chapter', () => { clearPanel(); waiting = false; });
      go.dataset.go = '1';
      panel.firstElementChild.appendChild(go);
      stage.appendChild(panel);
      setTimeout(() => { try { go.focus({ preventScroll: true }); } catch (e) { /* fine */ } }, 50);
    }

    function setHint() { hint.innerHTML = HINTS[state.chapter === 'build' ? state.phase === 'pitch' ? 'pitch' : 'measure' : state.chapter]; }
    function reset() {
      state = L.newState();
      if (overlay) { overlay.remove(); overlay = null; }
      overShown = false; shown = ''; drops = []; sparkles = []; buzz = null;
      setHint();
      card('build');
      updateHud();
    }
    function advance() {
      const from = state.chapter;
      L.nextChapter(state);
      setHint();
      if (CARDS[state.chapter]) card(state.chapter, DONE[from]);
      else { clearPanel(); waiting = false; ArcadeUtil.toast(stage, DONE.birds, 2600); }
      updateHud();
    }

    function updateHud() {
      const s = state;
      controls.style.display = s.chapter === 'flood' ? '' : 'none';
      const key = [s.score, s.chapter, s.phase, s.ruler, s.aboard, s.leaf, Math.ceil(C.rainTime - s.rain), L.day(s), Math.round(L.pitchCover(s) * 20)].join('|');
      if (key === shown) return;
      shown = key;
      hud.setScore('Score: ' + s.score + '   ⭐ Best: ' + Math.max(best, s.score));
      const st = s.chapter === 'build' ? (s.phase === 'measure' ? `📏 ${C.rulers[s.ruler].name}: ${C.rulers[s.ruler].target} cubits` : `🪵 pitch ${Math.round(L.pitchCover(s) * 100)}%`)
        : s.chapter === 'pairs' ? `\u{1F43E} ${s.aboard / 2} of ${C.pairs} pairs · ☁️ ${Math.ceil(C.rainTime - s.rain)}s`
          : s.chapter === 'flood' ? `🌊 Day ${L.day(s)} of 40`
            : s.chapter === 'birds' ? ({ raven: 'Send the raven', dove1: 'The dove looks for rest', week: 'Seven days…', dove2: s.leaf ? 'Back to the ark!' : 'Find the olive tree', home: 'She came back!' }[s.phase])
              : 'The rainbow';
      hud.setStatus(st);
    }

    function showEnd() {
      const isNewBest = ArcadeUtil.saveScore('noah', state.score);
      if (isNewBest) best = state.score;
      overlay = ArcadeUtil.showResult(stage, {
        game: "Noah's Ark", score: state.score, isNewBest, best,
        title: 'Every living thing came safe through the flood',
        text: `${state.measureMisses ? state.measureMisses + ' re-measure' + (state.measureMisses === 1 ? '' : 's') + ', ' : ''}${state.mistakes} mix-up${state.mistakes === 1 ? '' : 's'} at the ark door, ${state.knocks} knock${state.knocks === 1 ? '' : 's'} from the debris` + (state.leaf ? ', and an olive leaf.' : '.'),
        verse: '“I do set my bow in the cloud, and it shall be for a token of a covenant between me and the earth.” (Genesis 9:13)',
        button: 'Play again', onRestart: reset,
        celebrate: 'confetti'
      });
    }

    // ---- drawing helpers ----
    function emoji(ch, x, y, size, flip) {
      ctx.save(); ctx.translate(x, y); if (flip) ctx.scale(-1, 1);
      ctx.font = `${size}px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillStyle = '#000'; ctx.globalAlpha = 1;            // emoji take the fill's opacity, so make it solid
      ctx.fillText(ch, 0, 0); ctx.restore();
    }
    function label(text, x, y, size) {
      ctx.font = `bold ${size || 12}px sans-serif`; ctx.textAlign = 'center';
      const w = ctx.measureText(text).width + 14;
      ctx.fillStyle = 'rgba(20,30,45,0.78)'; ArcadeUtil.roundRect(ctx, x - w / 2, y - 13, w, 19, 9.5); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.fillText(text, x, y + 1); ctx.textAlign = 'start';
    }
    function drawArk(x, y, k, now, floating, tilt) {
      ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
      if (floating) { ctx.translate(65, 90); ctx.rotate((tilt || 0) * 0.35 + Math.sin(now / 900) * 0.03); ctx.translate(-65, -90); }   // rock about the middle of the hull
      const hull = ctx.createLinearGradient(0, 60, 0, 120);
      hull.addColorStop(0, '#8a5a2e'); hull.addColorStop(1, '#5c3a1c');
      ctx.fillStyle = hull;
      ctx.beginPath(); ctx.moveTo(-10, 60); ctx.lineTo(140, 60); ctx.quadraticCurveTo(136, 112, 112, 120); ctx.lineTo(18, 120); ctx.quadraticCurveTo(-6, 112, -10, 60); ctx.fill();
      ctx.strokeStyle = 'rgba(30,18,8,0.35)'; ctx.lineWidth = 1.5;
      for (let yy = 72; yy < 120; yy += 10) { ctx.beginPath(); ctx.moveTo(-6, yy); ctx.lineTo(136, yy); ctx.stroke(); }     // planks of gopher wood (6:14)
      ctx.fillStyle = '#a7743e'; ctx.fillRect(20, 26, 96, 36);                                                                 // the house on deck
      ctx.fillStyle = '#7a4f26'; ctx.beginPath(); ctx.moveTo(12, 28); ctx.lineTo(68, 2); ctx.lineTo(124, 28); ctx.fill();        // its roof
      ctx.fillStyle = '#3a2614'; ctx.fillRect(36, 36, 14, 12); ctx.fillRect(86, 36, 14, 12);                                    // windows
      if (!floating) { ctx.fillStyle = '#2e1d0f'; ArcadeUtil.roundRect(ctx, 98, 76, 22, 30, 4); ctx.fill(); }                  // the open door
      ctx.restore();
    }
    function sky(top, bottom) { const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, top); g.addColorStop(1, bottom); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); }
    function sea(now, top, c1, c2) {
      const g = ctx.createLinearGradient(0, top, 0, H);
      g.addColorStop(0, c1 || '#3f7fae'); g.addColorStop(1, c2 || '#1f4f78');
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.moveTo(0, top);
      for (let x = 0; x <= W; x += 12) ctx.lineTo(x, top + Math.sin(now / 400 + x / 30) * 4);
      ctx.lineTo(W, H); ctx.lineTo(0, H); ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = 1.5;
      for (let i = 0; i < 6; i++) { const x = (i * 71 + now / 30) % (W + 40) - 20, y = top + 22 + (i % 3) * 30; ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + 8, y - 4, x + 16, y); ctx.stroke(); }
    }

    // ---- chapter 1: build ----
    function drawBuild(now) {
      const s = state;
      sky('#9cc8e6', '#efe6cf');
      ctx.fillStyle = '#a9c47a'; ctx.beginPath(); ctx.moveTo(0, 230); ctx.quadraticCurveTo(120, 200, 240, 226); ctx.quadraticCurveTo(310, 214, W, 222); ctx.lineTo(W, H); ctx.lineTo(0, H); ctx.fill();
      ctx.fillStyle = '#c9b48a'; ctx.fillRect(0, 380, W, H - 380);                                                               // the work yard
      [[30, 250], [310, 244]].forEach(([x, y]) => {                                                                             // gopher trees
        ctx.fillStyle = '#6b4a2a'; ctx.fillRect(x - 3, y - 6, 6, 30);
        ctx.fillStyle = '#4f7a3a'; ctx.beginPath(); ctx.moveTo(x, y - 46); ctx.lineTo(x - 18, y); ctx.lineTo(x + 18, y); ctx.fill();
      });
      if (s.phase === 'measure') {
        // the ark's frame of ribs, waiting for its measurements
        ctx.strokeStyle = '#8a5a2e'; ctx.lineWidth = 5;
        for (let i = 0; i < 9; i++) { const x = 60 + i * 30; ctx.beginPath(); ctx.moveTo(x, 370); ctx.quadraticCurveTo(x - 6, 320, x, 300); ctx.stroke(); }
        ctx.beginPath(); ctx.moveTo(50, 372); ctx.lineTo(310, 372); ctx.stroke();
        C.rulers.forEach((r, i) => {
          const y = 60 + i * 66, x0 = 30, x1 = W - 30, active = i === s.ruler, done = i < s.ruler;
          ctx.fillStyle = 'rgba(255,255,255,0.85)'; ArcadeUtil.roundRect(ctx, x0 - 10, y - 26, x1 - x0 + 20, 56, 10); ctx.fill();
          ctx.fillStyle = '#3a2a10'; ctx.font = 'bold 12px sans-serif';
          ctx.fillText(`${r.name[0].toUpperCase() + r.name.slice(1)}: ${r.target} cubits`, x0, y - 10);
          ctx.fillStyle = '#e0c690'; ArcadeUtil.roundRect(ctx, x0, y, x1 - x0, 14, 4); ctx.fill();
          ctx.strokeStyle = 'rgba(80,60,20,0.5)'; ctx.lineWidth = 1;
          for (let k = 0; k <= 10; k++) { const tx = x0 + (x1 - x0) * k / 10; ctx.beginPath(); ctx.moveTo(tx, y); ctx.lineTo(tx, y + (k % 5 ? 5 : 9)); ctx.stroke(); }
          const tx = x0 + (x1 - x0) * r.target / r.max;                                       // the target
          ctx.fillStyle = 'rgba(76,122,76,0.35)'; ctx.fillRect(tx - (x1 - x0) * C.tolerance, y - 2, (x1 - x0) * C.tolerance * 2, 18);
          ctx.strokeStyle = '#4c7a4c'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(tx, y - 4); ctx.lineTo(tx, y + 18); ctx.stroke();
          if (done) { ctx.fillStyle = '#4c7a4c'; ctx.font = 'bold 12px sans-serif'; ctx.textAlign = 'right'; ctx.fillText(`✓ ${s.measured[i]}`, x1, y - 10); ctx.textAlign = 'start'; }
          if (active) {                                                                        // the moving mark
            const mx = x0 + (x1 - x0) * L.rulerValue(s) / r.max;
            ctx.fillStyle = flashMiss > 0 ? '#c0392b' : '#a9793f';
            ctx.beginPath(); ctx.moveTo(mx, y - 4); ctx.lineTo(mx - 7, y - 14); ctx.lineTo(mx + 7, y - 14); ctx.fill();
            ctx.fillRect(mx - 1.5, y - 4, 3, 22);
            ctx.fillStyle = '#3a2a10'; ctx.font = '11px sans-serif'; ctx.textAlign = 'right'; ctx.fillText(Math.round(L.rulerValue(s)) + ' cubits', x1, y + 27); ctx.textAlign = 'start';
          }
        });
        if (!s.started) label('Tap when the mark is on the green line', W / 2, 270, 13);
      } else {
        // the hull, plank by plank; pitched squares go dark and glossy
        const Hh = C.hull, cw = Hh.w / Hh.cols, ch = Hh.h / Hh.rows;
        ctx.fillStyle = '#8a5a2e'; ArcadeUtil.roundRect(ctx, Hh.x - 6, Hh.y - 6, Hh.w + 12, Hh.h + 12, 18); ctx.fill();
        for (let r = 0; r < Hh.rows; r++) for (let c = 0; c < Hh.cols; c++) {
          const i = r * Hh.cols + c, x = Hh.x + c * cw, y = Hh.y + r * ch;
          ctx.fillStyle = s.pitched[i] ? '#2b1d12' : ((r + c) % 2 ? '#a7743e' : '#9b6a36'); ctx.fillRect(x, y, cw + 0.5, ch + 0.5);
          if (s.pitched[i]) { ctx.fillStyle = 'rgba(255,255,255,0.08)'; ctx.fillRect(x, y + 2, cw, 3); }
        }
        ctx.strokeStyle = 'rgba(40,25,10,0.4)'; ctx.lineWidth = 1;
        for (let r = 1; r < Hh.rows; r++) { ctx.beginPath(); ctx.moveTo(Hh.x, Hh.y + r * ch); ctx.lineTo(Hh.x + Hh.w, Hh.y + r * ch); ctx.stroke(); }
        const cov = L.pitchCover(s);
        ctx.fillStyle = 'rgba(255,255,255,0.85)'; ArcadeUtil.roundRect(ctx, 20, 16, W - 40, 40, 10); ctx.fill();
        ctx.fillStyle = '#3a2a10'; ctx.font = 'bold 12px sans-serif'; ctx.fillText('Pitch it within and without (6:14)', 32, 32);
        ctx.fillStyle = 'rgba(0,0,0,0.12)'; ArcadeUtil.roundRect(ctx, 32, 38, W - 64, 9, 4.5); ctx.fill();
        ctx.fillStyle = cov >= C.pitchNeed ? '#4c7a4c' : '#5c3a1c'; ArcadeUtil.roundRect(ctx, 32, 38, Math.max(9, (W - 64) * Math.min(1, cov / C.pitchNeed)), 9, 4.5); ctx.fill();
        // Noah's pitch bucket
        ctx.fillStyle = '#5c4a3a'; ArcadeUtil.roundRect(ctx, 290, 400, 34, 30, 6); ctx.fill(); ctx.fillStyle = '#1a120c'; ctx.fillRect(292, 400, 30, 6);
        if (cov < 0.05) label('Draw across the hull', W / 2, 220, 13);
      }
    }

    // ---- chapter 2: two by two ----
    function drawArkOnLand(now) {
      const x = 268, y = 236;
      ctx.fillStyle = '#8a6236'; ctx.beginPath(); ctx.moveTo(C.door.x - 24, C.door.y + 10); ctx.lineTo(x + 6, y + 26); ctx.lineTo(x + 30, y + 26); ctx.lineTo(C.door.x + 14, C.door.y + 10); ctx.fill();
      drawArk(x - 60, y - 90, 1, now);
    }
    function drawPairs(now, dt) {
      const s = state, k = s.rain / C.rainTime;
      const g = ctx.createLinearGradient(0, 0, 0, 200);
      g.addColorStop(0, `rgb(${Math.round(150 - k * 70)},${Math.round(196 - k * 90)},${Math.round(226 - k * 90)})`);
      g.addColorStop(1, `rgb(${Math.round(226 - k * 80)},${Math.round(236 - k * 80)},${Math.round(220 - k * 70)})`);
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
      for (let i = 0; i < 5; i++) {
        const cx = -60 + k * 220 + i * 70 + Math.sin(now / 2000 + i) * 6, cy = 40 + (i % 2) * 22;
        ctx.fillStyle = `rgba(${90 - k * 30},${100 - k * 30},${115 - k * 30},${0.35 + k * 0.5})`;
        ctx.beginPath(); ctx.ellipse(cx, cy, 46, 18, 0, 0, Math.PI * 2); ctx.ellipse(cx + 30, cy - 10, 30, 16, 0, 0, Math.PI * 2); ctx.fill();
      }
      ctx.fillStyle = '#9fbd6c'; ctx.beginPath(); ctx.moveTo(0, 190); ctx.quadraticCurveTo(120, 140, 240, 180); ctx.quadraticCurveTo(310, 160, W, 176); ctx.lineTo(W, H); ctx.lineTo(0, H); ctx.fill();
      ctx.fillStyle = '#b3cf7f'; ctx.fillRect(0, 200, W, H);
      ctx.fillStyle = 'rgba(90,120,50,0.25)';
      for (let i = 0; i < 40; i++) { const x = (i * 53) % W, y = 210 + (i * 37) % 260; ctx.fillRect(x, y, 2, 6); ctx.fillRect(x + 3, y + 1, 2, 5); }
      drawArkOnLand(now);
      ctx.fillStyle = '#efe6d2'; ArcadeUtil.roundRect(ctx, 320, 276, 14, 22, 5); ctx.fill();                                   // Noah at the door
      ctx.fillStyle = '#c99a6b'; ctx.beginPath(); ctx.arc(327, 270, 6, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#ddd'; ctx.beginPath(); ctx.moveTo(322, 272); ctx.lineTo(327, 284); ctx.lineTo(332, 272); ctx.fill();
      s.animals.slice().sort((a, b) => a.y - b.y).forEach(a => {
        if (a.state === 'aboard') return;
        const sel = s.selected === a.id, bob = Math.abs(Math.sin(now / 160 + a.id)) * 2;
        if (sel) { ctx.fillStyle = 'rgba(255,236,150,0.65)'; ctx.beginPath(); ctx.arc(a.x, a.y, 22, 0, Math.PI * 2); ctx.fill(); ctx.strokeStyle = '#d6a53a'; ctx.lineWidth = 2.5; ctx.stroke(); }
        ctx.fillStyle = 'rgba(0,0,0,0.15)'; ctx.beginPath(); ctx.ellipse(a.x, a.y + 13, 12, 3.5, 0, 0, Math.PI * 2); ctx.fill();
        emoji(L.KINDS[a.k], a.x, a.y - bob, sel ? 32 : 28, (a.state === 'boarding' ? 1 : a.vx) > 0);
      });
      if (buzz) {
        buzz.life -= dt;
        if (buzz.life <= 0) buzz = null;
        else { ctx.fillStyle = `rgba(192,57,43,${buzz.life * 2})`; ctx.font = 'bold 13px sans-serif'; ctx.textAlign = 'center'; ctx.fillText('Not a pair!', buzz.x, buzz.y - 26 - (0.6 - buzz.life) * 20); ctx.textAlign = 'start'; }
      }
      if (s.rain >= C.rainTime) for (let i = 0; i < 4; i++) drops.push({ x: Math.random() * W, y: -10, v: 380 + Math.random() * 120 });
      ctx.fillStyle = 'rgba(0,0,0,0.25)'; ArcadeUtil.roundRect(ctx, 12, 10, W - 24, 8, 4); ctx.fill();
      ctx.fillStyle = k > 0.8 ? '#5b7fa8' : '#9fc0dd'; ArcadeUtil.roundRect(ctx, 12, 10, Math.max(8, (W - 24) * k), 8, 4); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.font = 'bold 10px sans-serif'; ctx.fillText('☁️ the rain is coming', 16, 32);
      if (!s.started) label('Tap an animal, then its partner', W / 2, 120, 13);
    }

    // ---- chapter 3: the flood ----
    function drawDebris(d) {
        ctx.save(); ctx.translate(d.x, d.y); ctx.rotate(Math.sin(d.spin) * 0.15);
        if (d.kind === 0) { ctx.fillStyle = '#6e4a2a'; ArcadeUtil.roundRect(ctx, -d.r * 1.6, -7, d.r * 3.2, 14, 7); ctx.fill(); ctx.fillStyle = '#b58a5c'; ctx.beginPath(); ctx.ellipse(d.r * 1.6, 0, 3, 7, 0, 0, Math.PI * 2); ctx.fill(); }
        else if (d.kind === 1) { ctx.strokeStyle = '#5a3d22'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(-d.r, 6); ctx.lineTo(d.r, -4); ctx.stroke(); ctx.fillStyle = '#4f6f3a'; ctx.beginPath(); ctx.arc(d.r, -6, d.r * 0.7, 0, Math.PI * 2); ctx.fill(); }
        else { ctx.fillStyle = '#7d6a54'; ctx.fillRect(-d.r, -5, d.r * 2, 10); ctx.fillStyle = '#5f4f3e'; ctx.fillRect(-d.r * 0.4, -9, 8, 18); }
        ctx.restore();
    }
    function drawFlood(now) {
      const s = state, a = s.ark;
      sky('#3c4a5e', '#6d7b8c');
      for (let i = 0; i < 6; i++) { ctx.fillStyle = 'rgba(40,48,62,0.6)'; ctx.beginPath(); ctx.ellipse((i * 80 + now / 60) % (W + 120) - 60, 50 + (i % 2) * 20, 70, 24, 0, 0, Math.PI * 2); ctx.fill(); }
      for (let i = 0; i < 5; i++) drops.push({ x: Math.random() * W, y: -10, v: 420 + Math.random() * 140 });
      sea(now, 150, '#3b6f96', '#183c5c');
      // swells moving past
      ctx.strokeStyle = 'rgba(255,255,255,0.22)'; ctx.lineWidth = 2;
      for (let r = 0; r < 6; r++) { const y = 190 + r * 46; ctx.beginPath(); for (let x = 0; x <= W; x += 10) { const yy = y + Math.sin(x / 40 - now / 500 + r) * 5; x ? ctx.lineTo(x, yy) : ctx.moveTo(x, yy); } ctx.stroke(); }
      // debris: logs, uprooted trees, broken planks
      s.debris.forEach(drawDebris);
      drawArk(C.arkX - 68, a.y - 100, 1, now, true, s.tilt);
      if (a.hurt > 0 && Math.floor(now / 100) % 2) { ctx.fillStyle = 'rgba(255,255,255,0.25)'; ctx.beginPath(); ctx.ellipse(C.arkX, a.y - 30, 80, 50, 0, 0, Math.PI * 2); ctx.fill(); }
      // the level gauge: keep the bubble in the middle
      const gx = W / 2, gy = 26, gw = 150;
      ctx.fillStyle = 'rgba(255,255,255,0.85)'; ArcadeUtil.roundRect(ctx, gx - gw / 2 - 12, gy - 14, gw + 24, 40, 14); ctx.fill();
      ctx.fillStyle = 'rgba(76,122,76,0.3)'; ctx.fillRect(gx - gw * 0.175, gy - 6, gw * 0.35, 12);
      ctx.strokeStyle = '#556'; ctx.lineWidth = 1; ctx.strokeRect(gx - gw / 2, gy - 6, gw, 12);
      const bx = gx + Math.max(-1, Math.min(1, s.tilt)) * gw / 2;
      ctx.fillStyle = Math.abs(s.tilt) < 0.35 ? '#4c7a4c' : Math.abs(s.tilt) < 0.75 ? '#e0a030' : '#c0392b'; ctx.beginPath(); ctx.arc(bx, gy, 7, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#334'; ctx.font = 'bold 9px sans-serif'; ctx.textAlign = 'center'; ctx.fillText('LEVEL', gx, gy + 20); ctx.textAlign = 'start';
      // forty days
      ctx.fillStyle = 'rgba(255,255,255,0.85)'; ArcadeUtil.roundRect(ctx, 10, 10, 74, 22, 11); ctx.fill();
      ctx.fillStyle = '#334'; ctx.font = 'bold 11px sans-serif'; ctx.fillText(`Day ${L.day(s)}/40`, 18, 25);
      if (!s.started) label('Drag ↕ to steer, ↔ to lean', W / 2, 110, 13);
    }

    // ---- chapter 4: the raven and the dove ----
    function drawBirds(now) {
      const s = state;
      sky('#8fc3e3', '#e8f1ea');
      const up = L.treeUp(s), T = C.tree, base = 370;
      if (s.phase === 'dove2' || s.phase === 'home') {
        const hy = base - up * 90;
        ctx.fillStyle = '#7f9a5a'; ctx.beginPath(); ctx.moveTo(T.x - 70, base + 40); ctx.quadraticCurveTo(T.x, hy - 10, T.x + 80, base + 40); ctx.fill();
        if (up > 0.35) {
          ctx.strokeStyle = '#6b4a2a'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(T.x, hy + 2); ctx.lineTo(T.x, T.y - 2); ctx.stroke();
          ctx.fillStyle = '#6d8d4a'; ctx.beginPath(); ctx.arc(T.x - 8, T.y - 12, 10, 0, Math.PI * 2); ctx.arc(T.x + 8, T.y - 14, 11, 0, Math.PI * 2); ctx.arc(T.x, T.y - 22, 9, 0, Math.PI * 2); ctx.fill();
          if (!s.leaf) { ctx.strokeStyle = `rgba(255,236,150,${0.5 + Math.sin(now / 200) * 0.3})`; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(T.x, T.y - 14, C.leafR, 0, Math.PI * 2); ctx.stroke(); }
        }
      }
      const top = 300 + (1 - (s.phase === 'dove2' || s.phase === 'home' ? s.water : 1)) * 70;
      sea(now, top);
      drawArk(C.ark2.x - 70, top - 112, 1, now, true, 0);
      if (s.raven) {                                                       // the raven, black, to and fro
        const r = s.raven, w = Math.sin(now / 60) * 6;
        ctx.fillStyle = '#1b1b22'; ctx.beginPath(); ctx.ellipse(r.x, r.y, 11, 5, 0, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.moveTo(r.x - 2, r.y - 1); ctx.lineTo(r.x - 10, r.y - 12 - w); ctx.lineTo(r.x + 4, r.y - 2); ctx.fill();
        ctx.beginPath(); ctx.arc(r.x + 10, r.y - 2, 4, 0, Math.PI * 2); ctx.fill();
      }
      if (s.dove && s.phase !== 'week') {
        const d = s.dove, w = Math.sin(d.flap) * 6;
        ctx.save(); ctx.translate(d.x, d.y); if (d.vx < -5) ctx.scale(-1, 1);
        ctx.fillStyle = '#fbfbf7'; ctx.beginPath(); ctx.ellipse(0, 0, 11, 6, 0, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(10, -3, 4.5, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#e0a020'; ctx.beginPath(); ctx.moveTo(14, -3); ctx.lineTo(18, -2); ctx.lineTo(14, -1); ctx.fill();
        ctx.fillStyle = '#e8e8e0'; ctx.beginPath(); ctx.moveTo(-2, -2); ctx.lineTo(-8, -12 - w); ctx.lineTo(4, -3); ctx.fill();
        ctx.fillStyle = '#222'; ctx.fillRect(11, -4.5, 1.6, 1.6);
        if (s.leaf) { ctx.fillStyle = '#5f8a3c'; ctx.beginPath(); ctx.ellipse(19, 0, 5, 2.2, 0.4, 0, Math.PI * 2); ctx.fill(); }
        ctx.restore();
        const wp = L.windowPos();
        if ((s.phase === 'dove1' && d.out) || (s.phase === 'dove2' && s.leaf)) {
          ctx.strokeStyle = `rgba(255,236,150,${0.5 + Math.sin(now / 200) * 0.3})`; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(wp.x, wp.y, C.windowR, 0, Math.PI * 2); ctx.stroke();
        }
      }
      const k = s.phase === 'dove1' ? Math.max(0, 1 - s.doveT / C.firstFlight) : s.phase === 'dove2' ? Math.max(0, 1 - s.doveT / C.doveTime) : 0;
      if (k) { ctx.fillStyle = 'rgba(0,0,0,0.2)'; ArcadeUtil.roundRect(ctx, 12, 10, W - 24, 8, 4); ctx.fill(); ctx.fillStyle = '#e5b53a'; ArcadeUtil.roundRect(ctx, 12, 10, Math.max(8, (W - 24) * k), 8, 4); ctx.fill(); }
      if (s.phase === 'raven' && !s.raven) label('Tap to send out the raven', W / 2, 120, 13);
      if (s.phase === 'dove1') label(s.dove.out ? 'No rest anywhere. Fly back to the window' : 'Fly the dove out over the waters', W / 2, 44, 12);
      if (s.phase === 'week') label('“He stayed yet other seven days” (8:10)', W / 2, 120, 12);
      if (s.phase === 'dove2' && !s.leaf) label(up > 0.35 ? 'Fetch a leaf from the olive tree' : 'Wait for land to appear…', W / 2, 44, 12);
    }

    // ---- chapter 5: the rainbow ----
    function drawRainbow(now) {
      const s = state, k = Math.min(1, s.chT / 2.5);
      sky('#8fc3e3', '#f2efe2');
      ctx.fillStyle = '#93a4b4'; ctx.beginPath(); ctx.moveTo(120, 330); ctx.lineTo(210, 210); ctx.lineTo(300, 330); ctx.fill();      // the mountains of Ararat (8:4)
      ctx.fillStyle = '#f4f4f4'; ctx.beginPath(); ctx.moveTo(190, 236); ctx.lineTo(210, 210); ctx.lineTo(230, 236); ctx.fill();
      ctx.fillStyle = '#8fb06a'; ctx.fillRect(0, 330, W, H - 330);
      drawArk(150, 186, 0.75, now, false);
      const cols = ['#e74c3c', '#f39c12', '#f1c40f', '#2ecc71', '#3498db', '#6c5ce7'];
      cols.forEach((c, i) => { ctx.strokeStyle = c; ctx.globalAlpha = 0.65 * k; ctx.lineWidth = 7; ctx.beginPath(); ctx.arc(W / 2, 360, 170 - i * 7, Math.PI, 0); ctx.stroke(); });
      ctx.globalAlpha = 1;
      ['\u{1F418}', '\u{1F992}', '\u{1F411}', '\u{1F407}'].forEach((e, i) => emoji(e, 230 + s.chT * 22 + i * 26, 360 + (i % 2) * 14, 22));     // going forth (8:19)
      label('“I do set my bow in the cloud” (Genesis 9:13)', W / 2, 60, 12);
    }

    function draw(now, dt) {
      const ch = state.chapter;
      if (ch === 'build') drawBuild(now); else if (ch === 'pairs') drawPairs(now, dt); else if (ch === 'flood') drawFlood(now);
      else if (ch === 'birds') drawBirds(now); else drawRainbow(now);
      for (let i = drops.length - 1; i >= 0; i--) {
        const d = drops[i]; d.y += d.v * dt;
        if (d.y > H) { drops.splice(i, 1); continue; }
        ctx.strokeStyle = 'rgba(200,220,240,0.6)'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(d.x, d.y); ctx.lineTo(d.x - 2, d.y + 9); ctx.stroke();
      }
      for (let i = sparkles.length - 1; i >= 0; i--) {
        const p = sparkles[i]; p.life -= dt; p.x += p.vx * dt; p.y += p.vy * dt;
        if (p.life <= 0) { sparkles.splice(i, 1); continue; }
        ctx.fillStyle = p.c; ctx.globalAlpha = Math.min(1, p.life * 2); ctx.beginPath(); ctx.arc(p.x, p.y, 2.5, 0, Math.PI * 2); ctx.fill(); ctx.globalAlpha = 1;
      }
      flashMiss = Math.max(0, flashMiss - dt);
    }
    const burst = (x, y, c) => { for (let i = 0; i < 12; i++) { const a = Math.random() * Math.PI * 2, v = 40 + Math.random() * 90; sparkles.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 0.6, c }); } };

    // ---- input ----
    function doMeasure() {
      const r = L.measure(state);
      if (r === 'good') { burst(W / 2, 80 + (state.ruler - 1) * 66, '#9fd36b'); if (state.phase === 'pitch') { setHint(); ArcadeUtil.toast(stage, 'Measured! Now pitch the hull.', 1300); } }
      if (r === 'miss') { flashMiss = 0.4; ArcadeUtil.toast(stage, 'Not quite. Try again!', 800); }
      updateHud();
    }
    let dragging = false, grab = null;
    const unbindPointer = ArcadeUtil.bindPointer(canvas, {
      onDown: p => {
        if (waiting || state.over) return;
        const s = state;
        if (s.chapter === 'build') { if (s.phase === 'measure') doMeasure(); else { dragging = true; L.pitch(s, p.x, p.y); } }
        else if (s.chapter === 'pairs') {
          const a = L.animalAt(s, p.x, p.y), res = L.tap(s, p.x, p.y);
          if (res === 'wrong' && a) buzz = { x: a.x, y: a.y, life: 0.6 };
          if (res === 'pair' && a) { burst(a.x, a.y, '#ffe08a'); ArcadeUtil.toast(stage, `Two ${L.NAMES[a.k]}, into the ark!`, 900); }
        } else if (s.chapter === 'flood') { dragging = true; grab = { x: p.x, y: p.y, ark: s.ark.y }; L.steerArk(s, s.ark.y); }
        else if (s.chapter === 'birds') {
          if (s.phase === 'raven') { if (L.sendRaven(s)) ArcadeUtil.toast(stage, 'The raven went forth to and fro (8:7)', 1600); }
          else if (s.phase === 'dove1' || s.phase === 'dove2') { dragging = true; L.steer(s, p.x, p.y); }
        }
        updateHud();
      },
      onMove: p => {
        if (!dragging || !p) return;
        const s = state;
        if (s.chapter === 'build' && s.phase === 'pitch') L.pitch(s, p.x, p.y);
        else if (s.chapter === 'flood' && grab) {                       // up and down steers, left and right leans
          L.steerArk(s, grab.ark + (p.y - grab.y) * 1.25);
          grab.lean = Math.abs(p.x - grab.x) < 22 ? 0 : Math.sign(p.x - grab.x);
        }
        else if (s.chapter === 'birds') L.steer(s, p.x, p.y);
      },
      onUp: () => { dragging = false; grab = null; if (state.chapter === 'birds') L.steer(state, null); if (state.chapter === 'flood') L.steerArk(state, null); }
    });
    function onKey(e) {
      if (ArcadeUtil.typingInField(e)) return;
      if (e.target && e.target.tagName === 'BUTTON' && (e.key === ' ' || e.key === 'Enter')) return;
      const down = e.type === 'keydown';
      if (waiting) { if (down && panel && (e.key === ' ' || e.key === 'Enter')) { e.preventDefault(); const b = panel.querySelector('[data-go]'); if (b) b.click(); } return; }
      const s = state;
      if ((e.key === ' ' || e.key === 'Enter') && down && !e.repeat) {
        if (s.chapter === 'build' && s.phase === 'measure') { e.preventDefault(); doMeasure(); }
        else if (s.chapter === 'birds' && s.phase === 'raven') { e.preventDefault(); if (L.sendRaven(s)) ArcadeUtil.toast(stage, 'The raven went forth to and fro (8:7)', 1600); }
        return;
      }
      const k = { ArrowLeft: 'l', ArrowRight: 'r', ArrowUp: 'u', ArrowDown: 'd', a: 'l', d: 'r', w: 'u', s: 'd' }[e.key];
      if (!k || !(s.chapter === 'flood' || s.chapter === 'birds')) return;
      e.preventDefault();
      keys[k] = down;
    }
    window.addEventListener('keydown', onKey);
    window.addEventListener('keyup', onKey);

    reset();
    const unfit = ArcadeUtil.autoFit(canvas, container);
    const stopLoop = ArcadeUtil.loop((dt, now) => {
      const s = state;
      if (!waiting && !s.over) {
        if (s.chapter === 'flood' && !dragging) {
          const v = ((keys.d || held.down) ? 1 : 0) - ((keys.u || held.up) ? 1 : 0);
          if (v) L.steerArk(s, s.ark.y + v * 40); else if (s.ark.target != null && !dragging) L.steerArk(s, null);
        }
        if (s.chapter === 'flood') L.lean(s, grab && grab.lean ? grab.lean : ((keys.r || held.right) ? 1 : 0) - ((keys.l || held.left) ? 1 : 0));
        if (s.chapter === 'birds' && s.dove && !dragging) {
          const dx = (keys.r ? 1 : 0) - (keys.l ? 1 : 0), dy = (keys.d ? 1 : 0) - (keys.u ? 1 : 0);
          if (dx || dy) L.steer(s, s.dove.x + dx * 60, s.dove.y + dy * 60); else L.steer(s, null);
        }
        const ev = L.step(s, dt);
        ev.forEach(e => {
          if (e === 'pitched') ArcadeUtil.toast(stage, 'The ark is built!', 1200);
          if (e === 'rain') ArcadeUtil.toast(stage, 'The rain began! Noah’s family hurries the rest aboard.', 1800);
          if (e === 'all-aboard') ArcadeUtil.toast(stage, 'Every pair is safe in the ark!', 1400);
          if (e === 'knock') { ArcadeUtil.toast(stage, 'Bump! Steer round the debris.', 900); if (navigator.vibrate) { try { navigator.vibrate(50); } catch (err) { /* not supported */ } } }
          if (e === 'tip') ArcadeUtil.toast(stage, 'She rolls! Lean against the waves.', 1000);
          if (e === 'flood-done') ArcadeUtil.toast(stage, 'Forty days! The rain stops.', 1400);
          if (e === 'dove-back') ArcadeUtil.toast(stage, 'She found no rest for the sole of her foot, and returned (8:9)', 2200);
          if (e === 'leaf') { burst(s.dove.x, s.dove.y, '#9fd36b'); ArcadeUtil.toast(stage, 'An olive leaf! Now fly home to the ark.', 1500); }
          if (e === 'home') burst(s.dove.x, s.dove.y, '#ffe08a');
        });
        if (L.chapterDone(s)) { waiting = true; setTimeout(advance, 1400); }
      }
      updateHud();
      if (s.over && !overShown) { overShown = true; setTimeout(() => { if (state.over && !overlay) showEnd(); }, 600); }
      draw(now, dt);
    });

    return {
      unmount() { stopLoop(); unbindPointer(); unfit(); window.removeEventListener('keydown', onKey); window.removeEventListener('keyup', onKey); },
      _state: () => state,
      _sprites(c2) {
        const keep = ctx; ctx = c2;
        return { list: [0, 1, 2].map(kind => ({ name: ['log', 'tree', 'plank'][kind], draw() {
          const d = { x: 100, y: 100, r: 22, kind, spin: 0 }, b = L.debrisBox(d);
          drawDebris(d);
          return { l: 100 + b.l, r: 100 + b.r, t: 100 + b.t, b: 100 + b.b };
        } })), done() { ctx = keep; } };
      },
      _go: chapter => { while (state.chapter !== chapter && !state.over) L.nextChapter(state); clearPanel(); waiting = false; setHint(); updateHud(); }
    };
  }
});
