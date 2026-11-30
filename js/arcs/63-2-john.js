// js/arcs/63-2-john.js
// Story arcs for the book of 2 John: A short letter to the elect lady: walk in truth and love.
// Same shape as js/arcs/02-exodus.js (see the comment at the top of js/story-data.js for every
// field). After editing, run `npm run catalog`.
//
// Shortcuts used below (they produce ordinary beat objects):
//   read(id, chapter, verses, label, reflection, question)
//       verses: null for the whole chapter, [from, to], or [from, to, true] for the
//       last stop of a split chapter (the one that marks the chapter read).
//   play(id, gameId, label, extra)         a game stop; extra holds wordSet etc.
//   summary(id, label, recap, reflection, question)
// Crossword layouts below were generated with scripts/crossword-layout.js.
(function () {
  const BOOK = '2 John';
  const read = (id, chapter, verses, label, reflection, question) => {
    const beat = { id, type: 'read', chapters: [[BOOK, chapter]] };
    if (verses) { beat.verses = [verses[0], verses[1]]; if (verses[2]) beat.lastSegment = true; }
    beat.label = label;
    beat.devotional = { reflection, question };
    return beat;
  };
  const play = (id, gameId, label, extra) => Object.assign({ id, type: 'game', gameId, label }, extra || {});
  const summary = (id, label, recap, reflection, question) =>
    ({ id, type: 'summary', label, recap, devotional: { reflection, question } });
  const words = (name, list) => ({ wordSet: { name, words: list } });

  const CW = {
    cw_2jn_truth: [
      { word: 'ELDER', clue: 'The ___ unto the elect lady', row: 1, col: 3, dir: 'down' },
      { word: 'LADY', clue: 'The elect ___', row: 0, col: 1, dir: 'down' },
      { word: 'TRUTH', clue: 'Walking in ___', row: 2, col: 10, dir: 'down' },
      { word: 'LOVE', clue: 'This is ___, that we walk after his commandments', row: 1, col: 8, dir: 'down' },
      { word: 'DECEIVERS', clue: 'Many ___ are entered into the world', row: 3, col: 3, dir: 'across' },
      { word: 'FLESH', clue: 'Jesus Christ is come in the ___', row: 1, col: 6, dir: 'down' },
      { word: 'PAPER', clue: 'I would not write with ___ and ink', row: 1, col: 0, dir: 'across' },
      { word: 'FULL', clue: 'That our joy may be ___', row: 1, col: 6, dir: 'across' }
    ]
  };

  STORY_ARCS.push(

    // ------------------------------------------------------------ 2 John 1
    {
      id: '2jn-truth',
      title: 'Walk in Truth and Love',
      range: '2 John 1',
      color: 'brass',
      beats: [
        read('2jn1-read', 1, null, 'Read 2 John 1 — love one another',
          '“The elder unto the elect lady and her children, whom I love in the truth.” John rejoices to find her children “walking in truth.” He repeats the command from the beginning: “that we love one another. And this is love, that we walk after his commandments.” He warns against deceivers who deny that Jesus came in the flesh, and hopes to visit “face to face, that our joy may be full.”',
          'How do truth and love belong together in your life?'),
        play('2jn1-game', 'fillblank', 'Play: fill in the blank'),
        summary('2jn-truth-summary', '2 John 1: The Big Picture',
          'Second John is a short letter from John, “the elder,” to “the elect lady and her children,” perhaps a church and its members. He rejoices that some are walking in truth and reminds them of the commandment they had from the beginning: love one another, which means walking in obedience to God. He warns them not to welcome teachers who deny that Jesus Christ came in the flesh. He hopes to visit them in person soon so their joy may be complete.',
          'Second John shows that truth without love becomes harsh, and love without truth becomes empty. Following Jesus means holding both.',
          'Where do you need to hold truth and love together right now?'),
        play('2jn-truth-finale', 'crossword', 'Finale: crossword — true', { crossword: CW.cw_2jn_truth })
      ]
    }

  );
})();
