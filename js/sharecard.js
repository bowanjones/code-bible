// sharecard.js
// Share a verse (or a goal met, or a finished book) as a picture, like a verse image: pick a
// background, or use one of your own photos, and send it through the phone or computer's own
// share sheet (Messages, WhatsApp, Instagram, email...). Where a browser can't share files it
// saves the picture instead, and the words can always be copied.
//
// Everything is drawn on a canvas in the browser: the backgrounds are painted in code, and a
// photo you pick never leaves your device except in the picture you choose to share.
//
//   ShareCard.open({ eyebrow, text, ref, note, shareText, filename })
//     eyebrow    small line at the top ("Reading goal met")
//     text       the verse (or other words), shown large
//     ref        "Genesis 1:3 KJV"
//     note       optional line under it ("10 minutes a day · 3 days in a row")
//     shareText  the words sent along with the picture

const SHARE_BACKGROUNDS = [
  { id: 'dawn', name: 'Dawn', ink: '#3a2414', stops: ['#fbe3c4', '#f1b98f', '#d9876d'] },
  { id: 'night', name: 'Night sky', ink: '#f5f1e6', stops: ['#0b1020', '#16213f', '#2a3b66'], stars: true },
  { id: 'olive', name: 'Olive', ink: '#f7f3e8', stops: ['#28331f', '#4b5c34', '#7d8c55'] },
  { id: 'ocean', name: 'Sea', ink: '#f2f7fa', stops: ['#0c2b45', '#1d5878', '#3b8aa3'] },
  { id: 'sunset', name: 'Sunset', ink: '#fff6ec', stops: ['#2e1a45', '#9c3f4e', '#e9894f'] },
  { id: 'parchment', name: 'Parchment', ink: '#3b2a17', stops: ['#f6eedb', '#efe2c4', '#e3d0a8'], grain: true },
  { id: 'meadow', name: 'Meadow', ink: '#16301f', stops: ['#e8f1dc', '#c4dcb0', '#97c08a'], glow: true },
  { id: 'linen', name: 'Linen', ink: '#22303f', stops: ['#ffffff', '#f1f3f5', '#dfe6ec'] }
];

