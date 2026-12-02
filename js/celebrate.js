// celebrate.js
// The fun bits that reward steady reading:
//   - Effects: confetti, fireworks, snow, hearts, petals, leaves or stars, drawn on a canvas
//     over the page. Each month has its own (MONTH_EFFECTS), so it never gets old. Nothing
//     moves for readers who have asked their device for reduced motion.
//   - Finishing a book: a celebration card with a verse from the book and what it took
//     (chapters, verses, days, notes). Storage calls onBookFinished the first time every
//     chapter of a book is marked read.
//   - The monthly recap: a few tap-through cards about the month (time, chapters, verses,
//     books, notes, streaks), like a year-in-review, for this month so far or any recent month.
// The numbers come from Habits.monthSummary (habits.js), which is unit-tested.

const MONTH_EFFECTS = ['fireworks', 'hearts', 'petals', 'petals', 'confetti', 'stars', 'fireworks', 'confetti', 'leaves', 'leaves', 'leaves', 'snow'];
const MONTH_NAMES = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

// One verse for each month's recap (KJV; tests/unit/celebrate.test.js checks the wording).
const MONTH_VERSES = [
  { ref: 'Lamentations 3:23', text: 'They are new every morning: great is thy faithfulness.' },
  { ref: '1 John 4:19', text: 'We love him, because he first loved us.' },
  { ref: 'Isaiah 43:19', text: 'Behold, I will do a new thing; now it shall spring forth;' },
  { ref: 'Matthew 28:6', text: 'He is not here: for he is risen, as he said.' },
  { ref: 'Psalms 119:105', text: 'Thy word is a lamp unto my feet, and a light unto my path.' },
  { ref: 'Psalms 118:24', text: 'This is the day which the LORD hath made; we will rejoice and be glad in it.' },
  { ref: 'Galatians 5:1', text: 'Stand fast therefore in the liberty wherewith Christ hath made us free,' },
  { ref: 'Isaiah 40:31', text: 'But they that wait upon the LORD shall renew their strength;' },
  { ref: 'Ecclesiastes 3:1', text: 'To every thing there is a season, and a time to every purpose under the heaven:' },
  { ref: 'Galatians 6:9', text: 'And let us not be weary in well doing: for in due season we shall reap, if we faint not.' },
  { ref: '1 Thessalonians 5:18', text: 'In every thing give thanks: for this is the will of God in Christ Jesus concerning you.' },
  { ref: 'Luke 2:10', text: 'Fear not: for, behold, I bring you good tidings of great joy, which shall be to all people.' }
];

