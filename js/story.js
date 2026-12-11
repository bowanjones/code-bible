// story.js
// The Story tab: the home screen (your name and streak, today's goal, what's next, and the
// books on your reading path), one book's arcs, and one arc's stops. Progress and unlocking
// come from StoryEngine (story-data.js); a book's arcs are downloaded the first time it's
// opened. Navigation helpers (showView, goToChapterTab, openArcadeGame, openStoryRead, toast)
// come from app.js.

function beatActionLabel(beat) {
  if (beat.type === 'read') return 'Read now';
  if (beat.type === 'summary') return 'View summary';
  return 'Play now';
}

// Opens a stop. Works with a full stop or a catalog one (id/type only): the book is
// downloaded first if it isn't loaded yet.
function runBeatAction(beat) {
  const full = StoryEngine.getBeat(beat.id);
  if (full && full.label) return dispatchBeat(full);
  return StoryEngine.ensureBookOfBeat(beat.id)
    .then(() => { const b = StoryEngine.getBeat(beat.id); if (b) dispatchBeat(b); })
    .catch(() => toast('Couldn’t load that part of the Story. Check your connection and try again.'));
}

function dispatchBeat(beat) {
  if (beat.type === 'read') {
    const [book, chapter] = beat.chapters[0];
    openStoryRead(book, chapter, beat);
    return;
  }
  if (beat.type === 'summary') {
    openStoryRead(null, null, beat);
    return;
  }
  if (beat.gameId === 'matching' || beat.gameId === 'quiz') {
    const [book, chapter] = beat.chapters[0];
    goToChapterTab(book, chapter, 'game', beat);
    return;
  }
  openArcadeGame(beat.gameId, { returnTab: 'story', beat });
}

// { arc, arcIndex, beat, beatIndex } for a stop id (full objects when the book is loaded).
function findBeatLocation(beatId) {
  const arc = StoryEngine.arcOfBeat(beatId);
  if (!arc) return null;
  const beatIndex = arc.beats.findIndex(b => b.id === beatId);
  return { arc: StoryEngine.full(arc), arcIndex: StoryEngine.pathArcs().findIndex(a => a.id === arc.id),
    beat: StoryEngine.full(arc.beats[beatIndex]), beatIndex };
}

// The stop right after this one on the reader's path (skipping games the reader has switched
// off), walking into the next arc, or the next book, when this one ends. Used by "Next" on
// the reading screen, which walks forward from the stop being read, not from wherever the
// reader left off (that's what "Catch up" is for).
function beatImmediatelyAfter(beatId) {
  const arc = StoryEngine.arcOfBeat(beatId);
  if (!arc) return null;
  const vis = StoryEngine.visibleBeats(arc);
  const i = vis.findIndex(b => b.id === beatId);
  if (i !== -1 && i + 1 < vis.length) return { arc: StoryEngine.full(arc), beat: StoryEngine.full(vis[i + 1]) };
  const arcs = StoryEngine.pathArcs();
  const next = arcs[arcs.findIndex(a => a.id === arc.id) + 1];
  if (!next || !StoryEngine.isArcUnlocked(next)) return null;
  const first = StoryEngine.visibleBeats(next)[0];
  return first ? { arc: StoryEngine.full(next), beat: StoryEngine.full(first) } : null;
}

// =====================================================================
// HOME
// =====================================================================

