// An in-memory stand-in for Supabase, so browser tests can exercise sign-in and
// cloud sync with NO network and NO real project. One FakeSupabase instance is a
// whole fake backend; give it to several browser contexts to simulate several
// devices signed in to the same account.
//
// It mimics what matters: per-user rows (like row-level security), the
// "updated_at" stamp the database sets on every write (used for conflict
// detection), unique usernames ignoring capitalisation, and delete-my-account.
//
// Sign-in always "emails" the code 123456.

const SHARE_FNS = ['share_send', 'shares_inbox', 'share_mark_seen', 'share_hide', 'share_comments_list', 'share_comment_add', 'share_comment_delete'];

class FakeSupabase {
  constructor() {
    this.users = {};                         // email -> uid
    this.tables = { user_data: {}, profiles: {} };
    this.emailsSent = [];
    this.offline = false;                    // set true to simulate no connection
    this._tick = 0;
    // The AI "ask" function. Tests can change these to try different situations.
    this.friendships = [];                   // { a (asked), b (was asked), status }  - mirrors public.friendships
    this.sharedNotes = {};                   // 'uid|Genesis-1' -> { user_id, chapter_key, body, updated_at }
    this.plans = {};                         // code -> { owner, title, description, days }   - mirrors public.reading_plans
    this.planMembers = [];                   // { code, uid, done }                            - mirrors public.plan_members
    this.planComments = [];                  // { id, code, uid, day, body }                   - mirrors public.plan_comments
    this._planSeq = 0;
    this.shares = [];                        // { id, sender, recipient, kind, book, chapter, verse, ref, passage, note, sender_seen, recipient_seen, sender_hidden, recipient_hidden, at } - mirrors public.scripture_shares
    this.shareComments = [];                 // { id, share_id, uid, body, at }               - mirrors public.share_comments
    this._shareSeq = 0;
    this.askCalls = [];                      // every request the app sent to the function
    this.askUsed = {};                       // uid -> questions asked today
    this.askLimit = 15;
    this.askAnswer = q => `This is a stand-in answer to: ${q}\n\n- It would explain the passage\n- and give some context`;
    this.askFail = null;                     // set { status, error } to make the function fail
  }

  _stamp() { return `2026-10-19T12:00:${String(++this._tick).padStart(6, '0')}+00:00`; }
  registerUser(email) { return (this.users[email] = this.users[email] || 'uid-' + email.split('@')[0]); }

  // --- helpers for assertions in tests ---
  cloudState(email) { const r = this.tables.user_data[this.users[email]]; return r ? r.state : null; }
  profile(email) { return this.tables.profiles[this.users[email]] || null; }
  hasAccount(email) { return !!this.users[email]; }

  // --- the fake "ask" function: same rules as the real one (supabase/functions/ask) ---
  _ask(op, uid) {
    const failed = (status, error) => ({ data: null, error: { name: 'FunctionsHttpError', message: 'Edge Function returned a non-2xx status code', context: { status, body: { error } } } });
    if (!uid) return failed(401, 'Please sign in to ask questions.');
    this.askCalls.push(op.body);
    if (this.askFail) return failed(this.askFail.status, this.askFail.error);
    const used = (this.askUsed[uid] = (this.askUsed[uid] || 0) + 1);
    if (used > this.askLimit) return failed(429, `You have used today\u2019s ${this.askLimit} questions. Try again tomorrow.`);
    return { data: { answer: this.askAnswer(op.body.question), remaining: this.askLimit - used }, error: null };
  }

