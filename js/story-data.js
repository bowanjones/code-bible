// story-data.js
// The campaign spine. An "arc" is a stretch of narrative (Creation, the Exodus,
// David & Goliath...). Each arc is an ordered list of "beats". A beat is either:
//   { type: 'read', id, chapters: [[book, chapter], ...], verses?, lastSegment?, label, devotional? }
//     — complete by tapping "Next" from the Story reading screen itself.
//       Marking a chapter read from the Bible tab does NOT complete this stop
//       (see storage.js markRead); it only opens that book early (see below).
//     `verses` (optional): [start, end] — when a chapter is split into a few
//       reading stops (e.g. Genesis 1's three "days" breaks), each stop is
//       its own beat covering just that slice. Only the stop with
//       `lastSegment: true` actually flips the chapter's real read-progress.
//       Beats with no `verses` cover (and complete) the whole chapter.
//     `devotional` (optional): { reflection, question } — a short paragraph plus
//       a guided question, shown in its own "Devotional" tab on the Story
//       reading screen. The reader's response is saved per-beat
//       (Storage.saveDevotional) and shows up in the Library's Notes tab.
//   { type: 'summary', id, label, recap, devotional } — the "Big Picture" recap.
//   { type: 'game', id, gameId, label, chapters?, wordSet?, scrambleWords?, crossword?, pairs? }
//     — complete by playing the linked game (from GameRegistry) and tapping
//       "Mark complete". `gameId` 'matching' or 'quiz' opens that chapter's game
//       pack instead of the arcade view (set `chapters` so we know which one).
//
// Every chapter of a book in the Story gets a reading stop (tests/unit/arcs.test.js
// checks there are no gaps); a law code or genealogy can be one whole-chapter stop.
//
// LOADING. The arcs live in js/arcs/, one file per book, numbered like versions/KJV (01-genesis.js, 02-exodus.js, ...),
// and are NOT all loaded with the page. js/story-catalog.js (generated: `npm run catalog`)
// lists every book's arcs and stop ids, which is enough to draw the Story screen and
// work out what is unlocked. A book's full arc file (labels, devotionals, game data) is
// downloaded the first time it's needed: StoryEngine.ensureBook('Exodus').
// STORY_ARCS holds the arcs loaded so far, always kept in Bible order.
//
// ORDER AND UNLOCKING.
//   - The reader picks a reading order (STORY_PATHS): Bible order or chronological.
//     It decides the order of the BOOKS; arcs inside a book always go in order.
//   - Within a book, an arc opens when the one before it is finished.
//   - A book's first arc opens when the book before it on the reader's path is
//     finished, OR as soon as the reader has read any chapter of that book in the
//     Bible tab (the Bible tab itself is always open), so they can start it early.
//   - "Finished" means the arc's last stop is done. Which stops count depends on the
//     "Games in Story" setting: every game, only the finale crossword, or none.
//   - Anything the reader has already started stays open, whatever the settings.

const STORY_ARCS = [];

// Reading orders. Each is a list of books; books with no Story arcs yet are skipped.
// The chronological order follows when each book's events (or writing) happened, at the
// level of whole books; a finer, chapter-by-chapter interleave (Psalms inside 2 Samuel,
// say) would need arc-level ordering, which this structure leaves room for.
const STORY_PATHS = {
  canonical: { label: 'Bible order', books: null },     // null: the order of BOOKS (js/data.js)
  chronological: {
    label: 'Chronological',
    books: [
      'Genesis', 'Job', 'Exodus', 'Leviticus', 'Numbers', 'Deuteronomy', 'Joshua', 'Judges', 'Ruth',
      '1 Samuel', '2 Samuel', 'Psalms', '1 Chronicles', '1 Kings', 'Proverbs', 'Ecclesiastes',
      'Song of Solomon', '2 Kings', '2 Chronicles', 'Jonah', 'Amos', 'Hosea', 'Joel', 'Isaiah', 'Micah',
      'Nahum', 'Zephaniah', 'Habakkuk', 'Jeremiah', 'Lamentations', 'Obadiah', 'Ezekiel', 'Daniel',
      'Ezra', 'Haggai', 'Zechariah', 'Esther', 'Nehemiah', 'Malachi',
      'Matthew', 'Mark', 'Luke', 'John', 'Acts', 'James', 'Galatians', '1 Thessalonians',
      '2 Thessalonians', '1 Corinthians', '2 Corinthians', 'Romans', 'Ephesians', 'Philippians',
      'Colossians', 'Philemon', '1 Timothy', 'Titus', '1 Peter', '2 Peter', '2 Timothy', 'Hebrews',
      'Jude', '1 John', '2 John', '3 John', 'Revelation'
    ]
  }
};

