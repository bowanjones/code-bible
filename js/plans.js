// plans.js
// Reading plans: a list of days, each with a few chapters to read.
//
//   - Start one from a ready-made plan (the Bible in a year, the Gospels in 30 days, ...) or a
//     topical study (Peace when you're anxious, Who is Jesus?, ...), build one by picking
//     books and a number of days, or put it together day by day.
//   - Plans live in Storage.state.plans (on this device, synced to your account like your notes).
//     Progress is gentle: "today" is simply the next day you haven't done, and the plan says how
//     far ahead or behind the calendar you are, without making a fuss about it.
//   - Do a plan with others: sharing makes a LINK. Anyone signed in with the link can join; the
//     members see each other's progress and can comment on each day. That part goes through the
//     database functions in supabase/schema.sql (plan_share, plan_get, ...).
//
// The first half of this file is pure (plan building, progress), unit-tested in tests/unit/plans.test.js.

// ---------------------------------------------------------------- ready-made plans
const PLAN_TEMPLATES = [
  { id: 'bible-year', title: 'The Bible in a year', description: 'Every chapter, Genesis to Revelation, in 365 days: about 3 or 4 chapters a day.', books: 'all', days: 365 },
  { id: 'nt-90', title: 'The New Testament in 90 days', description: 'Matthew to Revelation in three months: about 3 chapters a day.', books: 'Matthew..Revelation', days: 90 },
  { id: 'gospels-30', title: 'The Gospels in 30 days', description: 'Matthew, Mark, Luke and John: the life of Jesus, about 3 chapters a day.', books: 'Matthew..John', days: 30 },
  { id: 'psalms-30', title: 'Psalms in a month', description: 'All 150 psalms, 5 a day.', books: 'Psalms', days: 30 },
  { id: 'proverbs-31', title: 'Proverbs in a month', description: 'One chapter of wisdom for each day of the month.', books: 'Proverbs', days: 31 },
  { id: 'paul-30', title: 'Paul’s letters in 30 days', description: 'Romans to Philemon: about 3 chapters a day.', books: 'Romans..Philemon', days: 30 },
  { id: 'genesis-25', title: 'Genesis in 25 days', description: 'Creation to Joseph, 2 chapters a day.', books: 'Genesis', days: 25 }
];

// ---------------------------------------------------------------- topical studies
// Each day: [book, chapter] and a short focus for what to look for.
const TOPICAL_STUDIES = [
  { id: 'peace', title: 'Peace when you’re anxious', description: 'Seven days with what God says to a worried heart.', days: [
    [['Philippians', 4], 'Verses 6-7: prayer, thanksgiving, and the peace that keeps your heart.'],
    [['Matthew', 6], 'Verses 25-34: the birds, the lilies, and seeking first the kingdom.'],
    [['Psalms', 23], 'The Lord as shepherd, even in the darkest valley.'],
    [['Isaiah', 26], 'Verse 3: perfect peace for the mind that is stayed on God.'],
    [['John', 14], 'Verse 27: the peace Jesus leaves with his friends.'],
    [['1 Peter', 5], 'Verse 7: casting all your care on him, because he cares for you.'],
    [['Psalms', 46], 'Verse 10: be still, and know that I am God.']] },
  { id: 'jesus', title: 'Who is Jesus?', description: 'Seven of the “I am” sayings in John’s Gospel.', days: [
    [['John', 1], 'The Word who was with God, and became flesh.'],
    [['John', 6], 'I am the bread of life.'],
    [['John', 8], 'I am the light of the world.'],
    [['John', 10], 'I am the door, and the good shepherd.'],
    [['John', 11], 'I am the resurrection, and the life.'],
    [['John', 14], 'I am the way, the truth, and the life.'],
    [['John', 15], 'I am the true vine.']] },
  { id: 'prayer', title: 'Learning to pray', description: 'Seven days of prayers and teaching about prayer.', days: [
    [['Matthew', 6], 'Verses 5-15: the Lord’s Prayer.'],
    [['Luke', 11], 'Ask, seek, knock.'],
    [['Luke', 18], 'The widow who kept asking, and the humble prayer.'],
    [['Psalms', 51], 'David’s prayer after he had sinned.'],
    [['Daniel', 6], 'Praying as he always did, lions or no lions.'],
    [['John', 17], 'Jesus prays for his friends, and for you.'],
    [['James', 5], 'The prayer of faith, and praying for one another.']] },
  { id: 'forgiveness', title: 'Forgiveness', description: 'Six days on being forgiven, and forgiving others.', days: [
    [['Luke', 15], 'The lost sheep, the lost coin, and the father who ran.'],
    [['Psalms', 32], 'The relief of confessing.'],
    [['Matthew', 18], 'Seventy times seven, and the servant who would not forgive.'],
    [['Genesis', 50], 'Joseph forgives his brothers.'],
    [['Colossians', 3], 'Verse 13: forgive as Christ forgave you.'],
    [['1 John', 1], 'Verse 9: if we confess, he is faithful to forgive.']] },
  { id: 'courage', title: 'Courage', description: 'Six days for when you need to be strong.', days: [
    [['Joshua', 1], 'Be strong and of a good courage.'],
    [['Deuteronomy', 31], 'He will not fail thee, nor forsake thee.'],
    [['Psalms', 27], 'The Lord is my light and my salvation; whom shall I fear?'],
    [['Isaiah', 41], 'Verse 10: fear thou not; for I am with thee.'],
    [['Daniel', 3], 'Three friends in the furnace, and a fourth with them.'],
    [['2 Timothy', 1], 'Verse 7: not a spirit of fear, but of power, love and a sound mind.']] },
  { id: 'love', title: 'Love', description: 'Six days on God’s love, and loving others.', days: [
    [['1 Corinthians', 13], 'What love is, and what it is not.'],
    [['1 John', 4], 'God is love; we love because he first loved us.'],
    [['John', 15], 'Greater love has no one than this.'],
    [['Romans', 8], 'Nothing can separate us from the love of God.'],
    [['Luke', 10], 'The good Samaritan: who is my neighbour?'],
    [['Ruth', 1], 'Ruth’s loyal love: where you go, I will go.']] },
  { id: 'hope', title: 'Hope in hard times', description: 'Seven days for seasons of grief, waiting or struggle.', days: [
    [['Lamentations', 3], 'His mercies are new every morning.'],
    [['Psalms', 42], 'Why art thou cast down, O my soul? Hope in God.'],
    [['Job', 19], 'I know that my redeemer liveth.'],
    [['Romans', 5], 'Suffering, perseverance, character, and hope.'],
    [['2 Corinthians', 4], 'Treasure in jars of clay; we do not lose heart.'],
    [['Habakkuk', 3], 'Though the fig tree does not blossom, yet I will rejoice.'],
    [['Revelation', 21], 'God will wipe away every tear.']] }
];

