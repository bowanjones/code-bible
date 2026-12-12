// crossrefs.js
// Cross-references: other verses that speak to the one you're reading ("See also"), shown in
// Study help. The data is OpenBible.info's (CC-BY), built from the public-domain Treasury of
// Scripture Knowledge by scripts/build-cross-refs.js into data/cross-refs/, one file per book.
//
// Each verse's list is [book number, chapter, verse] or, for a passage,
// [book number, chapter, verse, end chapter, end verse], most relevant first.
//
// If data/cross-refs/ hasn't been built, nothing shows: the feature waits quietly.

const CrossRefs = {
  index: undefined,          // undefined: not checked yet; null: no data on this site
  books: {},                 // book number -> its { 'c:v': [...] }, once loaded

  loadIndex() {
    if (this.index !== undefined) return Promise.resolve(this.index);
    if (this._indexing) return this._indexing;
    this._indexing = fetch('data/cross-refs/index.json')
      .then(r => (r.ok ? r.json() : null))
      .catch(() => null)
      .then(ix => { this.index = ix && Array.isArray(ix.files) && ix.files.length ? ix : null; return this.index; });
    return this._indexing;
  },

  // The files Settings > Offline saves along with the Bible.
  fileUrls() { return this.index ? this.index.files.map(f => 'data/cross-refs/' + f) : []; },

  bookNumber(book) { return BOOKS.findIndex(b => b[0] === book) + 1; },

  async loadBook(n) {
    if (this.books[n]) return this.books[n];
    const ix = await this.loadIndex();
    const prefix = String(n).padStart(2, '0') + '-';
    const file = ix && ix.files.find(f => f.startsWith(prefix));
    if (!file) return (this.books[n] = {});
    try {
      const r = await fetch('data/cross-refs/' + file);
      this.books[n] = r.ok ? await r.json() : {};
    } catch (e) { return {}; }          // offline and not saved: try again next time
    return this.books[n];
  },

  // Cross-references for some verses of a chapter, best first, without repeats; at most `max`.
  async forVerses(book, chapter, verses, max) {
    const n = this.bookNumber(book);
    if (n < 1 || !verses.length) return [];
    const data = await this.loadBook(n);
    const lists = verses.map(v => data[`${chapter}:${v}`] || []);
    const seen = new Set(), out = [];
    // Take turns between the verses, so the first verse doesn't crowd out the rest.
    for (let i = 0; out.length < (max || 15) && lists.some(l => i < l.length); i++) {
      lists.forEach(l => {
        const ref = l[i];
        if (!ref || out.length >= (max || 15)) return;
        const k = ref.join('.');
        if (seen.has(k) || (ref[0] === n && ref[1] === chapter && verses.includes(ref[2]))) return;
        seen.add(k);
        out.push(ref);
      });
    }
    return out;
  },

  // [43, 1, 1, 1, 3] -> "John 1:1-3"; [20, 8, 22, 9, 2] -> "Proverbs 8:22-9:2"
  label(ref) {
    const [b, c, v, ec, ev] = ref;
    const name = BOOKS[b - 1] ? BOOKS[b - 1][0] : '?';
    if (!ec) return `${name} ${c}:${v}`;
    return ec === c ? `${name} ${c}:${v}-${ev}` : `${name} ${c}:${v}-${ec}:${ev}`;
  },

  // Draws the "See also" list into `el` (Study help). onOpen(book, chapter, verse) opens one.
  async render(el, ctx, onOpen) {
    if (!el) return;
    const ix = await this.loadIndex();
    if (!ix) { el.innerHTML = ''; return; }
    const verses = (ctx.verses || []).slice(0, 6);
    if (!verses.length) {
      el.innerHTML = `<h3 class="study-h">See also</h3><p class="hint" style="margin-top:0;">Select a verse to see where else the Bible speaks to it.</p>`;
      return;
    }
    el.innerHTML = `<h3 class="study-h">See also</h3><p class="hint" style="margin-top:0;">Loading…</p>`;
    const refs = await this.forVerses(ctx.book, ctx.chapter, verses, 15);
    if (!el.isConnected) return;
    if (!refs.length) {
      el.innerHTML = `<h3 class="study-h">See also</h3><p class="hint" style="margin-top:0;">No cross-references for ${verses.length === 1 ? 'this verse' : 'these verses'}.</p>`;
      return;
    }
    el.innerHTML = `<h3 class="study-h">See also</h3>
      <div class="xref-list">${refs.map((r, i) => `<button type="button" class="xref" data-i="${i}">
        <span class="xref-ref">${escapeText(this.label(r))}</span><span class="xref-text"></span></button>`).join('')}</div>
      <p class="hint xref-credit">${escapeText(ix.credit || 'Cross-references from OpenBible.info, CC-BY')}${Bible.isOnline(Bible.activeVersion()) ? ` Previews: ${Bible.offlineVersion()}.` : ''}</p>`;
    el.querySelectorAll('.xref').forEach(btn => {
      const r = refs[Number(btn.dataset.i)];
      const book = BOOKS[r[0] - 1][0];
      btn.onclick = () => onOpen(book, r[1], r[2]);
      // A short preview of the verse, from the text saved on this device when possible.
      Bible.fetchChapter(book, r[1], { offline: true }).then(d => {
        const v = d.verses.find(x => x.verse === r[2]);
        if (v) btn.querySelector('.xref-text').textContent = v.text.trim().length > 140 ? v.text.trim().slice(0, 137) + '…' : v.text.trim();
      }).catch(() => {});
    });
  }
};
