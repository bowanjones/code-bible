// search.js
// Search every verse of the Bible, from the search box on the Bible tab.
//
// The first search reads every chapter of the current version (they're usually already saved
// on the device, see offline.js, so it takes a second or two), then keeps the text in memory
// so later searches are instant.
//
// How a search matches:
//   love one another      every word must be in the verse (any order); "love" also finds "loved"
//   "love one another"    in quotes: those words together, in that order
// Capitals and punctuation don't matter. Results are in Bible order.
//
// matchVerses() is pure, so it's unit-tested in Node (tests/unit/search.test.js).

const SEARCH_MAX_RESULTS = 300;

// "Love one another!" -> "love one another"
function searchNormalize(s) {
  return String(s || '').toLowerCase().replace(/[‘’']/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
}

// The parts of a query: { phrases: ['love one another'], words: ['faith'] }
function searchTerms(query) {
  const phrases = [], words = [];
  String(query || '').replace(/"([^"]+)"|(\S+)/g, (_, quoted, word) => {
    const n = searchNormalize(quoted || word);
    if (!n) return '';
    if (quoted) phrases.push(n); else n.split(' ').forEach(w => words.push(w));
    return '';
  });
  return { phrases, words };
}

// verses: [{ book, chapter, verse, norm }] (norm = searchNormalize(text)).
// Returns { total, results: [...first `limit` matching verses] }.
function matchVerses(verses, query, limit) {
  const { phrases, words } = searchTerms(query);
  if (!phrases.length && !words.length) return { total: 0, results: [] };
  const tests = phrases.map(p => new RegExp('(^| )' + p.replace(/ /g, ' ') + '($| )'))
    .concat(words.map(w => new RegExp('(^| )' + w)));
  const results = [];
  let total = 0;
  for (const v of verses) {
    if (tests.every(t => t.test(v.norm))) {
      total++;
      if (results.length < (limit || SEARCH_MAX_RESULTS)) results.push(v);
    }
  }
  return { total, results };
}

// Wraps the matched words in <mark>, on text that is already HTML-escaped.
function searchHighlight(safeText, query) {
  const { phrases, words } = searchTerms(query);
  const parts = phrases.map(p => p.split(' ').join('\\W+')).concat(words.map(w => w));
  if (!parts.length) return safeText;
  const re = new RegExp('\\b(' + parts.sort((a, b) => b.length - a.length).join('|') + ')', 'gi');
  return safeText.replace(re, '<mark>$1</mark>');
}

const BibleSearch = {
  verses: null,
  version: null,
  _loading: null,

  ready() { return !!this.verses && this.version === Bible.offlineVersion(); },

  // Reads every chapter once. onProgress(done, total).
  load(onProgress) {
    if (this.ready()) return Promise.resolve(this.verses);
    if (this._loading) return this._loading;
    const version = Bible.offlineVersion();
    const jobs = [];
    BOOKS.forEach(([book, n]) => { for (let c = 1; c <= n; c++) jobs.push([book, c]); });
    const out = new Array(jobs.length);
    let next = 0, done = 0;
    const worker = async () => {
      while (next < jobs.length) {
        const i = next++;
        const [book, chapter] = jobs[i];
        const key = `${book}-${chapter}-${version}`;
        const had = !!Bible.cache[key];
        try {
          const data = await Bible.fetchChapter(book, chapter, { offline: true });
          out[i] = data.verses.map(v => ({ book, chapter, verse: v.verse, text: v.text.trim(), norm: searchNormalize(v.text) }));
        } catch (e) { out[i] = []; }
        if (!had) delete Bible.cache[key];          // don't keep 1,189 chapters of page markup around
        done++;
        if (onProgress && done % 40 === 0) onProgress(done, jobs.length);
      }
    };
    this._loading = Promise.all(Array.from({ length: 12 }, worker)).then(() => {
      this.verses = out.flat();
      this.version = version;
      this._loading = null;
      return this.verses;
    }, e => { this._loading = null; throw e; });
    return this._loading;
  },

  async find(query, onProgress) {
    await this.load(onProgress);
    return matchVerses(this.verses, query);
  },

  // Draws the results under the Bible tab's book list.
  async render(container, query) {
    const q = String(query || '').trim();
    container.innerHTML = '';
    if (searchNormalize(q).length < 2) return;
    const head = document.createElement('p');
    head.className = 'search-head';
    container.appendChild(head);
    head.textContent = this.ready() ? 'Searching…' : 'Searching every verse…';
    let found;
    try {
      found = await this.find(q, (d, t) => { head.textContent = `Searching every verse… ${Math.round(d / t * 100)}%`; });
    } catch (e) {
      head.textContent = 'Couldn’t search right now. Try again when you’re online.';
      return;
    }
    if ($('bookSearch') && $('bookSearch').value.trim() !== q) return;      // a newer search took over
    const { total, results } = found;
    head.innerHTML = total
      ? `<strong>${total.toLocaleString()}</strong> verse${total === 1 ? '' : 's'} with “${escapeText(q)}”${Bible.isOnline(Bible.activeVersion()) ? ` in the ${this.version}` : ''}${total > results.length ? ` (showing the first ${results.length})` : ''}`
      : `No verses with “${escapeText(q)}”. Try fewer words, or check the spelling${Bible.offlineVersion() === 'KJV' ? ' (the KJV says “thee” and “thou”)' : ''}.`;
    const list = document.createElement('div');
    list.className = 'search-results';
    list.innerHTML = results.map((v, i) => `<button type="button" class="search-hit" data-i="${i}">
        <span class="search-ref">${escapeText(v.book)} ${v.chapter}:${v.verse}</span>
        <span class="search-text">${searchHighlight(Bible.escapeHtml(v.text), q)}</span></button>`).join('');
    list.querySelectorAll('.search-hit').forEach(b => {
      const v = results[Number(b.dataset.i)];
      b.onclick = () => openVerse(v.book, v.chapter, v.verse);
    });
    container.appendChild(list);
  }
};

if (typeof module !== 'undefined' && module.exports) module.exports = { matchVerses, searchNormalize, searchTerms, searchHighlight };
