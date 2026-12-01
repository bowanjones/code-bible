// shares.js
// Sending scripture and notes to friends inside the app, and talking about them.
//
//   - Send: a passage you selected (or picked in the Friends tab), or your notes on a chapter,
//     to one or more of your friends, with an optional comment of your own.
//   - Friends tab > "Shared with friends": everything you've sent and been sent, newest first.
//     Each one can be opened in the Bible and has its own comment thread, so the two of you
//     can talk about it. A dot shows anything new (a new share, or a reply).
//   - Only accepted friends can send to each other, and a share disappears for both people if
//     they stop being friends. "Hide" removes one from your own list.
//
// Everything goes through the database functions in supabase/schema.sql (share_send,
// shares_inbox, share_comments_list, ...), which check who is asking and that you're friends.
// The first part of this file is pure and unit-tested in tests/unit/shares.test.js.

const Shares = (() => {
  const MAX_NOTE = 1000;          // your comment when sending
  const MAX_COMMENT = 1000;       // each reply
  const MAX_PASSAGE = 20000;

  // ---------- pure helpers ----------
  function sendMessage(code, username) {
    const who = '@' + username;
    switch (code) {
      case 'sent': return { kind: 'ok', text: `Sent to ${who}.` };
      case 'not_friends': return { kind: 'bad', text: `You and ${who} aren’t friends any more, so it wasn’t sent.` };
      case 'not_found': return { kind: 'bad', text: `Couldn’t find ${who}.` };
      case 'need_username': return { kind: 'bad', text: 'Choose a username first (Settings, Account), so your friends know who it’s from.' };
      case 'too_many': return { kind: 'bad', text: 'You’ve shared a lot today. Try again tomorrow.' };
      default: return { kind: 'bad', text: 'Something went wrong. Please try again.' };
    }
  }

  // "just now", "5 min ago", "3 h ago", "yesterday", "Nov 28"
  function timeLabel(iso, now) {
    const t = Date.parse(iso);
    if (!Number.isFinite(t)) return '';
    const mins = Math.floor(((now || Date.now()) - t) / 60000);
    if (mins < 1) return 'just now';
    if (mins < 60) return `${mins} min ago`;
    if (mins < 60 * 24) return `${Math.floor(mins / 60)} h ago`;
    if (mins < 60 * 48) return 'yesterday';
    return new Date(t).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
  }

  // Make sure a share is something the database will accept. Returns an error message or null.
  function problemWith(item, note) {
    if (!item || !item.book || !(item.chapter >= 1)) return 'Nothing to share.';
    if (!String(item.passage || '').trim() && !String(note || '').trim()) return 'Nothing to share.';
    if (String(item.passage || '').length > MAX_PASSAGE) return 'That’s too long to send. Try sharing part of it.';
    if (String(note || '').length > MAX_NOTE) return `Keep your comment under ${MAX_NOTE.toLocaleString('en-US')} characters.`;
    return null;
  }

  // "Genesis 1" -> { book: 'Genesis', chapter: 1 } ("1 Samuel 3" works too).
  function parseChapterTitle(title) {
    const m = String(title || '').trim().match(/^(.+?)\s+(\d{1,3})$/);
    return m ? { book: m[1], chapter: Number(m[2]) } : null;
  }

  const unreadCount = rows => (Array.isArray(rows) ? rows : []).filter(r => r && r.unread).length;

  // ---------- account calls ----------
  const state = { inbox: null, open: {} };
  const signedIn = () => typeof Cloud !== 'undefined' && !!Cloud && Cloud.isSignedIn();
  const hasUsername = () => !!(typeof Cloud !== 'undefined' && Cloud && Cloud.profile && Cloud.profile.username);
  const rpc = async (name, args) => {
    const { data, error } = await Cloud.client.rpc(name, args || {});
    if (error) throw error;
    return data;
  };
  const errorText = e => (typeof Friends !== 'undefined' ? Friends.errorMessage(e) : 'Something went wrong. Please try again.');
  const esc = s => Bible.escapeHtml(String(s == null ? '' : s));

  async function send(username, item, note) {
    const code = await rpc('share_send', {
      p_username: username, p_kind: item.kind || 'scripture', p_book: item.book, p_chapter: item.chapter,
      p_verse: item.verse || null, p_ref: String(item.ref || `${item.book} ${item.chapter}`).slice(0, 80),
      p_passage: String(item.passage || ''), p_note: String(note || '').trim()
    });
    return sendMessage(code, username);
  }

  async function loadInbox() {
    const rows = await rpc('shares_inbox');
    state.inbox = Array.isArray(rows) ? rows : [];
    updateBadge();
    return state.inbox;
  }

  // The dot on the Friends tab: anything new waiting.
  function updateBadge() {
    const n = signedIn() ? unreadCount(state.inbox) : 0;
    document.querySelectorAll('.bottom-nav [data-tab="friends"]').forEach(btn => {
      btn.classList.toggle('has-news', n > 0);
      btn.setAttribute('aria-label', n ? `Friends, ${n} new` : 'Friends');
    });
  }

  async function refreshBadge() {
    if (!signedIn() || !hasUsername()) { state.inbox = null; updateBadge(); return; }
    try { await loadInbox(); } catch (e) { /* offline: try again later */ }
  }

  function reset() { state.inbox = null; state.open = {}; updateBadge(); }

  // ---------- sending: pick friends, add a comment ----------
  // item: { kind: 'scripture' | 'note', book, chapter, verse?, ref, passage }
  async function openComposer(item) {
    const goFriends = '<button type="button" class="secondary-btn" id="shGoFriends">Go to Friends</button>';
    const frame = (inner) => Celebrate.overlay(`
      <p class="celebrate-eyebrow">Send to a friend</p>
      <h2 class="celebrate-title" style="font-size:22px;">${esc(item.ref)}</h2>
      ${inner}
      <button type="button" class="link-btn sc-close" data-close>Close</button>`, { className: 'share-compose' });
    const bindGo = () => {
      const b = document.getElementById('shGoFriends');
      if (b) b.onclick = () => { Celebrate.close(); if (typeof showTab === 'function') showTab('friends'); };
    };
    if (!signedIn() || !hasUsername()) {
      frame(`<p class="celebrate-sub">${signedIn() ? 'Choose a username first (Settings, Account), so your friends know who it’s from.' : 'Sign in and add a friend to send them scripture and notes inside the app.'}</p>${goFriends}`);
      bindGo();
      return;
    }
    frame('<p class="celebrate-sub">Loading your friends&hellip;</p>');
    let list;
    try { list = await Friends.refreshList(); }
    catch (e) { frame(`<p class="study-error">${esc(errorText(e))}</p>`); return; }
    if (!document.querySelector('#celebrateOverlay .share-compose')) return;       // closed meanwhile
    if (!list.friends.length) {
      frame(`<p class="celebrate-sub">Add a friend first. Ask them for their username and send a request in the Friends tab.</p>${goFriends}`);
      bindGo();
      return;
    }
    const preview = item.kind === 'note'
      ? `<div class="sh-preview nf-preview">${NoteFormat.toHtml(String(item.passage).slice(0, 600))}${item.passage.length > 600 ? '<p class="hint">&hellip;</p>' : ''}</div>`
      : `<blockquote class="celebrate-verse sh-quote">&ldquo;${esc(String(item.passage).slice(0, 600))}${item.passage.length > 600 ? '&hellip;' : ''}&rdquo;</blockquote>`;
    frame(`
      ${preview}
      <p class="sc-label">To</p>
      <div class="sh-friends">${list.friends.map(n => `<button type="button" class="chip" data-to="${esc(n)}" aria-pressed="false">@${esc(n)}</button>`).join('')}</div>
      <p class="sc-label" style="margin-top:12px;">Add a comment <span style="font-weight:400; text-transform:none; letter-spacing:0;">(optional)</span></p>
      <textarea id="shComment" class="sh-comment" maxlength="${MAX_NOTE}" placeholder="What stood out to you?"></textarea>
      <p class="hint sh-status" id="shStatus" style="margin:6px 0 0;"></p>
      <button type="button" class="primary-btn" id="shSendBtn" disabled>Send</button>`);
    const root = document.getElementById('celebrateOverlay');
    const sendBtn = root.querySelector('#shSendBtn'), status = root.querySelector('#shStatus');
    const chosen = () => Array.from(root.querySelectorAll('[data-to].active')).map(b => b.dataset.to);
    const sync = () => {
      const n = chosen().length;
      sendBtn.disabled = !n;
      sendBtn.textContent = n > 1 ? `Send to ${n} friends` : n ? `Send to @${chosen()[0]}` : 'Send';
    };
    root.querySelectorAll('[data-to]').forEach(b => {
      b.onclick = () => { b.classList.toggle('active'); b.setAttribute('aria-pressed', b.classList.contains('active') ? 'true' : 'false'); sync(); };
    });
    if (list.friends.length === 1) root.querySelector('[data-to]').click();
    sendBtn.onclick = async () => {
      const note = root.querySelector('#shComment').value;
      const problem = problemWith(item, note);
      if (problem) { status.textContent = problem; status.style.color = 'var(--bad)'; return; }
      sendBtn.disabled = true;
      const results = [];
      for (const name of chosen()) {
        try { results.push(await send(name, item, note)); }
        catch (e) { results.push({ kind: 'bad', text: errorText(e) }); }
      }
      const bad = results.filter(r => r.kind === 'bad');
      if (bad.length) { status.textContent = bad.map(r => r.text).join(' '); status.style.color = 'var(--bad)'; sendBtn.disabled = false; return; }
      Celebrate.close();
      toast(chosen().length > 1 ? `Sent to ${chosen().length} friends.` : results[0].text);
      state.inbox = null;
    };
  }

  // ---------- the Friends tab: what's been shared ----------
  async function renderInbox(container) {
    if (!container) return;
    container.innerHTML = '';
    const section = container.closest('.settings-section');
    if (!signedIn() || !hasUsername()) { if (section) section.style.display = 'none'; return; }
    if (section) section.style.display = '';
    container.innerHTML = '<p class="hint" style="margin-top:0;">Loading&hellip;</p>';
    let rows;
    try { rows = await loadInbox(); }
    catch (e) { container.innerHTML = `<p class="study-error">${esc(errorText(e))}</p>`; return; }
    container.innerHTML = '';
    if (!rows.length) {
      container.innerHTML = `<p class="hint" style="margin-top:0;">Nothing shared yet. Select a verse while you read and tap <strong>Share</strong>, or use &ldquo;Send to a friend&rdquo; below, to send scripture to a friend. Your notes can be sent from <strong>PDF &amp; share</strong> on any chapter.</p>`;
      return;
    }
    rows.forEach(r => container.appendChild(card(r, container)));
  }

  function card(r, container) {
    const el = document.createElement('div');
    el.className = 'sh-card' + (r.unread ? ' unread' : '');
    el.dataset.share = r.share_id;
    const who = r.mine ? `You &rarr; <strong>@${esc(r.to_user)}</strong>` : `<strong>@${esc(r.from_user)}</strong> sent you`;
    const body = r.kind === 'note'
      ? `<div class="sh-note nf-preview">${NoteFormat.toHtml(r.passage)}</div>`
      : (r.passage ? `<blockquote class="sh-quote">&ldquo;${esc(r.passage)}&rdquo;</blockquote>` : '');
    el.innerHTML = `
      <div class="sh-head">
        <span class="sh-who">${r.unread ? '<span class="sh-dot" aria-label="New"></span>' : ''}${who}</span>
        <span class="sh-time">${esc(timeLabel(r.created_at))}</span>
      </div>
      <p class="sh-ref">${r.kind === 'note' ? '&#128221; ' : ''}${esc(r.ref)}</p>
      ${body}
      ${r.note ? `<p class="sh-says"><span>${r.mine ? 'You' : '@' + esc(r.from_user)}:</span> ${esc(r.note)}</p>` : ''}
      <div class="sh-actions">
        <button type="button" class="secondary-btn" data-act="thread" aria-expanded="false">${Number(r.comment_count) ? `Comments (${Number(r.comment_count)})` : 'Comment'}</button>
        <button type="button" class="secondary-btn" data-act="open">Open in Bible</button>
        <button type="button" class="link-btn" data-act="hide">Hide</button>
      </div>
      <div class="sh-thread" hidden></div>`;
    const thread = el.querySelector('.sh-thread');
    const toggle = el.querySelector('[data-act="thread"]');
    toggle.onclick = () => {
      const show = thread.hidden;
      thread.hidden = !show;
      toggle.setAttribute('aria-expanded', String(show));
      state.open[r.share_id] = show;
      if (show) loadThread(r, thread, el);
    };
    el.querySelector('[data-act="open"]').onclick = () => {
      markSeen(r, el);
      if (typeof openVerse === 'function') openVerse(r.book, r.chapter, r.kind === 'note' ? null : r.verse);
    };
    el.querySelector('[data-act="hide"]').onclick = async () => {
      if (!confirm('Hide this from your list? (It stays for the other person until they hide it too.)')) return;
      try { await rpc('share_hide', { p_share_id: r.share_id }); el.remove(); state.inbox = (state.inbox || []).filter(x => x.share_id !== r.share_id); updateBadge(); }
      catch (e) { toast(errorText(e)); }
    };
    if (state.open[r.share_id]) { thread.hidden = false; toggle.setAttribute('aria-expanded', 'true'); loadThread(r, thread, el); }
    return el;
  }

  function markSeen(r, el) {
    if (!r.unread) return;
    r.unread = false;
    el.classList.remove('unread');
    const dot = el.querySelector('.sh-dot');
    if (dot) dot.remove();
    updateBadge();
    rpc('share_mark_seen', { p_share_id: r.share_id }).catch(() => {});
  }

  async function loadThread(r, box, cardEl) {
    markSeen(r, cardEl);
    box.innerHTML = '<p class="hint" style="margin:0;">Loading&hellip;</p>';
    let comments;
    try { comments = await rpc('share_comments_list', { p_share_id: r.share_id }); }
    catch (e) { box.innerHTML = `<p class="study-error">${esc(errorText(e))}</p>`; return; }
    box.innerHTML = `
      <div class="sh-comments">${(comments || []).map(c => `
        <div class="sh-c${c.mine ? ' mine' : ''}">
          <div class="sh-c-head"><strong>${c.mine ? 'You' : '@' + esc(c.username)}</strong><span>${esc(timeLabel(c.created_at))}</span>
            ${c.mine ? `<button type="button" class="link-btn sh-c-del" data-del="${c.comment_id}" aria-label="Delete your comment">Delete</button>` : ''}</div>
          <p>${esc(c.body)}</p>
        </div>`).join('') || '<p class="hint" style="margin:0;">No comments yet. Start the conversation.</p>'}</div>
      <div class="sh-reply">
        <textarea class="sh-reply-text" maxlength="${MAX_COMMENT}" placeholder="Write a comment&hellip;" rows="2"></textarea>
        <button type="button" class="primary-btn sh-reply-btn">Post</button>
      </div>
      <p class="hint sh-reply-status" style="margin:4px 0 0;"></p>`;
    const text = box.querySelector('.sh-reply-text'), post = box.querySelector('.sh-reply-btn'), status = box.querySelector('.sh-reply-status');
    post.onclick = async () => {
      const body = text.value.trim();
      if (!body) return;
      post.disabled = true;
      try {
        const code = await rpc('share_comment_add', { p_share_id: r.share_id, p_body: body });
        if (code !== 'added') { status.textContent = code === 'too_many' ? 'You’ve commented a lot today. Try again tomorrow.' : 'This share is no longer available.'; post.disabled = false; return; }
        r.comment_count = Number(r.comment_count || 0) + 1;
        cardEl.querySelector('[data-act="thread"]').textContent = `Comments (${r.comment_count})`;
        loadThread(r, box, cardEl);
      } catch (e) { status.textContent = errorText(e); post.disabled = false; }
    };
    text.onkeydown = e => { if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); post.click(); } };
    box.querySelectorAll('[data-del]').forEach(b => {
      b.onclick = async () => {
        try { await rpc('share_comment_delete', { p_comment_id: Number(b.dataset.del) }); r.comment_count = Math.max(0, Number(r.comment_count) - 1); loadThread(r, box, cardEl); }
        catch (e) { toast(errorText(e)); }
      };
    });
  }

  function init() {
    document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') refreshBadge(); });
    setTimeout(refreshBadge, 1500);
  }

  return {
    MAX_NOTE, MAX_COMMENT, sendMessage, timeLabel, problemWith, parseChapterTitle, unreadCount,
    state, send, loadInbox, refreshBadge, updateBadge, reset, openComposer, renderInbox, init
  };
})();

if (typeof module !== 'undefined' && module.exports) module.exports = { Shares };
