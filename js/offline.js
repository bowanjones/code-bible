// offline.js
// Everything about working without a connection.
//
//   - Registers the service worker (sw.js), and shows a small "new version" bar when an
//     update has been installed, so the reader can refresh when it suits them instead of
//     the page reloading under them. It looks for a new version each time the app comes
//     back into view, so a home-screen app that only resumes still gets updates.
//   - Shows an "Offline" pill while there is no connection. Nothing else changes: all
//     progress, notes and goals are saved on this device first, and cloud.js syncs them
//     to the account when the connection comes back.
//   - If the app was OPENED offline, the sign-in library couldn't load; when the
//     connection returns it's loaded then and syncing starts, no reload needed.
//   - The whole Bible text (current version) and every Story book are saved on this device
//     automatically, a few seconds after the app opens (about 7 MB, in the background).
//     Settings > Offline has the switch to turn that off, which also frees the space.

const OFFLINE_CACHE = 'code-bible-runtime';     // must match RUNTIME_CACHE in sw.js

const Offline = {
  supported() { return typeof caches !== 'undefined' && typeof fetch !== 'undefined'; },

  init() {
    this.registerWorker();
    setTimeout(() => this.autoDownload(), 3000);
    const update = () => this.renderPill();
    window.addEventListener('online', () => { update(); this.reconnectCloud(); });
    window.addEventListener('offline', update);
    update();
  },

  registerWorker() {
    if (!('serviceWorker' in navigator) || location.protocol === 'file:') return;
    const hadController = !!navigator.serviceWorker.controller;
    navigator.serviceWorker.register('sw.js').then(reg => { this.registration = reg; }).catch(() => {});
    navigator.serviceWorker.addEventListener('controllerchange', () => {
      if (hadController) this.showUpdateBar();
    });
    // A phone app added to the home screen usually just resumes instead of reopening, so the
    // browser never looks for a new version. Look whenever the app comes back into view (at
    // most once a minute), and every hour while it stays open.
    const check = () => this.checkForUpdate();
    document.addEventListener('visibilitychange', check);
    window.addEventListener('pageshow', check);
    window.addEventListener('focus', check);
    setInterval(check, 60 * 60 * 1000);
  },

  UPDATE_CHECK_GAP: 60 * 1000,
  lastUpdateCheck: 0,

  // Ask the browser to fetch sw.js again. If it changed, the new worker installs and takes
  // over, and 'controllerchange' shows the "new version" bar. Returns whether it checked.
  checkForUpdate(now = Date.now()) {
    const reg = this.registration;
    if (!reg || typeof reg.update !== 'function') return false;
    if (document.visibilityState === 'hidden' || navigator.onLine === false) return false;
    if (now - this.lastUpdateCheck < this.UPDATE_CHECK_GAP) return false;
    this.lastUpdateCheck = now;
    Promise.resolve().then(() => reg.update()).catch(() => {});
    return true;
  },

  showUpdateBar() {
    if (document.getElementById('updateBar')) return;
    const bar = document.createElement('div');
    bar.id = 'updateBar';
    bar.className = 'update-bar';
    bar.innerHTML = '<span>A new version of Code Bible is ready.</span><button type="button">Refresh</button>';
    bar.querySelector('button').onclick = () => location.reload();
    document.body.appendChild(bar);
  },

  renderPill() {
    let pill = document.getElementById('offlinePill');
    const offline = navigator.onLine === false;
    if (!offline) { if (pill) pill.remove(); return; }
    if (!pill) {
      pill = document.createElement('div');
      pill.id = 'offlinePill';
      pill.className = 'offline-pill';
      pill.title = 'Everything you do is saved on this device and will sync when you are back online.';
      pill.textContent = 'Offline · saving on this device';
      const header = document.querySelector('header.top');
      (header || document.body).appendChild(pill);
    }
  },

  // Opened offline, so supabase-js never loaded: load it now and start syncing.
  reconnectCloud() {
    if (typeof Cloud === 'undefined' || !Cloud || Cloud.client) return;
    if (window.supabase && window.supabase.createClient) { Cloud.init(); return; }
    const tag = [...document.querySelectorAll('script[src]')].find(s => /supabase-js/.test(s.src));
    if (!tag) return;
    const s = document.createElement('script');
    s.src = tag.src;
    s.onload = () => { try { Cloud.init(); } catch (e) { /* stays local */ } };
    document.head.appendChild(s);
  },

  // ---------------------------------------------------------------- download everything
  // Every chapter file for the reader's current Bible version, and every Story book.
  urlsToSave() {
    const version = (typeof Bible !== 'undefined' && Bible.offlineVersion) ? Bible.offlineVersion() : 'KJV';
    const urls = [];
    BOOKS.forEach(([book, chapters], i) => {
      const dir = `${String(i + 1).padStart(2, '0')}-${book}`;
      for (let c = 1; c <= chapters; c++) urls.push(`versions/${version}/${dir}/Chapters/${book}-${c}.json`);
    });
    if (typeof STORY_CATALOG !== 'undefined') STORY_CATALOG.forEach(e => { if (e.file) urls.push(e.file); });
    if (typeof CrossRefs !== 'undefined') CrossRefs.fileUrls().forEach(u => urls.push(u));
    return urls.map(u => encodeURI(u));
  },

  async status() {
    if (!this.supported()) return { supported: false, saved: 0, total: 0 };
    const urls = this.urlsToSave();
    const cache = await caches.open(OFFLINE_CACHE);
    const have = new Set((await cache.keys()).map(r => new URL(r.url).pathname));
    const saved = urls.filter(u => have.has(new URL(u, location.href).pathname)).length;
    return { supported: true, saved, total: urls.length };
  },

  // On unless the reader switched it off in Settings (Storage.state.offlineAuto === false).
  autoEnabled() { return !(typeof Storage !== 'undefined' && Storage.state && Storage.state.offlineAuto === false); },

  // Saves whatever isn't saved yet, quietly. Skipped when switched off, offline, when the
  // phone asks apps to save data, and in the automated tests (they set the flag below).
  async autoDownload() {
    if (!this.supported() || !this.autoEnabled() || window.CODE_BIBLE_NO_AUTO_DOWNLOAD) return;
    if (typeof CrossRefs !== 'undefined') await CrossRefs.loadIndex();     // so its files are saved too
    if (navigator.onLine === false || (navigator.connection && navigator.connection.saveData)) return;
    try {
      const s = await this.status();
      if (s.saved >= s.total) return;
      await this.download((done, total) => this.showProgress(done, total));
      this.renderSettings();
    } catch (e) { /* try again next time the app opens */ }
  },

  showProgress(done, total) {
    const status = document.getElementById('offlineStatus');
    if (status && status.isConnected) status.textContent = `Saving the Bible on this device\u2026 ${done.toLocaleString()} of ${total.toLocaleString()}`;
  },

  // Switched off: remove the saved Bible and Story files to free the space.
  async removeSaved() {
    if (!this.supported()) return;
    const cache = await caches.open(OFFLINE_CACHE);
    const wanted = new Set(this.urlsToSave().map(u => new URL(u, location.href).pathname));
    const keys = await cache.keys();
    await Promise.all(keys.filter(r => wanted.has(new URL(r.url).pathname)).map(r => cache.delete(r)));
  },

  _running: null,
  // Saves everything that isn't saved yet, a few files at a time. onProgress(done, total).
  download(onProgress) {
    if (this._running) return this._running;
    this._running = (async () => {
      if (!this.supported()) throw new Error('This browser cannot save files for offline use.');
      if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
      const cache = await caches.open(OFFLINE_CACHE);
      const have = new Set((await cache.keys()).map(r => new URL(r.url).pathname));
      const urls = this.urlsToSave();
      const todo = urls.filter(u => !have.has(new URL(u, location.href).pathname));
      let done = urls.length - todo.length, failed = 0;
      if (onProgress) onProgress(done, urls.length);
      for (let i = 0; i < todo.length; i += 8) {
        await Promise.all(todo.slice(i, i + 8).map(async u => {
          try {
            const r = await fetch(u);
            if (r.ok) await cache.put(u, r); else failed++;
          } catch (e) { failed++; }
          done++;
        }));
        if (onProgress) onProgress(done, urls.length);
      }
      return { saved: done - failed, total: urls.length, failed };
    })();
    const p = this._running;
    p.finally(() => { this._running = null; }).catch(() => {});
    return p;
  },

  // Draws Settings > Offline.
  async renderSettings() {
    const status = document.getElementById('offlineStatus');
    const btn = document.getElementById('offlineDownloadBtn');
    const sw = document.getElementById('offlineAutoSetting');
    if (!status || !btn) return;
    if (!this.supported()) {
      status.textContent = 'This browser can\u2019t save the Bible for offline use. Chapters you open still work while the page stays open.';
      btn.style.display = 'none';
      if (sw) sw.closest('.mark-row').style.display = 'none';
      return;
    }
    const on = this.autoEnabled();
    if (sw) {
      sw.classList.toggle('on', on);
      sw.setAttribute('aria-checked', on ? 'true' : 'false');
      sw.onclick = async () => {
        if (on) {
          if (!confirm('Stop keeping the Bible on this device? The saved copy (about 7 MB) is removed. Chapters you open are still saved as you read them.')) return;
          Storage.state.offlineAuto = false; Storage.save();
          await this.removeSaved();
        } else {
          Storage.state.offlineAuto = true; Storage.save();
          this.autoDownload();
        }
        this.renderSettings();
      };
    }
    if (this._running) { btn.style.display = 'none'; return; }      // showProgress keeps the text up to date
    const s = await this.status();
    const version = (typeof Bible !== 'undefined') ? Bible.offlineVersion() : 'KJV';
    const all = s.saved >= s.total;
    status.textContent = all
      ? `Saved on this device: the whole Bible (${version}) and every Story book. Code Bible works with no connection.`
      : on
        ? `${s.saved.toLocaleString()} of ${s.total.toLocaleString()} files saved so far. The rest download in the background while the app is open.`
        : `${s.saved.toLocaleString()} of ${s.total.toLocaleString()} files saved: the chapters you\u2019ve opened. Turn the switch on to save the rest.`;
    btn.style.display = all ? 'none' : '';
    btn.textContent = 'Download the rest now';
    btn.disabled = false;
    btn.onclick = async () => {
      btn.disabled = true;
      try {
        const r = await this.download((done, total) => this.showProgress(done, total));
        status.textContent = r.failed
          ? `Saved ${r.saved.toLocaleString()} of ${r.total.toLocaleString()}. ${r.failed} couldn\u2019t download; try again when you have a better connection.`
          : 'Done. The whole Bible and every Story book are saved on this device.';
        if (!r.failed) btn.style.display = 'none';
      } catch (e) {
        status.textContent = 'Couldn\u2019t download right now: ' + e.message;
      }
      btn.disabled = false;
    };
  }
};
