// app.js
// Top-level navigation and view rendering. Loaded last, after every other script.
//
// Responsibilities (see README "Project structure"):
//   - bottom-nav tab switching (Bible, Library, Story, Friends, Settings)
//   - the Bible tab: book list -> chapter list -> chapter detail (Notes / Scripture / Game)
//   - the Library tab: games grid, devotionals, saved notes
//   - the Story reading screen, and the bridge that lets a Story beat open a
//     chapter or a game and mark itself complete when you're done
//   - Settings (version, theme, text size, export/import/reset) and Friends
//
// Globals other files expect from this one:
//   showView, showTab, goToChapterTab, openStoryRead, openArcadeGame,
//   splitChapterKey, and `activeStoryBeat` (read by wordgames.js / crossword.js).

const BIBLE_VERSIONS = ['KJV', 'BSB', 'WEB', 'NIV', 'NLT', 'ESV', 'NASB', 'AMP'];

// The beat the player launched the current game from, or null for free play.
// Games check `typeof activeStoryBeat` so this MUST stay a top-level binding.
let activeStoryBeat = null;

const nav = {
  tab: 'story',        // which bottom-nav tab is highlighted
  prevTab: 'story',    // where Settings' back button returns to
  hubTab: 'games',
  book: null,
  chapter: null,
  detailTab: 'scripture',
  detailBeat: null,    // chapter-game beat (matching/quiz) that opened the detail view
  detailBack: null,    // { label, go } when a chapter was opened from somewhere other than its book's list
  bibleMode: 'books'   // the Bible tab: 'books' | 'timeline' | 'compare'
};

let lastStoryListView = 'view-story';   // 'view-story' | 'view-storybook' | 'view-arc' — where Story back buttons return
let storyReadBeat = null;
let storyReadWasComplete = false;
let storyReadTab = 'scripture';
let currentGame = null;                 // { instance } while a game is mounted
let arcadeReturn = { tab: 'hub', beat: null };
let hubSort = 'newest';

// ---------- small helpers ----------

function $(id) { return document.getElementById(id); }

// "1 Samuel-10" -> ["1 Samuel", 10]. Split on the LAST dash so book names
// with digits/spaces survive.
function splitChapterKey(key) {
  const i = key.lastIndexOf('-');
  return [key.slice(0, i), parseInt(key.slice(i + 1), 10)];
}

function bookIndex(book) {
  return BOOKS.findIndex(b => b[0] === book);
}

function chapterCount(book) {
  const b = BOOKS.find(x => x[0] === book);
  return b ? b[1] : 0;
}

function escapeText(s) {
  return Bible.escapeHtml(String(s == null ? '' : s));
}

// [1,2,3,5] -> "1-3, 5"
function formatVerseList(nums) {
  const sorted = Array.from(new Set(nums)).sort((a, b) => a - b);
  const parts = [];
  let start = null, prev = null;
  sorted.forEach(n => {
    if (start === null) { start = prev = n; return; }
    if (n === prev + 1) { prev = n; return; }
    parts.push(start === prev ? `${start}` : `${start}-${prev}`);
    start = prev = n;
  });
  if (start !== null) parts.push(start === prev ? `${start}` : `${start}-${prev}`);
  return parts.join(', ');
}

let toastTimer = null;
function toast(message) {
  let el = $('appToast');
  if (!el) {
    // Sits at the top of the screen, where it covers the header instead of the list you're
    // using. Tap it to close it early.
    el = document.createElement('div');
    el.id = 'appToast';
    el.className = 'app-toast';
    el.setAttribute('role', 'status');
    el.onclick = hideToast;
    document.body.appendChild(el);
  }
  el.textContent = message;
  el.style.display = 'block';
  clearTimeout(toastTimer);
  toastTimer = setTimeout(hideToast, Math.min(5000, 2200 + message.length * 25));
}

// Hides the message, then shows the next one waiting, if any.
const toastQueue = [];
function hideToast() {
  clearTimeout(toastTimer);
  const el = $('appToast');
  if (el) el.style.display = 'none';
  if (toastQueue.length) toastTimer = setTimeout(() => toast(toastQueue.shift()), 250);
}

// For news nobody asked for (a reward unlocked): waits until any message the reader is
// reading has gone, so it never covers the answer to something they just did. Several wait
// in line and show one after another.
function toastWhenFree(message) {
  const el = $('appToast');
  if ((el && el.style.display === 'block') || toastQueue.length) { if (!toastQueue.includes(message)) toastQueue.push(message); return; }
  toast(message);
}

// Native share sheet when available, clipboard otherwise. Resolves to a short
// description of what happened so callers can tell the user.
async function shareOrCopy(payload) {
  if (navigator.share) {
    try {
      await navigator.share(payload);
      return 'shared';
    } catch (e) {
      if (e && e.name === 'AbortError') return 'cancelled';
      /* fall through to clipboard */
    }
  }
  const text = [payload.text, payload.url].filter(Boolean).join('\n');
  try {
    await navigator.clipboard.writeText(text);
    return 'copied';
  } catch (e) {
    window.prompt('Copy this to share:', text);
    return 'prompted';
  }
}

// ---------- side-by-side reading and notes ----------
// On a wide window (a computer, or a phone turned sideways) the reading can sit beside the
// chapter notes. The choice is remembered. Narrow screens always use the single column.
const wideQuery = window.matchMedia ? window.matchMedia('(min-width: 800px)') : { matches: false };

function splitAvailable() { return !!wideQuery.matches; }
function splitOn() { return !!(Storage.state && Storage.state.splitView) && splitAvailable(); }

function isReadingView() {
  const active = document.querySelector('.view.active');
  return !!active && (active.id === 'view-detail' || active.id === 'view-story-read');
}

function updateSplitUi() {
  const on = splitOn();
  document.body.classList.toggle('split-notes', on && isReadingView());
  document.querySelectorAll('.split-toggle').forEach(b => {
    b.setAttribute('aria-pressed', on ? 'true' : 'false');
    b.classList.toggle('active', on);
    b.textContent = on ? 'Side by side: on' : 'Side by side';
  });
}

function rerenderReading() {
  const active = document.querySelector('.view.active');
  if (!active) return;
  if (active.id === 'view-detail') renderDetail();
  else if (active.id === 'view-story-read' && storyReadBeat) renderStoryReadTab();
}

function toggleSplit() {
  Storage.state.splitView = !Storage.state.splitView;
  Storage.save();
  updateSplitUi();
  rerenderReading();
}

// Print or save as PDF. Page breaks in the notes (===page===) start a new page.
function printNotes(title, text) {
  const old = document.getElementById('printArea');
  if (old) old.remove();
  const area = document.createElement('div');
  area.id = 'printArea';
  area.innerHTML = NoteFormat.printHtml(title + ' \u2014 my notes', text);
  document.body.appendChild(area);
  document.body.classList.add('printing-notes');
  const done = () => {
    document.body.classList.remove('printing-notes');
    area.remove();
    window.removeEventListener('afterprint', done);
  };
  window.addEventListener('afterprint', done);
  window.print();
}

// The verse bar, the note box and the Story's Next bar float over the bottom of the page. Give the
// page enough room underneath them, so the last verses can always be scrolled into view above them.
function reserveBottomSpace() {
  const app = document.querySelector('.app');
  if (!app) return;
  const H = window.innerHeight;
  let top = H;
  document.querySelectorAll('#noteFabBar, #noteComposer, #storyReadNextBar').forEach(el => {
    const cs = getComputedStyle(el);
    if (cs.display === 'none' || cs.position !== 'fixed') return;     // hidden, or sitting in the page (side by side)
    const r = el.getBoundingClientRect();
    if (r.height > 0 && r.top < top) top = r.top;
  });
  app.style.paddingBottom = top < H ? `${Math.ceil(H - top + 20)}px` : '';
}
if (typeof window !== 'undefined') window.addEventListener('resize', () => reserveBottomSpace());

// ---------- view / tab switching ----------

// Where you were on each screen, so a back arrow returns you to the same spot (not the top).
// Opening something new still starts at the top; only goBack() restores.
const scrollSpots = {};
let shownKey = null, goingBack = false, spotTimer = null;

function viewKey(id) {
  if (id === 'view-library') return `${id}:${nav.bibleMode}`;
  if (id === 'view-chapters') return `${id}:${nav.book}`;
  if (id === 'view-storybook') return `${id}:${currentStoryBook}`;
  if (id === 'view-arc') return `${id}:${currentArcId}`;
  if (id === 'view-detail') return `${id}:${nav.book} ${nav.chapter}`;
  return id;
}

function goBack(go) {
  goingBack = true;
  try { go(); } finally { goingBack = false; }
}

// Some screens fill in a moment after they open (search results, scripture), so keep trying briefly
// until the page is tall enough, unless the reader scrolls or leaves first.
function restoreSpot(id, key) {
  const y = scrollSpots[key];
  const row = () => (id === 'view-library' && nav.bibleMode === 'books' && nav.book ? document.querySelector(`#bookList .row[data-book="${nav.book}"]`)
    : id === 'view-chapters' && nav.chapter ? document.querySelector(`#chapterList .row[data-ch="${nav.chapter}"]`) : null);
  window.scrollTo(0, y || 0);
  // The book or chapter just left is always in view, even if it was reached another way.
  const el = row();
  if (el) {
    const r = el.getBoundingClientRect();
    if (r.top < 0 || r.bottom > window.innerHeight - 90) el.scrollIntoView({ block: 'center' });
    return;
  }
  let tries = 0;
  const stop = () => { clearInterval(spotTimer); ['wheel', 'touchstart', 'keydown'].forEach(e => window.removeEventListener(e, stop)); };
  if (!y || Math.abs(window.scrollY - y) < 3) return;
  ['wheel', 'touchstart', 'keydown'].forEach(e => window.addEventListener(e, stop, { passive: true }));
  spotTimer = setInterval(() => {
    if (shownKey !== key || ++tries > 25) { stop(); return; }
    window.scrollTo(0, y);
    if (Math.abs(window.scrollY - y) < 3) stop();
  }, 60);
}

// The screen on show now, as something a back arrow can return to: { label, go }.
// null when the ordinary back arrow (chapter -> its book's list) is the right one.
function backTarget() {
  const active = document.querySelector('.view.active'), id = active && active.id;
  if (id === 'view-hub') { const t = nav.hubTab; return { label: 'Library', go: () => { nav.hubTab = t; showTab('hub'); } }; }
  if (id === 'view-friends') return { label: 'Friends', go: () => showTab('friends') };
  if (id === 'view-story') return { label: 'Story', go: () => showTab('story') };
  if (id === 'view-library') {
    const mode = nav.bibleMode;
    if (mode === 'books' && !$('bookSearch').value.trim()) return null;
    return { label: { books: 'Search', timeline: 'Timeline', compare: 'Compare' }[mode], go: () => { nav.bibleMode = mode; showTab('bible'); } };
  }
  if (id === 'view-compare') {
    const was = { refs: Compare.refs.slice(), title: Compare.title, back: Compare.back };
    return { label: 'Comparison', go: () => { Object.assign(Compare, was); setActiveNav('bible'); Compare.render(); showView('view-compare'); } };
  }
  if (id === 'view-detail') {
    const was = { book: nav.book, chapter: nav.chapter, tab: nav.detailTab, beat: nav.detailBeat, back: nav.detailBack };
    return { label: `${was.book} ${was.chapter}`, go: () => goToChapterTab(was.book, was.chapter, was.tab, was.beat, { back: was.back }) };
  }
  if (id === 'view-story-read' && storyReadBeat) {
    const beat = storyReadBeat, [b, c] = beat.chapters ? beat.chapters[0] : [null, null];
    return { label: 'Story', go: () => { setActiveNav('story'); openStoryRead(b, c, beat); } };
  }
  return null;
}

