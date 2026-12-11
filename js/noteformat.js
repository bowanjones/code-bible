// noteformat.js
// A small formatting language for notes, so notes can have structure without a
// heavy editor. Everything here is pure (no DOM, no storage) and unit-tested in
// tests/unit/noteformat.test.js. notes.js builds the editor on top of it.
//
//   # Heading                a big heading        ## Subheading
//   - item                   a bullet             1. item   a numbered item
//   > text                   a quote (verses you add from the Scripture arrive as quotes)
//   ---                      a divider line
//   ===page===               a page break: a dashed bar on screen, a real page break when printed
//   **bold**   *italic*
//   {blue:text}              coloured text (red, orange, green, blue, purple, gold)
//   Luke 1:5-7               a Bible reference: a link you can tap when the notes are shown
//
// Notes stay plain text, so they still sync, merge, search and export like before.
// Text is always escaped before any markup is added, so a note can never inject HTML.

const NoteFormat = (() => {
  const PAGE = '===page===';

  const esc = s => String(s)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&#39;');

  // Applied to text that has ALREADY been escaped.
  // The text must hug the stars (no space just inside them), so "2 * 3 * 4" stays as written.
  const BOLD = /\*\*([^*\s](?:[^*\n]*[^*\s])?)\*\*/g;
  const ITALIC = /(^|[^*\w])\*([^*\s](?:[^*\n]*[^*\s])?)\*(?!\*)/g;
  // Coloured text. The colour is always one of these names, so it can only ever be a class name.
  const COLORS = ['gold', 'orange', 'red', 'purple', 'blue', 'green'];
  const COLOR = new RegExp(`\\{(${COLORS.join('|')}):([^{}\\n]+)\\}`, 'g');
  const inline = s => s.replace(BOLD, '<strong>$1</strong>').replace(ITALIC, '$1<em>$2</em>')
    .replace(COLOR, '<span class="nf-c nf-c-$1">$2</span>');

  // ---------- Bible references ----------
  // "Luke 1:5-7", "1 John 4:8, 10", "Psalm 23" inside some text -> links (toHtml with { refs: true }).
  let refRe = null;
  function refRegex() {
    if (refRe) return refRe;
    const names = typeof BOOKS !== 'undefined' ? BOOKS.map(b => b[0]) : [];
    if (!names.length) return null;
    const alt = names.concat('Psalm').sort((a, b) => b.length - a.length).join('|');
    refRe = new RegExp(`(^|[^\\w])((?:${alt}) \\d{1,3}(?::\\d{1,3}(?:[-\u2013]\\d{1,3})?(?:, ?\\d{1,3}(?:[-\u2013]\\d{1,3})?(?![\\d:]))*)?)(?![\\w:])`, 'g');
    return refRe;
  }
  // "Luke 1:5-7, 9" -> { book, chapter, verses: [5,6,7,9] } (verses is empty for a whole chapter), or null.
  function parsePassage(text) {
    const m = String(text == null ? '' : text).trim().replace(/\u2013/g, '-').replace(/\s+/g, ' ')
      .match(/^((?:[1-3] ?)?[A-Za-z][A-Za-z .]*?)\.? (\d{1,3})(?:[:.] ?(\d[\d, -]*))?$/);
    if (!m || typeof BOOKS === 'undefined') return null;
    const name = m[1].toLowerCase().replace(/\./g, '').replace(/^([1-3]) ?/, '$1 ').replace(/^song of songs$/, 'song of solomon').replace(/^psalm$/, 'psalms');
    const row = BOOKS.find(([b]) => b.toLowerCase() === name)
      || (name.replace(/^[1-3] /, '').length >= 2 && BOOKS.find(([b]) => b.toLowerCase().startsWith(name)));
    const chapter = Number(m[2]);
    if (!row || chapter < 1 || chapter > row[1]) return null;
    const max = typeof verseCount === 'function' ? verseCount(row[0], chapter) : 176;
    const verses = new Set();
    for (const part of (m[3] || '').split(',').map(p => p.replace(/\s/g, '')).filter(Boolean)) {
      const r = part.match(/^(\d+)(?:-(\d+))?$/);
      if (!r) return null;
      const a = Number(r[1]), b = Number(r[2] || r[1]);
      if (a < 1 || b < a || b > max) return null;
      for (let v = a; v <= b; v++) verses.add(v);
    }
    return { book: row[0], chapter, verses: [...verses].sort((a, b) => a - b) };
  }
  // [5,6,7,9] -> "5-7, 9"
  function verseList(verses) {
    const out = [];
    Array.from(new Set(verses)).sort((a, b) => a - b).forEach(v => {
      const last = out[out.length - 1];
      if (last && v === last[1] + 1) last[1] = v; else out.push([v, v]);
    });
    return out.map(([a, b]) => (a === b ? `${a}` : `${a}-${b}`)).join(', ');
  }
  const refLabel = (book, chapter, verses) => `${book} ${chapter}${verses && verses.length ? ':' + verseList(verses) : ''}`;
  // Adds links to HTML made by toHtml, touching only the text between tags.
  function linkRefs(html) {
    const re = refRegex();
    if (!re) return html;
    return html.split(/(<[^>]*>)/).map(part => (part.startsWith('<') ? part
      : part.replace(re, (m, pre, ref) => (parsePassage(ref) ? `${pre}<button type="button" class="nf-ref" data-ref="${ref}">${ref}</button>` : m)))).join('');
  }

  const isRule = t => /^-{3,}$/.test(t);

  // ---------- notes -> HTML ----------
  // opts.refs: make Bible references tappable (buttons with data-ref).
  function toHtml(text, opts) {
    const lines = String(text == null ? '' : text).replace(/\r\n?/g, '\n').split('\n');
    const out = [];
    let para = [];
    const closePara = () => {
      if (para.length) { out.push('<p>' + para.map(l => inline(esc(l))).join('<br>') + '</p>'); para = []; }
    };
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i].trimEnd();
      const t = line.trim();
      let m;
      if (t === '') { closePara(); continue; }
      if (t === PAGE) { closePara(); out.push('<div class="nf-pagebreak" role="separator"><span>Page break</span></div>'); continue; }
      if (isRule(t)) { closePara(); out.push('<hr class="nf-rule">'); continue; }
      if ((m = line.match(/^(#{1,2})\s+(.*)$/))) {
        closePara();
        const level = m[1].length;
        out.push(`<h${level + 2} class="nf-h${level}">${inline(esc(m[2]))}</h${level + 2}>`);
        continue;
      }
      if (/^>\s?/.test(line)) {
        closePara();
        const quote = [];
        while (i < lines.length && /^>\s?/.test(lines[i])) { quote.push(lines[i].replace(/^>\s?/, '').trimEnd()); i++; }
        i--;
        out.push('<blockquote>' + quote.map(l => inline(esc(l))).join('<br>') + '</blockquote>');
        continue;
      }
      if (/^[-*]\s+/.test(line)) {
        closePara();
        const items = [];
        while (i < lines.length && /^[-*]\s+/.test(lines[i])) { items.push(lines[i].replace(/^[-*]\s+/, '').trimEnd()); i++; }
        i--;
        out.push('<ul>' + items.map(l => `<li>${inline(esc(l))}</li>`).join('') + '</ul>');
        continue;
      }
      if (/^\d+[.)]\s+/.test(line)) {
        closePara();
        const items = [];
        while (i < lines.length && /^\d+[.)]\s+/.test(lines[i])) { items.push(lines[i].replace(/^\d+[.)]\s+/, '').trimEnd()); i++; }
        i--;
        out.push('<ol>' + items.map(l => `<li>${inline(esc(l))}</li>`).join('') + '</ol>');
        continue;
      }
      para.push(line);
    }
    closePara();
    const html = out.join('');
    return opts && opts.refs ? linkRefs(html) : html;
  }

  // ---------- notes -> plain text (for cards and previews: no markers) ----------
  function toPlain(text) {
    return String(text == null ? '' : text).replace(/\r\n?/g, '\n').split('\n').map(l => {
      const t = l.trim();
      if (t === PAGE || isRule(t)) return '';
      return l.replace(/^#{1,2}\s+/, '').replace(/^>\s?/, '').replace(/^[-*]\s+/, '\u2022 ')
        .replace(COLOR, '$2').replace(BOLD, '$1').replace(ITALIC, '$1$2');
    }).join('\n').replace(/\n{3,}/g, '\n\n').trim();
  }

  // ---------- inserting at the cursor ----------
  // kind:
  //   'inline'  drop the text in exactly where the cursor is
  //   'prefix'  start a new line with it (headings, bullets); caret ends right after it
  //   'block'   its own paragraph, with a blank line before and after (quotes, dividers, page breaks)
  // Returns { text, caret }. A selection (start..end) is replaced.
  function insertAt(text, start, end, snippet, kind) {
    text = String(text == null ? '' : text);
    start = Math.max(0, Math.min(Number.isFinite(start) ? start : text.length, text.length));
    end = Math.max(start, Math.min(Number.isFinite(end) ? end : start, text.length));
    const before = text.slice(0, start), after = text.slice(end);

    if (kind === 'prefix') {
      const pre = before === '' || before.endsWith('\n') ? '' : '\n';
      return { text: before + pre + snippet + after, caret: before.length + pre.length + snippet.length };
    }
    if (kind === 'block') {
      const pre = before === '' ? '' : before.endsWith('\n\n') ? '' : before.endsWith('\n') ? '\n' : '\n\n';
      const lead = after.match(/^\n{0,2}/)[0].length;
      const post = '\n'.repeat(2 - lead);
      return { text: before + pre + snippet + post + after, caret: before.length + pre.length + snippet.length + 2 };
    }
    return { text: before + snippet + after, caret: before.length + snippet.length };
  }

  // Colours the selected text (color null: takes the colour off). A selection over several lines
  // colours each line on its own, leaving the "- ", "> " or "## " at its start alone.
  // Returns { text, start, end } with the same words still selected.
  function colorize(text, start, end, color) {
    text = String(text == null ? '' : text);
    start = Math.max(0, Math.min(start, text.length)); end = Math.max(start, Math.min(end, text.length));
    // Selecting the words inside {blue:words} means the whole thing.
    const open = text.slice(0, start).match(/\{[a-z]+:$/);
    if (open && text[end] === '}') { start -= open[0].length; end += 1; }
    const body = text.slice(start, end).replace(COLOR, '$2');
    if (color && !COLORS.includes(color)) color = null;
    const next = !color ? body : body.split('\n').map(line => {
      const m = line.match(/^(\s*(?:#{1,2}\s+|>\s?|[-*]\s+|\d+[.)]\s+)?)(.*?)(\s*)$/);
      const words = m[2].replace(/[{}]/g, '');
      return words ? `${m[1]}{${color}:${words}}${m[3]}` : line;
    }).join('\n');
    return { text: text.slice(0, start) + next + text.slice(end), start, end: start + next.length };
  }

  // ---------- quoting verses ----------
  // Consecutive verses become one quote; separate runs become separate quotes.
  //   > “And God said, Let there be light: and there was light.” — Genesis 1:3
  function verseQuote(book, chapter, verses, texts) {
    const nums = Array.from(new Set(verses)).filter(Number.isInteger).sort((a, b) => a - b);
    const groups = [];
    nums.forEach(v => {
      const last = groups[groups.length - 1];
      if (last && v === last[last.length - 1] + 1) last.push(v); else groups.push([v]);
    });
    return groups.map(g => {
      const body = g.map(v => String((texts && texts[v]) || '').replace(/\s+/g, ' ').trim()).filter(Boolean).join(' ');
      if (!body) return '';
      const ref = g.length === 1 ? `${book} ${chapter}:${g[0]}` : `${book} ${chapter}:${g[0]}-${g[g.length - 1]}`;
      return `> \u201c${body}\u201d \u2014 ${ref}`;
    }).filter(Boolean).join('\n\n');
  }

  // An AI answer, saved into the notes as one quote: the question, the answer, and a reminder to
  // check it against Scripture. Every line starts with ">" so it stays a single block.
  function answerBlock(question, answer) {
    const q = String(question == null ? '' : question).replace(/\s+/g, ' ').trim();
    const lines = String(answer == null ? '' : answer).replace(/\r\n?/g, '\n').trim().split('\n')
      .map(l => (l.trim() === '' ? '>' : '> ' + l.trim()));
    return ['> **Question:** ' + q, '>', ...lines, '>', '> *AI study helper. Check it against Scripture.*'].join('\n');
  }

  const today = () => new Date().toLocaleDateString(undefined, { weekday: 'short', year: 'numeric', month: 'short', day: 'numeric' });

  // What the toolbar buttons insert.
  const SNIPPETS = {
    heading: { text: '## ', kind: 'prefix' },
    bullet: { text: '- ', kind: 'prefix' },
    divider: { text: '---', kind: 'block' },
    pagebreak: { text: PAGE, kind: 'block' }
  };

  // A printable document: a title, then the formatted notes.
  const printHtml = (title, text) => `<h1 class="nf-print-title">${esc(title)}</h1>` + toHtml(text);

  return { PAGE, SNIPPETS, COLORS, colorize, parsePassage, verseList, refLabel, toHtml, toPlain, insertAt, verseQuote, answerBlock, today, printHtml };
})();

if (typeof module !== 'undefined' && module.exports) module.exports = { NoteFormat };