const Plans = {
  TEMPLATES: PLAN_TEMPLATES,
  STUDIES: TOPICAL_STUDIES,
  DAY_PRESETS: [7, 14, 30, 60, 90, 180, 365],

  // Every chapter of the given books, in Bible order, as [book, chapter].
  chaptersOf(books) {
    const list = [];
    BOOKS.forEach(([b, n]) => { if (books.includes(b)) for (let c = 1; c <= n; c++) list.push([b, c]); });
    return list;
  },
  // 'all', a single book, or 'From..To' (a run of books in Bible order).
  booksFrom(spec) {
    const names = BOOKS.map(b => b[0]);
    if (spec === 'all') return names;
    const [a, b] = spec.split('..');
    return b ? names.slice(names.indexOf(a), names.indexOf(b) + 1) : [a];
  },

  // Spread chapters as evenly as possible over a number of days (never an empty day).
  spread(chapters, days) {
    const n = chapters.length, d = Math.max(1, Math.min(days, n));
    return Array.from({ length: d }, (_, i) => ({ c: chapters.slice(Math.floor(i * n / d), Math.floor((i + 1) * n / d)) }));
  },

  // New plan objects. A plan: { id, title, description, days: [{ c: [[book, ch], ...], f?: focus }],
  // source, startDate, done: { dayIndex: 'YYYY-MM-DD' }, shared: { code, owner } | null, updatedAt }.
  make(title, description, days, source, now) {
    const t = Date.now();
    return {
      id: 'p' + t.toString(36) + Math.floor(Math.random() * 1e6).toString(36),
      title: String(title || 'My plan').trim().slice(0, 80) || 'My plan',
      description: String(description || '').slice(0, 300),
      days, source: source || 'custom', startDate: Habits.dayKey(now), done: {}, shared: null,
      createdAt: t, updatedAt: t
    };
  },
  fromTemplate(id, now) {
    const t = PLAN_TEMPLATES.find(x => x.id === id);
    return t && this.make(t.title, t.description, this.spread(this.chaptersOf(this.booksFrom(t.books)), t.days), 'template:' + id, now);
  },
  fromStudy(id, now) {
    const s = TOPICAL_STUDIES.find(x => x.id === id);
    return s && this.make(s.title, s.description, s.days.map(([c, f]) => ({ c: [c], f })), 'study:' + id, now);
  },
  fromBooks(books, days, title, now) {
    const list = BOOKS.map(b => b[0]).filter(b => books.includes(b));
    const name = title || `${list.length === 1 ? list[0] : list.length + ' books'} in ${days} day${days === 1 ? '' : 's'}`;
    return this.make(name, list.join(', '), this.spread(this.chaptersOf(list), days), 'books', now);
  },

  // "Genesis 1-3", "Ruth 4; 1 Samuel 1-2".
  label(day) {
    const parts = [];
    (day.c || []).forEach(([b, c]) => {
      const last = parts[parts.length - 1];
      if (last && last.b === b && last.to === c - 1) last.to = c;
      else parts.push({ b, from: c, to: c });
    });
    return parts.map(p => `${p.b} ${p.from}${p.to > p.from ? '–' + p.to : ''}`).join('; ');
  },

  // Where you are: the next day not done, how many are done, and how that compares with the
  // calendar (day 1 on the start date). behind > 0 means behind, < 0 means ahead.
  status(plan, now) {
    const total = plan.days.length;
    const doneCount = Object.keys(plan.done || {}).filter(k => Number(k) < total).length;
    let next = 0;
    while (next < total && plan.done && plan.done[next]) next++;
    const elapsed = Math.round((Habits.keyToDate(Habits.dayKey(now)) - Habits.keyToDate(plan.startDate)) / 86400000);
    const expected = Math.min(total, elapsed + 1);
    return { total, doneCount, next: next < total ? next : null, finished: doneCount >= total, behind: expected - doneCount, fraction: total ? doneCount / total : 0 };
  },
  statusText(st) {
    if (st.finished) return 'Finished. Well done!';
    if (st.behind > 1) return `${st.behind} days behind the calendar. Pick up wherever you are.`;
    if (st.behind < 0) return `${-st.behind} day${st.behind === -1 ? '' : 's'} ahead.`;
    return 'On track.';
  },

  // Plans as a list, newest first, without the ones removed.
  list(state) {
    return Object.values((state && state.plans) || {}).filter(p => p && !p.removed).sort((a, b) => b.createdAt - a.createdAt);
  },
  // The plan to show on the Story home: the most recently active one that isn't finished.
  current(state) {
    return this.list(state).filter(p => !this.status(p).finished).sort((a, b) => b.updatedAt - a.updatedAt)[0] || null;
  },

  // ------------------------------------------------------------ changes (saved through Storage)
  add(plan) {
    (Storage.state.plans || (Storage.state.plans = {}))[plan.id] = plan;
    Storage.save();
    return plan;
  },
  markDay(planId, i, done) {
    const p = Storage.state.plans[planId];
    if (!p) return;
    if (done) p.done[i] = Habits.dayKey(); else delete p.done[i];
    p.updatedAt = Date.now();
    Storage.save();
    if (p.shared) this.pushProgress(p);
  },
  // Removing keeps a small marker so another device's copy doesn't bring the plan back.
  remove(planId) {
    const p = Storage.state.plans[planId];
    if (!p) return;
    Storage.state.plans[planId] = { id: p.id, removed: true, createdAt: p.createdAt, updatedAt: Date.now() };
    Storage.save();
  },

  // ------------------------------------------------------------ doing a plan with others
  signedInWithName() { return !!(typeof Cloud !== 'undefined' && Cloud && Cloud.isSignedIn() && Cloud.profile && Cloud.profile.username); },
  async rpc(name, args) {
    const { data, error } = await Cloud.client.rpc(name, args || {});
    if (error) throw new Error(error.message || String(error));
    return data;
  },
  shareUrl(code) { return (typeof appUrl === 'function' ? appUrl() : '') + '?plan=' + code; },

  async share(planId) {
    const p = Storage.state.plans[planId];
    const code = await this.rpc('plan_share', { p_title: p.title, p_description: p.description || '', p_days: p.days });
    if (code === 'need_username' || code === 'too_many') return code;
    p.shared = { code, owner: true };
    p.updatedAt = Date.now();
    Storage.save();
    await this.pushProgress(p);
    return 'shared';
  },
  async pushProgress(p) {
    if (!p.shared || !this.signedInWithName()) return;
    try { await this.rpc('plan_progress', { p_code: p.shared.code, p_done: p.done }); } catch (e) { /* offline: sent next time */ }
  },
  // Join from a link: makes your own copy of the plan, tied to the shared one.
  async join(code) {
    const info = await this.rpc('plan_get', { p_code: code });
    if (!info) return { result: 'not_found' };
    const r = info.is_member ? 'already' : await this.rpc('plan_join', { p_code: code });
    if (r !== 'joined' && r !== 'already') return { result: r };
    let mine = this.list(Storage.state).find(p => p.shared && p.shared.code === code);
    if (!mine) {
      mine = this.make(info.title, info.description, info.days, 'shared', undefined);
      mine.shared = { code, owner: !!info.is_owner, by: info.owner };
      const me = (info.members || []).find(m => m.me);
      if (me && me.done) mine.done = Object.assign({}, me.done);
      this.add(mine);
    }
    return { result: 'joined', plan: mine };
  },
  async leave(planId) {
    const p = Storage.state.plans[planId];
    if (p && p.shared) await this.rpc('plan_leave', { p_code: p.shared.code });
    if (p) { p.shared = null; p.updatedAt = Date.now(); Storage.save(); }
  }
};

