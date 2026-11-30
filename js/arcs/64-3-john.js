// js/arcs/64-3-john.js
// Story arcs for the book of 3 John: A personal letter to Gaius about hospitality and following what is good.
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
  const BOOK = '3 John';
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
    cw_3jn_good: [
      { word: 'GAIUS', clue: 'John wrote to him, the wellbeloved', row: 11, col: 0, dir: 'across' },
      { word: 'PROSPER', clue: 'That thou mayest ___ and be in health', row: 1, col: 10, dir: 'down' },
      { word: 'JOY', clue: 'I have no greater ___', row: 2, col: 0, dir: 'across' },
      { word: 'TRUTH', clue: 'My children walk in ___', row: 0, col: 8, dir: 'down' },
      { word: 'STRANGERS', clue: 'Gaius was faithful to brethren and ___', row: 3, col: 4, dir: 'down' },
      { word: 'DIOTREPHES', clue: 'He loveth to have the preeminence', row: 4, col: 1, dir: 'across' },
      { word: 'GOOD', clue: 'Follow that which is ___', row: 1, col: 1, dir: 'down' },
      { word: 'DEMETRIUS', clue: 'He hath good report of all men', row: 3, col: 6, dir: 'down' }
    ]
  };

  STORY_ARCS.push(

    // ------------------------------------------------------------ 3 John 1
    {
      id: '3jn-good',
      title: 'Follow That Which Is Good',
      range: '3 John 1',
      color: 'brass',
      beats: [
        read('3jn1-read', 1, null, 'Read 3 John 1 — no greater joy',
          'John writes to his beloved friend Gaius: “I wish above all things that thou mayest prosper and be in health, even as thy soul prospereth.” “I have no greater joy than to hear that my children walk in truth.” Gaius welcomes traveling missionaries, and John praises his hospitality. But Diotrephes “loveth to have the preeminence” and refuses them. “Follow not that which is evil, but that which is good.” Demetrius has a good report.',
          'How could you show hospitality to someone serving God?'),
        play('3jn1-game', 'fillblank', 'Play: fill in the blank'),
        summary('3jn-good-summary', '3 John 1: The Big Picture',
          'Third John is a personal note from John, the elder, to his dear friend Gaius. He prays for Gaius’s health and rejoices that he walks in the truth. Gaius has faithfully welcomed traveling Christian workers, even strangers, and John encourages him to keep supporting them. But a church leader named Diotrephes loves to be first, rejects John’s authority, and turns away believers. John urges Gaius to imitate what is good, commends Demetrius, and hopes to see him soon face to face.',
          'Third John contrasts two leaders: Gaius, who opens his home to others, and Diotrephes, who wants to be first. Humble hospitality honors God.',
          'Are you more like Gaius or Diotrephes in how you treat others?'),
        play('3jn-good-finale', 'crossword', 'Finale: crossword — true', { crossword: CW.cw_3jn_good })
      ]
    }

  );
})();