function showView(id) {
  if (shownKey) scrollSpots[shownKey] = window.scrollY;
  clearInterval(spotTimer);
  // Leaving the arcade view always tears down the running game, and leaving a page stops read-aloud.
  if (id !== 'view-arcade') unmountCurrentGame();
  if (typeof ReadAloud !== 'undefined' && ReadAloud.playing) ReadAloud.stop();
  if (typeof VerseNotes !== 'undefined') VerseNotes.closeNotePopover();

  document.querySelectorAll('.view').forEach(v => v.classList.remove('active'));
  $(id).classList.add('active');
  document.body.classList.toggle('in-game', id === 'view-arcade');   // phones hide the big header while playing
  $('storyReadNextBar').style.display = id === 'view-story-read' ? 'flex' : 'none';
  if (goalCelebrationPending && id !== 'view-arcade') setTimeout(maybeShowGoalCelebration, 400);
  if (id === 'view-story' || id === 'view-storybook' || id === 'view-arc') lastStoryListView = id;
  updateSplitUi();
  reserveBottomSpace();
  shownKey = viewKey(id);
  if (goingBack) restoreSpot(id, shownKey); else window.scrollTo(0, 0);
}

function setActiveNav(tab) {
  nav.tab = tab;
  document.querySelectorAll('.bottom-nav .icon-btn').forEach(b => {
    b.classList.toggle('active', b.dataset.tab === tab);
    if (b.dataset.tab === tab) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current');
  });
}

function showTab(tab) {
  if (tab === 'settings' && nav.tab !== 'settings') nav.prevTab = nav.tab;
  activeStoryBeat = null;
  setActiveNav(tab);
  switch (tab) {
    case 'bible':
      renderBible();
      showView('view-library');
      break;
    case 'hub':
      renderHub();
      showView('view-hub');
      break;
    case 'friends':
      renderFriends();
      showView('view-friends');
      break;
    case 'settings':
      renderSettings();
      showView('view-settings');
      break;
    case 'story':
    default:
      setActiveNav('story');
      renderStoryHome();
      showView('view-story');
      maybeAskForVersion();
      break;
  }
}

// ---------- theme & text size ----------

function applyTheme(theme) {
  document.body.classList.toggle('theme-dark', theme === 'dark');
  Storage.state.theme = theme;
  Storage.save();
  const label = theme === 'dark' ? 'Light mode' : 'Dark mode';
  document.querySelectorAll('#themeToggleSettings, .aa-theme').forEach(t => {
    t.classList.toggle('on', theme === 'dark');
    t.setAttribute('aria-checked', theme === 'dark' ? 'true' : 'false');
  });
  if ($('themeToggle')) { $('themeToggle').title = label; $('themeToggle').setAttribute('aria-label', label); }
}

function toggleTheme() {
  applyTheme(Storage.state.theme === 'dark' ? 'light' : 'dark');
}

// Reading text sizes, smallest to largest. The CSS sets --reading-font-size for each.
const TEXT_SIZES = [
  { id: 'small', label: 'Small', px: 14 },
  { id: 'medium', label: 'Medium', px: 16 },
  { id: 'large', label: 'Large', px: 19 },
  { id: 'xl', label: 'Extra large', px: 22 },
  { id: 'xxl', label: 'Largest', px: 26 }
];

// A row of "A"s, each drawn at a bigger size, used in Settings and on the Aa menu.
function textSizeButtonsHtml() {
  return TEXT_SIZES.map((t, i) => `<button class="seg-btn" type="button" data-size="${t.id}" aria-label="${t.label} text" title="${t.label}"><span style="font-size:${12 + i * 3}px">A</span></button>`).join('');
}

function applyTextSize(size) {
  if (!TEXT_SIZES.some(t => t.id === size)) size = 'medium';
  TEXT_SIZES.forEach(t => document.body.classList.remove('text-' + t.id));
  if (size !== 'medium') document.body.classList.add('text-' + size);
  Storage.state.textSize = size;
  Storage.save();
  document.querySelectorAll('#textSizeTabs .seg-btn, .aa-sizes .seg-btn').forEach(b => {
    b.classList.toggle('active', b.dataset.size === size);
    b.setAttribute('aria-pressed', b.dataset.size === size ? 'true' : 'false');
  });
}

function stepTextSize(dir) {
  const i = TEXT_SIZES.findIndex(t => t.id === (Storage.state.textSize || 'medium'));
  applyTextSize(TEXT_SIZES[Math.max(0, Math.min(TEXT_SIZES.length - 1, i + dir))].id);
}

// Reading only: on the reading screens, hides the header, the bottom bar, the tabs and the
// side-by-side switch, so it's just the words. The Aa button stays to turn it off.
function applyFocusMode(on) {
  Storage.state.focusMode = !!on;
  Storage.save();
  document.body.classList.toggle('focus-read', !!on);
  document.querySelectorAll('#focusModeSetting, .aa-focus').forEach(t => {
    t.classList.toggle('on', !!on);
    t.setAttribute('aria-checked', on ? 'true' : 'false');
  });
}

// The Aa menu on each reading screen: text size, light or dark, and reading only.
function toggleAaMenu(btn) {
  const open = document.querySelector('.aa-menu');
  if (open) { open.remove(); if (open.dataset.for === btn.id) return; }
  const menu = document.createElement('div');
  menu.className = 'aa-menu';
  menu.dataset.for = btn.id;
  menu.setAttribute('role', 'dialog');
  menu.setAttribute('aria-label', 'Reading settings');
  menu.innerHTML = `
    <p class="aa-label">Text size</p>
    <div class="segmented text-size-seg aa-sizes">${textSizeButtonsHtml()}</div>
    <div class="aa-row"><span>Dark mode</span><button class="toggle aa-theme" type="button" role="switch" aria-label="Dark mode"></button></div>
    <div class="aa-row"><span>Reading only</span><button class="toggle aa-focus" type="button" role="switch" aria-label="Reading only"></button></div>`;
  btn.insertAdjacentElement('afterend', menu);
  menu.querySelectorAll('[data-size]').forEach(b => { b.onclick = () => applyTextSize(b.dataset.size); });
  menu.querySelector('.aa-theme').onclick = toggleTheme;
  menu.querySelector('.aa-focus').onclick = () => applyFocusMode(!Storage.state.focusMode);
  applyTextSize(Storage.state.textSize || 'medium');
  applyTheme(Storage.state.theme || 'light');
  applyFocusMode(!!Storage.state.focusMode);
  setTimeout(() => {
    const away = e => {
      if (!menu.isConnected) { document.removeEventListener('click', away, true); return; }
      if (!menu.contains(e.target) && e.target !== btn && !btn.contains(e.target)) { menu.remove(); document.removeEventListener('click', away, true); }
    };
    document.addEventListener('click', away, true);
  }, 0);
}

// ---------- Bible version ----------

// Every translation is listed; only the ready ones (Bible.readyVersions) can be picked.
// The rest show greyed out with "Coming soon" so readers know they're on the way.
function fillVersionGrid(grid, onPick) {
  grid.innerHTML = '';
  BIBLE_VERSIONS.forEach(version => {
    const ready = Bible.isReady(version);
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'version-btn' + (ready ? '' : ' coming-soon') + (ready && Bible.activeVersion() === version ? ' active' : '');
    btn.dataset.version = version;
    btn.innerHTML = `<span class="version-name">${version}</span>${ready ? `<span class="version-full">${Bible.NAMES[version]}${Bible.isOnline(version) ? ' · online' : ''}</span>` : '<span class="version-soon">Coming soon</span>'}`;
    if (ready) btn.onclick = () => onPick(version, grid);
    else { btn.disabled = true; btn.setAttribute('aria-label', `${version}, coming soon`); }
    grid.appendChild(btn);
  });
}

function setBibleVersion(version) {
  if (!Bible.isOnline(version)) { try { localStorage.setItem('code-bible-offline-version', version); } catch (e) { /* private mode */ } }
  Storage.state.bibleVersion = version;
  Storage.state.versionChosen = true;
  Storage.save();
  Bible.cache = {};
}

// The first-run tutorial (tutorial.js) asks for the version, name, goal and reminders.
function maybeAskForVersion() {
  if (typeof Tutorial !== 'undefined') Tutorial.maybeStart();
}

// =====================================================================
// STORY
// =====================================================================

// Bridge used by story.js: open the Story reading screen for a read/summary beat.
function openStoryRead(book, chapter, beat) {
  storyReadBeat = beat;
  storyReadWasComplete = StoryEngine.isBeatComplete(beat);
  storyReadTab = 'scripture';
  activeStoryBeat = null;

  const isSummary = beat.type === 'summary';
  $('storyReadTitle').textContent = isSummary ? beat.label : `${book} ${chapter}`;
  $('storyReadLabel').textContent = isSummary ? 'Chapter recap' : beatLabel(beat);

  const tabs = $('storyReadTabs');
  const btnScripture = tabs.querySelector('[data-tab="scripture"]');
  const btnDevotional = tabs.querySelector('[data-tab="devotional"]');
  const btnNotes = tabs.querySelector('[data-tab="notes"]');
  btnScripture.textContent = isSummary ? 'Recap' : 'Scripture';
  btnDevotional.style.display = beat.devotional ? '' : 'none';
  btnNotes.style.display = isSummary ? 'none' : '';
  $('splitRowRead').style.display = isSummary ? 'none' : '';

  // "Catch up" only appears when revisiting an already-completed stop —
  // and not when this stop IS where the reader left off.
  const nextUp = StoryEngine.nextUp();
  const isLeftOffSpot = nextUp && nextUp.beat.id === beat.id;
  $('storyReadCatchUpBtn').style.display = (storyReadWasComplete && !isLeftOffSpot) ? 'block' : 'none';

  renderStoryReadTab();
  showView('view-story-read');
}

function renderStoryReadTab() {
  const beat = storyReadBeat;
  const body = $('storyReadBody');
  const splitHere = splitOn() && beat.type !== 'summary';
  if (splitHere && storyReadTab === 'notes') storyReadTab = 'scripture';   // the notes are already beside it
  document.querySelectorAll('#storyReadTabs .seg-btn').forEach(b => {
    b.classList.toggle('active', b.dataset.tab === storyReadTab);
  });

  if (splitHere) {
    const [sbook, schapter] = beat.chapters[0];
    body.innerHTML = '<div class="split-grid"><div class="split-left"></div><div class="split-right"></div></div>';
    const left = body.querySelector('.split-left'), right = body.querySelector('.split-right');
    if (storyReadTab === 'devotional') renderDevotionalEditor(left, beat);
    else VerseNotes.renderScripture(left, sbook, schapter, beat.verses || null);
    VerseNotes.renderPanel(right, sbook, schapter, { editorFirst: true });
    return;
  }

  if (storyReadTab === 'devotional') {
    renderDevotionalEditor(body, beat);
    return;
  }

  if (beat.type === 'summary') {
    body.innerHTML = `<div class="devotional-reflection">${escapeText(beat.recap || '')}</div>`;
    return;
  }

  const [book, chapter] = beat.chapters[0];
  if (storyReadTab === 'notes') {
    VerseNotes.renderPanel(body, book, chapter);
  } else {
    VerseNotes.renderScripture(body, book, chapter, beat.verses || null);
  }
}

function devotionalMeta(beat) {
  const first = beat.chapters && beat.chapters[0];
  return {
    book: first ? first[0] : null,
    chapter: first ? first[1] : null,
    verses: beat.verses || null,
    label: beat.label,
    question: beat.devotional ? beat.devotional.question : ''
  };
}

// Reflection + guided question + a textarea whose contents are saved per-beat.
function renderDevotionalEditor(container, beat, onSaved) {
  const dev = beat.devotional;
  if (!dev) { container.innerHTML = '<p class="hint">No devotional for this stop.</p>'; return; }
  const saved = Storage.getDevotional(beat.id);
  container.innerHTML = `
    <div class="devotional-reflection">${escapeText(dev.reflection)}</div>
    <label class="field-label" style="margin-top:18px;">Reflect</label>
    <p style="font-size:14px; line-height:1.5; margin:0 0 10px;">${escapeText(dev.question)}</p>
    <textarea id="devotionalText" placeholder="Write your response here&hellip;">${escapeText(saved ? saved.text : '')}</textarea>
    <button class="primary-btn" id="devotionalSaveBtn" type="button">Save response</button>
    <p class="hint" id="devotionalStatus"></p>`;
  $('devotionalSaveBtn').onclick = () => {
    const text = $('devotionalText').value;
    const entry = Storage.saveDevotional(beat.id, devotionalMeta(beat), text);
    $('devotionalStatus').textContent = entry ? 'Saved. You can find it in Library \u203A Notes.' : 'Cleared.';
    if (onSaved) onSaved(entry);
  };
}