const ShareCard = {
  W: 1080, H: 1350,
  opts: null, bg: 'dawn', photo: null,

  open(opts) {
    this.opts = Object.assign({ eyebrow: '', text: '', ref: '', note: '', shareText: '', filename: 'code-bible' }, opts);
    if (!SHARE_BACKGROUNDS.some(b => b.id === this.bg) && this.bg !== 'photo') this.bg = 'dawn';
    const swatch = b => `<button type="button" class="sc-swatch${b.id === this.bg ? ' active' : ''}" data-bg="${b.id}" title="${escapeText(b.name)}" aria-label="${escapeText(b.name)} background" style="background:linear-gradient(160deg, ${b.stops.join(', ')});"></button>`;
    const canFiles = this.canShareFiles();
    Celebrate.overlay(`
      <p class="celebrate-eyebrow">Share</p>
      <div class="sc-preview"><canvas id="scCanvas" width="${this.W}" height="${this.H}" role="img" aria-label="${escapeText(this.opts.text + ' ' + this.opts.ref)}"></canvas></div>
      <p class="sc-label">Background</p>
      <div class="sc-swatches">
        ${SHARE_BACKGROUNDS.map(swatch).join('')}
        <label class="sc-swatch sc-photo${this.bg === 'photo' ? ' active' : ''}" title="Use a photo" aria-label="Use one of your photos">&#128247;<input type="file" accept="image/*" id="scPhoto" hidden></label>
      </div>
      <div class="celebrate-actions sc-actions">
        <button type="button" class="primary-btn" id="scShare">${canFiles ? 'Share' : 'Save image'}</button>
        <button type="button" class="secondary-btn" id="scCopy">Copy words</button>
      </div>
      ${this.opts.friendItem && typeof Shares !== 'undefined' ? '<button type="button" class="secondary-btn sc-friend" id="scFriend">Send to a friend in Code Bible</button>' : ''}
      ${canFiles ? '<button type="button" class="link-btn sc-save" id="scSave">Save image instead</button>' : ''}
      <button type="button" class="link-btn sc-close" data-close>Close</button>`, { className: 'sharecard' });
    const root = document.getElementById('celebrateOverlay');
    root.querySelectorAll('[data-bg]').forEach(b => { b.onclick = () => { this.bg = b.dataset.bg; this.markActive(root); this.draw(); }; });
    root.querySelector('#scPhoto').onchange = e => this.usePhoto(e.target.files && e.target.files[0], root);
    root.querySelector('#scShare').onclick = () => (canFiles ? this.share() : this.save());
    const save = root.querySelector('#scSave');
    if (save) save.onclick = () => this.save();
    root.querySelector('#scCopy').onclick = () => this.copy();
    const friend = root.querySelector('#scFriend');
    if (friend) friend.onclick = () => Shares.openComposer(this.opts.friendItem);
    // Draw once now, and again when the fonts are ready (so the serif is used).
    this.draw();
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => this.draw());
  },

  markActive(root) {
    root.querySelectorAll('.sc-swatch').forEach(s => s.classList.toggle('active', (s.dataset.bg || 'photo') === this.bg));
  },

  usePhoto(file, root) {
    if (!file || !/^image\//.test(file.type)) return;
    const img = new Image();
    img.onload = () => { this.photo = img; this.bg = 'photo'; this.markActive(root); this.draw(); };
    img.src = URL.createObjectURL(file);
  },

  // ------------------------------------------------------------------ drawing
  draw() {
    const c = document.getElementById('scCanvas');
    if (!c || !c.getContext) return;
    const ctx = c.getContext('2d');
    const { W, H } = this;
    const bg = SHARE_BACKGROUNDS.find(b => b.id === this.bg);
    let ink = '#ffffff';
    if (this.bg === 'photo' && this.photo) {
      const img = this.photo, s = Math.max(W / img.width, H / img.height);
      ctx.drawImage(img, (W - img.width * s) / 2, (H - img.height * s) / 2, img.width * s, img.height * s);
      const shade = ctx.createLinearGradient(0, 0, 0, H);
      shade.addColorStop(0, 'rgba(0,0,0,0.35)'); shade.addColorStop(0.5, 'rgba(0,0,0,0.5)'); shade.addColorStop(1, 'rgba(0,0,0,0.6)');
      ctx.fillStyle = shade; ctx.fillRect(0, 0, W, H);
    } else {
      const b = bg || SHARE_BACKGROUNDS[0];
      ink = b.ink;
      const g = ctx.createLinearGradient(0, 0, W * 0.4, H);
      b.stops.forEach((col, i) => g.addColorStop(i / (b.stops.length - 1), col));
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
      const rand = this.seeded(7);
      if (b.stars) {
        for (let i = 0; i < 160; i++) {
          ctx.globalAlpha = 0.25 + rand() * 0.6;
          ctx.fillStyle = '#fff';
          ctx.beginPath(); ctx.arc(rand() * W, rand() * H * 0.75, rand() * 2.4 + 0.4, 0, Math.PI * 2); ctx.fill();
        }
        ctx.globalAlpha = 1;
      }
      if (b.grain) {
        for (let i = 0; i < 2600; i++) { ctx.fillStyle = `rgba(90,60,20,${rand() * 0.05})`; ctx.fillRect(rand() * W, rand() * H, 2, 2); }
        ctx.strokeStyle = 'rgba(120,85,40,0.35)'; ctx.lineWidth = 3; ctx.strokeRect(44, 44, W - 88, H - 88);
      }
      if (b.glow) {
        const r = ctx.createRadialGradient(W * 0.78, H * 0.12, 10, W * 0.78, H * 0.12, W * 0.7);
        r.addColorStop(0, 'rgba(255,255,230,0.7)'); r.addColorStop(1, 'rgba(255,255,230,0)');
        ctx.fillStyle = r; ctx.fillRect(0, 0, W, H);
      }
    }

    const o = this.opts;
    const serif = '"Source Serif 4", Georgia, "Times New Roman", serif';
    const sans = 'Inter, "Helvetica Neue", Arial, sans-serif';
    const pad = 110, maxW = W - pad * 2;
    ctx.fillStyle = ink;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'alphabetic';

    // The words: as large as fits in the middle of the card.
    const quote = o.text ? `“${o.text.trim()}”` : '';
    let size = 76, lines = [];
    const room = H - 520;
    for (; size >= 30; size -= 2) {
      ctx.font = `500 ${size}px ${serif}`;
      lines = this.wrap(ctx, quote, maxW);
      if (lines.length * size * 1.32 <= room) break;
    }
    const lead = size * 1.32;
    const blockH = lines.length * lead + 30 + 44 + (o.note ? 54 : 0);
    let y = Math.max(240, (H - blockH) / 2) + size;
    ctx.font = `500 ${size}px ${serif}`;
    lines.forEach(l => { ctx.fillText(l, W / 2, y); y += lead; });

    y += 30 - lead + 54;
    ctx.font = `600 38px ${sans}`;
    ctx.globalAlpha = 0.9;
    if (o.ref) ctx.fillText(o.ref, W / 2, y);
    if (o.note) { ctx.font = `400 32px ${sans}`; ctx.globalAlpha = 0.8; ctx.fillText(o.note, W / 2, y + 54); }

    // Top line and the app's name at the bottom.
    ctx.globalAlpha = 0.85;
    if (o.eyebrow) {
      ctx.font = `700 30px ${sans}`;
      if ('letterSpacing' in ctx) ctx.letterSpacing = '5px';
      ctx.fillText(o.eyebrow.toUpperCase(), W / 2, 150);
      if ('letterSpacing' in ctx) ctx.letterSpacing = '0px';
    }
    ctx.globalAlpha = 0.7;
    ctx.font = `600 30px ${sans}`;
    ctx.fillText('Code Bible', W / 2, H - 92);
    ctx.globalAlpha = 1;
  },

  wrap(ctx, text, maxW) {
    const words = String(text).split(/\s+/).filter(Boolean);
    const lines = [];
    let line = '';
    words.forEach(w => {
      const t = line ? line + ' ' + w : w;
      if (ctx.measureText(t).width <= maxW || !line) line = t; else { lines.push(line); line = w; }
    });
    if (line) lines.push(line);
    return lines;
  },

  seeded(seed) { let s = seed; return () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; }; },

  // ------------------------------------------------------------------ sending
  canShareFiles() {
    try {
      const f = new File(['x'], 'x.png', { type: 'image/png' });
      return !!(navigator.canShare && navigator.share && navigator.canShare({ files: [f] }));
    } catch (e) { return false; }
  },

  blob() {
    const c = document.getElementById('scCanvas');
    return new Promise(res => c.toBlob(b => res(b), 'image/png'));
  },

  fileName() { return (this.opts.filename || 'code-bible').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') + '.png'; },

  wordsToSend() {
    const o = this.opts;
    const url = typeof appUrl === 'function' ? appUrl() : '';
    return o.shareText || [o.text ? `“${o.text.trim()}”` : '', o.ref, url].filter(Boolean).join('\n');
  },

  async share() {
    const b = await this.blob();
    const file = new File([b], this.fileName(), { type: 'image/png' });
    try {
      await navigator.share({ files: [file], text: this.wordsToSend() });
    } catch (e) {
      if (e && e.name === 'AbortError') return;
      this.save();
    }
  },

  async save() {
    const b = await this.blob();
    downloadBlob(b, this.fileName());
    if (typeof toast === 'function') toast('Image saved. You can send it from your photos or downloads.');
  },

  copy() {
    const text = this.wordsToSend();
    (navigator.clipboard ? navigator.clipboard.writeText(text) : Promise.reject()).then(
      () => toast('Copied, ready to paste.'), () => window.prompt('Copy this to share:', text));
  }
};

