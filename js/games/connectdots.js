// connectdots.js
// Connect the Dots, now a verse-path puzzle. The dots are the words of a verse, scattered over the
// board. Draw one continuous line through them in verse order (drag from word to word, or tap them
// one by one). Finishing reveals a picture that goes with the verse.
// The levels get harder: the verse text stops being shown, decoy words from a similar verse join in,
// the verses get longer, lines may not cross, and a clock counts down (finish fast for 3 stars).
//
// VersePathLogic (no DOM) is tested in Node (tests/unit/connectdots.test.js).

const VersePathLogic = (() => {
  const W = 340, H = 440, PILL_H = 30, GAP = 8;

  // Each verse is quoted from the KJV. `words` is the part of the verse to connect (in order);
  // decoys come from a verse that sounds alike, so you have to know which words belong.
  const LEVELS = [
    { ref: 'Psalm 23:1', text: 'The LORD is my shepherd; I shall not want.', words: 'The LORD is my shepherd I shall not want',
      pic: 'shepherd', guide: 'glow', decoys: [], noCross: false, time: 0,
      what: 'Start at the glowing word and draw through the verse in order.' },
    { ref: 'Genesis 1:1', text: 'In the beginning God created the heaven and the earth.', words: 'In the beginning God created the heaven and the earth',
      pic: 'earth', guide: 'text', decoys: [], noCross: false, time: 0,
      what: 'No glowing word this time. The verse is written below the board.' },
    { ref: 'Genesis 9:13', text: 'I do set my bow in the cloud, and it shall be for a token of a covenant between me and the earth.', words: 'I do set my bow in the cloud',
      pic: 'rainbow', guide: 'none', decoys: ['seen', 'bring', 'over'], noCross: false, time: 0,
      what: 'New: decoy words from Genesis 9:14 are mixed in. Only the reference is shown now.' },
    { ref: 'Psalm 119:105', text: 'Thy word is a lamp unto my feet, and a light unto my path.', words: 'Thy word is a lamp unto my feet and a light unto my path',
      pic: 'lamp', guide: 'none', decoys: ['commandment', 'law', 'way'], noCross: false, time: 70,
      what: 'New: the clock. Finish quickly for three stars. A decoy costs you 5 seconds.' },
    { ref: 'Genesis 15:5', text: 'Look now toward heaven, and tell the stars, if thou be able to number them.', words: 'Look now toward heaven and tell the stars if thou be able to number them',
      pic: 'stars', guide: 'none', decoys: ['sand', 'sea', 'shore', 'multiply'], noCross: true, time: 65,
      what: 'New: lines may not cross. Use Undo if you take a wrong turn.' },
    { ref: 'John 3:16', text: 'For God so loved the world, that he gave his only begotten Son, that whosoever believeth in him should not perish, but have everlasting life.', words: 'For God so loved the world that he gave his only begotten Son',
      pic: 'cross', guide: 'none', decoys: ['sent', 'manifested', 'into', 'because'], noCross: true, time: 55,
      what: 'Decoys from 1 John 4:9 this time, and less time.' },
    { ref: 'Proverbs 3:5', text: 'Trust in the LORD with all thine heart; and lean not unto thine own understanding.', words: 'Trust in the LORD with all thine heart and lean not unto thine own understanding',
      pic: 'heart', guide: 'none', decoys: ['soul', 'might', 'love', 'thy'], noCross: true, time: 50,
      what: 'Decoys from Deuteronomy 6:5, which also says “with all thine heart”.' },
    { ref: 'Joshua 1:9', text: 'Be strong and of a good courage; be not afraid, neither be thou dismayed: for the LORD thy God is with thee whithersoever thou goest.', words: 'Be strong and of a good courage be not afraid neither be thou dismayed',
      pic: 'shield', guide: 'none', decoys: ['fear', 'nor', 'them', 'forsake', 'fail'], noCross: true, time: 45,
      what: 'The last one: “be” comes three times, and the decoys are from Deuteronomy 31:6.' }
  ];

  const pillW = w => Math.max(46, 16 + w.length * 7.6);

  function rectsOverlap(a, b, gap) {
    return Math.abs(a.x - b.x) * 2 < a.w + b.w + gap * 2 && Math.abs(a.y - b.y) * 2 < a.h + b.h + gap * 2;
  }
  // Do segments p1-p2 and p3-p4 properly cross?
  function segCross(p1, p2, p3, p4) {
    const d = (a, b, c) => (b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x);
    const d1 = d(p3, p4, p1), d2 = d(p3, p4, p2), d3 = d(p1, p2, p3), d4 = d(p1, p2, p4);
    return ((d1 > 0 && d2 < 0) || (d1 < 0 && d2 > 0)) && ((d3 > 0 && d4 < 0) || (d3 < 0 && d4 > 0));
  }
  // Does segment a-b pass through the rectangle r (grown by pad)?
  function segHitsRect(a, b, r, pad) {
    const x0 = r.x - r.w / 2 - pad, x1 = r.x + r.w / 2 + pad, y0 = r.y - r.h / 2 - pad, y1 = r.y + r.h / 2 + pad;
    for (let i = 0; i <= 24; i++) {
      const t = i / 24, x = a.x + (b.x - a.x) * t, y = a.y + (b.y - a.y) * t;
      if (x > x0 && x < x1 && y > y0 && y < y1) return true;
    }
    return false;
  }

  // Scatter the words so that the verse path never crosses itself or runs through another word,
  // then drop the decoys somewhere off the path.
  function layout(level, rng) {
    const words = level.words.split(' ');
    for (let attempt = 0; attempt < 400; attempt++) {
      const dots = [];
      let failed = false;
      for (let i = 0; i < words.length && !failed; i++) {
        const w = pillW(words[i]);
        let placed = null;
        for (let t = 0; t < 300 && !placed; t++) {
          const c = { x: w / 2 + 6 + rng() * (W - w - 12), y: PILL_H / 2 + 6 + rng() * (H - PILL_H - 12), w, h: PILL_H };
          if (dots.some(d => rectsOverlap(d, c, GAP))) continue;
          if (i > 0) {
            const prev = dots[i - 1], dist = Math.hypot(c.x - prev.x, c.y - prev.y);
            if (dist < 70 || dist > 230) continue;
            if (dots.slice(0, -1).some(d => segHitsRect(prev, c, d, 3))) continue;            // runs through a word
            if (dots.slice(0, -2).some((d, k) => segCross(dots[k], dots[k + 1], prev, c))) continue;
          }
          if (dots.slice(1).some((d, k) => segHitsRect(dots[k], d, c, 3))) continue;            // sits on the path so far
          placed = c;
        }
        if (!placed) failed = true; else dots.push(Object.assign(placed, { id: i, word: words[i], decoy: false }));
      }
      if (failed) continue;
      for (const word of level.decoys) {
        const w = pillW(word);
        let placed = null;
        for (let t = 0; t < 400 && !placed; t++) {
          const c = { x: w / 2 + 6 + rng() * (W - w - 12), y: PILL_H / 2 + 6 + rng() * (H - PILL_H - 12), w, h: PILL_H };
          if (dots.some(d => rectsOverlap(d, c, GAP))) continue;
          if (dots.filter(d => !d.decoy).slice(1).some((d, k) => segHitsRect(dots[k], d, c, 6))) continue;
          placed = c;
        }
        if (!placed) { failed = true; break; }
        dots.push(Object.assign(placed, { id: dots.length, word, decoy: true }));
      }
      if (!failed) return dots;
    }
    throw new Error('could not lay out ' + level.ref);
  }

  function newState(levelIndex, rng) {
    const level = LEVELS[levelIndex];
    rng = rng || Math.random;
    const dots = layout(level, rng);
    // shuffle the ids so the order of the dots in the page doesn't give the answer away
    const order = dots.map((d, i) => i).sort(() => rng() - 0.5);
    dots.forEach((d, i) => { d.id = order[i]; });
    return { level: levelIndex, cfg: level, words: level.words.split(' '), dots, path: [], mistakes: 0, crossings: 0,
      t: 0, timeLeft: level.time || 0, started: false, over: false, won: false, stars: 0 };
  }

  const dot = (s, id) => s.dots.find(d => d.id === id);
  const nextWord = s => s.words[s.path.length];

  // Is this dot the right one to connect next (without changing anything)?
  function check(s, id) {
    const d = dot(s, id);
    if (!d || s.over) return 'none';
    if (s.path.includes(id)) return 'used';
    if (d.decoy) return 'decoy';
    if (d.word !== nextWord(s)) return 'wrong';
    if (s.cfg.noCross && s.path.length >= 2) {
      const a = dot(s, s.path[s.path.length - 1]);
      for (let k = 0; k < s.path.length - 2; k++) if (segCross(dot(s, s.path[k]), dot(s, s.path[k + 1]), a, d)) return 'cross';
    }
    return 'ok';
  }

  // Connect a dot. Returns 'ok', 'done', or why not: 'used', 'decoy', 'wrong', 'cross', 'none'.
  // `chosen` is false while a finger slides over words, so passing over one isn't a mistake.
  function connect(s, id, chosen = true) {
    const r = check(s, id);
    if (r === 'ok') {
      s.started = true;
      s.path.push(id);
      if (s.path.length === s.words.length) finish(s);
      return s.won ? 'done' : 'ok';
    }
    if (chosen && (r === 'decoy' || r === 'wrong' || r === 'cross')) {
      s.started = true;
      s.mistakes++;
      if (r === 'cross') s.crossings++;
      if (r === 'decoy' && s.cfg.time) s.timeLeft = Math.max(0, s.timeLeft - 5);
    }
    return r;
  }

  function undo(s) {
    if (s.over || !s.path.length) return false;
    s.path.pop();
    return true;
  }

  function starsFor(s) {
    const c = s.cfg;
    if (c.time) {
      const frac = s.timeLeft / c.time;
      if (frac >= 0.4 && s.mistakes === 0) return 3;
      if (frac >= 0.15 && s.mistakes <= 2) return 2;
      return 1;
    }
    return s.mistakes === 0 ? 3 : s.mistakes <= 2 ? 2 : 1;
  }

  function finish(s) {
    s.over = true; s.won = true;
    s.stars = starsFor(s);
  }

  // Advance the clock. Returns 'timeup' when time runs out.
  function step(s, dt) {
    if (s.over || !s.started || !s.cfg.time) return null;
    s.t += dt;
    s.timeLeft = Math.max(0, s.timeLeft - dt);
    if (s.timeLeft <= 0) { s.over = true; s.won = false; return 'timeup'; }
    return null;
  }

  // ---- progress (which levels are open, best stars per level) ----
  const KEY = 'cb-versepath';
  function loadProgress(store) {
    try { const p = JSON.parse((store || localStorage).getItem(KEY) || 'null'); if (p && Array.isArray(p.stars)) return p; } catch (e) { /* fresh start */ }
    return { stars: LEVELS.map(() => 0) };
  }
  function saveResult(progress, level, stars, store) {
    progress.stars[level] = Math.max(progress.stars[level] || 0, stars);
    try { (store || localStorage).setItem(KEY, JSON.stringify(progress)); } catch (e) { /* storage full or blocked */ }
    return progress;
  }
  const unlocked = (progress, level) => level === 0 || (progress.stars[level - 1] || 0) > 0;

  return { W, H, LEVELS, layout, newState, check, connect, undo, step, segCross, segHitsRect, rectsOverlap, starsFor, loadProgress, saveResult, unlocked };
})();