  // --- the friends and shared-notes functions: the SAME rules as supabase/schema.sql, in JavaScript ---
  // If you change a rule in the SQL, change it here too, or the browser tests stop meaning anything.
  _friendsRpc(op, uid) {
    const a = op.args || {};
    const ok = data => ({ data, error: null });
    const fail = message => ({ data: null, error: { message } });
    const name = u => (this.tables.profiles[u] && this.tables.profiles[u].username) || null;
    const findUser = username => {
      const wanted = String(username || '').trim().toLowerCase();
      return Object.keys(this.tables.profiles).find(u => this.tables.profiles[u].username.toLowerCase() === wanted) || null;
    };
    const between = (x, y) => this.friendships.find(f => (f.a === x && f.b === y) || (f.a === y && f.b === x));
    const areFriends = (x, y) => { const f = between(x, y); return !!f && f.status === 'accepted'; };

    switch (op.fn) {
      case 'friend_request': {
        if (!name(uid)) return ok('need_username');
        const other = findUser(a.p_username);
        if (!other) return ok('not_found');
        if (other === uid) return ok('self');
        const existing = between(uid, other);
        if (existing) {
          if (existing.status === 'accepted') return ok('already_friends');
          if (existing.a === uid) return ok('already_requested');
          existing.status = 'accepted';
          return ok('accepted');
        }
        if (this.friendships.filter(f => f.a === uid && f.status === 'pending').length >= 50) return ok('too_many');
        this.friendships.push({ a: uid, b: other, status: 'pending' });
        return ok('sent');
      }
      case 'friend_respond': {
        const other = findUser(a.p_username);
        if (!other) return ok('not_found');
        const row = this.friendships.find(f => f.a === other && f.b === uid && f.status === 'pending');
        if (!row) return ok('not_found');
        if (a.p_accept) row.status = 'accepted';
        else this.friendships = this.friendships.filter(f => f !== row);
        return ok(a.p_accept ? 'accepted' : 'declined');
      }
      case 'friend_remove': {
        const other = findUser(a.p_username);
        if (!other) return ok('not_found');
        const before = this.friendships.length;
        this.friendships = this.friendships.filter(f => !((f.a === uid && f.b === other) || (f.a === other && f.b === uid)));
        return ok(this.friendships.length < before ? 'removed' : 'not_found');
      }
      case 'friends_list':
        return ok(this.friendships.filter(f => f.a === uid || f.b === uid).map(f => ({
          username: name(f.a === uid ? f.b : f.a), status: f.status,
          direction: f.status === 'accepted' ? 'friend' : (f.a === uid ? 'outgoing' : 'incoming')
        })).sort((x, y) => x.username.toLowerCase().localeCompare(y.username.toLowerCase())));
      case 'share_note': {
        if (!name(uid)) return fail('Choose a username first');
        if (!/^[A-Za-z0-9 ]{1,40}-[0-9]{1,3}$/.test(a.p_chapter_key || '')) return fail('new row violates check constraint "shared_notes_key_format"');
        const body = a.p_body == null ? '' : String(a.p_body);
        if (body.length > 20000) return fail('new row violates check constraint "shared_notes_size"');
        this.sharedNotes[uid + '|' + a.p_chapter_key] = { user_id: uid, chapter_key: a.p_chapter_key, body, updated_at: new Date(this._tick++ * 1000 + Date.UTC(2026, 10, 1)).toISOString() };
        this.shareWrites = (this.shareWrites || 0) + 1;
        return ok(null);
      }
      case 'unshare_note':
        delete this.sharedNotes[uid + '|' + a.p_chapter_key];
        return ok(null);
      case 'my_shared_notes':
        return ok(Object.values(this.sharedNotes).filter(n => n.user_id === uid).map(n => ({ chapter_key: n.chapter_key })));
      case 'friends_notes':
        return ok(Object.values(this.sharedNotes)
          .filter(n => n.chapter_key === a.p_chapter_key && areFriends(uid, n.user_id) && n.body.trim() !== '')
          .map(n => ({ username: name(n.user_id), body: n.body, updated_at: n.updated_at }))
          .sort((x, y) => x.username.toLowerCase().localeCompare(y.username.toLowerCase())));
      default:
        return fail('function not found: ' + op.fn);
    }
  }