function renderStoryHome() {
  const doneCount = Object.keys(Storage.state.progress).filter(k => Storage.state.progress[k]).length;
  document.getElementById('storyStatDone').textContent = `${doneCount} / ${TOTAL_CHAPTERS}`;
  const ringSlot = document.getElementById('storyStatRing');
  if (ringSlot && typeof progressRing === 'function') ringSlot.innerHTML = progressRing(doneCount / TOTAL_CHAPTERS, 44, `${doneCount} of ${TOTAL_CHAPTERS} chapters of the Bible read`);
  const si = Habits.streakInfo(Storage.state);
  document.getElementById('storyStatStreak').textContent = si.streak;
  const rest = document.getElementById('storyStatRest');
  if (rest) rest.textContent = restDayText(si);
  if (typeof renderRecapCard === 'function') renderRecapCard();
  if (typeof renderPlanCard === 'function') renderPlanCard();

  renderStoryProfile();
  renderStoryGoal(document.getElementById('storyGoal'), { compact: true });
  renderUpNext();
  renderSideReading();

  renderPathPicker('storyPathTabs', renderStoryHome);

  // The books, with a heading wherever the section changes, but only when each section's books
  // stay together (Bible order, or Gospels first). When an order mixes sections (chronological,
  // or your own), headings would just repeat, so there are none.
  const list = document.getElementById('storyBookList');
  list.innerHTML = '';
  const books = StoryEngine.pathBooks();
  const runs = typeof bookSection === 'function' ? books.map(bookSection).filter((sec, i, all) => sec && sec !== all[i - 1]) : [];
  const headed = runs.length > 0 && new Set(runs).size === runs.length;
  let lastSection = null;
  // Chronological: headings by date instead, and a way to the chapter-by-chapter timeline.
  const byDate = StoryEngine.pathId() === 'chronological' && typeof STORY_DATE_HEADINGS !== 'undefined';
  if (byDate) {
    const p = document.createElement('p');
    p.className = 'hint';
    p.innerHTML = 'Dates are approximate. <button type="button" class="link-btn" id="openTimeline">See every chapter by date</button>';
    p.querySelector('button').onclick = () => { nav.bibleMode = 'timeline'; showTab('bible'); };
    list.appendChild(p);
  }
  StoryEngine.pathBooks().forEach(book => {
    const sec = headed ? bookSection(book) : null;
    if (sec && sec !== lastSection) list.appendChild(sectionHeading(sec.name));
    if (byDate && STORY_DATE_HEADINGS[book]) list.appendChild(sectionHeading(STORY_DATE_HEADINGS[book]));
    lastSection = sec;
    list.appendChild(storyBookRow(book));
  });

  const count = StoryEngine.storyBooks().length;
  document.getElementById('storyComingSoon').textContent = count < 66
    ? `The Story covers ${count} of the Bible’s 66 books so far, with more on the way. Every book is open to read in the Bible tab, and reading any chapter there opens that book here early.`
    : '';
}

// What a stop is called. A reading of a whole chapter uses the chapter's own summary
// (chapter-info.js), so the Story and the Bible tab always describe a chapter the same way.
function beatLabel(beat) {
  if (beat.type !== 'read' || beat.verses || !beat.chapters || beat.chapters.length !== 1 || typeof chapterInfo !== 'function') return beat.label;
  const [book, ch] = beat.chapters[0], info = chapterInfo(book, ch);
  return info ? `Read ${book === 'Psalms' ? 'Psalm' : book} ${ch} \u2014 ${info}` : beat.label;
}

function sectionHeading(text) {
  const h = document.createElement('p');
  h.className = 'book-group-heading';
  h.textContent = text;
  return h;
}

// The reading-order picker, drawn the same way on the Story home and in Settings:
// Bible order | Chronological | My order. "My order" opens BookOrderEditor below.
const pathPickerOpen = {};
function renderPathPicker(id, rerender) {
  const seg = document.getElementById(id), chips = document.getElementById(id + 'Sections');
  if (!seg) return;
  const current = StoryEngine.pathId();
  // "My order" also covers the older "start from a section" orders.
  const mine = current === 'custom' || /^from-/.test(current);
  seg.innerHTML = '';
  [['canonical', 'Bible order'], ['chronological', 'Chronological'], ['custom', 'My order']].forEach(([path, label]) => {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'seg-btn'; b.dataset.path = path; b.textContent = label;
    b.classList.toggle('active', path === 'custom' ? mine : path === current);
    b.onclick = () => {
      if (path === 'custom') { BookOrderEditor.open(rerender); return; }
      setStoryPath(path);
      rerender();
    };
    seg.appendChild(b);
  });
  if (!chips) return;
  chips.hidden = !mine;
  chips.innerHTML = mine
    ? `<span class="hint" style="margin:0;">${escapeText(BookOrderEditor.summary())}</span> <button type="button" class="link-btn">Change</button>`
    : '';
  if (mine) chips.querySelector('button').onclick = () => BookOrderEditor.open(rerender);
}

