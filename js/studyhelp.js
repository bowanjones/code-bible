// studyhelp.js
// "Study help": extra help while reading, without leaving the app.
//
//   1. Look it up: links that open Google, Bible Hub, Blue Letter Bible, Bible Gateway,
//      Wikipedia and video searches for the passage you are on, plus a search box.
//      These cost nothing and need no account.
//      Above them, "See also": cross-references for the selected verses (crossrefs.js).
//   2. Ask a question (optional): an AI study helper. It stays hidden until the server
//      function is set up (docs/AI_SETUP.md) and needs the reader to be signed in.
//
// The first half of this file is pure (no DOM), so it is unit-tested in Node
// (tests/unit/studyhelp.test.js). The second half draws the pop-up.

const StudyHelp = (() => {
  const enc = encodeURIComponent;
  const MAX_QUESTION = 500;
  const MAX_PASSAGE = 2000;

  // ---------- pure helpers ----------

  // "1 Samuel" -> "1_samuel" (the style Bible Hub's addresses use). Song of Solomon is "songs" there.
  const slug = book => {
    const s = String(book).toLowerCase().replace(/[^a-z0-9 ]/g, '').trim().replace(/\s+/g, '_');
    return s === 'song_of_solomon' ? 'songs' : s;
  };

  // Blue Letter Bible's short book codes, in Bible order (blueletterbible.org/kjv/gen/1/3/).
  const BLB_CODES = ['gen', 'exo', 'lev', 'num', 'deu', 'jos', 'jdg', 'rth', '1sa', '2sa', '1ki', '2ki', '1ch', '2ch',
    'ezr', 'neh', 'est', 'job', 'psa', 'pro', 'ecc', 'sng', 'isa', 'jer', 'lam', 'eze', 'dan', 'hos', 'joe', 'amo',
    'oba', 'jon', 'mic', 'nah', 'hab', 'zep', 'hag', 'zec', 'mal', 'mat', 'mar', 'luk', 'jhn', 'act', 'rom', '1co',
    '2co', 'gal', 'eph', 'phl', 'col', '1th', '2th', '1ti', '2ti', 'tit', 'phm', 'heb', 'jas', '1pe', '2pe', '1jo',
    '2jo', '3jo', 'jde', 'rev'];
  const BLB_NAMES = ['Genesis', 'Exodus', 'Leviticus', 'Numbers', 'Deuteronomy', 'Joshua', 'Judges', 'Ruth', '1 Samuel',
    '2 Samuel', '1 Kings', '2 Kings', '1 Chronicles', '2 Chronicles', 'Ezra', 'Nehemiah', 'Esther', 'Job', 'Psalms',
    'Proverbs', 'Ecclesiastes', 'Song of Solomon', 'Isaiah', 'Jeremiah', 'Lamentations', 'Ezekiel', 'Daniel', 'Hosea',
    'Joel', 'Amos', 'Obadiah', 'Jonah', 'Micah', 'Nahum', 'Habakkuk', 'Zephaniah', 'Haggai', 'Zechariah', 'Malachi',
    'Matthew', 'Mark', 'Luke', 'John', 'Acts', 'Romans', '1 Corinthians', '2 Corinthians', 'Galatians', 'Ephesians',
    'Philippians', 'Colossians', '1 Thessalonians', '2 Thessalonians', '1 Timothy', '2 Timothy', 'Titus', 'Philemon',
    'Hebrews', 'James', '1 Peter', '2 Peter', '1 John', '2 John', '3 John', 'Jude', 'Revelation'];
  const blbCode = book => BLB_CODES[BLB_NAMES.indexOf(book)] || null;

  function cleanVerses(verses) {
    return Array.from(new Set((verses || []).filter(Number.isInteger))).sort((a, b) => a - b);
  }

  // "Genesis 1", "Genesis 1:3", "Genesis 1:3-4", "Genesis 1:3, 7"
  function refLabel(book, chapter, verses) {
    const nums = cleanVerses(verses);
    if (!nums.length) return `${book} ${chapter}`;
    const runs = [];
    nums.forEach(n => {
      const last = runs[runs.length - 1];
      if (last && n === last[1] + 1) last[1] = n; else runs.push([n, n]);
    });
    return `${book} ${chapter}:` + runs.map(([a, b]) => (a === b ? `${a}` : `${a}-${b}`)).join(', ');
  }

  const searchUrl = query => 'https://www.google.com/search?q=' + enc(String(query).trim());

  // What the search box searches for: the reader's words plus the passage ("what does
  // firmament mean" -> "what does firmament mean Genesis 1:6"), unless they turned that off
  // or already typed a reference of their own ("Romans 8", "1 John 4:8").
  function searchQuery(text, ctx, includeRef) {
    const q = String(text || '').trim();
    if (!q || !includeRef || !ctx) return q;
    const books = typeof BOOKS !== 'undefined' ? BOOKS.map(b => b[0]) : [ctx.book];
    const ownRef = books.some(name => new RegExp('\\b' + name.replace(/ /g, '\\s*') + '\\s+\\d', 'i').test(q));
    return ownRef ? q : `${q} ${refLabel(ctx.book, ctx.chapter, ctx.verses)}`;
  }

  // ctx: { book, chapter, verses: [numbers], version }
  function links(ctx) {
    const ref = refLabel(ctx.book, ctx.chapter, ctx.verses);
    const verses = cleanVerses(ctx.verses);
    // These sites don't have the Berean Standard Bible, so its readers get the KJV page.
    const version = !ctx.version || ctx.version === 'BSB' ? 'KJV' : ctx.version;
    // Bible Hub has a page per verse (every translation side by side), so one verse opens
    // that page; several verses open the whole chapter in KJV, so all of them are there.
    const hub = verses.length === 1
      ? `https://biblehub.com/${slug(ctx.book)}/${ctx.chapter}-${verses[0]}.htm`
      : verses.length > 1
        ? `https://biblehub.com/kjv/${slug(ctx.book)}/${ctx.chapter}.htm`
        : `https://biblehub.com/${slug(ctx.book)}/${ctx.chapter}.htm`;
    // Blue Letter Bible's search can't show a range or a list of verses, so open the chapter
    // itself at the first selected verse (every verse is on that page, with the word tools).
    const code = blbCode(ctx.book);
    const blb = code
      ? `https://www.blueletterbible.org/${/^[a-z0-9]{2,8}$/i.test(version) ? version.toLowerCase() : 'kjv'}/${code}/${ctx.chapter}/${verses[0] || 1}/`
      : `https://www.blueletterbible.org/search/search.cfm?Criteria=${enc(ref)}&t=${enc(version)}`;
    return [
      { id: 'google', label: 'Google it', hint: `\u201c${ref} meaning and context\u201d`, url: searchUrl(`${ref} meaning and context`) },
      { id: 'biblehub', label: 'Bible Hub', hint: verses.length > 1 ? 'The whole chapter, with commentaries' : 'Original-language words, parallel versions, commentaries', url: hub },
      { id: 'blueletter', label: 'Blue Letter Bible', hint: verses.length > 1 ? 'The whole chapter, with word studies and lexicons' : 'Word studies and lexicons', url: blb },
      { id: 'biblegateway', label: 'Bible Gateway', hint: 'Read it in other translations', url: `https://www.biblegateway.com/passage/?search=${enc(ref)}&version=${enc(version)}` },
      { id: 'wikipedia', label: 'Wikipedia', hint: 'Background on the book, people and places', url: `https://en.wikipedia.org/w/index.php?search=${enc(ctx.book + ' Bible')}` },
      { id: 'videos', label: 'Videos', hint: 'Video explanations', url: `https://www.youtube.com/results?search_query=${enc(ref + ' explained')}` }
    ];
  }

  // One-tap starting points for a question about the passage.
  function chips(ref) {
    return [
      `Explain ${ref} in simple terms.`,
      `What is the historical and cultural context of ${ref}?`,
      `What do the key words in ${ref} mean in the original language?`,
      `Where else does the Bible connect with ${ref}?`,
      `How do different Christian traditions read ${ref}?`,
      `What is one way to apply ${ref}?`
    ];
  }

  // The selected verses as text, e.g. "3 And God said, Let there be light: ..."
  function passageText(ctx) {
    const texts = ctx.texts || {};
    return cleanVerses(ctx.verses).map(v => (texts[v] ? `${v} ${String(texts[v]).replace(/\s+/g, ' ').trim()}` : '')).filter(Boolean).join(' ').slice(0, MAX_PASSAGE);
  }

  // What is sent to the server function when a question is asked.
  function buildAskPayload(ctx, question) {
    return {
      question: String(question || '').trim().slice(0, MAX_QUESTION),
      reference: refLabel(ctx.book, ctx.chapter, ctx.verses),
      // The publishers of the online versions don't allow their text to be given to an AI.
      passage: typeof Bible !== 'undefined' && Bible.isOnline(ctx.version) ? '' : passageText(ctx),
      version: ctx.version || 'KJV'
    };
  }

  // ---------- the pop-up (browser only) ----------
  let state = null;          // { ctx, opener, answer }

  const el = id => document.getElementById(id);
  const esc = s => Bible.escapeHtml(String(s == null ? '' : s));

  function open(ctx, opener) {
    state = { ctx, opener: opener || document.activeElement, answer: null };
    render();
    el('studyModal').style.display = 'flex';
    const closeBtn = el('studyClose');
    if (closeBtn) closeBtn.focus();
  }

  function close() {
    const modal = el('studyModal');
    if (modal) modal.style.display = 'none';
    if (state && state.opener && typeof state.opener.focus === 'function') state.opener.focus();
    state = null;
  }

  function isOpen() { const m = el('studyModal'); return !!m && m.style.display === 'flex'; }

  function render() {
    const { ctx } = state;
    const ref = refLabel(ctx.book, ctx.chapter, ctx.verses);
    const passage = passageText(ctx);
    const body = el('studyBody');
    const askOn = typeof Cloud !== 'undefined' && Cloud && Cloud.askEnabled;

    body.innerHTML = `
      <p class="eyebrow" style="margin:0 0 2px;">Study help</p>
      <h2 class="serif" style="margin:0 0 8px; font-size:20px;" id="studyRef">${esc(ref)}</h2>
      ${passage ? `<blockquote class="study-quote">${esc(passage)}</blockquote>` : '<p class="hint" style="margin-top:0;">Tip: select verses first to look up just those.</p>'}

      <div id="studyXrefs" class="study-xrefs"></div>

      <h3 class="study-h">Look it up <span class="hint" style="font-weight:400;">(opens in a new tab)</span></h3>
      <div class="study-links" id="studyLinks">
        ${links(ctx).map(l => `<a class="study-link" data-link="${l.id}" href="${esc(l.url)}" target="_blank" rel="noopener noreferrer"><strong>${esc(l.label)}</strong><span>${esc(l.hint)}</span></a>`).join('')}
      </div>
      <div class="study-search">
        <input type="text" id="studySearchInput" placeholder="Search anything&hellip;" maxlength="200" autocomplete="off">
        <button type="button" class="secondary-btn" id="studySearchBtn">Search Google</button>
      </div>
      <label class="study-search-include"><input type="checkbox" id="studySearchInclude" checked> Include ${esc(ref)} in my search</label>

      ${askOn ? `<h3 class="study-h">Ask a question</h3><div id="studyAskBox"></div>` : ''}`;

    const input = el('studySearchInput');
    const search = () => {
      const q = searchQuery(input.value, state.ctx, el('studySearchInclude').checked);
      if (!q) return;
      window.open(searchUrl(q), '_blank', 'noopener,noreferrer');
    };
    el('studySearchBtn').onclick = search;
    input.onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); search(); } };

    if (askOn) renderAsk();
    if (typeof CrossRefs !== 'undefined') {
      CrossRefs.render(el('studyXrefs'), ctx, (book, chapter, verse) => {
        close();
        if (typeof openVerse === 'function') openVerse(book, chapter, verse);
      });
    }
  }

  function renderAsk() {
    const box = el('studyAskBox');
    const ref = refLabel(state.ctx.book, state.ctx.chapter, state.ctx.verses);
    if (!Cloud.isSignedIn()) {
      box.innerHTML = `<p class="hint" style="margin-top:0;">Sign in to ask questions. It takes a few seconds and also saves your progress.</p>
        <button type="button" class="secondary-btn" id="studySignIn" style="width:auto; padding:10px 16px;">Go to Settings &rsaquo; Account</button>`;
      el('studySignIn').onclick = () => { close(); if (typeof showTab === 'function') showTab('settings'); };
      return;
    }
    box.innerHTML = `
      <div class="study-chips" id="studyChips">${chips(ref).map((c, i) => `<button type="button" class="study-chip" data-chip="${i}">${esc(c)}</button>`).join('')}</div>
      <textarea id="studyQuestion" maxlength="${MAX_QUESTION}" placeholder="Ask about ${esc(ref)}&hellip;" style="min-height:84px;"></textarea>
      <div style="display:flex; gap:8px; align-items:center; margin-top:6px;">
        <button type="button" class="primary-btn" id="studyAskBtn" style="width:auto; margin:0; padding:10px 18px;">Ask</button>
        <span class="hint" id="studyRemaining" style="margin:0;"></span>
      </div>
      <div id="studyAnswer" aria-live="polite"></div>
      <p class="hint">Your question and the selected verses are sent to an AI service to write the answer. Please don&rsquo;t include personal information. AI can be wrong, so check what it says against Scripture.</p>`;

    const q = el('studyQuestion');
    box.querySelectorAll('[data-chip]').forEach(b => { b.onclick = () => { q.value = chips(ref)[+b.dataset.chip]; q.focus(); }; });
    el('studyAskBtn').onclick = () => ask(q.value);
    q.onkeydown = e => { if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') { e.preventDefault(); ask(q.value); } };
  }

  async function ask(question) {
    const out = el('studyAnswer'), btn = el('studyAskBtn');
    const trimmed = String(question || '').trim();
    if (trimmed.length < 3) { out.innerHTML = '<p class="study-error">Type a question first.</p>'; return; }
    btn.disabled = true;
    out.innerHTML = '<p class="hint">Thinking&hellip;</p>';
    try {
      const reply = await Cloud.askStudyHelper(buildAskPayload(state.ctx, trimmed));
      state.answer = { question: trimmed, text: reply.answer };
      out.innerHTML = `<div class="study-answer nf-preview" id="studyAnswerText">${NoteFormat.toHtml(reply.answer)}</div>
        <div style="display:flex; gap:8px; margin-top:8px;">
          <button type="button" class="secondary-btn" id="studyToNotes" style="width:auto; padding:9px 16px; margin:0;">Add to notes</button>
          <button type="button" class="secondary-btn" id="studyCopy" style="width:auto; padding:9px 16px; margin:0;">Copy</button>
        </div>`;
      el('studyToNotes').scrollIntoView({ block: 'nearest' });                         // bring the answer and its buttons into view
      if (typeof reply.remaining === 'number') el('studyRemaining').textContent = `${reply.remaining} question${reply.remaining === 1 ? '' : 's'} left today`;
      el('studyToNotes').onclick = () => {
        const block = NoteFormat.answerBlock(state.answer.question, state.answer.text);
        const ok = typeof VerseNotes !== 'undefined' && VerseNotes.addBlockToNotes(block);
        if (ok) close();
      };
      el('studyCopy').onclick = async () => {
        try { await navigator.clipboard.writeText(state.answer.text); if (typeof toast === 'function') toast('Copied'); }
        catch (e) { if (typeof toast === 'function') toast('Couldn\u2019t copy. Select the text and copy it.'); }
      };
    } catch (e) {
      out.innerHTML = `<p class="study-error">${esc(e.message || 'Something went wrong. Please try again.')}</p>`;
    } finally {
      btn.disabled = false;
    }
  }

  // ---------- wiring (called once from app.js) ----------
  function init() {
    const modal = el('studyModal');
    if (!modal) return;
    el('studyClose').onclick = close;
    modal.onclick = e => { if (e.target === modal) close(); };
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && isOpen()) close(); });
  }

  return { slug, refLabel, searchUrl, searchQuery, links, chips, passageText, buildAskPayload, MAX_QUESTION, MAX_PASSAGE, open, close, isOpen, init };
})();

if (typeof module !== 'undefined' && module.exports) module.exports = { StudyHelp };