  // --- sharing scripture and notes with friends: the SAME rules as supabase/schema.sql, in JavaScript ---
  _sharesRpc(op, uid) {
    const a = op.args || {};
    const ok = data => ({ data, error: null });
    const fail = message => ({ data: null, error: { message } });
    const name = u => (this.tables.profiles[u] && this.tables.profiles[u].username) || null;
    const findUser = username => {
      const wanted = String(username || '').trim().toLowerCase();
      return Object.keys(this.tables.profiles).find(u => this.tables.profiles[u].username.toLowerCase() === wanted) || null;
    };
    const friends = (x, y) => this.friendships.some(f => f.status === 'accepted' && ((f.a === x && f.b === y) || (f.a === y && f.b === x)));
    const visible = x => friends(x.sender, x.recipient);
    const mineShare = id => this.shares.find(x => x.id === Number(id) && (x.sender === uid || x.recipient === uid) && visible(x));
    switch (op.fn) {
      case 'share_send': {
        if (!name(uid)) return ok('need_username');
        const other = findUser(a.p_username);
        if (!other || other === uid) return ok('not_found');
        if (!friends(uid, other)) return ok('not_friends');
        if (this.shares.filter(x => x.sender === uid).length >= 200) return ok('too_many');
        const passage = a.p_passage == null ? '' : String(a.p_passage), note = String(a.p_note || '').trim(), ref = String(a.p_ref || '').trim();
        if (!['scripture', 'note'].includes(a.p_kind)) return fail('new row violates check constraint "scripture_shares_kind"');
        if (!/^[A-Za-z0-9 ]{1,40}$/.test(String(a.p_book || '').trim())) return fail('new row violates check constraint "scripture_shares_book"');
        if (!(a.p_chapter >= 1 && a.p_chapter <= 150)) return fail('new row violates check constraint "scripture_shares_chapter"');
        if (!ref || ref.length > 80) return fail('new row violates check constraint "scripture_shares_ref"');
        if (passage.length > 20000) return fail('new row violates check constraint "scripture_shares_passage"');
        if (note.length > 1000) return fail('new row violates check constraint "scripture_shares_note"');
        if (!passage.trim() && !note) return fail('new row violates check constraint "scripture_shares_something"');
        this.shares.push({ id: ++this._shareSeq, sender: uid, recipient: other, kind: a.p_kind, book: String(a.p_book).trim(), chapter: a.p_chapter,
          verse: a.p_verse == null ? null : a.p_verse, ref, passage, note, sender_seen: true, recipient_seen: false,
          sender_hidden: false, recipient_hidden: false, at: this._stamp() });
        return ok('sent');
      }
      case 'shares_inbox':
        return ok(this.shares
          .filter(x => ((x.sender === uid && !x.sender_hidden) || (x.recipient === uid && !x.recipient_hidden)) && visible(x))
          .sort((x, y) => (y.at.localeCompare(x.at)) || y.id - x.id).slice(0, 100)
          .map(x => ({ share_id: x.id, from_user: name(x.sender), to_user: name(x.recipient), mine: x.sender === uid, kind: x.kind,
            book: x.book, chapter: x.chapter, verse: x.verse, ref: x.ref, passage: x.passage, note: x.note,
            unread: x.sender === uid ? !x.sender_seen : !x.recipient_seen, created_at: x.at,
            comment_count: this.shareComments.filter(c => c.share_id === x.id).length })));
      case 'share_mark_seen': {
        const x = this.shares.find(s => s.id === Number(a.p_share_id));
        if (x && x.sender === uid) x.sender_seen = true;
        if (x && x.recipient === uid) x.recipient_seen = true;
        return ok(null);
      }
      case 'share_hide': {
        const x = this.shares.find(s => s.id === Number(a.p_share_id));
        if (x && x.sender === uid) x.sender_hidden = true;
        if (x && x.recipient === uid) x.recipient_hidden = true;
        if (x && x.sender_hidden && x.recipient_hidden) {
          this.shares = this.shares.filter(s => s !== x);
          this.shareComments = this.shareComments.filter(c => c.share_id !== x.id);
        }
        return ok(null);
      }
      case 'share_comments_list':
        if (!mineShare(a.p_share_id)) return ok([]);
        return ok(this.shareComments.filter(c => c.share_id === Number(a.p_share_id))
          .map(c => ({ comment_id: c.id, username: name(c.uid), body: c.body, created_at: c.at, mine: c.uid === uid })));
      case 'share_comment_add': {
        const x = mineShare(a.p_share_id);
        if (!x) return ok('not_found');
        const body = String(a.p_body || '').trim();
        if (!body || body.length > 1000) return fail('new row violates check constraint "share_comments_body"');
        if (this.shareComments.filter(c => c.uid === uid).length >= 300) return ok('too_many');
        this.shareComments.push({ id: ++this._shareSeq, share_id: x.id, uid, body, at: this._stamp() });
        if (x.sender === uid) x.recipient_seen = false; else x.sender_seen = false;
        return ok('added');
      }
      case 'share_comment_delete':
        this.shareComments = this.shareComments.filter(c => !(c.id === Number(a.p_comment_id) && c.uid === uid));
        return ok(null);
      default:
        return fail('function not found: ' + op.fn);
    }
  }

