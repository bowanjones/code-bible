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
    container.innerHTML = `<div class="bible-load-state">Loading ${book} ${chapter}&hellip;</div>`;
    Bible.fetchChapter(book, chapter)
      .then(data => {
        this.currentTexts = {};
        data.verses.forEach(v => { this.currentTexts[v.verse] = v.text.trim(); });
        const notedVerses = new Set();
        Storage.getVerseNotes(book, chapter).forEach(n => n.verses.forEach(v => notedVerses.add(v)));
        const versesToShow = verseRange
          ? data.verses.filter(v => v.verse >= verseRange[0] && v.verse <= verseRange[1])
          : data.verses;
        const versesHtml = versesToShow.map(v => {
          const safe = Bible.escapeHtml(v.text.trim());
          const noted = notedVerses.has(v.verse) ? ' has-note' : '';
          const icon = notedVerses.has(v.verse)
            ? `<button type="button" class="verse-note-icon" data-verse="${v.verse}" title="View note">&#9998;</button>`
            : '';
          return `<span class="verse${noted}" data-verse="${v.verse}">${icon}<span class="verse-number">${v.verse}</span>${safe} </span>`;
        }).join('');
        container.innerHTML = `
          <div class="listen-bar"></div>
          <div class="bible-text" id="bibleTextVerses">${versesHtml}</div>
          <p class="hint" id="bibleSourceHint">Source: ${data.copyright}. Tap a verse to select it, tap more to extend the selection, then tap + to attach a note to it, or &ldquo;Add to notes&rdquo; to quote it in your chapter notes. <button type="button" class="link-btn" id="studyHelpOpen">Study help &rsaquo;</button></p>
          <div class="note-fab-bar" id="noteFabBar" style="display:none;">
            <span class="note-fab-label" id="noteFabLabel"></span>
            <span class="note-fab-actions">
              <button class="note-fab-quote" id="noteFabShare" type="button" title="Share the selected verses as a picture">Share</button>
              <button class="note-fab-quote" id="noteFabLookup" type="button" title="Look up the selected verses, or ask a question">Look up</button>
              <button class="note-fab-quote" id="noteFabQuote" type="button" title="Quote the selected verses in your chapter notes">Add to notes</button>
              <button class="note-fab" id="noteFabBtn" type="button" title="Attach a note to the selected verses">+</button>
            </span>
          </div>
          <div class="note-composer" id="noteComposer" style="display:none;">
            <label class="field-label">New note</label>
            <textarea id="noteComposerText" placeholder="What do you want to remember about this?"></textarea>
            <div class="note-composer-actions">
              <button class="secondary-btn" id="noteComposerCancel" type="button">Cancel</button>
              <button class="primary-btn" id="noteComposerSave" type="button">Save note</button>
            </div>
          </div>`;
        this.bindVerses(container);
        if (typeof ReadAloud !== 'undefined') ReadAloud.mount(container, book);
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
    container.querySelectorAll('.verse-note-icon').forEach(icon => {
      icon.onclick = (e) => {
        e.stopPropagation();
        this.toggleNotePopover(container, icon, this.currentBook, this.currentChapter, parseInt(icon.dataset.verse, 10));
      };
    });
    this.updateFab(container);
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
      verses.forEach(v => { const el = container.querySelector(`.verse[data-verse="${v}"]`); if (el) el.classList.remove('selected'); });
      this.selection.clear();
      this.updateFab(container);
    };
    const cancelBtn = container.querySelector('#noteComposerCancel');
    if (cancelBtn) cancelBtn.onclick = () => { this.closeComposer(container); this.updateFab(container); };
    const saveBtn = container.querySelector('#noteComposerSave');
    if (saveBtn) saveBtn.onclick = () => this.saveComposer(container);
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
    pop.innerHTML = notes.map(n => `<p class="note-popover-text">${Bible.escapeHtml(n.text)}</p>`).join('<hr class="note-popover-divider">');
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
    label.textContent = n === 1 ? `Verse ${list[0]} selected` : `Verses ${list.join(', ')} selected`;
    reserveBottomSpace();
  },

  openComposer(container) {
    const bar = container.querySelector('#noteFabBar');
    if (bar) bar.style.display = 'none';
    const composer = container.querySelector('#noteComposer');
    composer.style.display = 'block';
    const ta = container.querySelector('#noteComposerText');
    ta.value = '';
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
    Storage.addVerseNote(this.currentBook, this.currentChapter, verses, text);
    verses.forEach(v => {
      const el = container.querySelector(`.verse[data-verse="${v}"]`);
      if (el && !el.classList.contains('has-note')) {
        el.classList.add('has-note');
        const icon = document.createElement('button');
        icon.type = 'button';
        icon.className = 'verse-note-icon';
        icon.dataset.verse = v;
        icon.title = 'View note';
        icon.innerHTML = '&#9998;';
        icon.onclick = (e) => {
          e.stopPropagation();
          this.toggleNotePopover(container, icon, this.currentBook, this.currentChapter, v);
        };
        el.insertBefore(icon, el.firstChild);
      }
      if (el) el.classList.remove('selected');
    });
    this.selection.clear();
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
      texts: this.currentTexts, version: Bible.activeVersion()
    };
  },

  // ---------- Notes panel: list of verse notes for this chapter + chapter notes ----------
  // opts.editorFirst puts the chapter-notes editor above the verse notes (used beside the reading).
  renderPanel(container, book, chapter, opts) {
    opts = opts || {};
    const k = Storage.key(book, chapter);
    const notes = Storage.getVerseNotes(book, chapter);
    const sorted = notes.slice().sort((a, b) => {
      if (this.sortMode === 'newest') return b.createdAt - a.createdAt;
      return a.verses[0] - b.verses[0];
    });
    const verseNotesHtml = `
      <div class="note-sort-row">
        <span class="hint" style="margin:0;">${notes.length} verse note${notes.length === 1 ? '' : 's'}</span>
        <div class="segmented note-sort-seg">
          <button class="seg-btn${this.sortMode === 'verse' ? ' active' : ''}" data-sort="verse">By verse</button>
          <button class="seg-btn${this.sortMode === 'newest' ? ' active' : ''}" data-sort="newest">Newest</button>
        </div>
      </div>
      <div id="verseNotesList">${sorted.length ? '' : '<p class="hint">No verse notes yet. Head to Scripture, tap a verse, then the +.</p>'}</div>`;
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

    const list = container.querySelector('#verseNotesList');
    sorted.forEach(n => {
      const card = document.createElement('div');
      card.className = 'note-card note-card-link';
      const vLabel = n.verses.length === 1 ? `${n.verses[0]}` : `${n.verses[0]}-${n.verses[n.verses.length - 1]}`;
      card.innerHTML = `
        <div class="note-card-top">
          <span class="note-card-ref">${book} ${chapter}:${vLabel}</span>
          <button class="note-card-del" type="button" title="Delete">&times;</button>
        </div>
        <p class="note-card-text">${Bible.escapeHtml(n.text)}</p>`;
      card.onclick = () => goToChapterTab(book, chapter, 'scripture');
      card.querySelector('.note-card-del').onclick = (e) => {
        e.stopPropagation();
        Storage.deleteVerseNote(book, chapter, n.id);
        this.renderPanel(container, book, chapter);
      };
      list.appendChild(card);
    });

    container.querySelectorAll('.note-sort-seg .seg-btn').forEach(b => {
      b.onclick = () => { this.sortMode = b.dataset.sort; this.renderPanel(container, book, chapter); };
    });
    this.bindEditor(container, book, chapter);
  },

  // ---------- The chapter-notes editor: toolbar, preview, print ----------
  bindEditor(container, book, chapter) {
    const ta = container.querySelector('#notesArea');
    const preview = container.querySelector('#notesPreview');
    const editor = container.querySelector('.nf-editor');
    const save = () => Storage.setNotes(book, chapter, ta.value);
    ta.oninput = save;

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
          if (showing) preview.innerHTML = NoteFormat.toHtml(ta.value) || '<p class="hint">Nothing here yet.</p>';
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