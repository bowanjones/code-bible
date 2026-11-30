#!/usr/bin/env node
// scripts/crossword-layout.js
// Authoring helper: works out row/col/dir for a finale crossword so you never have to
// place words on graph paper by hand. Give it the words and clues; it prints a layout
// that passes the crossword checks in tests/unit/arcs.test.js (letters agree, no words
// touching by accident, every word connected, grid no larger than 14 x 14).
//
// Usage:
//   node scripts/crossword-layout.js crosswords.json
// where crosswords.json looks like:
//   { "calf": [ { "word": "CALF", "clue": "Aaron shaped one from the people's gold" }, ... ],
//     "glory": [ ... ] }
// It prints a block you can paste straight into the CW = { ... } object of an arc file.
// Exit code 1 if any set can't be laid out (try swapping in a word with more common letters).
//
// It can also be required: const { layout } = require('./crossword-layout'); layout(words)
// returns the placed words (or null).
'use strict';

const MAX_SPAN = 13;   // max row/col difference, so the grid stays under 14 x 14

function cellsOf(word, row, col, dir) {
  return [...word].map((ch, i) => ({ ch, r: row + (dir === 'down' ? i : 0), c: col + (dir === 'across' ? i : 0) }));
}

function canPlace(grid, bounds, word, row, col, dir) {
  const dr = dir === 'down' ? 1 : 0, dc = dir === 'across' ? 1 : 0;
  const at = (r, c) => grid.get(r + ',' + c);
  if (at(row - dr, col - dc) || at(row + dr * word.length, col + dc * word.length)) return -1;
  let crossings = 0;
  for (const { ch, r, c } of cellsOf(word, row, col, dir)) {
    const cell = at(r, c);
    if (cell) {
      if (cell.ch !== ch || cell.dirs.has(dir)) return -1;
      crossings++;
    } else {
      // A brand-new letter must not sit beside another letter across its own direction.
      if (at(r + dc, c + dr) || at(r - dc, c - dr)) return -1;
    }
    const minR = Math.min(bounds.minR, r), maxR = Math.max(bounds.maxR, r);
    const minC = Math.min(bounds.minC, c), maxC = Math.max(bounds.maxC, c);
    if (maxR - minR > MAX_SPAN || maxC - minC > MAX_SPAN) return -1;
  }
  return crossings;
}

function put(grid, word, row, col, dir) {
  const added = [];
  for (const { ch, r, c } of cellsOf(word, row, col, dir)) {
    const key = r + ',' + c;
    if (!grid.has(key)) { grid.set(key, { ch, dirs: new Set() }); added.push(key); }
    grid.get(key).dirs.add(dir);
  }
  return added;
}

function take(grid, word, row, col, dir, added) {
  for (const { r, c } of cellsOf(word, row, col, dir)) grid.get(r + ',' + c).dirs.delete(dir);
  added.forEach(k => grid.delete(k));
}

function boundsOf(grid) {
  const b = { minR: Infinity, maxR: -Infinity, minC: Infinity, maxC: -Infinity };
  for (const k of grid.keys()) {
    const [r, c] = k.split(',').map(Number);
    b.minR = Math.min(b.minR, r); b.maxR = Math.max(b.maxR, r);
    b.minC = Math.min(b.minC, c); b.maxC = Math.max(b.maxC, c);
  }
  return b;
}

// Small seeded shuffle so results are repeatable.
function rng(seed) { return () => ((seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648); }

function tryOrder(entries) {
  const grid = new Map();
  const placed = [];
  let budget = 20000;
  function step(i) {
    if (i === entries.length) return true;
    if (--budget < 0) return false;
    const { word } = entries[i];
    const cands = [];
    if (i === 0) cands.push({ row: 0, col: 0, dir: 'across', score: 0 });
    else {
      const bounds = boundsOf(grid);
      for (const [key, cell] of grid) {
        const [r, c] = key.split(',').map(Number);
        for (let j = 0; j < word.length; j++) {
          if (word[j] !== cell.ch) continue;
          for (const dir of ['across', 'down']) {
            if (cell.dirs.has(dir)) continue;
            const row = dir === 'down' ? r - j : r, col = dir === 'across' ? c - j : c;
            const x = canPlace(grid, bounds, word, row, col, dir);
            if (x > 0) {
              const nb = { minR: Math.min(bounds.minR, row), maxR: Math.max(bounds.maxR, row + (dir === 'down' ? word.length - 1 : 0)),
                           minC: Math.min(bounds.minC, col), maxC: Math.max(bounds.maxC, col + (dir === 'across' ? word.length - 1 : 0)) };
              const area = (nb.maxR - nb.minR + 1) * (nb.maxC - nb.minC + 1);
              const squareness = Math.abs((nb.maxR - nb.minR) - (nb.maxC - nb.minC));
              cands.push({ row, col, dir, score: x * 40 - area - squareness * 3 });
            }
          }
        }
      }
      cands.sort((a, b) => b.score - a.score);
    }
    for (const cd of cands.slice(0, 12)) {
      const added = put(grid, word, cd.row, cd.col, cd.dir);
      placed.push({ ...entries[i], row: cd.row, col: cd.col, dir: cd.dir });
      if (step(i + 1)) return true;
      placed.pop();
      take(grid, word, cd.row, cd.col, cd.dir, added);
    }
    return false;
  }
  if (!step(0)) return null;
  const b = boundsOf(grid);
  return placed.map(p => ({ ...p, row: p.row - b.minR, col: p.col - b.minC }));
}

function layout(words) {
  const entries = words.map(w => ({ word: w.word.toUpperCase(), clue: w.clue }));
  const sorted = [...entries].sort((a, b) => b.word.length - a.word.length);
  const orders = [sorted];
  const rand = rng(7);
  for (let k = 0; k < 60; k++) {
    const o = [...sorted];
    for (let i = o.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [o[i], o[j]] = [o[j], o[i]]; }
    orders.push(o);
  }
  for (const o of orders) {
    const res = tryOrder(o);
    if (res) {
      // Keep the clue order the author wrote, which reads better in the clue list.
      return entries.map(e => res.find(p => p.word === e.word));
    }
  }
  return null;
}

function toJs(key, placed) {
  const esc = s => s.replace(/\\/g, '\\\\').replace(/'/g, '\\\'');
  return `    ${key}: [\n` + placed.map(p =>
    `      { word: '${p.word}', clue: '${esc(p.clue)}', row: ${p.row}, col: ${p.col}, dir: '${p.dir}' }`).join(',\n') + '\n    ]';
}

if (require.main === module) {
  const file = process.argv[2];
  if (!file) { console.error('usage: node scripts/crossword-layout.js crosswords.json'); process.exit(2); }
  const sets = JSON.parse(require('fs').readFileSync(file, 'utf8'));
  const out = []; let failed = false;
  for (const [key, words] of Object.entries(sets)) {
    const res = layout(words);
    if (!res) { console.error(`Could not lay out "${key}" (${words.map(w => w.word).join(', ')})`); failed = true; continue; }
    out.push(toJs(key, res));
  }
  console.log(out.join(',\n'));
  process.exit(failed ? 1 : 0);
}

module.exports = { layout, toJs };
