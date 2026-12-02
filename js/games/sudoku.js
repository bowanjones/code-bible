// sudoku.js
// "Sudoku" — a number puzzle with a Bible theme. Play with numbers or with nine pictures from
// Scripture (a dove, a rainbow, bread, a lamb, a star, fire, a fish, a stone, an olive branch),
// on a gentle 6x6 board or a classic 9x9. Every finished puzzle ends with a number from the Bible.
// “Let all things be done decently and in order.” (1 Corinthians 14:40)
//
// SudokuLogic (no DOM) builds puzzles with exactly one solution and is tested in Node
// (tests/unit/sudoku.test.js). The registered game below draws the board.

const SudokuLogic = (() => {
  const SIZES = { 6: { br: 2, bc: 3 }, 9: { br: 3, bc: 3 } };
  const LEVELS = {
    gentle: { size: 6, givens: 16, base: 300, label: 'Gentle 6×6' },
    classic: { size: 9, givens: 34, base: 600, label: 'Classic 9×9' },
    hard: { size: 9, givens: 27, base: 1000, label: 'Hard 9×9' }
  };
  const SYMBOLS = [
    { e: '\u{1F54A}️', name: 'dove' }, { e: '\u{1F308}', name: 'rainbow' }, { e: '\u{1F35E}', name: 'bread' },
    { e: '\u{1F411}', name: 'lamb' }, { e: '⭐', name: 'star' }, { e: '\u{1F525}', name: 'fire' },
    { e: '\u{1F41F}', name: 'fish' }, { e: '\u{1FAA8}', name: 'stone' }, { e: '\u{1F33F}', name: 'olive branch' }
  ];
  const FACTS = [
    { n: 1, text: '“Hear, O Israel: The LORD our God is one LORD.” (Deuteronomy 6:4)' },
    { n: 2, text: 'Two by two, every kind went into the ark (Genesis 7:9).' },
    { n: 3, text: 'Jonah was three days and three nights in the fish (Jonah 1:17).' },
    { n: 4, text: 'Four rivers watered the garden of Eden (Genesis 2:10).' },
    { n: 5, text: 'Five loaves and two fishes fed five thousand (Matthew 14:17-21).' },
    { n: 6, text: 'In six days the LORD made heaven and earth (Exodus 20:11).' },
    { n: 7, text: 'On the seventh day God ended his work, and he rested (Genesis 2:2).' },
    { n: 8, text: 'Eight souls were saved by water in the ark (1 Peter 3:20).' },
    { n: 9, text: 'Nine fruits of the Spirit: love, joy, peace, longsuffering, gentleness, goodness, faith, meekness, temperance (Galatians 5:22-23).' },
    { n: 12, text: 'Twelve tribes of Israel, and twelve apostles (Matthew 10:2).' },
    { n: 40, text: 'Forty days and forty nights of rain (Genesis 7:12).' }
  ];

  function shape(size) { return SIZES[size]; }

  // Count solutions (stopping at `limit`), filling `grid` in place when one is found.
  function solve(grid, size, limit, rng) {
    const { br, bc } = shape(size), N = size * size, full = (1 << (size + 1)) - 2;
    const rows = new Array(size).fill(0), cols = new Array(size).fill(0), boxes = new Array(size).fill(0);
    const boxOf = i => Math.floor(Math.floor(i / size) / br) * (size / bc) + Math.floor((i % size) / bc);
    for (let i = 0; i < N; i++) {
      const v = grid[i];
      if (!v) continue;
      const bit = 1 << v, r = Math.floor(i / size), c = i % size, b = boxOf(i);
      if ((rows[r] | cols[c] | boxes[b]) & bit) return 0;
      rows[r] |= bit; cols[c] |= bit; boxes[b] |= bit;
    }
    let count = 0;
    const work = grid.slice();
    function rec() {
      let best = -1, bestMask = 0, bestN = 99;
      for (let i = 0; i < N; i++) {
        if (work[i]) continue;
        const m = full & ~(rows[Math.floor(i / size)] | cols[i % size] | boxes[boxOf(i)]);
        let n = 0; for (let x = m; x; x &= x - 1) n++;
        if (n < bestN) { best = i; bestMask = m; bestN = n; if (n <= 1) break; }
      }
      if (best < 0) { count++; if (count === 1) for (let i = 0; i < N; i++) grid[i] = work[i]; return count >= limit; }
      if (!bestN) return false;
      const vals = [];
      for (let v = 1; v <= size; v++) if (bestMask & (1 << v)) vals.push(v);
      if (rng) for (let i = vals.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [vals[i], vals[j]] = [vals[j], vals[i]]; }
      const r = Math.floor(best / size), c = best % size, b = boxOf(best);
      for (const v of vals) {
        const bit = 1 << v;
        work[best] = v; rows[r] |= bit; cols[c] |= bit; boxes[b] |= bit;
        if (rec()) return true;
        work[best] = 0; rows[r] &= ~bit; cols[c] &= ~bit; boxes[b] &= ~bit;
      }
      return false;
    }
    rec();
    return count;
  }

  // A new puzzle: { size, puzzle, solution } where puzzle has 0 for blanks and one solution.
  function generate(level, rng) {
    rng = rng || Math.random;
    const L = LEVELS[level] || LEVELS.classic, size = L.size, N = size * size;
    const solution = new Array(N).fill(0);
    solve(solution, size, 1, rng);
    const puzzle = solution.slice();
    const order = Array.from({ length: N }, (_, i) => i);
    for (let i = N - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [order[i], order[j]] = [order[j], order[i]]; }
    let givens = N;
    for (const i of order) {
      if (givens <= L.givens) break;
      const keep = puzzle[i];
      puzzle[i] = 0;
      if (solve(puzzle.slice(), size, 2) !== 1) puzzle[i] = keep;
      else givens--;
    }
    return { level, size, puzzle, solution };
  }

  // Indices of cells whose value clashes with another in its row, column or box.
  function conflicts(values, size) {
    const { br, bc } = shape(size), bad = new Set();
    const groups = [];
    for (let r = 0; r < size; r++) groups.push(Array.from({ length: size }, (_, c) => r * size + c));
    for (let c = 0; c < size; c++) groups.push(Array.from({ length: size }, (_, r) => r * size + c));
    for (let b = 0; b < size; b++) {
      const r0 = Math.floor(b / (size / bc)) * br, c0 = (b % (size / bc)) * bc, g = [];
      for (let r = 0; r < br; r++) for (let c = 0; c < bc; c++) g.push((r0 + r) * size + c0 + c);
      groups.push(g);
    }
    groups.forEach(g => {
      const seen = {};
      g.forEach(i => { const v = values[i]; if (!v) return; if (seen[v] != null) { bad.add(i); bad.add(seen[v]); } else seen[v] = i; });
    });
    return bad;
  }

  function score(level, seconds, hints, mistakes) {
    const L = LEVELS[level] || LEVELS.classic;
    return Math.max(50, L.base + Math.max(0, (L.size === 6 ? 300 : 900) - Math.floor(seconds)) - hints * 60 - mistakes * 25);
  }

  return { SIZES, LEVELS, SYMBOLS, FACTS, shape, solve, generate, conflicts, score };
})();

