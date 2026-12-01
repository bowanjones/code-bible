// games.js
// Rendering + interaction logic for the two game types: matching pairs and quizzes.
// These are pure-ish UI functions — they take data in, return/mutate DOM, and report
// results back via callbacks rather than reaching into app state directly.

function shuffle(arr) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function escapeAttr(s) {
  return String(s).replace(/"/g, '&quot;');
}

// Drag and drop that works the same with a finger (iPhone, iPad, Android) or a mouse, using
// pointer events. A quick press that doesn't move is left alone, so the element's normal tap
// or click still works: every game that uses this can be played by tapping OR dragging.
//   el       the thing to drag
//   opts.targets()      the elements it can be dropped on
//   opts.onDrop(target) called with the target it was let go over
//   opts.canDrag()      optional: return false to ignore (say, once it's matched)
function enableDragDrop(el, opts) {
  const THRESHOLD = 8;        // px a press has to move before it counts as a drag
  const EDGE = 70;            // px from the top/bottom of the screen where dragging scrolls the page
  let press = null;           // { id, x, y, type } while a finger or button is down
  let ghost = null, over = null, offX = 0, offY = 0, last = null, raf = 0;

  const targetsNow = () => opts.targets().filter(t => t !== el && t.isConnected);
  // The drop target: whatever is under the finger, or else the target the dragged card
  // overlaps most (so letting go just beside a box, or between two, still lands it).
  const targetAt = (x, y) => {
    const list = targetsNow();
    const hit = document.elementFromPoint(x, y);
    const direct = hit && list.find(t => t === hit || t.contains(hit));
    if (direct) return direct;
    if (!ghost) return null;
    const g = ghost.getBoundingClientRect();
    let best = null, bestArea = g.width * g.height * 0.25;
    list.forEach(t => {
      const r = t.getBoundingClientRect();
      const w = Math.min(g.right, r.right) - Math.max(g.left, r.left);
      const h = Math.min(g.bottom, r.bottom) - Math.max(g.top, r.top);
      if (w > 0 && h > 0 && w * h > bestArea) { best = t; bestArea = w * h; }
    });
    return best;
  };
  const setOver = t => {
    if (over === t) return;
    if (over) over.classList.remove('drop-hover');
    over = t;
    if (over) over.classList.add('drop-hover');
  };
  const nearEdgeScroll = () => {
    if (!ghost || !last) return 0;
    const bottomLimit = window.innerHeight - (document.querySelector('.bottom-nav') ? 84 : 0);
    if (last.y < EDGE) return -Math.ceil((EDGE - last.y) / 6);
    if (last.y > bottomLimit - EDGE) return Math.ceil((last.y - (bottomLimit - EDGE)) / 6);
    return 0;
  };
  // One frame: move the card, light up the target, scroll if near the top or bottom.
  const frame = () => {
    raf = 0;
    if (!ghost || !last) return;
    ghost.style.transform = `translate(${last.x - offX}px, ${last.y - offY}px)`;
    const dy = nearEdgeScroll();
    if (dy) window.scrollBy(0, dy);
    setOver(targetAt(last.x, last.y));
    if (dy) raf = requestAnimationFrame(frame);
  };
  const schedule = () => { if (!raf) raf = requestAnimationFrame(frame); };

  const begin = () => {
    const r = el.getBoundingClientRect();
    offX = Math.min(press.x - r.left, r.width); offY = Math.min(press.y - r.top, r.height);
    ghost = el.cloneNode(true);
    ghost.removeAttribute('id');
    ghost.classList.remove('selected', 'drop-hover');
    ghost.classList.add('drag-ghost');
    ghost.setAttribute('aria-hidden', 'true');
    ghost.style.width = r.width + 'px';
    ghost.style.height = r.height + 'px';
    document.body.appendChild(ghost);
    el.classList.add('dragging');
    document.body.classList.add('is-dragging');
  };
  const stopListening = () => {
    window.removeEventListener('pointermove', onMove, true);
    window.removeEventListener('pointerup', onUp, true);
    window.removeEventListener('pointercancel', onCancel, true);
    window.removeEventListener('blur', onCancel);
    document.removeEventListener('visibilitychange', onCancel);
  };
  const cleanup = () => {
    stopListening();
    if (raf) cancelAnimationFrame(raf);
    raf = 0;
    if (ghost) ghost.remove();
    ghost = null;
    setOver(null);
    el.classList.remove('dragging');
    document.body.classList.remove('is-dragging');
    press = null; last = null;
  };

  function onMove(e) {
    if (!press || e.pointerId !== press.id) return;
    // A mouse whose button is no longer down (released outside the window, say): stop.
    if (press.type === 'mouse' && e.buttons === 0) { onCancel(); return; }
    last = { x: e.clientX, y: e.clientY };
    if (!ghost) {
      if (Math.hypot(last.x - press.x, last.y - press.y) < THRESHOLD) return;
      begin();
    }
    e.preventDefault();
    schedule();
  }
  function onUp(e) {
    if (!press || e.pointerId !== press.id) return;
    if (!ghost) { cleanup(); return; }              // just a tap: the click that follows handles it
    last = { x: e.clientX, y: e.clientY };
    const t = targetAt(last.x, last.y);
    cleanup();
    // The browser may send a click after this; swallow it so a drop isn't also a tap.
    const swallow = ev => { ev.stopPropagation(); ev.preventDefault(); };
    el.addEventListener('click', swallow, { capture: true, once: true });
    setTimeout(() => el.removeEventListener('click', swallow, { capture: true }), 80);
    if (t) opts.onDrop(t);
  }
  function onCancel() { cleanup(); }

  el.classList.add('draggable');
  el.addEventListener('pointerdown', e => {
    if (e.button > 0 || press || (opts.canDrag && !opts.canDrag())) return;
    if (e.pointerType === 'mouse') e.preventDefault();   // no text selection or native image drag
    press = { id: e.pointerId, x: e.clientX, y: e.clientY, type: e.pointerType };
    // Listen on the whole window, so a quick flick off the card, or letting go anywhere,
    // is always seen and nothing is left hanging.
    window.addEventListener('pointermove', onMove, { capture: true, passive: false });
    window.addEventListener('pointerup', onUp, true);
    window.addEventListener('pointercancel', onCancel, true);
    window.addEventListener('blur', onCancel);
    document.addEventListener('visibilitychange', onCancel);
  });
  el.addEventListener('dragstart', e => e.preventDefault());
}

function renderMatchingHTML(matching, domId) {
  const left = matching.pairs.map(p => p[0]);
  const right = shuffle(matching.pairs.map(p => p[1]));
  return `
    <p style="font-size:13px; color:var(--ink-soft); margin:0 0 4px;">${matching.prompt}</p>
    <p class="hint match-howto" style="margin:0 0 10px;">Drag an item onto its match, or tap one and then the other.</p>
    <div class="match-grid" id="${domId}">
      <div class="match-col">${left.map(t => `<div class="match-item" data-side="left" data-val="${escapeAttr(t)}">${t}</div>`).join('')}</div>
      <div class="match-col">${right.map(t => `<div class="match-item" data-side="right" data-val="${escapeAttr(t)}">${t}</div>`).join('')}</div>
    </div>`;
}

// Tap one item and then its partner (either side first), or drag one onto the other.
function bindMatching(domId, matching) {
  const grid = document.getElementById(domId);
  let selected = null;
  const items = () => Array.from(grid.querySelectorAll('.match-item'));

  function tryPair(a, b) {
    if (a.dataset.side === b.dataset.side) return;
    const left = a.dataset.side === 'left' ? a : b, right = left === a ? b : a;
    const correctPair = matching.pairs.find(p => p[0] === left.dataset.val);
    grid.querySelectorAll('.match-item.selected').forEach(el => el.classList.remove('selected'));
    selected = null;
    if (correctPair && correctPair[1] === right.dataset.val) {
      left.classList.add('matched', 'just-matched');
      right.classList.add('matched', 'just-matched');
      if (grid.querySelectorAll('.match-item:not(.matched)').length === 0) {
        grid.classList.add('all-matched');
        if (typeof Celebrate !== 'undefined' && Celebrate.effect) Celebrate.effect('confetti');
      }
    } else {
      [left, right].forEach(el => el.classList.add('wrong'));
      setTimeout(() => [left, right].forEach(el => el.classList.remove('wrong')), 500);
    }
  }

  items().forEach(item => {
    item.setAttribute('role', 'button');
    item.tabIndex = 0;
    item.onclick = () => {
      if (item.classList.contains('matched')) return;
      if (selected && selected !== item && selected.dataset.side !== item.dataset.side) { tryPair(selected, item); return; }
      grid.querySelectorAll('.match-item.selected').forEach(el => el.classList.remove('selected'));
      if (selected === item) { selected = null; return; }
      item.classList.add('selected');
      selected = item;
    };
    item.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); item.click(); } };
    enableDragDrop(item, {
      canDrag: () => !item.classList.contains('matched'),
      targets: () => items().filter(t => t.dataset.side !== item.dataset.side && !t.classList.contains('matched')),
      onDrop: target => tryPair(item, target)
    });
  });
}

