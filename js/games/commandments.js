// commandments.js
// "The Ten Commandments": write them on the two tables of stone, then a quick quiz.
// “And God spake all these words” (Exodus 20:1). “He gave unto Moses ... two tables of
// testimony, tables of stone, written with the finger of God.” (Exodus 31:18)
//
// Part 1, the tablets: the ten commandments are shuffled below the two tables. Tap one (or drag
// it) and then tap its place, first to tenth, on the tablets. A wrong place shakes and gives a
// hint. Each one placed shows its words from Exodus 20.
// Part 2, which commandment? Everyday moments; tap the commandment each one is about, quickly
// for a speed bonus.
// (The Bible doesn't number the commandments; this game uses one common way of counting them,
// five on each table.)
//
// CommandmentsLogic (no DOM) is tested in Node (tests/unit/commandments.test.js).

const CommandmentsLogic = (() => {
  const LIST = [
    { n: 1, short: 'No other gods', kjv: 'Thou shalt have no other gods before me.', ref: 'Exodus 20:3' },
    { n: 2, short: 'No graven images', kjv: 'Thou shalt not make unto thee any graven image.', ref: 'Exodus 20:4' },
    { n: 3, short: 'Don’t take God’s name in vain', kjv: 'Thou shalt not take the name of the LORD thy God in vain.', ref: 'Exodus 20:7' },
    { n: 4, short: 'Keep the sabbath holy', kjv: 'Remember the sabbath day, to keep it holy.', ref: 'Exodus 20:8' },
    { n: 5, short: 'Honour father and mother', kjv: 'Honour thy father and thy mother.', ref: 'Exodus 20:12' },
    { n: 6, short: 'Do not kill', kjv: 'Thou shalt not kill.', ref: 'Exodus 20:13' },
    { n: 7, short: 'Do not commit adultery', kjv: 'Thou shalt not commit adultery.', ref: 'Exodus 20:14' },
    { n: 8, short: 'Do not steal', kjv: 'Thou shalt not steal.', ref: 'Exodus 20:15' },
    { n: 9, short: 'Do not lie about others', kjv: 'Thou shalt not bear false witness against thy neighbour.', ref: 'Exodus 20:16' },
    { n: 10, short: 'Do not covet', kjv: 'Thou shalt not covet thy neighbour’s house.', ref: 'Exodus 20:17' }
  ];
  // Everyday moments for the quiz, each about one commandment.
  const MOMENTS = [
    { n: 1, text: 'Putting a game, money or a famous person ahead of God' },
    { n: 2, text: 'Making a statue to bow down to and worship' },
    { n: 3, text: 'Using God’s name as a careless word or a curse' },
    { n: 4, text: 'Setting aside a day to rest and to worship God' },
    { n: 5, text: 'Listening to your parents and treating them with respect' },
    { n: 6, text: 'Taking another person’s life' },
    { n: 7, text: 'Being faithful to your husband or wife' },
    { n: 8, text: 'Taking a friend’s headphones without asking' },
    { n: 9, text: 'Telling a lie that gets someone else in trouble' },
    { n: 10, text: 'Wishing you had your neighbour’s house and everything in it' },
    { n: 8, text: 'Keeping the extra change the shop gave you by mistake' },
    { n: 9, text: 'Spreading a rumour you know isn’t true' },
    { n: 10, text: 'Being jealous of everything your friend owns' },
    { n: 5, text: 'Helping your parents when they ask, without grumbling' },
    { n: 1, text: 'Trusting a lucky charm instead of trusting God' },
    { n: 4, text: 'Six days of work, and the seventh for rest' }
  ];
  const QUIZ = 8, QUESTION_TIME = 10;

  function shuffle(a, rng) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }

  function newState(rng) {
    rng = rng || Math.random;
    let bank = shuffle(LIST.map(c => c.n), rng);
    if (bank.every((n, i) => n === i + 1)) bank = bank.reverse();
    return { rng, phase: 'tablets', bank, placed: {}, mistakes: 0, quiz: [], qi: 0, correct: 0, score: 0, t: 0, qt: 0, over: false, answered: null };
  }

  // Put commandment n in place `slot` (1..10). Returns 'ok', 'wrong' or 'done'.
  function place(s, n, slot) {
    if (s.phase !== 'tablets' || s.placed[slot] || !s.bank.includes(n)) return null;
    if (n !== slot) { s.mistakes++; return 'wrong'; }
    s.placed[slot] = n;
    s.bank = s.bank.filter(x => x !== n);
    s.score += 50;
    if (!s.bank.length) { s.score += Math.max(0, 200 - s.mistakes * 25); startQuiz(s); return 'done'; }
    return 'ok';
  }

  function startQuiz(s) {
    s.phase = 'quiz';
    const picks = shuffle(MOMENTS, s.rng).slice(0, QUIZ);
    s.quiz = picks.map(m => {
      const others = shuffle(LIST.filter(c => c.n !== m.n), s.rng).slice(0, 3).map(c => c.n);
      return { text: m.text, answer: m.n, options: shuffle([m.n].concat(others), s.rng) };
    });
    s.qi = 0; s.qt = 0; s.answered = null;
  }

  // Answer the current question with commandment n. Returns 'right' or 'wrong'.
  function answer(s, n) {
    if (s.phase !== 'quiz' || s.answered) return null;
    const q = s.quiz[s.qi];
    const right = n === q.answer;
    s.answered = { n, right };
    if (right) { s.correct++; s.score += 100 + Math.max(0, Math.round((QUESTION_TIME - s.qt) * 10)); }
    return right ? 'right' : 'wrong';
  }

  function next(s) {
    if (s.phase !== 'quiz' || !s.answered) return false;
    s.qi++; s.qt = 0; s.answered = null;
    if (s.qi >= s.quiz.length) { s.phase = 'done'; s.over = true; }
    return true;
  }

  // Advance the clock; a question not answered in time counts as wrong. Events: 'timeout'.
  function step(s, dt) {
    const ev = [];
    s.t += dt;
    if (s.phase === 'quiz' && !s.answered) {
      s.qt += dt;
      if (s.qt >= QUESTION_TIME) { s.answered = { n: 0, right: false }; ev.push('timeout'); }
    }
    return ev;
  }

  const byN = n => LIST.find(c => c.n === n);
  return { LIST, MOMENTS, QUIZ, QUESTION_TIME, newState, place, answer, next, step, byN, startQuiz };
})();

