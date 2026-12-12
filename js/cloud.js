// cloud.js
// Optional account sign-in + cloud backup, built on Supabase.
//
// The app still works fully offline and without an account: localStorage stays
// the source of truth on every device. When someone signs in, their whole
// Storage.state is mirrored to one row in Supabase (table: user_data) and
// merged back in on other devices.
//
// Safe to expose in the browser: the URL and the *publishable* key below.
// Row-level security (supabase/schema.sql) is what keeps each person's data
// private. NEVER put the secret / service_role key in this file.
//
// This file has two halves:
//   1. Pure helpers (canonical hashing + mergeStates) — unit-tested in Node.
//   2. The Cloud object — only created in a browser.

const CLOUD_URL = 'https://ewyndmpvqqhfnpwkucqf.supabase.co';
const CLOUD_KEY = 'sb_publishable_kUHTAuOP4wW9yVQ3IyMP9w_B5V4nQWA';
const SYNC_META_KEY = 'bible-companion-sync-v1';
// The AI "Ask a question" box in Study help stays hidden until this is true. Turn it on only after
// you have deployed the server function and set its secrets (docs/AI_SETUP.md).
const CLOUD_ASK_ENABLED = false;
// The online Bible versions (ESV, NLT, NIV...) stay "Coming soon" until this is true. Turn it on only
// after you have deployed the "bible" function and set its keys (docs/ONLINE_BIBLES.md).
const CLOUD_BIBLES_ENABLED = false;
const USERNAME_RE = /^[A-Za-z0-9_]{3,20}$/;

// =====================================================================
// 1. PURE HELPERS
// =====================================================================

// JSON with sorted keys. Postgres' jsonb re-orders object keys, so comparing
// plain JSON.stringify output of "what I sent" vs "what came back" would
// always differ. Canonical form makes the comparison reliable.
function canonicalJSON(value) {
  if (Array.isArray(value)) return '[' + value.map(canonicalJSON).join(',') + ']';
  if (value && typeof value === 'object') {
    return '{' + Object.keys(value).sort().map(k => JSON.stringify(k) + ':' + canonicalJSON(value[k])).join(',') + '}';
  }
  return JSON.stringify(value === undefined ? null : value);
}

