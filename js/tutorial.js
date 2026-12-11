// tutorial.js
// The first-run welcome tour. It opens the first time someone uses the app and walks them
// through getting set up, then shows them around:
//   1. Welcome
//   2. Bible version (only the ready ones can be picked; the rest say "Coming soon")
//   3. Your name and a badge (and how rewards unlock)
//   4. A reading goal, and whether they'd like reminders (or none)
//   5. A short tour of the app: the Story home, the Bible tab, the Library (games,
//      devotionals, notes, plans), Friends and Settings, with a spotlight on each
//   6. Last, it opens their first reading and shows them around it for real, letting them
//      try each part: the Scripture / Devotional / Notes tabs, selecting a verse, notes,
//      Study help and its search (shown, not opened, so nobody leaves the app), Side by
//      side, Aa, and Next. It ends with them on that reading, ready to start.
// "Skip tutorial" is on every step, Back goes back a step, and Settings > Help has
// "Replay the tutorial" to see it again at any time. Finishing or skipping sets
// Storage.state.tutorialDone so it only opens by itself once.

const TUTORIAL_GOALS = [
  { id: 'none', label: 'No goal for now', goal: null },
  { id: 'm5', label: '5 min a day', goal: { type: 'minutes', amount: 5, per: 'day' } },
  { id: 'm10', label: '10 min a day', goal: { type: 'minutes', amount: 10, per: 'day' } },
  { id: 'm15', label: '15 min a day', goal: { type: 'minutes', amount: 15, per: 'day' } },
  { id: 'c1', label: '1 chapter a day', goal: { type: 'chapters', amount: 1, per: 'day' } },
  { id: 'd3', label: '3 days a week', goal: { type: 'days', amount: 3, per: 'week' } }
];

