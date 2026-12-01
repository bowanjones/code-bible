// Sudoku's puzzle maker (SudokuLogic in js/games/sudoku.js).
const test = require('node:test');
const assert = require('node:assert/strict');
const { loadApp } = require('./helpers/load');

const { SudokuLogic: S, GameRegistry, ArcadeUtil } = loadApp(
  ['js/games/registry.js', 'js/games/arcade-engine.js', 'js/games/sudoku.js'],
  ['SudokuLogic', 'GameRegistry', 'ArcadeUtil']
);

function valid(grid, size) {
  return S.conflicts(grid, size).size === 0 && grid.every(v => v >= 1 && v <= size);
}

test('Sudoku is registered as a real, finished game', () => {
  const g = GameRegistry.get('sudoku');
  assert.ok(g);
  assert.ok(!g.stub);
});

for (const level of Object.keys(S.LEVELS)) {
  test(`${level} puzzles have exactly one solution and keep the right clues`, () => {
    for (let seed = 1; seed <= 4; seed++) {
      const g = S.generate(level, ArcadeUtil.seeded(seed));
      const size = S.LEVELS[level].size;
      assert.equal(g.solution.length, size * size);
      assert.ok(valid(g.solution, size), 'the solution breaks the rules');
      g.puzzle.forEach((v, i) => { if (v) assert.equal(v, g.solution[i]); });
      assert.equal(S.solve(g.puzzle.slice(), size, 2), 1, 'more than one way to finish it');
      const givens = g.puzzle.filter(Boolean).length;
      assert.ok(givens <= S.LEVELS[level].givens + 6, `${givens} clues is too many for ${level}`);
    }
  });
}

test('a 9x9 puzzle is made quickly enough for a phone', () => {
  const t = Date.now();
  for (let i = 0; i < 5; i++) S.generate('hard', ArcadeUtil.seeded(100 + i));
  assert.ok(Date.now() - t < 4000, 'puzzle generation is too slow');
});

test('clashes are found in rows, columns and boxes', () => {
  const g = new Array(36).fill(0);
  g[0] = 1; g[5] = 1;                       // same row
  assert.deepEqual([...S.conflicts(g, 6)].sort(), [0, 5]);
  const h = new Array(36).fill(0);
  h[0] = 2; h[7] = 2;                       // same 2x3 box (row 1, col 1)
  assert.deepEqual([...S.conflicts(h, 6)].sort((a, b) => a - b), [0, 7]);
});

test('faster solves with no hints score more', () => {
  assert.ok(S.score('classic', 120, 0, 0) > S.score('classic', 600, 0, 0));
  assert.ok(S.score('classic', 120, 0, 0) > S.score('classic', 120, 2, 0));
  assert.ok(S.score('hard', 300, 0, 0) > S.score('gentle', 300, 0, 0));
  assert.ok(S.score('gentle', 99999, 99, 99) >= 50);
});

test('nine Bible pictures for the symbol mode', () => {
  assert.equal(S.SYMBOLS.length, 9);
  assert.equal(new Set(S.SYMBOLS.map(s => s.e)).size, 9);
});