const Celebrate = {
  // ------------------------------------------------------------------ effects
  reducedMotion() {
    try { return window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; }
  },

  // Play an effect for about four seconds. kind: one of MONTH_EFFECTS, or 'month' for this month's.
  effect(kind) {
    if (kind === 'month') kind = MONTH_EFFECTS[new Date().getMonth()];
    document.body.dataset.lastEffect = kind;                 // lets the tests see what played
    if (this.reducedMotion() || typeof document === 'undefined') return;
    let c = document.getElementById('fxCanvas');
    if (!c) {
      c = document.createElement('canvas');
      c.id = 'fxCanvas';
      c.setAttribute('aria-hidden', 'true');
      document.body.appendChild(c);
    }
    const ctx = c.getContext && c.getContext('2d');
    if (!ctx) return;
    const dpr = window.devicePixelRatio || 1;
    const W = window.innerWidth, H = window.innerHeight;
    c.width = W * dpr; c.height = H * dpr; c.style.display = 'block';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const parts = this._spawn(kind, W, H);
    const started = performance.now();
    cancelAnimationFrame(this._raf);
    const tick = t => {
      const age = (t - started) / 1000;
      ctx.clearRect(0, 0, W, H);
      if (kind === 'fireworks' && age < 2.6 && Math.random() < 0.08) parts.push(...this._burst(W, H));
      parts.forEach(p => this._step(p, ctx, age, kind));
      if (age < 4.5) this._raf = requestAnimationFrame(tick);
      else { ctx.clearRect(0, 0, W, H); c.style.display = 'none'; }
    };
    this._raf = requestAnimationFrame(tick);
  },

  stopEffect() {
    cancelAnimationFrame(this._raf);
    const c = typeof document !== 'undefined' && document.getElementById('fxCanvas');
    if (c) c.style.display = 'none';
  },

  _palette: {
    confetti: ['#a9793f', '#d7b27f', '#5b6f9e', '#4c7a4c', '#c9a227', '#e28c81'],
    fireworks: ['#f5da9d', '#ffffff', '#8fa7d5', '#e28c81', '#7cc47a'],
    snow: ['#ffffff', '#e8eef7', '#d4e2f4'],
    hearts: ['#e28c81', '#d45d79', '#f3b6c4'],
    petals: ['#f6c6d6', '#f9dde6', '#ffffff', '#e8a0bb'],
    leaves: ['#c0612b', '#d98c3a', '#a9793f', '#8a4b2a', '#c9a227'],
    stars: ['#f5da9d', '#ffffff', '#c9a227']
  },

  _spawn(kind, W, H) {
    const pal = this._palette[kind] || this._palette.confetti;
    const pick = () => pal[Math.floor(Math.random() * pal.length)];
    const r = (a, b) => a + Math.random() * (b - a);
    if (kind === 'fireworks') return this._burst(W, H).concat(this._burst(W, H));
    const n = kind === 'stars' ? 40 : kind === 'snow' ? 90 : 120;
    return Array.from({ length: n }, () => ({
      x: r(0, W), y: kind === 'stars' ? r(0, H) : (kind === 'hearts' ? r(H, H * 1.4) : r(-H * 0.6, -10)),
      vx: r(-0.6, 0.6), vy: kind === 'hearts' ? r(-2.2, -1.2) : kind === 'snow' ? r(0.6, 1.6) : r(1.5, 3.8),
      size: kind === 'snow' ? r(2, 5) : kind === 'stars' ? r(6, 14) : r(6, 12),
      rot: r(0, Math.PI * 2), vr: r(-0.12, 0.12), sway: r(0, Math.PI * 2),
      color: pick(), delay: kind === 'stars' ? r(0, 2.5) : 0
    }));
  },

  _burst(W, H) {
    const pal = this._palette.fireworks, cx = W * (0.2 + Math.random() * 0.6), cy = H * (0.15 + Math.random() * 0.35);
    const color = pal[Math.floor(Math.random() * pal.length)];
    return Array.from({ length: 46 }, (_, i) => {
      const a = (i / 46) * Math.PI * 2, s = 2 + Math.random() * 2.5;
      return { x: cx, y: cy, vx: Math.cos(a) * s, vy: Math.sin(a) * s, size: 2.5, color, life: 1, spark: true };
    });
  },

  _step(p, ctx, age, kind) {
    if (p.delay && age < p.delay) return;
    if (p.spark) {
      p.x += p.vx; p.y += p.vy; p.vy += 0.04; p.vx *= 0.985; p.life -= 0.012;
      if (p.life <= 0) return;
      ctx.globalAlpha = Math.max(0, p.life);
      ctx.fillStyle = p.color;
      ctx.beginPath(); ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2); ctx.fill();
      ctx.globalAlpha = 1;
      return;
    }
    p.sway += 0.03;
    p.x += p.vx + (kind === 'snow' || kind === 'petals' || kind === 'leaves' ? Math.sin(p.sway) * 0.8 : 0);
    p.y += p.vy; p.rot += p.vr;
    ctx.save();
    ctx.translate(p.x, p.y); ctx.rotate(p.rot);
    ctx.fillStyle = p.color;
    ctx.globalAlpha = age > 3.6 ? Math.max(0, 1 - (age - 3.6) / 0.9) : 1;
    const s = p.size;
    if (kind === 'snow') { ctx.beginPath(); ctx.arc(0, 0, s, 0, Math.PI * 2); ctx.fill(); }
    else if (kind === 'hearts') {
      ctx.beginPath(); ctx.moveTo(0, s * 0.3);
      ctx.bezierCurveTo(-s, -s * 0.5, -s * 0.4, -s * 1.2, 0, -s * 0.5);
      ctx.bezierCurveTo(s * 0.4, -s * 1.2, s, -s * 0.5, 0, s * 0.3); ctx.fill();
    } else if (kind === 'petals') { ctx.beginPath(); ctx.ellipse(0, 0, s * 0.45, s * 0.8, 0, 0, Math.PI * 2); ctx.fill(); }
    else if (kind === 'leaves') {
      ctx.beginPath(); ctx.moveTo(0, -s); ctx.quadraticCurveTo(s * 0.8, 0, 0, s); ctx.quadraticCurveTo(-s * 0.8, 0, 0, -s); ctx.fill();
    } else if (kind === 'stars') {
      const tw = 0.5 + 0.5 * Math.sin(age * 4 + p.sway);
      ctx.globalAlpha *= tw;
      ctx.beginPath();
      for (let i = 0; i < 10; i++) { const rr = i % 2 ? s * 0.4 : s; const a = (i / 10) * Math.PI * 2; ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); }
      ctx.closePath(); ctx.fill();
    } else { ctx.fillRect(-s / 2, -s / 4, s, s / 2); }
    ctx.restore();
  },

  // ------------------------------------------------------------------ a finished book
  // What finishing a book took, from the reader's own records.
  bookStats(book) {
    const st = Storage.state;
    const row = BOOKS.find(b => b[0] === book) || [book, 0];
    const keys = Array.from({ length: row[1] }, (_, i) => `${book}-${i + 1}`);
    const dates = keys.map(k => (st.readOn || {})[k]).filter(Boolean).sort();
    const finished = (st.booksFinished || {})[book] || Habits.dayKey();
    const startedOn = dates[0] || finished;
    const days = Math.round((Habits.keyToDate(finished) - Habits.keyToDate(startedOn)) / 86400000) + 1;
    const notes = keys.reduce((n, k) => n + ((st.notes[k] || '').trim() ? 1 : 0) + ((st.verseNotes[k] || []).length), 0)
      + Object.values(st.devotionals || {}).filter(d => d && d.book === book).length;
    const verses = (typeof VERSE_COUNTS !== 'undefined' && VERSE_COUNTS[book] || []).reduce((a, b) => a + b, 0);
    return { book, chapters: row[1], verses, days, notes, startedOn, finished };
  },

  // A verse from the book for the celebration: one of its fill-in game verses, filled in.
  bookVerse(book) {
    const list = (typeof WORD_GAME_VERSES !== 'undefined' ? WORD_GAME_VERSES : []).filter(v => v.book === book);
    if (!list.length) return null;
    const v = list[0];
    return { ref: v.ref, text: v.text.replace('___', v.answer) };
  },

  book(book) {
    const s = this.bookStats(book);
    const v = this.bookVerse(book);
    const sec = typeof bookSection === 'function' ? bookSection(book) : null;
    const done = b => !!(Storage.state.booksFinished || {})[b];
    const sectionDone = sec && sec.books.every(done);
    const bibleDone = BOOKS.every(b => done(b[0]));
    const days = s.days === 1 ? 'in one day' : `over ${s.days} days`;
    this.overlay(`
      <p class="celebrate-eyebrow">Book complete</p>
      <h2 class="celebrate-title">You finished ${escapeText(book)}!</h2>
      ${bibleDone ? '<p class="celebrate-big-news">That’s the whole Bible. Every book, every chapter.</p>'
        : sectionDone ? `<p class="celebrate-big-news">And with it, all of ${escapeText(sec.name)}.</p>` : ''}
      <div class="celebrate-stats">
        <div><b>${s.chapters}</b><span>chapter${s.chapters === 1 ? '' : 's'}</span></div>
        <div><b>${s.verses.toLocaleString()}</b><span>verses</span></div>
        <div><b>${s.days}</b><span>day${s.days === 1 ? '' : 's'}</span></div>
        <div><b>${s.notes}</b><span>note${s.notes === 1 ? '' : 's'}</span></div>
      </div>
      <p class="celebrate-sub">Read ${escapeText(days)}.</p>
      ${v ? `<blockquote class="celebrate-verse">“${escapeText(v.text)}”<cite>${escapeText(v.ref)} KJV</cite></blockquote>` : ''}
      <div class="celebrate-actions">
        <button type="button" class="secondary-btn" data-share-card>Share</button>
        <button type="button" class="primary-btn" data-close>Keep reading</button>
      </div>`, {
      className: 'celebrate-book',
      share: `I just finished reading ${book} in Code Bible: ${s.chapters} chapters, ${s.verses.toLocaleString()} verses.`
    });
    const card = document.querySelector('#celebrateOverlay [data-share-card]');
    if (card) card.onclick = () => {
      if (typeof ShareCard === 'undefined') { this.share(`I just finished reading ${book} in Code Bible.`); return; }
      ShareCard.open({
        eyebrow: `I finished ${book}`, text: v ? v.text : '', ref: v ? `${v.ref} KJV` : '',
        note: `${s.chapters} chapter${s.chapters === 1 ? '' : 's'} \u00B7 ${s.verses.toLocaleString()} verses`,
        shareText: `I just finished reading ${book} in Code Bible: ${s.chapters} chapters, ${s.verses.toLocaleString()} verses.`,
        filename: `finished-${book}`
      });
    };
    this.effect(bibleDone || sectionDone ? 'fireworks' : 'month');
  },

  // A centred card over a dimmed page. Closes with its button, Escape, or a tap outside.
  overlay(html, opts) {
    this.close();
    const o = Object.assign({ className: '', share: '' }, opts);
    const wrap = document.createElement('div');
    wrap.className = 'celebrate-overlay';
    wrap.id = 'celebrateOverlay';
    wrap.setAttribute('role', 'dialog');
    wrap.setAttribute('aria-modal', 'true');
    wrap.innerHTML = `<div class="celebrate-card ${o.className}">${html}</div>`;
    document.body.appendChild(wrap);
    const close = () => this.close();
    wrap.addEventListener('click', e => { if (e.target === wrap) close(); });
    wrap.querySelectorAll('[data-close]').forEach(b => { b.onclick = close; });
    wrap.querySelectorAll('[data-share]').forEach(b => { b.onclick = () => this.share(o.share); });
    this._onKey = e => { if (e.key === 'Escape') close(); };
    document.addEventListener('keydown', this._onKey);
    const first = wrap.querySelector('[data-close]');
    if (first) first.focus();
    return wrap;
  },

  close() {
    const el = document.getElementById('celebrateOverlay');
    if (el) el.remove();
    this.stopEffect();
    clearTimeout(this._auto);
    if (this._onKey) document.removeEventListener('keydown', this._onKey);
  },

  share(text) {
    const url = typeof appUrl === 'function' ? appUrl() : '';
    if (navigator.share) { navigator.share({ title: 'Code Bible', text, url }).catch(() => {}); return; }
    const all = text + (url ? ' ' + url : '');
    (navigator.clipboard ? navigator.clipboard.writeText(all) : Promise.reject()).then(
      () => toast('Copied, ready to paste.'), () => toast(all));
  },

  // ------------------------------------------------------------------ the monthly recap
  // The largest book you've read more verses than, for "that's more than all of Romans".
  versesComparison(verses) {
    if (typeof VERSE_COUNTS === 'undefined' || verses < 25) return '';
    const sizes = Object.entries(VERSE_COUNTS).map(([b, a]) => [b, a.reduce((x, y) => x + y, 0)]).filter(([, n]) => n <= verses).sort((a, b) => b[1] - a[1]);
    if (!sizes.length) return '';
    return `That’s more than the whole book of ${sizes[0][0]} (${sizes[0][1].toLocaleString()} verses).`;
  },

  // The cards for one month. Each is { html, effect? }.
  recapSlides(year, month) {
    const { cur: s, prev, minutesChange } = Habits.monthCompare(Storage.state, year, month);
    const name = MONTH_NAMES[month];
    const sofar = !s.complete;
    const verse = MONTH_VERSES[month];
    const time = s.minutes >= 60 ? `${Math.floor(s.minutes / 60)}<small>h</small> ${s.minutes % 60}<small>m</small>` : `${s.minutes}<small> min</small>`;
    const slides = [{
      effect: MONTH_EFFECTS[month],
      html: `<p class="recap-eyebrow">${sofar ? 'So far this month' : 'Your month in the Word'}</p>
        <h2 class="recap-huge">${name}</h2><p class="recap-sub">${year}</p>`
    }];
    if (s.empty) {
      slides.push({ html: `<h2 class="recap-title">Nothing to look back on yet.</h2>
        <p class="recap-sub">Open a chapter today, and your ${name} recap starts filling in.</p>` });
    } else {
      slides.push({ html: `<p class="recap-eyebrow">Time with the Word</p><p class="recap-huge">${time}</p>
        <p class="recap-sub">You read on <b>${s.daysRead}</b> day${s.daysRead === 1 ? '' : 's'}${sofar ? ' so far' : ` of ${s.daysInMonth}`}.</p>
        <p class="recap-note">${minutesChange === null ? (prev.empty ? 'Your first recap. A great start.' : '')
          : minutesChange >= 0 ? `Up ${minutesChange}% on ${MONTH_NAMES[(month + 11) % 12]}.` : `${Math.abs(minutesChange)}% less than ${MONTH_NAMES[(month + 11) % 12]}. Every minute counts.`}</p>` });
      slides.push({ html: `<p class="recap-eyebrow">What you read</p>
        <div class="recap-pair"><div><p class="recap-big">${s.chapters}</p><p class="recap-sub">chapter${s.chapters === 1 ? '' : 's'}</p></div>
        <div><p class="recap-big">${s.verses.toLocaleString()}</p><p class="recap-sub">verses</p></div></div>
        <p class="recap-note">${escapeText(this.versesComparison(s.verses))}</p>` });
      slides.push({ effect: s.booksFinished.length ? 'confetti' : '', html: s.booksFinished.length
        ? `<p class="recap-eyebrow">Books finished</p><p class="recap-big">${s.booksFinished.length}</p>
           <p class="recap-sub">${s.booksFinished.map(escapeText).join(', ')}</p>
           ${s.topBook ? `<p class="recap-note">You spent the most time in ${escapeText(s.topBook.book)}.</p>` : ''}`
        : s.topBook ? `<p class="recap-eyebrow">Where you spent your time</p><p class="recap-big recap-book">${escapeText(s.topBook.book)}</p>
           <p class="recap-sub">${s.topBook.chapters} chapter${s.topBook.chapters === 1 ? '' : 's'}${s.booksTouched > 1 ? `, and ${s.booksTouched - 1} other book${s.booksTouched === 2 ? '' : 's'}` : ''}</p>`
        : `<p class="recap-eyebrow">Showing up</p><p class="recap-big">${s.daysOpened}</p><p class="recap-sub">days you opened Code Bible</p>` });
      slides.push({ html: `<p class="recap-eyebrow">In your own words</p>
        <div class="recap-pair"><div><p class="recap-big">${s.notes}</p><p class="recap-sub">note${s.notes === 1 ? '' : 's'} written</p></div>
        <div><p class="recap-big">${s.stops}</p><p class="recap-sub">Story stop${s.stops === 1 ? '' : 's'}</p></div></div>
        <p class="recap-note">${s.notes ? 'The things you notice are worth keeping.' : 'Try jotting one thought next time. They’re fun to look back on.'}</p>` });
      slides.push({ html: `<p class="recap-eyebrow">Keeping at it</p><p class="recap-huge">${s.bestStreak}</p>
        <p class="recap-sub">day${s.bestStreak === 1 ? '' : 's'} in a row, your best run this month</p>
        <p class="recap-note">${s.restDaysUsed ? `A rest day kept your streak going ${s.restDaysUsed === 1 ? 'once' : s.restDaysUsed + ' times'}.` : ''}</p>` });
    }
    slides.push({ effect: MONTH_EFFECTS[month], html: `<blockquote class="recap-verse">“${escapeText(verse.text)}”<cite>${escapeText(verse.ref)} KJV</cite></blockquote>
      <div class="celebrate-actions"><button type="button" class="secondary-btn" data-share>Share</button><button type="button" class="primary-btn" data-close>Done</button></div>`,
      share: s.empty ? '' : `My ${name} in Code Bible: ${s.minutes} minutes, ${s.chapters} chapters, ${s.verses.toLocaleString()} verses.` });
    return slides;
  },

  // Show a month's recap, one card at a time: tap the right side (or the arrow keys) to go
  // on, the left to go back. Cards move on by themselves after a few seconds, like a story.
  recap(year, month) {
    const slides = this.recapSlides(year, month);
    const share = (slides[slides.length - 1].share) || '';
    const wrap = this.overlay(`
      <div class="recap-bars">${slides.map(() => '<span><i></i></span>').join('')}</div>
      <button type="button" class="recap-close" data-close aria-label="Close">×</button>
      <div class="recap-slide" aria-live="polite"></div>
      <button type="button" class="recap-prev" aria-label="Previous"></button>
      <button type="button" class="recap-next" aria-label="Next"></button>`, { className: 'recap recap-m' + month, share });
    let at = -1;
    const show = i => {
      at = Math.max(0, Math.min(slides.length - 1, i));
      wrap.querySelector('.recap-slide').innerHTML = slides[at].html;
      wrap.querySelectorAll('.recap-slide [data-close]').forEach(b => { b.onclick = () => this.close(); });
      wrap.querySelectorAll('.recap-slide [data-share]').forEach(b => { b.onclick = () => this.share(share); });
      wrap.querySelectorAll('.recap-bars span').forEach((b, n) => { b.className = n < at ? 'done' : n === at ? 'now' : ''; });
      wrap.dataset.slide = String(at);
      if (slides[at].effect) this.effect(slides[at].effect);
      clearTimeout(this._auto);
      if (at < slides.length - 1 && !this.reducedMotion()) this._auto = setTimeout(() => show(at + 1), 6000);
    };
    wrap.querySelector('.recap-next').onclick = () => show(at + 1);
    wrap.querySelector('.recap-prev').onclick = () => show(at - 1);
    const keys = e => { if (e.key === 'ArrowRight') show(at + 1); if (e.key === 'ArrowLeft') show(at - 1); };
    document.addEventListener('keydown', keys);
    const closeWas = this.close.bind(this);
    this.close = () => { document.removeEventListener('keydown', keys); this.close = closeWas; closeWas(); };
    show(0);
  }
};