function completeReadBeat(beat) {
  if (beat.type === 'read' && beat.chapters) {
    // Only a whole-chapter beat or the last segment of a split chapter flips
    // the chapter's real read-progress.
    if (!beat.verses || beat.lastSegment) {
      const [book, chapter] = beat.chapters[0];
      if (!Storage.state.progress[Storage.key(book, chapter)]) Storage.markRead(book, chapter);
    }
  }
  Storage.completeBeat(beat.id);
}

function storyReadNext() {
  const beat = storyReadBeat;
  if (!beat) { showTab('story'); return; }
  if (!storyReadWasComplete) completeReadBeat(beat);
  // Walk forward from THIS stop (not to wherever the reader actually left
  // off — that's what "Catch up" is for). For a first-time read these are
  // the same place.
  const after = beatImmediatelyAfter(beat.id);
  if (after) runBeatAction(after.beat);
  else showTab('story');
}

function storyReadCatchUp() {
  const next = StoryEngine.nextUp();
  if (next) runBeatAction(next.beat);
  else showTab('story');
}

// Returns to whichever Story list the reader came from (home or an arc's
// beat list). If a beat is given and we're returning to an arc list, make
// sure it's THAT beat's arc (a "Next" chain can cross into the following arc).
function goBackToStoryList(beat) {
  activeStoryBeat = null;
  const arc = beat && StoryEngine.arcOfBeat(beat.id);
  if (lastStoryListView === 'view-arc' && (arc || currentArcId)) {
    if (arc) { currentArcId = arc.id; currentStoryBook = arc.book; }
    openArc(currentArcId);
  } else if (lastStoryListView === 'view-storybook' && (arc || currentStoryBook)) {
    openStoryBook(arc ? arc.book : currentStoryBook);
  } else {
    showTab('story');
  }
}

// =====================================================================
// BIBLE TAB: books -> chapters -> chapter detail
// =====================================================================

// A ring that fills as you read: fraction 0..1. Shows a tick once it's full.
function progressRing(fraction, size, label) {
  const f = Math.max(0, Math.min(1, fraction || 0));
  const r = 15.5, len = 2 * Math.PI * r;
  return `<span class="ring${f >= 1 ? ' full' : ''}" style="width:${size || 28}px; height:${size || 28}px;" role="img" aria-label="${escapeText(label || Math.round(f * 100) + '% read')}">
    <svg viewBox="0 0 36 36" aria-hidden="true"><circle class="ring-track" cx="18" cy="18" r="${r}"/>
      ${f > 0 ? `<circle class="ring-fill" cx="18" cy="18" r="${r}" stroke-dasharray="${(f * len).toFixed(2)} ${len.toFixed(2)}"/>` : ''}
      ${f >= 1 ? '<path class="ring-tick" d="M11.5 18.5l4.2 4.2 8.8-9.2"/>' : ''}</svg></span>`;
}

// The Continue button on the Bible tab: the chapter you last opened, or, if you've since marked
// it read, the chapter after it. Nothing until you've opened a chapter.
function continueTarget() {
  const last = Storage.state.lastOpened;
  if (!last || !last.book || chapterCount(last.book) < 1) return null;
  if (!Storage.state.progress[Storage.key(last.book, last.chapter)]) return { book: last.book, chapter: last.chapter, next: false };
  let bi = BOOKS.findIndex(b => b[0] === last.book), ch = last.chapter + 1;
  if (ch > BOOKS[bi][1]) { bi++; ch = 1; }
  if (bi >= BOOKS.length) return null;
  return { book: BOOKS[bi][0], chapter: ch, next: true };
}

// The Bible tab has three ways in: the list of books, a timeline by date (timeline.js), and
// passages side by side (compare.js).
function renderBible() {
  const mode = nav.bibleMode;
  document.querySelectorAll('#bibleModes .seg-btn').forEach(b => {
    b.classList.toggle('active', b.dataset.mode === mode);
    b.setAttribute('aria-pressed', String(b.dataset.mode === mode));
  });
  $('bibleBooks').hidden = mode !== 'books';
  $('bibleTimeline').hidden = mode !== 'timeline';
  $('bibleCompare').hidden = mode !== 'compare';
  if (mode === 'timeline') Timeline.render($('bibleTimeline'));
  else if (mode === 'compare') Compare.renderHome($('bibleCompare'));
  else renderLibrary($('bookSearch').value);
}

function renderLibrary(filter) {
  const doneKeys = Object.keys(Storage.state.progress).filter(k => Storage.state.progress[k]);
  const list = $('bookList');
  const q = (filter || '').trim().toLowerCase();
  list.innerHTML = '';

  if (!q) {
    const cont = continueTarget();
    if (cont) {
      const c = document.createElement('button');
      c.type = 'button';
      c.className = 'continue-card';
      c.innerHTML = `<span class="continue-label">${cont.next ? 'Up next' : 'Continue reading'}</span>
        <span class="continue-ref serif">${escapeText(cont.book)} ${cont.chapter}</span><span class="continue-arrow" aria-hidden="true">&rsaquo;</span>`;
      c.onclick = () => goToChapterTab(cont.book, cont.chapter, 'scripture');
      list.appendChild(c);
    }
    const again = document.createElement('div');
    renderReadAgain(again);
    if (again.innerHTML && doneKeys.length >= TOTAL_CHAPTERS) list.appendChild(again);
  }

  const header = document.createElement('div');
  header.innerHTML = `
    <div class="progress-track"><div class="progress-fill" style="width:${(doneKeys.length / TOTAL_CHAPTERS * 100).toFixed(1)}%"></div></div>
    <p class="hint" style="margin-top:0;">${doneKeys.length} of ${TOTAL_CHAPTERS} chapters read</p>`;
  list.appendChild(header);

  const readByBook = {};
  doneKeys.forEach(k => {
    const [book] = splitChapterKey(k);
    readByBook[book] = (readByBook[book] || 0) + 1;
  });

  // Old Testament / New Testament / both, and sections that fold away (remembered). A search
  // always looks through every book, whatever is chosen or folded.
  const testament = ['ot', 'nt'].includes(Storage.state.bibleTestament) ? Storage.state.bibleTestament : 'all';
  const folded = new Set(Array.isArray(Storage.state.foldedSections) ? Storage.state.foldedSections : []);
  if (!q) {
    const bar = document.createElement('div');
    bar.className = 'testament-bar';
    bar.innerHTML = `<div class="segmented testament-seg" role="group" aria-label="Which testament">
        ${[['ot', 'Old Testament'], ['nt', 'New Testament'], ['all', 'Both']].map(([id, label]) =>
          `<button type="button" class="seg-btn${testament === id ? ' active' : ''}" data-testament="${id}" aria-pressed="${testament === id}">${label}</button>`).join('')}
      </div>
      <button type="button" class="link-btn fold-all" data-fold="${folded.size ? 'open' : 'close'}">${folded.size ? 'Open all sections' : 'Fold all sections'}</button>`;
    bar.querySelectorAll('[data-testament]').forEach(b => {
      b.onclick = () => { Storage.state.bibleTestament = b.dataset.testament; Storage.save(); renderLibrary(''); };
    });
    bar.querySelector('.fold-all').onclick = e => {
      Storage.state.foldedSections = e.currentTarget.dataset.fold === 'close' ? BOOK_SECTIONS.map(s => s.id) : [];
      Storage.save();
      renderLibrary('');
    };
    list.appendChild(bar);
  }
  const OT_COUNT = 39;
  const inTestament = book => {
    if (q || testament === 'all') return true;
    const i = BOOKS.findIndex(b => b[0] === book);
    return testament === 'ot' ? i < OT_COUNT : i >= OT_COUNT;
  };

  // Books under their section headings (The Law, History, ...). The search matches a book's
  // name or its section, so "gospels" or "minor prophets" lists that whole group.
  // Tap a heading to fold that section away; it shows how much of it you've read.
  let shown = 0, lastSection = null;
  BOOKS.forEach(([book, count]) => {
    const sec = typeof bookSection === 'function' ? bookSection(book) : null;
    if (q && !book.toLowerCase().includes(q) && !(sec && sec.name.toLowerCase().replace('’', "'").includes(q.replace('’', "'")))) return;
    if (!inTestament(book)) return;
    if (sec && sec !== lastSection) {
      const isFolded = !q && folded.has(sec.id);
      const total = sec.books.reduce((n, b) => n + chapterCount(b), 0);
      const read = sec.books.reduce((n, b) => n + (readByBook[b] || 0), 0);
      const h = document.createElement('p');
      h.className = 'book-group-heading';
      if (q) h.textContent = sec.name;
      else {
        h.innerHTML = `<button type="button" class="section-fold${isFolded ? ' folded' : ''}" data-section="${sec.id}" aria-expanded="${!isFolded}">
            <span class="fold-chev" aria-hidden="true">&#9662;</span><span class="fold-name">${escapeText(sec.name)}</span>
            <span class="fold-meta">${sec.books.length} book${sec.books.length === 1 ? '' : 's'} &middot; ${read}/${total}</span></button>`;
        h.querySelector('button').onclick = () => {
          const now = new Set(Array.isArray(Storage.state.foldedSections) ? Storage.state.foldedSections : []);
          if (now.has(sec.id)) now.delete(sec.id); else now.add(sec.id);
          Storage.state.foldedSections = [...now];
          Storage.save();
          renderLibrary('');
        };
      }
      list.appendChild(h);
    }
    lastSection = sec;
    if (!q && sec && folded.has(sec.id)) return;
    shown++;
    const read = readByBook[book] || 0;
    const row = document.createElement('div');
    row.className = 'row';
    row.dataset.book = book;
    row.innerHTML = `
      ${progressRing(read / count, 30, `${book}: ${read} of ${count} chapters read`)}
      <div style="flex:1;">
        <div class="row-title">${escapeText(book)}</div>
        <div class="row-sub">${count} chapter${count === 1 ? '' : 's'} &middot; ${read} read</div>
      </div>
      <div class="row-arrow">&rsaquo;</div>`;
    row.onclick = () => openBook(book);
    list.appendChild(row);
  });
  // A reference ("John 3:16", "ps 23") goes straight there; anything else also searches
  // every verse (search.js), a moment after you stop typing.
  if (q) {
    const ref = parseReference(filter);
    if (ref) {
      const go = document.createElement('button');
      go.type = 'button';
      go.className = 'continue-card go-to-ref';
      go.innerHTML = `<span class="continue-label">Go to</span><span class="continue-ref serif">${escapeText(ref.book)} ${ref.chapter}${ref.verse ? ':' + ref.verse : ''}</span><span class="continue-arrow" aria-hidden="true">&rsaquo;</span>`;
      go.onclick = () => openVerse(ref.book, ref.chapter, ref.verse);
      list.insertBefore(go, list.firstChild);
    }
    const results = document.createElement('div');
    results.id = 'verseResults';
    if (shown) {
      const h = document.createElement('p');
      h.className = 'book-group-heading verses-heading';
      h.textContent = 'Verses';
      list.appendChild(h);
    }
    list.appendChild(results);
    clearTimeout(renderLibrary._t);
    if (typeof BibleSearch !== 'undefined' && searchNormalize(filter).length >= 3 && !ref) {
      results.innerHTML = '<p class="search-head">Searching every verse\u2026</p>';
      renderLibrary._t = setTimeout(() => BibleSearch.render(results, filter), BibleSearch.ready() ? 150 : 450);
    } else if (!shown && !ref) {
      results.innerHTML = '<p class="hint">Type a little more to search every verse.</p>';
    }
  }
}