// The "My order" editor: every book of the Bible in a list you rearrange by dragging the
// handle, or with the arrows. Start from Bible order, chronological, or with a section first.
const BookOrderEditor = {
  canon() { return BOOKS.map(b => b[0]); },

  // The order to start editing from: what's in use now (so "Change" picks up where you were).
  currentOrder() {
    const p = STORY_PATHS[StoryEngine.pathId()];
    const list = (p && p.books) ? p.books.slice() : this.canon();
    this.canon().forEach(b => { if (!list.includes(b)) list.push(b); });
    return list.filter(b => this.canon().includes(b));
  },

  summary() {
    const order = this.currentOrder();
    return `Starts with ${order.slice(0, 3).join(', ')}\u2026`;
  },

  open(onDone) {
    this.order = this.currentOrder();
    this.onDone = onDone;
    let modal = document.getElementById('bookOrderModal');
    if (!modal) {
      modal = document.createElement('div');
      modal.id = 'bookOrderModal';
      modal.className = 'modal-overlay';
      modal.setAttribute('role', 'dialog');
      modal.setAttribute('aria-modal', 'true');
      modal.setAttribute('aria-labelledby', 'bookOrderTitle');
      document.body.appendChild(modal);
    }
    modal.innerHTML = `<div class="modal-card book-order-card">
        <h2 class="serif" id="bookOrderTitle" style="margin:0 0 4px; font-size:20px;">My reading order</h2>
        <p class="hint" style="margin:0 0 10px;">Drag a book by its handle, or use the arrows. The Story follows this order, and it\u2019s saved to your account if you\u2019re signed in.</p>
        <p class="aa-label" style="margin-bottom:6px;">Start from</p>
        <div class="section-chips book-order-starts">
          <button type="button" class="chip" data-start="canonical">Bible order</button>
          <button type="button" class="chip" data-start="chronological">Chronological</button>
          ${BOOK_SECTIONS.map(sec => `<button type="button" class="chip" data-start="from-${sec.id}">${escapeText(sec.name)} first</button>`).join('')}
        </div>
        <ol class="book-order-list" id="bookOrderList"></ol>
        <div class="book-order-actions">
          <button type="button" class="secondary-btn" id="bookOrderCancel">Cancel</button>
          <button type="button" class="primary-btn" id="bookOrderSave">Use this order</button>
        </div>
      </div>`;
    modal.style.display = 'flex';
    modal.querySelectorAll('[data-start]').forEach(b => {
      b.onclick = () => {
        const p = STORY_PATHS[b.dataset.start];
        this.order = (p && p.books) ? p.books.slice() : this.canon();
        this.drawList();
      };
    });
    modal.querySelector('#bookOrderCancel').onclick = () => this.close();
    modal.querySelector('#bookOrderSave').onclick = () => this.save();
    modal.onclick = e => { if (e.target === modal) this.close(); };
    this.drawList();
    modal.querySelector('#bookOrderSave').focus();
  },

  drawList() {
    const list = document.getElementById('bookOrderList');
    list.innerHTML = this.order.map((b, i) => `<li class="book-order-row" data-book="${escapeText(b)}">
        <span class="book-order-handle" aria-hidden="true" title="Drag to move">\u2807</span>
        <span class="book-order-num">${i + 1}</span>
        <span class="book-order-name">${escapeText(b)}</span>
        <button type="button" class="book-order-move" data-move="-1" aria-label="Move ${escapeText(b)} up"${i === 0 ? ' disabled' : ''}>\u2191</button>
        <button type="button" class="book-order-move" data-move="1" aria-label="Move ${escapeText(b)} down"${i === this.order.length - 1 ? ' disabled' : ''}>\u2193</button>
      </li>`).join('');
    list.querySelectorAll('.book-order-move').forEach(btn => {
      btn.onclick = () => {
        const book = btn.closest('li').dataset.book;
        this.move(book, this.order.indexOf(book) + Number(btn.dataset.move));
        this.drawList();
        const again = list.querySelector(`li[data-book="${CSS.escape(book)}"] [data-move="${btn.dataset.move}"]`);
        if (again && !again.disabled) again.focus();
      };
    });
    list.querySelectorAll('.book-order-handle').forEach(h => { h.onpointerdown = e => this.drag(e, h.closest('li')); });
  },

  move(book, to) {
    const from = this.order.indexOf(book);
    if (from < 0 || to < 0 || to >= this.order.length) return;
    this.order.splice(from, 1);
    this.order.splice(to, 0, book);
  },

  // Drag by the handle (mouse, finger or pen): the row follows the pointer, then drops.
  drag(e, row) {
    e.preventDefault();
    const list = row.parentElement;
    row.classList.add('dragging');
    const onMove = ev => {
      const over = document.elementFromPoint(ev.clientX, ev.clientY);
      const target = over && over.closest && over.closest('.book-order-row');
      if (target && target !== row && target.parentElement === list) {
        const r = target.getBoundingClientRect();
        list.insertBefore(row, ev.clientY > r.top + r.height / 2 ? target.nextSibling : target);
      }
      const box = list.getBoundingClientRect();
      if (ev.clientY < box.top + 30) list.scrollTop -= 12;
      else if (ev.clientY > box.bottom - 30) list.scrollTop += 12;
    };
    const onUp = () => {
      document.removeEventListener('pointermove', onMove);
      document.removeEventListener('pointerup', onUp);
      row.classList.remove('dragging');
      this.order = [...list.querySelectorAll('.book-order-row')].map(li => li.dataset.book);
      this.drawList();
    };
    document.addEventListener('pointermove', onMove);
    document.addEventListener('pointerup', onUp);
  },

  save() {
    Storage.state.bookOrder = { books: this.order.slice(), updatedAt: Date.now() };
    Storage.save();
    Storage.setStoryPref('storyPath', 'custom');
    this.close();
    if (typeof toast === 'function') toast(`Your order is set: ${this.order.slice(0, 2).join(', ')}, and on.`);
  },

  close() {
    const modal = document.getElementById('bookOrderModal');
    if (modal) modal.style.display = 'none';
    if (this.onDone) this.onDone();
  }
};