// The recap card on the Story home: early in a month it offers last month's recap; otherwise
// "this month so far".
function renderRecapCard() {
  const el = document.getElementById('storyRecap');
  if (!el || typeof Habits === 'undefined') return;
  const now = new Date();
  const y = now.getFullYear(), m = now.getMonth();
  const lastY = m ? y : y - 1, lastM = m ? m - 1 : 11;
  const lastReady = now.getDate() <= 7 && !Habits.monthSummary(Storage.state, lastY, lastM).empty;
  el.innerHTML = `
    <button type="button" class="recap-card${lastReady ? ' ready' : ''}" data-recap="${lastReady ? `${lastY}-${lastM}` : `${y}-${m}`}">
      <span class="recap-card-icon" aria-hidden="true">${lastReady ? '✨' : '\u{1F4C5}'}</span>
      <span class="recap-card-text"><b>${lastReady ? `Your ${MONTH_NAMES[lastM]} recap is ready` : `Your ${MONTH_NAMES[m]} so far`}</b>
        <span>${lastReady ? 'See what you read last month' : 'Time, chapters, verses and more'}</span></span>
      <span aria-hidden="true">›</span>
    </button>`;
  el.querySelector('[data-recap]').onclick = e => {
    const [yy, mm] = e.currentTarget.dataset.recap.split('-').map(Number);
    Celebrate.recap(yy, mm);
  };
}

if (typeof module !== 'undefined' && module.exports) module.exports = { Celebrate, MONTH_EFFECTS, MONTH_VERSES, MONTH_NAMES };