// "John 3:16", "1 cor 13", "Ps 23:1", "song of songs 2" -> { book, chapter, verse }, or null.
function parseReference(text) {
  const m = String(text || '').trim().toLowerCase().replace(/\s+/g, ' ').match(/^((?:[1-3] ?)?[a-z][a-z .]*?)\.? (\d{1,3})(?:[:.](\d{1,3}))?$/);
  if (!m) return null;
  const name = m[1].replace(/\./g, '').replace(/^([1-3]) ?/, '$1 ').replace(/^song of songs$/, 'song of solomon');
  const book = BOOKS.find(([b]) => b.toLowerCase() === name) || (name.replace(/^[1-3] /, '').length >= 2 && BOOKS.find(([b]) => b.toLowerCase().startsWith(name)));
  if (!book) return null;
  const chapter = Number(m[2]);
  if (chapter < 1 || chapter > book[1]) return null;
  const verse = m[3] ? Number(m[3]) : null;
  if (verse && typeof verseCount === 'function' && verse > verseCount(book[0], chapter)) return null;
  return { book: book[0], chapter, verse };
}

// Opens a chapter scrolled to a verse, which flashes so you can find it (search results,
// cross-references, "Go to John 3:16"). notes.js calls takeVerseFocus once the text is drawn.
let pendingVerseFocus = null;
function openVerse(book, chapter, verse) {
  pendingVerseFocus = verse ? { book, chapter, verse } : null;
  goToChapterTab(book, chapter, 'scripture');
}
function takeVerseFocus(book, chapter) {
  const p = pendingVerseFocus;
  if (!p || p.book !== book || p.chapter !== chapter) return null;
  pendingVerseFocus = null;
  return p.verse;
}

function openBook(book) {
  nav.book = book;
  setActiveNav('bible');
  $('chaptersBookTitle').textContent = book;
  $('chapterBookInfo').innerHTML = typeof bookInfoHtml === 'function' ? bookInfoHtml(book) : '';
  renderChapterList();
  showView('view-chapters');
}

function renderChapterList() {
  const book = nav.book;
  const count = chapterCount(book);
  const list = $('chapterList');
  list.innerHTML = '';
  for (let c = 1; c <= count; c++) {
    const key = Storage.key(book, c);
    const done = !!Storage.state.progress[key];
    const hasPack = !!Storage.getPack(key);
    const row = document.createElement('div');
    row.className = 'row';
    row.dataset.ch = c;
    row.innerHTML = `
      <div class="chk${done ? ' done' : ''}">${done ? '&#10003;' : ''}</div>
      <div style="flex:1;">
        <div class="row-title">${escapeText(book)} ${c}</div>
        <div class="row-sub">${done ? 'Read \u00B7 ' : ''}${escapeText(chapterInfo(book, c))}</div>
      </div>
      ${hasPack ? '<span class="badge">Game</span>' : ''}
      <div class="row-arrow">&rsaquo;</div>`;
    row.onclick = () => goToChapterTab(book, c, 'scripture');
    list.appendChild(row);
  }
}

// Bridge used by story.js and notes.js: open a chapter's detail view on a
// given tab ('notes' | 'scripture' | 'game'). `beat` is set when a Story
// matching/quiz beat launched this, so a "Mark complete" bar can show.
// opts.back: what the back arrow returns to ({ label, go }, or null for the book's chapter list).
// Left out, it's wherever the chapter was opened from.
function goToChapterTab(book, chapter, tab, beat, opts) {
  const same = $('view-detail').classList.contains('active') && nav.book === book && nav.chapter === chapter;
  const back = opts && 'back' in opts ? opts.back : same ? nav.detailBack : backTarget();
  nav.book = book;
  nav.chapter = chapter;
  nav.detailTab = tab || 'scripture';
  nav.detailBeat = beat || null;
  nav.detailBack = beat ? { label: 'Story', go: () => goBackToStoryList(beat) } : back;
  activeStoryBeat = beat || null;
  setActiveNav(beat ? 'story' : 'bible');
  if (!beat) { Storage.state.lastOpened = { book, chapter, at: Date.now() }; Storage.save(); }

  $('detailTitle').textContent = `${book} ${chapter}`;
  $('backLabel').textContent = nav.detailBack ? nav.detailBack.label : book;
  renderDetail();
  showView('view-detail');
}

// The chapter before (dir -1) or after (dir 1), running on from one book into the next.
function adjacentChapter(book, chapter, dir) {
  const i = BOOKS.findIndex(b => b[0] === book), c = chapter + dir;
  if (i < 0) return null;
  if (c >= 1 && c <= BOOKS[i][1]) return { book, chapter: c };
  const next = BOOKS[i + dir];
  return next ? { book: next[0], chapter: dir > 0 ? 1 : next[1] } : null;
}

function turnChapter(dir) {
  const to = !nav.detailBeat && adjacentChapter(nav.book, nav.chapter, dir);
  if (!to) return false;
  goToChapterTab(to.book, to.chapter, nav.detailTab, null, { back: nav.detailBack });
  const body = $('detailBody');
  body.classList.remove('turn-next', 'turn-prev');
  void body.offsetWidth;                                   // restart the slide
  body.classList.add(dir > 0 ? 'turn-next' : 'turn-prev');
  return true;
}

function renderChapterArrows() {
  [['prevChapterTop', -1, 'Previous'], ['nextChapterTop', 1, 'Next']].forEach(([id, dir, word]) => {
    const to = !nav.detailBeat && adjacentChapter(nav.book, nav.chapter, dir), b = $(id);
    b.style.visibility = to ? '' : 'hidden';
    if (to) { b.title = `${to.book} ${to.chapter}`; b.setAttribute('aria-label', `${word} chapter: ${to.book} ${to.chapter}`); }
  });
}

// The same two arrows under the text, saying what each chapter is about.
function chapterFooter() {
  const el = document.createElement('div');
  el.className = 'ch-foot';
  el.innerHTML = [[-1, 'prev', '&larr; Previous'], [1, 'next', 'Next &rarr;']].map(([dir, cls, word]) => {
    const to = adjacentChapter(nav.book, nav.chapter, dir);
    return to ? `<button type="button" class="ch-foot-btn ${cls}" data-turn="${dir}"><small>${word}</small><b>${escapeText(to.book)} ${to.chapter}</b><span>${escapeText(chapterInfo(to.book, to.chapter))}</span></button>` : '<span></span>';
  }).join('');
  el.querySelectorAll('[data-turn]').forEach(b => { b.onclick = () => turnChapter(Number(b.dataset.turn)); });
  return el;
}

