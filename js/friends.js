// friends.js
// Real friends, and choosing who can read your notes.
//
//   - Friends: connect with someone by their username. They have to accept. Friends see only your
//     username, never your email.
//   - Notes are PRIVATE by default. For any chapter you can switch the note to "Friends": your
//     friends can then read it (they can't change it), and it stays in step with what you type.
//     Switching back to "Private" removes the shared copy.
//   - "Friends' notes" shows what your friends have shared for the chapter you are reading,
//     including beside the reading in the side-by-side layout.
//
// All of this goes through small functions in the database (supabase/schema.sql) that check who is
// asking and whether you are friends. The browser never reads those tables directly.
//
// The first half of this file is pure (messages, grouping), unit-tested in tests/unit/friends.test.js.

const Friends = (() => {
  const USERNAME_RE = /^[A-Za-z0-9_]{3,20}$/;
  const MAX_SHARED_NOTE = 20000;
  const PUSH_DELAY_MS = 1200;

  // ---------- pure helpers ----------
  const chapterKey = (book, chapter) => `${book}-${chapter}`;

  // What to tell the reader after sending a request. kind: 'ok' | 'bad'
  function requestMessage(code, username) {
    const who = username ? `@${username}` : 'them';
    switch (code) {
      case 'sent': return { kind: 'ok', text: `Request sent to ${who}. They need to accept it.` };
      case 'accepted': return { kind: 'ok', text: `You and ${who} are now friends.` };
      case 'already_friends': return { kind: 'ok', text: `You and ${who} are already friends.` };
      case 'already_requested': return { kind: 'ok', text: `You already sent ${who} a request. Waiting for them to accept.` };
      case 'not_found': return { kind: 'bad', text: `No one has the username ${who}. Check the spelling, or ask them for it.` };
      case 'self': return { kind: 'bad', text: 'That\u2019s your own username.' };
      case 'need_username': return { kind: 'bad', text: 'Choose your own username first (Settings, Account), so your friends can see who you are.' };
      case 'too_many': return { kind: 'bad', text: 'You have a lot of requests waiting. Wait for some to be answered first.' };
      default: return { kind: 'bad', text: 'Something went wrong. Please try again.' };
    }
  }

  // Rows from friends_list() -> three groups of usernames.
  function groupList(rows) {
    const out = { friends: [], incoming: [], outgoing: [] };
    (Array.isArray(rows) ? rows : []).forEach(r => {
      if (!r || typeof r.username !== 'string') return;
      if (r.direction === 'friend') out.friends.push(r.username);
      else if (r.direction === 'incoming') out.incoming.push(r.username);
      else if (r.direction === 'outgoing') out.outgoing.push(r.username);
    });
    return out;
  }

  // Why someone can't share yet (or null if they can).
  function sharingProblem(signedIn, hasUsername) {
    if (!signedIn) return 'Sign in (Settings, Account) to share notes with friends. Until then your notes stay private on this device.';
    if (!hasUsername) return 'Choose a username (Settings, Account) so your friends can see who wrote the note.';
    return null;
  }

  // A calm message for whatever went wrong talking to the account.
  function errorMessage(error) {
    const text = String((error && (error.message || error)) || '');
    if (/shared_notes_size|too long|20000/i.test(text)) return `This note is too long to share (over ${MAX_SHARED_NOTE.toLocaleString('en-US')} characters).`;
    if (/Choose a username first/i.test(text)) return sharingProblem(true, false);
    if (/Not signed in|JWT|401/i.test(text)) return 'Please sign in again.';
    if (/fetch|network|Failed to send/i.test(text)) return 'Couldn\u2019t reach your account. Check your connection and try again.';
    return 'Something went wrong. Please try again in a moment.';
  }

  function updatedLabel(iso, now) {
    const t = Date.parse(iso);
    if (!Number.isFinite(t)) return '';
    const days = Math.floor(((now || Date.now()) - t) / 86400000);
    if (days <= 0) return 'Updated today';
    if (days === 1) return 'Updated yesterday';
    if (days < 7) return `Updated ${days} days ago`;
    return 'Updated ' + new Date(t).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
  }

  // ---------- state and account calls ----------
  const state = { list: null, shared: null, timers: {}, texts: {} };
  const esc = s => Bible.escapeHtml(String(s == null ? '' : s));
  const el = (tag, props, ...kids) => {
    const n = document.createElement(tag);
    Object.entries(props || {}).forEach(([k, v]) => {
      if (k === 'text') n.textContent = v;
      else if (k === 'class') n.className = v;
      else if (k.startsWith('on')) n[k] = v;
      else n.setAttribute(k, v);
    });
    kids.forEach(kid => { if (kid) n.appendChild(typeof kid === 'string' ? document.createTextNode(kid) : kid); });
    return n;
  };

  const signedIn = () => typeof Cloud !== 'undefined' && !!Cloud && Cloud.isSignedIn();
  const hasUsername = () => !!(typeof Cloud !== 'undefined' && Cloud && Cloud.profile && Cloud.profile.username);
  const rpc = async (name, args) => {
    const { data, error } = await Cloud.client.rpc(name, args || {});
    if (error) throw error;
    return data;
  };

  async function refreshList() { state.list = groupList(await rpc('friends_list')); return state.list; }

  async function refreshShared() {
    const rows = await rpc('my_shared_notes');
    state.shared = new Set((Array.isArray(rows) ? rows : []).map(r => r.chapter_key));
    return state.shared;
  }

  async function sendRequest(username) {
    const code = await rpc('friend_request', { p_username: username });
    return requestMessage(code, username);
  }
  const respond = (username, accept) => rpc('friend_respond', { p_username: username, p_accept: !!accept });
  const removeFriend = username => rpc('friend_remove', { p_username: username });

  // Turn sharing on or off for one chapter. Returns { ok: true } or { ok: false, message }.
  async function setSharing(book, chapter, on, text) {
    const problem = sharingProblem(signedIn(), hasUsername());
    if (problem) return { ok: false, message: problem };
    const key = chapterKey(book, chapter);
    try {
      if (on) {
        if (String(text || '').length > MAX_SHARED_NOTE) return { ok: false, message: errorMessage('too long') };
        await rpc('share_note', { p_chapter_key: key, p_body: String(text || '') });
        (state.shared = state.shared || new Set()).add(key);
      } else {
        clearTimeout(state.timers[key]);
        await rpc('unshare_note', { p_chapter_key: key });
        if (state.shared) state.shared.delete(key);
      }
      return { ok: true };
    } catch (e) {
      return { ok: false, message: errorMessage(e) };
    }
  }

  // Called whenever a chapter note is saved. If that chapter is shared, the shared copy follows.
  function noteChanged(book, chapter, text) {
    if (!signedIn() || !state.shared) return;
    const key = chapterKey(book, chapter);
    if (!state.shared.has(key)) return;
    state.texts[key] = String(text || '');
    clearTimeout(state.timers[key]);
    state.timers[key] = setTimeout(() => pushNow(key), PUSH_DELAY_MS);
  }

  async function pushNow(key) {
    clearTimeout(state.timers[key]);
    if (!signedIn() || !state.shared || !state.shared.has(key) || state.texts[key] === undefined) return;
    try {
      await rpc('share_note', { p_chapter_key: key, p_body: state.texts[key].slice(0, MAX_SHARED_NOTE) });
      setStatus(key, '');
    } catch (e) {
      setStatus(key, 'Couldn\u2019t update the shared copy yet. It will try again when you next type.');
    }
  }
  const flush = () => Object.keys(state.timers).forEach(key => { if (state.texts[key] !== undefined && state.shared && state.shared.has(key)) pushNow(key); });

  function setStatus(key, text) {
    document.querySelectorAll(`.nf-share[data-key="${key.replace(/"/g, '')}"] .nf-share-status`).forEach(n => { n.textContent = text; });
  }

  // ---------- the Private / Friends switch above a chapter's notes ----------
  function mountSharing(container, book, chapter, getText) {
    const key = chapterKey(book, chapter);
    container.className = 'nf-share';
    container.dataset.key = key;

    const draw = () => {
      container.innerHTML = '';
      const problem = sharingProblem(signedIn(), hasUsername());
      const shared = !!(state.shared && state.shared.has(key));
      const loading = signedIn() && hasUsername() && state.shared === null;
      const privateBtn = el('button', { type: 'button', class: 'seg-btn' + (!shared ? ' active' : ''), 'data-vis': 'private', 'aria-pressed': String(!shared), text: 'Private' });
      const friendsBtn = el('button', { type: 'button', class: 'seg-btn' + (shared ? ' active' : ''), 'data-vis': 'friends', 'aria-pressed': String(shared), text: 'Friends' });
      if (loading) { privateBtn.disabled = true; friendsBtn.disabled = true; }
      const status = el('p', { class: 'hint nf-share-status', style: 'margin:6px 0 0;' });

      privateBtn.onclick = async () => {
        if (!shared) return;
        const r = await setSharing(book, chapter, false);
        if (!r.ok) { status.textContent = r.message; status.style.color = 'var(--bad)'; return; }
        draw();
      };
      friendsBtn.onclick = async () => {
        if (shared) return;
        if (problem) { status.textContent = problem; status.style.color = 'var(--bad)'; return; }
        if (!confirm(`Let your friends read your notes for ${book} ${chapter}? They can read them but not change them, and you can switch back to Private any time.`)) return;
        friendsBtn.disabled = true;
        const r = await setSharing(book, chapter, true, getText());
        if (!r.ok) { friendsBtn.disabled = false; status.textContent = r.message; status.style.color = 'var(--bad)'; return; }
        draw();
      };

      container.append(
        el('div', { class: 'nf-share-row' },
          el('span', { class: 'nf-share-label', text: 'Who can read this chapter\u2019s notes' }),
          el('div', { class: 'segmented nf-share-seg' }, privateBtn, friendsBtn)),
        status
      );
      status.textContent = shared
        ? 'Friends can read this note, but not change it. Switch to Private to hide it.'
        : (problem && !shared ? problem : 'Only you can see this note.');
    };

    draw();
    if (signedIn() && hasUsername() && state.shared === null) {
      refreshShared().then(draw).catch(() => { state.shared = new Set(); draw(); });
    }
  }

  // ---------- what friends have shared for this chapter ----------
  async function renderNotes(container, book, chapter) {
    container.innerHTML = '';
    const key = chapterKey(book, chapter);
    if (!signedIn()) { container.append(el('p', { class: 'hint', text: 'Sign in (Settings, Account) to see what your friends share, and to add friends.' })); return; }
    container.append(el('p', { class: 'hint', text: 'Loading\u2026' }));
    let rows, list;
    try {
      [rows, list] = await Promise.all([rpc('friends_notes', { p_chapter_key: key }), refreshList()]);
    } catch (e) {
      container.innerHTML = '';
      container.append(el('p', { class: 'study-error', text: errorMessage(e) }));
      return;
    }
    container.innerHTML = '';
    const refresh = el('button', { type: 'button', class: 'secondary-btn nf-refresh', text: 'Refresh', style: 'width:auto; padding:6px 14px; margin:0 0 10px;' });
    refresh.onclick = () => renderNotes(container, book, chapter);
    container.append(refresh);
    if (!rows || !rows.length) {
      container.append(el('p', { class: 'hint', text: list.friends.length
        ? `None of your friends have shared notes on ${book} ${chapter} yet.`
        : 'You haven\u2019t added any friends yet. Add some in the Friends tab, and when they share a note on this chapter it will appear here.' }));
      return;
    }
    rows.forEach(r => {
      const card = el('div', { class: 'fn-card' });
      card.innerHTML = `<div class="fn-head"><strong>@${esc(r.username)}</strong><span>${esc(updatedLabel(r.updated_at))}</span></div>
        <div class="fn-body nf-preview">${NoteFormat.toHtml(r.body)}</div>`;
      container.append(card);
    });
  }

  // ---------- the Friends tab ----------
  async function renderTab(container) {
    container.innerHTML = '';
    const toSettings = () => el('button', { type: 'button', class: 'secondary-btn', id: 'friendsSignIn', text: 'Go to Settings, Account', style: 'width:auto; padding:10px 16px;', onclick: () => { if (typeof showTab === 'function') showTab('settings'); } });
    if (!signedIn()) {
      container.append(el('p', { class: 'hint', style: 'margin-top:0;', text: 'Sign in to connect with friends by username and, if you choose, share notes with them.' }), toSettings());
      return;
    }
    if (!hasUsername()) {
      container.append(el('p', { class: 'hint', style: 'margin-top:0;', text: sharingProblem(true, false) }), toSettings());
      return;
    }
    const msg = el('p', { class: 'hint', id: 'friendMsg', style: 'margin:8px 0 0;' });
    const setMsg = m => { msg.textContent = m ? m.text : ''; msg.style.color = m && m.kind === 'bad' ? 'var(--bad)' : 'var(--good)'; };
    const input = el('input', { type: 'text', id: 'friendUsername', placeholder: 'Their username', maxlength: '20', autocomplete: 'off' });
    const send = el('button', { type: 'button', class: 'primary-btn', id: 'friendSendBtn', text: 'Send request', style: 'width:auto; margin:0; padding:10px 16px;' });
    const listBox = el('div', { id: 'friendLists' });

    const draw = () => {
      listBox.innerHTML = '';
      const g = state.list || { friends: [], incoming: [], outgoing: [] };
      const section = (title, names, buttons) => {
        if (!names.length) return;
        listBox.append(el('h3', { class: 'study-h', text: title }));
        names.forEach(name => {
          const row = el('div', { class: 'friend-card', 'data-friend': name }, el('div', { class: 'fc-name', text: '@' + name }));
          const actions = el('div', { style: 'display:flex; gap:8px;' });
          buttons(name).forEach(b => actions.append(b));
          row.append(actions);
          listBox.append(row);
        });
      };
      const btn = (text, fn, cls) => el('button', { type: 'button', class: cls || 'secondary-btn', text, style: 'width:auto; margin:0; padding:6px 12px;', onclick: fn });
      const act = async (fn, okText) => {
        try { await fn(); await refreshList(); setMsg(okText ? { kind: 'ok', text: okText } : null); }
        catch (e) { setMsg({ kind: 'bad', text: errorMessage(e) }); }
        draw();
      };
      section('Requests for you', g.incoming, name => [
        btn('Accept', () => act(() => respond(name, true), `You and @${name} are now friends.`), 'primary-btn'),
        btn('Decline', () => act(() => respond(name, false)))
      ]);
      section('Your friends', g.friends, name => [
        btn('Remove', () => { if (confirm(`Remove @${name} from your friends? They will no longer see the notes you share.`)) act(() => removeFriend(name), `Removed @${name}.`); })
      ]);
      section('Waiting for them to accept', g.outgoing, name => [btn('Cancel', () => act(() => removeFriend(name), 'Request cancelled.'))]);
      if (!g.friends.length && !g.incoming.length && !g.outgoing.length) {
        listBox.append(el('p', { class: 'hint', text: 'No friends yet. Ask a friend for their username and send them a request.' }));
      }
    };

    send.onclick = async () => {
      const name = input.value.trim().replace(/^@/, '');
      if (!USERNAME_RE.test(name)) { setMsg({ kind: 'bad', text: 'Usernames are 3 to 20 letters, numbers or underscores.' }); return; }
      send.disabled = true;
      try { setMsg(await sendRequest(name)); input.value = ''; await refreshList(); }
      catch (e) { setMsg({ kind: 'bad', text: errorMessage(e) }); }
      send.disabled = false;
      draw();
    };
    input.onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); send.click(); } };

    container.append(
      el('p', { class: 'hint', style: 'margin-top:0;', text: 'Your notes are private unless you choose otherwise. Friends only ever see your username, and only the chapters you share. They can read your shared notes but never change them.' }),
      el('div', { class: 'study-search' }, input, send),
      msg, listBox
    );
    try { await refreshList(); } catch (e) { setMsg({ kind: 'bad', text: errorMessage(e) }); }
    draw();
  }

  // Forget everything cached (used when someone signs out).
  function reset() { Object.values(state.timers).forEach(clearTimeout); state.list = null; state.shared = null; state.timers = {}; state.texts = {}; }

  function init() {
    if (typeof Storage !== 'undefined') Storage.onNotesChanged = noteChanged;
    document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') flush(); });
  }

  return {
    USERNAME_RE, MAX_SHARED_NOTE, PUSH_DELAY_MS,
    chapterKey, requestMessage, groupList, sharingProblem, errorMessage, updatedLabel,
    state, refreshList, refreshShared, sendRequest, respond, removeFriend, setSharing, noteChanged, flush, pushNow,
    mountSharing, renderNotes, renderTab, reset, init
  };
})();

if (typeof module !== 'undefined' && module.exports) module.exports = { Friends };
