// audio.js
// Listening instead of reading, two free ways:
//
//   1. Read aloud: the voice built into the phone or computer (the Web Speech API) reads the
//      passage on screen, verse by verse, highlighting each verse as it goes. Free, works
//      offline, no account. Pause, skip back or forward a verse, change the speed, and pick a
//      voice. It starts from a selected verse if there is one. Stops when you leave the page.
//   2. Real voices: a link to the free, public-domain LibriVox recording of the book (human
//      volunteers reading the King James Version). Some books share one recording.
//
// The player bar sits above the reading, drawn by notes.js (VerseNotes.renderScripture).
// Choices (speed, voice) are kept in Storage.state.audio.

// LibriVox's KJV recordings, from their catalog (librivox.org/api/feed/audiobooks). Each book
// links to its own project, or to the project that contains it.
const LIBRIVOX_KJV = (() => {
  const L = 'https://librivox.org/';
  const minor = L + 'the-minor-prophets-king-james-version/';
  return {
    'Genesis': L + 'bible-kjv-01-03-genesis-exodus-and-leviticus/',
    'Exodus': L + 'bible-kjv-01-03-genesis-exodus-and-leviticus/',
    'Leviticus': L + 'bible-kjv-01-03-genesis-exodus-and-leviticus/',
    'Numbers': L + 'numbers-king-james-version/',
    'Deuteronomy': L + 'deuteronomy-king-james-version/',
    'Joshua': L + 'joshua-king-james-version/',
    'Judges': L + 'book-of-judges-kjv/',
    'Ruth': L + 'ruth-kjv-by-king-james-version/',
    '1 Samuel': L + 'book-of-1-samuel-from-king-james-version/',
    '2 Samuel': L + 'book-of-2-samuel-kjv/',
    '1 Kings': L + '1-kings-by-king-james-version/',
    '2 Kings': L + '2-kings-from-the-king-james-version/',
    '1 Chronicles': L + '1-chronicles-by-king-james-version/',
    '2 Chronicles': L + '2-chronicles-by-king-james-version/',
    'Ezra': L + 'ezra-king-james-version/',
    'Nehemiah': L + 'nehemiah-king-james-version-2/',
    'Esther': L + 'book-of-esther-kjv/',
    'Job': L + 'job-king-james-version/',
    'Psalms': L + 'the-book-of-psalms-king-james-version/',
    'Proverbs': L + 'proverbs-king-james-version/',
    'Ecclesiastes': L + 'ecclesiastes-by-king-james-version/',
    'Song of Solomon': L + 'song-of-solomon-king-james-version/',
    'Isaiah': L + 'isaiah-king-james-version/',
    'Jeremiah': L + 'jeremiah-king-james-version/',
    'Lamentations': L + 'bible-kjv-25-lamentations-0909-mp/',
    'Ezekiel': L + 'ezekiel-king-james-version/',
    'Daniel': L + 'daniel-king-james-version/',
    'Hosea': minor, 'Joel': L + 'book-of-joel-kjv/', 'Amos': minor, 'Obadiah': minor, 'Jonah': minor,
    'Micah': minor, 'Nahum': minor, 'Habakkuk': minor, 'Zephaniah': minor, 'Haggai': minor,
    'Zechariah': minor, 'Malachi': minor,
    'Matthew': L + 'matthew-king-james-version/',
    'Mark': L + 'gospel-of-mark-king-james-version/',
    'Luke': L + 'bible-kjv-nt-03-luke/',
    'John': L + 'john-by-king-james-version/',
    'Acts': L + 'acts-king-james-version/',
    'Romans': L + 'romans-king-james-version/',
    '1 Corinthians': L + '1-corinthians-king-james-version/',
    '2 Corinthians': L + '2-corinthians-king-james-version/',
    'Galatians': L + 'bible-nt-09-galatians-by-king-james-version/',
    'Ephesians': L + 'ephesians-kjv-by-king-james-version/',
    'Philippians': L + 'philippians-king-james-version/',
    'Colossians': L + '4-epistles-king-james-version/',
    '1 Thessalonians': L + '1-thessalonian-by-king-james-version/',
    '2 Thessalonians': L + '2-thessalonians-kjv-by-king-james-version/',
    '1 Timothy': L + '1-timothy-by-king-james-version/',
    '2 Timothy': L + '2-timothy-by-king-james-version/',
    'Titus': L + 'bible-kjv-nt-17-titus/',
    'Philemon': L + 'philemon-kjv-by-king-james-version/',
    'Hebrews': L + 'hebrews-king-james-version/',
    'James': L + 'book-of-james-kjv/',
    '1 Peter': L + 'the-epistles-of-peter-by-king-james-version/',
    '2 Peter': L + 'the-epistles-of-peter-by-king-james-version/',
    '1 John': L + 'bible-kjv-nt-23-john1-by-king-james-version/',
    '2 John': L + 'epistles-of-john-king-james-version/',
    '3 John': L + 'epistles-of-john-king-james-version/',
    'Jude': L + 'book-of-jude-kjv-2/',
    'Revelation': L + 'revelation-king-james-version/'
  };
})();