// Save a file to the device (Downloads on a computer, Files on an iPhone).
function downloadBlob(blob, name) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = name;
  document.body.appendChild(a);
  a.click();
  setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1500);
}

// Notes: save as a PDF, share the PDF, or print. Printing isn't possible everywhere (an app
// added to an iPhone home screen can't), so a PDF file is the main way out.
function exportNotes(title, text) {
  if (!String(text || '').trim()) { toast('Write something first, then you can save or share it.'); return; }
  const name = `${title} notes`;
  const file = () => new File([NotesPdf.bytes(`${title} — my notes`, text, `Code Bible · ${new Date().toLocaleDateString()}`)],
    name.toLowerCase().replace(/[^a-z0-9]+/g, '-') + '.pdf', { type: 'application/pdf' });
  let canFiles = false;
  try { canFiles = !!(navigator.canShare && navigator.share && navigator.canShare({ files: [file()] })); } catch (e) { canFiles = false; }
  Celebrate.overlay(`
    <p class="celebrate-eyebrow">Your notes</p>
    <h2 class="celebrate-title" style="font-size:24px;">${escapeText(title)}</h2>
    <p class="celebrate-sub">Save them as a PDF to keep, or send them to a friend.</p>
    <div class="export-actions">
      ${canFiles ? '<button type="button" class="primary-btn" id="exShare">Share PDF</button>' : ''}
      <button type="button" class="${canFiles ? 'secondary-btn' : 'primary-btn'}" id="exSave">Save as PDF</button>
      ${typeof Shares !== 'undefined' && Shares.parseChapterTitle(title) ? '<button type="button" class="secondary-btn" id="exFriend">Send to a friend in Code Bible</button>' : ''}
      <button type="button" class="secondary-btn" id="exPrint">Print</button>
    </div>
    <button type="button" class="link-btn sc-close" data-close>Close</button>`, { className: 'export-notes' });
  const root = document.getElementById('celebrateOverlay');
  const share = root.querySelector('#exShare');
  if (share) share.onclick = async () => {
    try { await navigator.share({ files: [file()], title: name }); Celebrate.close(); }
    catch (e) { if (!e || e.name !== 'AbortError') { downloadBlob(file(), file().name); toast('Saved as a PDF.'); } }
  };
  const friend = root.querySelector('#exFriend');
  if (friend) friend.onclick = () => {
    const at = Shares.parseChapterTitle(title);
    Shares.openComposer({ kind: 'note', book: at.book, chapter: at.chapter, ref: `${title} notes`, passage: text });
  };
  root.querySelector('#exSave').onclick = () => { const f = file(); downloadBlob(f, f.name); toast('Saved as a PDF.'); Celebrate.close(); };
  root.querySelector('#exPrint').onclick = () => {
    Celebrate.close();
    try { printNotes(title, text); }
    catch (e) { toast('Printing isn’t available here. Use Save as PDF instead.'); }
  };
}
