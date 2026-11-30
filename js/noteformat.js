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
  const inline = s => s.replace(BOLD, '<strong>$1</strong>').replace(ITALIC, '$1<em>$2</em>');

  const isRule = t => /^-{3,}$/.test(t);

  // ---------- notes -> HTML ----------
  function toHtml(text) {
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
    return out.join('');
  }

  // ---------- notes -> plain text (for cards and previews: no markers) ----------
  function toPlain(text) {
    return String(text == null ? '' : text).replace(/\r\n?/g, '\n').split('\n').map(l => {
      const t = l.trim();
      if (t === PAGE || isRule(t)) return '';
      return l.replace(/^#{1,2}\s+/, '').replace(/^>\s?/, '').replace(/^[-*]\s+/, '\u2022 ')
        .replace(BOLD, '$1').replace(ITALIC, '$1$2');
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

  return { PAGE, SNIPPETS, toHtml, toPlain, insertAt, verseQuote, answerBlock, today, printHtml };
})();

if (typeof module !== 'undefined' && module.exports) module.exports = { NoteFormat };
