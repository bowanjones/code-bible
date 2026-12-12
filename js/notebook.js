// notebook.js
// Everything about writing and finding notes that isn't tied to the page you're reading:
//   VersePicker   choose a passage (type it, or pick book, chapter and verses)
//   NoteTools     the "+ Verse" and text-color buttons, shared by every note box
//   NoteEditor    write or edit one note: on verses, or a note of your own
//   SavedVerses   verses kept in sections you name, added with + and taken out with −
//   Notebook      Library > Notes: every note, with search, filters and tap to edit
// The notes themselves are in storage.js, and their formatting is in noteformat.js.

// One pop-up at a time per id. Returns { el, close }. beforeClose can return false to keep it open.
function openSheet(id, label, html, opts) {
  opts = opts || {};
  const old = document.getElementById(id);
  if (old) old.remove();
  const from = document.activeElement;
  const el = document.createElement('div');
  el.id = id;
  el.className = 'modal-overlay nb-sheet';
  el.style.display = 'flex';
  el.setAttribute('role', 'dialog');
  el.setAttribute('aria-modal', 'true');
  el.setAttribute('aria-label', label);
  el.innerHTML = `<div class="modal-card nb-card" tabindex="-1"><button type="button" class="nb-x" data-close aria-label="Close">&times;</button>${html}</div>`;
  document.body.appendChild(el);
  const close = force => {
    if (force !== true && opts.beforeClose && opts.beforeClose() === false) return;
    document.removeEventListener('keydown', onKey, true);
    el.remove();
    if (opts.onClose) opts.onClose();
    if (from && from.isConnected && from.focus) from.focus({ preventScroll: true });
  };
  const onKey = e => {
    const sheets = document.querySelectorAll('.nb-sheet');
    if (e.key === 'Escape' && sheets[sheets.length - 1] === el) { e.stopPropagation(); close(); }
  };
  document.addEventListener('keydown', onKey, true);
  el.addEventListener('click', e => { if (e.target === el) close(); });
  el.querySelectorAll('[data-close]').forEach(b => { b.onclick = () => close(); });
  el.querySelector('.nb-card').focus({ preventScroll: true });
  return { el, close };
}

// A row of color dots. `current` is ringed; the last one takes the color off.
function colorDots(current, label) {
  return `<span class="nb-dots" role="group" aria-label="${label}">${NoteFormat.COLORS.map(c =>
    `<button type="button" class="nb-dot nb-dot-${c}" data-color="${c}" aria-pressed="${c === current}" aria-label="${c[0].toUpperCase() + c.slice(1)}" title="${c[0].toUpperCase() + c.slice(1)}"></button>`).join('')}<button type="button" class="nb-dot nb-dot-none" data-color="" aria-pressed="${!current}" aria-label="No color" title="No color">&#8416;</button></span>`;
}

