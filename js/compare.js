// compare.js
// Compare mode: two to four passages next to each other (Bible tab > Compare, or "Compare" on verses
// you've selected, or "Also told in" under a chapter). PARALLELS lists places where the Bible tells
// the same event, or speaks to the same question, more than once. Any other passages can be added.

const PARALLELS = [
  { group: 'The life of Jesus', items: [
    ['The family line of Jesus', 'Matthew 1:1-17', 'Luke 3:23-38'],
    ['The birth of Jesus', 'Matthew 1:18-25', 'Luke 2:1-20'],
    ['John the Baptist prepares the way', 'Matthew 3:1-12', 'Mark 1:1-8', 'Luke 3:1-18', 'John 1:19-28'],
    ['Jesus is baptized', 'Matthew 3:13-17', 'Mark 1:9-11', 'Luke 3:21-22', 'John 1:29-34'],
    ['Tempted in the wilderness', 'Matthew 4:1-11', 'Mark 1:12-13', 'Luke 4:1-13'],
    ['The first disciples called', 'Matthew 4:18-22', 'Mark 1:16-20', 'Luke 5:1-11', 'John 1:35-51'],
    ['Peter’s mother-in-law healed', 'Matthew 8:14-17', 'Mark 1:29-34', 'Luke 4:38-41'],
    ['A leper healed', 'Matthew 8:1-4', 'Mark 1:40-45', 'Luke 5:12-16'],
    ['The paralyzed man forgiven and healed', 'Matthew 9:1-8', 'Mark 2:1-12', 'Luke 5:17-26'],
    ['Matthew (Levi) called', 'Matthew 9:9-13', 'Mark 2:13-17', 'Luke 5:27-32'],
    ['Lord of the Sabbath', 'Matthew 12:1-14', 'Mark 2:23-3:6', 'Luke 6:1-11'],
    ['The twelve named', 'Matthew 10:1-4', 'Mark 3:13-19', 'Luke 6:12-16'],
    ['The Beatitudes', 'Matthew 5:1-12', 'Luke 6:20-26'],
    ['Love your enemies', 'Matthew 5:38-48', 'Luke 6:27-36'],
    ['The Lord’s prayer', 'Matthew 6:9-15', 'Luke 11:1-4'],
    ['Do not worry', 'Matthew 6:25-34', 'Luke 12:22-34'],
    ['The wise and foolish builders', 'Matthew 7:24-27', 'Luke 6:46-49'],
    ['The centurion’s servant', 'Matthew 8:5-13', 'Luke 7:1-10'],
    ['John’s question from prison', 'Matthew 11:2-19', 'Luke 7:18-35'],
    ['The parable of the sower', 'Matthew 13:1-23', 'Mark 4:1-20', 'Luke 8:4-15'],
    ['The mustard seed', 'Matthew 13:31-32', 'Mark 4:30-32', 'Luke 13:18-19'],
    ['Jesus calms the storm', 'Matthew 8:23-27', 'Mark 4:35-41', 'Luke 8:22-25'],
    ['Legion, and the herd of swine', 'Matthew 8:28-34', 'Mark 5:1-20', 'Luke 8:26-39'],
    ['Jairus’s daughter, and the woman who touched his garment', 'Matthew 9:18-26', 'Mark 5:21-43', 'Luke 8:40-56'],
    ['Rejected at Nazareth', 'Matthew 13:53-58', 'Mark 6:1-6', 'Luke 4:16-30'],
    ['The death of John the Baptist', 'Matthew 14:1-12', 'Mark 6:14-29', 'Luke 9:7-9'],
    ['Feeding the five thousand', 'Matthew 14:13-21', 'Mark 6:30-44', 'Luke 9:10-17', 'John 6:1-14'],
    ['Walking on the water', 'Matthew 14:22-33', 'Mark 6:45-52', 'John 6:16-21'],
    ['Peter’s confession', 'Matthew 16:13-20', 'Mark 8:27-30', 'Luke 9:18-21'],
    ['Take up your cross', 'Matthew 16:21-28', 'Mark 8:31-9:1', 'Luke 9:22-27'],
    ['The transfiguration', 'Matthew 17:1-13', 'Mark 9:2-13', 'Luke 9:28-36'],
    ['The boy the disciples could not heal', 'Matthew 17:14-21', 'Mark 9:14-29', 'Luke 9:37-43'],
    ['Who is the greatest?', 'Matthew 18:1-5', 'Mark 9:33-37', 'Luke 9:46-48'],
    ['The lost sheep', 'Matthew 18:12-14', 'Luke 15:3-7'],
    ['Let the children come', 'Matthew 19:13-15', 'Mark 10:13-16', 'Luke 18:15-17'],
    ['The rich young ruler', 'Matthew 19:16-30', 'Mark 10:17-31', 'Luke 18:18-30'],
    ['Blind Bartimaeus at Jericho', 'Matthew 20:29-34', 'Mark 10:46-52', 'Luke 18:35-43'],
    ['Anointed at Bethany', 'Matthew 26:6-13', 'Mark 14:3-9', 'John 12:1-8'],
    ['The entry into Jerusalem', 'Matthew 21:1-11', 'Mark 11:1-11', 'Luke 19:28-44', 'John 12:12-19'],
    ['The temple cleared (John tells of it early in Jesus’ ministry)', 'Matthew 21:12-17', 'Mark 11:15-19', 'Luke 19:45-48', 'John 2:13-22'],
    ['The wicked tenants', 'Matthew 21:33-46', 'Mark 12:1-12', 'Luke 20:9-19'],
    ['Taxes to Caesar', 'Matthew 22:15-22', 'Mark 12:13-17', 'Luke 20:20-26'],
    ['The greatest commandment', 'Matthew 22:34-40', 'Mark 12:28-34', 'Deuteronomy 6:4-9', 'Leviticus 19:17-18'],
    ['The widow’s mites', 'Mark 12:41-44', 'Luke 21:1-4'],
    ['The signs of the end', 'Matthew 24:1-35', 'Mark 13:1-31', 'Luke 21:5-33'],
    ['The Last Supper', 'Matthew 26:17-30', 'Mark 14:12-26', 'Luke 22:7-23', '1 Corinthians 11:23-26'],
    ['Gethsemane', 'Matthew 26:36-46', 'Mark 14:32-42', 'Luke 22:39-46'],
    ['The arrest', 'Matthew 26:47-56', 'Mark 14:43-52', 'Luke 22:47-53', 'John 18:1-11'],
    ['Peter denies Jesus', 'Matthew 26:69-75', 'Mark 14:66-72', 'Luke 22:54-62', 'John 18:15-27'],
    ['Jesus before Pilate', 'Matthew 27:11-26', 'Mark 15:1-15', 'Luke 23:1-25', 'John 18:28-40'],
    ['The crucifixion', 'Matthew 27:32-56', 'Mark 15:21-41', 'Luke 23:26-49', 'John 19:16-37'],
    ['The burial', 'Matthew 27:57-61', 'Mark 15:42-47', 'Luke 23:50-56', 'John 19:38-42'],
    ['The empty tomb', 'Matthew 28:1-10', 'Mark 16:1-8', 'Luke 24:1-12', 'John 20:1-18'],
    ['Jesus sends his followers', 'Matthew 28:16-20', 'Mark 16:14-18', 'Luke 24:44-49', 'John 20:19-23']
  ] },
  { group: 'Told twice in the Old Testament', items: [
    ['The Ten Commandments', 'Exodus 20:1-17', 'Deuteronomy 5:6-21'],
    ['The twelve spies', 'Numbers 13:25-14:10', 'Deuteronomy 1:22-33'],
    ['The death of Saul', '1 Samuel 31:1-13', '1 Chronicles 10:1-14'],
    ['David brings up the ark', '2 Samuel 6:1-11', '1 Chronicles 13:1-14'],
    ['God’s promise to David', '2 Samuel 7:1-17', '1 Chronicles 17:1-15'],
    ['David’s census', '2 Samuel 24:1-25', '1 Chronicles 21:1-30'],
    ['David’s song of rescue', '2 Samuel 22:1-51', 'Psalms 18:1-50'],
    ['David’s thanksgiving, and two psalms', '1 Chronicles 16:8-36', 'Psalms 105:1-15', 'Psalms 96:1-13'],
    ['Solomon asks for wisdom', '1 Kings 3:4-15', '2 Chronicles 1:2-13'],
    ['Solomon’s prayer for the temple', '1 Kings 8:22-53', '2 Chronicles 6:12-42'],
    ['The queen of Sheba', '1 Kings 10:1-13', '2 Chronicles 9:1-12'],
    ['The kingdom divides', '1 Kings 12:1-19', '2 Chronicles 10:1-19'],
    ['Micaiah and King Ahab', '1 Kings 22:1-40', '2 Chronicles 18:1-34'],
    ['Assyria threatens Jerusalem', '2 Kings 18:17-37', '2 Chronicles 32:9-19', 'Isaiah 36:2-22'],
    ['Hezekiah’s illness', '2 Kings 20:1-11', '2 Chronicles 32:24-26', 'Isaiah 38:1-22'],
    ['The book of the law is found', '2 Kings 22:3-20', '2 Chronicles 34:8-28'],
    ['Jerusalem falls', '2 Kings 25:1-21', '2 Chronicles 36:15-21', 'Jeremiah 39:1-10', 'Jeremiah 52:1-27'],
    ['The decree of Cyrus', '2 Chronicles 36:22-23', 'Ezra 1:1-4'],
    ['The fool says there is no God', 'Psalms 14:1-7', 'Psalms 53:1-6'],
    ['Swords into plowshares', 'Isaiah 2:1-5', 'Micah 4:1-5']
  ] },
  { group: 'Promised, then fulfilled', items: [
    ['A child called Immanuel', 'Isaiah 7:10-16', 'Matthew 1:18-25'],
    ['Born in Bethlehem', 'Micah 5:2-5', 'Matthew 2:1-12'],
    ['Good news to the poor', 'Isaiah 61:1-3', 'Luke 4:16-21'],
    ['The king on a donkey', 'Zechariah 9:9-10', 'Matthew 21:1-11', 'John 12:12-16'],
    ['The suffering servant', 'Isaiah 52:13-53:12', 'Acts 8:26-35', '1 Peter 2:21-25'],
    ['Why hast thou forsaken me?', 'Psalms 22:1-18', 'Matthew 27:35-46', 'John 19:23-24'],
    ['The new covenant', 'Jeremiah 31:31-34', 'Luke 22:19-20', 'Hebrews 8:6-13'],
    ['The Spirit poured out', 'Joel 2:28-32', 'Acts 2:14-21'],
    ['A priest like Melchizedek', 'Genesis 14:17-20', 'Psalms 110:1-7', 'Hebrews 7:1-17'],
    ['The serpent lifted up', 'Numbers 21:4-9', 'John 3:14-17']
  ] },
  { group: 'The same question, different voices', items: [
    ['Why do the innocent suffer?', 'Job 3:20-26', 'Psalms 22:1-11', 'Habakkuk 1:2-4', 'Romans 8:18-25'],
    ['Why do the wicked prosper?', 'Job 21:7-16', 'Psalms 73:1-20', 'Jeremiah 12:1-4'],
    ['What is man?', 'Job 7:17-21', 'Psalms 8:1-9', 'Psalms 144:3-4', 'Hebrews 2:5-9'],
    ['God the maker of all things', 'Genesis 1:1-31', 'Job 38:4-18', 'Psalms 104:1-24', 'John 1:1-5'],
    ['Where is wisdom found?', 'Job 28:12-28', 'Proverbs 8:1-21', '1 Corinthians 1:18-31', 'James 3:13-18'],
    ['Life is short', 'Job 14:1-12', 'Psalms 90:1-12', 'Ecclesiastes 3:1-15', 'James 4:13-15'],
    ['Faith and works', 'Romans 4:1-8', 'Galatians 2:15-21', 'Ephesians 2:8-10', 'James 2:14-26'],
    ['Love', '1 Corinthians 13:1-13', 'John 15:9-17', '1 John 4:7-21'],
    ['One body, many gifts', 'Romans 12:3-8', '1 Corinthians 12:4-27', 'Ephesians 4:1-16'],
    ['The throne of God', 'Isaiah 6:1-8', 'Ezekiel 1:22-28', 'Revelation 4:1-11'],
    ['False teachers', '2 Peter 2:1-17', 'Jude 1:3-16']
  ] }
];