// ---------- Shared look for the puzzle games ----------
// A progress bar with a running score and streak, a feedback line, and an end-of-round card
// with stars and the best score. Quiz, Fill in the Blank, Rebuild the Verse, Unscramble and
// Memory Match all use it, so they feel like one set.
const PuzzleKit = {
  // A header: "3 of 10" with a bar, plus score and streak. Returns { el, set(i, n, label), score(text), streak(n) }.
  header() {
    const el = document.createElement('div');
    el.className = 'pk-head';
    el.innerHTML = `<div class="pk-row"><span class="pk-count"></span><span class="pk-stats"><span class="pk-streak" hidden></span><span class="pk-score"></span></span></div>
      <div class="pk-bar" role="progressbar" aria-valuemin="0"><div class="pk-fill"></div></div>`;
    const fill = el.querySelector('.pk-fill'), bar = el.querySelector('.pk-bar');
    return {
      el,
      set(i, n, label) {
        el.querySelector('.pk-count').textContent = (label || '') + Math.min(i + 1, n) + ' of ' + n;
        bar.setAttribute('aria-valuemax', n); bar.setAttribute('aria-valuenow', i);
        fill.style.width = (n ? Math.min(100, i / n * 100) : 0) + '%';
      },
      score(text) { el.querySelector('.pk-score').textContent = text; },
      streak(n) {
        const s = el.querySelector('.pk-streak');
        s.hidden = n < 2;
        s.textContent = '\u{1F525} ' + n + ' in a row';
        if (n >= 2) { s.classList.remove('pk-bump'); void s.offsetWidth; s.classList.add('pk-bump'); }
      }
    };
  },

  // A line under the puzzle for "Correct!" / "Not quite". kind: 'good' | 'bad' | 'info'.
  say(el, text, kind) {
    el.textContent = text;
    el.className = 'pk-say' + (kind ? ' ' + kind : '');
  },

  stars(score, total) {
    const k = total ? score / total : 0;
    return k >= 0.9 ? 3 : k >= 0.6 ? 2 : k > 0 ? 1 : 0;
  },

  // The end of a round. opts: { id, score, total, label, note, onAgain, againLabel, points }
  // `points` (if given) is what gets saved as the high score; otherwise `score` is.
  endCard(opts) {
    const pts = opts.points != null ? opts.points : opts.score;
    const isNewBest = opts.id && typeof Storage !== 'undefined' && Storage.saveHighScore ? !!Storage.saveHighScore(opts.id, pts) : false;
    const best = opts.id && typeof Storage !== 'undefined' && Storage.getHighScore ? Storage.getHighScore(opts.id) : 0;
    const n = opts.stars != null ? opts.stars : PuzzleKit.stars(opts.score, opts.total);
    const el = document.createElement('div');
    el.className = 'quiz-box quiz-result pk-end';
    const msg = n === 3 ? 'Wonderful!' : n === 2 ? 'Well done!' : n === 1 ? 'Good start — keep going!' : 'Have another go!';
    el.innerHTML = `
      <div class="pk-kicker">${opts.label || 'Your score'}</div>
      <div class="pk-stars" aria-label="${n} of 3 stars">${[0, 1, 2].map(i => `<span class="pk-star${i < n ? ' on' : ''}" style="animation-delay:${0.12 + i * 0.15}s">★</span>`).join('')}</div>
      <div class="score">${opts.scoreText || opts.score + ' / ' + opts.total}</div>
      <p class="pk-msg">${msg}</p>
      ${opts.points != null ? `<p class="hint" style="margin:0;">${opts.points} points</p>` : ''}
      ${isNewBest && pts > 0 ? '<p class="pk-best new">⭐ New best!</p>' : best ? `<p class="pk-best">Best: ${best}</p>` : ''}
      ${opts.note ? `<p class="hint">${opts.note}</p>` : ''}`;
    if (opts.onAgain) el.appendChild(ArcadeUtil.makeOverlayButton(opts.againLabel || 'Play again', opts.onAgain));
    if (n === 3 && typeof Celebrate !== 'undefined' && Celebrate.effect) { try { Celebrate.effect('confetti'); } catch (e) { /* decorative */ } }
    return el;
  },

  // Number keys 1-9 press the matching option button inside `root` (multiple-choice games).
  // Returns a function that removes the listener.
  numberKeys(root, selector) {
    const onKey = e => {
      if (!root.isConnected) return;
      const t = e.target;
      if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return;
      if (!/^[1-9]$/.test(e.key) || e.ctrlKey || e.metaKey || e.altKey) return;
      const btn = root.querySelectorAll(selector)[+e.key - 1];
      if (btn && !btn.disabled) { e.preventDefault(); btn.click(); }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }
};

// Quiz: renders one question at a time into `mountEl`, tracks score, calls onDone(score) at the end.
//   opts.id: save the result as this game's high score. opts.onAgain: show a "Play again" button.
function runQuiz(mountEl, quiz, onDone, opts) {
  opts = opts || {};
  let i = 0, score = 0, streak = 0;
  // Number keys only for a quiz that owns the screen (the Library game), not one inside a chapter page.
  const unkeys = opts.id ? PuzzleKit.numberKeys(mountEl, '.quiz-opt') : () => {};

  function renderQ() {
    if (i >= quiz.length) {
      unkeys();
      mountEl.innerHTML = '';
      mountEl.appendChild(PuzzleKit.endCard({ id: opts.id, score, total: quiz.length, label: opts.label || 'Your score', onAgain: opts.onAgain }));
      if (onDone) onDone(score);
      return;
    }
    const q = quiz[i];
    const head = PuzzleKit.header();
    head.set(i, quiz.length, 'Question ');
    head.score(score + ' correct');
    head.streak(streak);
    mountEl.innerHTML = '';
    const box = document.createElement('div');
    box.className = 'quiz-box pk-card';
    box.innerHTML = `
      <p class="quiz-q">${q.q}</p>
      ${q.options.map((opt, oi) => `<button class="quiz-opt" data-i="${oi}">${opts.id ? `<span class="pk-key" aria-hidden="true">${oi + 1}</span>` : ''}<span>${opt}</span></button>`).join('')}
      <p class="pk-say" aria-live="polite"></p>`;
    box.prepend(head.el);
    mountEl.appendChild(box);
    const say = box.querySelector('.pk-say');
    box.querySelectorAll('.quiz-opt').forEach(btn => {
      btn.onclick = () => {
        const oi = parseInt(btn.dataset.i, 10);
        box.querySelectorAll('.quiz-opt').forEach((b, idx) => {
          b.disabled = true;
          if (idx === q.answer) b.classList.add('correct');
          else if (idx === oi) b.classList.add('incorrect');
        });
        if (oi === q.answer) { score++; streak++; PuzzleKit.say(say, streak >= 3 ? `Correct! ${streak} in a row` : 'Correct!', 'good'); }
        else { streak = 0; PuzzleKit.say(say, 'The answer: ' + q.options[q.answer], 'bad'); }
        head.set(i + 1, quiz.length, 'Question ');
        head.score(score + ' correct');
        head.streak(streak);
        setTimeout(() => { i++; if (mountEl.isConnected) renderQ(); else unkeys(); }, oi === q.answer ? 800 : 1500);
      };
    });
  }
  renderQ();
}

// ---------- Library-wide Matching & Quiz ----------
// Chapter game packs (imported via a chapter's Game tab — see app.js
// renderDetail) each hold a few matching sections and a quiz. Rather than
// requiring a bespoke pack for every single chapter (impractical — there
// are thousands of chapters), these two pull together whatever packs
// actually exist into one shared pool, with a toggle for "only chapters
// I've read" vs "everything imported so far."
function gameDataChapterKeys(scope) {
  return Object.keys(Storage.allPacks()).filter(k => scope === 'all' || Storage.state.progress[k]);
}

function emptyPoolMessage(scope, kind) {
  const scopeNote = scope === 'read' ? " from chapters you've read" : '';
  return `<p class="hint">No ${kind} available yet${scopeNote}. Switch to "All chapters," or import a game pack from a chapter's Game tab in the Bible tab."</p>`;
}

GameRegistry.register({
  id: 'matching',
  title: 'Matching',
  sub: 'Match pairs pulled from the chapter game packs',
  mount(container) {
    let scope = 'read';
    const wrap = document.createElement('div');
    container.appendChild(wrap);

    function pool() {
      const pairs = [];
      const packs = Storage.allPacks();
      gameDataChapterKeys(scope).forEach(k => {
        (packs[k].sections || []).forEach(sec => {
          (sec.matching.pairs || []).forEach(p => pairs.push(p));
        });
      });
      return pairs;
    }

    function render() {
      const pairs = pool();
      wrap.innerHTML = `<div class="segmented" id="matchScopeTabs" style="margin-bottom:14px;">
        <button class="seg-btn${scope === 'read' ? ' active' : ''}" data-scope="read">Read chapters</button>
        <button class="seg-btn${scope === 'all' ? ' active' : ''}" data-scope="all">All chapters</button>
      </div>`;
      if (pairs.length < 2) {
        wrap.innerHTML += emptyPoolMessage(scope, 'matching pairs');
      } else {
        const chosen = shuffle(pairs).slice(0, Math.min(8, pairs.length));
        const matching = { prompt: 'Match each item on the left with its partner on the right.', pairs: chosen };
        wrap.innerHTML += renderMatchingHTML(matching, 'libMatchGrid') +
          '<button class="secondary-btn" id="matchReshuffle" style="margin-top:14px;">New set</button>';
        bindMatching('libMatchGrid', matching);
        document.getElementById('matchReshuffle').onclick = render;
      }
      wrap.querySelectorAll('#matchScopeTabs .seg-btn').forEach(b => {
        b.onclick = () => { scope = b.dataset.scope; render(); };
      });
    }
    render();
    return { unmount() {} };
  }
});

GameRegistry.register({
  id: 'quiz',
  title: 'Quick Quiz',
  sub: "A mix of questions auto-built from everything you've read",
  mount(container) {
    const wrap = document.createElement('div');
    container.appendChild(wrap);

    function load() {
      wrap.innerHTML = '<p class="hint">Building your quiz&hellip;</p>';
      ChapterQuiz.generateAcrossRead(2, 6).then(qs => {
        if (!qs.length) {
          wrap.innerHTML = '<p class="hint">Read a chapter or two first \u2014 this quiz pulls its questions from what you\u2019ve actually read.</p>';
          return;
        }
        wrap.innerHTML = '';
        const mountEl = document.createElement('div');
        wrap.appendChild(mountEl);
        const retryBtn = document.createElement('button');
        retryBtn.type = 'button';
        retryBtn.className = 'secondary-btn';
        retryBtn.style.marginTop = '14px';
        retryBtn.textContent = 'New set';
        retryBtn.onclick = load;
        runQuiz(mountEl, qs.slice(0, Math.min(8, qs.length)), null, { id: 'quiz', label: 'Quick Quiz', onAgain: load });
        wrap.appendChild(retryBtn);
      }).catch(() => {
        wrap.innerHTML = '<p class="hint">Couldn\u2019t build a quiz right now \u2014 check your connection and try again.</p>';
      });
    }
    load();
    return { unmount() {} };
  }
});