// "1 rest day saved", or how long until the first one. Rest days: see habits.js.
function restDayText(si) {
  if (si.restDays) return `${si.restDays} rest day${si.restDays === 1 ? '' : 's'} saved`;
  if (!si.streak) return '';
  return `${si.toNext} more day${si.toNext === 1 ? '' : 's'} to earn a rest day`;
}

function setStoryPath(path) {
  if (!(path in STORY_PATHS) || path === StoryEngine.pathId()) return;
  Storage.setStoryPref('storyPath', path);
}

function setStoryGames(mode) {
  if (!STORY_GAME_MODES[mode] || mode === StoryEngine.gamesMode()) return;
  Storage.setStoryPref('storyGames', mode);
}

function renderStoryProfile() {
  const el = document.getElementById('storyProfile');
  const d = Habits.display(Storage.state);
  const name = d.name || (typeof Cloud !== 'undefined' && Cloud && Cloud.profile && Cloud.profile.username) || '';
  el.innerHTML = `
    <div class="profile-card">
      <div class="profile-badge">${d.badge || '\u{1F4D6}'}</div>
      <div style="flex:1; min-width:0;">
        <div class="profile-name">${name ? escapeText(name) : 'Welcome'}${d.showStreak && d.streak ? ` <span class="profile-streak">\u{1F525} ${d.streak}</span>` : ''}</div>
        ${d.title ? `<div class="profile-title${d.style ? ' title-style-' + d.style : ''}"${d.color ? ` style="color:${d.color}"` : ''}>${escapeText(d.title)}</div>`
          : `<div class="profile-title">${name ? '' : 'Add your name and pick a badge in Settings'}</div>`}
      </div>
      <button class="secondary-btn profile-edit" type="button">Rewards</button>
    </div>`;
  el.querySelector('.profile-edit').onclick = () => openSettingsSection('profileSection');
}

// Quick goal choices, in minutes a day.
const GOAL_PRESETS = [5, 10, 15, 30, 45, 60];

// Meeting your goal unlocks a reward verse for that day or week, shown on the home screen.
// (KJV wording, checked against the text in versions/KJV.)
const GOAL_REWARD_VERSES = [
  { ref: 'Psalms 119:105', text: 'Thy word is a lamp unto my feet, and a light unto my path.' },
  { ref: 'Psalms 119:11', text: 'Thy word have I hid in mine heart, that I might not sin against thee.' },
  { ref: 'Isaiah 40:8', text: 'The grass withereth, the flower fadeth: but the word of our God shall stand for ever.' },
  { ref: 'Psalms 119:130', text: 'The entrance of thy words giveth light; it giveth understanding unto the simple.' },
  { ref: 'Psalms 1:2', text: 'But his delight is in the law of the LORD; and in his law doth he meditate day and night.' },
  { ref: 'James 1:22', text: 'But be ye doers of the word, and not hearers only, deceiving your own selves.' },
  { ref: 'Matthew 4:4', text: 'Man shall not live by bread alone, but by every word that proceedeth out of the mouth of God.' },
  { ref: 'Philippians 4:13', text: 'I can do all things through Christ which strengtheneth me.' },
  { ref: 'Galatians 6:9', text: 'And let us not be weary in well doing: for in due season we shall reap, if we faint not.' },
  { ref: 'Psalms 19:10', text: 'More to be desired are they than gold, yea, than much fine gold: sweeter also than honey and the honeycomb.' },
  { ref: 'Proverbs 3:5', text: 'Trust in the LORD with all thine heart; and lean not unto thine own understanding.' },
  { ref: 'Psalms 119:103', text: 'How sweet are thy words unto my taste! yea, sweeter than honey to my mouth!' }
];