const Compare = {
  MAX: 4,
  refs: [], title: '', back: null,
  texts: {},            // ref -> [{ c, v, text }] once loaded
  _token: 0,

  // "Mark 2:23-3:6", "Luke 5:1-11", "John 3", "Luke 1:5-7, 9" -> { book, parts: [{ chapter, from, to } or { chapter, verses }] }, or null.
  parse(ref) {
    const s = String(ref || '').trim().replace(/–/g, '-');
    const m = s.match(/^(.*?) (\d+):(\d+)-(\d+):(\d+)$/);
    if (m) {
      const a = NoteFormat.parsePassage(`${m[1]} ${m[2]}:${m[3]}`), b = NoteFormat.parsePassage(`${m[1]} ${m[4]}:${m[5]}`);
      if (!a || !b || b.chapter <= a.chapter) return null;
      const parts = [];
      for (let c = a.chapter; c <= b.chapter; c++) parts.push({ chapter: c, from: c === a.chapter ? Number(m[3]) : 1, to: c === b.chapter ? Number(m[5]) : 999 });
      return { book: a.book, parts };
    }
    const p = NoteFormat.parsePassage(s);
    if (!p) return null;
    return { book: p.book, parts: [p.verses.length ? { chapter: p.chapter, verses: p.verses } : { chapter: p.chapter, from: 1, to: 999 }] };
  },

  covers(part, verse) { return part.verses ? part.verses.includes(verse) : verse >= part.from && verse <= part.to; },

  // Parallels that touch a chapter (or only some of its verses), as { title, refs } with that passage first.
  forChapter(book, chapter, verses) {
    const out = [];
    PARALLELS.forEach(g => g.items.forEach(([title, ...refs]) => {
      const i = refs.findIndex(r => {
        const p = this.parse(r);
        return p && p.book === book && p.parts.some(x => x.chapter === chapter && (!verses || !verses.length || verses.some(v => this.covers(x, v))));
      });
      if (i >= 0) out.push({ title, refs: [refs[i], ...refs.filter((r, j) => j !== i)] });
    }));
    return out;
  },

  // ---------- words the passages share ----------
  STOP: new Set('that this with from they them their there then than were have hath shall will unto upon into which when what your thou thee thine said saying came come went over also because before after being been every other some such would could should him his her the and for but not was are our out you all had she who its one'.split(' ')),
  words(text) { return (String(text).toLowerCase().match(/[a-z]{3,}/g) || []).filter(w => !this.STOP.has(w)); },
  // For each passage, the words that at least one OTHER passage also uses.
  shared(passages) {
    const sets = passages.map(t => new Set(this.words(t)));
    return sets.map((s, i) => new Set([...s].filter(w => sets.some((o, j) => j !== i && o.has(w)))));
  },
  mark(text, set) {
    return Bible.escapeHtml(text).split(/(&[a-z#0-9]+;)/).map(p => (/^&/.test(p) ? p : p.replace(/[A-Za-z]{3,}/g, w => (set.has(w.toLowerCase()) ? `<mark>${w}</mark>` : w)))).join('');
  },

  // ---------- the start page (Bible tab > Compare) ----------
  filter: '',
  renderHome(el) {
    el.innerHTML = `<p class="hint tl-intro">Read passages next to each other: one event in different Gospels, a promise and its fulfillment, or any passages you choose.</p>
      <button type="button" class="primary-btn cmp-own">Choose my own passages</button>
      <input class="search cmp-filter" type="search" placeholder="Find a story or book, like &ldquo;storm&rdquo; or &ldquo;Job&rdquo;" aria-label="Find a comparison" value="${escapeText(this.filter)}">
      <div class="cmp-list"></div>`;
    const draw = () => {
      const q = this.filter.trim().toLowerCase();
      const html = PARALLELS.map(g => {
        const items = g.items.filter(it => !q || it.join(' ').toLowerCase().includes(q));
        return items.length ? `<p class="book-group-heading">${escapeText(g.group)}</p>` + items.map(it => `<button type="button" class="cmp-item" data-i="${PARALLELS.indexOf(g)}.${g.items.indexOf(it)}">
          <span class="row-title">${escapeText(it[0])}</span><span class="row-sub">${escapeText(it.slice(1).join(' · '))}</span></button>`).join('') : '';
      }).join('');
      const list = el.querySelector('.cmp-list');
      list.innerHTML = html || '<p class="hint">Nothing listed for that. Use &ldquo;Choose my own passages&rdquo; to compare anything.</p>';
      list.querySelectorAll('.cmp-item').forEach(b => {
        b.onclick = () => { const [g, i] = b.dataset.i.split('.').map(Number); const it = PARALLELS[g].items[i]; this.open(it.slice(1), it[0]); };
      });
    };
    el.querySelector('.cmp-filter').oninput = e => { this.filter = e.target.value; draw(); };
    el.querySelector('.cmp-own').onclick = () => this.open([], 'My comparison');
    draw();
  },

  // ---------- the comparison ----------
  open(refs, title) {
    this.refs = refs.filter(r => this.parse(r)).slice(0, this.MAX);
    this.title = title || 'Compare';
    this.back = backTarget();
    this.render();
    showView('view-compare');
    if (!this.refs.length) this.add();
  },

  layout() { return ['side', 'stack'].includes(Storage.state.compareLayout) ? Storage.state.compareLayout : (window.innerWidth >= 700 ? 'side' : 'stack'); },

  async render() {
    const token = ++this._token, body = $('compareBody');
    const side = this.layout() === 'side', marks = Storage.state.compareMarks !== false;
    $('compareTitle').textContent = this.title;
    $('compareBackLabel').textContent = this.back ? this.back.label : 'Compare';
    body.innerHTML = `<div class="cmp-tools">
        <div class="segmented cmp-layout" role="group" aria-label="Layout"><button type="button" class="seg-btn${side ? ' active' : ''}" data-layout="side" aria-pressed="${side}">Side by side</button><button type="button" class="seg-btn${side ? '' : ' active'}" data-layout="stack" aria-pressed="${!side}">One under another</button></div>
        <label class="cmp-marks"><input type="checkbox"${marks ? ' checked' : ''}> Mark words they share</label>
      </div>
      <div class="cmp-cols ${side ? 'side' : 'stack'}" style="--n:${Math.max(1, this.refs.length)}">${this.refs.map((r, i) => `<section class="cmp-col" data-i="${i}">
        <header><button type="button" class="cmp-ref" title="Open this passage in the Bible">${escapeText(r)}</button><button type="button" class="cmp-x" aria-label="Remove ${escapeText(r)}">&times;</button></header>
        <div class="cmp-text bible-text"><p class="hint">Loading&hellip;</p></div></section>`).join('')}</div>
      ${this.refs.length < this.MAX ? '<button type="button" class="secondary-btn cmp-add">+ Add a passage</button>' : ''}`;
    body.querySelectorAll('[data-layout]').forEach(b => { b.onclick = () => { Storage.state.compareLayout = b.dataset.layout; Storage.save(); this.render(); }; });
    body.querySelector('.cmp-marks input').onchange = e => { Storage.state.compareMarks = e.target.checked; Storage.save(); this.render(); };
    const add = body.querySelector('.cmp-add');
    if (add) add.onclick = () => this.add();
    body.querySelectorAll('.cmp-col').forEach(col => {
      const i = Number(col.dataset.i), p = this.parse(this.refs[i]);
      col.querySelector('.cmp-x').onclick = () => { this.refs.splice(i, 1); this.render(); };
      col.querySelector('.cmp-ref').onclick = () => openVerse(p.book, p.parts[0].chapter, (p.parts[0].verses || [p.parts[0].from])[0]);
    });
    const loaded = await Promise.all(this.refs.map(r => this.load(r).catch(() => null)));
    if (token !== this._token) return;                       // changed while loading
    const sets = this.shared(loaded.map(l => (l || []).map(x => x.text).join(' ')));
    body.querySelectorAll('.cmp-col').forEach((col, i) => {
      const l = loaded[i], many = l && new Set(l.map(x => x.c)).size > 1;
      col.querySelector('.cmp-text').innerHTML = !l ? '<p class="hint">Couldn’t load this passage. Check your connection and try again.</p>'
        : l.map(x => `<p class="cmp-verse"><span class="verse-number">${many ? x.c + ':' : ''}${x.v}</span>${marks && this.refs.length > 1 ? this.mark(x.text, sets[i]) : Bible.escapeHtml(x.text)}</p>`).join('') + (Bible.isOnline(Bible.activeVersion()) ? `<p class="hint">${escapeText(l.version)} · ${escapeText(l.copyright)}${Bible.isOnline(l.version) ? ` · <a href="${Bible.ONLINE[l.version].site}" target="_blank" rel="noopener noreferrer">${Bible.ONLINE[l.version].label}</a>` : ''}</p>` : '');
    });
  },

  async load(ref) {
    const p = this.parse(ref), out = [];
    for (const part of p.parts) {
      const d = await Bible.fetchChapter(p.book, part.chapter);
      d.verses.filter(v => this.covers(part, v.verse)).forEach(v => out.push({ c: part.chapter, v: v.verse, text: v.text.trim() }));
      out.version = d.version; out.copyright = d.copyright;
    }
    return out;
  },

  add() {
    const last = this.refs.length ? this.parse(this.refs[this.refs.length - 1]) : null;
    VersePicker.open({
      title: this.refs.length ? 'Add a passage to compare' : 'Choose the first passage', book: last ? last.book : nav.book, chapter: last ? last.parts[0].chapter : nav.chapter,
      wholeChapter: true, actions: [['Add to comparison', p => { this.refs.push(NoteFormat.refLabel(p.book, p.chapter, p.verses)); this.render(); }]]
    });
  },

  // Compare on the verse bar: known parallels for those verses, or any passage the reader picks.
  fromSelection(book, chapter, verses) {
    const ref = NoteFormat.refLabel(book, chapter, verses), known = this.forChapter(book, chapter, verses);
    const own = () => { this.open([ref], 'My comparison'); this.add(); };
    if (!known.length) { own(); return; }
    const sheet = openSheet('comparePick', 'Compare', `<h2 class="serif nb-title">Compare ${escapeText(ref)}</h2>${known.map((p, i) => `<button type="button" class="cmp-item" data-i="${i}"><span class="row-title">${escapeText(p.title)}</span><span class="row-sub">${escapeText(p.refs.join(' \u00B7 '))}</span></button>`).join('')}
      <div class="nb-actions"><button type="button" class="secondary-btn" id="cmpOther">With a passage I choose</button></div>`);
    sheet.el.querySelectorAll('.cmp-item').forEach(b => { b.onclick = () => { const p = known[Number(b.dataset.i)]; sheet.close(true); this.open(p.refs, p.title); }; });
    sheet.el.querySelector('#cmpOther').onclick = () => { sheet.close(true); own(); };
  },

  // "Also told in": under a chapter's text.
  renderAlso(el, book, chapter) {
    const list = this.forChapter(book, chapter);
    if (!list.length) { el.innerHTML = ''; return; }
    el.innerHTML = `<details class="cmp-also"><summary>Compare with other passages (${list.length})</summary>${list.map((p, i) => `<button type="button" class="cmp-item" data-i="${i}">
      <span class="row-title">${escapeText(p.title)}</span><span class="row-sub">${escapeText(p.refs.join(' · '))}</span></button>`).join('')}</details>`;
    el.querySelectorAll('.cmp-item').forEach(b => { b.onclick = () => { const p = list[Number(b.dataset.i)]; this.open(p.refs, p.title); }; });
  }
};

if (typeof module !== 'undefined' && module.exports) module.exports = { PARALLELS, Compare };