GameRegistry.register({
  id: 'sudoku',
  title: 'Sudoku',
  sub: 'Numbers, Bible-themed',
  mount(container) {
    const S = SudokuLogic;
    const SAVE_KEY = 'codebible.sudoku.v1';
    const store = {
      get() { try { return JSON.parse(localStorage.getItem(SAVE_KEY) || 'null'); } catch (e) { return null; } },
      set(v) { try { localStorage.setItem(SAVE_KEY, JSON.stringify(v)); } catch (e) { /* storage full or blocked */ } },
      clear() { try { localStorage.removeItem(SAVE_KEY); } catch (e) { /* fine */ } }
    };

    const root = document.createElement('div');
    root.className = 'sdk';
    root.innerHTML = `
      <div class="sdk-options">
        <div class="segmented sdk-levels" role="group" aria-label="Puzzle size">
          ${Object.keys(S.LEVELS).map(k => `<button type="button" class="seg-btn" data-level="${k}">${S.LEVELS[k].label}</button>`).join('')}
        </div>
        <div class="segmented sdk-modes" role="group" aria-label="Show as">
          <button type="button" class="seg-btn" data-mode="numbers">1 2 3</button>
          <button type="button" class="seg-btn" data-mode="symbols">\u{1F54A}️ \u{1F308} \u{1F35E}</button>
        </div>
      </div>
      <div class="arcade-hud-bar sdk-hud"><span class="sdk-time">0:00</span><span class="sdk-status"></span></div>
      <div class="sdk-board" role="grid" aria-label="Sudoku board"></div>
      <div class="sdk-pad" aria-label="Numbers"></div>
      <div class="sdk-actions">
        <button type="button" class="arcade-tool" data-act="notes">✏️ Notes<small>off</small></button>
        <button type="button" class="arcade-tool" data-act="erase">⌫ Erase<small>clear cell</small></button>
        <button type="button" class="arcade-tool" data-act="undo">↶ Undo<small>last move</small></button>
        <button type="button" class="arcade-tool" data-act="hint">\u{1F4A1} Hint<small>−60</small></button>
      </div>
      <p class="hint sdk-help">Tap a square, then a number. Every row, column and box holds each one once. Keys: 1–9, arrows, Backspace, N for notes.</p>`;
    container.appendChild(root);
    const boardEl = root.querySelector('.sdk-board'), padEl = root.querySelector('.sdk-pad');
    const timeEl = root.querySelector('.sdk-time'), statusEl = root.querySelector('.sdk-status');

    let game, values, notes, sel, notesMode = false, history = [], hints = 0, mistakes = 0, seconds = 0, done = false, overlay = null;
    let mode = (store.get() || {}).mode || 'numbers';
    let level = (store.get() || {}).level || 'gentle';
    let cells = [], padBtns = [];

    function label(v) {
      if (!v) return '';
      return mode === 'symbols' ? S.SYMBOLS[v - 1].e : String(v);
    }
    function aria(v) { return mode === 'symbols' ? S.SYMBOLS[v - 1].name : String(v); }

    function persist() {
      if (done) { store.set({ mode, level }); return; }
      store.set({ mode, level, game, values, notes: notes.map(n => [...n]), hints, mistakes, seconds });
    }

    function newGame(lv) {
      level = lv || level;
      game = S.generate(level);
      values = game.puzzle.slice();
      notes = values.map(() => new Set());
      history = []; hints = 0; mistakes = 0; seconds = 0; done = false;
      sel = values.findIndex(v => !v);
      if (overlay) { overlay.remove(); overlay = null; }
      build();
      persist();
    }

    function resume(saved) {
      game = saved.game; level = saved.level; values = saved.values;
      notes = saved.notes.map(n => new Set(n));
      hints = saved.hints || 0; mistakes = saved.mistakes || 0; seconds = saved.seconds || 0;
      history = []; done = false;
      sel = values.findIndex(v => !v);
      build();
    }

    function build() {
      const size = game.size, { br, bc } = S.shape(size);
      boardEl.style.setProperty('--n', size);
      boardEl.className = 'sdk-board sdk-' + size + (mode === 'symbols' ? ' sdk-symbols' : '');
      boardEl.innerHTML = '';
      cells = [];
      for (let i = 0; i < size * size; i++) {
        const r = Math.floor(i / size), c = i % size;
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'sdk-cell';
        if (c % bc === bc - 1 && c < size - 1) b.classList.add('bx-r');
        if (r % br === br - 1 && r < size - 1) b.classList.add('bx-b');
        if (game.puzzle[i]) b.classList.add('given');
        b.dataset.i = i;
        b.setAttribute('role', 'gridcell');
        b.addEventListener('pointerdown', e => { e.preventDefault(); select(i); });
        b.addEventListener('click', e => { if (e.detail === 0) select(i); });
        boardEl.appendChild(b);
        cells.push(b);
      }
      padEl.innerHTML = '';
      padEl.style.setProperty('--n', size);
      padBtns = [];
      for (let v = 1; v <= size; v++) {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'sdk-key' + (mode === 'symbols' ? ' sym' : '');
        b.dataset.v = v;
        b.innerHTML = `<span>${label(v)}</span><small></small>`;
        b.setAttribute('aria-label', 'Enter ' + aria(v));
        b.addEventListener('pointerdown', e => { e.preventDefault(); enter(v); });
        b.addEventListener('click', e => { if (e.detail === 0) enter(v); });
        padEl.appendChild(b);
        padBtns.push(b);
      }
      root.querySelectorAll('[data-level]').forEach(b => b.classList.toggle('active', b.dataset.level === level));
      root.querySelectorAll('[data-mode]').forEach(b => b.classList.toggle('active', b.dataset.mode === mode));
      render();
    }

    function render() {
      const size = game.size, { br, bc } = S.shape(size);
      const bad = S.conflicts(values, size);
      const sr = sel >= 0 ? Math.floor(sel / size) : -1, sc = sel >= 0 ? sel % size : -1;
      const sb = sel >= 0 ? Math.floor(sr / br) * br * 100 + Math.floor(sc / bc) : -1;
      const sv = sel >= 0 ? values[sel] : 0;
      cells.forEach((b, i) => {
        const r = Math.floor(i / size), c = i % size, v = values[i];
        const peer = sel >= 0 && (r === sr || c === sc || Math.floor(r / br) * br * 100 + Math.floor(c / bc) === sb);
        b.classList.toggle('sel', i === sel);
        b.classList.toggle('peer', peer && i !== sel);
        b.classList.toggle('same', !!sv && v === sv && i !== sel);
        b.classList.toggle('bad', bad.has(i) || (!!v && !game.puzzle[i] && v !== game.solution[i]));
        if (v) {
          b.innerHTML = `<span class="sdk-v">${label(v)}</span>`;
          b.setAttribute('aria-label', `Row ${r + 1}, column ${c + 1}: ${aria(v)}`);
        } else if (notes[i].size) {
          b.innerHTML = `<span class="sdk-notes" style="--n:${size}">${Array.from({ length: size }, (_, k) => `<i>${notes[i].has(k + 1) ? label(k + 1) : ''}</i>`).join('')}</span>`;
          b.setAttribute('aria-label', `Row ${r + 1}, column ${c + 1}: empty, notes ${[...notes[i]].map(aria).join(' ')}`);
        } else {
          b.innerHTML = '';
          b.setAttribute('aria-label', `Row ${r + 1}, column ${c + 1}: empty`);
        }
      });
      // how many of each number are still to place
      padBtns.forEach(b => {
        const v = +b.dataset.v, left = size - values.filter((x, i) => x === v && x === game.solution[i]).length;
        b.querySelector('small').textContent = left > 0 ? left : '✓';
        b.classList.toggle('used', left <= 0);
      });
      root.querySelector('[data-act="notes"]').classList.toggle('active', notesMode);
      root.querySelector('[data-act="notes"] small').textContent = notesMode ? 'on' : 'off';
      root.querySelector('[data-act="hint"] small').textContent = hints ? hints + ' used' : '−60';
      const filled = values.filter(Boolean).length;
      statusEl.textContent = done ? 'Solved!' : `${S.LEVELS[level].label} • ${filled}/${size * size}` + (mistakes ? ` • ${mistakes} slip${mistakes === 1 ? '' : 's'}` : '');
    }

    function select(i) { if (done) return; sel = i; render(); }

    function enter(v) {
      if (done || sel < 0 || game.puzzle[sel]) return;
      if (notesMode && !values[sel]) {
        history.push({ i: sel, v: values[sel], n: new Set(notes[sel]) });
        if (notes[sel].has(v)) notes[sel].delete(v); else notes[sel].add(v);
      } else {
        if (values[sel] === v) return;
        history.push({ i: sel, v: values[sel], n: new Set(notes[sel]) });
        values[sel] = v;
        notes[sel].clear();
        if (v !== game.solution[sel]) mistakes++;
        else clearNotes(sel, v);
        pop(sel);
      }
      render(); persist(); checkDone();
    }

    function clearNotes(i, v) {                                   // a placed number tidies its peers' notes
      const size = game.size, { br, bc } = S.shape(size), r = Math.floor(i / size), c = i % size;
      notes.forEach((n, j) => {
        const rj = Math.floor(j / size), cj = j % size;
        if (rj === r || cj === c || (Math.floor(rj / br) === Math.floor(r / br) && Math.floor(cj / bc) === Math.floor(c / bc))) n.delete(v);
      });
    }

    function pop(i) { const b = cells[i]; b.classList.remove('pop'); void b.offsetWidth; b.classList.add('pop'); }

    function erase() {
      if (done || sel < 0 || game.puzzle[sel] || (!values[sel] && !notes[sel].size)) return;
      history.push({ i: sel, v: values[sel], n: new Set(notes[sel]) });
      values[sel] = 0; notes[sel].clear();
      render(); persist();
    }

    function undo() {
      if (done || !history.length) return;
      const h = history.pop();
      values[h.i] = h.v; notes[h.i] = h.n; sel = h.i;
      render(); persist();
    }

    function hint() {
      if (done) return;
      let i = sel >= 0 && !game.puzzle[sel] && values[sel] !== game.solution[sel] ? sel : -1;
      if (i < 0) i = values.findIndex((v, k) => v !== game.solution[k]);
      if (i < 0) return;
      history.push({ i, v: values[i], n: new Set(notes[i]) });
      values[i] = game.solution[i]; notes[i].clear(); clearNotes(i, values[i]);
      hints++; sel = i; pop(i);
      render(); persist(); checkDone();
    }

    function checkDone() {
      if (values.some((v, i) => v !== game.solution[i])) return;
      done = true;
      const pts = S.score(level, seconds, hints, mistakes);
      const isNewBest = ArcadeUtil.saveScore('sudoku', pts);
      const fact = S.FACTS[Math.floor(Math.random() * S.FACTS.length)];
      const m = Math.floor(seconds / 60), sec = String(Math.floor(seconds % 60)).padStart(2, '0');
      render(); persist();
      cells.forEach((b, i) => setTimeout(() => b.classList.add('win'), (Math.floor(i / game.size) + (i % game.size)) * 35));
      setTimeout(() => {
        overlay = ArcadeUtil.showResult(root, {
          game: 'Sudoku • ' + S.LEVELS[level].label, score: pts, scoreLabel: 'pts', isNewBest, best: ArcadeUtil.bestScore('sudoku'),
          title: `Solved in ${m}:${sec}`,
          text: `${hints} hint${hints === 1 ? '' : 's'}, ${mistakes} slip${mistakes === 1 ? '' : 's'}.`,
          verse: `${fact.n} — ${fact.text}`,
          button: 'New puzzle', onRestart: () => newGame(),
          celebrate: 'confetti'
        });
      }, game.size * 70 + 200);
    }

    // ---- wiring ----
    root.querySelectorAll('[data-level]').forEach(b => b.addEventListener('click', () => {
      if (b.dataset.level === level && !done) return;
      const busy = !done && values.some((v, i) => v && !game.puzzle[i]);
      if (busy && typeof confirm === 'function' && !confirm('Start a new ' + S.LEVELS[b.dataset.level].label + ' puzzle? This one will be lost.')) return;
      newGame(b.dataset.level);
    }));
    root.querySelectorAll('[data-mode]').forEach(b => b.addEventListener('click', () => { mode = b.dataset.mode; build(); persist(); }));
    root.querySelector('[data-act="notes"]').addEventListener('click', () => { notesMode = !notesMode; render(); });
    root.querySelector('[data-act="erase"]').addEventListener('click', erase);
    root.querySelector('[data-act="undo"]').addEventListener('click', undo);
    root.querySelector('[data-act="hint"]').addEventListener('click', hint);

    function onKey(e) {
      if (ArcadeUtil.typingInField(e) || done || !game) return;
      const size = game.size;
      if (/^[1-9]$/.test(e.key) && +e.key <= size) { e.preventDefault(); enter(+e.key); return; }
      if (e.key === 'Backspace' || e.key === 'Delete' || e.key === '0') { e.preventDefault(); erase(); return; }
      if (e.key === 'n' || e.key === 'N') { notesMode = !notesMode; render(); return; }
      if ((e.key === 'z' || e.key === 'Z') && (e.ctrlKey || e.metaKey)) { e.preventDefault(); undo(); return; }
      const mv = { ArrowUp: -size, ArrowDown: size, ArrowLeft: -1, ArrowRight: 1 }[e.key];
      if (mv) {
        e.preventDefault();
        const r = Math.floor(sel / size), c = sel % size;
        if (e.key === 'ArrowUp') sel = ((r - 1 + size) % size) * size + c;
        else if (e.key === 'ArrowDown') sel = ((r + 1) % size) * size + c;
        else if (e.key === 'ArrowLeft') sel = r * size + (c - 1 + size) % size;
        else sel = r * size + (c + 1) % size;
        render();
      }
    }
    window.addEventListener('keydown', onKey);

    const timer = setInterval(() => {
      if (done || document.hidden || !game) return;
      seconds++;
      timeEl.textContent = '⏱ ' + Math.floor(seconds / 60) + ':' + String(seconds % 60).padStart(2, '0');
      if (seconds % 5 === 0) persist();
    }, 1000);

    const saved = store.get();
    if (saved && saved.game && saved.values && saved.values.some((v, i) => v !== saved.game.solution[i])) resume(saved);
    else newGame();
    timeEl.textContent = '⏱ ' + Math.floor(seconds / 60) + ':' + String(seconds % 60).padStart(2, '0');

    return {
      unmount() { clearInterval(timer); window.removeEventListener('keydown', onKey); persist(); },
      _game: () => ({ game, values, level, done, hints, mistakes }),
      _enter: (i, v) => { sel = i; enter(v); },
      _newGame: lv => newGame(lv)
    };
  }
});