// The same verse all day (or all week) for a given period, different from one period to the next.
function goalRewardVerse(periodKey) {
  let h = 0;
  for (let i = 0; i < periodKey.length; i++) h = (h * 31 + periodKey.charCodeAt(i)) >>> 0;
  return GOAL_REWARD_VERSES[h % GOAL_REWARD_VERSES.length];
}

// The goal tracker. Used on the Story home (compact) and in Settings.
function renderStoryGoal(el, opts) {
  if (!el) return;
  const p = Habits.goalProgress(Storage.state);
  if (!p) {
    el.innerHTML = opts && opts.compact
      ? `<div class="goal-card goal-empty"><div class="goal-empty-text"><span>Set a daily reading goal to track how you’re doing.</span>
          <div class="goal-presets">${GOAL_PRESETS.map(m => `<button class="chip" type="button" data-preset="${m}">${m === 60 ? '1 hour' : m + ' min'}</button>`).join('')}</div></div>
          <button class="secondary-btn goal-more" type="button">More options</button></div>`
      : '';
    el.querySelectorAll('[data-preset]').forEach(b => {
      b.onclick = () => {
        Storage.setGoal({ type: 'minutes', amount: Number(b.dataset.preset), per: 'day' });
        toast(`Goal set: ${Habits.describeGoal(Habits.activeGoal(Storage.state))}.`);
        renderStoryGoal(el, opts);
      };
    });
    const btn = el.querySelector('.goal-more');
    if (btn) btn.onclick = () => openSettingsSection('goalSection');
    return;
  }
  const dots = p.history.map(h => `<div class="goal-day${h.met ? ' met' : ''}${h.current ? ' current' : ''}${h.future ? ' future' : ''}" title="${escapeText(h.key)}: ${h.value}"><span>${h.met ? '&#10003;' : escapeText(h.label)}</span></div>`).join('');
  const cur = p.history.find(h => h.current);
  const reward = p.met && cur ? goalRewardVerse(cur.key) : null;
  el.innerHTML = `
    <div class="goal-card${p.met ? ' met' : ''}">
      ${p.met ? `<div class="goal-met-banner"><span class="goal-met-icon" aria-hidden="true">&#127881;</span><div><strong>Goal met ${escapeText(p.periodLabel)}!</strong><span>${p.inRow > 1 ? `${p.inRow} ${p.goal.per === 'day' ? 'days' : 'weeks'} in a row` : 'Well done'}</span></div></div>` : ''}
      <div class="goal-top">
        <span class="goal-title">${escapeText(Habits.describeGoal(p.goal))}</span>
        <span class="goal-count">${p.value} / ${p.target} ${escapeText(p.periodLabel)}</span>
      </div>
      <div class="goal-bar"><div style="width:${Math.round(p.fraction * 100)}%"></div></div>
      <div class="goal-days">${dots}</div>
      ${p.met ? '' : `<p class="goal-note">${p.target - p.value} more ${escapeText(Habits.GOAL_TYPES[p.goal.type].unit)}${p.target - p.value === 1 ? '' : 's'} to go ${p.periodLabel}.</p>`}
      ${reward ? `<div class="goal-reward"><div class="goal-reward-top"><p class="goal-reward-label">&#128275; Unlocked: your reward verse</p><button type="button" class="link-btn goal-reward-share">Share</button></div><blockquote>&ldquo;${escapeText(reward.text)}&rdquo;<cite>${escapeText(reward.ref)} KJV</cite></blockquote></div>` : ''}
    </div>`;
  const shareBtn = el.querySelector('.goal-reward-share');
  if (shareBtn && typeof shareGoalCard === 'function') shareBtn.onclick = () => shareGoalCard(p, reward);
}

function renderUpNext() {
  const upNext = document.getElementById('storyUpNext');
  const next = StoryEngine.nextUp();
  if (!next) {
    upNext.innerHTML = `<div class="up-next-card"><p class="section-heading" style="margin-top:0;">Path complete!</p><p class="hint">You’ve finished every Story stop on this path so far. More books are on the way. Meanwhile, keep reading in the Bible tab or play anything you’ve read in the Library.</p></div>`;
    return;
  }
  const draw = n => {
    const label = n.beat.label ? beatLabel(n.beat) : 'Loading…';
    upNext.innerHTML = `
      <div class="up-next-card">
        <p class="eyebrow" style="margin:0 0 4px;">Up next &middot; ${escapeText(n.arc.title)}</p>
        <p class="up-next-label">${escapeText(label)}</p>
        <button class="primary-btn" id="storyContinueBtn">${beatActionLabel(n.beat)} &rarr;</button>
      </div>`;
    document.getElementById('storyContinueBtn').onclick = () => runBeatAction(n.beat);
  };
  draw(next);
  if (!next.beat.label) {
    StoryEngine.nextUpLoaded().then(n => { if (n && document.getElementById('storyUpNext') === upNext) draw(n); }).catch(() => {});
  }
}

function renderSideReading() {
  const el = document.getElementById('storyAlso');
  const side = StoryEngine.sideReading();
  if (!side.length) { el.innerHTML = ''; return; }
  el.innerHTML = '<p class="section-heading">Also reading</p>';
  side.forEach(s => {
    const row = document.createElement('div');
    row.className = 'row side-row';
    row.innerHTML = `
      <div style="flex:1;">
        <div class="row-title">${escapeText(s.book)}</div>
        <div class="row-sub">${escapeText(s.arc.title)} &middot; ${escapeText(s.arc.range)}</div>
      </div>
      <button class="secondary-btn" type="button" style="margin:0; width:auto; padding:8px 12px;">Continue</button>`;
    row.querySelector('button').onclick = e => { e.stopPropagation(); runBeatAction(s.beat); };
    row.onclick = () => openStoryBook(s.book);
    el.appendChild(row);
  });
}

function lockedBookHint(book) {
  const books = StoryEngine.pathBooks();
  const prev = books[books.indexOf(book) - 1];
  return prev
    ? `Opens when you finish ${prev}, or read any chapter of ${book} in the Bible tab to start it now.`
    : `Read any chapter of ${book} in the Bible tab to start it now.`;
}

function storyBookRow(book) {
  const reason = StoryEngine.bookUnlockReason(book);
  const p = StoryEngine.bookProgress(book);
  const finished = StoryEngine.bookFinished(book);
  const row = document.createElement('div');
  row.className = 'row book-row' + (reason ? '' : ' locked');
  row.dataset.book = book;
  const status = !reason ? lockedBookHint(book)
    : finished ? `All ${p.arcs} arcs finished`
    : `${p.arcsDone} / ${p.arcs} arcs${reason === 'reading' && !StoryEngine.bookStarted(book) ? ' · opened early from your reading' : ''}`;
  row.innerHTML = `
    <div class="chk${finished ? ' done' : ''}">${finished ? '&#10003;' : reason ? '' : '&#128274;'}</div>
    <div style="flex:1;">
      <div class="row-title">${escapeText(book)}</div>
      <div class="row-sub">${escapeText(status)}</div>
      ${reason && !finished && p.total ? `<div class="mini-bar"><div style="width:${Math.round(100 * p.done / p.total)}%"></div></div>` : ''}
    </div>
    <div class="row-arrow">&rsaquo;</div>`;
  row.onclick = () => { if (reason) openStoryBook(book); else toast(lockedBookHint(book)); };
  return row;
}

// =====================================================================
// ONE BOOK: its arcs
// =====================================================================

let currentStoryBook = null;
let currentArcId = null;
let currentArcIndex = null;      // the arc's position on the reader's path (kept for older callers)

function openStoryBook(book) {
  currentStoryBook = book;
  renderStoryBook();
  setActiveNav('story');
  showView('view-storybook');
}

function renderStoryBook() {
  const book = currentStoryBook;
  const p = StoryEngine.bookProgress(book);
  document.getElementById('storyBookTitle').textContent = book;
  document.getElementById('storyBookSub').textContent = `${p.arcsDone} of ${p.arcs} arcs finished`;
  const info = document.getElementById('storyBookInfo');
  if (info) info.innerHTML = typeof bookInfoHtml === 'function' ? bookInfoHtml(book) : '';
  const list = document.getElementById('storyArcList');
  list.innerHTML = '';
  StoryEngine.arcsOfBook(book).forEach(arc => {
    const unlocked = StoryEngine.isArcUnlocked(arc);
    const prog = StoryEngine.arcProgress(arc);
    const complete = StoryEngine.isArcComplete(arc);
    const row = document.createElement('div');
    row.className = 'row arc-row' + (unlocked ? '' : ' locked');
    row.dataset.arc = arc.id;
    row.onclick = () => { if (unlocked) openArc(arc.id); else toast('Finish the arc before this one to open it.'); };
    row.innerHTML = `
      <div class="chk${complete ? ' done' : ''}">${complete ? '&#10003;' : unlocked ? '' : '&#128274;'}</div>
      <div style="flex:1;">
        <div class="row-title">${escapeText(arc.title)}</div>
        <div class="row-sub">${escapeText(arc.range)} &middot; ${prog.done} / ${prog.total} stops</div>
      </div>
      <div class="row-arrow">&rsaquo;</div>`;
    list.appendChild(row);
  });
}

// =====================================================================
// ONE ARC: its stops
// =====================================================================

// Accepts an arc id, or (for older callers) a position on the reader's path.
function openArc(arcRef) {
  const arc = typeof arcRef === 'number' ? StoryEngine.pathArcs()[arcRef] : StoryEngine.catalogArc(arcRef);
  if (!arc) return Promise.resolve();
  currentArcId = arc.id;
  currentArcIndex = StoryEngine.pathArcs().findIndex(a => a.id === arc.id);
  currentStoryBook = arc.book;
  const show = () => {
    const full = StoryEngine.full(arc);
    document.getElementById('arcTitle').textContent = full.title;
    document.getElementById('arcRange').textContent = full.range;
    document.getElementById('backFromArc').innerHTML = `&larr; ${escapeText(arc.book)}`;
    renderArcBeats();
    setActiveNav('story');
    showView('view-arc');
  };
  if (StoryEngine.isBookLoaded(arc.book)) { show(); return Promise.resolve(); }
  return StoryEngine.ensureBook(arc.book).then(show)
    .catch(() => toast('Couldn’t load this part of the Story. Check your connection and try again.'));
}

function renderArcBeats() {
  const arc = StoryEngine.getArc(currentArcId);
  const list = document.getElementById('arcBeatList');
  list.innerHTML = '';
  if (!arc) return;
  const visible = StoryEngine.visibleBeats(arc);
  visible.forEach((beat, vi) => {
    const bi = arc.beats.indexOf(beat);
    const unlocked = StoryEngine.isBeatUnlocked(arc, bi);
    const complete = StoryEngine.isBeatComplete(beat);
    const row = document.createElement('div');
    row.className = 'beat-row' + (complete ? ' done' : '') + (unlocked ? ' clickable' : ' locked');
    const canAct = unlocked && !complete;
    row.onclick = () => { if (unlocked) runBeatAction(beat); };
    row.innerHTML = `
      <div class="chk${complete ? ' done' : ''}">${complete ? '&#10003;' : unlocked ? (vi + 1) : '&#128274;'}</div>
      <div style="flex:1;">
        <div class="row-title">${escapeText(beatLabel(beat))}</div>
      </div>
      ${canAct ? `<button class="secondary-btn beat-action" type="button" style="margin:0; width:auto; padding:8px 12px;">${beatActionLabel(beat)}</button>` : ''}`;
    const btn = row.querySelector('.beat-action');
    if (btn) btn.onclick = e => { e.stopPropagation(); runBeatAction(beat); };
    list.appendChild(row);
  });
  const hidden = arc.beats.length - visible.length;
  if (hidden) {
    const note = document.createElement('p');
    note.className = 'hint';
    note.textContent = `${hidden} game${hidden === 1 ? ' is' : 's are'} hidden by your Story settings. You can still play everything you’ve read in the Library.`;
    list.appendChild(note);
  }
}
