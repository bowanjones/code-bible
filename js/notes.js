// notes.js
// Shared verse-selection + note-taking UI. Tap a verse to select it (tap more
// to extend the selection), a small "+" bar appears, tap it to type a note.
// Used by both the ordinary Bible-tab Scripture/Notes panels and the Story
// reading screen, so notes taken in either place show up in the same list.
//
// Two kinds of notes live here:
//   - verse notes: tap verses, then +, and the note is attached to those verses
//   - chapter notes: one free-form document per chapter, with a small toolbar
//     (headings, bullets, dividers, page breaks) and "Add to notes", which quotes the
//     selected verses into the document at your cursor. See js/noteformat.js.
// On a wide screen the reading and the chapter notes can sit side by side (app.js).

const VerseNotes = {
  selection: new Set(),
  currentBook: null,
  currentChapter: null,
  sortMode: 'verse', // 'verse' | 'newest' — used by renderPanel
  currentTexts: {},  // verse number -> text of the chapter on screen, for quoting into notes

  reset(book, chapter) {
    this.selection = new Set();
    this.currentBook = book;
    this.currentChapter = chapter;
  },

  // ---------- Scripture panel: clickable verses + note composer ----------
  // verseRange (optional): [start, end] — when given, only that slice of the
  // chapter is shown (used by Story beats that split a chapter into a few
  // reading stops). Selecting/noting verses still works normally; notes are
  // still stored against the real verse numbers, chapter-wide.
  renderScripture(container, book, chapter, verseRange) {
    this.reset(book, chapter);
    this.container = container;
    container.innerHTML = `<div class="bible-load-state">Loading ${book} ${chapter}&hellip;</div>`;
    Bible.fetchChapter(book, chapter)
      .then(data => {
        if (this.container !== container || this.currentBook !== book || this.currentChapter !== chapter) return;   // moved on while it loaded
        this.currentTexts = {};
        this.currentVersion = data.version;
        data.verses.forEach(v => { this.currentTexts[v.verse] = v.text.trim(); });
        const versesToShow = verseRange
          ? data.verses.filter(v => v.verse >= verseRange[0] && v.verse <= verseRange[1])
          : data.verses;
        const versesHtml = versesToShow.map(v => {
          const safe = Bible.escapeHtml(v.text.trim());
          return `<span class="verse" data-verse="${v.verse}"><span class="verse-number">${v.verse}</span>${safe} </span>`;
        }).join('');
        container.innerHTML = `
          ${data.fallback ? `<p class="hint version-note" id="versionFallback">${Bible.escapeHtml(data.fallback)} <button type="button" class="link-btn" id="versionRetry">Try again</button></p>` : ''}
          <div class="listen-bar"></div>
          <div class="bible-text" id="bibleTextVerses">${versesHtml}</div>
          ${data.note ? `<p class="hint version-note">${Bible.escapeHtml(data.note)}</p>` : ''}
          <p class="hint" id="bibleSourceHint">Source: ${Bible.escapeHtml(data.copyright.replace(/\.$/, ''))}. ${Bible.isOnline(data.version) ? `<a href="${Bible.ONLINE[data.version].site}" target="_blank" rel="noopener noreferrer">${Bible.ONLINE[data.version].label}</a> · <button type="button" class="link-btn" id="versionNotice">Copyright</button><br>` : ''}Tap a verse to select it, and tap more to add them. Then color them, save them, or tap + to write a note. <button type="button" class="link-btn" id="studyHelpOpen">Study help &rsaquo;</button></p>
          <div class="note-fab-bar" id="noteFabBar" style="display:none;">
            <span class="note-fab-top"><button type="button" class="note-fab-x" id="noteFabClear" title="Cancel selection" aria-label="Cancel selection">&times;</button>
              <span class="note-fab-label" id="noteFabLabel"></span>${colorDots(undefined, 'Highlight color')}</span>
            <span class="note-fab-actions">
              <button class="note-fab-quote" id="noteFabShare" type="button" title="Share the selected verses as a picture">Share</button>
              <button class="note-fab-quote" id="noteFabLookup" type="button" title="Look up the selected verses, or ask a question">Look up</button>
              <button class="note-fab-quote" id="noteFabSave" type="button" title="Keep the selected verses in a section of saved verses">Save</button>
              <button class="note-fab-quote" id="noteFabCompare" type="button" title="Read the selected verses next to another passage">Compare</button>
              <button class="note-fab-quote" id="noteFabQuote" type="button" title="Quote the selected verses in your chapter notes">Add to notes</button>
              <button class="note-fab" id="noteFabBtn" type="button" title="Attach a note to the selected verses">+</button>
            </span>
          </div>
          <div class="note-composer" id="noteComposer" style="display:none;">
            <label class="field-label" id="noteComposerLabel" for="noteComposerText">New note</label>
            <div class="nf-toolbar">${NoteTools.html()}</div>
            <textarea id="noteComposerText" placeholder="What do you want to remember about this?"></textarea>
            <div class="ne-color"><span>Color for this note and its verses</span><span id="noteComposerDots"></span></div>
            <div class="note-composer-actions">
              <button class="secondary-btn" id="noteComposerCancel" type="button">Cancel</button>
              <button class="primary-btn" id="noteComposerSave" type="button">Save note</button>
            </div>
          </div>`;
        this.bindVerses(container);
        this.paintVerses(container);
        if (typeof ReadAloud !== 'undefined') ReadAloud.mount(container, book, data.version);
        const retry = container.querySelector('#versionRetry'), notice = container.querySelector('#versionNotice');
        if (retry) retry.onclick = () => this.renderScripture(container, book, chapter, verseRange);
        if (notice) notice.onclick = () => Bible.openNotices();
        const meta = container.closest('#view-detail') && document.getElementById('detailMeta');
        if (meta) meta.textContent = meta.textContent.replace(/\w+$/, data.version);
        const focus = typeof takeVerseFocus === 'function' ? takeVerseFocus(book, chapter) : null;
        const target = focus && container.querySelector(`.verse[data-verse="${focus}"]`);
        if (target) {
          target.classList.add('verse-flash');
          setTimeout(() => target.scrollIntoView({ block: 'center', behavior: 'smooth' }), 60);
          setTimeout(() => target.classList.remove('verse-flash'), 2600);
        }
      })
      .catch(() => {
        const query = encodeURIComponent(`${book} ${chapter}`);
        container.innerHTML = `
          <div class="bible-error">Bible text could not be loaded directly. Use the links below if needed.</div>
          <a class="link-card" href="https://www.biblegateway.com/passage/?search=${query}&version=KJV" target="_blank" rel="noopener">
            <div class="lc-title">Read ${book} ${chapter} on Bible Gateway</div>
            <div class="lc-sub">Opens the full chapter text (KJV) in your browser</div>
          </a>`;
      });
  },

  bindVerses(container) {
    container.querySelectorAll('.verse').forEach(el => {
      el.onclick = () => {
        const v = parseInt(el.dataset.verse, 10);
        if (this.selection.has(v)) { this.selection.delete(v); el.classList.remove('selected'); }
        else { this.selection.add(v); el.classList.add('selected'); }
        this.updateFab(container);
      };
    });
    this.updateFab(container);
    const picked = () => Array.from(this.selection).sort((a, b) => a - b);
    container.querySelector('#noteFabClear').onclick = () => this.clearSelection(container);
    container.querySelectorAll('#noteFabBar [data-color]').forEach(b => {
      b.onclick = () => {
        Storage.setHighlight(this.currentBook, this.currentChapter, picked(), b.dataset.color || null);
        this.paintVerses(container);
        this.clearSelection(container);
      };
    });
    container.querySelector('#noteFabSave').onclick = () => SavedVerses.openFor(this.currentBook, this.currentChapter, picked());
    container.querySelector('#noteFabCompare').onclick = () => Compare.fromSelection(this.currentBook, this.currentChapter, picked());
    const ta = container.querySelector('#noteComposerText');
    NoteTools.bind(container.querySelector('#noteComposer'), ta, () => {}, () => ({ book: this.currentBook, chapter: this.currentChapter }));
    const fabBtn = container.querySelector('#noteFabBtn');
    if (fabBtn) fabBtn.onclick = () => this.openComposer(container);
    const helpBtn = container.querySelector('#studyHelpOpen');
    if (helpBtn) helpBtn.onclick = () => StudyHelp.open(this.studyContext(), helpBtn);
    const shareBtn = container.querySelector('#noteFabShare');
    if (shareBtn) shareBtn.onclick = () => {
      const ctx = this.studyContext();
      const verses = (ctx.verses || []).slice().sort((a, b) => a - b);
      const text = verses.map(v => (ctx.texts || {})[v] || '').join(' ').replace(/\s+/g, ' ').trim();
      if (!text || typeof ShareCard === 'undefined') return;
      const ref = `${StudyHelp.refLabel(ctx.book, ctx.chapter, verses)} ${ctx.version || 'KJV'}`;
      ShareCard.open({ text, ref, filename: StudyHelp.refLabel(ctx.book, ctx.chapter, verses),
        friendItem: { kind: 'scripture', book: ctx.book, chapter: ctx.chapter, verse: verses[0], ref, passage: text } });
    };
    const lookupBtn = container.querySelector('#noteFabLookup');
    if (lookupBtn) lookupBtn.onclick = () => StudyHelp.open(this.studyContext(), lookupBtn);
    const quoteBtn = container.querySelector('#noteFabQuote');
    if (quoteBtn) quoteBtn.onclick = () => {
      const verses = Array.from(this.selection).sort((a, b) => a - b);
      if (!this.addVersesToNotes(verses)) return;
      this.clearSelection(container);
    };
    const cancelBtn = container.querySelector('#noteComposerCancel');
    if (cancelBtn) cancelBtn.onclick = () => { this.closeComposer(container); this.updateFab(container); };
    const saveBtn = container.querySelector('#noteComposerSave');
    if (saveBtn) saveBtn.onclick = () => this.saveComposer(container);
  },

  clearSelection(container) {
    container.querySelectorAll('.verse.selected').forEach(el => el.classList.remove('selected'));
    this.selection.clear();
    this.updateFab(container);
  },

  // Marks on the page: each verse's color, and a pencil on every verse with a note.
  paintVerses(container) {
    const noted = new Set(), colors = Storage.verseColors(this.currentBook, this.currentChapter);
    Storage.getVerseNotes(this.currentBook, this.currentChapter).forEach(n => n.verses.forEach(v => noted.add(v)));
    container.querySelectorAll('.verse').forEach(el => {
      const v = Number(el.dataset.verse), icon = el.querySelector('.verse-note-icon');
      NoteFormat.COLORS.forEach(c => el.classList.toggle('hl-' + c, colors[v] === c));
      el.classList.toggle('has-note', noted.has(v));
      if (icon && !noted.has(v)) icon.remove();
      if (!icon && noted.has(v)) {
        const b = document.createElement('button');
        b.type = 'button'; b.className = 'verse-note-icon'; b.dataset.verse = v; b.title = 'View note'; b.innerHTML = '&#9998;';
        b.onclick = e => { e.stopPropagation(); this.toggleNotePopover(container, b, this.currentBook, this.currentChapter, v); };
        el.insertBefore(b, el.firstChild);
      }
    });
  },

  // A note was changed somewhere else (the editor): bring what's on screen up to date.
  refresh() {
    if (this.container && this.container.isConnected) this.paintVerses(this.container);
    if (this.panel && this.panel.container.isConnected && this.panel.container.querySelector('#verseNotesList')) this.drawVerseNotes(this.panel.container, this.panel.book, this.panel.chapter);
  },

  // ---------- Pencil icon on already-noted verses: quick-view popover ----------
  toggleNotePopover(container, icon, book, chapter, verseNum) {
    const already = this._popover && this._popover.dataset.verse === String(verseNum);
    this.closeNotePopover();
    if (already) return; // clicking the same pencil again just closes it
    const notes = Storage.getVerseNotes(book, chapter).filter(n => n.verses.includes(verseNum));
    if (!notes.length) return;

    const verseEl = container.querySelector(`.verse[data-verse="${verseNum}"]`);
    if (verseEl) verseEl.classList.add('popover-active');

    const pop = document.createElement('div');
    pop.className = 'note-popover';
    pop.dataset.verse = verseNum;
    pop.innerHTML = notes.map(n => `<div class="note-popover-text nf-view">${NoteFormat.toHtml(n.text, { refs: true })}</div><button type="button" class="link-btn" data-edit="${n.id}">Edit</button>`).join('<hr class="note-popover-divider">');
    pop.querySelectorAll('[data-edit]').forEach(b => {
      b.onclick = () => { const n = notes.find(x => x.id === b.dataset.edit); this.closeNotePopover(); NoteEditor.open(Object.assign({ kind: 'verse', book, chapter }, n)); };
    });
    NoteTools.bindRefs(pop, () => this.closeNotePopover());
    document.body.appendChild(pop);
    const rect = icon.getBoundingClientRect();
    const top = rect.bottom + window.scrollY + 6;
    const left = Math.max(12, Math.min(rect.left + window.scrollX, window.innerWidth - 272));
    pop.style.top = `${top}px`;
    pop.style.left = `${left}px`;
    this._popover = pop;
    this._popoverVerseEl = verseEl;

    // Any click outside the popover (or its pencil) closes it and returns to normal editing.
    setTimeout(() => {
      document.addEventListener('click', this._popoverOutsideHandler = (ev) => {
        if (pop.contains(ev.target) || ev.target === icon) return;
        this.closeNotePopover();
      });
    }, 0);
  },

  closeNotePopover() {
    if (this._popover) { this._popover.remove(); this._popover = null; }
    if (this._popoverVerseEl) { this._popoverVerseEl.classList.remove('popover-active'); this._popoverVerseEl = null; }
    if (this._popoverOutsideHandler) { document.removeEventListener('click', this._popoverOutsideHandler); this._popoverOutsideHandler = null; }
  },

  updateFab(container) {
    const bar = container.querySelector('#noteFabBar');
    const label = container.querySelector('#noteFabLabel');
    if (!bar) return;
    const n = this.selection.size;
    if (n === 0) { bar.style.display = 'none'; this.closeComposer(container); reserveBottomSpace(); return; }
    bar.style.display = 'flex';
    const list = Array.from(this.selection).sort((a, b) => a - b);
    label.textContent = `${n === 1 ? 'Verse' : 'Verses'} ${NoteFormat.verseList(list)}`;
    const colors = Storage.verseColors(this.currentBook, this.currentChapter), now = colors[list[0]];
    const all = list.every(v => colors[v] === now) ? now || '' : null;
    bar.querySelectorAll('[data-color]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.color === all)));
    reserveBottomSpace();
  },

  openComposer(container) {
    const bar = container.querySelector('#noteFabBar');
    if (bar) bar.style.display = 'none';
    const composer = container.querySelector('#noteComposer');
    composer.style.display = 'block';
    const ta = container.querySelector('#noteComposerText');
    ta.value = '';
    const verses = Array.from(this.selection).sort((a, b) => a - b);
    container.querySelector('#noteComposerLabel').textContent = `New note on ${NoteFormat.refLabel(this.currentBook, this.currentChapter, verses)}`;
    this.composerColor = Storage.verseColors(this.currentBook, this.currentChapter)[verses[0]] || null;      // match the verse
    const dots = container.querySelector('#noteComposerDots');
    const draw = () => {
      dots.innerHTML = colorDots(this.composerColor, 'Note color');
      dots.querySelectorAll('[data-color]').forEach(b => { b.onclick = () => { this.composerColor = b.dataset.color || null; draw(); }; });
    };
    draw();
    ta.focus();
    reserveBottomSpace();
  },

  closeComposer(container) {
    const composer = container.querySelector('#noteComposer');
    if (composer) composer.style.display = 'none';
    reserveBottomSpace();
  },

  saveComposer(container) {
    const ta = container.querySelector('#noteComposerText');
    const text = ta.value.trim();
    if (!text) return;
    const verses = Array.from(this.selection).sort((a, b) => a - b);
    Storage.addVerseNote(this.currentBook, this.currentChapter, verses, text, this.composerColor);
    this.refresh();
    this.clearSelection(container);
    this.closeComposer(container);
    this.updateFab(container);
  },

  // ---------- Quote verses into the chapter notes ----------
  // Goes in at the cursor if the notes box is on screen (side by side, or the Notes tab);
  // otherwise it is added to the end of this chapter's notes. Returns true if anything was added.
  addVersesToNotes(verses) {
    const quote = NoteFormat.verseQuote(this.currentBook, this.currentChapter, verses, this.currentTexts);
    return this.addBlockToNotes(quote);
  },

  // Puts a block of text (a quote, an answer) into this chapter's notes: at the cursor if the notes
  // box is on screen, otherwise at the end. Returns true if anything was added.
  addBlockToNotes(block) {
    if (!block) return false;
    const book = this.currentBook, chapter = this.currentChapter;
    const key = Storage.key(book, chapter);
    const box = Array.from(document.querySelectorAll('textarea#notesArea'))
      .find(t => t.dataset.key === key && t.offsetParent !== null);
    if (box) {
      const r = NoteFormat.insertAt(box.value, box.selectionStart, box.selectionEnd, block, 'block');
      box.value = r.text;
      Storage.setNotes(book, chapter, r.text);
      box.focus();
      box.setSelectionRange(r.caret, r.caret);
      if (r.caret >= box.value.length - 1) box.scrollTop = box.scrollHeight;     // keep the new text in view
      if (typeof toast === 'function') toast('Added to your notes');
    } else {
      const current = Storage.state.notes[key] || '';
      const r = NoteFormat.insertAt(current, current.length, current.length, block, 'block');
      Storage.setNotes(book, chapter, r.text);
      if (typeof toast === 'function') toast('Added to your chapter notes');
    }
    return true;
  },

  // What Study help needs to know: where the reader is, and which verses are selected (if any).
  studyContext() {
    const verses = Array.from(this.selection).sort((a, b) => a - b);
    return {
      book: this.currentBook, chapter: this.currentChapter, verses,
      texts: this.currentTexts, version: this.currentVersion || Bible.activeVersion()
    };
  },

  // ---------- Notes panel: list of verse notes for this chapter + chapter notes ----------
  // opts.editorFirst puts the chapter-notes editor above the verse notes (used beside the reading).
  renderPanel(container, book, chapter, opts) {
    opts = opts || {};
    const k = Storage.key(book, chapter);
    this.panel = { container, book, chapter };
    const verseNotesHtml = `
      <div class="note-sort-row">
        <span class="hint" style="margin:0;" id="verseNotesCount"></span>
        <div class="segmented note-sort-seg">
          <button class="seg-btn${this.sortMode === 'verse' ? ' active' : ''}" data-sort="verse">By verse</button>
          <button class="seg-btn${this.sortMode === 'newest' ? ' active' : ''}" data-sort="newest">Newest</button>
        </div>
      </div>
      <div id="verseNotesList"></div>`;
    const editorHtml = `
      <div class="nf-editor">
        <div class="segmented nf-tabs" role="tablist">
          <button type="button" class="seg-btn active" data-nftab="mine" role="tab" aria-selected="true">My notes</button>
          <button type="button" class="seg-btn" data-nftab="friends" role="tab" aria-selected="false">Friends&rsquo; notes</button>
        </div>
        <div class="nf-mine">
          <div id="nfShare"></div>
          <label class="field-label" style="margin-top:12px;">Chapter notes</label>
          <div class="nf-toolbar" role="toolbar" aria-label="Note formatting">
            ${NoteTools.html()}
            <button type="button" data-nf="heading" title="Heading"><b>H</b></button>
            <button type="button" data-nf="bullet" title="Bullet point">&bull;</button>
            <button type="button" data-nf="divider" title="Divider line">&mdash;</button>
            <button type="button" data-nf="pagebreak" title="Page break (starts a new page when printed)">Page break</button>
            <button type="button" data-nf="date" title="Insert today&rsquo;s date">Date</button>
            <span class="nf-spacer"></span>
            <span class="nf-size" role="group" aria-label="Text size">
              <button type="button" data-nf="smaller" title="Smaller text" aria-label="Smaller text"><span style="font-size:11px">A</span></button>
              <button type="button" data-nf="bigger" title="Bigger text" aria-label="Bigger text"><span style="font-size:16px">A</span></button>
            </span>
            <button type="button" data-nf="preview" aria-pressed="false" title="See how your notes will look">Preview</button>
            <button type="button" data-nf="print" title="Save as PDF, share or print">PDF &amp; share</button>
          </div>
          <textarea id="notesArea" data-key="${k}" placeholder="Take notes here. Select verses in the Scripture and press &ldquo;Add to notes&rdquo; to quote them where your cursor is.">${Bible.escapeHtml(Storage.state.notes[k] || '')}</textarea>
          <div class="nf-preview" id="notesPreview" style="display:none;"></div>
          <p class="hint">Saved automatically on this device, and to your account when you are signed in.</p>
        </div>
        <div class="nf-friends" id="nfFriends" style="display:none;"></div>
      </div>`;
    const verseBlock = `<div class="nf-verse-notes">${verseNotesHtml}</div>`;
    container.innerHTML = opts.editorFirst ? editorHtml + verseBlock : verseBlock + editorHtml;

    this.drawVerseNotes(container, book, chapter);
    container.querySelectorAll('.note-sort-seg .seg-btn').forEach(b => {
      b.onclick = () => {
        this.sortMode = b.dataset.sort;
        container.querySelectorAll('.note-sort-seg .seg-btn').forEach(x => x.classList.toggle('active', x === b));
        this.drawVerseNotes(container, book, chapter);
      };
    });
    this.bindEditor(container, book, chapter);
  },

  // The cards: tap one to edit it.
  drawVerseNotes(container, book, chapter) {
    const notes = Storage.getVerseNotes(book, chapter).slice().sort((a, b) => (this.sortMode === 'newest' ? b.createdAt - a.createdAt : a.verses[0] - b.verses[0]));
    const list = container.querySelector('#verseNotesList');
    container.querySelector('#verseNotesCount').textContent = `${notes.length} verse note${notes.length === 1 ? '' : 's'}`;
    list.innerHTML = notes.length ? '' : '<p class="hint">No verse notes yet. Head to Scripture, tap a verse, then the +.</p>';
    notes.forEach(n => {
      const card = document.createElement('div');
      card.className = 'note-card note-card-link' + (n.color ? ` nb-c-${n.color}` : '');
      card.innerHTML = `
        <div class="note-card-top">
          <span class="note-card-ref">${Bible.escapeHtml(NoteFormat.refLabel(book, chapter, n.verses))}</span>
          <button class="note-card-del" type="button" title="Delete" aria-label="Delete this note">&times;</button>
        </div>
        <div class="note-card-text nf-view">${NoteFormat.toHtml(n.text, { refs: true })}</div>
        <div class="nb-card-foot"><button type="button" class="link-btn">Edit</button></div>`;
      NoteTools.bindRefs(card);
      card.onclick = () => NoteEditor.open(Object.assign({ kind: 'verse', book, chapter }, n));
      card.querySelector('.note-card-del').onclick = e => {
        e.stopPropagation();
        Storage.deleteVerseNote(book, chapter, n.id);
        this.refresh();
      };
      list.appendChild(card);
    });
  },

  // ---------- The chapter-notes editor: toolbar, preview, print ----------
  bindEditor(container, book, chapter) {
    const ta = container.querySelector('#notesArea');
    const preview = container.querySelector('#notesPreview');
    const editor = container.querySelector('.nf-editor');
    const save = () => Storage.setNotes(book, chapter, ta.value);
    ta.oninput = save;
    NoteTools.bind(container.querySelector('.nf-toolbar'), ta, save, () => ({ book, chapter }));

    // Private / Friends for this chapter, and the friends' notes tab.
    if (typeof Friends !== 'undefined') {
      Friends.mountSharing(container.querySelector('#nfShare'), book, chapter, () => ta.value);
      const mine = container.querySelector('.nf-mine'), theirs = container.querySelector('#nfFriends');
      container.querySelectorAll('[data-nftab]').forEach(tab => {
        tab.onclick = () => {
          const showFriends = tab.dataset.nftab === 'friends';
          container.querySelectorAll('[data-nftab]').forEach(t => {
            const on = t === tab;
            t.classList.toggle('active', on);
            t.setAttribute('aria-selected', on ? 'true' : 'false');
          });
          mine.style.display = showFriends ? 'none' : '';
          theirs.style.display = showFriends ? '' : 'none';
          editor.classList.toggle('nf-viewing-friends', showFriends);
          const myVerseNotes = container.querySelector('.nf-verse-notes');                   // yours, so hidden while reading theirs
          if (myVerseNotes) myVerseNotes.style.display = showFriends ? 'none' : '';
          if (showFriends) Friends.renderNotes(theirs, book, chapter);
        };
      });
    }

    const apply = (text, kind) => {
      const r = NoteFormat.insertAt(ta.value, ta.selectionStart, ta.selectionEnd, text, kind);
      ta.value = r.text;
      save();
      ta.focus();
      ta.setSelectionRange(r.caret, r.caret);
    };

    container.querySelectorAll('.nf-toolbar [data-nf]').forEach(btn => {
      btn.onclick = () => {
        const what = btn.dataset.nf;
        if (what === 'preview') {
          const showing = preview.style.display === 'none';
          if (showing) { preview.innerHTML = NoteFormat.toHtml(ta.value, { refs: true }) || '<p class="hint">Nothing here yet.</p>'; NoteTools.bindRefs(preview); }
          preview.style.display = showing ? 'block' : 'none';
          ta.style.display = showing ? 'none' : '';
          editor.classList.toggle('nf-previewing', showing);
          btn.setAttribute('aria-pressed', showing ? 'true' : 'false');
          btn.textContent = showing ? 'Edit' : 'Preview';
          return;
        }
        if (what === 'print') {
          if (typeof exportNotes === 'function') exportNotes(`${book} ${chapter}`, ta.value);
          return;
        }
        if (what === 'smaller' || what === 'bigger') {
          if (typeof stepTextSize === 'function') stepTextSize(what === 'bigger' ? 1 : -1);
          return;
        }
        if (what === 'date') { apply(NoteFormat.today(), 'inline'); return; }
        const snippet = NoteFormat.SNIPPETS[what];
        if (snippet) apply(snippet.text, snippet.kind);
      };
    });
  }
};