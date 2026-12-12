// feedback.js
// The Feedback button (top of every screen, and Settings). Messages go to the `feedback` table in
// Supabase through one small function (supabase/schema.sql); no account needed. Read them in
// Supabase > Table Editor > feedback.
//
// A message that can't be sent (no connection, or the table isn't set up yet) is kept on the
// device and sent the next time the app opens, so nothing anyone writes is lost.

const FEEDBACK_KEY = 'code-bible-feedback-waiting';

const Feedback = {
  KINDS: [['idea', 'An idea'], ['problem', 'Something’s wrong'], ['other', 'Something else']],

  waiting() { try { return JSON.parse(localStorage.getItem(FEEDBACK_KEY)) || []; } catch (e) { return []; } },
  keep(list) { try { if (list.length) localStorage.setItem(FEEDBACK_KEY, JSON.stringify(list.slice(-20))); else localStorage.removeItem(FEEDBACK_KEY); } catch (e) { /* storage full */ } },

  // Where the reader was, so "this button doesn't work" makes sense.
  context() {
    const view = document.querySelector('.view.active'), reading = view && view.id === 'view-detail' ? ` ${nav.book} ${nav.chapter}` : '';
    return `${view ? view.id.replace('view-', '') : '?'}${reading} | ${Bible.activeVersion()} | ${window.innerWidth}x${window.innerHeight} | ${navigator.userAgent}`.slice(0, 500);
  },

  // Resolves to 'sent' or 'too_many'; throws when it couldn't be delivered.
  async post(m) {
    const token = typeof Cloud !== 'undefined' && Cloud.session && Cloud.session.access_token;
    const r = await fetch(`${CLOUD_URL}/rest/v1/rpc/feedback_send`, {
      method: 'POST',
      headers: Object.assign({ 'Content-Type': 'application/json', apikey: CLOUD_KEY }, token ? { Authorization: `Bearer ${token}` } : {}),
      body: JSON.stringify({ p_kind: m.kind, p_body: m.body, p_contact: m.contact, p_context: m.context })
    });
    if (!r.ok) throw new Error(`HTTP ${r.status}`);
    return r.json();
  },

  async sendWaiting() {
    const list = this.waiting();
    while (list.length) {
      try { if (await this.post(list[0]) !== 'sent') return; } catch (e) { return; }
      list.shift();
      this.keep(list);
    }
  },

  open() {
    const context = this.context();
    let kind = 'idea';
    const sheet = openSheet('feedbackSheet', 'Send feedback', `<h2 class="serif nb-title">Send feedback</h2>
      <p class="hint" style="margin-top:0;">An idea, a problem, or what you like. It goes straight to the person who makes Code Bible.</p>
      <div class="segmented" id="fbKinds" role="group" aria-label="What kind of feedback">${this.KINDS.map(([k, label]) => `<button type="button" class="seg-btn${k === kind ? ' active' : ''}" data-kind="${k}" aria-pressed="${k === kind}">${label}</button>`).join('')}</div>
      <label class="field-label" for="fbBody" style="margin-top:14px;">Your message</label>
      <textarea id="fbBody" maxlength="2000" style="min-height:130px;"></textarea>
      <label class="field-label" for="fbContact" style="margin-top:10px;">Email or phone, if you’d like a reply (optional)</label>
      <input type="text" class="search" id="fbContact" maxlength="200" autocomplete="email">
      <p class="hint">Sent with it: the screen you’re on, your Bible version and your kind of device${typeof Cloud !== 'undefined' && Cloud.isSignedIn && Cloud.isSignedIn() ? ', and your account' : ''}. Not your notes.</p>
      <div class="nb-actions"><button type="button" class="primary-btn" id="fbSend" disabled>Send</button></div>
      <p class="hint" id="fbStatus" role="status"></p>`);
    const $f = s => sheet.el.querySelector(s);
    sheet.el.querySelectorAll('[data-kind]').forEach(b => {
      b.onclick = () => { kind = b.dataset.kind; sheet.el.querySelectorAll('[data-kind]').forEach(x => { x.classList.toggle('active', x === b); x.setAttribute('aria-pressed', String(x === b)); }); };
    });
    $f('#fbBody').oninput = e => { $f('#fbSend').disabled = !e.target.value.trim(); };
    $f('#fbSend').onclick = async () => {
      const m = { kind, body: $f('#fbBody').value.trim(), contact: $f('#fbContact').value.trim(), context };
      $f('#fbSend').disabled = true;
      $f('#fbStatus').textContent = 'Sending…';
      let result;
      try { result = await this.post(m); } catch (e) { result = 'kept'; }
      if (result === 'sent') { sheet.close(true); toast('Thank you! Your feedback was sent.'); return; }
      this.keep(this.waiting().concat(m));
      sheet.close(true);
      toast('Saved on this device. It will send the next time you open the app with a connection.');
    };
    $f('#fbBody').focus();
  }
};