function stateHash(state) {
  const s = canonicalJSON(state || {});
  let h = 5381;
  for (let i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0;
  return h + ':' + s.length;
}

function mergeText(a, b) {
  a = a || ''; b = b || '';
  if (!a.trim()) return b;
  if (!b.trim()) return a;
  if (a === b || a.includes(b)) return a;
  if (b.includes(a)) return b;
  return a + '\n\n\u2014 merged from another device \u2014\n\n' + b;
}

function newerOf(a, b, field) {
  const ta = (a && (a[field] || a.createdAt)) || 0;
  const tb = (b && (b[field] || b.createdAt)) || 0;
  return tb > ta ? b : a;
}

// Combine two app states without losing anything either side has. Used the
// first time a device connects to an account and whenever two devices edited
// at the same time. Rules:
//   progress / completed story beats ... union
//   notes (per chapter text) ........... keep both if they differ
//   verse notes ......................... union by id, newest edit wins per id
//   devotionals ......................... newest edit wins per story stop
//   your own notes, saved verses,
//   highlights .......................... newest edit wins per note / entry / verse (a delete counts)
//   high scores ......................... highest wins
//   journeys ............................ per journey, newest edit wins
//   friends ............................. union by id
//   streak .............................. whichever side read most recently
//   check-in days ........................ union (so a streak built on two devices adds up)
//   daily activity ....................... per day, the larger count of each kind
//   when each chapter was read, and
//   when each book was finished .......... union, keeping the earlier date
//   reading plans ........................ union by plan; newer edit wins, days done on either side kept
//   goal, name & rewards choice .......... whichever side changed it last
//   Story order & games setting .......... whichever side changed it last
//   settings ............................ from the side that already chose a version
function mergeStates(local, cloud) {
  local = local || {}; cloud = cloud || {};
  const out = Object.assign({}, cloud, local);

  out.progress = Object.assign({}, cloud.progress, local.progress);

  const lp = local.storyProgress || {}, cp = cloud.storyProgress || {};
  out.storyProgress = Object.assign({}, cp, lp, {
    completedBeats: Object.assign({}, cp.completedBeats, lp.completedBeats)
  });

  out.notes = {};
  new Set([...Object.keys(cloud.notes || {}), ...Object.keys(local.notes || {})]).forEach(k => {
    out.notes[k] = mergeText((local.notes || {})[k], (cloud.notes || {})[k]);
  });

  out.verseNotes = {};
  new Set([...Object.keys(cloud.verseNotes || {}), ...Object.keys(local.verseNotes || {})]).forEach(k => {
    const byId = {};
    ((cloud.verseNotes || {})[k] || []).concat((local.verseNotes || {})[k] || []).forEach(n => {
      byId[n.id] = byId[n.id] ? newerOf(byId[n.id], n, 'updatedAt') : n;
    });
    out.verseNotes[k] = Object.values(byId).sort((a, b) => (a.createdAt || 0) - (b.createdAt || 0));
  });

  out.devotionals = {};
  new Set([...Object.keys(cloud.devotionals || {}), ...Object.keys(local.devotionals || {})]).forEach(k => {
    const l = (local.devotionals || {})[k], c = (cloud.devotionals || {})[k];
    out.devotionals[k] = l && c ? newerOf(l, c, 'updatedAt') : (l || c);
  });

  out.gameData = Object.assign({}, cloud.gameData, local.gameData);

  // Your own notes, saved verses and highlights: entry by entry, the newer edit wins. Deleted ones
  // are kept as markers, so they stay deleted. (Only when either side has them; see readOn below.)
  const newest = (l, c, field) => {
    const m = Object.assign({}, c || {});
    Object.entries(l || {}).forEach(([k, v]) => { if (!m[k] || ((v && v[field]) || 0) >= (m[k][field] || 0)) m[k] = v; });
    return m;
  };
  if (local.freeNotes || cloud.freeNotes) out.freeNotes = newest(local.freeNotes, cloud.freeNotes, 'updatedAt');
  if (local.savedVerses || cloud.savedVerses) {
    const l = local.savedVerses || {}, c = cloud.savedVerses || {};
    out.savedVerses = { sections: newest(l.sections, c.sections, 'updatedAt'), items: newest(l.items, c.items, 'updatedAt') };
  }
  if (local.highlights || cloud.highlights) {
    const l = local.highlights || {}, c = cloud.highlights || {};
    out.highlights = {};
    new Set([...Object.keys(c), ...Object.keys(l)]).forEach(k => { out.highlights[k] = newest(l[k], c[k], 'at'); });
  }

  // Journeys (journeys.js): per journey, the newer edit wins, so a restart isn't undone.
  out.journeys = typeof JourneyLogic !== 'undefined' ? JourneyLogic.merge(local.journeys, cloud.journeys) : Object.assign({}, cloud.journeys, local.journeys);

  out.highScores = {};
  new Set([...Object.keys(cloud.highScores || {}), ...Object.keys(local.highScores || {})]).forEach(k => {
    out.highScores[k] = Math.max((local.highScores || {})[k] || 0, (cloud.highScores || {})[k] || 0);
  });

  const seen = new Set();
  out.friends = [];
  (local.friends || []).concat(cloud.friends || []).forEach(f => {
    if (f && !seen.has(f.id)) { seen.add(f.id); out.friends.push(f); }
  });

  const when = s => (s ? Date.parse(s) || 0 : 0);
  const lt = when(local.lastReadDate), ct = when(cloud.lastReadDate);
  if (ct > lt) { out.lastReadDate = cloud.lastReadDate; out.streak = cloud.streak || 0; }
  else if (lt > ct) { out.lastReadDate = local.lastReadDate; out.streak = local.streak || 0; }
  else { out.lastReadDate = local.lastReadDate || cloud.lastReadDate || null; out.streak = Math.max(local.streak || 0, cloud.streak || 0); }

  out.checkins = Object.assign({}, cloud.checkins, local.checkins);

  out.activity = {};
  new Set([...Object.keys(cloud.activity || {}), ...Object.keys(local.activity || {})]).forEach(day => {
    const l = (local.activity || {})[day] || {}, c = (cloud.activity || {})[day] || {};
    out.activity[day] = {};
    new Set([...Object.keys(l), ...Object.keys(c)]).forEach(f => { out.activity[day][f] = Math.max(l[f] || 0, c[f] || 0); });
  });

  // Dates (YYYY-MM-DD) per chapter and per finished book: keep both sides, earliest date wins.
  const earliest = (x, y) => {
    const m = Object.assign({}, x || {});
    Object.entries(y || {}).forEach(([k, v]) => { if (!m[k] || (v && v < m[k])) m[k] = v; });
    return m;
  };
  // (Only when either side has them: adding an empty key that the cloud copy lacks would make the
  // merged state differ from the cloud, causing an extra write the other device must then merge.)
  if (local.readOn || cloud.readOn) out.readOn = earliest(local.readOn, cloud.readOn);

  // Reading plans: keep every plan from both sides; for one on both, the newer edit wins, but the
  // days marked done on either device are kept (a removed plan stays removed).
  if (local.plans || cloud.plans) out.plans = Object.assign({}, cloud.plans || {});
  Object.entries(local.plans || {}).forEach(([id, l]) => {
    const c = out.plans[id];
    if (!c) { out.plans[id] = l; return; }
    const newer = (l.updatedAt || 0) >= (c.updatedAt || 0) ? l : c;
    out.plans[id] = newer.removed ? newer : Object.assign({}, newer, { done: Object.assign({}, c.done || {}, l.done || {}) });
  });
  if (local.booksFinished || cloud.booksFinished) out.booksFinished = earliest(local.booksFinished, cloud.booksFinished);

  const lastChanged = (a, b) => ((b && b.updatedAt || 0) > (a && a.updatedAt || 0) ? b : a);
  out.goal = lastChanged(local.goal, cloud.goal) || null;
  out.profile = lastChanged(local.profile, cloud.profile) || {};

  const prefs = (cloud.prefsUpdatedAt || 0) > (local.prefsUpdatedAt || 0) ? cloud : local;
  ['storyPath', 'storyGames', 'prefsUpdatedAt'].forEach(k => { if (prefs[k] !== undefined) out[k] = prefs[k]; });

  const prefer = (!local.versionChosen && cloud.versionChosen) ? cloud : local;
  ['theme', 'textSize', 'bibleVersion', 'versionChosen', 'focusMode'].forEach(k => {
    if (prefer[k] !== undefined) out[k] = prefer[k];
  });

  // The chapter you last opened (the Bible tab's Continue button): the most recent one.
  if (local.lastOpened || cloud.lastOpened) out.lastOpened = ((cloud.lastOpened && cloud.lastOpened.at) || 0) > ((local.lastOpened && local.lastOpened.at) || 0) ? cloud.lastOpened : local.lastOpened;

  // Your own book order (Story > Reading order > My order): whichever side changed it last.
  if (local.bookOrder || cloud.bookOrder) out.bookOrder = lastChanged(local.bookOrder, cloud.bookOrder) || null;

  // Finished read-throughs of the whole Bible: the longer list (each device only ever adds).
  if (local.readThroughs || cloud.readThroughs) {
    const l = local.readThroughs || [], c = cloud.readThroughs || [];
    out.readThroughs = l.length >= c.length ? l : c;
  }

  // Settings > Start over: after a part was cleared on one device, that device's copy of the
  // part wins outright, so the other device's old copy can't bring it back.
  if (local.resets || cloud.resets) {
    const lr = local.resets || {}, cr = cloud.resets || {};
    out.resets = {};
    const parts = typeof RESET_PARTS !== 'undefined' ? RESET_PARTS : require('./storage.js').RESET_PARTS;
    Object.keys(parts).forEach(part => {
      const l = lr[part] || 0, c = cr[part] || 0;
      if (l || c) out.resets[part] = Math.max(l, c);
      if (l === c) return;
      const from = l > c ? local : cloud;
      parts[part].fields.forEach(f => { if (from[f] !== undefined) out[f] = from[f]; else delete out[f]; });
    });
  }

  return out;
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = { mergeStates, canonicalJSON, stateHash, mergeText };
}

// =====================================================================
// 2. CLOUD (browser only)
// =====================================================================

const Cloud = (typeof window === 'undefined') ? null : {
  client: null,
  session: null,
  profile: null,
  status: 'signed-out',     // signed-out | syncing | synced | offline | error
  statusDetail: '',
  lastSyncedAt: null,
  stage: 'email',           // sign-in form: 'email' | 'code'
  pendingEmail: '',
  message: null,            // { text, kind: 'ok' | 'bad' }
  onStateChanged: null,     // app.js hooks this to refresh the visible screen
  onProfileLoaded: null,    // app.js hooks this too: screens that depend on the username (Plans)

  _syncing: false,
  _rerun: false,
  _timer: null,
  _rawSave: null,
  _lastVisibleSync: 0,

  isSignedIn() { return !!this.session; },

  askEnabled: CLOUD_ASK_ENABLED,

  // ---------- AI study helper (via the Supabase "ask" function) ----------
  // Returns { answer, remaining } or throws an Error whose message is safe to show the reader.
  async askStudyHelper(payload) {
    if (!this.client || !this.session) throw new Error('Please sign in to ask questions.');
    let result;
    try { result = await this.client.functions.invoke('ask', { body: payload }); }
    catch (e) { throw new Error(await this._askErrorMessage(e)); }
    const { data, error } = result;
    if (error) throw new Error(await this._askErrorMessage(error));
    if (!data || typeof data.answer !== 'string' || !data.answer.trim()) throw new Error('The study helper sent back something unexpected. Please try again.');
    return { answer: data.answer, remaining: typeof data.remaining === 'number' ? data.remaining : null };
  },

  async _askErrorMessage(error) {
    try {
      const ctx = error && error.context;
      if (ctx && typeof ctx.json === 'function') {
        const body = await ctx.json();
        if (body && typeof body.error === 'string' && body.error) return body.error;
      }
    } catch (e) { /* fall through to the generic messages */ }
    const status = error && error.context && error.context.status;
    if (status === 401) return 'Please sign in again to ask questions.';
    if (status === 429) return 'You have used today\u2019s questions. Try again tomorrow.';
    if (/fetch|network|failed to send/i.test(String((error && error.message) || ''))) return 'Couldn\u2019t reach the study helper. Check your connection and try again.';
    return 'The study helper isn\u2019t available right now. Please try again later.';
  },

  // ---------- setup ----------

  init() {
    if (this.client) return;
    if (!window.supabase || typeof window.supabase.createClient !== 'function') {
      // Offline, or the library didn't load. The app keeps working locally.
      this.renderAccount();
      return;
    }
    this.client = window.supabase.createClient(CLOUD_URL, CLOUD_KEY, {
      auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true, flowType: 'implicit' }
    });

    // Every Storage.save() also schedules a cloud push (debounced).
    this._rawSave = Storage.save.bind(Storage);
    Storage.save = () => { this._rawSave(); this._markDirty(); };

    this.client.auth.onAuthStateChange((event, session) => {
      // Never await Supabase calls inside this callback — hop out first.
      setTimeout(() => this._onAuth(event, session), 0);
    });

    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState !== 'visible') { this._flushNow(); return; }
      if (this.session && Date.now() - this._lastVisibleSync > 20000) this.sync();
    });
    window.addEventListener('online', () => { if (this.session) this.sync(); });
    this.renderAccount();
  },

  async _onAuth(event, session) {
    if (!session) {
      this.session = null;
      this.profile = null;
      if (typeof Shares !== 'undefined') Shares.reset();
      this._setStatus('signed-out');
      return;
    }
    const sameUser = this.session && this.session.user.id === session.user.id;
    this.session = session;
    if (sameUser) return;           // token refresh / tab refocus — nothing to redo

    const meta = this._loadMeta();
    if (meta && meta.userId && meta.userId !== session.user.id) {
      // This device still holds a DIFFERENT account's data. Never mix it into
      // this account: wipe it and start clean from the cloud copy.
      try { localStorage.removeItem(STORE_KEY); } catch (e) { /* ignore */ }
      this._saveMeta(null);
      location.reload();
      return;
    }
    this.stage = 'email';
    this.message = null;
    await this._loadProfile();
    await this.sync();
    if (typeof Shares !== 'undefined') Shares.refreshBadge();
  },

  // ---------- local sync bookkeeping ----------

  _loadMeta() {
    try { return JSON.parse(localStorage.getItem(SYNC_META_KEY) || 'null'); } catch (e) { return null; }
  },
  _saveMeta(meta) {
    try {
      if (meta) localStorage.setItem(SYNC_META_KEY, JSON.stringify(meta));
      else localStorage.removeItem(SYNC_META_KEY);
    } catch (e) { /* ignore */ }
  },

  _markDirty() {
    if (!this.session) return;
    clearTimeout(this._timer);
    this._timer = setTimeout(() => this._flushNow(), 2500);
  },

  _flushNow() {
    clearTimeout(this._timer);
    if (!this.session) return;
    const meta = this._loadMeta();
    if (meta && meta.userId === this.session.user.id && stateHash(Storage.state) === meta.pushedHash) return;
    this.sync();
  },

  _setStatus(status, detail) {
    this.status = status;
    this.statusDetail = detail || '';
    this.renderAccount();
  },

  // ---------- the sync itself ----------

  // Bring this device and the cloud copy into agreement. Safe to call any time.
  // Uses optimistic concurrency: a push only succeeds if nobody else has
  // written since we last looked; otherwise we re-read, merge, and retry.
  async sync() {
    if (!this.client || !this.session) return false;
    if (this._syncing) { this._rerun = true; return false; }
    this._syncing = true;
    this._lastVisibleSync = Date.now();
    this._setStatus('syncing');
    let ok = false, changedLocal = false;
    try {
      const uid = this.session.user.id;
      let meta = this._loadMeta();
      if (!meta || meta.userId !== uid) meta = { userId: uid, lastSeenCloudAt: null, pushedHash: null };

      for (let attempt = 0; attempt < 4; attempt++) {
        const { data: row, error } = await this.client.from('user_data')
          .select('state, updated_at').eq('user_id', uid).maybeSingle();
        if (error) throw error;

        if (!row) {
          const snap = JSON.parse(JSON.stringify(Storage.state));
          const { data, error: e2 } = await this.client.from('user_data')
            .insert({ user_id: uid, state: snap }).select('updated_at').single();
          if (e2) { if (e2.code === '23505') continue; throw e2; }
          meta.lastSeenCloudAt = data.updated_at;
          meta.pushedHash = stateHash(snap);
          this._saveMeta(meta);
          ok = true; break;
        }

        const cloudChanged = row.updated_at !== meta.lastSeenCloudAt;
        const localDirty = stateHash(Storage.state) !== meta.pushedHash;

        if (cloudChanged) {
          const firstTime = !meta.lastSeenCloudAt;
          // Nothing awaited between reading Storage.state and replacing it,
          // so a keystroke can't be lost in the gap.
          const next = (firstTime || localDirty)
            ? mergeStates(Storage.state, row.state)
            : Object.assign({}, Storage.state, row.state);
          Storage.state = next;
          this._rawSave();
          changedLocal = true;
          meta.lastSeenCloudAt = row.updated_at;
          if (stateHash(next) === stateHash(row.state)) {
            meta.pushedHash = stateHash(next);
            this._saveMeta(meta);
            ok = true; break;
          }
          this._saveMeta(meta);   // merged result differs from cloud -> push it below
        } else if (!localDirty) {
          this._saveMeta(meta);
          ok = true; break;
        }

        const snap = JSON.parse(JSON.stringify(Storage.state));
        const { data: upd, error: e3 } = await this.client.from('user_data')
          .update({ state: snap }).eq('user_id', uid).eq('updated_at', meta.lastSeenCloudAt).select('updated_at');
        if (e3) throw e3;
        if (!upd || !upd.length) continue;      // someone else wrote first: re-read and merge
        meta.lastSeenCloudAt = upd[0].updated_at;
        meta.pushedHash = stateHash(snap);
        this._saveMeta(meta);
        ok = true; break;
      }
      if (!ok) throw new Error('Too many conflicting changes — will retry shortly.');
      this.lastSyncedAt = Date.now();
      this._setStatus('synced');
    } catch (e) {
      const offline = (typeof navigator !== 'undefined' && navigator.onLine === false) || (e && /fetch|network/i.test(String(e.message || e)));
      this._setStatus(offline ? 'offline' : 'error', offline ? '' : (e && e.message) || 'Unknown error');
    } finally {
      this._syncing = false;
      if (changedLocal && typeof this.onStateChanged === 'function') this.onStateChanged();
      if (this._rerun) { this._rerun = false; setTimeout(() => this.sync(), 0); }
    }
    return ok;
  },

  // ---------- profile / username ----------

  async _loadProfile() {
    try {
      const { data } = await this.client.from('profiles')
        .select('username').eq('user_id', this.session.user.id).maybeSingle();
      this.profile = data || null;
    } catch (e) { /* offline: keep whatever we had */ }
    if (typeof this.onProfileLoaded === 'function') this.onProfileLoaded();
  },

  async saveUsername(raw) {
    const name = (raw || '').trim();
    if (!USERNAME_RE.test(name)) throw new Error('Usernames are 3\u201320 characters: letters, numbers, and underscores only.');
    const { error } = await this.client.from('profiles')
      .upsert({ user_id: this.session.user.id, username: name }, { onConflict: 'user_id' });
    if (error) {
      if (error.code === '23505') throw new Error('That username is already taken. Try another.');
      throw error;
    }
    this.profile = { username: name };
  },

  // ---------- sign in / out ----------

  _friendlyAuthError(e) {
    const msg = String((e && e.message) || e || '');
    if (/rate limit|too many|seconds/i.test(msg) || (e && e.status === 429)) {
      return 'Too many sign-in emails were requested. Please wait a minute and try again.';
    }
    if (/not authorized|not allowed/i.test(msg)) {
      return 'This email address can\u2019t receive sign-in emails yet. The site owner needs to finish email setup.';
    }
    if (/expired|invalid/i.test(msg)) return 'That code didn\u2019t work or has expired. Request a new email and try again.';
    if (/fetch|network/i.test(msg)) return 'Couldn\u2019t reach the sign-in service. Check your connection and try again.';
    return msg || 'Something went wrong. Please try again.';
  },

  async sendSignInEmail(email) {
    const { error } = await this.client.auth.signInWithOtp({
      email,
      options: { emailRedirectTo: location.origin + location.pathname, shouldCreateUser: true }
    });
    if (error) throw error;
    this.pendingEmail = email;
    this.stage = 'code';
  },

  async verifyCode(email, token) {
    const { error } = await this.client.auth.verifyOtp({ email, token: token.trim(), type: 'email' });
    if (error) throw error;
  },

  async signOut() {
    if (this.session) {
      const meta = this._loadMeta();
      if (!meta || stateHash(Storage.state) !== meta.pushedHash) await this.sync();
      const after = this._loadMeta();
      if (!after || stateHash(Storage.state) !== after.pushedHash) {
        if (!confirm('Your latest changes couldn\u2019t be saved to your account. Sign out anyway? Those changes will be lost from this device.')) return false;
      }
    }
    try { await this.client.auth.signOut(); } catch (e) { /* ignore */ }
    this._wipeLocalAndReload();
    return true;
  },

  _wipeLocalAndReload() {
    try { localStorage.removeItem(STORE_KEY); } catch (e) { /* ignore */ }
    this._saveMeta(null);
    location.reload();
  },

  // Remove the cloud copy of this account's data (used by "Reset all progress").
  async clearCloudData() {
    if (!this.session) return true;
    const { error } = await this.client.from('user_data').delete().eq('user_id', this.session.user.id);
    if (error) return false;
    this._saveMeta(null);
    return true;
  },

  forgetSyncState() { this._saveMeta(null); },

  async deleteAccount() {
    const { error } = await this.client.rpc('delete_my_account');
    if (error) throw error;
    try { await this.client.auth.signOut({ scope: 'local' }); } catch (e) { /* ignore */ }
    this._wipeLocalAndReload();
  },

  // ---------- Account section in Settings ----------

  _el(tag, props, ...kids) {
    const node = document.createElement(tag);
    Object.entries(props || {}).forEach(([k, v]) => {
      if (k === 'text') node.textContent = v;
      else if (k === 'style') node.style.cssText = v;
      else if (k.startsWith('on')) node[k] = v;
      else node.setAttribute(k, v);
    });
    kids.forEach(kid => { if (kid) node.appendChild(typeof kid === 'string' ? document.createTextNode(kid) : kid); });
    return node;
  },

  _statusLine() {
    if (this.status === 'syncing') return 'Syncing\u2026';
    if (this.status === 'offline') return 'Offline \u2014 your changes are safe on this device and will sync when you\u2019re back online.';
    if (this.status === 'error') return 'Couldn\u2019t sync: ' + (this.statusDetail || 'unknown error');
    if (this.status === 'synced' && this.lastSyncedAt) {
      const mins = Math.floor((Date.now() - this.lastSyncedAt) / 60000);
      return mins < 1 ? 'Synced just now.' : `Synced ${mins} min ago.`;
    }
    return '';
  },

  renderAccount() {
    const body = document.getElementById('accountBody');
    if (!body) return;
    // Don't wipe what someone is typing just because a background sync finished.
    const active = document.activeElement;
    if (active && body.contains(active) && (active.tagName === 'INPUT') && this.session) return;

    const e = this._el.bind(this);
    body.innerHTML = '';
    // Element.append() writes the text "null" for a null argument, so drop empty ones.
    const add = (...nodes) => body.append(...nodes.filter(Boolean));

    if (!this.client) {
      body.appendChild(e('p', { class: 'hint', text: 'Account sign-in isn\u2019t available right now (it needs an internet connection to load). Everything you do is still saved on this device.' }));
      return;
    }

    const message = () => this.message
      ? e('p', { class: 'hint', style: `color:${this.message.kind === 'bad' ? 'var(--bad)' : 'var(--good)'};`, text: this.message.text })
      : null;
    const setMsg = (text, kind) => { this.message = text ? { text, kind: kind || 'ok' } : null; this.renderAccount(); };
    const busy = (btn, fn) => async () => {
      btn.disabled = true;
      try { await fn(); } finally { btn.disabled = false; }
    };

    // ---- signed out ----
    if (!this.session) {
      if (this.stage === 'code') {
        const code = e('input', { type: 'text', id: 'authCode', inputmode: 'numeric', autocomplete: 'one-time-code', placeholder: 'Code from the email' });
        const verify = e('button', { class: 'primary-btn', type: 'button', id: 'authVerifyBtn', text: 'Sign in with code' });
        verify.onclick = busy(verify, async () => {
          if (!code.value.trim()) { setMsg('Enter the code from the email, or just tap the link in it.', 'bad'); return; }
          try { await this.verifyCode(this.pendingEmail, code.value); }
          catch (err) { setMsg(this._friendlyAuthError(err), 'bad'); }
        });
        const back = e('button', { class: 'secondary-btn', type: 'button', id: 'authBackBtn', text: 'Use a different email', style: 'width:auto; padding:10px 16px;' });
        back.onclick = () => { this.stage = 'email'; this.message = null; this.renderAccount(); };
        add(
          e('p', { class: 'hint', style: 'margin-top:0;' }, 'We emailed a sign-in message to ', e('strong', { text: this.pendingEmail }), '. If it has a link, open it on this device. If it shows a code, type the code below. Nothing arrived? Check your spam folder, wait a minute, and try again.'),
          code, verify, message(), back
        );
        return;
      }
      const email = e('input', { type: 'email', id: 'authEmail', autocomplete: 'email', placeholder: 'you@example.com', value: this.pendingEmail || '' });
      const send = e('button', { class: 'primary-btn', type: 'button', id: 'authSendBtn', text: 'Email me a sign-in link' });
      send.onclick = busy(send, async () => {
        const val = email.value.trim();
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val)) { setMsg('Enter a valid email address.', 'bad'); return; }
        try { await this.sendSignInEmail(val); this.message = null; this.renderAccount(); }
        catch (err) { setMsg(this._friendlyAuthError(err), 'bad'); }
      });
      add(
        e('p', { id: 'authStatusHeadline', style: 'margin:0 0 6px; font-weight:700;', text: 'Not signed in. Your progress is saved on this device only.' }),
        e('p', { class: 'hint', style: 'margin-top:0;' }, 'Sign in to back up your progress and notes and keep them in sync across your devices. No password \u2014 we email you a sign-in link. You can skip this and keep using the app on this device.'),
        email, send, message()
      );
      return;
    }

    // ---- signed in ----
    const user = this.session.user;
    const uname = e('input', { type: 'text', id: 'authUsername', maxlength: '20', autocomplete: 'username', placeholder: 'Choose a username', value: (this.profile && this.profile.username) || '' });
    const saveName = e('button', { class: 'secondary-btn', type: 'button', id: 'authSaveUsernameBtn', text: this.profile ? 'Update username' : 'Save username', style: 'width:auto; padding:10px 16px;' });
    saveName.onclick = busy(saveName, async () => {
      try { await this.saveUsername(uname.value); setMsg('Username saved.', 'ok'); }
      catch (err) { setMsg(err.message || 'Couldn\u2019t save that username.', 'bad'); }
    });

    const syncBtn = e('button', { class: 'secondary-btn', type: 'button', id: 'authSyncBtn', text: 'Sync now', style: 'width:auto; padding:10px 16px; margin-right:8px;' });
    syncBtn.onclick = busy(syncBtn, () => this.sync());
    const outBtn = e('button', { class: 'secondary-btn', type: 'button', id: 'authSignOutBtn', text: 'Sign out', style: 'width:auto; padding:10px 16px;' });
    outBtn.onclick = busy(outBtn, async () => {
      if (!confirm('Sign out? Your data stays safe in your account and is removed from this device. Sign back in to restore it.')) return;
      await this.signOut();
    });
    const delBtn = e('button', { class: 'secondary-btn', type: 'button', id: 'authDeleteBtn', text: 'Delete my account and data', style: 'width:auto; padding:10px 16px; color:var(--bad); border-color:var(--bad);' });
    delBtn.onclick = busy(delBtn, async () => {
      if (!confirm('Permanently delete your account and everything saved in it (progress, notes, devotionals, scores)? This can\u2019t be undone.')) return;
      try { await this.deleteAccount(); }
      catch (err) { setMsg('Couldn\u2019t delete the account: ' + (err.message || 'unknown error'), 'bad'); }
    });

    add(
      e('div', { class: 'settings-row' }, e('span', { text: 'Signed in as' }), e('strong', { id: 'authEmailShown', text: user.email || '' })),
      e('label', { class: 'field-label', style: 'margin-top:14px;', text: 'Username' }),
      uname, saveName,
      message(),
      e('p', { class: 'hint', id: 'authStatusLine', text: this._statusLine() }),
      syncBtn, outBtn,
      e('p', { class: 'hint', style: 'margin-top:16px;', text: 'Your reading progress, notes, devotional responses, scores, friends list, and settings are saved to your account and are private to you. Nobody else can read them.' }),
      delBtn
    );
  }
};
