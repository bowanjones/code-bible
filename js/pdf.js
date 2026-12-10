// pdf.js
// Turns a note (in the NoteFormat language, see noteformat.js) into a real PDF file, right in
// the browser, with no library and no server. It's how notes are saved and shared as PDFs:
// printing isn't available everywhere (an app added to an iPhone home screen can't print, for
// one), but a file can always be saved or sent through the share sheet.
//
// It writes a small, plain PDF: Letter-size pages, the built-in Helvetica fonts, headings,
// paragraphs, bullets, numbered items, quotes, divider lines and page breaks (===page===),
// with page numbers at the bottom. Pure (no DOM), so it is unit-tested in Node
// (tests/unit/pdf.test.js).

const NotesPdf = (() => {
  const PAGE_W = 612, PAGE_H = 792, MARGIN = 60;
  const WIDTH = PAGE_W - MARGIN * 2;

  // Helvetica character widths (per 1000 units of font size) for printable ASCII 32..126.
  const W = [278, 278, 355, 556, 556, 889, 667, 191, 333, 333, 389, 584, 278, 333, 278, 278,
    556, 556, 556, 556, 556, 556, 556, 556, 556, 556, 278, 278, 584, 584, 584, 556, 1015,
    667, 667, 722, 722, 667, 611, 778, 722, 278, 500, 667, 556, 833, 722, 778, 667, 778, 722,
    667, 611, 722, 667, 944, 667, 667, 611, 278, 278, 278, 469, 556, 333,
    556, 556, 500, 556, 556, 278, 556, 556, 222, 222, 500, 222, 833, 556, 556, 556, 556, 333,
    500, 278, 556, 500, 722, 500, 500, 500, 334, 260, 334, 584];

  // Characters outside plain ASCII that the built-in fonts can show (Windows-1252 codes).
  const SPECIAL = {
    '‘': [0x91, 222], '’': [0x92, 222], '“': [0x93, 333], '”': [0x94, 333],
    '•': [0x95, 350], '–': [0x96, 556], '—': [0x97, 1000], '…': [0x85, 1000],
    ' ': [0x20, 278]
  };

  // Text -> [{ code, width }], one per character, swapping anything unprintable for '?'.
  function glyphs(text) {
    const out = [];
    for (const ch of String(text)) {
      const c = ch.charCodeAt(0);
      if (c >= 32 && c <= 126) out.push({ code: c, w: W[c - 32] });
      else if (SPECIAL[ch]) out.push({ code: SPECIAL[ch][0], w: SPECIAL[ch][1] });
      else if (c >= 0xA1 && c <= 0xFF) out.push({ code: c, w: 556 });
      else if (c === 9) out.push({ code: 32, w: 278 });
      else out.push({ code: 63, w: 556 });
    }
    return out;
  }

  const widthOf = (text, size, bold) => glyphs(text).reduce((n, g) => n + g.w, 0) * size / 1000 * (bold ? 1.06 : 1);

  // A PDF string: brackets and backslashes escaped, anything past ASCII written as octal.
  function pdfString(text) {
    return '(' + glyphs(text).map(g => {
      if (g.code === 40 || g.code === 41 || g.code === 92) return '\\' + String.fromCharCode(g.code);
      if (g.code > 126) return '\\' + g.code.toString(8).padStart(3, '0');
      return String.fromCharCode(g.code);
    }).join('') + ')';
  }

  // Split text into lines no wider than `max` points (long words are broken).
  function wrap(text, size, bold, max) {
    const words = String(text).split(/\s+/).filter(Boolean);
    const lines = [];
    let line = '';
    words.forEach(word => {
      const tryLine = line ? line + ' ' + word : word;
      if (widthOf(tryLine, size, bold) <= max) { line = tryLine; return; }
      if (line) lines.push(line);
      line = word;
      while (widthOf(line, size, bold) > max) {
        let cut = line.length - 1;
        while (cut > 1 && widthOf(line.slice(0, cut), size, bold) > max) cut--;
        lines.push(line.slice(0, cut));
        line = line.slice(cut);
      }
    });
    if (line) lines.push(line);
    return lines.length ? lines : [''];
  }

  const plainInline = s => String(s).replace(/\{(?:gold|orange|red|purple|blue|green):([^{}\n]+)\}/g, '$1').replace(/\*\*([^*]+)\*\*/g, '$1').replace(/(^|[^*\w])\*([^*\s][^*]*)\*/g, '$1$2');

  // NoteFormat text -> blocks to lay out.
  function blocks(text) {
    const out = [];
    let para = [];
    const close = () => { if (para.length) { out.push({ kind: 'p', text: para.join(' ') }); para = []; } };
    String(text == null ? '' : text).replace(/\r\n?/g, '\n').split('\n').forEach(raw => {
      const line = raw.trimEnd(), t = line.trim();
      let m;
      if (!t) { close(); const prev = out[out.length - 1]; if (prev && prev.kind === 'quote') prev.closed = true; return; }
      if (t === '===page===') { close(); out.push({ kind: 'page' }); return; }
      if (/^-{3,}$/.test(t)) { close(); out.push({ kind: 'rule' }); return; }
      if ((m = line.match(/^(#{1,2})\s+(.*)$/))) { close(); out.push({ kind: m[1].length === 1 ? 'h1' : 'h2', text: m[2] }); return; }
      if ((m = line.match(/^>\s?(.*)$/))) {
        close();
        const prev = out[out.length - 1];
        if (prev && prev.kind === 'quote' && !prev.closed) prev.text += ' ' + m[1]; else out.push({ kind: 'quote', text: m[1] });
        return;
      }
      if ((m = line.match(/^[-*]\s+(.*)$/))) { close(); out.push({ kind: 'li', mark: '•', text: m[1] }); return; }
      if ((m = line.match(/^(\d+)[.)]\s+(.*)$/))) { close(); out.push({ kind: 'li', mark: m[1] + '.', text: m[2] }); return; }
      para.push(t);
    });
    close();
    return out;
  }

  // Lay the note out on pages. Returns an array of page content streams.
  function layout(title, text, footer) {
    const pages = [];
    let ops = [], y = PAGE_H - MARGIN;
    const newPage = () => { pages.push(ops); ops = []; y = PAGE_H - MARGIN; };
    const room = need => { if (y - need < MARGIN + 20) newPage(); };
    const textAt = (x, yy, size, font, s) => ops.push(`BT /${font} ${size} Tf ${x.toFixed(1)} ${yy.toFixed(1)} Td ${pdfString(s)} Tj ET`);
    const lines = (str, size, font, indent, gapAfter, color) => {
      const bold = font === 'F2';
      const lead = size * 1.45;
      wrap(plainInline(str), size, bold, WIDTH - indent).forEach(l => {
        room(lead);
        y -= lead;
        if (color) ops.push(color + ' rg');
        textAt(MARGIN + indent, y, size, font, l);
        if (color) ops.push('0 0 0 rg');
      });
      y -= gapAfter;
    };

    if (title) { lines(title, 20, 'F2', 0, 4); ops.push(`0.66 0.47 0.25 RG 1.5 w ${MARGIN} ${y.toFixed(1)} m ${PAGE_W - MARGIN} ${y.toFixed(1)} l S`); y -= 16; }
    blocks(text).forEach(b => {
      if (b.kind === 'page') { newPage(); return; }
      if (b.kind === 'rule') { room(20); y -= 10; ops.push(`0.75 0.75 0.75 RG 0.8 w ${MARGIN} ${y.toFixed(1)} m ${PAGE_W - MARGIN} ${y.toFixed(1)} l S`); y -= 10; return; }
      if (b.kind === 'h1') { y -= 6; lines(b.text, 16, 'F2', 0, 4); return; }
      if (b.kind === 'h2') { y -= 4; lines(b.text, 13.5, 'F2', 0, 3); return; }
      if (b.kind === 'li') {
        room(11.5 * 1.45);
        textAt(MARGIN + 6, y - 11.5 * 1.45, 11.5, 'F1', b.mark);
        lines(b.text, 11.5, 'F1', 24, 2);
        return;
      }
      if (b.kind === 'quote') {
        const top = y;
        lines(b.text, 11.5, 'F3', 16, 0, '0.25 0.3 0.35');
        ops.push(`0.66 0.47 0.25 RG 2 w ${MARGIN + 4} ${Math.min(top - 3, PAGE_H - MARGIN).toFixed(1)} m ${MARGIN + 4} ${(y - 3).toFixed(1)} l S`);
        y -= 8;
        return;
      }
      lines(b.text, 11.5, 'F1', 0, 8);
    });
    pages.push(ops);
    // Page numbers (and an optional line of credit) along the bottom.
    return pages.map((p, i) => p.concat([
      '0.45 0.45 0.45 rg',
      `BT /F1 9 Tf ${MARGIN} 34 Td ${pdfString(footer || '')} Tj ET`,
      `BT /F1 9 Tf ${(PAGE_W - MARGIN - widthOf(`Page ${i + 1} of ${pages.length}`, 9)).toFixed(1)} 34 Td ${pdfString(`Page ${i + 1} of ${pages.length}`)} Tj ET`,
      '0 0 0 rg'
    ]).join('\n'));
  }

  // The whole file, as a string of single-byte characters (all ASCII).
  function build(title, text, footer) {
    const streams = layout(title, text, footer);
    const objs = [];
    const add = body => { objs.push(body); return objs.length; };
    const catalog = add(null), pagesObj = add(null);
    const f1 = add('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>');
    const f2 = add('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>');
    const f3 = add('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Oblique /Encoding /WinAnsiEncoding >>');
    const kids = streams.map(s => {
      const content = add(`<< /Length ${s.length} >>\nstream\n${s}\nendstream`);
      return add(`<< /Type /Page /Parent ${pagesObj} 0 R /MediaBox [0 0 ${PAGE_W} ${PAGE_H}] /Resources << /Font << /F1 ${f1} 0 R /F2 ${f2} 0 R /F3 ${f3} 0 R >> >> /Contents ${content} 0 R >>`);
    });
    objs[catalog - 1] = `<< /Type /Catalog /Pages ${pagesObj} 0 R >>`;
    objs[pagesObj - 1] = `<< /Type /Pages /Kids [${kids.map(k => k + ' 0 R').join(' ')}] /Count ${kids.length} >>`;
    let out = '%PDF-1.4\n';
    const offsets = objs.map((body, i) => { const at = out.length; out += `${i + 1} 0 obj\n${body}\nendobj\n`; return at; });
    const xref = out.length;
    out += `xref\n0 ${objs.length + 1}\n0000000000 65535 f \n` + offsets.map(o => String(o).padStart(10, '0') + ' 00000 n \n').join('');
    out += `trailer\n<< /Size ${objs.length + 1} /Root ${catalog} 0 R >>\nstartxref\n${xref}\n%%EOF\n`;
    return out;
  }

  // As bytes, ready for a Blob or File.
  function bytes(title, text, footer) {
    const s = build(title, text, footer);
    const b = new Uint8Array(s.length);
    for (let i = 0; i < s.length; i++) b[i] = s.charCodeAt(i) & 0xFF;
    return b;
  }

  return { build, bytes, blocks, wrap, widthOf, pdfString };
})();

if (typeof module !== 'undefined' && module.exports) module.exports = { NotesPdf };