const READ_SPEEDS = [0.8, 1, 1.25, 1.5];

// The "Real voice" link sends readers out to LibriVox's site, where recordings differ a lot from book
// to book. It's off until there's something better to offer inside the app; set this to true to show it.
const REAL_VOICE_ENABLED = false;

const ReadAloud = {
  // ---------- pure helpers (unit-tested) ----------
  librivoxUrl(book) { return LIBRIVOX_KJV[book] || 'https://librivox.org/bible-complete-king-james-version/'; },

  // Words to say for a verse: KJV text as written, with italic-style brackets and pilcrows removed.
  speakable(text) { return String(text || '').replace(/[\[\]¶]/g, '').replace(/\s+/g, ' ').trim(); },

  nextSpeed(current) {
    const i = READ_SPEEDS.indexOf(current);
    return READ_SPEEDS[(i + 1) % READ_SPEEDS.length] || 1;
  },

  // English voices first (a local one before a network one), so "Default" sounds natural.
  sortVoices(voices) {
    return (voices || []).filter(v => /^en(-|_|$)/i.test(v.lang))
      .sort((a, b) => (b.localService - a.localService) || (b.default - a.default) || a.name.localeCompare(b.name));
  },

  // ---------- state ----------
  queue: [], index: 0, playing: false, paused: false, bar: null, container: null, _token: 0,

  supported() { return typeof window !== 'undefined' && 'speechSynthesis' in window && typeof SpeechSynthesisUtterance !== 'undefined'; },
  prefs() { const a = (Storage.state && Storage.state.audio) || {}; return { rate: READ_SPEEDS.includes(a.rate) ? a.rate : 1, voice: a.voice || '' }; },
  savePrefs(changes) { Storage.state.audio = Object.assign(this.prefs(), changes); Storage.save(); },

  voices() { return this.supported() ? this.sortVoices(window.speechSynthesis.getVoices()) : []; },

  // ---------- the player bar above the reading ----------
  // container: the scripture panel (it holds .verse elements); book: for the LibriVox link.
  mount(container, book, version) {
    this.stop();
    const host = container.querySelector('.listen-bar');
    if (!host) return;
    if (version && Bible.isOnline(version) && !Bible.ONLINE[version].aloud) {        // not allowed by the publisher
      this.container = this.bar = null;
      host.innerHTML = `<span class="hint" style="margin:0;">Listening isn’t available for the ${version}. It works with KJV, BSB and WEB.</span>`;
      return;
    }
    this.container = container;
    this.bar = host;
    const tts = this.supported();
    host.innerHTML = `
      ${tts ? `<button type="button" class="listen-btn" data-la="play" aria-label="Listen to this passage"><span class="la-icon" aria-hidden="true">&#9654;</span><span class="la-text">Listen</span></button>
      <span class="la-controls" hidden>
        <button type="button" class="la-small" data-la="prev" aria-label="Previous verse" title="Previous verse">&#9198;</button>
        <button type="button" class="la-small" data-la="next" aria-label="Next verse" title="Next verse">&#9197;</button>
        <button type="button" class="la-small la-speed" data-la="speed" aria-label="Reading speed" title="Speed">${this.prefs().rate}&times;</button>
        <button type="button" class="la-small" data-la="stop" aria-label="Stop" title="Stop">&#9632;</button>
      </span>` : '<span class="hint" style="margin:0;">Read-aloud isn’t available in this browser.</span>'}
      ${REAL_VOICE_ENABLED ? `<a class="la-human" href="${this.librivoxUrl(book)}" target="_blank" rel="noopener noreferrer" title="Free recordings of the King James Version read by volunteers (LibriVox)">&#127911; Real voice</a>` : ''}
      ${tts ? '<button type="button" class="la-small la-voice-btn" data-la="voices" aria-label="Choose a voice" title="Choose a voice">Voice</button>' : ''}
      <div class="la-voices" hidden></div>`;
    host.querySelectorAll('[data-la]').forEach(b => { b.onclick = () => this.act(b.dataset.la); });
  },

  act(what) {
    if (what === 'play') { if (this.playing && !this.paused) this.pause(); else if (this.paused) this.resume(); else this.start(); }
    else if (what === 'stop') this.stop();
    else if (what === 'prev') this.jump(-1);
    else if (what === 'next') this.jump(1);
    else if (what === 'speed') {
      this.savePrefs({ rate: this.nextSpeed(this.prefs().rate) });
      this.draw();
      if (this.playing && !this.paused) this.speakCurrent();       // restart this verse at the new speed
    } else if (what === 'voices') this.toggleVoices();
  },

  toggleVoices() {
    const box = this.bar && this.bar.querySelector('.la-voices');
    if (!box) return;
    if (!box.hidden) { box.hidden = true; return; }
    const list = this.voices();
    const cur = this.prefs().voice;
    box.innerHTML = list.length
      ? `<label class="field-label" style="margin:0 0 6px;">Voice</label><select class="la-voice-select">
          <option value="">Device default</option>
          ${list.map(v => `<option value="${Bible.escapeHtml(v.name)}"${v.name === cur ? ' selected' : ''}>${Bible.escapeHtml(v.name)}${v.localService ? '' : ' (online)'}</option>`).join('')}
        </select><p class="hint" style="margin:6px 0 0;">Voices come from your device. On iPhone, more can be added in Settings › Accessibility › Spoken Content › Voices.</p>`
      : '<p class="hint" style="margin:0;">No English voices found on this device.</p>';
    box.hidden = false;
    const sel = box.querySelector('select');
    if (sel) sel.onchange = () => { this.savePrefs({ voice: sel.value }); if (this.playing && !this.paused) this.speakCurrent(); };
  },

  // The verses on screen, in order. Starts at the first selected verse, if any.
  buildQueue() {
    const els = Array.from(this.container.querySelectorAll('.verse[data-verse]'));
    const texts = (typeof VerseNotes !== 'undefined' && VerseNotes.currentTexts) || {};
    this.queue = els.map(el => ({ el, verse: Number(el.dataset.verse), text: this.speakable(texts[el.dataset.verse] || el.textContent.replace(/^\s*\d+/, '')) }))
      .filter(q => q.text);
    const sel = els.findIndex(el => el.classList.contains('selected'));
    this.index = sel > 0 ? sel : 0;
  },

  start() {
    if (!this.supported() || !this.container) return;
    this.buildQueue();
    if (!this.queue.length) return;
    this.playing = true; this.paused = false;
    this.speakCurrent();
    this.draw();
  },

  speakCurrent() {
    const synth = window.speechSynthesis;
    const token = ++this._token;
    synth.cancel();
    const item = this.queue[this.index];
    if (!item) { this.finish(); return; }
    this.highlight(item.el);
    const u = new SpeechSynthesisUtterance(item.text);
    const p = this.prefs();
    u.rate = p.rate;
    u.lang = 'en-US';
    const voice = p.voice && this.voices().find(v => v.name === p.voice);
    if (voice) { u.voice = voice; u.lang = voice.lang; }
    u.onend = () => {
      if (token !== this._token || !this.playing || this.paused) return;
      this.index++;
      if (this.index >= this.queue.length) this.finish(); else this.speakCurrent();
    };
    u.onerror = e => { if (token === this._token && e.error !== 'interrupted' && e.error !== 'canceled') this.stop(); };
    synth.speak(u);
  },

  pause() {
    if (!this.playing) return;
    this.paused = true;
    // Cancel (not pause): pause/resume is unreliable on some phones. Resuming restarts the verse.
    this._token++;
    window.speechSynthesis.cancel();
    this.draw();
  },

  resume() { if (!this.playing) return; this.paused = false; this.speakCurrent(); this.draw(); },

  jump(dir) {
    if (!this.playing) return;
    this.index = Math.max(0, Math.min(this.queue.length - 1, this.index + dir));
    if (this.paused) { this.highlight(this.queue[this.index].el); } else this.speakCurrent();
  },

  finish() { this.stop(); if (typeof toast === 'function') toast('Finished reading the passage.'); },

  stop() {
    this._token++;
    if (this.supported()) window.speechSynthesis.cancel();
    this.playing = false; this.paused = false;
    this.highlight(null);
    this.draw();
  },

  highlight(el) {
    document.querySelectorAll('.verse.speaking').forEach(v => v.classList.remove('speaking'));
    if (!el) return;
    el.classList.add('speaking');
    const r = el.getBoundingClientRect();
    // Keep the verse being read on screen, clear of the header and the bars at the bottom.
    if (r.top < 80 || r.bottom > window.innerHeight - 200) el.scrollIntoView({ block: 'center', behavior: 'smooth' });
  },

  draw() {
    if (!this.bar || !this.bar.isConnected) return;
    const btn = this.bar.querySelector('[data-la="play"]');
    const controls = this.bar.querySelector('.la-controls');
    const speed = this.bar.querySelector('.la-speed');
    if (speed) speed.innerHTML = `${this.prefs().rate}&times;`;
    if (!btn) return;
    const state = !this.playing ? 'idle' : this.paused ? 'paused' : 'playing';
    btn.querySelector('.la-icon').innerHTML = state === 'playing' ? '&#10074;&#10074;' : '&#9654;';
    btn.querySelector('.la-text').textContent = state === 'playing' ? 'Pause' : state === 'paused' ? 'Resume' : 'Listen';
    btn.setAttribute('aria-label', state === 'playing' ? 'Pause reading' : 'Listen to this passage');
    btn.classList.toggle('on', state !== 'idle');
    if (controls) controls.hidden = state === 'idle';
  }
};

if (typeof module !== 'undefined' && module.exports) module.exports = { ReadAloud, LIBRIVOX_KJV, READ_SPEEDS };