// ---------------------------------------------------------------- the Plans screen (Library > Plans)
const PlansUI = {
  view: { mode: 'list', planId: null, openDay: null, picked: [], days: 30, manual: [] },

  render() {
    const el = document.getElementById('hubPlans');
    if (!el) return;
    const v = this.view;
    if (v.mode === 'plan' && Storage.state.plans && Storage.state.plans[v.planId] && !Storage.state.plans[v.planId].removed) return this.renderPlan(el, Storage.state.plans[v.planId]);
    if (v.mode === 'books') return this.renderBooksBuilder(el);
    if (v.mode === 'manual') return this.renderManualBuilder(el);
    v.mode = 'list';
    this.renderList(el);
  },
  go(mode, extra) { Object.assign(this.view, { mode }, extra || {}); this.render(); window.scrollTo(0, 0); },

  renderList(el) {
    const mine = Plans.list(Storage.state);
    const card = p => {
      const st = Plans.status(p);
      return `<button type="button" class="plan-card" data-plan="${p.id}">
        ${progressRing(st.fraction, 34, `${st.doneCount} of ${st.total} days done`)}
        <span class="plan-card-text"><b>${escapeText(p.title)}</b>
          <span>${st.finished ? 'Finished' : `Day ${(st.next || 0) + 1} of ${st.total}`}${p.shared ? ' · with others' : ''}</span></span>
        <span aria-hidden="true">›</span></button>`;
    };
    el.innerHTML = `
      ${this.pendingJoinHtml()}
      ${mine.length ? `<p class="section-heading">Your plans</p><div class="plan-list">${mine.map(card).join('')}</div>` : `<p class="hint">Pick a plan to read along with, or make your own. You can do it by yourself, or share it and read it with others.</p>`}
      <p class="section-heading">Make your own</p>
      <div class="plan-make">
        <button type="button" class="secondary-btn" data-make="books">Pick books and days</button>
        <button type="button" class="secondary-btn" data-make="manual">Build it day by day</button>
      </div>
      <p class="section-heading">Topical studies</p>
      <div class="plan-list">${TOPICAL_STUDIES.map(s => `<button type="button" class="plan-card plan-template" data-study="${s.id}">
        <span class="plan-card-text"><b>${escapeText(s.title)}</b><span>${s.days.length} days · ${escapeText(s.description)}</span></span><span aria-hidden="true">+</span></button>`).join('')}</div>
      <p class="section-heading">Read through</p>
      <div class="plan-list">${PLAN_TEMPLATES.map(t => `<button type="button" class="plan-card plan-template" data-template="${t.id}">
        <span class="plan-card-text"><b>${escapeText(t.title)}</b><span>${escapeText(t.description)}</span></span><span aria-hidden="true">+</span></button>`).join('')}</div>`;
    el.querySelectorAll('[data-plan]').forEach(b => { b.onclick = () => this.go('plan', { planId: b.dataset.plan, openDay: null }); });
    el.querySelectorAll('[data-template]').forEach(b => { b.onclick = () => this.start(Plans.fromTemplate(b.dataset.template)); });
    el.querySelectorAll('[data-study]').forEach(b => { b.onclick = () => this.start(Plans.fromStudy(b.dataset.study)); });
    el.querySelectorAll('[data-make]').forEach(b => { b.onclick = () => this.go(b.dataset.make, b.dataset.make === 'manual' ? { manual: [{ c: [] }] } : { picked: [] }); });
    this.wirePendingJoin(el);
  },
  start(plan) {
    Plans.add(plan);
    toast(`Started “${plan.title}”.`);
    this.go('plan', { planId: plan.id, openDay: null });
  },

  renderPlan(el, p) {
    const st = Plans.status(p);
    const day = (d, i) => {
      const done = !!p.done[i];
      const open = this.view.openDay === i;
      return `<div class="plan-day${done ? ' done' : ''}${i === st.next ? ' next' : ''}" data-day="${i}">
        <button type="button" class="plan-check${done ? ' on' : ''}" data-toggle="${i}" aria-label="Day ${i + 1} ${done ? 'done' : 'not done'}">${done ? '&#10003;' : ''}</button>
        <div class="plan-day-main">
          <button type="button" class="plan-day-head" data-open="${i}"><b>Day ${i + 1}</b> <span>${escapeText(Plans.label(d))}</span></button>
          ${d.f ? `<p class="plan-focus">${escapeText(d.f)}</p>` : ''}
          ${open || i === st.next ? `<div class="plan-chapters">${d.c.map(([b, c]) => `<button type="button" class="chip" data-read="${escapeText(b)}|${c}">${escapeText(b)} ${c}${Storage.state.progress[Storage.key(b, c)] ? ' ✓' : ''}</button>`).join('')}</div>` : ''}
          ${open && p.shared ? `<div class="plan-comments" id="planComments"><p class="hint">Loading comments…</p></div>` : ''}
        </div></div>`;
    };
    el.innerHTML = `
      <button type="button" class="back-btn" data-back>&lsaquo; All plans</button>
      <div class="plan-head">
        ${progressRing(st.fraction, 52, `${st.doneCount} of ${st.total} days done`)}
        <div><h2 class="serif" style="margin:0;">${escapeText(p.title)}</h2>
          <p class="hint" style="margin:4px 0 0;">${st.doneCount} of ${st.total} days · ${escapeText(Plans.statusText(st))}</p></div>
      </div>
      ${p.description ? `<p class="plan-desc">${escapeText(p.description)}</p>` : ''}
      <div class="plan-together" id="planTogether">${this.togetherHtml(p)}</div>
      <div class="plan-days">${p.days.map(day).join('')}</div>
      <div class="plan-foot"><button type="button" class="secondary-btn" data-remove>Remove this plan</button></div>`;
    el.querySelector('[data-back]').onclick = () => this.go('list');
    el.querySelectorAll('[data-toggle]').forEach(b => {
      b.onclick = () => {
        const i = Number(b.dataset.toggle), was = !!p.done[i];
        Plans.markDay(p.id, i, !was);
        if (!was && Plans.status(p).finished) { Celebrate.overlay(`<p class="celebrate-eyebrow">Plan complete</p><h2 class="celebrate-title">You finished “${escapeText(p.title)}”!</h2><p class="celebrate-sub">${p.days.length} days of reading. That’s a habit worth keeping.</p><div class="celebrate-actions"><button type="button" class="primary-btn" data-close>Done</button></div>`); Celebrate.effect('month'); }
        this.render();
      };
    });
    el.querySelectorAll('[data-open]').forEach(b => { b.onclick = () => { const i = Number(b.dataset.open); this.view.openDay = this.view.openDay === i ? null : i; this.render(); }; });
    el.querySelectorAll('[data-read]').forEach(b => { b.onclick = () => { const [bk, c] = b.dataset.read.split('|'); goToChapterTab(bk, Number(c), 'scripture'); }; });
    el.querySelector('[data-remove]').onclick = async () => {
      if (!confirmRemove(p)) return;
      if (p.shared) { try { await Plans.leave(p.id); } catch (e) { /* removing locally anyway */ } }
      Plans.remove(p.id);
      this.go('list');
    };
    this.wireTogether(el, p);
    if (this.view.openDay !== null && p.shared) this.loadComments(p, this.view.openDay);
  },

  togetherHtml(p) {
    if (!p.shared) {
      return `<p class="hint" style="margin:0 0 8px;">Read this plan with others: share a link, and you’ll see each other’s progress and can comment on each day.</p>
        <button type="button" class="secondary-btn" data-share-plan>Read it with others</button>`;
    }
    return `<div class="plan-share-row"><span class="hint" style="margin:0;">${p.shared.owner ? 'Shared by you' : `Shared by @${escapeText(p.shared.by || 'a friend')}`}</span>
        <button type="button" class="secondary-btn" data-copy-link>Copy invite link</button></div>
      <div id="planMembers" class="plan-members"><p class="hint">Loading who’s reading…</p></div>`;
  },
  wireTogether(el, p) {
    const share = el.querySelector('[data-share-plan]');
    if (share) share.onclick = async () => {
      if (!Plans.signedInWithName()) { toast('Sign in and choose a username first (Settings, Account), so others can see who you are.'); return; }
      share.disabled = true;
      try {
        const r = await Plans.share(p.id);
        if (r === 'need_username') toast('Choose a username first (Settings, Account).');
        else if (r === 'too_many') toast('You’ve shared a lot of plans. Remove one you’re not using first.');
        this.render();
        if (r === 'shared') this.copyLink(p);
      } catch (e) { toast('Couldn’t share it right now. Check your connection and try again.'); share.disabled = false; }
    };
    const copy = el.querySelector('[data-copy-link]');
    if (copy) copy.onclick = () => this.copyLink(p);
    if (p.shared) this.loadMembers(p);
  },
  copyLink(p) {
    const url = Plans.shareUrl(p.shared.code);
    const text = `Read “${p.title}” with me on Code Bible`;
    if (navigator.share) { navigator.share({ title: 'Code Bible', text, url }).catch(() => {}); return; }
    (navigator.clipboard ? navigator.clipboard.writeText(url) : Promise.reject()).then(
      () => toast('Invite link copied. Send it to whoever you’d like to read with.'), () => toast(url));
  },
  async loadMembers(p) {
    const box = document.getElementById('planMembers');
    if (!box) return;
    if (!Plans.signedInWithName()) { box.innerHTML = '<p class="hint">Sign in to see who’s reading with you.</p>'; return; }
    try {
      const info = await Plans.rpc('plan_get', { p_code: p.shared.code });
      if (!info) { box.innerHTML = '<p class="hint">This plan isn’t shared any more.</p>'; return; }
      const total = p.days.length;
      box.innerHTML = (info.members || []).map(m => {
        const n = Object.keys(m.done || {}).filter(k => Number(k) < total).length;
        return `<div class="plan-member" data-member="${escapeText(m.username)}">${progressRing(n / total, 26, `${m.username}: ${n} of ${total} days`)}
          <span><b>${m.me ? 'You' : '@' + escapeText(m.username)}</b> <span class="hint">${n} of ${total} days</span></span></div>`;
      }).join('') || '<p class="hint">No one else has joined yet. Send them the link.</p>';
    } catch (e) { box.innerHTML = '<p class="hint">Couldn’t load who’s reading. Check your connection.</p>'; }
  },
  async loadComments(p, day) {
    const box = document.getElementById('planComments');
    if (!box) return;
    if (!Plans.signedInWithName()) { box.innerHTML = '<p class="hint">Sign in to see and add comments.</p>'; return; }
    try {
      const rows = await Plans.rpc('plan_comments_list', { p_code: p.shared.code, p_day: day });
      box.innerHTML = `${(rows || []).map(c => `<div class="plan-comment"><b>${c.mine ? 'You' : '@' + escapeText(c.username)}</b> ${escapeText(c.body)}
          ${c.mine ? `<button type="button" class="link-btn" data-del-comment="${c.id}">Delete</button>` : ''}</div>`).join('') || '<p class="hint">No comments on this day yet.</p>'}
        <div class="plan-comment-form"><input type="text" maxlength="500" placeholder="Share a thought on this day’s reading" aria-label="Comment" id="planCommentInput">
          <button type="button" class="primary-btn" id="planCommentBtn">Post</button></div>`;
      box.querySelector('#planCommentBtn').onclick = async () => {
        const body = box.querySelector('#planCommentInput').value.trim();
        if (!body) return;
        const r = await Plans.rpc('plan_comment_add', { p_code: p.shared.code, p_day: day, p_body: body });
        if (r === 'too_many') toast('That’s a lot of comments today. Try again tomorrow.');
        this.loadComments(p, day);
      };
      box.querySelectorAll('[data-del-comment]').forEach(b => {
        b.onclick = async () => { await Plans.rpc('plan_comment_delete', { p_id: Number(b.dataset.delComment) }); this.loadComments(p, day); };
      });
    } catch (e) { box.innerHTML = '<p class="hint">Couldn’t load comments. Check your connection.</p>'; }
  },

  // ---- Pick books and a number of days
  renderBooksBuilder(el) {
    const v = this.view;
    const chapters = Plans.chaptersOf(v.picked).length;
    const perDay = chapters ? (chapters / Math.min(v.days, chapters)) : 0;
    el.innerHTML = `
      <button type="button" class="back-btn" data-back>&lsaquo; All plans</button>
      <h2 class="serif">Pick books and days</h2>
      <p class="hint">Tap the books to read. Tap a section name to pick all of it.</p>
      ${BOOK_SECTIONS.map(sec => `<p class="book-group-heading"><button type="button" class="link-btn" data-section="${sec.id}">${escapeText(sec.name)}</button></p>
        <div class="section-chips">${sec.books.map(b => `<button type="button" class="chip${v.picked.includes(b) ? ' active' : ''}" data-book="${escapeText(b)}">${escapeText(b)}</button>`).join('')}</div>`).join('')}
      <p class="section-heading" style="margin-top:18px;">Over how many days?</p>
      <div class="section-chips">${Plans.DAY_PRESETS.map(d => `<button type="button" class="chip${v.days === d ? ' active' : ''}" data-days="${d}">${d === 365 ? 'A year' : d + ' days'}</button>`).join('')}</div>
      <label class="reminder-row">Or exactly <input type="number" id="planDays" min="1" max="400" value="${v.days}" style="width:90px;"> days</label>
      <label class="reminder-row">Name <input type="text" id="planTitle" maxlength="80" placeholder="Optional" style="flex:1;"></label>
      <p class="reminder-summary">${chapters ? `${chapters} chapters, about ${perDay < 1.05 ? 1 : perDay.toFixed(1).replace(/\.0$/, '')} a day.` : 'Pick at least one book.'}</p>
      <button type="button" class="primary-btn" id="planCreateBtn"${chapters ? '' : ' disabled'}>Start this plan</button>`;
    el.querySelector('[data-back]').onclick = () => this.go('list');
    el.querySelectorAll('[data-book]').forEach(b => { b.onclick = () => { const k = b.dataset.book; v.picked = v.picked.includes(k) ? v.picked.filter(x => x !== k) : v.picked.concat(k); this.render(); }; });
    el.querySelectorAll('[data-section]').forEach(b => {
      b.onclick = () => {
        const sec = BOOK_SECTIONS.find(s => s.id === b.dataset.section);
        const all = sec.books.every(x => v.picked.includes(x));
        v.picked = all ? v.picked.filter(x => !sec.books.includes(x)) : [...new Set(v.picked.concat(sec.books))];
        this.render();
      };
    });
    el.querySelectorAll('[data-days]').forEach(b => { b.onclick = () => { v.days = Number(b.dataset.days); this.render(); }; });
    el.querySelector('#planDays').onchange = e => { v.days = Math.min(400, Math.max(1, Number(e.target.value) || 1)); this.render(); };
    el.querySelector('#planCreateBtn').onclick = () => this.start(Plans.fromBooks(v.picked, v.days, el.querySelector('#planTitle').value.trim()));
  },

  // ---- Day by day
  renderManualBuilder(el) {
    const v = this.view;
    const bookOptions = BOOKS.map(([b]) => `<option>${escapeText(b)}</option>`).join('');
    el.innerHTML = `
      <button type="button" class="back-btn" data-back>&lsaquo; All plans</button>
      <h2 class="serif">Build it day by day</h2>
      <label class="reminder-row">Name <input type="text" id="planTitle" maxlength="80" value="${escapeText(v.title || '')}" placeholder="My reading plan" style="flex:1;"></label>
      <div class="manual-days">${v.manual.map((d, i) => `<div class="manual-day" data-mday="${i}">
        <p><b>Day ${i + 1}</b> <span class="hint">${d.c.length ? escapeText(Plans.label(d)) : 'Nothing yet'}</span>
          ${v.manual.length > 1 ? `<button type="button" class="link-btn" data-rm-day="${i}">Remove day</button>` : ''}</p>
        <div class="manual-add"><select data-book-sel aria-label="Book">${bookOptions}</select>
          <input type="number" min="1" value="1" data-from aria-label="From chapter" style="width:64px;"> to
          <input type="number" min="1" value="1" data-to aria-label="To chapter" style="width:64px;">
          <button type="button" class="secondary-btn" data-add>Add</button>
          ${d.c.length ? '<button type="button" class="link-btn" data-clear>Clear</button>' : ''}</div></div>`).join('')}</div>
      <button type="button" class="secondary-btn" id="manualAddDay">Add another day</button>
      <button type="button" class="primary-btn" id="manualSave" style="margin-top:12px;"${v.manual.some(d => d.c.length) ? '' : ' disabled'}>Start this plan</button>`;
    el.querySelector('[data-back]').onclick = () => this.go('list');
    el.querySelector('#planTitle').oninput = e => { v.title = e.target.value; };
    el.querySelectorAll('[data-mday]').forEach(row => {
      const i = Number(row.dataset.mday);
      const sel = row.querySelector('[data-book-sel]');
      if (v.lastBook) sel.value = v.lastBook;
      row.querySelector('[data-add]').onclick = () => {
        const book = sel.value, max = (BOOKS.find(b => b[0] === book) || [book, 1])[1];
        let from = Math.min(max, Math.max(1, Number(row.querySelector('[data-from]').value) || 1));
        let to = Math.min(max, Math.max(1, Number(row.querySelector('[data-to]').value) || from));
        if (to < from) [from, to] = [to, from];
        for (let c = from; c <= to; c++) v.manual[i].c.push([book, c]);
        v.lastBook = book;
        this.render();
      };
      const clear = row.querySelector('[data-clear]');
      if (clear) clear.onclick = () => { v.manual[i].c = []; this.render(); };
      const rm = row.querySelector('[data-rm-day]');
      if (rm) rm.onclick = () => { v.manual.splice(i, 1); this.render(); };
    });
    el.querySelector('#manualAddDay').onclick = () => { v.manual.push({ c: [] }); this.render(); };
    el.querySelector('#manualSave').onclick = () => {
      const days = v.manual.filter(d => d.c.length);
      this.start(Plans.make(v.title || 'My reading plan', '', days, 'manual'));
      v.title = '';
    };
  },

  // ---- Joining from a link (?plan=CODE)
  pendingJoinHtml() {
    const code = this.pendingCode();
    if (!code) return '';
    if (!Plans.signedInWithName()) {
      return `<div class="plan-invite"><b>You’ve been invited to read a plan together.</b>
        <p class="hint">Sign in and choose a username (Settings, Account) to join. The invite will wait here.</p>
        <button type="button" class="secondary-btn" data-signin>Sign in</button></div>`;
    }
    return `<div class="plan-invite" id="planInvite"><b>You’ve been invited to read a plan together.</b>
      <p class="hint" id="planInviteInfo">Loading the plan…</p>
      <div class="celebrate-actions" style="justify-content:flex-start;"><button type="button" class="primary-btn" data-join>Join</button><button type="button" class="secondary-btn" data-dismiss>Not now</button></div></div>`;
  },
  wirePendingJoin(el) {
    const code = this.pendingCode();
    if (!code) return;
    const signin = el.querySelector('[data-signin]');
    if (signin) signin.onclick = () => openSettingsSection('accountSection');
    const join = el.querySelector('[data-join]');
    if (!join) return;
    Plans.rpc('plan_get', { p_code: code }).then(info => {
      const box = document.getElementById('planInviteInfo');
      if (box) box.textContent = info ? `“${info.title}” from @${info.owner}: ${info.days.length} days, ${(info.members || []).length} reading.` : 'This invite link doesn’t work any more.';
      if (!info) join.disabled = true;
    }).catch(() => {});
    join.onclick = async () => {
      join.disabled = true;
      try {
        const r = await Plans.join(code);
        if (r.result === 'joined') { this.clearPending(); this.go('plan', { planId: r.plan.id, openDay: null }); toast('You’re in. Happy reading!'); return; }
        toast(r.result === 'full' ? 'That plan is full.' : r.result === 'need_username' ? 'Choose a username first (Settings, Account).' : 'That invite link doesn’t work any more.');
        if (r.result === 'not_found') { this.clearPending(); this.render(); }
      } catch (e) { toast('Couldn’t join right now. Check your connection and try again.'); }
      join.disabled = false;
    };
    el.querySelector('[data-dismiss]').onclick = () => { this.clearPending(); this.render(); };
  },
  pendingCode() { try { return localStorage.getItem('pendingPlanInvite'); } catch (e) { return null; } },
  clearPending() { try { localStorage.removeItem('pendingPlanInvite'); } catch (e) { /* ignore */ } },
  // Called at start-up: remembers an invite in the address (?plan=CODE) and opens Plans.
  takeInviteFromUrl() {
    try {
      const url = new URL(location.href);
      const code = url.searchParams.get('plan');
      if (!code || !/^[a-f0-9]{16}$/.test(code)) return false;
      localStorage.setItem('pendingPlanInvite', code);
      url.searchParams.delete('plan');
      history.replaceState(null, '', url.pathname + url.search + url.hash);
      return true;
    } catch (e) { return false; }
  }
};

