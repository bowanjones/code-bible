// storage.js
// Everything that touches persistence lives here. Today that's localStorage.
// Swapping to a backend (Supabase, Firebase, your own API) later should mean
// changing this file only — the rest of the app just calls Storage.get/set.

const STORE_KEY = 'bible-companion-v1';

// The parts Settings > Start over can clear on their own, and the saved fields each one covers.
// (cloud.js uses this too: after a part is cleared, that copy wins when two devices merge.)
const RESET_PARTS = {
  reading: { label: 'Chapters I\u2019ve read', fields: ['progress', 'readOn', 'booksFinished'], empty: () => ({ progress: {}, readOn: {}, booksFinished: {} }) },
  story: { label: 'Story progress', fields: ['storyProgress'], empty: () => ({ storyProgress: { completedBeats: {} } }) },
  notes: { label: 'Notes and devotionals', fields: ['notes', 'verseNotes', 'devotionals'], empty: () => ({ notes: {}, verseNotes: {}, devotionals: {} }) },
  games: { label: 'Game high scores and journeys', fields: ['highScores', 'journeys'], empty: () => ({ highScores: {}, journeys: {} }) }
};

const Storage = {
  state: {
    progress: {}, notes: {}, verseNotes: {}, devotionals: {}, gameData: {}, highScores: {}, journeys: {}, friends: [], lastReadDate: null, streak: 0,
    theme: 'light', textSize: 'medium', bibleVersion: 'KJV', versionChosen: false, splitView: false,
    storyProgress: { completedBeats: {} },
    // Story options (see StoryEngine): reading order, and which games appear in the Story.
    storyPath: 'canonical', storyGames: 'all', prefsUpdatedAt: 0,
    // Daily habit (see habits.js): days the app was opened, what was done each day, the
    // reading goal, and the reader's name, badge and title.
    checkins: {}, activity: {}, goal: null, profile: {}
  },

  load() {
    try {
      const raw = localStorage.getItem(STORE_KEY);
      if (raw) this.state = Object.assign(this.state, JSON.parse(raw));
    } catch (e) { /* ignore corrupt storage */ }
    if (typeof Habits !== 'undefined') Habits.migrate(this.state);

    this.dropOldStarterData();
    return this.state;
  },

  // Earlier versions copied the Genesis 1 game pack into every reader's saved data, and
  // wrote a sample note into their Genesis 1 notes. Genesis 1 is now a built-in pack like
  // every other chapter (js/packs/01-genesis.js), so remove those copies, but only when
  // they are still exactly what the app put there: anything the reader changed is kept.
  dropOldStarterData() {
    const pack = this.state.gameData && this.state.gameData['Genesis-1'];
    if (pack && pack.sections && pack.sections[0] && pack.sections[0].heading === 'Days 1 through 3: forming' &&
        pack.quiz && pack.quiz[0] && /^What Hebrew word is used for God's act of creating/.test(pack.quiz[0].q)) {
      delete this.state.gameData['Genesis-1'];
    }
    const sample = 'Genesis 1 is the account of the seven days of creation. God speaks the ordered ' +
      'universe into being, culminating in humanity, made in his image and likeness ' +
      '(v.26-27), and declares it all "very good."';
    if (this.state.notes && this.state.notes['Genesis-1'] === sample) delete this.state.notes['Genesis-1'];
  },

  save() {
    try { localStorage.setItem(STORE_KEY, JSON.stringify(this.state)); }
    catch (e) { /* storage full or unavailable */ }
    // Lets the app notice the moment a reading goal is met (app.js checkGoalMet).
    if (typeof onStorageSaved === 'function') onStorageSaved();
  },

  // Settings > Start over: clear some parts (keys of RESET_PARTS), keeping everything else.
  resetParts(parts, now) {
    const when = now || Date.now();
    this.state.resets = Object.assign({}, this.state.resets);
    parts.filter(p => RESET_PARTS[p]).forEach(p => {
      Object.assign(this.state, RESET_PARTS[p].empty());
      this.state.resets[p] = when;
    });
    this.save();
  },

  // Read the whole Bible? Start again: the finished read-through is kept (and counts toward
  // rewards, see Habits.readThroughCount), and the chapter ticks are cleared for the next one.
  // Badges, titles, notes, streaks and Story progress all stay.
  readAgain(now) {
    if (typeof Habits === 'undefined') return false;
    const total = typeof TOTAL_CHAPTERS !== 'undefined' ? TOTAL_CHAPTERS : 1189;
    const done = Object.values(this.state.progress || {}).filter(Boolean).length;
    if (done < total) return false;
    const dates = Object.values(this.state.readOn || {}).filter(Boolean).sort();
    const today = Habits.dayKey(now ? new Date(now) : new Date());
    this.state.readThroughs = (this.state.readThroughs || []).concat([{ started: dates[0] || null, finished: dates[dates.length - 1] || today }]);
    this.resetParts(['reading'], now);
    return true;
  },

  key(book, chapter) {
    return `${book}-${chapter}`;
  },

  markRead(book, chapter) {
    const k = this.key(book, chapter);
    const wasDone = !!this.state.progress[k];
    if (wasDone) {
      delete this.state.progress[k];
      if (this.state.readOn) delete this.state.readOn[k];
    } else {
      this.state.progress[k] = true;
      this.state.lastReadDate = new Date().toDateString();
      if (typeof Habits !== 'undefined') {
        const today = Habits.dayKey();
        (this.state.readOn || (this.state.readOn = {}))[k] = today;      // when, for the recaps
        Habits.addActivity(this.state, 'chapters', 1);
        if (typeof verseCount === 'function') Habits.addActivity(this.state, 'verses', verseCount(book, chapter));
        this.checkBookFinished(book, today);
      }
      // Note: this intentionally does NOT complete any Story stop. Story mode tracks its
      // own progress strictly through its own sequence (Storage.completeBeat, called from
      // the Story flow itself). Reading a chapter here does open that book in the Story
      // early, though (see StoryEngine.bookUnlockReason).
    }
    this.save();
    return !wasDone;
  },

  // The first time every chapter of a book is read, record the day and tell the app, which
  // celebrates (see celebrate.js). Un-marking a chapter later never takes this away.
  checkBookFinished(book, today) {
    const row = typeof BOOKS !== 'undefined' && BOOKS.find(b => b[0] === book);
    if (!row) return false;
    const finished = this.state.booksFinished || (this.state.booksFinished = {});
    if (finished[book]) return false;
    for (let c = 1; c <= row[1]; c++) if (!this.state.progress[this.key(book, c)]) return false;
    finished[book] = today;
    if (typeof this.onBookFinished === 'function') this.onBookFinished(book);
    return true;
  },

  // Anything the reader writes (a chapter note, a verse note, a devotional) counts toward
  // "notes written" in the recaps.
  countNote() { if (typeof Habits !== 'undefined') Habits.addActivity(this.state, 'notes', 1); },

  // ---------- Daily habit (habits.js) ----------
  // Called when the app opens (and when it comes back to the front on a new day).
  checkIn() {
    if (typeof Habits === 'undefined') return { isNewDay: false, newUnlocks: [] };
    const r = Habits.checkIn(this.state);
    this.state.streak = Habits.streak(this.state);
    if (r.isNewDay) this.save();
    return r;
  },

  addReadingSeconds(seconds) {
    if (typeof Habits === 'undefined' || !(seconds > 0)) return;
    Habits.addActivity(this.state, 'seconds', Math.round(seconds));
    this.save();
  },

  setGoal(goal) { Habits.setGoal(this.state, goal); this.save(); },
  setProfile(changes) { Habits.setProfile(this.state, changes); this.save(); },

  // Story options: 'storyPath' (canonical | chronological) or 'storyGames' (all | finale | none).
  setStoryPref(name, value) {
    this.state[name] = value;
    this.state.prefsUpdatedAt = Date.now();
    this.save();
  },

  isBeatComplete(beatId) {
    return !!this.state.storyProgress.completedBeats[beatId];
  },

  completeBeat(beatId, opts) {
    const was = !!this.state.storyProgress.completedBeats[beatId];
    this.state.storyProgress.completedBeats[beatId] = true;
    if (opts && opts.silent) return;
    if (!was && typeof Habits !== 'undefined') Habits.addActivity(this.state, 'stops', 1);
    this.save();
  },

  setNotes(book, chapter, text) {
    const before = this.state.notes[this.key(book, chapter)];
    if (!(before && before.trim()) && text && text.trim()) this.countNote();
    this.state.notes[this.key(book, chapter)] = text;
    this.save();
    // Lets friends.js keep a shared copy in step. Nothing happens unless the chapter is shared.
    if (typeof this.onNotesChanged === 'function') this.onNotesChanged(book, chapter, text);
  },

  // ---------- Verse-anchored notes ----------
  // Each entry: { id, verses: [1,2,...], text, createdAt, updatedAt? }
  addVerseNote(book, chapter, verses, text) {
    const k = this.key(book, chapter);
    if (!this.state.verseNotes[k]) this.state.verseNotes[k] = [];
    const note = {
      id: 'n' + Date.now().toString(36) + Math.floor(Math.random() * 1e4).toString(36),
      verses: verses.slice().sort((a, b) => a - b),
      text,
      createdAt: Date.now()
    };
    this.state.verseNotes[k].push(note);
    this.countNote();
    this.save();
    return note;
  },

  updateVerseNote(book, chapter, id, text) {
    const arr = this.state.verseNotes[this.key(book, chapter)] || [];
    const note = arr.find(n => n.id === id);
    if (note) { note.text = text; note.updatedAt = Date.now(); this.save(); }
    return note;
  },

  deleteVerseNote(book, chapter, id) {
    const k = this.key(book, chapter);
    this.state.verseNotes[k] = (this.state.verseNotes[k] || []).filter(n => n.id !== id);
    this.save();
  },

  getVerseNotes(book, chapter) {
    return (this.state.verseNotes[this.key(book, chapter)] || []).slice();
  },

  // Flat list of every verse note across every chapter, each tagged with its
  // chapterKey ("Book-Chapter") so the Library's Notes tab can group/sort them.
  allVerseNotes() {
    const out = [];
    Object.keys(this.state.verseNotes || {}).forEach(k => {
      (this.state.verseNotes[k] || []).forEach(n => out.push(Object.assign({ chapterKey: k }, n)));
    });
    return out;
  },

  // ---------- Devotional entries ----------
  // Each Story reading beat can carry a short devotional (reflection + a
  // guided question, authored in story-data.js). We only persist what the
  // reader writes back, keyed by that beat's id — one entry per beat, so
  // revisiting a beat's Devotional tab edits the same entry instead of
  // piling up duplicates. Saving an empty response deletes the entry.
  saveDevotional(beatId, meta, text) {
    const trimmed = (text || '').trim();
    if (!trimmed) { this.deleteDevotional(beatId); return null; }
    const existing = this.state.devotionals[beatId];
    if (!existing) this.countNote();
    const entry = {
      id: beatId,
      book: meta.book,
      chapter: meta.chapter,
      verses: meta.verses || null,
      label: meta.label || '',
      question: meta.question || '',
      text: trimmed,
      createdAt: existing ? existing.createdAt : Date.now(),
      updatedAt: Date.now()
    };
    this.state.devotionals[beatId] = entry;
    this.save();
    return entry;
  },

  getDevotional(beatId) {
    return this.state.devotionals[beatId] || null;
  },

  deleteDevotional(beatId) {
    if (!this.state.devotionals[beatId]) return;
    delete this.state.devotionals[beatId];
    this.save();
  },

  // Every saved devotional entry, newest first — the Library's Notes tab
  // shows these alongside verse notes so people can look back over what
  // they wrote as they read.
  allDevotionals() {
    return Object.values(this.state.devotionals || {}).sort((a, b) => b.updatedAt - a.updatedAt);
  },

  // ---------- Game high scores ----------
  // One best score per game id (higher is always better — that's true for
  // every arcade game currently using this). Returns true when this call
  // actually set a new record, so a game can show "New high score!".
  saveHighScore(gameId, score) {
    const current = this.state.highScores[gameId] || 0;
    if (score > current) {
      this.state.highScores[gameId] = score;
      this.save();
      return true;
    }
    return false;
  },

  getHighScore(gameId) {
    return this.state.highScores[gameId] || 0;
  },

  // ---------- Friends (local list, no account sync yet) ----------
  // This is a personal list of who you're reading with — there's no
  // backend yet, so it doesn't sync between devices or notify anyone. It's
  // a place to keep track of people while sharing (invites, verses) uses
  // the device's native share sheet.
  addFriend(name, note) {
    const trimmed = (name || '').trim();
    if (!trimmed) return null;
    const entry = { id: 'f' + Date.now() + Math.random().toString(36).slice(2, 7), name: trimmed, note: (note || '').trim(), addedAt: Date.now() };
    this.state.friends.push(entry);
    this.save();
    return entry;
  },

  removeFriend(id) {
    const before = this.state.friends.length;
    this.state.friends = this.state.friends.filter(f => f.id !== id);
    if (this.state.friends.length !== before) this.save();
  },

  allFriends() {
    return (this.state.friends || []).slice().sort((a, b) => a.name.localeCompare(b.name));
  },

  // Game packs: the ones that ship with the app (BUILTIN_PACKS) plus any the
  // reader imported. An imported pack for a chapter replaces the built-in one.
  getPack(key) {
    const own = this.state.gameData[key];
    if (own) return own;
    return (typeof BUILTIN_PACKS !== 'undefined' && BUILTIN_PACKS[key]) || null;
  },

  allPacks() {
    return Object.assign({}, typeof BUILTIN_PACKS !== 'undefined' ? BUILTIN_PACKS : {}, this.state.gameData);
  },

  importGamePack(book, chapter, jsonText) {
    const parsed = JSON.parse(jsonText); // throws on invalid JSON — caller should catch
    this.state.gameData[this.key(book, chapter)] = parsed;
    this.save();
    return parsed;
  }
};
if (typeof module !== 'undefined' && module.exports) module.exports = { Storage, STORE_KEY, RESET_PARTS };