// ---------- choosing a passage ----------
const VersePicker = {
  // o: { title, book, chapter, verses, wholeChapter, actions: [[label, fn({ book, chapter, verses, texts })], ...] }
  open(o) {
    const s = { book: o.book || 'Genesis', chapter: o.chapter || 1, verses: new Set(o.verses || []), texts: {} };
    let token = 0, anchor = null;
    const sheet = openSheet('versePicker', o.title, `
      <h2 class="serif nb-title">${escapeText(o.title)}</h2>
      <input type="text" class="search" id="vpRef" placeholder="Type it: Luke 1:5-7" aria-label="Type a Bible reference" autocomplete="off">
      <div class="vp-selects"><select id="vpBook" aria-label="Book">${BOOKS.map(([b]) => `<option>${escapeText(b)}</option>`).join('')}</select><select id="vpChapter" aria-label="Chapter"></select></div>
      <div class="vp-verses" id="vpVerses"></div>
      <p class="vp-picked" id="vpPicked" aria-live="polite"></p>
      <div class="nb-actions">${o.actions.map(([label], i) => `<button type="button" class="${i ? 'secondary-btn' : 'primary-btn'}" data-act="${i}">${escapeText(label)}</button>`).join('')}</div>`);
    const $s = q => sheet.el.querySelector(q);
    const picked = () => [...s.verses].sort((a, b) => a - b);
    const sync = () => {
      sheet.el.querySelectorAll('.vp-verse').forEach(b => b.setAttribute('aria-pressed', String(s.verses.has(Number(b.dataset.v)))));
      const ok = s.verses.size > 0 || o.wholeChapter;
      $s('#vpPicked').textContent = s.verses.size ? NoteFormat.refLabel(s.book, s.chapter, picked()) : o.wholeChapter ? `${s.book} ${s.chapter} (the whole chapter)` : 'Tap the verses you want.';
      sheet.el.querySelectorAll('[data-act]').forEach(b => { b.disabled = !ok; });
    };
    const load = scroll => {
      const mine = ++token, list = $s('#vpVerses');
      s.texts = {};
      $s('#vpBook').value = s.book;
      $s('#vpChapter').innerHTML = Array.from({ length: chapterCount(s.book) }, (x, i) => `<option>${i + 1}</option>`).join('');
      $s('#vpChapter').value = s.chapter;
      list.innerHTML = '<p class="hint">Loading&hellip;</p>';
      sync();
      Bible.fetchChapter(s.book, s.chapter).then(d => {
        if (mine !== token) return;
        d.verses.forEach(v => { s.texts[v.verse] = v.text.trim(); });
        list.innerHTML = d.verses.map(v => `<button type="button" class="vp-verse" data-v="${v.verse}" aria-pressed="false"><b>${v.verse}</b> ${escapeText(v.text.trim())}</button>`).join('');
        list.querySelectorAll('.vp-verse').forEach(b => {
          b.onclick = e => {
            const v = Number(b.dataset.v);
            if (e.shiftKey && anchor) for (let i = Math.min(anchor, v); i <= Math.max(anchor, v); i++) s.verses.add(i);
            else if (s.verses.has(v)) s.verses.delete(v); else s.verses.add(v);
            anchor = v;
            sync();
          };
        });
        sync();
        const first = scroll && s.verses.size && list.querySelector(`[data-v="${picked()[0]}"]`);
        list.scrollTop = first ? first.offsetTop - list.offsetTop - 8 : 0;
      }).catch(() => { if (mine === token) list.innerHTML = '<p class="hint">Couldn’t load this chapter. Check your connection.</p>'; });
    };
    $s('#vpBook').onchange = e => { s.book = e.target.value; s.chapter = 1; s.verses.clear(); load(); };
    $s('#vpChapter').onchange = e => { s.chapter = Number(e.target.value); s.verses.clear(); load(); };
    $s('#vpRef').oninput = e => {
      const p = NoteFormat.parsePassage(e.target.value);
      if (!p) return;
      const moved = p.book !== s.book || p.chapter !== s.chapter;
      s.book = p.book; s.chapter = p.chapter; s.verses = new Set(p.verses);
      if (moved) load(true);
      else { sync(); const b = p.verses.length && $s(`.vp-verse[data-v="${p.verses[0]}"]`); if (b) $s('#vpVerses').scrollTop = b.offsetTop - $s('#vpVerses').offsetTop - 8; }
    };
    sheet.el.querySelectorAll('[data-act]').forEach(b => {
      b.onclick = async () => {
        const out = { book: s.book, chapter: s.chapter, verses: picked(), texts: s.texts };
        if (!Object.keys(out.texts).length) {                       // typed and pressed before the text arrived
          try { (await Bible.fetchChapter(out.book, out.chapter)).verses.forEach(v => { out.texts[v.verse] = v.text.trim(); }); } catch (e) { /* the reference still works */ }
        }
        sheet.close(true);
        o.actions[Number(b.dataset.act)][1](out);
      };
    });
    load(true);
  }
};

