// catchword.js
// "Catch the Word": the verse has gaps, and words drift up through the night as lanterns. Catch the
// word that comes next, then the next, until the verse is whole. “Thy word is a lamp unto my feet,
// and a light unto my path.” (Psalm 119:105)
//
// It replaces the old Fill in the Blank quiz, and keeps its id ('fillblank') because hundreds of
// Story stops and everyone's saved progress use it. It draws on the same verses (WORD_GAME_VERSES,
// only ones the reader has reached: versePool in wordgames.js).
//
// A round is a handful of verses, each with more gaps than the last and quicker lanterns. A wrong
// word puts out one of your five lamps; a right word that drifts away just comes round again. The
// whole verse is shown when it is finished. If the lamps go out, you try that same verse again.
//
// CatchWordLogic (no DOM) is tested in Node (tests/unit/catchword.test.js).

const CatchWordLogic = (() => {
  const CFG = Object.freeze({
    lamps: 5, lanes: 3, verses: 5,
    gaps: [1, 2, 3, 3, 4],               // gaps in the first verse, the second, ...
    rise: [11, 10, 9, 8, 7],             // seconds a lantern takes from the bottom to the top
    minRound: 3                          // with only a verse or two read so far, they come round again with more gaps
  });
  const WORD = /[A-Za-z][A-Za-z’'-]*/g;
  const whole = v => String(v.text).replace('___', v.answer);

  function shuffle(a, rng) {
    const b = a.slice();
    for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; }
    return b;
  }

  // Split a verse into plain text and gaps. Always includes the verse's own key word; the rest are
  // longer words that appear only once, so there's never any doubt which word goes where.
  function cut(v, n, rng) {
    const text = whole(v), words = [];
    let m;
    WORD.lastIndex = 0;
    while ((m = WORD.exec(text))) words.push({ word: m[0], at: m.index });
    const count = w => words.filter(x => x.word.toLowerCase() === w.toLowerCase()).length;
    const keyAt = String(v.text).indexOf('___');
    const key = { word: v.answer, at: keyAt };
    const others = shuffle(words.filter(w => w.word.length >= 4 && count(w.word) === 1 && (w.at + w.word.length < keyAt || w.at > keyAt + v.answer.length)), rng);
    const gaps = [key].concat(others.slice(0, Math.max(0, n - 1))).sort((a, b) => a.at - b.at);
    const parts = [];
    let at = 0;
    gaps.forEach((g, i) => { parts.push({ text: text.slice(at, g.at) }); parts.push({ gap: i, word: g.word }); at = g.at + g.word.length; });
    parts.push({ text: text.slice(at) });
    return { ref: v.ref, text, parts, gaps: gaps.map(g => g.word) };
  }

  // Wrong words: the verse's own near misses first, then words from the other verses.
  function decoys(v, pool, rng) {
    const inVerse = new Set((whole(v).match(WORD) || []).map(w => w.toLowerCase()));
    const near = (v.options || []).filter(o => !inVerse.has(o.toLowerCase()));
    const far = shuffle(pool.filter(p => p !== v).flatMap(p => [p.answer].concat(p.options || [])), rng).filter(o => !inVerse.has(o.toLowerCase()));
    const spare = ['light', 'mountain', 'covenant', 'shepherd', 'river', 'servant'].filter(o => !inVerse.has(o));
    return [...new Set(shuffle(near, rng).concat(far, spare))];
  }

  function newState(pool, rng, ease) {
    rng = rng || Math.random;
    const order = shuffle(pool, rng).slice(0, CFG.verses);
    while (order.length && order.length < CFG.minRound) order.push(order[order.length % pool.length]);
    const s = { cfg: CFG, rng, pool, order, i: 0, lamps: CFG.lamps, score: 0, streak: 0, bestStreak: 0, caught: 0, slips: 0,
      phase: 'catch', over: false, won: false, lanterns: [], nextId: 1, ease: ease || 0, t: 0 };
    startVerse(s);
    return s;
  }

  function startVerse(s) {
    const v = s.order[s.i];
    s.verse = cut(v, CFG.gaps[Math.min(s.i, CFG.gaps.length - 1)], s.rng);
    s.decoys = decoys(v, s.pool, s.rng);
    s.k = 0; s.phase = 'catch';
    release(s);
  }

  // Send up one lantern in each lane: the next word, and decoys. Staggered, the right one never last.
  function release(s) {
    const right = s.verse.gaps[s.k];
    const wrong = [];
    // later gaps make good decoys too: right words, but not yet
    s.verse.gaps.slice(s.k + 1).forEach(w => { if (s.rng() < 0.5 && w.toLowerCase() !== right.toLowerCase()) wrong.push(w); });
    shuffle(s.decoys, s.rng).forEach(w => { if (wrong.length < CFG.lanes - 1 && !wrong.includes(w) && w.toLowerCase() !== right.toLowerCase()) wrong.push(w); });
    const words = [right].concat(wrong.slice(0, CFG.lanes - 1));
    const lanes = shuffle([0, 1, 2], s.rng), late = shuffle([0, 0.16, 0.32], s.rng);
    if (late[0] === 0.32) { late[0] = late[1]; late[1] = 0.32; }
    s.lanterns = words.map((word, i) => ({ id: s.nextId++, word, lane: lanes[i], y: -late[i], right: i === 0 }));
  }

  const riseTime = s => CFG.rise[Math.min(s.i, CFG.rise.length - 1)] * (1 + s.ease);

  // Catch a lantern. Returns 'ok', 'verse' (that finished it), 'wrong', 'out' (the last lamp) or null.
  function grab(s, id) {
    const b = s.lanterns.find(l => l.id === id);
    if (!b || s.phase !== 'catch' || s.over) return null;
    if (!b.right) {
      s.lanterns = s.lanterns.filter(l => l !== b);
      s.lamps--; s.slips++; s.streak = 0;
      if (s.lamps <= 0) { s.over = true; return 'out'; }
      return 'wrong';
    }
    s.caught++; s.streak++;
    s.bestStreak = Math.max(s.bestStreak, s.streak);
    s.score += 100 + Math.round((1 - Math.max(0, Math.min(1, b.y))) * 50) + Math.min(100, (s.streak - 1) * 10);
    s.k++;
    if (s.k < s.verse.gaps.length) { release(s); return 'ok'; }
    s.lanterns = [];
    s.phase = 'read';
    s.score += s.lamps * 20;
    return 'verse';
  }

  // On from a finished verse. Returns false when the round is complete.
  function next(s) {
    if (s.phase !== 'read') return true;
    s.i++;
    if (s.i >= s.order.length) { s.over = true; s.won = true; return false; }
    startVerse(s);
    return true;
  }

  // The lamps went out: the same verse again, with all five lit.
  function retry(s, ease) {
    s.over = false; s.lamps = CFG.lamps; s.streak = 0; s.ease = ease || 0;
    startVerse(s);
  }

  // Advance by dt seconds. Events: 'drift' (the right word got away; it comes round again).
  function step(s, dt) {
    const ev = [];
    if (s.over || s.phase !== 'catch') return ev;
    s.t += dt;
    const v = dt / riseTime(s);
    s.lanterns.forEach(l => { l.y += v; });
    if (s.lanterns.some(l => l.right && l.y > 1.05)) { s.streak = 0; release(s); ev.push('drift'); }
    else s.lanterns = s.lanterns.filter(l => l.y <= 1.05);
    return ev;
  }

  return { CFG, whole, cut, decoys, newState, grab, next, retry, step, riseTime };
})();