const Tutorial = {
  step: 0,
  el: null,
  choices: null,
  readingBeat: null,          // the Story stop the reading part of the tour opened
  seenTabs: new Set(),        // reading tabs tried so far (Scripture, Devotional, Notes)

  // Opens by itself only for someone new (no tour yet and no version chosen in the old prompt).
  // (tutorialStarted means a tour was begun but not finished, say the app was closed halfway:
  // pick it up again next time.)
  maybeStart() {
    const st = Storage.state;
    if (this.el || st.tutorialDone || (st.versionChosen && !st.tutorialStarted)) return false;
    this.start();
    return true;
  },

  start() {
    if (this.el) return;
    const st = Storage.state;
    const goal = Habits.activeGoal(st);
    const match = goal && TUTORIAL_GOALS.find(g => g.goal && g.goal.type === goal.type && g.goal.amount === goal.amount && g.goal.per === goal.per);
    const rem = typeof Reminders !== 'undefined' ? Reminders.normalize(st.reminder) : { freq: 'none', time: '07:00' };
    this.choices = {
      name: (st.profile && st.profile.name) || '',
      badge: (st.profile && st.profile.badge) || '',
      goal: goal ? (match ? match.id : 'keep') : 'none',
      remind: st.reminder && rem.freq !== 'none' ? 'daily' : 'none',
      time: rem.time || '07:00'
    };
    this.step = 0;
    this.readingBeat = null;
    this.seenTabs = new Set();
    st.tutorialStarted = true;
    Storage.save();
    this.el = document.createElement('div');
    this.el.className = 'tutorial-overlay';
    this.el.setAttribute('role', 'dialog');
    this.el.setAttribute('aria-modal', 'true');
    this.el.setAttribute('aria-labelledby', 'tutTitle');
    this.el.innerHTML = '<div class="tutorial-spot" aria-hidden="true"></div><div class="tutorial-card"></div>';
    document.body.appendChild(this.el);
    document.body.classList.add('tutorial-open');
    this._onKey = e => { if (e.key === 'Escape') this.finish(true); };
    this._onResize = () => this.place();
    this._guard = e => this.guard(e);
    document.addEventListener('keydown', this._onKey);
    window.addEventListener('resize', this._onResize);
    document.addEventListener('click', this._guard, true);
    document.addEventListener('pointerdown', this._guard, true);
    if (typeof showTab === 'function') showTab('story');
    this.enter();
  },

  // The steps, in order. Each can have:
  //   spot         the part of the screen to light up
  //   interactive  the lit-up part can be tapped (a "try it" step)
  //   cardAt       'bottom' keeps the card low, out of the way of the page
  //   reading      the step happens on the reading screen (opened if needed); tab: which tab
  //   before/after get the screen ready, and tidy up when leaving the step
  //   bind         hook up the card's own controls (runs every time the card is drawn)
  //   listen       watch the page while the step is showing (stops when the step changes)
  //   skipIf       leave the step out (say, no reading to open)
  steps() {
    return [
      { id: 'welcome', html: () => `
          <div class="tut-hero" aria-hidden="true">&#128214;</div>
          <p class="tut-eyebrow">Welcome</p>
          <h2 id="tutTitle" class="tut-title">Welcome to Code Bible</h2>
          <p class="tut-text">Read the whole Bible one chapter at a time, with short devotionals, your own notes, and games that help it stick.</p>
          <p class="tut-text">Let&rsquo;s get you set up. It takes about a minute.</p>`,
        next: 'Let’s go' },

      { id: 'version', html: () => `
          <p class="tut-eyebrow">Step 1 of 3</p>
          <h2 id="tutTitle" class="tut-title">Which Bible version would you like?</h2>
          <p class="tut-text">The King James is the classic. The Berean Standard and World English Bibles use modern English. You can switch any time in Settings.</p>
          <div class="version-grid tut-version-grid" id="tutVersionGrid"></div>
          <p class="tut-small">You can change this any time in Settings.</p>`,
        bind: card => {
          const grid = card.querySelector('#tutVersionGrid');
          const draw = () => fillVersionGrid(grid, version => { setBibleVersion(version); draw(); });
          draw();
        },
        save: () => { setBibleVersion(Bible.activeVersion()); } },

      { id: 'profile', html: () => {
          const badges = Habits.REWARDS.filter(r => r.kind === 'badge');
          const open = badges.filter(r => Habits.isUnlocked(r, Storage.state));
          const locked = badges.filter(r => !Habits.isUnlocked(r, Storage.state)).slice(0, 4);
          const pick = this.choices.badge || (open[0] && open[0].id) || '';
          this.choices.badge = pick;
          return `
          <p class="tut-eyebrow">Step 2 of 3</p>
          <h2 id="tutTitle" class="tut-title">What should we call you?</h2>
          <input type="text" id="tutName" class="tut-input" maxlength="30" placeholder="Your name" autocomplete="given-name" value="${escapeText(this.choices.name)}">
          <p class="tut-text" style="margin-top:16px;">Pick a badge to show beside your name.</p>
          <div class="reward-grid tut-badges">
            ${open.map(r => `<button type="button" class="reward-chip${r.id === pick ? ' active' : ''}" data-badge="${r.id}" aria-pressed="${r.id === pick}"><span class="reward-icon">${r.icon}</span>${escapeText(r.name)}</button>`).join('')}
            ${locked.map(r => `<span class="reward-chip locked" title="${escapeText(Habits.requirement(r))}"><span class="reward-icon">${r.icon}</span>${escapeText(r.name)} <span class="reward-lock">&#128274; ${escapeText(Habits.requirement(r))}</span></span>`).join('')}
          </div>
          <p class="tut-small">Badges, titles and title colours unlock as you keep coming back to read, and once unlocked they&rsquo;re yours to keep. Change them any time under Settings &rsaquo; Your name &amp; rewards.</p>`;
        },
        bind: card => {
          const name = card.querySelector('#tutName');
          name.oninput = () => { this.choices.name = name.value; };
          card.querySelectorAll('[data-badge]').forEach(b => {
            b.onclick = () => {
              this.choices.badge = b.dataset.badge;
              card.querySelectorAll('[data-badge]').forEach(x => { x.classList.toggle('active', x === b); x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
            };
          });
        },
        save: () => {
          const changes = { name: this.choices.name.trim().slice(0, 30) };
          if (this.choices.badge) changes.badge = this.choices.badge;
          Storage.setProfile(changes);
        } },

      { id: 'goal', html: () => {
          const c = this.choices;
          const chip = (attr, val, label, on) => `<button type="button" class="chip${on ? ' active' : ''}" ${attr}="${val}" aria-pressed="${on}">${label}</button>`;
          return `
          <p class="tut-eyebrow">Step 3 of 3</p>
          <h2 id="tutTitle" class="tut-title">Set a reading goal</h2>
          <p class="tut-text">A small goal makes it a habit. Your progress shows on the home screen, and meeting it unlocks a reward verse.</p>
          <div class="section-chips tut-chips">
            ${c.goal === 'keep' ? chip('data-goal', 'keep', escapeText(Habits.describeGoal(Habits.activeGoal(Storage.state))), true) : ''}
            ${TUTORIAL_GOALS.map(g => chip('data-goal', g.id, g.label, c.goal === g.id)).join('')}
          </div>
          <p class="tut-text" style="margin-top:16px;">Would you like a reminder?</p>
          <div class="section-chips tut-chips">
            ${chip('data-remind', 'none', 'No reminders', c.remind === 'none')}
            ${chip('data-remind', 'daily', 'Remind me every day', c.remind === 'daily')}
          </div>
          ${c.remind === 'daily' ? `<label class="reminder-row tut-time">At <input type="time" id="tutTime" value="${escapeText(c.time)}"></label>
            <p class="tut-small">Reminders go in your own calendar. Once you&rsquo;re in, open Settings &rsaquo; Reading reminders and tap &ldquo;Add to calendar&rdquo;.</p>` : '<p class="tut-small">You can set a goal or reminders later in Settings.</p>'}`;
        },
        bind: card => {
          card.querySelectorAll('[data-goal]').forEach(b => { b.onclick = () => { this.choices.goal = b.dataset.goal; this.render(); }; });
          card.querySelectorAll('[data-remind]').forEach(b => { b.onclick = () => { this.choices.remind = b.dataset.remind; this.render(); }; });
          const t = card.querySelector('#tutTime');
          if (t) t.onchange = () => { this.choices.time = t.value || '07:00'; };
        },
        save: () => {
          const c = this.choices;
          if (c.goal !== 'keep') {
            const g = TUTORIAL_GOALS.find(x => x.id === c.goal);
            Storage.setGoal(g ? g.goal : null);
          }
          if (typeof Reminders !== 'undefined') {
            const r = Reminders.normalize(Storage.state.reminder);
            Storage.state.reminder = Object.assign(r, c.remind === 'daily' ? { freq: 'daily', time: c.time } : { freq: 'none' }, { updatedAt: Date.now() });
            Storage.save();
          }
        } },

      { id: 'tour-story', spot: '.bottom-nav [data-tab="story"]', before: () => showTab('story'), html: () => `
          <p class="tut-eyebrow">Quick tour &middot; Story</p>
          <h2 id="tutTitle" class="tut-title">Your home: the Story</h2>
          <p class="tut-text">Follow the Bible&rsquo;s story one stop at a time: readings, short recaps, devotionals and games. <strong>Up next</strong> always takes you to where you left off.</p>` },

      { id: 'tour-home', spot: '#storyProfile', before: () => showTab('story'), html: () => `
          <p class="tut-eyebrow">Quick tour &middot; You</p>
          <h2 id="tutTitle" class="tut-title">Your name, streak &amp; goal</h2>
          <p class="tut-text">Your badge and title sit up here, with your day streak and your reading goal just below. When you meet your goal, the home screen celebrates with you.</p>` },

      { id: 'open-reading', before: () => showTab('story'), html: () => {
          const name = (Storage.state.profile && Storage.state.profile.name) || '';
          return `
          <div class="tut-hero" aria-hidden="true">&#128214;</div>
          <p class="tut-eyebrow">Last part</p>
          <h2 id="tutTitle" class="tut-title">Let&rsquo;s open your first reading${name ? ', ' + escapeText(name) : ''}</h2>
          <p class="tut-text">We&rsquo;ll show you around the reading screen: the devotional, taking notes, looking things up and reading side by side. You can try each one as we go.</p>`;
        },
        next: 'Open my first reading',
        skipIf: () => !this.readingTarget() },

      // ---- on the real reading screen ----
      { id: 'read-tabs', reading: true, spot: '#storyReadTabs', interactive: true, cardAt: 'bottom', html: () => {
          const tab = typeof storyReadTab !== 'undefined' ? storyReadTab : 'scripture';
          this.seenTabs.add(tab);
          const hasDev = !!(storyReadBeat && storyReadBeat.devotional);
          const tick = t => this.seenTabs.has(t) ? ' done' : '';
          const text = {
            scripture: `<strong>Scripture</strong> is the passage itself. ${hasDev ? 'Now tap <strong>Devotional</strong> up there to see what it holds.' : 'Tap <strong>Notes</strong> up there to see your notes page.'}`,
            devotional: `The <strong>Devotional</strong> is a short reflection on what you just read, a question to think over, and space to write your answer. It&rsquo;s saved, and you&rsquo;ll find it again in Library &rsaquo; Devotionals. Now tap <strong>Notes</strong>.`,
            notes: `<strong>Notes</strong> are yours for the whole chapter, saved as you type. Everything you write is gathered in Library &rsaquo; Notes.${this.seenTabs.has('scripture') ? '' : ' Tap <strong>Scripture</strong> to go back to the reading.'}`
          }[tab] || '';
          return `
          <p class="tut-eyebrow">Reading &middot; Try it</p>
          <h2 id="tutTitle" class="tut-title">Read, reflect, write it down</h2>
          <div class="tut-checks" aria-hidden="true"><span class="${tick('scripture')}">Scripture</span>${hasDev ? `<span class="${tick('devotional')}">Devotional</span>` : ''}<span class="${tick('notes')}">Notes</span></div>
          <p class="tut-text">${text}</p>`;
        },
        listen: () => {
          const tabs = document.getElementById('storyReadTabs');
          if (tabs) tabs.addEventListener('click', () => setTimeout(() => this.render(), 0), { signal: this.stepSignal });
        } },

      { id: 'read-verse', reading: true, tab: 'scripture', spot: '#storyReadBody .verse', interactive: true, html: () => {
          const picked = typeof VerseNotes !== 'undefined' && VerseNotes.selection.size > 0;
          return `
          <p class="tut-eyebrow">Notes &middot; Try it</p>
          <h2 id="tutTitle" class="tut-title">Tap a verse</h2>
          <p class="tut-text">${picked ? 'Nice! That verse is selected. Tap more verses to add them, or tap it again to let go.' : 'Tap verse 1 to select it. Later you can select a few at once.'}</p>`;
        },
        listen: () => {
          const body = document.getElementById('storyReadBody');
          if (body) body.addEventListener('click', () => setTimeout(() => this.render(), 0), { signal: this.stepSignal });
        } },

      { id: 'read-fab', reading: true, tab: 'scripture', spot: '#noteFabBar', html: () => `
          <p class="tut-eyebrow">Notes</p>
          <h2 id="tutTitle" class="tut-title">Note it, quote it, look it up</h2>
          <ul class="tut-list">
            <li><strong>+</strong> attaches a note to the verse. A small pencil marks it so you can find it again.</li>
            <li><strong>Add to notes</strong> copies the verse into your chapter notes.</li>
            <li>The <strong>colors</strong> highlight it, <strong>Save</strong> keeps it in a section you name, and <strong>&times;</strong> lets go of it.</li>
            <li><strong>Look up</strong> opens Study help for the verse. Let&rsquo;s peek at that next.</li>
          </ul>`,
        before: () => this.ensureSelection() },

      { id: 'read-lookup', reading: true, tab: 'scripture', spot: '#studyModal .study-search', html: () => `
          <p class="tut-eyebrow">Study help</p>
          <h2 id="tutTitle" class="tut-title">Look things up</h2>
          <p class="tut-text">Study help shows related verses and links to trusted Bible sites for whatever you&rsquo;ve selected. The search box adds the verse to your search for you, so &ldquo;what does firmament mean&rdquo; searches with the verse included.</p>
          <p class="tut-small">These open in a new tab, so we&rsquo;ll stay here for now. Find Study help any time by selecting a verse and tapping Look up.</p>`,
        before: () => {
          this.ensureSelection();
          if (typeof StudyHelp !== 'undefined' && !StudyHelp.isOpen() && typeof VerseNotes !== 'undefined') StudyHelp.open(VerseNotes.studyContext());
        },
        after: () => { if (typeof StudyHelp !== 'undefined' && StudyHelp.isOpen()) StudyHelp.close(); } },

      { id: 'read-split', reading: true, tab: 'scripture', spot: '#splitToggleRead', interactive: true, html: () => {
          const wide = typeof splitAvailable === 'function' && splitAvailable();
          const on = typeof splitOn === 'function' && splitOn();
          return `
          <p class="tut-eyebrow">Side by side${wide ? ' &middot; Try it' : ''}</p>
          <h2 id="tutTitle" class="tut-title">Your notes beside the reading</h2>
          <p class="tut-text">${wide
            ? (on ? 'Your notes now sit right next to the passage, so you can read and write at the same time. Tap it again to switch it off.' : 'Tap <strong>Side by side</strong> to put your notes right next to the passage, so you can read and write at the same time.')
            : 'On a computer, tablet, or a phone turned sideways, <strong>Side by side</strong> puts your notes right next to the passage, so you can read and write at the same time.'}</p>`;
        },
        listen: () => {
          const b = document.getElementById('splitToggleRead');
          if (b) b.addEventListener('click', () => setTimeout(() => this.render(), 0), { signal: this.stepSignal });
        } },

      { id: 'read-aa', reading: true, spot: '#aaStoryRead', html: () => `
          <p class="tut-eyebrow">Reading settings</p>
          <h2 id="tutTitle" class="tut-title">Make it comfortable</h2>
          <p class="tut-text"><strong>Aa</strong> changes the text size, switches dark mode, and has <strong>Reading only</strong>, which hides the buttons so it&rsquo;s just the words.</p>` },

      { id: 'read-next', reading: true, spot: '#storyReadNextBtn', html: () => `
          <p class="tut-eyebrow">Keep going</p>
          <h2 id="tutTitle" class="tut-title">Next takes you onward</h2>
          <p class="tut-text">When you&rsquo;ve finished reading, tap <strong>Next</strong>. It marks this stop done and takes you to what comes next, often a quick game about what you read.</p>` },

      { id: 'done', html: () => {
          const name = (Storage.state.profile && Storage.state.profile.name) || '';
          return `
          <div class="tut-hero" aria-hidden="true">&#10024;</div>
          <h2 id="tutTitle" class="tut-title">You&rsquo;re all set${name ? ', ' + escapeText(name) : ''}!</h2>
          <p class="tut-text">Your first reading is right here. Take it one chapter at a time.</p>
          <p class="tut-small">You can replay this tutorial any time from Settings &rsaquo; Help.</p>`;
        },
        next: 'Start reading' }
    ];
  },

  // The Story stop the reading part of the tour opens: where the reader is up to.
  readingTarget() {
    if (typeof StoryEngine === 'undefined') return null;
    const n = StoryEngine.nextUp();
    return n && n.beat && n.beat.type === 'read' ? n.beat : null;
  },

  // Make sure the reading screen is open (going Back into it, or after a reload).
  ensureReading(tab) {
    const open = document.getElementById('view-story-read').classList.contains('active') && storyReadBeat;
    if (!open) {
      const beat = this.readingBeat || this.readingTarget();
      if (!beat || typeof runBeatAction !== 'function') return false;
      this.readingBeat = beat;
      runBeatAction(beat);
    }
    if (tab && storyReadTab !== tab) { storyReadTab = tab; renderStoryReadTab(); }
    return true;
  },

  // A verse selected for the note and lookup steps (selects the first one if none is).
  ensureSelection() {
    if (typeof VerseNotes === 'undefined' || VerseNotes.selection.size) return;
    const v = document.querySelector('#storyReadBody .verse');
    if (v) this.selfClick(v);
  },

  // A tap the tour makes itself, which its own guard lets through.
  selfClick(el) {
    this._self = true;
    try { el.click(); } finally { this._self = false; }
  },

  clearSelection() {
    if (typeof VerseNotes === 'undefined' || !VerseNotes.selection.size) return;
    document.querySelectorAll('#storyReadBody .verse.selected').forEach(v => this.selfClick(v));
  },

  // Get the screen ready for the current step, then draw it (waiting for the Bible text to load
  // when the step points at it).
  enter() {
    if (this.stepAbort) this.stepAbort.abort();
    this.stepAbort = new AbortController();
    this.stepSignal = this.stepAbort.signal;
    const s = this.steps()[this.step];
    if (s.reading) this.ensureReading(s.tab);
    if (s.before) s.before();
    this.render();
    if (s.listen) s.listen();
    if (s.spot && !document.querySelector(s.spot)) {
      const token = this.stepSignal;
      let tries = 0;
      const wait = () => {
        if (token.aborted || !this.el) return;
        if (s.before && !document.querySelector(s.spot)) s.before();
        if (document.querySelector(s.spot) || ++tries > 40) this.render(); else setTimeout(wait, 100);
      };
      setTimeout(wait, 100);
    }
  },

  render() {
    if (!this.el) return;
    const steps = this.steps();
    const s = steps[this.step];
    const card = this.el.querySelector('.tutorial-card');
    const last = this.step === steps.length - 1;
    card.innerHTML = `
      <div class="tut-top">
        <div class="tut-dots" aria-label="Step ${this.step + 1} of ${steps.length}">${steps.map((x, i) => `<span class="${i === this.step ? 'on' : i < this.step ? 'done' : ''}"></span>`).join('')}</div>
        ${last ? '' : '<button type="button" class="tut-skip" data-tut="skip">Skip tutorial</button>'}
      </div>
      <div class="tut-body">${s.html()}</div>
      <div class="tut-actions">
        ${this.step > 0 ? '<button type="button" class="secondary-btn" data-tut="back">Back</button>' : ''}
        <button type="button" class="primary-btn" data-tut="next">${s.next || 'Next'}${last ? '' : ' &rarr;'}</button>
      </div>`;
    if (s.bind) s.bind(card);
    card.querySelector('[data-tut="next"]').onclick = () => this.go(1);
    const back = card.querySelector('[data-tut="back"]');
    if (back) back.onclick = () => this.go(-1);
    const skip = card.querySelector('[data-tut="skip"]');
    if (skip) skip.onclick = () => this.finish(true);
    this.el.classList.toggle('has-spot', !!s.spot);
    this.el.classList.toggle('tut-interactive', !!s.interactive);
    this.el.dataset.step = s.id;
    this.place();
    const focus = card.querySelector('input') || card.querySelector('[data-tut="next"]');
    if (focus && !s.interactive) setTimeout(() => { try { focus.focus({ preventScroll: true }); } catch (e) { focus.focus(); } }, 30);
  },

  // Move the spotlight onto this step's part of the screen and put the card beside it.
  place() {
    if (!this.el) return;
    const s = this.steps()[this.step];
    const spot = this.el.querySelector('.tutorial-spot');
    const card = this.el.querySelector('.tutorial-card');
    card.style.top = card.style.bottom = card.style.left = card.style.right = '';
    card.classList.remove('tut-near', 'tut-side');
    const target = s.spot ? document.querySelector(s.spot) : null;
    if (!target || !target.getClientRects().length) { spot.style.display = 'none'; this.el.classList.remove('has-spot'); return; }
    if (target.scrollIntoView && !target.closest('.bottom-nav') && !target.closest('.story-read-nextbar')) target.scrollIntoView({ block: 'center' });
    const r = target.getBoundingClientRect();
    const pad = 6;
    spot.style.display = 'block';
    spot.style.left = (r.left - pad) + 'px';
    spot.style.top = (r.top - pad) + 'px';
    spot.style.width = (r.width + pad * 2) + 'px';
    spot.style.height = (r.height + pad * 2) + 'px';
    card.classList.add('tut-near');
    const W = window.innerWidth, H = window.innerHeight;
    if (s.cardAt === 'bottom') {               // keep the middle clear (say, to see the tab just opened)
      const bar = document.getElementById('storyReadNextBar');
      const top = bar && bar.offsetParent !== null ? bar.getBoundingClientRect().top : H;
      card.style.bottom = (H - top + 12) + 'px';
    } else if (r.right < 160 && W >= 700) {           // the nav rail down the left on wide screens
      card.classList.add('tut-side');
      card.style.left = (r.right + 20) + 'px';
      card.style.top = Math.max(16, Math.min(H - card.offsetHeight - 16, r.top + r.height / 2 - card.offsetHeight / 2)) + 'px';
    } else if (r.top + r.height / 2 > H / 2) { // lower half: card above it
      card.style.bottom = Math.min(H - card.offsetHeight - 16, H - r.top + 16) + 'px';
    } else {                                   // upper half: card below it
      card.style.top = Math.min(H - card.offsetHeight - 16, r.bottom + 16) + 'px';
    }
  },

  go(dir) {
    const steps = this.steps();
    const s = steps[this.step];
    if (dir > 0 && s.save) s.save();
    if (s.after) s.after();
    if (dir > 0 && this.step === steps.length - 1) { this.finish(false); return; }
    if (dir > 0 && s.id === 'open-reading') {
      this.readingBeat = this.readingTarget();
      this.seenTabs = new Set();
    }
    // Leave out steps that don't apply (no reading to open, so none of the reading steps).
    const skip = x => (x.skipIf && x.skipIf()) || (x.reading && !this.readingBeat);
    let i = this.step + dir;
    while (steps[i] && skip(steps[i])) i += dir;
    if (!steps[i]) { if (dir > 0) { this.finish(false); return; } i = this.step; }
    this.step = Math.max(0, Math.min(steps.length - 1, i));
    this.enter();
  },

  // While a step is showing, only the card (and, on "try it" steps, the lit-up part) can be
  // tapped, so nobody wanders off mid-tour.
  guard(e) {
    if (!this.el || this._self) return;
    if (this.el.querySelector('.tutorial-card').contains(e.target)) return;
    const s = this.steps()[this.step];
    const target = s.interactive && s.spot ? document.querySelector(s.spot) : null;
    if (target && target.contains(e.target)) return;
    e.preventDefault();
    e.stopPropagation();
  },

  // skipped: closed early. Anything chosen so far is kept; the version defaults to KJV.
  finish(skipped) {
    if (!this.el) return;
    const s = this.steps()[this.step];
    if (s.after) s.after();
    if (this.stepAbort) this.stepAbort.abort();
    Storage.state.tutorialDone = true;
    Storage.state.tutorialStarted = false;
    if (!Storage.state.versionChosen) setBibleVersion(Bible.activeVersion());
    Storage.save();
    this.el.remove();
    this.el = null;
    document.body.classList.remove('tutorial-open');
    document.removeEventListener('keydown', this._onKey);
    window.removeEventListener('resize', this._onResize);
    document.removeEventListener('click', this._guard, true);
    document.removeEventListener('pointerdown', this._guard, true);
    const inReading = document.getElementById('view-story-read').classList.contains('active');
    if (inReading) {
      // Leave them on the reading, ready to go.
      this.clearSelection();
      if (storyReadTab !== 'scripture') { storyReadTab = 'scripture'; renderStoryReadTab(); }
      window.scrollTo(0, 0);
    } else if (typeof showTab === 'function') showTab('story');
    if (skipped && typeof toast === 'function') toast('Tutorial skipped. You can replay it any time from Settings.');
    if (!skipped && !inReading) {
      const go = document.getElementById('storyContinueBtn');
      if (go) go.click();
    }
    if (typeof maybeShowGoalCelebration === 'function') setTimeout(maybeShowGoalCelebration, 600);
  }
};