  // --- the shared reading-plan functions: the SAME rules as supabase/schema.sql, in JavaScript ---
  _plansRpc(op, uid) {
    const a = op.args || {};
    const ok = data => ({ data, error: null });
    const name = u => (this.tables.profiles[u] && this.tables.profiles[u].username) || null;
    const member = (code, u) => this.planMembers.find(m => m.code === code && m.uid === u);
    switch (op.fn) {
      case 'plan_share': {
        if (!name(uid)) return ok('need_username');
        if (Object.values(this.plans).filter(p => p.owner === uid).length >= 50) return ok('too_many');
        const code = (++this._planSeq).toString(16).padStart(16, 'a');
        this.plans[code] = { owner: uid, title: String(a.p_title).trim(), description: a.p_description || '', days: a.p_days };
        this.planMembers.push({ code, uid, done: {} });
        return ok(code);
      }
      case 'plan_get': {
        const p = this.plans[a.p_code];
        if (!p) return ok(null);
        return ok({
          code: a.p_code, title: p.title, description: p.description, days: p.days, owner: name(p.owner),
          is_owner: p.owner === uid, is_member: !!member(a.p_code, uid),
          members: this.planMembers.filter(m => m.code === a.p_code).map(m => ({ username: name(m.uid), done: m.done, me: m.uid === uid }))
            .sort((x, y) => x.username.toLowerCase().localeCompare(y.username.toLowerCase()))
        });
      }
      case 'plan_join': {
        if (!name(uid)) return ok('need_username');
        if (!this.plans[a.p_code]) return ok('not_found');
        if (member(a.p_code, uid)) return ok('already');
        if (this.planMembers.filter(m => m.code === a.p_code).length >= 50) return ok('full');
        this.planMembers.push({ code: a.p_code, uid, done: {} });
        return ok('joined');
      }
      case 'plan_leave': {
        const p = this.plans[a.p_code];
        if (p && p.owner === uid) {
          delete this.plans[a.p_code];
          this.planMembers = this.planMembers.filter(m => m.code !== a.p_code);
          this.planComments = this.planComments.filter(c => c.code !== a.p_code);
          return ok('deleted');
        }
        this.planMembers = this.planMembers.filter(m => !(m.code === a.p_code && m.uid === uid));
        return ok('left');
      }
      case 'plan_progress': {
        const m = member(a.p_code, uid);
        if (!m) return ok('not_member');
        m.done = { ...(a.p_done || {}) };
        return ok('saved');
      }
      case 'plan_comments_list':
        if (!member(a.p_code, uid)) return ok([]);
        return ok(this.planComments.filter(c => c.code === a.p_code && c.day === a.p_day)
          .map(c => ({ id: c.id, username: name(c.uid), body: c.body, created_at: '2026-11-30T12:00:00+00:00', mine: c.uid === uid })));
      case 'plan_comment_add': {
        if (!member(a.p_code, uid)) return ok('not_member');
        const body = String(a.p_body || '').trim();
        if (!body || body.length > 500) return { data: null, error: { message: 'new row violates check constraint "plan_comments_body"' } };
        if (this.planComments.filter(c => c.uid === uid).length >= 100) return ok('too_many');
        this.planComments.push({ id: this.planComments.length + 1, code: a.p_code, uid, day: a.p_day, body });
        return ok('added');
      }
      case 'plan_comment_delete':
        this.planComments = this.planComments.filter(c => !(c.id === a.p_id && c.uid === uid));
        return ok(null);
      default:
        return { data: null, error: { message: 'function not found: ' + op.fn } };
    }
  }

  // --- the fake "server" ---
  handle(op) {
    if (this.offline) return { data: null, error: { message: 'TypeError: Failed to fetch' } };
    if (op.kind === 'otp') { this.registerUser(op.email); this.emailsSent.push(op.email); return { error: null }; }
    if (op.kind === 'verify') {
      if (op.token !== '123456') return { error: { message: 'Token has expired or is invalid' } };
      return { error: null, uid: this.users[op.email] };
    }
    const uid = op.uid;
    if (op.kind === 'fn') return this._ask(op, uid);
    if (!uid) return { data: null, error: { message: 'not signed in', code: '42501' } };

    if (op.kind === 'rpc' && op.fn === 'delete_my_account') {
      delete this.tables.user_data[uid]; delete this.tables.profiles[uid];
      this.friendships = this.friendships.filter(f => f.a !== uid && f.b !== uid);
      Object.keys(this.sharedNotes).forEach(k => { if (k.startsWith(uid + '|')) delete this.sharedNotes[k]; });
      Object.keys(this.plans).forEach(c => { if (this.plans[c].owner === uid) delete this.plans[c]; });
      this.planMembers = this.planMembers.filter(m => m.uid !== uid && this.plans[m.code]);
      this.planComments = this.planComments.filter(c => c.uid !== uid && this.plans[c.code]);
      this.shares = this.shares.filter(x => x.sender !== uid && x.recipient !== uid);
      this.shareComments = this.shareComments.filter(c => c.uid !== uid && this.shares.some(x => x.id === c.share_id));
      Object.keys(this.users).forEach(e => { if (this.users[e] === uid) delete this.users[e]; });
      return { data: null, error: null };
    }

    if (op.kind === 'rpc' && op.fn.startsWith('plan_')) return this._plansRpc(op, uid);
    if (op.kind === 'rpc' && SHARE_FNS.includes(op.fn)) return this._sharesRpc(op, uid);
    if (op.kind === 'rpc') return this._friendsRpc(op, uid);

    const table = this.tables[op.table], f = op.filters || {};
    if (f.user_id !== undefined && f.user_id !== uid) return { data: [], error: null };   // row-level security
    switch (op.action) {
      case 'select': { const r = table[uid]; return { data: r ? [{ ...r }] : [], error: null }; }
      case 'insert': {
        if (table[uid]) return { data: null, error: { code: '23505', message: 'duplicate key' } };
        const row = { ...op.values }; if (op.table === 'user_data') row.updated_at = this._stamp();
        table[uid] = row; return { data: [{ ...row }], error: null };
      }
      case 'update': {
        const r = table[uid];
        if (!r || (f.updated_at !== undefined && r.updated_at !== f.updated_at)) return { data: [], error: null };
        Object.assign(r, op.values); r.updated_at = this._stamp(); return { data: [{ ...r }], error: null };
      }
      case 'upsert': {
        const name = op.values.username.toLowerCase();
        for (const [u, r] of Object.entries(table)) if (u !== uid && r.username.toLowerCase() === name) return { data: null, error: { code: '23505', message: 'duplicate username' } };
        table[uid] = { ...op.values }; return { data: [{ ...op.values }], error: null };
      }
      case 'delete': delete table[uid]; return { data: [], error: null };
      default: return { data: null, error: { message: 'unsupported operation' } };
    }
  }