function confirmRemove(p) {
  try { return window.confirm(`Remove “${p.title}”?${p.shared && p.shared.owner ? ' It will stop being shared, for everyone.' : ''}`); } catch (e) { return true; }
}

// The "today in your plan" card on the Story home.
function renderPlanCard() {
  const el = document.getElementById('storyPlan');
  if (!el || typeof Plans === 'undefined') return;
  const p = Plans.current(Storage.state);
  if (!p) { el.innerHTML = ''; return; }
  const st = Plans.status(p), d = p.days[st.next];
  el.innerHTML = `<div class="plan-today">
    <div class="plan-today-top">${progressRing(st.fraction, 34, `${st.doneCount} of ${st.total} days done`)}
      <div><p class="eyebrow" style="margin:0;">Today in your plan</p><b>${escapeText(p.title)}</b><span class="plan-today-day">Day ${st.next + 1} of ${st.total}</span></div></div>
    <p class="plan-today-reading">${escapeText(Plans.label(d))}</p>
    ${d.f ? `<p class="plan-focus">${escapeText(d.f)}</p>` : ''}
    <div class="plan-chapters">${d.c.map(([b, c]) => `<button type="button" class="chip" data-read="${escapeText(b)}|${c}">${escapeText(b)} ${c}${Storage.state.progress[Storage.key(b, c)] ? ' ✓' : ''}</button>`).join('')}</div>
    <div class="plan-today-actions"><button type="button" class="primary-btn" data-done>Mark today’s reading done</button><button type="button" class="secondary-btn" data-open-plan>Plan</button></div></div>`;
  el.querySelectorAll('[data-read]').forEach(b => { b.onclick = () => { const [bk, c] = b.dataset.read.split('|'); goToChapterTab(bk, Number(c), 'scripture'); }; });
  el.querySelector('[data-done]').onclick = () => {
    Plans.markDay(p.id, st.next, true);
    toast(Plans.status(p).finished ? `You finished “${p.title}”!` : 'Done for today. See you tomorrow.');
    if (Plans.status(p).finished) Celebrate.effect('fireworks');
    renderPlanCard();
  };
  el.querySelector('[data-open-plan]').onclick = () => { nav.hubTab = 'plans'; PlansUI.view = Object.assign(PlansUI.view, { mode: 'plan', planId: p.id, openDay: null }); showTab('hub'); };
}

if (typeof module !== 'undefined' && module.exports) module.exports = { Plans, PLAN_TEMPLATES, TOPICAL_STUDIES };
