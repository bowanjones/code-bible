const Bible = {
  cache: {},

  // Which Bible versions this copy of the site actually ships. null means
  // "assume all of them" (local development). The deployed site lists what it
  // contains in versions/available.json, because only public-domain text
  // (KJV, BSB and WEB) is published; copyrighted translations stay on your own machine.
  availableVersions: null,

  // Translations that are finished and ready to read. Everything else is listed as
  // "Coming soon" (greyed out) in the version pickers until its text is added here.
  readyVersions: ['KJV', 'BSB', 'WEB'],
  NAMES: {
    KJV: 'King James Version', BSB: 'Berean Standard Bible', WEB: 'World English Bible',
    ESV: 'English Standard Version', NLT: 'New Living Translation', NIV: 'New International Version', NASB: 'New American Standard', AMP: 'Amplified Bible'
  },

  // ---------- online versions ----------
  // Copyrighted translations, free to show but not to keep: each chapter is fetched when it's opened,
  // through the "bible" server function (supabase/functions/bible, docs/ONLINE_BIBLES.md). With no
  // connection, the reader's offline version is shown instead, and says so. `aloud`: whether the
  // publisher allows read-aloud voices.
  ONLINE: {
    ESV: { site: 'https://www.esv.org', label: 'www.esv.org', notice: 'Scripture quotations marked “ESV” are from the ESV® Bible (The Holy Bible, English Standard Version®), © 2001 by Crossway, a publishing ministry of Good News Publishers. Used by permission. All rights reserved. The ESV text may not be quoted in any publication made available to the public by a Creative Commons license. The ESV may not be translated into any other language. Users may not copy or download more than 500 verses of the ESV Bible or more than one half of any book of the ESV Bible.' },
    NLT: { site: 'https://api.bible', label: 'Provided by API.Bible', aloud: true, notice: 'Scripture quotations marked NLT are taken from the Holy Bible, New Living Translation, Copyright © 1996, 2004, 2015 Tyndale House Foundation. Used by permission. All rights reserved. The NLT text may not be quoted in any publication made available to the public by a Creative Commons license. The NLT may not be translated into any other language. Website: https://www.tyndale.com' },
    NIV: { site: 'https://www.biblica.com', label: 'biblica.com', notice: 'Scripture quotations marked NIV are taken from the Holy Bible, New International Version®, NIV®. Copyright © 1973, 1978, 1984, 2011 by Biblica, Inc.® Used by permission. All rights reserved worldwide.' },
    NASB: { site: 'https://www.lockman.org', label: 'lockman.org', notice: 'Scripture quotations marked NASB are taken from the New American Standard Bible®, Copyright © 1960, 1971, 1977, 1995, 2020 by The Lockman Foundation. Used by permission. All rights reserved.' },
    AMP: { site: 'https://www.lockman.org', label: 'lockman.org', notice: 'Scripture quotations marked AMP are taken from the Amplified® Bible, Copyright © 2015 by The Lockman Foundation. Used by permission. All rights reserved.' }
  },
  onlineList: (() => { try { return JSON.parse(localStorage.getItem('code-bible-online-versions')) || []; } catch (e) { return []; } })(),

  onlineOn() { return (typeof window !== 'undefined' && !!window.CODE_BIBLE_ONLINE) || (typeof CLOUD_BIBLES_ENABLED !== 'undefined' && CLOUD_BIBLES_ENABLED); },
  isOnline(version) { return !!this.ONLINE[version]; },

  // Which ones the server has keys for. Remembered, so the choice survives opening the app offline.
  async loadOnlineVersions() {
    if (!this.onlineOn()) return;
    try {
      const r = await fetch(`${CLOUD_URL}/functions/v1/bible?list=1`);
      if (!r.ok) return;
      this.onlineList = (await r.json()).versions.filter(v => this.ONLINE[v]);
      localStorage.setItem('code-bible-online-versions', JSON.stringify(this.onlineList));
    } catch (e) { /* keep the remembered list */ }
  },

  // The version that works with no connection: the active one, or the last one chosen on this device.
  // Also used where many chapters are read at once (search, previews, quizzes).
  offlineVersion() {
    const v = this.activeVersion();
    if (!this.isOnline(v)) return v;
    let last = null;
    try { last = localStorage.getItem('code-bible-offline-version'); } catch (e) { /* private mode */ }
    return this.isReady(last) && !this.isOnline(last) ? last : this.readyVersions.find(x => this.isReady(x)) || 'KJV';
  },

  // The publishers allow no more than 500 verses, or half of a book, to be kept; so the oldest go first.
  _recent: [],
  _keepOnline(key, book, result) {
    this.cache[key] = result;
    this._recent = this._recent.filter(r => r.key !== key && this.cache[r.key]).concat({ key, book, n: result.verses.length });
    const half = Math.max(1, Math.floor((BOOKS.find(b => b[0] === book) || [0, 2])[1] / 2));
    const over = () => this._recent.reduce((a, r) => a + r.n, 0) > 500 || this._recent.filter(r => r.book === book).length > half;
    while (this._recent.length > 1 && over()) delete this.cache[this._recent.shift().key];
  },

  _loading: {},
  fetchOnline(version, book, chapter) {
    const key = `${book}-${chapter}-${version}`;
    if (this.cache[key]) return Promise.resolve(this.cache[key]);
    if (this._loading[key]) return this._loading[key];
    const job = (async () => {
      const r = await fetch(`${CLOUD_URL}/functions/v1/bible?v=${version}&b=${BOOKS.findIndex(b => b[0] === book) + 1}&c=${chapter}`);
      if (!r.ok) throw new Error(r.status === 429 ? 'busy' : 'unavailable');
      const d = await r.json();
      if (d.fums) this.reportUse(d.fums);
      const have = d.verses.map(v => v.verse), gaps = [];
      for (let v = 1; v < have[have.length - 1]; v++) if (!have.includes(v)) gaps.push(v);
      const result = {
        version, reference: d.reference, verses: d.verses, copyright: d.copyright, text: this.versesHtml(d.verses),
        note: gaps.length ? `Verse${gaps.length > 1 ? 's' : ''} ${gaps.join(', ')} ${gaps.length > 1 ? 'aren’t' : 'isn’t'} numbered here: this version leaves ${gaps.length > 1 ? 'them' : 'it'} out of the main text or joins ${gaps.length > 1 ? 'them' : 'it'} to the verse before.` : ''
      };
      this._keepOnline(key, book, result);
      return result;
    })().finally(() => { delete this._loading[key]; });
    return (this._loading[key] = job);
  },

  // API.Bible (NLT) requires web apps to report each chapter shown: a random device and visit number, nothing personal.
  reportUse(token) {
    try {
      const id = (store, k) => { let v = store.getItem(k); if (!v) { v = crypto.randomUUID(); store.setItem(k, v); } return v; };
      fetch(`https://fums.api.bible/f3?t=${encodeURIComponent(token)}&dId=${id(localStorage, 'code-bible-fums-device')}&sId=${id(sessionStorage, 'code-bible-fums-session')}`, { mode: 'no-cors', keepalive: true }).catch(() => {});
    } catch (e) { /* never gets in the way of reading */ }
  },

  openNotices() {
    const list = this.onlineList.filter(v => this.isReady(v));
    openSheet('bibleNotices', 'Copyright notices', `<h2 class="serif nb-title">Copyright notices</h2>
      ${list.map(v => `<p><strong>${v}</strong><br><span class="hint">${this.escapeHtml(this.ONLINE[v].notice)} <a href="${this.ONLINE[v].site}" target="_blank" rel="noopener noreferrer">${this.ONLINE[v].label}</a></span></p>`).join('')}
      ${list.includes('NLT') ? '<p class="hint">When you read the NLT, API.Bible is told which chapter was opened and a random number for this device, never who you are.</p>' : ''}
      <p class="hint">The King James Version, Berean Standard Bible and World English Bible are public domain.</p>`);
  },

  isReady(version) {
    if (this.isOnline(version)) return this.onlineOn() && this.onlineList.includes(version);
    return this.readyVersions.includes(version) && (!this.availableVersions || this.availableVersions.includes(version));
  },

  loadAvailableVersions() {
    return fetch('versions/available.json')
      .then(r => (r.ok ? r.json() : null))
      .then(list => {
        if (Array.isArray(list) && list.length) { this.availableVersions = list; this.cache = {}; }
      })
      .catch(() => { /* no list present: keep assuming everything is available */ });
  },

  // The version whose text will really load. If the saved choice isn't shipped
  // here (e.g. synced from a dev machine that has ESV), fall back gracefully.
  activeVersion() {
    const saved = (Storage.state && Storage.state.bibleVersion) || 'KJV';
    if (!this.isReady(saved)) return this.readyVersions.find(v => this.isReady(v)) || 'KJV';
    return saved;
  },

  versionChoices(all) {
    return this.availableVersions ? all.filter(v => this.availableVersions.includes(v)) : all.slice();
  },

  versesHtml(verses) {
    return verses.map(v => `<p><span class="verse-number">${v.verse}</span>${this.escapeHtml(v.text.trim())}</p>`).join('');
  },

  // opts.offline: use the version that's saved on the device (for jobs that read many chapters).
  // The result says which `version` it is; `fallback` is set when it isn't the one that was asked for.
  async fetchChapter(book, chapter, opts) {
    const wanted = this.activeVersion();
    const version = this.offlineVersion();
    if (wanted !== version && !(opts && opts.offline)) {
      try { return await this.fetchOnline(wanted, book, chapter); }
      catch (e) {
        const local = await this.fetchChapter(book, chapter, { offline: true });
        return Object.assign({}, local, { fallback: typeof navigator !== 'undefined' && navigator.onLine === false ? `You’re offline, so this is the ${version}.`
          : e.message === 'busy' ? `The ${wanted} has reached its limit for now, so this is the ${version}.` : `The ${wanted} couldn’t load, so this is the ${version}.` });
      }
    }
    const key = `${book}-${chapter}-${version}`;
    if (this.cache[key]) return this.cache[key];

    const filename = `${book}-${chapter}.json`;
    // Chapters live at versions/{VERSION}/{Book}/Chapters/{Book}-{Chapter}.json
    // (one subfolder per book, chapters nested underneath). Some versions
    // (e.g. KJV) instead number their book folders, e.g. "01-Genesis",
    // "06-Joshua", using the book's 1-based position in the 66-book canon.
    // Older layouts are still checked as a fallback so nothing breaks.
    const bookIndex = BOOKS.findIndex(b => b[0] === book);
    const numberedBook = bookIndex >= 0
      ? `${String(bookIndex + 1).padStart(2, '0')}-${book}`
      : null;

    const chaptersUrl = `versions/${version}/${book}/Chapters/${filename}`;
    const numberedChaptersUrl = numberedBook
      ? `versions/${version}/${numberedBook}/Chapters/${filename}`
      : null;
    const subfolderUrl = `versions/${version}/${book}/${filename}`;
    const numberedSubfolderUrl = numberedBook
      ? `versions/${version}/${numberedBook}/${filename}`
      : null;
    const flatUrl = `versions/${version}/${filename}`;

    // The numbered layout (versions/KJV/01-Genesis/Chapters/...) is what ships, so it's tried first;
    // it's also the address Settings > Offline saves.
    const candidates = [numberedChaptersUrl, chaptersUrl, numberedSubfolderUrl, subfolderUrl, flatUrl]
      .filter(Boolean);

    let data = null;
    for (const url of candidates) {
      try {
        const response = await fetch(url);
        if (response.ok) { data = await response.json(); break; }
      } catch (e) { /* try next path */ }
    }
    if (!data) throw new Error(`Unable to load ${book} ${chapter} in ${version}`);

    const text = this.versesHtml(data.verses);

    const result = {
      version,
      reference: data.reference,
      verses: data.verses,
      text,
      copyright: data.copyright || 'Public domain',
      note: data.note || ''          // e.g. which verses this version leaves out
    };
    this.cache[key] = result;
    return result;
  },

  escapeHtml(str) {
    return str.replace(/[&<>"']/g, tag => ({
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;'
    }[tag]));
  }
};