  async install(context) {
    await context.exposeFunction('__fakeSupabase', s => JSON.stringify(this.handle(JSON.parse(s))));
    await context.addInitScript(CLIENT_JS);
  }
}

// Runs inside the page: a tiny supabase-js look-alike that forwards to FakeSupabase.
const CLIENT_JS = `(() => {
  const call = op => window.__fakeSupabase(JSON.stringify(op)).then(JSON.parse);
  const KEY = 'fake-supabase-session';
  window.supabase = { createClient() {
    let session = JSON.parse(localStorage.getItem(KEY) || 'null');
    const listeners = [];
    const emit = (e, s) => listeners.forEach(l => l(e, s));
    const uid = () => session && session.user.id;
    const auth = {
      onAuthStateChange(cb) { listeners.push(cb); setTimeout(() => cb('INITIAL_SESSION', session), 0); return { data: { subscription: { unsubscribe() {} } } }; },
      async signInWithOtp({ email, options }) { window.__lastRedirect = options && options.emailRedirectTo; return call({ kind: 'otp', email }); },
      async verifyOtp({ email, token }) {
        const r = await call({ kind: 'verify', email, token }); if (r.error) return r;
        session = { user: { id: r.uid, email } }; localStorage.setItem(KEY, JSON.stringify(session));
        emit('SIGNED_IN', session); return { data: { session }, error: null };
      },
      async signOut() { session = null; localStorage.removeItem(KEY); emit('SIGNED_OUT', null); return { error: null }; }
    };
    class Query {
      constructor(t) { this.op = { kind: 'q', table: t, filters: {}, uid: null }; }
      select() { if (!this.op.action) this.op.action = 'select'; return this; }
      insert(v) { this.op.action = 'insert'; this.op.values = v; return this; }
      update(v) { this.op.action = 'update'; this.op.values = v; return this; }
      upsert(v) { this.op.action = 'upsert'; this.op.values = v; return this; }
      delete() { this.op.action = 'delete'; return this; }
      eq(c, v) { this.op.filters[c] = v; return this; }
      maybeSingle() { this.mode = 'maybe'; return this; }
      single() { this.mode = 'one'; return this; }
      then(resolve, reject) {
        this.op.uid = uid();
        return call(this.op).then(r => {
          if (r.error) return r;
          let d = r.data; if (this.mode === 'maybe') d = (d && d[0]) || null; if (this.mode === 'one') d = d && d[0];
          return { data: d, error: null };
        }).then(resolve, reject);
      }
    }
    const functions = {
      async invoke(name, opts) {
        const r = await call({ kind: 'fn', name, body: (opts && opts.body) || {}, uid: uid() });
        if (r.error && r.error.context) {                      // mimic supabase-js: the error carries the HTTP response
          const { status, body } = r.error.context;
          r.error.context = { status, json: async () => body };
        }
        return r;
      }
    };
    return { auth, functions, from: t => new Query(t), rpc: (fn, args) => call({ kind: 'rpc', fn, args: args || {}, uid: uid() }) };
  } };
})();`;

module.exports = { FakeSupabase };