GameRegistry.register({
  id: 'fillblank',
  arcade: true,
  title: 'Catch the Word',
  sub: 'Catch the words that make the verse whole',
  mount(container) {
    const L = CatchWordLogic, esc = ArcadeUtil.escape;
    const read = versePool();
    const pool = read.length ? read : [WORD_GAME_VERSES[0]];         // nothing read yet: Genesis 1:1
    const still = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

    const hint = document.createElement('p');
    hint.className = 'hint';
    hint.innerHTML = 'Words drift up like lanterns. <strong>Tap the word that fills the glowing gap</strong>, then the next, until the verse is whole. A wrong word puts out a lamp. (Keys: 1, 2, 3 for the left, middle and right.)';
    const hud = ArcadeUtil.makeHud();
    const root = document.createElement('div');
    root.className = 'cwd';
    root.innerHTML = '<div class="cwd-verse" aria-live="polite"></div><div class="cwd-field"></div><div class="cwd-lamps"></div>';
    const verseEl = root.querySelector('.cwd-verse'), field = root.querySelector('.cwd-field'), lampsEl = root.querySelector('.cwd-lamps');
    container.appendChild(hint);
    container.appendChild(hud.el);
    container.appendChild(root);

    let state, overlay = null, els = new Map(), flash = 0;
    let best = ArcadeUtil.bestScore('fillblank');

    function reset() {
      if (overlay) { overlay.remove(); overlay = null; }
      state = L.newState(pool, undefined, ArcadeUtil.ease('fillblank', 0));
      refresh();
    }

    function refresh() {
      const s = state;
      verseEl.innerHTML = `<p>${s.verse.parts.map(p => p.gap == null ? esc(p.text) : p.gap < s.k ? `<b class="cwd-got">${esc(p.word)}</b>` : `<span class="cwd-gap${p.gap === s.k ? ' now' : ''}" aria-label="missing word">${' '.repeat(5)}</span>`).join('')}</p><cite>${esc(s.verse.ref)}</cite>`;
      lampsEl.innerHTML = Array.from({ length: L.CFG.lamps }, (_, i) => `<span class="${i < s.lamps ? 'lit' : ''}"></span>`).join('');
      lampsEl.setAttribute('aria-label', `${s.lamps} of ${L.CFG.lamps} lamps lit`);
      hud.setScore(`Score: ${s.score} · Best ${Math.max(best, s.score)}`);
      hud.setStatus(`Verse ${Math.min(s.i + 1, s.order.length)} of ${s.order.length}` + (s.streak >= 3 ? ` · \u{1F525}${s.streak}` : ''));
      place();
    }

    // Keep one button per lantern, moved by the game's clock.
    function place() {
      const h = field.clientHeight || 300;
      const live = new Set();
      state.lanterns.forEach(l => {
        live.add(l.id);
        let el = els.get(l.id);
        if (!el) {
          el = document.createElement('button');
          el.type = 'button'; el.className = 'cwd-lantern lane' + l.lane; el.dataset.id = l.id;
          el.innerHTML = `<span>${esc(l.word)}</span>`;
          // on press, not release: a moving word should be caught the moment it's touched
          el.addEventListener('pointerdown', e => { e.preventDefault(); grab(l.id); });
          el.addEventListener('click', e => { if (e.detail === 0) grab(l.id); });
          field.appendChild(el);
          els.set(l.id, el);
        }
        const y = still ? 0.25 + l.lane * 0.25 : l.y;
        el.style.transform = `translateY(${Math.round(h - y * (h + 60))}px)`;
      });
      els.forEach((el, id) => { if (!live.has(id)) { el.remove(); els.delete(id); } });
    }

    function grab(id) {
      if (ArcadeUtil.held()) return;
      const s = state, r = L.grab(s, id);
      if (!r) return;
      if (r === 'wrong' || r === 'out') {
        root.classList.remove('miss'); void root.offsetWidth; root.classList.add('miss');
        if (navigator.vibrate) { try { navigator.vibrate(50); } catch (e) { /* not supported */ } }
      }
      refresh();
      if (r === 'verse') finished();
      if (r === 'out') setTimeout(lampsOut, 400);
    }

    function finished() {
      const s = state, last = s.i === s.order.length - 1;
      ArcadeUtil.wonLevel('fillblank', s.i);
      ArcadeUtil.verseCard(root, {
        kicker: `Verse ${s.i + 1} of ${s.order.length}`, title: s.slips ? 'The verse is whole' : 'Not one wrong word',
        verse: { text: s.verse.text, ref: s.verse.ref }, button: last ? 'Finish' : 'Next verse',
        onGo: () => { if (L.next(s)) { s.ease = ArcadeUtil.ease('fillblank', s.i); refresh(); } else showEnd(); }
      });
    }

    function lampsOut() {
      if (overlay || !state.over) return;
      ArcadeUtil.lostLevel('fillblank', state.i);
      overlay = ArcadeUtil.showResult(root, {
        game: 'Catch the Word', score: state.score, best: Math.max(best, state.score), lost: true,
        title: 'The lamps went out', verse: `“${state.verse.text}” (${state.verse.ref})`,
        onRestart: () => { overlay.remove(); overlay = null; L.retry(state, ArcadeUtil.ease('fillblank', state.i)); refresh(); }
      });
    }

    function showEnd() {
      const isNewBest = ArcadeUtil.saveScore('fillblank', state.score);
      if (isNewBest) best = state.score;
      ArcadeUtil.report('fillblank', 'won');
      overlay = ArcadeUtil.showResult(root, {
        game: 'Catch the Word', score: state.score, isNewBest, best,
        title: `${state.order.length} verses made whole`,
        text: `${state.caught} words caught • best run ${state.bestStreak}` + (state.slips ? '' : ' • not one wrong word'),
        verse: '“Thy word is a lamp unto my feet, and a light unto my path.” (Psalms 119:105)',
        button: pool.length > L.CFG.verses ? 'More verses' : 'Play again', onRestart: reset, celebrate: 'confetti'
      });
    }

    function onKey(e) {
      if (ArcadeUtil.typingInField(e) || e.repeat || !/^[1-3]$/.test(e.key)) return;
      const l = state.lanterns.find(x => x.lane === +e.key - 1);
      if (l) { e.preventDefault(); grab(l.id); }
    }
    window.addEventListener('keydown', onKey);

    reset();
    const stopLoop = ArcadeUtil.loop(dt => {
      if (still) return;
      const ev = L.step(state, dt);
      if (ev.length) refresh(); else place();
    });
    return {
      unmount() { stopLoop(); window.removeEventListener('keydown', onKey); },
      _state: () => state
    };
  }
});