// Starting from a section: one reading order per grouping in BOOK_SECTIONS (js/data.js).
// Each begins with that section and carries on in Bible order, wrapping round to Genesis, so
// "The Gospels" reads Matthew, Mark, Luke, John, then Acts on to Revelation, then Genesis on.
if (typeof BOOK_SECTIONS !== 'undefined') {
  const canon = BOOKS.map(b => b[0]);
  BOOK_SECTIONS.forEach(sec => {
    const at = canon.indexOf(sec.from);
    STORY_PATHS['from-' + sec.id] = { label: sec.name, section: sec.id, books: canon.slice(at).concat(canon.slice(0, at)) };
  });
}

// My order: the reader's own order of the books, arranged in Story > Reading order > My order
// and saved in Storage.state.bookOrder ({ books, updatedAt }, synced like other settings).
// Until they arrange it, it's Bible order. Books left out are added at the end, so none is lost.
Object.defineProperty(STORY_PATHS, 'custom', {
  enumerable: true,
  get() {
    const saved = typeof Storage !== 'undefined' && Storage.state && Storage.state.bookOrder && Storage.state.bookOrder.books;
    return { label: 'My order', custom: true, books: Array.isArray(saved) && saved.length ? saved.slice() : null };
  }
});

// "Games in Story" choices.
const STORY_GAME_MODES = {
  all: 'Every reading',
  finale: 'End of each arc',
  none: 'Reading only'
};