GameRegistry.register({
  id: 'connectdots',
  title: 'Connect the Dots',
  sub: 'Draw through the words of a verse, in order, to reveal the picture',
  mount(container) {
    const L = VersePathLogic, W = L.W, H = L.H;
    const NS = 'http://www.w3.org/2000/svg';
    let progress = L.loadProgress();
    let s = null, card = null, tracing = null, finger = null, lastTick = 0, raf = 0, flash = {};

    const root = document.createElement('div');
    root.className = 'vp-game';
    root.innerHTML = `
      <div class="vp-levels" role="group" aria-label="Levels"></div>
      <div class="vp-top"><div class="vp-ref"></div><div class="vp-stat"></div></div>
      <div class="vp-timebar" hidden><span></span></div>
      <div class="vp-board">
        <svg class="vp-svg" viewBox="0 0 ${W} ${H}" role="img">
          <g class="vp-pic"></g><g class="vp-lines"></g><line class="vp-rubber" /><g class="vp-dots"></g>
        </svg>
      </div>
      <p class="vp-verse" aria-live="polite"></p>
      <div class="vp-actions"><button type="button" class="secondary-btn vp-undo">↶ Undo</button><button type="button" class="secondary-btn vp-restart">Start over</button></div>`;
    container.appendChild(root);
    const $ = q => root.querySelector(q);
    const svg = $('.vp-svg'), board = $('.vp-board');

    function el(tag, attrs, parent) {
      const n = document.createElementNS(NS, tag);
      Object.keys(attrs || {}).forEach(k => n.setAttribute(k, attrs[k]));
      if (parent) parent.appendChild(n);
      return n;
    }

    function renderLevels() {
      const row = $('.vp-levels');
      row.innerHTML = '';
      L.LEVELS.forEach((lv, i) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'vp-lv' + (s && s.level === i ? ' on' : '');
        const open = L.unlocked(progress, i);
        b.disabled = !open;
        const st = progress.stars[i] || 0;
        b.innerHTML = `<b>${i + 1}</b><small>${open ? (st ? '★'.repeat(st) : '·') : '🔒'}</small>`;
        b.setAttribute('aria-label', `Level ${i + 1}${open ? (st ? `, ${st} stars` : '') : ', locked'}`);
        b.addEventListener('click', () => start(i));
        row.appendChild(b);
      });
    }

    // ---- pictures that go with each verse (drawn faintly, then revealed) ----
    function starPath(cx, cy, r) {
      let d = '';
      for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * 0.45 : r; d += (i ? 'L' : 'M') + (cx + q * Math.cos(a)).toFixed(1) + ',' + (cy + q * Math.sin(a)).toFixed(1); }
      return d + 'Z';
    }
    const PICS = {
      shepherd: g => {
        el('path', { d: `M0,${H} L0,330 Q90,280 180,320 T${W},300 L${W},${H}Z`, fill: '#8fb36a' }, g);
        [[110, 360], [170, 380], [230, 355]].forEach(([x, y]) => {
          el('ellipse', { cx: x, cy: y, rx: 30, ry: 20, fill: '#f6f3ea', stroke: '#c9c2b0' }, g);
          el('ellipse', { cx: x + 30, cy: y - 8, rx: 10, ry: 8, fill: '#5b4b3a' }, g);
        });
        el('path', { d: 'M270,380 L270,190 Q270,150 300,150 Q330,150 330,180', fill: 'none', stroke: '#7a5430', 'stroke-width': 8, 'stroke-linecap': 'round' }, g);
      },
      earth: g => {
        el('circle', { cx: 80, cy: 90, r: 44, fill: '#f2c14e' }, g);
        for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; el('line', { x1: 80 + Math.cos(a) * 54, y1: 90 + Math.sin(a) * 54, x2: 80 + Math.cos(a) * 70, y2: 90 + Math.sin(a) * 70, stroke: '#f2c14e', 'stroke-width': 6, 'stroke-linecap': 'round' }, g); }
        el('circle', { cx: 210, cy: 290, r: 110, fill: '#4f8fbf' }, g);
        el('path', { d: 'M150,230 Q190,200 230,240 Q260,270 220,300 Q180,320 170,290 Q140,270 150,230Z M240,330 Q280,320 290,350 Q270,380 240,370Z', fill: '#6aa357' }, g);
      },
      rainbow: g => {
        ['#d9534f', '#f0ad4e', '#f7dc6f', '#5cb85c', '#5bc0de', '#6f5bb5'].forEach((c, i) => {
          el('path', { d: `M${30 + i * 16},360 A${140 - i * 16},${140 - i * 16} 0 0 1 ${310 - i * 16},360`, fill: 'none', stroke: c, 'stroke-width': 16 }, g);
        });
        el('ellipse', { cx: 60, cy: 360, rx: 50, ry: 24, fill: '#fff' }, g);
        el('ellipse', { cx: 285, cy: 360, rx: 50, ry: 24, fill: '#fff' }, g);
      },
      lamp: g => {
        el('path', { d: 'M90,300 Q170,360 250,300 L280,290 Q290,282 278,280 L240,282 Q170,250 100,282 Z', fill: '#b5793f' }, g);
        el('ellipse', { cx: 170, cy: 340, rx: 40, ry: 10, fill: '#8a5a2c' }, g);
        el('path', { d: 'M282,282 Q300,240 285,200 Q275,240 262,250 Q262,270 282,282Z', fill: '#f7b733' }, g);
        el('circle', { cx: 280, cy: 245, r: 70, fill: '#ffe9a8', opacity: 0.45 }, g);
        el('path', { d: `M40,${H - 20} Q170,${H - 70} 300,${H - 20}`, fill: 'none', stroke: '#d8c391', 'stroke-width': 18, 'stroke-linecap': 'round' }, g);
      },
      stars: g => {
        el('rect', { x: 0, y: 0, width: W, height: H, fill: '#1d2a4a', rx: 12 }, g);
        for (let i = 0; i < 46; i++) { const x = (i * 97) % W, y = (i * 53 + (i % 7) * 31) % H, r = 3 + (i % 5) * 1.6; el('path', { d: starPath(x, y, r), fill: '#ffe9a8' }, g); }
        el('path', { d: starPath(170, 110, 26), fill: '#fff6cc' }, g);
      },
      cross: g => {
        el('path', { d: `M0,${H} Q170,300 ${W},${H}Z`, fill: '#9bb07a' }, g);
        el('rect', { x: 160, y: 120, width: 22, height: 240, fill: '#7a5430', rx: 3 }, g);
        el('rect', { x: 110, y: 170, width: 122, height: 20, fill: '#7a5430', rx: 3 }, g);
        el('circle', { cx: 171, cy: 180, r: 120, fill: '#ffe9a8', opacity: 0.35 }, g);
      },
      heart: g => {
        el('path', { d: 'M170,380 C60,300 40,230 60,180 C85,120 160,125 170,190 C180,125 255,120 280,180 C300,230 280,300 170,380Z', fill: '#d9667a' }, g);
        el('path', { d: 'M110,190 Q120,160 150,165', fill: 'none', stroke: '#fff', 'stroke-width': 8, 'stroke-linecap': 'round', opacity: 0.6 }, g);
      },
      shield: g => {
        el('path', { d: 'M170,80 L280,120 Q285,290 170,370 Q55,290 60,120 Z', fill: '#4f6f9a', stroke: '#c9a24f', 'stroke-width': 10 }, g);
        el('path', { d: 'M170,130 L170,320 M110,200 L230,200', stroke: '#c9a24f', 'stroke-width': 14, 'stroke-linecap': 'round' }, g);
      }
    };

    function drawPic() {
      const g = $('.vp-pic');
      g.innerHTML = '';
      PICS[s.cfg.pic](g);
    }

    function render() {
      const lv = s.cfg;
      const last = s.path.length ? s.path[s.path.length - 1] : null;
      const next = s.words[s.path.length];
      $('.vp-ref').innerHTML = `Level ${s.level + 1} · <strong>${lv.ref}</strong>`;
      $('.vp-stat').textContent = `${s.path.length}/${s.words.length} words` + (s.mistakes ? ` · ${s.mistakes} miss${s.mistakes > 1 ? 'es' : ''}` : '');
      const tb = $('.vp-timebar');
      tb.hidden = !lv.time;
      if (lv.time) {
        const k = s.timeLeft / lv.time;
        tb.firstElementChild.style.width = (k * 100).toFixed(1) + '%';
        tb.classList.toggle('low', k < 0.25);
        tb.title = Math.ceil(s.timeLeft) + ' seconds left';
      }
      // lines
      const lines = $('.vp-lines');
      lines.innerHTML = '';
      for (let i = 1; i < s.path.length; i++) {
        const a = s.dots.find(d => d.id === s.path[i - 1]), b = s.dots.find(d => d.id === s.path[i]);
        el('line', { x1: a.x, y1: a.y, x2: b.x, y2: b.y, class: 'vp-line' }, lines);
      }
      // dots
      const g = $('.vp-dots');
      g.innerHTML = '';
      s.dots.slice().sort((a, b) => a.id - b.id).forEach(d => {
        const used = s.path.includes(d.id);
        const glow = lv.guide === 'glow' && !s.over && !used && d.word === next;
        const cls = ['vp-dot', used ? 'used' : '', d.id === last ? 'last' : '', glow ? 'glow' : '', flash[d.id] ? 'miss' : ''].filter(Boolean).join(' ');
        const n = el('g', { class: cls, 'data-id': d.id, tabindex: s.over ? -1 : 0, role: 'button', 'aria-label': d.word + (used ? ', connected' : '') }, g);
        el('rect', { x: d.x - d.w / 2, y: d.y - d.h / 2, width: d.w, height: d.h, rx: d.h / 2 }, n);
        const t = el('text', { x: d.x, y: d.y + 5, 'text-anchor': 'middle' }, n);
        t.textContent = d.word;
        if (used) { const k = el('text', { x: d.x - d.w / 2 + 2, y: d.y - d.h / 2 + 2, class: 'vp-num', 'text-anchor': 'middle' }, n); k.textContent = s.path.indexOf(d.id) + 1; }
      });
      svg.setAttribute('aria-label', `${lv.ref}: ${s.path.length} of ${s.words.length} words connected`);
      // the verse so far
      const done = s.words.slice(0, s.path.length).join(' ');
      if (s.won) $('.vp-verse').innerHTML = `“${lv.text}” <span>(${lv.ref})</span>`;
      else if (lv.guide === 'text' || lv.guide === 'glow') $('.vp-verse').innerHTML = `<b>${done}</b> <span class="vp-rest">${s.words.slice(s.path.length).join(' ')}</span>`;
      else $('.vp-verse').innerHTML = done ? `<b>${done}</b> …` : `<span class="vp-rest">Which word does ${lv.ref} start with?</span>`;
      root.querySelector('.vp-undo').disabled = !s.path.length || s.over;
      root.querySelector('.vp-restart').textContent = s.won ? (s.level < L.LEVELS.length - 1 ? 'Next level →' : 'Play again') : 'Start over';
      board.classList.toggle('won', s.won);
      renderLevels();
    }

    function miss(id, why) {
      flash[id] = true;
      setTimeout(() => { delete flash[id]; if (s) render(); }, 450);
      const msg = { decoy: 'That word isn’t in this verse.' + (s.cfg.time ? ' −5 seconds.' : ''), wrong: 'That word comes later in the verse.', cross: 'Lines can’t cross here. Try another way, or Undo.' }[why];
      if (msg) ArcadeUtil.toast(board, msg, 1100);
      if (navigator.vibrate) { try { navigator.vibrate(30); } catch (e) { /* not supported */ } }
    }

    function act(id, chosen) {
      const r = L.connect(s, id, chosen);
      if (r === 'ok' || r === 'done') render();
      else if (chosen && (r === 'decoy' || r === 'wrong' || r === 'cross')) { render(); miss(id, r); }
      if (r === 'done') win();
    }

    function showCard(html, buttons) {
      if (card) card.remove();
      card = document.createElement('div');
      card.className = 'jm-panel vp-panel';
      card.innerHTML = `<div class="jm-card">${html}<div class="vp-btns"></div></div>`;
      buttons.forEach(([label, fn, primary]) => {
        const b = document.createElement('button');
        b.type = 'button'; b.className = primary ? 'primary-btn' : 'secondary-btn'; b.textContent = label;
        b.addEventListener('click', fn);
        card.querySelector('.vp-btns').appendChild(b);
      });
      board.appendChild(card);
      const first = card.querySelector('.primary-btn');
      if (first) try { first.focus({ preventScroll: true }); } catch (e) { /* old browsers */ }
    }
    function hideCard() { if (card) { card.remove(); card = null; } }

    function win() {
      progress = L.saveResult(progress, s.level, s.stars);
      ArcadeUtil.saveScore('connectdots', progress.stars.reduce((a, b) => a + b, 0));
      renderLevels();
      setTimeout(() => {
        if (!s || !s.won) return;
        if (typeof Celebrate !== 'undefined' && Celebrate.effect) { try { Celebrate.effect('stars'); } catch (e) { /* decorative */ } }
        const last = s.level === L.LEVELS.length - 1;
        showCard(`<div class="vp-stars">${'★'.repeat(s.stars)}<span>${'★'.repeat(3 - s.stars)}</span></div>
          <h3>${s.cfg.ref}</h3><p class="vp-quote">“${s.cfg.text}”</p>
          <p class="hint">${s.mistakes ? s.mistakes + ' miss' + (s.mistakes > 1 ? 'es' : '') : 'No misses'}${s.cfg.time ? ` · ${Math.ceil(s.timeLeft)}s to spare` : ''}</p>`,
        [[last ? 'Play again from level 1' : 'Next level', () => start(last ? 0 : s.level + 1), true], ['Look at the picture', hideCard]]);
      }, 900);
    }

    function lose() {
      render();
      showCard(`<h3>Out of time</h3><p>${s.path.length} of ${s.words.length} words connected.</p><p class="vp-quote">“${s.cfg.text}” (${s.cfg.ref})</p>`,
        [['Try again', () => start(s.level, true), true]]);
    }

    function start(i, again) {
      if (!L.unlocked(progress, i)) return;
      hideCard();
      s = L.newState(i);
      flash = {};
      drawPic();
      render();
      const lv = s.cfg;
      if (again) { s.started = !!lv.time; lastTick = 0; return; }              // out of time: straight back in
      showCard(`<p class="vp-kicker">Level ${i + 1} of ${L.LEVELS.length}</p><h3>${lv.ref}</h3><p>${lv.what}</p>
        <p class="hint">${s.words.length} words${lv.decoys.length ? ` · ${lv.decoys.length} decoys` : ''}${lv.time ? ` · ${lv.time} seconds` : ''}${lv.noCross ? ' · no crossing' : ''}</p>`,
      [['Start', () => { hideCard(); s.started = !!lv.time; lastTick = 0; }, true]]);
    }

    // ---- input: drag through the words, or tap them; Tab + Enter works too ----
    const dotAt = (x, y) => {
      const n = document.elementFromPoint(x, y);
      const g = n && n.closest ? n.closest('.vp-dot') : null;
      return g && svg.contains(g) ? parseInt(g.dataset.id, 10) : null;
    };
    const toBoard = e => { const r = svg.getBoundingClientRect(); return { x: (e.clientX - r.left) / r.width * W, y: (e.clientY - r.top) / r.height * H }; };
    function rubber() {
      const ln = root.querySelector('.vp-rubber');
      const last = s && s.path.length ? s.dots.find(d => d.id === s.path[s.path.length - 1]) : null;
      if (!finger || !last || s.over) { ln.setAttribute('visibility', 'hidden'); return; }
      ln.setAttribute('visibility', 'visible');
      ln.setAttribute('x1', last.x); ln.setAttribute('y1', last.y); ln.setAttribute('x2', finger.x); ln.setAttribute('y2', finger.y);
    }
    svg.style.touchAction = 'none';
    svg.addEventListener('pointerdown', e => {
      if (e.button > 0 || !s || s.over || card) return;
      e.preventDefault();
      const id = dotAt(e.clientX, e.clientY);
      tracing = { pointer: e.pointerId, downOn: id };
      if (id != null) act(id, false);
      finger = toBoard(e); rubber();
      try { svg.setPointerCapture(e.pointerId); } catch (err) { /* older browsers */ }
    });
    svg.addEventListener('pointermove', e => {
      if (!tracing || tracing.pointer !== e.pointerId) return;
      const id = dotAt(e.clientX, e.clientY);
      if (id != null && L.check(s, id) === 'ok') act(id, false);
      finger = toBoard(e); rubber();
    });
    const end = e => {
      if (!tracing || tracing.pointer !== e.pointerId) return;
      tracing = null; finger = null; rubber();
      if (e.type === 'pointercancel' || !s || s.over) return;
      // letting go on a word that isn't next counts as choosing it
      const id = dotAt(e.clientX, e.clientY);
      if (id != null) { const r = L.check(s, id); if (r !== 'ok' && r !== 'used' && r !== 'none') act(id, true); }
    };
    svg.addEventListener('pointerup', end);
    svg.addEventListener('pointercancel', end);
    svg.addEventListener('keydown', e => {
      const g = e.target.closest && e.target.closest('.vp-dot');
      if (!g || (e.key !== 'Enter' && e.key !== ' ')) return;
      e.preventDefault();
      const id = parseInt(g.dataset.id, 10);
      act(id, true);
      const again = svg.querySelector(`.vp-dot[data-id="${id}"]`);
      if (again) try { again.focus({ preventScroll: true }); } catch (err) { /* old browsers */ }
    });
    function onKey(e) {
      if (ArcadeUtil.typingInField(e) || !s || card) return;
      if ((e.key === 'Backspace' || e.key === 'z' || e.key === 'Z') && !s.over) { e.preventDefault(); if (L.undo(s)) render(); }
    }
    window.addEventListener('keydown', onKey);
    $('.vp-undo').addEventListener('click', () => { if (s && L.undo(s)) render(); });
    $('.vp-restart').addEventListener('click', () => { if (s) start(s.won ? (s.level + 1) % L.LEVELS.length : s.level); });

    function tick(now) {
      raf = requestAnimationFrame(tick);
      if (!s || card) { lastTick = now; return; }
      const dt = lastTick ? Math.min(0.1, (now - lastTick) / 1000) : 0;
      lastTick = now;
      if (L.step(s, dt) === 'timeup') { lose(); return; }
      if (s.cfg.time && s.started && !s.over) {
        const k = s.timeLeft / s.cfg.time, bar = $('.vp-timebar');
        bar.firstElementChild.style.width = (k * 100).toFixed(1) + '%';
        bar.classList.toggle('low', k < 0.25);
      }
    }
    raf = requestAnimationFrame(tick);

    // open the first level that hasn't been finished yet
    const firstOpen = progress.stars.findIndex(st => !st);
    start(firstOpen < 0 ? 0 : firstOpen);

    return {
      unmount() { cancelAnimationFrame(raf); window.removeEventListener('keydown', onKey); },
      _state: () => s,
      _start: start
    };
  }
});
