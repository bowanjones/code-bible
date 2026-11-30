// offline.js
// Everything about working without a connection.
//
//   - Registers the service worker (sw.js), and shows a small "new version" bar when an
//     update has been installed, so the reader can refresh when it suits them instead of
//     the page reloading under them.
//   - Shows an "Offline" pill while there is no connection. Nothing else changes: all
//     progress, notes and goals are saved on this device first, and cloud.js syncs them
//     to the account when the connection comes back.
//   - If the app was OPENED offline, the sign-in library couldn't load; when the
//     connection returns it's loaded then and syncing starts, no reload needed.
//   - Settings > Offline > "Download for offline" saves the whole Bible text (current
//     version) and every Story book on this device, with a progress count.

const OFFLINE_CACHE = 'code-bible-runtime';     // must match RUNTIME_CACHE in sw.js

const Offline = {
  supported() { return typeof caches !== 'undefined' && typeof fetch !== 'undefined'; },

  init() {
    this.registerWorker();
    const update = () => this.renderPill();
    window.addEventListener('online', () => { update(); this.reconnectCloud(); });
    window.addEventListener('offline', update);
    update();
  },

  registerWorker() {
    if (!('serviceWorker' in navigator) || location.protocol === 'file:') return;
    const hadController = !!navigator.serviceWorker.controller;
    navigator.serviceWorker.register('sw.js').catch(() => {});
    navigator.serviceWorker.addEventListener('controllerchange', () => {
      if (hadController) this.showUpdateBar();
    });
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
    const version = (typeof Bible !== 'undefined' && Bible.activeVersion) ? Bible.activeVersion() : 'KJV';
    const urls = [];
    BOOKS.forEach(([book, chapters], i) => {
      const dir = `${String(i + 1).padStart(2, '0')}-${book}`;
      for (let c = 1; c <= chapters; c++) urls.push(`versions/${version}/${dir}/Chapters/${book}-${c}.json`);
    });
    if (typeof STORY_CATALOG !== 'undefined') STORY_CATALOG.forEach(e => { if (e.file) urls.push(e.file); });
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
    if (!status || !btn) return;
    if (!this.supported()) {
      status.textContent = 'This browser can’t save the Bible for offline use. Chapters you open still work while the page stays open.';
      btn.style.display = 'none';
      return;
    }
    const s = await this.status();
    const version = (typeof Bible !== 'undefined') ? Bible.activeVersion() : 'KJV';
    status.textContent = s.saved >= s.total
      ? `Everything is saved on this device: the whole Bible (${version}) and every Story book. Code Bible works with no connection.`
      : `${s.saved.toLocaleString()} of ${s.total.toLocaleString()} files saved. Chapters and Story books you open are saved as you go; download the rest to read anywhere.`;
    btn.style.display = s.saved >= s.total ? 'none' : '';
    btn.disabled = !!this._running;
    btn.onclick = async () => {
      btn.disabled = true;
      try {
        const r = await this.download((done, total) => { status.textContent = `Downloading… ${done.toLocaleString()} of ${total.toLocaleString()}`; });
        status.textContent = r.failed
          ? `Saved ${r.saved.toLocaleString()} of ${r.total.toLocaleString()}. ${r.failed} couldn’t download; try again when you have a better connection.`
          : 'Done. The whole Bible and every Story book are saved on this device.';
        if (!r.failed) btn.style.display = 'none';
      } catch (e) {
        status.textContent = 'Couldn’t download right now: ' + e.message;
      }
      btn.disabled = false;
    };
  }
};