GameRegistry.register({
  id: 'commandments',
  title: 'The Ten Commandments',
  sub: 'Write them on the tables of stone',
  mount(container) {
    const L = CommandmentsLogic;
    const root = document.createElement('div');
    root.className = 'tc';
    container.appendChild(root);
    let state, chosen = null, timer = 0, nextTimer = 0;
    let best = ArcadeUtil.bestScore('commandments');
    const ord = n => ['', 'First', 'Second', 'Third', 'Fourth', 'Fifth', 'Sixth', 'Seventh', 'Eighth', 'Ninth', 'Tenth'][n];

    function reset() { state = L.newState(); chosen = null; render(); }

    function render() {
      if (state.phase === 'tablets') renderTablets();
      else if (state.phase === 'quiz') renderQuiz();
      else renderEnd();
    }

    function renderTablets() {
      const s = state;
      const left = s.bank.length;
      root.innerHTML = `
        <p class="hint tc-help"><strong>Tap a commandment, then its place on the tablets</strong> (or drag it there), first to tenth.</p>
        <div class="arcade-hud-bar tc-hud"><span>\u{1FAA8} ${10 - left} of 10 written</span><span>${s.mistakes ? s.mistakes + ' slip' + (s.mistakes === 1 ? '' : 's') : 'No slips yet'}</span></div>
        <div class="tc-tables">
          ${[0, 1].map(t => `<div class="tc-table"><div class="tc-arch"></div>${[1, 2, 3, 4, 5].map(i => {
            const slot = t * 5 + i, n = s.placed[slot];
            return `<button type="button" class="tc-slot${n ? ' filled' : ''}" data-slot="${slot}" aria-label="${ord(slot)} commandment${n ? ': ' + L.byN(n).short : ', empty'}"><span class="tc-num">${['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X'][slot - 1]}</span><span class="tc-words">${n ? L.byN(n).short : ''}</span></button>`;
          }).join('')}</div>`).join('')}
        </div>
        <p class="tc-say" aria-live="polite"></p>
        <div class="tc-bank">${s.bank.map(n => `<button type="button" class="tc-card${chosen === n ? ' chosen' : ''}" data-n="${n}">${L.byN(n).short}</button>`).join('')}</div>`;
      root.querySelectorAll('.tc-card').forEach(b => {
        const n = +b.dataset.n;
        b.addEventListener('click', () => { chosen = chosen === n ? null : n; root.querySelectorAll('.tc-card').forEach(c => c.classList.toggle('chosen', +c.dataset.n === chosen)); });
        if (typeof enableDragDrop === 'function') enableDragDrop(b, { targets: () => Array.from(root.querySelectorAll('.tc-slot:not(.filled)')), onDrop: t => tryPlace(n, +t.dataset.slot) });
      });
      root.querySelectorAll('.tc-slot').forEach(b => b.addEventListener('click', () => {
        if (b.classList.contains('filled')) { say(`${ord(+b.dataset.slot)}: “${L.byN(+b.dataset.slot).kjv}” (${L.byN(+b.dataset.slot).ref})`, 'info'); return; }
        if (chosen == null) { say('First tap a commandment below.', 'info'); return; }
        tryPlace(chosen, +b.dataset.slot);
      }));
    }

    function say(text, kind) { const el = root.querySelector('.tc-say'); if (el) { el.textContent = text; el.className = 'tc-say ' + (kind || ''); } }

    function tryPlace(n, slot) {
      const res = L.place(state, n, slot);
      if (res === 'wrong') {
        const el = root.querySelector(`[data-slot="${slot}"]`);
        if (el) { el.classList.remove('shake'); void el.offsetWidth; el.classList.add('shake'); }
        const c = L.byN(n);
        say(`Not there. “${c.short}” is the ${ord(n).toLowerCase()} one${n <= 5 ? ', on the first table' : ', on the second table'}.`, 'bad');
        renderHudOnly();
        return;
      }
      if (!res) return;
      chosen = null;
      renderTablets();
      const el = root.querySelector(`[data-slot="${slot}"]`);
      if (el) el.classList.add('pop');
      const c = L.byN(n);
      say(`“${c.kjv}” (${c.ref})`, 'good');
      if (res === 'done') {
        if (typeof Celebrate !== 'undefined' && Celebrate.effect) { try { Celebrate.effect('confetti'); } catch (e) { /* decorative */ } }
        const go = ArcadeUtil.makeOverlayButton('All ten written! On to the quiz', () => render());
        go.dataset.go = '1';
        root.querySelector('.tc-bank').replaceWith(go);
        say('“And God spake all these words” (Exodus 20:1).', 'good');
      }
    }
    function renderHudOnly() {
      const h = root.querySelector('.tc-hud span:last-child');
      if (h) h.textContent = state.mistakes + ' slip' + (state.mistakes === 1 ? '' : 's');
    }

    function renderQuiz() {
      const s = state, q = s.quiz[s.qi];
      root.innerHTML = `
        <div class="quiz-box pk-card tc-quiz">
          <div class="pk-head"><div class="pk-row"><span>Which commandment? ${s.qi + 1} of ${s.quiz.length}</span><span class="pk-score">${s.correct} right</span></div>
            <div class="pk-bar"><div class="pk-fill" style="width:${s.qi / s.quiz.length * 100}%"></div></div></div>
          <div class="tc-timer"><div></div></div>
          <p class="quiz-q">${q.text}</p>
          ${q.options.map((n, i) => `<button type="button" class="quiz-opt" data-n="${n}"><span class="pk-key" aria-hidden="true">${i + 1}</span><span><strong>${['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X'][n - 1]}.</strong> ${L.byN(n).short}</span></button>`).join('')}
          <p class="pk-say" aria-live="polite"></p>
        </div>`;
      root.querySelectorAll('.quiz-opt').forEach(b => b.addEventListener('click', () => pick(+b.dataset.n)));
    }

    function pick(n) {
      const res = L.answer(state, n);
      if (!res) return;
      showAnswer();
    }
    function showAnswer() {
      const q = state.quiz[state.qi], a = state.answered;
      root.querySelectorAll('.quiz-opt').forEach(b => {
        b.disabled = true;
        if (+b.dataset.n === q.answer) b.classList.add('correct');
        else if (+b.dataset.n === a.n) b.classList.add('incorrect');
      });
      const c = L.byN(q.answer);
      const say2 = root.querySelector('.pk-say');
      say2.textContent = (a.right ? 'Right! ' : a.n ? 'Not quite. ' : 'Time’s up! ') + `“${c.kjv}” (${c.ref})`;
      say2.className = 'pk-say ' + (a.right ? 'good' : 'bad');
      clearTimeout(nextTimer);
      nextTimer = setTimeout(() => { if (L.next(state)) render(); }, a.right ? 1400 : 2600);
    }

    function renderEnd() {
      const s = state;
      root.innerHTML = '';
      const card = PuzzleKit.endCard({
        id: 'commandments', score: s.correct, total: s.quiz.length, points: s.score, label: 'The Ten Commandments',
        note: (s.mistakes ? `${s.mistakes} slip${s.mistakes === 1 ? '' : 's'} on the tablets. ` : 'Perfect tablets! ') + '“Thou shalt love the Lord thy God with all thy heart ... and thy neighbour as thyself” (Luke 10:27).',
        onAgain: reset
      });
      root.appendChild(card);
      best = Math.max(best, s.score);
      ArcadeUtil.report('commandments', 'won');
    }

    function onKey(e) {
      if (!root.isConnected || ArcadeUtil.typingInField(e) || state.phase !== 'quiz' || state.answered) return;
      if (/^[1-4]$/.test(e.key)) { const b = root.querySelectorAll('.quiz-opt')[+e.key - 1]; if (b) { e.preventDefault(); b.click(); } }
    }
    window.addEventListener('keydown', onKey);

    reset();
    let last = performance.now();
    timer = setInterval(() => {
      const now = performance.now(), dt = Math.min(0.5, (now - last) / 1000); last = now;
      const ev = L.step(state, dt);
      const bar = root.querySelector('.tc-timer > div');
      if (bar && state.phase === 'quiz') bar.style.width = Math.max(0, 100 - state.qt / L.QUESTION_TIME * 100) + '%';
      if (ev.includes('timeout')) showAnswer();
    }, 100);

    return {
      unmount() { clearInterval(timer); clearTimeout(nextTimer); window.removeEventListener('keydown', onKey); },
      _state: () => state
    };
  }
});