// ---------- "+ Verse" and text colors, for any note box ----------
const NoteTools = {
  html() {
    return `<span class="nt-tools"><button type="button" class="nt-verse" data-nt="verse" title="Put a verse in your note, where the cursor is">+ Verse</button>
      <span class="nt-colors" role="group" aria-label="Text color"><span class="nt-a" aria-hidden="true">A</span>${NoteFormat.COLORS.map(c =>
        `<button type="button" class="nb-dot nb-dot-${c}" data-textcolor="${c}" aria-label="${c} text" title="${c[0].toUpperCase() + c.slice(1)} text"></button>`).join('')}<button type="button" class="nb-dot nb-dot-none" data-textcolor="" aria-label="Remove text color" title="Remove text color">&#8416;</button></span></span>`;
  },

  // where(): { book, chapter } the picker should start at.
  bind(root, ta, onChange, where) {
    root.querySelectorAll('[data-nt], [data-textcolor]').forEach(b => { b.addEventListener('mousedown', e => e.preventDefault()); });   // keep the words selected
    const put = (text, start, end) => { ta.value = text; onChange(); ta.focus(); ta.setSelectionRange(start, end); };
    root.querySelector('[data-nt="verse"]').onclick = () => {
      const start = ta.selectionStart, end = ta.selectionEnd;
      const insert = (snippet, kind) => { const r = NoteFormat.insertAt(ta.value, start, end, snippet, kind); put(r.text, r.caret, r.caret); };
      VersePicker.open(Object.assign({ title: 'Add a verse to your note' }, where(), { verses: [], actions: [
        ['Add the verse', p => {
          const quote = NoteFormat.verseQuote(p.book, p.chapter, p.verses, p.texts);
          if (quote) insert(quote, 'block'); else insert(NoteFormat.refLabel(p.book, p.chapter, p.verses), 'inline');
        }],
        ['Just the reference', p => {
          const before = ta.value.slice(0, start), gap = before && !/[\s("“]$/.test(before) ? ' ' : '';
          insert(gap + NoteFormat.refLabel(p.book, p.chapter, p.verses), 'inline');
        }]
      ] }));
    };
    root.querySelectorAll('[data-textcolor]').forEach(b => {
      b.onclick = () => {
        if (ta.selectionStart === ta.selectionEnd) { toast('Select some words first, then tap a color.'); ta.focus(); return; }
        const r = NoteFormat.colorize(ta.value, ta.selectionStart, ta.selectionEnd, b.dataset.textcolor || null);
        put(r.text, r.start, r.end);
      };
    });
  },

  // Formatted notes: make the Bible references in them open the passage.
  bindRefs(root, before) {
    root.querySelectorAll('.nf-ref').forEach(b => {
      b.onclick = e => {
        e.stopPropagation();
        const p = NoteFormat.parsePassage(b.dataset.ref);
        if (!p) return;
        if (before && before() === false) return;
        openVerse(p.book, p.chapter, p.verses[0]);
      };
    });
  }
};

// ---------- one note ----------
const NoteEditor = {
  // note: { kind: 'verse', id, book, chapter, verses, text, color } or { kind: 'free', id?, title, text, color }
  open(note, onDone) {
    const s = { verses: (note.verses || []).slice(), color: note.color || null };
    const own = note.kind === 'free';
    const done = () => { VerseNotes.refresh(); if (onDone) onDone(); };
    const sheet = openSheet('noteEditor', own ? 'Note' : 'Note on verses', `
      <h2 class="serif nb-title">${note.id ? 'Edit note' : 'New note'}</h2>
      ${own ? `<input type="text" class="search" id="neTitle" maxlength="120" placeholder="Title (optional)" aria-label="Title" value="${escapeText(note.title || '')}">`
        : '<div class="ne-verses"><span id="neRef"></span><button type="button" class="nb-step" data-step="-1" aria-label="One verse fewer">&minus;</button><button type="button" class="nb-step" data-step="1" aria-label="One verse more">+</button><button type="button" class="link-btn" id="neChange">Change</button></div>'}
      <div class="nf-toolbar ne-tools">${NoteTools.html()}<button type="button" data-nf="heading" title="Heading"><b>H</b></button><button type="button" data-nf="bullet" title="Bullet point">&bull;</button><button type="button" id="nePreview" aria-pressed="false">Preview</button></div>
      <textarea id="neText" placeholder="Write anything. Tap + Verse to show what you’re writing about.">${escapeText(note.text || '')}</textarea>
      <div class="nf-preview ne-preview" id="nePreviewBox" hidden></div>
      <div class="ne-color"><span>${own ? 'Note color' : 'Color for this note and its verses'}</span><span id="neDots"></span></div>
      <div class="nb-actions"><button type="button" class="primary-btn" id="neSave">Save</button>${note.id ? '<button type="button" class="secondary-btn ne-delete" id="neDelete">Delete</button>' : ''}</div>`,
      { beforeClose: () => !changed() || confirm('Close without saving your changes?') });
    const $s = q => sheet.el.querySelector(q), ta = $s('#neText');
    const state = () => JSON.stringify([ta.value, own ? $s('#neTitle').value : s.verses, s.color]);
    const start = state();
    const changed = () => state() !== start;

    const drawDots = () => {
      $s('#neDots').innerHTML = colorDots(s.color, 'Note color');
      $s('#neDots').querySelectorAll('[data-color]').forEach(b => { b.onclick = () => { s.color = b.dataset.color || null; drawDots(); }; });
    };
    drawDots();
    if (!own) {
      const max = verseCount(note.book, note.chapter);
      const drawRef = () => {
        $s('#neRef').textContent = NoteFormat.refLabel(note.book, note.chapter, s.verses);
        $s('[data-step="-1"]').disabled = s.verses.length < 2;
        $s('[data-step="1"]').disabled = s.verses[s.verses.length - 1] >= max;
      };
      drawRef();
      sheet.el.querySelectorAll('[data-step]').forEach(b => {
        b.onclick = () => { if (b.dataset.step === '1') s.verses.push(s.verses[s.verses.length - 1] + 1); else s.verses.pop(); drawRef(); };
      });
      $s('#neChange').onclick = () => VersePicker.open({ title: 'Verses this note is about', book: note.book, chapter: note.chapter, verses: s.verses, actions: [['Use these verses', p => {
        if (p.book !== note.book || p.chapter !== note.chapter) { moveTo = p; note = Object.assign({}, note, { book: p.book, chapter: p.chapter }); }
        s.verses = p.verses;
        drawRef();
      }]] });
    }
    const home = { book: note.book, chapter: note.chapter };      // where the note is kept now
    let moveTo = null;

    NoteTools.bind(sheet.el, ta, () => {}, () => ({ book: note.book || nav.book, chapter: note.chapter || nav.chapter }));
    sheet.el.querySelectorAll('[data-nf]').forEach(b => {
      b.onclick = () => {
        const sn = NoteFormat.SNIPPETS[b.dataset.nf], r = NoteFormat.insertAt(ta.value, ta.selectionStart, ta.selectionEnd, sn.text, sn.kind);
        ta.value = r.text; ta.focus(); ta.setSelectionRange(r.caret, r.caret);
      };
    });
    $s('#nePreview').onclick = e => {
      const box = $s('#nePreviewBox'), show = box.hidden;
      if (show) {
        box.innerHTML = NoteFormat.toHtml(ta.value, { refs: true }) || '<p class="hint">Nothing here yet.</p>';
        NoteTools.bindRefs(box, () => { if (changed() && !confirm('Close without saving your changes?')) return false; sheet.close(true); });
      }
      box.hidden = !show;
      ta.hidden = show;
      e.currentTarget.textContent = show ? 'Edit' : 'Preview';
      e.currentTarget.setAttribute('aria-pressed', String(show));
    };
    $s('#neSave').onclick = () => {
      const text = ta.value.trim(), title = own ? $s('#neTitle').value.trim() : '';
      if (!text && !title) { toast('Write something first.'); return; }
      if (own) Storage.saveFreeNote({ id: note.id, title, text, color: s.color });
      else if (note.id && !moveTo) Storage.updateVerseNote(home.book, home.chapter, note.id, { text, verses: s.verses, color: s.color });
      else {
        Storage.addVerseNote(note.book, note.chapter, s.verses, text, s.color);
        if (note.id) Storage.deleteVerseNote(home.book, home.chapter, note.id);     // moved to another chapter
      }
      sheet.close(true);
      toast('Note saved');
      done();
    };
    if (note.id) $s('#neDelete').onclick = () => {
      if (!confirm('Delete this note?')) return;
      if (own) Storage.deleteFreeNote(note.id); else Storage.deleteVerseNote(home.book, home.chapter, note.id);
      sheet.close(true);
      done();
    };
    if (!note.id) ta.focus();
  }
};

// ---------- saved verses ----------
const SavedVerses = {
  // From the reading: which sections should these verses be in?
  openFor(book, chapter, verses) {
    const sheet = openSheet('savedSheet', 'Save verses', `<h2 class="serif nb-title">Save ${escapeText(NoteFormat.refLabel(book, chapter, verses))}</h2>
      <div id="svSections"></div>
      <form class="sv-new" id="svNew"><input type="text" class="search" maxlength="60" placeholder="New section, like Hope or Prayer" aria-label="New section name"><button type="submit" class="secondary-btn">Add</button></form>
      <p class="hint">Find these in Library &rsaquo; Notes &rsaquo; Saved verses.</p>
      <div class="nb-actions"><button type="button" class="primary-btn" data-close>Done</button></div>`);
    const box = sheet.el.querySelector('#svSections');
    const draw = () => {
      const all = Storage.savedSections();
      box.innerHTML = all.length ? all.map(s => {
        const has = Storage.savedIn(s.id, book, chapter), n = verses.filter(v => has.has(v)).length;
        return `<div class="sv-row" data-id="${s.id}"><span class="sv-name">${escapeText(s.name)}<small>${n === verses.length ? 'Saved here' : n ? `${n} of ${verses.length} saved here` : `${Storage.savedItems(s.id).length} saved`}</small></span>
          <button type="button" class="nb-step" data-add="0" aria-label="Take out of ${escapeText(s.name)}"${n ? '' : ' disabled'}>&minus;</button><button type="button" class="nb-step" data-add="1" aria-label="Add to ${escapeText(s.name)}"${n === verses.length ? ' disabled' : ''}>+</button></div>`;
      }).join('') : '<p class="hint">Sections keep your saved verses in groups. Name your first one below.</p>';
      box.querySelectorAll('[data-add]').forEach(b => {
        b.onclick = () => { Storage.changeSaved(b.closest('.sv-row').dataset.id, book, chapter, verses, b.dataset.add === '1'); draw(); };
      });
    };
    sheet.el.querySelector('#svNew').onsubmit = e => {
      e.preventDefault();
      const input = e.target.querySelector('input'), s = Storage.addSavedSection(input.value);
      if (!s) { input.focus(); return; }
      input.value = '';
      Storage.changeSaved(s.id, book, chapter, verses, true);
      draw();
    };
    draw();
  },

  // Library > Notes > Saved verses
  render(el) {
    const all = Storage.savedSections();
    el.innerHTML = `<p class="hint" style="margin-top:0;">Keep verses together in sections. Add one with +, take one out with &minus;. You can also save from the reading: tap verses, then Save.${Bible.isOnline(Bible.activeVersion()) ? ` This list shows the ${Bible.offlineVersion()}; tap a verse to read it in the ${Bible.activeVersion()}.` : ''}</p>
      ${all.map(s => `<section class="sv-section" data-id="${s.id}"><header><h3 class="serif">${escapeText(s.name)}</h3><button type="button" class="link-btn" data-do="rename">Rename</button><button type="button" class="link-btn" data-do="remove">Delete</button></header>
        ${Storage.savedItems(s.id).map(i => `<div class="sv-item" data-id="${i.id}"><button type="button" class="sv-open"><b>${escapeText(NoteFormat.refLabel(i.book, i.chapter, i.verses))}</b><span class="sv-text">&hellip;</span></button>
          <span class="sv-steps"><button type="button" class="nb-step" data-item="-1" aria-label="${i.verses.length > 1 ? 'One verse fewer' : 'Take out this verse'}">&minus;</button><button type="button" class="nb-step" data-item="1" aria-label="One verse more"${i.verses[i.verses.length - 1] >= verseCount(i.book, i.chapter) ? ' disabled' : ''}>+</button></span></div>`).join('') || '<p class="hint">Nothing here yet.</p>'}
        <button type="button" class="secondary-btn sv-add" data-do="add">+ Add a verse</button></section>`).join('')}
      <form class="sv-new" id="svNewLib"><input type="text" class="search" maxlength="60" placeholder="New section, like Hope or Prayer" aria-label="New section name"><button type="submit" class="secondary-btn">Add section</button></form>`;
    const again = () => this.render(el);
    el.querySelector('#svNewLib').onsubmit = e => { e.preventDefault(); if (Storage.addSavedSection(e.target.querySelector('input').value)) again(); };
    el.querySelectorAll('.sv-section').forEach(sec => {
      const s = all.find(x => x.id === sec.dataset.id), items = Storage.savedItems(s.id);
      sec.querySelector('[data-do="add"]').onclick = () => VersePicker.open({ title: `Add to ${s.name}`, book: nav.book, chapter: nav.chapter, actions: [['Add', p => { Storage.changeSaved(s.id, p.book, p.chapter, p.verses, true); again(); }]] });
      sec.querySelector('[data-do="rename"]').onclick = () => {
        const sheet = openSheet('renameSection', 'Rename section', `<h2 class="serif nb-title">Rename section</h2><form><input type="text" class="search" maxlength="60" aria-label="Section name" value="${escapeText(s.name)}"><div class="nb-actions"><button type="submit" class="primary-btn">Save</button></div></form>`);
        const input = sheet.el.querySelector('input');
        input.select();
        sheet.el.querySelector('form').onsubmit = e => { e.preventDefault(); Storage.renameSavedSection(s.id, input.value); sheet.close(); again(); };
      };
      sec.querySelector('[data-do="remove"]').onclick = () => {
        if (items.length && !confirm(`Delete “${s.name}” and the ${items.length} passage${items.length === 1 ? '' : 's'} saved in it?`)) return;
        Storage.removeSavedSection(s.id);
        again();
      };
      sec.querySelectorAll('.sv-item').forEach(row => {
        const i = items.find(x => x.id === row.dataset.id), last = i.verses[i.verses.length - 1];
        row.querySelector('.sv-open').onclick = () => openVerse(i.book, i.chapter, i.verses[0]);
        row.querySelector('[data-item="-1"]').onclick = () => { Storage.changeSaved(s.id, i.book, i.chapter, [last], false); again(); };
        row.querySelector('[data-item="1"]').onclick = () => { Storage.changeSaved(s.id, i.book, i.chapter, [last + 1], true); again(); };
        Bible.fetchChapter(i.book, i.chapter, { offline: true }).then(d => {
          row.querySelector('.sv-text').textContent = d.verses.filter(v => i.verses.includes(v.verse)).map(v => v.text.trim()).join(' ');
        }).catch(() => { row.querySelector('.sv-text').textContent = ''; });
      });
    });
  }
};

// ---------- Library > Notes ----------
const Notebook = {
  part: 'notes',            // 'notes' | 'saved'
  kind: 'all', color: '',   // filters
  KINDS: [['all', 'All'], ['free', 'My own'], ['verse', 'On verses'], ['general', 'Chapters'], ['devotional', 'Devotionals']],

  render() {
    document.querySelectorAll('#notebookTabs .seg-btn').forEach(b => { b.classList.toggle('active', b.dataset.nb === this.part); b.setAttribute('aria-pressed', String(b.dataset.nb === this.part)); });
    $('savedVerses').hidden = this.part !== 'saved';
    $('notebookNotes').hidden = this.part !== 'notes';
    if (this.part === 'saved') SavedVerses.render($('savedVerses')); else this.renderNotes();
  },

  renderNotes() {
    const all = collectAllNotes();
    const kinds = this.KINDS.filter(([k]) => k === 'all' || all.some(i => i.kind === k));
    const colors = NoteFormat.COLORS.filter(c => all.some(i => i.color === c));
    if (!kinds.some(([k]) => k === this.kind)) this.kind = 'all';
    if (!colors.includes(this.color)) this.color = '';
    $('noteSearch').style.display = all.length ? '' : 'none';
    $('hubNotesSortRow').style.display = all.length ? 'flex' : 'none';
    document.querySelectorAll('[data-hubsort]').forEach(b => b.classList.toggle('active', b.dataset.hubsort === hubSort));
    $('noteFilters').innerHTML = (kinds.length > 2 ? kinds.map(([k, label]) => `<button type="button" class="nb-chip" data-kind="${k}" aria-pressed="${k === this.kind}">${label}</button>`).join('') : '')
      + colors.map(c => `<button type="button" class="nb-dot nb-dot-${c}" data-only="${c}" aria-pressed="${c === this.color}" aria-label="Only ${c} notes" title="Only ${c} notes"></button>`).join('');
    $('noteFilters').querySelectorAll('[data-kind]').forEach(b => { b.onclick = () => { this.kind = b.dataset.kind; this.renderNotes(); }; });
    $('noteFilters').querySelectorAll('[data-only]').forEach(b => { b.onclick = () => { this.color = this.color === b.dataset.only ? '' : b.dataset.only; this.renderNotes(); }; });

    const q = $('noteSearch').value.trim().toLowerCase();
    const items = all.filter(i => (this.kind === 'all' || i.kind === this.kind) && (!this.color || i.color === this.color)
      && (!q || `${i.ref} ${i.title || ''} ${NoteFormat.toPlain(i.text)}`.toLowerCase().includes(q)));
    const at = i => (i.book ? bookIndex(i.book) : 999);
    if (hubSort === 'book') items.sort((a, b) => (at(a) - at(b)) || ((a.chapter || 0) - (b.chapter || 0)) || ((a.verses[0] || 0) - (b.verses[0] || 0)));
    else items.sort((a, b) => b.time - a.time);
    $('noteCount').textContent = `${items.length} note${items.length === 1 ? '' : 's'}`;

    const list = $('notesList');
    list.innerHTML = items.length ? '' : `<p class="hint">${all.length ? 'No notes match.' : 'Nothing saved yet. Start a note here, or tap a verse while reading, then +.'}</p>`;
    items.forEach(item => list.appendChild(this.card(item)));
  },

  card(item) {
    const card = document.createElement('div');
    card.className = 'note-card note-card-link' + (item.color ? ` nb-c-${item.color}` : '');
    card.innerHTML = `
      <div class="note-card-top">
        <span class="note-card-ref">${escapeText(item.ref)}</span>
        <button class="note-card-del" type="button" title="Delete" aria-label="Delete this note">&times;</button>
      </div>
      ${item.title ? `<p class="nb-note-title serif">${escapeText(item.title)}</p>` : ''}
      <div class="note-card-text nf-view">${NoteFormat.toHtml(item.text, { refs: true })}</div>
      <div class="nb-card-foot"><button type="button" class="link-btn" data-do="edit">Edit</button>${item.book ? `<button type="button" class="link-btn" data-do="read">Read ${escapeText(item.book)} ${item.chapter}</button>` : ''}</div>`;
    NoteTools.bindRefs(card);
    card.onclick = () => this.edit(item);
    card.querySelector('[data-do="edit"]').onclick = e => { e.stopPropagation(); this.edit(item); };
    const read = card.querySelector('[data-do="read"]');
    if (read) read.onclick = e => { e.stopPropagation(); openVerse(item.book, item.chapter, item.verses[0]); };
    card.querySelector('.note-card-del').onclick = e => {
      e.stopPropagation();
      if (!confirm('Delete this note?')) return;
      if (item.kind === 'verse') Storage.deleteVerseNote(item.book, item.chapter, item.id);
      else if (item.kind === 'free') Storage.deleteFreeNote(item.id);
      else if (item.kind === 'devotional') Storage.deleteDevotional(item.id);
      else Storage.setNotes(item.book, item.chapter, '');
      this.renderNotes();
    };
    return card;
  },

  edit(item) {
    if (item.kind === 'verse' || item.kind === 'free') { NoteEditor.open(item, () => this.renderNotes()); return; }
    if (item.kind === 'general') { goToChapterTab(item.book, item.chapter, 'notes'); return; }
    StoryEngine.ensureBookOfBeat(item.id).then(() => {
      const beat = StoryEngine.getBeat(item.id);
      if (beat && beat.devotional) openDevotionalModal(beat);
      else if (item.book) goToChapterTab(item.book, item.chapter, 'scripture');
    }).catch(() => toast('Couldn’t open that devotional. Check your connection and try again.'));
  },

  init() {
    document.querySelectorAll('#notebookTabs .seg-btn').forEach(b => { b.onclick = () => { this.part = b.dataset.nb; this.render(); }; });
    $('newNoteBtn').onclick = () => NoteEditor.open({ kind: 'free' }, () => this.renderNotes());
    $('noteSearch').oninput = () => this.renderNotes();
  }
};