const StoryEngine = {
  // ---------------------------------------------------------------- settings
  pathId() {
    const p = typeof Storage !== 'undefined' && Storage.state && Storage.state.storyPath;
    return STORY_PATHS[p] ? p : 'canonical';
  },
  gamesMode() {
    const g = typeof Storage !== 'undefined' && Storage.state && Storage.state.storyGames;
    return STORY_GAME_MODES[g] ? g : 'all';
  },

  // ---------------------------------------------------------------- catalog
  // The catalog: the generated STORY_CATALOG when present, otherwise built from the
  // arcs already in STORY_ARCS (handy for tools that load arc files directly).
  catalog() {
    if (typeof STORY_CATALOG !== 'undefined') return STORY_CATALOG;
    const byBook = [];
    STORY_ARCS.forEach(a => {
      const read = a.beats.find(b => b.chapters);
      const book = read ? read.chapters[0][0] : null;
      let entry = byBook.find(e => e.book === book);
      if (!entry) byBook.push(entry = { book, file: null, arcs: [] });
      entry.arcs.push({ id: a.id, title: a.title, range: a.range,
        beats: a.beats.map(b => (b.type === 'game' ? [b.id, b.type, b.gameId] : [b.id, b.type])) });
    });
    return byBook;
  },

  // Flattened, cached view of the catalog: arcs (Bible order) with plain beat objects.
  _idx: null,
  _idxKey: null,
  _index() {
    const generated = typeof STORY_CATALOG !== 'undefined';
    const key = generated ? 'catalog' : 'arcs:' + STORY_ARCS.length;
    if (this._idx && this._idxKey === key) return this._idx;
    const arcs = [], arcById = {}, beatLoc = {}, books = [];
    this.catalog().forEach(entry => {
      books.push(entry.book);
      entry.arcs.forEach((a, i) => {
        const arc = { id: a.id, title: a.title, range: a.range, book: entry.book, file: entry.file, bookArcIndex: i,
          beats: a.beats.map(([id, type, gameId]) => (gameId ? { id, type, gameId } : { id, type })) };
        arc.beats.forEach((b, bi) => { beatLoc[b.id] = { arcId: arc.id, beatIndex: bi }; });
        arcs.push(arc); arcById[arc.id] = arc;
      });
    });
    this._idx = { arcs, arcById, beatLoc, books };
    this._idxKey = key;
    return this._idx;
  },

  storyBooks() { return this._index().books.slice(); },
  arcsOfBook(book) { return this._index().arcs.filter(a => a.book === book); },
  catalogArc(arcId) { return this._index().arcById[arcId] || null; },
  bookOfBeat(beatId) { const l = this._index().beatLoc[beatId]; return l ? this._index().arcById[l.arcId].book : null; },
  arcOfBeat(beatId) { const l = this._index().beatLoc[beatId]; return l ? this._index().arcById[l.arcId] : null; },
  allBeatIds() { return this._index().arcs.flatMap(a => a.beats.map(b => b.id)); },

  // Books in the reader's chosen order (only books that have Story arcs).
  pathBooks() {
    const have = this.storyBooks();
    const order = STORY_PATHS[this.pathId()].books || (typeof BOOKS !== 'undefined' ? BOOKS.map(b => b[0]) : have);
    const out = order.filter(b => have.includes(b));
    have.forEach(b => { if (!out.includes(b)) out.push(b); });         // never lose a book
    return out;
  },
  pathArcs() { return this.pathBooks().flatMap(b => this.arcsOfBook(b)); },

  // ---------------------------------------------------------------- loaded arcs
  // The full arc (with labels, devotionals, game data) for an arc id, if its book is loaded.
  getArc(arcId) { return STORY_ARCS.find(a => a.id === arcId) || null; },
  getBeat(beatId) {
    for (const a of STORY_ARCS) { const b = a.beats.find(x => x.id === beatId); if (b) return b; }
    return null;
  },
  isBookLoaded(book) {
    const arcs = this.arcsOfBook(book);
    return arcs.length > 0 && arcs.every(a => this.getArc(a.id));
  },
  // The full version of an arc or beat when its book is loaded, else the catalog version.
  full(arcOrBeat) {
    if (!arcOrBeat) return arcOrBeat;
    if (arcOrBeat.beats) return this.getArc(arcOrBeat.id) || arcOrBeat;
    return this.getBeat(arcOrBeat.id) || arcOrBeat;
  },

  _loading: {},
  // Downloads a book's arc file (once) and resolves when its arcs are in STORY_ARCS.
  ensureBook(book) {
    if (!book || this.isBookLoaded(book)) return Promise.resolve();
    if (this._loading[book]) return this._loading[book];
    const entry = this.catalog().find(e => e.book === book);
    if (!entry || !entry.file || typeof document === 'undefined') return Promise.resolve();
    this._loading[book] = new Promise((resolve, reject) => {
      const s = document.createElement('script');
      s.src = entry.file;
      s.async = true;
      s.onload = () => { this._sortLoaded(); resolve(); };
      s.onerror = () => { delete this._loading[book]; s.remove(); reject(new Error(`Could not load the Story for ${book}`)); };
      document.head.appendChild(s);
    });
    return this._loading[book];
  },
  ensureBooks(books) { return Promise.all([...new Set(books.filter(Boolean))].map(b => this.ensureBook(b))); },
  ensureBookOfBeat(beatId) { return this.ensureBook(this.bookOfBeat(beatId)); },
  loadAll() { return this.ensureBooks(this.storyBooks()); },
  // Books the reader has done anything in (Story stops or chapters read), so free play
  // in the Library can draw on everything they've read.
  booksWithProgress() {
    return this.storyBooks().filter(book => this.bookStarted(book) || this.bookOpenedByReading(book));
  },
  _sortLoaded() {
    const order = this._index().arcs.map(a => a.id);
    STORY_ARCS.sort((a, b) => order.indexOf(a.id) - order.indexOf(b.id));
  },

  // ---------------------------------------------------------------- completion
  isBeatComplete(beat) {
    return Storage.isBeatComplete(typeof beat === 'string' ? beat : beat.id);
  },

  // The stops that count, given the "Games in Story" setting.
  visibleBeats(arc) {
    const mode = this.gamesMode();
    const beats = arc.beats;
    if (mode === 'all') return beats.slice();
    return beats.filter((b, i) => b.type !== 'game' || (mode === 'finale' && i === beats.length - 1));
  },
  isBeatVisible(arc, beat) { return this.visibleBeats(arc).some(b => b.id === beat.id); },

  arcProgress(arc) {
    const vis = this.visibleBeats(arc);
    return { done: vis.filter(b => this.isBeatComplete(b)).length, total: vis.length };
  },
  isArcComplete(arc) { const p = this.arcProgress(arc); return p.done === p.total; },
  isArcStarted(arc) { return arc.beats.some(b => this.isBeatComplete(b)); },
  // Finished enough to open what comes next: its last counted stop is done.
  isArcFinished(arc) {
    const vis = this.visibleBeats(arc);
    return vis.length > 0 && (this.isBeatComplete(vis[vis.length - 1]) || this.isArcComplete(arc));
  },

  bookProgress(book) {
    const arcs = this.arcsOfBook(book);
    return { arcsDone: arcs.filter(a => this.isArcFinished(a)).length, arcs: arcs.length,
      done: arcs.reduce((n, a) => n + this.arcProgress(a).done, 0), total: arcs.reduce((n, a) => n + this.arcProgress(a).total, 0) };
  },
  bookStarted(book) { return this.arcsOfBook(book).some(a => this.isArcStarted(a)); },
  bookFinished(book) { const arcs = this.arcsOfBook(book); return arcs.length > 0 && arcs.every(a => this.isArcFinished(a)); },
  // Has the reader read any chapter of this book (Bible tab or Story)?
  bookOpenedByReading(book) {
    const progress = (Storage.state && Storage.state.progress) || {};
    const prefix = book + '-';
    return Object.keys(progress).some(k => progress[k] && k.startsWith(prefix) && /^\d+$/.test(k.slice(prefix.length)));
  },

  // ---------------------------------------------------------------- unlocking
  _arcRef(arcOrIndex) {
    if (typeof arcOrIndex === 'number') return this.pathArcs()[arcOrIndex] || null;
    if (typeof arcOrIndex === 'string') return this.catalogArc(arcOrIndex);
    return arcOrIndex ? (this.catalogArc(arcOrIndex.id) || arcOrIndex) : null;
  },

  // Why a book is open: 'path' (its turn in the reading order), 'reading' (opened early by
  // reading a chapter in the Bible tab), 'started', or null (still locked).
  bookUnlockReason(book) {
    if (this.bookStarted(book)) return 'started';
    const books = this.pathBooks();
    const i = books.indexOf(book);
    if (i <= 0 || this.bookFinished(books[i - 1])) return 'path';
    if (this.bookOpenedByReading(book)) return 'reading';
    return null;
  },
  isBookUnlocked(book) { return !!this.bookUnlockReason(book); },

  isArcUnlocked(arcOrIndex) {
    const arc = this._arcRef(arcOrIndex);
    if (!arc) return false;
    if (this.isArcStarted(arc)) return true;
    const inBook = this.arcsOfBook(arc.book);
    const i = inBook.findIndex(a => a.id === arc.id);
    if (i > 0) return this.isArcFinished(inBook[i - 1]);
    return this.isBookUnlocked(arc.book);
  },

  // beatIndex is the stop's position in arc.beats (hidden game stops included).
  isBeatUnlocked(arc, beatIndex) {
    arc = this._arcRef(arc);
    const beat = arc && arc.beats[beatIndex];
    if (!beat) return false;
    if (this.isBeatComplete(beat)) return true;
    const vis = this.visibleBeats(arc);
    const pos = vis.findIndex(b => b.id === beat.id);
    if (pos === -1) return false;                                  // hidden by the games setting
    if (pos === 0) return this.isArcUnlocked(arc);
    return this.isBeatComplete(vis[pos - 1]) || vis.slice(pos + 1).some(b => this.isBeatComplete(b));
  },

  // The next stop in an arc: the first unfinished counted stop after the last one finished
  // (so a game skipped while games were switched off doesn't pull the reader back).
  nextBeatInArc(arc) {
    const vis = this.visibleBeats(arc);
    let last = -1;
    vis.forEach((b, i) => { if (this.isBeatComplete(b)) last = i; });
    const after = vis.slice(last + 1).find(b => !this.isBeatComplete(b));
    return after || vis.find(b => !this.isBeatComplete(b)) || null;
  },

  _loc(arc, beat) {
    const arcIndex = this.pathArcs().findIndex(a => a.id === arc.id);
    return { arc: this.full(arc), arcIndex, beat: this.full(beat), beatIndex: arc.beats.findIndex(b => b.id === beat.id) };
  },

  // Where the reader is on their main path: the first arc (in path order) that isn't
  // finished, and the next stop in it. Returns null when the whole path is done.
  // `beat` and `arc` are the full objects when that book is loaded, otherwise the catalog
  // versions (id/type/gameId only); use nextUpLoaded() when the details are needed.
  nextUp() {
    for (const arc of this.pathArcs()) {
      if (this.isArcFinished(arc)) continue;
      if (!this.isArcUnlocked(arc)) return null;
      const beat = this.nextBeatInArc(arc);
      if (beat) return this._loc(arc, beat);
    }
    return null;
  },
  async nextUpLoaded() {
    const n = this.nextUp();
    if (!n) return null;
    await this.ensureBookOfBeat(n.beat.id);
    return this.nextUp();
  },

  // Books the reader opened early (or is partway through) away from their main path,
  // each with its next stop: [{ book, arc, beat, ... }].
  sideReading() {
    const main = this.nextUp();
    const mainBook = main ? this.bookOfBeat(main.beat.id) : null;
    const out = [];
    this.pathBooks().forEach(book => {
      if (book === mainBook || this.bookFinished(book)) return;
      const reason = this.bookUnlockReason(book);
      if (reason !== 'reading' && reason !== 'started') return;
      const arc = this.arcsOfBook(book).find(a => !this.isArcFinished(a) && this.isArcUnlocked(a));
      const beat = arc && this.nextBeatInArc(arc);
      if (beat) out.push(Object.assign({ book }, this._loc(arc, beat)));
    });
    return out;
  },

  // Finds the first stop (in path order) that plays a given game.
  findGameBeat(gameId) {
    const arcs = this.pathArcs();
    for (let ai = 0; ai < arcs.length; ai++) {
      const bi = arcs[ai].beats.findIndex(b => b.gameId === gameId);
      if (bi !== -1) return { arc: this.full(arcs[ai]), arcIndex: ai, beat: this.full(arcs[ai].beats[bi]), beatIndex: bi };
    }
    return null;
  },

  // Whether a game should be playable from the Library: games tied to a Story stop stay
  // locked until the reader reaches a stop that uses it.
  isGameUnlocked(gameId) {
    let tied = false;
    for (const arc of this.pathArcs()) {
      for (let bi = 0; bi < arc.beats.length; bi++) {
        if (arc.beats[bi].gameId !== gameId) continue;
        tied = true;
        if (this.isBeatComplete(arc.beats[bi]) || (this.isArcUnlocked(arc) && this.isBeatUnlocked(arc, bi))) return true;
      }
    }
    return !tied;
  },

  // ---------------------------------------------------------------- loaded-beat helpers
  _loadedInPathOrder() {
    const order = this.pathArcs().map(a => a.id);
    return STORY_ARCS.slice().sort((a, b) => order.indexOf(a.id) - order.indexOf(b.id));
  },
  // Every LOADED beat, in path order. (Unit tests load every book, so there it's everything.)
  allBeatsFlat() { return this._loadedInPathOrder().flatMap(a => a.beats); },
  allBeats() { return this._loadedInPathOrder().flatMap(arc => arc.beats.map(beat => ({ arc, beat }))); },

  _readCovers(beat, book, chapter, verse) {
    if (beat.type !== 'read' || !beat.chapters) return false;
    if (!beat.chapters.some(([b, c]) => b === book && c === chapter)) return false;
    return beat.verses ? (verse >= beat.verses[0] && verse <= beat.verses[1]) : true;
  },

  // Has this verse been covered by any completed Story reading stop (loaded books only)?
  isVerseRead(book, chapter, verse) {
    return STORY_ARCS.some(arc => arc.beats.some(b => this._readCovers(b, book, chapter, verse) && this.isBeatComplete(b)));
  },

  // Is this verse fair game for a game played AT a given stop? Only completed reading stops
  // that come before that stop on the reader's path count, so replaying an early game never
  // shows verses read since.
  isVerseAvailableForBeat(book, chapter, verse, gameBeatId) {
    const flat = this.allBeatsFlat();
    const gameIndex = flat.findIndex(b => b.id === gameBeatId);
    const cutoff = gameIndex === -1 ? flat.length : gameIndex;
    for (let i = 0; i < cutoff; i++) {
      if (this._readCovers(flat[i], book, chapter, verse) && this.isBeatComplete(flat[i])) return true;
    }
    return false;
  },

  // Completed game stops (loaded books) — the pool free play in the Library draws on.
  completedGameBeats(filter) {
    return this.allBeatsFlat().filter(b => b.type === 'game' && this.isBeatComplete(b) && (!filter || filter(b)));
  }
};