// Swipe left or right on the scripture (or use the arrow keys) to turn the chapter. Swipes that start
// at the very edge are left to the phone's own back gesture, and slanted ones are just scrolling.
function bindChapterSwipe() {
  const el = $('detailBody');
  const canTurn = () => nav.detailTab === 'scripture' && !nav.detailBeat;
  let from = null;
  el.addEventListener('touchstart', e => {
    const t = e.touches[0];
    from = canTurn() && e.touches.length === 1 && t.clientX > 24 && t.clientX < window.innerWidth - 24 && !e.target.closest('input, textarea, select, .note-composer, .note-fab-bar, .split-right')
      ? { x: t.clientX, y: t.clientY, at: Date.now() } : null;
  }, { passive: true });
  el.addEventListener('touchmove', e => { if (e.touches.length > 1) from = null; }, { passive: true });
  el.addEventListener('touchcancel', () => { from = null; });
  el.addEventListener('touchend', e => {
    if (!from) return;
    const t = e.changedTouches[0], dx = t.clientX - from.x, dy = t.clientY - from.y, quick = Date.now() - from.at < 800;
    from = null;
    const selecting = window.getSelection && String(window.getSelection()).length > 0;
    if (quick && !selecting && Math.abs(dx) > 60 && Math.abs(dx) > 2 * Math.abs(dy)) turnChapter(dx < 0 ? 1 : -1);
  });
  document.addEventListener('keydown', e => {
    if ((e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
    if (!$('view-detail').classList.contains('active') || !canTurn()) return;
    if (e.target.closest && e.target.closest('input, textarea, select, [role="slider"], [role="tablist"]')) return;
    if ([...document.querySelectorAll('.modal-overlay, .tutorial-overlay, .aa-menu')].some(m => getComputedStyle(m).display !== 'none')) return;
    if (turnChapter(e.key === 'ArrowRight' ? 1 : -1)) e.preventDefault();
  });
}

function renderDetail() {
  renderChapterArrows();
  const { book, chapter } = nav;
  const key = Storage.key(book, chapter);
  if (splitOn() && nav.detailTab === 'notes') nav.detailTab = 'scripture';   // the notes are already beside it
  $('detailMeta').textContent = `Chapter ${chapter} of ${chapterCount(book)} \u00B7 ${Bible.activeVersion()}`;

  document.querySelectorAll('#detailTabs .seg-btn').forEach(b => {
    b.classList.toggle('active', b.dataset.tab === nav.detailTab);
  });

  const body = $('detailBody');
  body.innerHTML = '';

  // Story beat bar (matching / quiz beats)
  if (nav.detailBeat && nav.detailTab === 'game') {
    const beat = nav.detailBeat;
    const done = StoryEngine.isBeatComplete(beat);
    const bar = document.createElement('div');
    bar.className = 'beat-bar';
    bar.innerHTML = beatBarHtml(beat, done);
    body.appendChild(bar);
    bindBeatBar(bar, beat, done, () => goBackToStoryList(beat));
  }

  // Mark-as-read row (hidden while playing a Story beat, which tracks its own progress)
  if (!nav.detailBeat) {
    const isRead = !!Storage.state.progress[key];
    const row = document.createElement('div');
    row.className = 'mark-row';
    row.innerHTML = `<span>Mark as read</span><button class="toggle${isRead ? ' on' : ''}" type="button" aria-label="Mark as read"></button>`;
    row.querySelector('.toggle').onclick = (e) => {
      const nowRead = Storage.markRead(book, chapter);
      e.currentTarget.classList.toggle('on', nowRead);
    };
    body.appendChild(row);
  }

  const panel = document.createElement('div');
  body.appendChild(panel);
  const drawTab = target => {
    if (nav.detailTab === 'notes') VerseNotes.renderPanel(target, book, chapter);
    else if (nav.detailTab === 'game') renderChapterGame(target, book, chapter);
    else {
      const info = document.createElement('p'), text = document.createElement('div'), also = document.createElement('div');
      info.className = 'chapter-info';
      info.textContent = chapterInfo(book, chapter);
      target.append(info, text, also);
      VerseNotes.renderScripture(text, book, chapter);
      Compare.renderAlso(also, book, chapter);
    }
    if (nav.detailTab !== 'game') {
      if (nav.detailTab === 'notes') { const inner = target; target = document.createElement('div'); inner.after(target); }   // the notes redraw themselves
      target.appendChild(chapterFooter());
    }
  };
  if (splitOn()) {
    panel.className = 'split-grid';
    const left = document.createElement('div'), right = document.createElement('div');
    left.className = 'split-left'; right.className = 'split-right';
    panel.append(left, right);
    drawTab(left);
    VerseNotes.renderPanel(right, book, chapter, { editorFirst: true });
  } else {
    drawTab(panel);
  }
}

// The chapter's Game tab: its game pack (matching sections + quiz) if one
// exists, an auto-generated quiz from the chapter text, and the import box.
function renderChapterGame(container, book, chapter) {
  const key = Storage.key(book, chapter);
  const pack = Storage.getPack(key);
  container.innerHTML = '';

  if (pack) {
    (pack.sections || []).forEach((sec, i) => {
      const block = document.createElement('div');
      block.className = 'section-block';
      block.innerHTML = `<p class="section-heading">${escapeText(sec.heading || 'Matching')}</p>` +
        renderMatchingHTML(sec.matching, `chMatch${i}`);
      container.appendChild(block);
      bindMatching(`chMatch${i}`, sec.matching);
    });
    if (pack.quiz && pack.quiz.length) {
      const head = document.createElement('p');
      head.className = 'section-heading';
      head.textContent = 'Quiz';
      container.appendChild(head);
      const quizMount = document.createElement('div');
      container.appendChild(quizMount);
      runQuiz(quizMount, pack.quiz);
    }
  } else {
    const p = document.createElement('p');
    p.className = 'hint';
    p.textContent = "There's no hand-built game pack for this chapter yet. You can still take a quick quiz built from the chapter's text, or import a pack below.";
    container.appendChild(p);
  }

  // Auto-generated quiz from the chapter text
  const quickWrap = document.createElement('div');
  quickWrap.style.marginTop = '14px';
  const quickBtn = document.createElement('button');
  quickBtn.type = 'button';
  quickBtn.className = 'secondary-btn';
  quickBtn.textContent = 'Quick quiz from this chapter';
  const quickMount = document.createElement('div');
  quickBtn.onclick = () => {
    quickMount.innerHTML = '<p class="hint">Building your quiz&hellip;</p>';
    ChapterQuiz.generate(book, chapter, 5).then(qs => {
      if (!qs.length) { quickMount.innerHTML = '<p class="hint">Couldn\u2019t build questions from this chapter.</p>'; return; }
      quickMount.innerHTML = '';
      runQuiz(quickMount, qs);
    }).catch(() => {
      quickMount.innerHTML = '<p class="hint">Couldn\u2019t load the chapter text for a quiz right now.</p>';
    });
  };
  quickWrap.appendChild(quickBtn);
  quickWrap.appendChild(quickMount);
  container.appendChild(quickWrap);

  // Import box
  const box = document.createElement('div');
  box.className = 'import-box';
  box.innerHTML = `
    <label class="field-label">Import a game pack</label>
    <p class="hint" style="margin-top:0;">Paste the JSON for this chapter (format in <code>docs/GAME_PACK_FORMAT.md</code>).</p>
    <textarea id="importPackText" placeholder='{"sections":[...],"quiz":[...]}'></textarea>
    <button class="secondary-btn" id="importPackBtn" type="button">Import</button>
    <p class="hint" id="importPackStatus"></p>`;
  container.appendChild(box);
  box.querySelector('#importPackBtn').onclick = () => {
    const status = box.querySelector('#importPackStatus');
    const text = box.querySelector('#importPackText').value.trim();
    if (!text) { status.textContent = 'Paste some JSON first.'; return; }
    try {
      Storage.importGamePack(book, chapter, text);
      renderDetail();
    } catch (e) {
      status.textContent = 'That JSON couldn\u2019t be read: ' + e.message;
    }
  };
}

// =====================================================================
// LIBRARY TAB: games / devotionals / notes
// =====================================================================

function renderHub() {
  const which = nav.hubTab || 'games';
  document.querySelectorAll('#hubTabs .seg-btn').forEach(b => {
    b.classList.toggle('active', b.dataset.hubtab === which);
  });
  $('hubGames').style.display = which === 'games' ? '' : 'none';
  $('hubDevotionals').style.display = which === 'devotionals' ? '' : 'none';
  $('hubNotes').style.display = which === 'notes' ? '' : 'none';
  $('hubPlans').style.display = which === 'plans' ? '' : 'none';
  if (which === 'plans') PlansUI.render();
  if (which === 'games') renderGameCards();
  if (which === 'devotionals') renderDevotionalsList();
  if (which === 'notes') renderHubNotes();
}

function renderGameCards() {
  if (typeof JourneyUI !== 'undefined') JourneyUI.renderRow($('hubJourneys'));
  document.querySelectorAll('.game-card[data-game]').forEach(card => {
    const id = card.dataset.game;
    const game = GameRegistry.get(id);
    const sub = card.querySelector('.gc-sub');
    if (!card.dataset.origSub) card.dataset.origSub = sub.textContent;

    const locked = !StoryEngine.isGameUnlocked(id);
    const stub = !!(game && game.stub);
    card.classList.toggle('locked', locked);
    card.classList.toggle('stub-game', !locked && stub);
    if (locked) sub.textContent = 'Continue reading to unlock';
    else if (stub) sub.textContent = 'In the works';
    else sub.textContent = card.dataset.origSub;

    const old = card.querySelector('.gc-best');
    if (old) old.remove();
    const best = Storage.getHighScore(id);
    if (best > 0 && !locked) {
      const b = document.createElement('div');
      b.className = 'gc-best';
      b.textContent = `Best: ${best}`;
      card.appendChild(b);
    }

    card.onclick = () => {
      if (!StoryEngine.isGameUnlocked(id)) {
        toast('Keep going in Story mode to unlock this game.');
        return;
      }
      // Free play draws on everything read so far, so load those books' Story content first.
      StoryEngine.ensureBooks(StoryEngine.booksWithProgress()).catch(() => {})
        .then(() => openArcadeGame(id, { returnTab: 'hub' }));
    };
  });
}

// Devotionals for every book the reader has started (each book's Story is loaded on demand).
function renderDevotionalsList() {
  const list = $('devotionalsList');
  // Books the reader has started, plus the first book on their path so there's always something.
  const books = [...new Set([StoryEngine.pathBooks()[0], ...StoryEngine.booksWithProgress()])].filter(Boolean);
  const pending = books.filter(b => !StoryEngine.isBookLoaded(b));
  if (pending.length) {
    list.innerHTML = '<p class="hint">Loading&hellip;</p>';
    StoryEngine.ensureBooks(pending)
      .then(() => { if (nav.hubTab === 'devotionals') renderDevotionalsList(); })
      .catch(() => { list.innerHTML = '<p class="hint">Couldn\u2019t load the devotionals. Check your connection and try again.</p>'; });
    return;
  }
  list.innerHTML = '';
  let count = 0;
  StoryEngine.allBeats().forEach(({ arc, beat }) => {
    if (!beat.devotional || !books.includes(StoryEngine.bookOfBeat(beat.id))) return;
    count++;
    const saved = Storage.getDevotional(beat.id);
    const row = document.createElement('div');
    row.className = 'row devotional-list-row';
    row.innerHTML = `
      <div style="flex:1;">
        <div class="row-title">${escapeText(beatLabel(beat))}</div>
        <div class="row-sub">${escapeText(arc.title)}</div>
      </div>
      ${saved ? '<span class="devotional-badge">Written</span>' : ''}
      <div class="row-arrow">&rsaquo;</div>`;
    row.onclick = () => openDevotionalModal(beat);
    list.appendChild(row);
  });
  if (!count) list.innerHTML = '<p class="hint">Devotionals appear here for each book you start in the Story.</p>';
}

function openDevotionalModal(beat) {
  const body = $('devotionalModalBody');
  body.innerHTML = `
    <p class="eyebrow" style="margin:0 0 4px;">Devotional</p>
    <h2 class="serif" style="margin:0 0 12px; font-size:18px;">${escapeText(beatLabel(beat))}</h2>
    <div id="devotionalModalEditor"></div>`;
  renderDevotionalEditor($('devotionalModalEditor'), beat, () => renderHub());
  $('devotionalModal').style.display = 'flex';
}

function closeDevotionalModal() {
  $('devotionalModal').style.display = 'none';
}

// All notes in one list: verse notes, your own notes, devotional responses, and general chapter notes.
function collectAllNotes() {
  const items = [];
  Storage.allVerseNotes().forEach(n => {
    const [book, chapter] = splitChapterKey(n.chapterKey);
    items.push({
      kind: 'verse', book, chapter, verses: n.verses, text: n.text, color: n.color,
      time: n.updatedAt || n.createdAt || 0, id: n.id,
      ref: `${book} ${chapter}:${formatVerseList(n.verses)}`
    });
  });
  Storage.allDevotionals().forEach(d => {
    const hasRef = d.book && d.chapter;
    items.push({
      kind: 'devotional', book: d.book, chapter: d.chapter, verses: d.verses || [],
      text: d.text, time: d.updatedAt || d.createdAt || 0, id: d.id,
      ref: hasRef ? `Devotional \u00B7 ${d.book} ${d.chapter}` : `Devotional \u00B7 ${d.label || 'Recap'}`
    });
  });
  Storage.allFreeNotes().forEach(n => {
    items.push({ kind: 'free', verses: [], title: n.title, text: n.text, color: n.color, time: n.updatedAt, id: n.id, ref: 'My note' });
  });
  Object.keys(Storage.state.notes || {}).forEach(k => {
    const text = (Storage.state.notes[k] || '').trim();
    if (!text) return;
    const [book, chapter] = splitChapterKey(k);
    items.push({ kind: 'general', book, chapter, verses: [], text, time: 0, id: k, ref: `${book} ${chapter} \u00B7 notes` });
  });
  return items;
}

function renderHubNotes() { Notebook.render(); }

// =====================================================================
// ARCADE / GAME HOST
// =====================================================================

function unmountCurrentGame() {
  if (currentGame && currentGame.instance && typeof currentGame.instance.unmount === 'function') {
    try { currentGame.instance.unmount(); } catch (e) { /* ignore a game's cleanup error */ }
  }
  currentGame = null;
  ArcadeUtil._holds.clear();
  GameLayer.close();                       // gives the page its scrolling back
}

// Bridge used by story.js and the Library: mount a registered game.
//   opts.returnTab: 'story' | 'hub' — where Back goes
//   opts.beat: the Story beat that launched it (enables "Mark complete")
//   opts.again: the same game starting over, so no start card and the same way back
// Arcade games open in the full-screen layer (js/games/layer.js); puzzles stay on the page.
function openArcadeGame(gameId, opts) {
  opts = opts || {};
  const game = GameRegistry.get(gameId);
  if (!game) { toast('That game isn\u2019t available yet.'); return; }

  // Where the reader was in the Games list, to put them back there afterwards.
  const listY = $('view-arcade').classList.contains('active') ? (arcadeReturn.listY || 0) : $('view-hub').classList.contains('active') ? window.scrollY : 0;
  unmountCurrentGame();
  activeStoryBeat = opts.beat || null;
  arcadeReturn = { tab: opts.returnTab || 'hub', beat: opts.beat || null, journey: opts.journey || null, listY, gameId };
  if (!opts.journey && typeof JourneyUI !== 'undefined') JourneyUI.leaving();   // a game played on its own never moves a journey on
  setActiveNav(arcadeReturn.tab === 'story' ? 'story' : 'hub');

  $('arcadeTitle').textContent = game.title || gameId;
  $('arcadeSub').textContent = game.sub || '';

  // Story beat bar
  let bar = $('arcadeBeatBar');
  if (!bar) {
    bar = document.createElement('div');
    bar.id = 'arcadeBeatBar';
    bar.className = 'beat-bar';
    $('arcadeMount').parentNode.insertBefore(bar, $('arcadeMount'));
  }
  if (opts.beat) {
    const done = StoryEngine.isBeatComplete(opts.beat);
    bar.style.display = '';
    bar.innerHTML = beatBarHtml(opts.beat, done);
    bindBeatBar(bar, opts.beat, done, leaveArcade);
  } else if (opts.journey && typeof JourneyUI !== 'undefined') {
    // A Journey's chapter: winning moves the journey on (journeys.js), and Back returns to the journey.
    bar.style.display = '';
    bar.innerHTML = JourneyUI.barHtml(opts.journey);
    JourneyUI.bindBar(bar, opts.journey);
  } else {
    bar.style.display = 'none';
    bar.innerHTML = '';
  }

  const mount = $('arcadeMount');
  mount.innerHTML = '';
  showView('view-arcade');
  if (game.arcade) GameLayer.open(game.title || gameId);
  try {
    currentGame = { id: gameId, instance: game.mount(mount, { journey: !!opts.journey }) || {} };
    if (game.arcade) GameLayer.ready(mount, { beat: !!opts.beat, skipStart: !!opts.again });
  } catch (e) {
    console.error('Game failed to start:', gameId, e);
    mount.innerHTML = '<p class="hint">This game hit an error while starting. Try again, or pick another.</p>';
  }
}

// The pause menu's "Start over": the same game from the top, with the same way back.
function restartArcadeGame() {
  const { tab, beat, journey, gameId } = arcadeReturn;
  if (journey) JourneyUI.play(journey.id, journey.index, true);
  else openArcadeGame(gameId, { returnTab: tab, beat, again: true });
}

// The bar above a Story game. "Continue" marks it done and goes straight on to the next stop
// (usually the next reading); "Back to Story" returns to the list instead.
function beatBarHtml(beat, done) {
  const after = beatImmediatelyAfter(beat.id);
  const nextLabel = !after ? 'Back to Story'
    : after.beat.type === 'read' ? 'Next reading' : after.beat.type === 'summary' ? 'Next: recap' : 'Next activity';
  return `<p style="margin:0 0 10px; font-size:14px;"><strong>Story activity</strong> &mdash; ${done ? 'already completed.' : 'play as long as you like, then continue.'}</p>
    <div class="beat-bar-actions">
      <button class="primary-btn" id="beatBarBtn" type="button">${done ? '' : 'Done &middot; '}${nextLabel} &rarr;</button>
      ${after ? '<button class="secondary-btn" id="beatBarBackBtn" type="button">Back to Story</button>' : ''}
    </div>`;
}

function bindBeatBar(bar, beat, done, back) {
  bar.querySelector('#beatBarBtn').onclick = () => {
    if (!done) Storage.completeBeat(beat.id);
    const after = beatImmediatelyAfter(beat.id);
    if (after) runBeatAction(after.beat); else back();
  };
  const backBtn = bar.querySelector('#beatBarBackBtn');
  if (backBtn) backBtn.onclick = () => { if (!done) Storage.completeBeat(beat.id); back(); };
}

function leaveArcade() {
  const { tab, beat, journey, listY } = arcadeReturn;
  if (journey && typeof JourneyUI !== 'undefined') { unmountCurrentGame(); JourneyUI.open(journey.id); return; }
  unmountCurrentGame();
  activeStoryBeat = null;
  if (tab === 'story') {
    goBackToStoryList(beat);
  } else {
    showTab('hub');
    if (listY) window.scrollTo(0, listY);
  }
}

// =====================================================================
// SETTINGS
// =====================================================================

function renderSettings() {
  fillVersionGrid($('versionGrid'), (version, grid) => {
    setBibleVersion(version);
    grid.querySelectorAll('.version-btn').forEach(b => b.classList.toggle('active', b.dataset.version === version));
  });
  applyTextSize(Storage.state.textSize || 'medium');
  $('dataStatus').textContent = '';
  if (typeof Cloud !== 'undefined' && Cloud) Cloud.renderAccount();
  renderSplitSetting();
  renderStorySettings();
  renderGoalSettings();
  if (typeof renderReminderSettings === 'function') renderReminderSettings();
  renderProfileSettings();
  renderResetSettings();
  applyFocusMode(!!Storage.state.focusMode);
  if (typeof Offline !== 'undefined') Offline.renderSettings();
}

// Jump to a section of Settings (from the Story home's goal and rewards cards).
function openSettingsSection(id) {
  showTab('settings');
  const el = $(id);
  if (el && el.scrollIntoView) el.scrollIntoView({ block: 'start' });
}

const PATH_HINTS = {
  canonical: 'Genesis to Revelation, the order the books appear in the Bible.',
  custom: 'Your own order: tap Change to rearrange the books, or start from a section such as the Gospels.',
  chronological: 'The order the events happened, not the order the books were written: Job (set in the time of the patriarchs) after Genesis, the psalms alongside David, the prophets alongside the kings they spoke to, and Paul\u2019s letters alongside Acts. It goes book by book, so a few books overlap.'
};
const GAMES_HINTS = {
  all: 'A game after every reading, and a crossword at the end of each arc.',
  finale: 'Just the crossword at the end of each arc. Everything else stays in the Library.',
  none: 'Only the readings and recaps. Every game you\u2019ve reached is still in the Library.'
};

function renderStorySettings() {
  renderPathPicker('settingsPathTabs', renderStorySettings);
  const p = STORY_PATHS[StoryEngine.pathId()];
  const hint = PATH_HINTS[StoryEngine.pathId()] ||
    `Starts with ${p.label}, then carries on through the rest of the Bible in order, coming back round to Genesis.`;
  $('settingsPathHint').textContent = hint + ' Arcs inside each book always go in order, and reading any chapter in the Bible tab opens that book early.';
  document.querySelectorAll('#settingsGamesTabs .seg-btn').forEach(b => {
    b.classList.toggle('active', b.dataset.games === StoryEngine.gamesMode());
    b.onclick = () => { setStoryGames(b.dataset.games); renderStorySettings(); };
  });
  $('settingsGamesHint').textContent = GAMES_HINTS[StoryEngine.gamesMode()];
}

function renderGoalSettings() {
  const g = Habits.activeGoal(Storage.state);
  $('goalType').value = g ? g.type : '';
  $('goalAmount').value = g ? g.amount : 5;
  $('goalPer').value = g ? g.per : 'day';
  const syncForm = () => {
    const type = $('goalType').value;
    $('goalAmount').style.display = type ? '' : 'none';
    $('goalPer').style.display = type && type !== 'days' ? '' : 'none';
    $('goalPer').disabled = type === 'days';
    // Minutes: quick choices that fill in the amount (5, 10, 15, 30, 45 minutes or an hour).
    const presets = $('goalPresets');
    presets.hidden = type !== 'minutes';
    presets.innerHTML = type === 'minutes' ? GOAL_PRESETS.map(m => `<button type="button" class="chip${Number($('goalAmount').value) === m ? ' active' : ''}" data-preset="${m}">${m === 60 ? '1 hour' : m + ' min'}</button>`).join('') : '';
    presets.querySelectorAll('[data-preset]').forEach(b => { b.onclick = () => { $('goalAmount').value = b.dataset.preset; syncForm(); }; });
    $('goalHint').textContent = !type ? 'Pick something to count, like 5 minutes a day or 3 days a week.'
      : type === 'days' ? 'A day counts once you\u2019ve read for a minute, read a chapter, or finished a Story stop.'
      : type === 'minutes' ? 'Time spent reading (in the Bible tab or the Story) and playing Story games is counted while the app is open.'
      : '';
  };
  $('goalType').onchange = syncForm;
  $('goalAmount').oninput = syncForm;
  syncForm();
  $('goalSaveBtn').onclick = () => {
    const type = $('goalType').value;
    Storage.setGoal(type ? { type, amount: $('goalAmount').value, per: $('goalPer').value } : null);
    toast(type ? `Goal saved: ${Habits.describeGoal(Habits.activeGoal(Storage.state))}.` : 'Goal cleared.');
    renderGoalSettings();
  };
  renderStoryGoal($('goalSettingsTracker'));
  renderGoalReminderChoice();
}

// ---------- reading goal met ----------
// Called after every save (storage.js). The first time the goal is met in a day (or week),
// celebrate: confetti, a card with that period's reward verse, and the home screen's goal
// card shows it was met. Each period is celebrated once. If a game or the tutorial is on
// screen, it waits until the reader leaves it.
let goalCelebrationPending = false;
let checkingGoal = false;
function onStorageSaved() {
  if (checkingGoal || typeof Habits === 'undefined' || !document.body) return;
  checkingGoal = true;
  try { checkGoalMet(); } finally { checkingGoal = false; }
}

function checkGoalMet() {
  const p = Habits.goalProgress(Storage.state);
  if (!p || !p.met) return;
  const cur = p.history.find(h => h.current);
  if (!cur) return;
  const key = `${p.goal.type}|${p.goal.amount}|${p.goal.per}|${cur.key}`;
  if (Storage.state.goalCelebrated === key) return;
  Storage.state.goalCelebrated = key;
  Storage.save();
  goalCelebrationPending = true;
  setTimeout(maybeShowGoalCelebration, 0);
}

function maybeShowGoalCelebration() {
  if (!goalCelebrationPending) return;
  const busy = $('view-arcade').classList.contains('active') || document.querySelector('.tutorial-overlay') ||
    document.getElementById('celebrateOverlay');
  if (busy) return;
  goalCelebrationPending = false;
  const p = Habits.goalProgress(Storage.state);
  if (!p || !p.met) return;
  const cur = p.history.find(h => h.current);
  const v = goalRewardVerse(cur.key);
  if (typeof Celebrate === 'undefined') { toast(`Goal met ${p.periodLabel}!`); return; }
  Celebrate.overlay(`
    <p class="celebrate-eyebrow">Reading goal</p>
    <h2 class="celebrate-title">Goal met ${escapeText(p.periodLabel)}!</h2>
    <p class="celebrate-sub">${escapeText(Habits.describeGoal(p.goal))}${p.inRow > 1 ? ` &middot; ${p.inRow} ${p.goal.per === 'day' ? 'days' : 'weeks'} in a row` : ''}</p>
    <p class="celebrate-big-news">&#128275; You unlocked ${p.goal.per === 'day' ? 'today\u2019s' : 'this week\u2019s'} reward verse</p>
    <blockquote class="celebrate-verse">&ldquo;${escapeText(v.text)}&rdquo;<cite>${escapeText(v.ref)} KJV</cite></blockquote>
    <div class="celebrate-actions">
      <button type="button" class="secondary-btn" id="goalShareBtn">Share</button>
      <button type="button" class="primary-btn" data-close>Keep going</button>
    </div>`, { className: 'celebrate-goal' });
  $('goalShareBtn').onclick = () => shareGoalCard(p, v);
  Celebrate.effect('confetti');
  if ($('view-story').classList.contains('active')) renderStoryHome();
}

// The goal met, as a picture to share: the reward verse on a background of their choosing.
function shareGoalCard(p, v) {
  const streak = p.inRow > 1 ? ` \u00B7 ${p.inRow} ${p.goal.per === 'day' ? 'days' : 'weeks'} in a row` : '';
  ShareCard.open({
    eyebrow: `Reading goal met ${p.periodLabel}`,
    text: v.text, ref: `${v.ref} KJV`,
    note: Habits.describeGoal(p.goal) + streak,
    shareText: `I met my reading goal ${p.periodLabel} (${Habits.describeGoal(p.goal).toLowerCase()}) in Code Bible.\n\u201C${v.text}\u201D ${v.ref}` + (typeof appUrl === 'function' ? `\n${appUrl()}` : ''),
    filename: 'reading-goal-met'
  });
}

// Under the goal: no reminders, or jump to the reminder picker to choose a time.
function renderGoalReminderChoice() {
  const box = $('goalReminderChoice');
  if (!box || typeof Reminders === 'undefined') return;
  const r = Reminders.normalize(Storage.state.reminder);
  const off = r.freq === 'none';
  box.innerHTML = `<button type="button" class="chip${off ? ' active' : ''}" data-remind="none">No reminders</button>
    <button type="button" class="chip${off ? '' : ' active'}" data-remind="on">${off ? 'Remind me' : escapeText(Reminders.describe(r))}</button>`;
  box.querySelector('[data-remind="none"]').onclick = () => {
    Storage.state.reminder = Object.assign(r, { freq: 'none', updatedAt: Date.now() });
    Storage.save();
    renderGoalReminderChoice();
    if (typeof renderReminderSettings === 'function') renderReminderSettings();
    toast('No reminders. You can turn them on any time.');
  };
  box.querySelector('[data-remind="on"]').onclick = () => {
    if (off) {
      Storage.state.reminder = Object.assign(r, { freq: 'daily', updatedAt: Date.now() });
      Storage.save();
      renderGoalReminderChoice();
      if (typeof renderReminderSettings === 'function') renderReminderSettings();
    }
    const sec = $('reminderSection');
    if (sec && sec.scrollIntoView) sec.scrollIntoView({ block: 'start', behavior: 'smooth' });
  };
}

function renderProfileSettings() {
  const st = Storage.state;
  const d = Habits.display(st);
  const total = Habits.totalDays(st), best = Habits.bestStreak(st), streak = Habits.streak(st);
  $('profileSummary').textContent = `You\u2019ve opened Code Bible on ${total} day${total === 1 ? '' : 's'}. Current streak: ${streak} day${streak === 1 ? '' : 's'}; best: ${best}. Rewards unlock as your total days add up (they don\u2019t need a streak), and stay unlocked. A few more are for reading the whole Bible.`;
  const name = $('profileName');
  name.value = (st.profile && st.profile.name) || '';
  name.onchange = () => { Storage.setProfile({ name: name.value.trim().slice(0, 30) }); renderProfileSettings(); };
  $('profileShowStreak').classList.toggle('on', d.showStreak);
  $('profileShowStreak').setAttribute('aria-pressed', d.showStreak ? 'true' : 'false');
  $('profileShowStreak').onclick = () => { Storage.setProfile({ showStreak: !d.showStreak }); renderProfileSettings(); };

  const grid = (id, kind, field, render) => {
    const el = $(id);
    el.innerHTML = '';
    const chosen = (st.profile || {})[field];
    if (kind === 'badge' || kind === 'title') el.appendChild(rewardChip({ id: '', name: 'None' }, true, !chosen, () => { Storage.setProfile({ [field]: '' }); renderProfileSettings(); }, render));
    Habits.REWARDS.filter(r => r.kind === kind).forEach(r => {
      const open = Habits.isUnlocked(r, st);
      const active = chosen ? chosen === r.id : ((kind === 'color' && r.id === 'plain') || (kind === 'style' && r.id === 'none'));
      el.appendChild(rewardChip(r, open, active, () => {
        if (!open) { toast(`${r.name} unlocks at ${Habits.requirement(r)}.`); return; }
        Storage.setProfile({ [field]: r.id });
        renderProfileSettings();
      }, render));
    });
  };
  grid('badgeGrid', 'badge', 'badge', r => (r.icon ? `<span class="reward-icon">${r.icon}</span>` : '') + `<span>${escapeText(r.name)}</span>`);
  grid('titleGrid', 'title', 'title', r => `<span>${escapeText(r.name)}</span>`);
  grid('colorGrid', 'color', 'color', r => `<span class="reward-swatch" style="background:${r.css || 'var(--ink)'}"></span><span>${escapeText(r.name)}</span>`);
  // Each style is previewed in your current title colour.
  grid('styleGrid', 'style', 'style', r => `<span class="profile-title title-style-${r.id}"${d.color ? ` style="color:${d.color}"` : ''}>${escapeText(r.name)}</span>`);
  const next = Habits.upcoming(st, 3);
  $('profileNext').textContent = next.length
    ? 'Coming up: ' + next.map(n => `${n.reward.icon ? n.reward.icon + ' ' : ''}${n.reward.name} (${n.left} more day${n.left === 1 ? '' : 's'})`).join(', ') + '.'
    : 'You\u2019ve unlocked every reward for days. Amazing.';
}

function rewardChip(reward, open, active, onClick, render) {
  const b = document.createElement('button');
  b.type = 'button';
  b.className = 'reward-chip' + (open ? '' : ' locked') + (active ? ' active' : '');
  b.innerHTML = render(reward) + (open ? '' : `<span class="reward-lock">${escapeText(Habits.requirement(reward))}</span>`);
  b.onclick = onClick;
  return b;
}

// The Settings switch for side-by-side reading, and an honest note about whether it can show right now.
function renderSplitSetting() {
  const on = !!Storage.state.splitView;
  $('splitSetting').classList.toggle('on', on);
  $('splitSetting').setAttribute('aria-pressed', on ? 'true' : 'false');
  $('splitSettingHint').textContent = splitAvailable()
    ? (on ? 'On. Open any chapter, or a Story reading, to see your notes beside it.'
          : 'Off. Turn it on, then open any chapter to see your notes beside the reading.')
    : 'Your window is narrower than 800 pixels, so the page shows one column. Widen the window, or turn your phone sideways. Your choice is saved: ' + (on ? 'on.' : 'off.');
}

// Called by cloud.js after it pulled newer data from the account. Re-applies
// appearance and redraws the screen if it's a top-level one; reading and game
// screens are left alone so nothing jumps under the reader.
function refreshAfterSync() {
  applyTheme(Storage.state.theme || 'light');
  applyTextSize(Storage.state.textSize || 'medium');
  const active = document.querySelector('.view.active');
  const tabs = { 'view-story': 'story', 'view-library': 'bible', 'view-hub': 'hub', 'view-friends': 'friends', 'view-settings': 'settings' };
  if (active && tabs[active.id]) { const y = window.scrollY; showTab(tabs[active.id]); window.scrollTo(0, y); }   // stay where the reader was
  else if (active && active.id === 'view-storybook' && currentStoryBook) renderStoryBook();
}

function exportData() {
  const blob = new Blob([JSON.stringify(Storage.state, null, 2)], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = `code-bible-backup-${new Date().toISOString().slice(0, 10)}.json`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  $('dataStatus').textContent = 'Backup downloaded.';
}

function importDataFromFile(file) {
  const reader = new FileReader();
  reader.onload = () => {
    try {
      const parsed = JSON.parse(reader.result);
      if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed) || !parsed.progress) {
        throw new Error('this doesn\u2019t look like a Code Bible backup');
      }
      if (!confirm('Importing replaces the progress, notes and settings on this device with the backup. Continue?')) return;
      Storage.state = Object.assign({}, Storage.state, parsed);
      Storage.save();
      location.reload();
    } catch (e) {
      $('dataStatus').textContent = 'Import failed: ' + e.message + '.';
    }
  };
  reader.onerror = () => { $('dataStatus').textContent = 'Import failed: couldn\u2019t read that file.'; };
  reader.readAsText(file);
}

// Settings > Start over: a checkbox for each part (RESET_PARTS in storage.js), and the
// "read it again" card once every chapter is ticked.
function renderResetSettings() {
  const box = $('resetOptions');
  if (!box) return;
  box.innerHTML = Object.entries(RESET_PARTS).map(([id, p]) =>
    `<label class="check-row"><input type="checkbox" data-reset="${id}"> <span>${escapeText(p.label)}</span></label>`).join('');
  const btn = $('resetSelectedBtn');
  const sync = () => { btn.disabled = !box.querySelector('input:checked'); };
  box.querySelectorAll('input').forEach(i => { i.onchange = sync; });
  sync();
  renderReadAgain($('readAgainCard'));
}

function resetSelectedParts() {
  const parts = [...document.querySelectorAll('#resetOptions input:checked')].map(i => i.dataset.reset);
  if (!parts.length) return;
  const names = parts.map(p => RESET_PARTS[p].label.toLowerCase());
  const list = names.length > 1 ? names.slice(0, -1).join(', ') + ' and ' + names[names.length - 1] : names[0];
  if (!confirm(`Clear your ${list}? Everything else stays. This can\u2019t be undone.`)) return;
  Storage.resetParts(parts);
  toast(`Cleared: ${list}.`);
  renderResetSettings();
}

// Shown in Settings and at the top of the Bible tab once every chapter is ticked.
function renderReadAgain(el) {
  if (!el) return;
  const done = Object.values(Storage.state.progress || {}).filter(Boolean).length;
  const count = Habits.readThroughCount(Storage.state);
  const past = (Storage.state.readThroughs || []).length;
  if (done < TOTAL_CHAPTERS) {
    el.innerHTML = past ? `<p class="hint" style="margin-top:0;">Read-through ${past + 1}: ${done} of ${TOTAL_CHAPTERS} chapters. You\u2019ve read the whole Bible ${past === 1 ? 'once' : past + ' times'} before.</p>` : '';
    return;
  }
  const nth = ['', 'second', 'third', 'fourth', 'fifth'][count] || `${count + 1}th`;
  el.innerHTML = `<div class="read-again-card">
      <div class="read-again-icon">\u{1F4DC}</div>
      <div><strong>You\u2019ve read the whole Bible${count > 1 ? ` ${count} times` : ''}!</strong>
      <p>Start your ${nth} read-through: your chapter ticks clear so you can read it fresh, and the finished one is kept. Your rewards, notes, streak and Story stay, and there are new rewards for each time through.</p>
      <button class="primary-btn read-again-btn" type="button">Read it again</button></div></div>`;
  el.querySelector('.read-again-btn').onclick = () => {
    if (!confirm(`Start your ${nth} read-through? Your chapter ticks will clear; everything else stays.`)) return;
    if (Storage.readAgain()) {
      toast(`Read-through ${count + 1} has begun. Genesis 1 is waiting.`);
      renderResetSettings();
      if (nav.tab === 'bible') renderLibrary();
    }
  };
}

async function resetAllProgress() {
  const signedIn = typeof Cloud !== 'undefined' && Cloud && Cloud.isSignedIn();
  const where = signedIn ? 'on this device AND in your account' : 'on this device';
  if (!confirm(`Reset everything ${where}? This clears reading progress, notes, devotionals, high scores and friends, and can\u2019t be undone.`)) return;
  if (signedIn) {
    // Clear the cloud copy first, otherwise the next sync would just restore it.
    const cleared = await Cloud.clearCloudData();
    if (!cleared) {
      toast('Couldn\u2019t reach your account, so nothing was reset. Try again when you\u2019re online.');
      return;
    }
  }
  try { localStorage.removeItem(STORE_KEY); } catch (e) { /* ignore */ }
  if (typeof Cloud !== 'undefined' && Cloud) Cloud.forgetSyncState();
  location.reload();
}

// =====================================================================
// FRIENDS
// =====================================================================

function renderFriends() {
  Friends.renderTab($('linkedFriends'));
  if (typeof Shares !== 'undefined') Shares.renderInbox($('sharedInbox'));
  // Book picker for "Share a scripture"
  const bookSel = $('shareVerseBook');
  if (bookSel.options.length <= 1) {
    BOOKS.forEach(([name]) => {
      const o = document.createElement('option');
      o.value = name;
      o.textContent = name;
      bookSel.appendChild(o);
    });
  }
  renderFriendsList();
}

function renderFriendsList() {
  const list = $('friendsList');
  const friends = Storage.allFriends();
  list.innerHTML = friends.length ? '' : '<p class="hint">No friends added yet.</p>';
  friends.forEach(f => {
    const card = document.createElement('div');
    card.className = 'friend-card';
    card.innerHTML = `
      <div>
        <div class="fc-name">${escapeText(f.name)}</div>
        ${f.note ? `<div class="fc-note">${escapeText(f.note)}</div>` : ''}
      </div>
      <button class="note-card-del" type="button" title="Remove">&times;</button>`;
    card.querySelector('button').onclick = () => {
      if (!confirm(`Remove ${f.name}?`)) return;
      Storage.removeFriend(f.id);
      renderFriendsList();
    };
    list.appendChild(card);
  });
}

function onShareChapterChosen() {
  const book = $('shareVerseBook').value;
  const chapter = parseInt($('shareVerseChapter').value, 10);
  const list = $('shareVerseList');
  $('shareVerseBtn').disabled = true;
  $('shareVerseImageBtn').disabled = true;
  $('shareVerseFriendBtn').disabled = true;
  $('shareVerseStatus').textContent = '';
  if (!book || !chapter) { list.innerHTML = ''; return; }
  list.innerHTML = '<p class="hint">Loading&hellip;</p>';
  Bible.fetchChapter(book, chapter).then(data => {
    list.innerHTML = '';
    // "Select all" so the whole chapter (or most of it) doesn't take a tap per verse.
    const all = document.createElement('label');
    all.className = 'share-verse-item share-verse-all';
    all.innerHTML = `<input type="checkbox" id="shareVerseAll"><span class="sv-text"><strong>Select all</strong> (${data.verses.length} verses)</span>`;
    list.appendChild(all);
    const boxes = () => [...list.querySelectorAll('input[value]')];
    const sync = () => {
      const n = boxes().filter(b => b.checked).length;
      $('shareVerseBtn').disabled = !n;
      $('shareVerseImageBtn').disabled = !n;
      $('shareVerseFriendBtn').disabled = !n;
      $('shareVerseBtn').textContent = n ? `Share ${n} verse${n === 1 ? '' : 's'}` : 'Share selected verses';
      const allBox = $('shareVerseAll');
      allBox.checked = n === boxes().length;
      allBox.indeterminate = n > 0 && n < boxes().length;
    };
    all.querySelector('input').onchange = e => { boxes().forEach(b => { b.checked = e.target.checked; }); sync(); };
    data.verses.forEach(v => {
      const label = document.createElement('label');
      label.className = 'share-verse-item';
      label.innerHTML = `<input type="checkbox" value="${v.verse}"><span class="sv-num">${v.verse}</span><span class="sv-text">${escapeText(v.text.trim())}</span>`;
      label.querySelector('input').onchange = sync;
      list.appendChild(label);
    });
  }).catch(() => {
    list.innerHTML = `<p class="hint">Couldn\u2019t load ${escapeText(book)} ${chapter} in ${escapeText(Bible.activeVersion())}.</p>`;
  });
}

async function shareSelectedVerses(opts) {
  const book = $('shareVerseBook').value;
  const chapter = parseInt($('shareVerseChapter').value, 10);
  const checked = Array.from($('shareVerseList').querySelectorAll('input[value]:checked')).map(i => parseInt(i.value, 10));
  if (!book || !chapter || !checked.length) return;
  const data = await Bible.fetchChapter(book, chapter);
  const wanted = new Set(checked);
  const text = data.verses.filter(v => wanted.has(v.verse)).map(v => v.text.trim()).join(' ');
  const ref = `${book} ${chapter}:${formatVerseList(checked)} (${data.version})`;
  const item = { kind: 'scripture', book, chapter, verse: Math.min(...checked), ref: `${book} ${chapter}:${formatVerseList(checked)} ${data.version}`, passage: text };
  if (opts && opts.friend) { Shares.openComposer(item); return; }
  if (opts && opts.image) {
    ShareCard.open({ text, ref: item.ref, filename: `${book} ${chapter}`, friendItem: item });
    return;
  }
  const result = await shareOrCopy({ title: ref, text: `\u201C${text}\u201D \u2014 ${ref}` });
  $('shareVerseStatus').textContent =
    result === 'copied' ? 'Copied to your clipboard.' :
    result === 'shared' ? 'Shared.' : '';
}

// =====================================================================
// INIT
// =====================================================================

// ---------- daily check-in and reading time ----------

// Counts the day, and celebrates anything it unlocked.
function dailyCheckIn() {
  const r = Storage.checkIn();
  if (r.newUnlocks && r.newUnlocks.length) {
    const names = r.newUnlocks.map(u => (u.icon ? u.icon + ' ' : '') + u.name);
    setTimeout(() => toastWhenFree(`New reward${names.length > 1 ? 's' : ''} unlocked: ${names.join(', ')}. Choose it in Settings.`), 600);
  }
  if (r.restUsed && r.restUsed.length && r.streakInfo) {
    const n = r.restUsed.length;
    setTimeout(() => toastWhenFree(`${n === 1 ? 'A rest day' : n + ' rest days'} covered the time you were away, so your ${r.streakInfo.streak}-day streak is safe.`), 900);
  }
  return r;
}

// Time on reading and game screens counts toward a minutes goal, while the app is in front
// and the reader has touched, scrolled or typed in the last few minutes.
const ReadingTimer = {
  TICK: 15, IDLE_MS: 3 * 60 * 1000,
  pending: 0, lastInput: Date.now(), timer: null,
  tracked() {
    const v = document.querySelector('.view.active');
    return !!v && ['view-story-read', 'view-detail', 'view-arcade'].includes(v.id);
  },
  start() {
    const touch = () => { this.lastInput = Date.now(); };
    ['pointerdown', 'keydown', 'scroll', 'touchstart', 'wheel'].forEach(ev => window.addEventListener(ev, touch, { passive: true, capture: true }));
    this.timer = setInterval(() => {
      if (document.visibilityState !== 'visible' || !this.tracked() || Date.now() - this.lastInput > this.IDLE_MS) return;
      this.pending += this.TICK;
      if (this.pending >= 60) this.flush();
    }, this.TICK * 1000);
    document.addEventListener('visibilitychange', () => { if (document.visibilityState !== 'visible') this.flush(); });
    window.addEventListener('pagehide', () => this.flush());
  },
  flush() {
    if (this.pending > 0) { Storage.addReadingSeconds(this.pending); this.pending = 0; }
  }
};

function init() {
  Storage.load();
  Storage.onBookFinished = book => setTimeout(() => Celebrate.book(book), 350);
  const invited = typeof PlansUI !== 'undefined' && PlansUI.takeInviteFromUrl();
  dailyCheckIn();
  $('textSizeTabs').innerHTML = textSizeButtonsHtml();
  applyTheme(Storage.state.theme || 'light');
  applyTextSize(Storage.state.textSize || 'medium');
  applyFocusMode(!!Storage.state.focusMode);

  // Optional account + cloud backup (cloud.js). Everything keeps working
  // locally if this is unavailable or nobody signs in.
  if (typeof Cloud !== 'undefined' && Cloud) {
    Cloud.onStateChanged = refreshAfterSync;
    Cloud.onProfileLoaded = () => { if ($('hubPlans') && $('hubPlans').style.display !== 'none' && $('view-hub').classList.contains('active')) PlansUI.render(); };
    Cloud.init();
  }

  // bottom nav
  document.querySelectorAll('.bottom-nav .icon-btn[data-tab]').forEach(b => {
    b.onclick = () => showTab(b.dataset.tab);
  });

  // theme toggles
  $('themeToggle').onclick = toggleTheme;
  $('feedbackBtn').onclick = $('feedbackSettingsBtn').onclick = () => Feedback.open();
  $('bibleNoticesBtn').onclick = () => Bible.openNotices();
  setTimeout(() => Feedback.sendWaiting(), 4000);
  $('themeToggleSettings').onclick = toggleTheme;
  $('focusModeSetting').onclick = () => applyFocusMode(!Storage.state.focusMode);
  document.querySelectorAll('.reader-aa').forEach(b => { b.onclick = e => { e.stopPropagation(); toggleAaMenu(b); }; });

  if (typeof Offline !== 'undefined') Offline.init();
  ReadingTimer.start();
  // A new day while the app stayed open: count it when the reader comes back.
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState !== 'visible') return;
    if (dailyCheckIn().isNewDay && $('view-story').classList.contains('active')) renderStoryHome();
  });

  // Story
  $('backFromStoryBook').onclick = () => goBack(() => showTab('story'));
  $('backFromArc').onclick = () => goBack(() => { if (currentStoryBook) openStoryBook(currentStoryBook); else showTab('story'); });
  $('backFromStoryRead').onclick = () => goBack(() => goBackToStoryList(storyReadBeat));
  $('storyReadNextBtn').onclick = storyReadNext;
  $('storyReadCatchUpBtn').onclick = storyReadCatchUp;
  document.querySelectorAll('#storyReadTabs .seg-btn').forEach(b => {
    b.onclick = () => { storyReadTab = b.dataset.tab; renderStoryReadTab(); };
  });

  // Bible tab
  $('bookSearch').oninput = e => renderLibrary(e.target.value);
  document.querySelectorAll('#bibleModes .seg-btn').forEach(b => { b.onclick = () => { nav.bibleMode = b.dataset.mode; showTab('bible'); }; });
  $('backToLibrary').onclick = () => goBack(() => { nav.bibleMode = 'books'; showTab('bible'); });
  $('backToChapters').onclick = () => goBack(() => { if (nav.detailBack) nav.detailBack.go(); else openBook(nav.book); });
  $('backFromCompare').onclick = () => goBack(() => { if (Compare.back) Compare.back.go(); else { nav.bibleMode = 'compare'; showTab('bible'); } });
  $('prevChapterTop').onclick = () => turnChapter(-1);
  $('nextChapterTop').onclick = () => turnChapter(1);
  bindChapterSwipe();
  $('markBookUnreadBtn').onclick = () => {
    if (!confirm(`Mark every chapter of ${nav.book} as unread?`)) return;
    for (let c = 1; c <= chapterCount(nav.book); c++) delete Storage.state.progress[Storage.key(nav.book, c)];
    Storage.save();
    renderChapterList();
  };
  document.querySelectorAll('#detailTabs .seg-btn').forEach(b => {
    b.onclick = () => { nav.detailTab = b.dataset.tab; renderDetail(); };
  });

  StudyHelp.init();
  Friends.init();
  if (typeof Shares !== 'undefined') Shares.init();

  // Side by side
  $('splitSetting').onclick = () => {
    Storage.state.splitView = !Storage.state.splitView;
    Storage.save();
    updateSplitUi();
    renderSplitSetting();
  };
  $('splitToggleDetail').onclick = toggleSplit;
  $('splitToggleRead').onclick = toggleSplit;
  const onWideChange = () => { updateSplitUi(); rerenderReading(); if ($('view-settings').classList.contains('active')) renderSplitSetting(); };
  if (wideQuery.addEventListener) wideQuery.addEventListener('change', onWideChange);
  else if (wideQuery.addListener) wideQuery.addListener(onWideChange);
  updateSplitUi();

  // Library tab
  document.querySelectorAll('#hubTabs .seg-btn').forEach(b => {
    b.onclick = () => { nav.hubTab = b.dataset.hubtab; renderHub(); };
  });
  document.querySelectorAll('[data-goto-hubtab]').forEach(b => {
    b.onclick = () => { nav.hubTab = b.dataset.gotoHubtab; renderHub(); };
  });
  document.querySelectorAll('[data-hubsort]').forEach(b => {
    b.onclick = () => { hubSort = b.dataset.hubsort; renderHubNotes(); };
  });
  Notebook.init();
  $('closeDevotionalModal').onclick = closeDevotionalModal;
  $('devotionalModal').onclick = e => { if (e.target === $('devotionalModal')) closeDevotionalModal(); };
  $('backFromArcade').onclick = () => goBack(leaveArcade);
  $('backFromJourney').onclick = () => goBack(() => { nav.hubTab = 'games'; showTab('hub'); });

  // Settings
  $('backFromSettings').onclick = () => showTab(nav.prevTab || 'story');
  document.querySelectorAll('#textSizeTabs .seg-btn').forEach(b => {
    b.onclick = () => applyTextSize(b.dataset.size);
  });
  $('exportDataBtn').onclick = exportData;
  $('importDataBtn').onclick = () => $('importDataFile').click();
  $('importDataFile').onchange = e => {
    if (e.target.files && e.target.files[0]) importDataFromFile(e.target.files[0]);
    e.target.value = '';
  };
  $('resetProgressBtn').onclick = resetAllProgress;
  $('replayTutorialBtn').onclick = () => Tutorial.start();
  $('resetSelectedBtn').onclick = resetSelectedParts;

  // Friends
  $('inviteFriendBtn').onclick = async () => {
    const result = await shareOrCopy({
      title: 'Code Bible',
      text: 'Read the Bible along with me in Code Bible.',
      url: location.href
    });
    if (result === 'copied') toast('Invite link copied.');
  };
  $('addFriendBtn').onclick = () => {
    const entry = Storage.addFriend($('newFriendName').value, $('newFriendNote').value);
    if (!entry) { toast('Enter a name first.'); return; }
    $('newFriendName').value = '';
    $('newFriendNote').value = '';
    renderFriendsList();
  };
  $('shareVerseBook').onchange = () => {
    const book = $('shareVerseBook').value;
    const chSel = $('shareVerseChapter');
    chSel.innerHTML = '<option value="">Chapter&hellip;</option>';
    chSel.disabled = !book;
    if (book) {
      for (let c = 1; c <= chapterCount(book); c++) {
        const o = document.createElement('option');
        o.value = c;
        o.textContent = c;
        chSel.appendChild(o);
      }
    }
    onShareChapterChosen();
  };
  $('shareVerseChapter').onchange = onShareChapterChosen;
  $('shareVerseBtn').onclick = shareSelectedVerses;
  $('shareVerseImageBtn').onclick = () => shareSelectedVerses({ image: true });
  $('shareVerseFriendBtn').onclick = () => shareSelectedVerses({ friend: true });

  // Learn which Bible versions this site ships before the first screen draws
  // (capped so a slow network can never block the app from starting).
  Promise.race([Promise.all([Bible.loadAvailableVersions(), Bible.loadOnlineVersions()]), new Promise(r => setTimeout(r, 1500))])
    .then(() => {
      // Opened from a plan invite link: go straight to Library > Plans, where the invite waits.
      if (invited) { nav.hubTab = 'plans'; showTab('hub'); } else showTab('story');
      document.body.dataset.ready = '1';      // the first screen is drawn (the browser tests wait for this)
    });
}

document.addEventListener('DOMContentLoaded', init);
