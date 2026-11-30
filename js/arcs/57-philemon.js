// js/arcs/57-philemon.js
// Story arcs for the book of Philemon: A short personal letter asking Philemon to receive his runaway servant Onesimus as a brother.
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
  const BOOK = 'Philemon';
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
    cw_phm_brother: [
      { word: 'PHILEMON', clue: 'Paul wrote to him about a servant', row: 6, col: 0, dir: 'down' },
      { word: 'ONESIMUS', clue: 'The runaway who became a brother', row: 6, col: 2, dir: 'down' },
      { word: 'PRISONER', clue: 'Paul, a ___ of Jesus Christ', row: 4, col: 4, dir: 'down' },
      { word: 'APPHIA', clue: 'Greeted alongside Philemon', row: 4, col: 3, dir: 'across' },
      { word: 'BROTHER', clue: 'A ___ beloved', row: 0, col: 1, dir: 'down' },
      { word: 'ACCOUNT', clue: 'Put that on mine ___', row: 6, col: 6, dir: 'down' },
      { word: 'PROFITABLE', clue: 'Now ___ to thee and to me', row: 6, col: 0, dir: 'across' },
      { word: 'LODGING', clue: 'Prepare me also a ___', row: 6, col: 8, dir: 'down' }
    ]
  };

  STORY_ARCS.push(

    // ------------------------------------------------------------ Philemon 1
    {
      id: 'phm-brother',
      title: 'A Brother Beloved',
      range: 'Philemon 1',
      color: 'brass',
      beats: [
        read('phm1-read', 1, null, 'Read Philemon 1 — receive him as myself',
          'Paul writes from prison to his friend Philemon, a believer whose home hosts a church. Philemon’s servant Onesimus ran away, met Paul, and became a believer. Paul sends him back, asking Philemon to receive him “Not now as a servant, but above a servant, a brother beloved.” “If he hath wronged thee, or oweth thee ought, put that on mine account.” “Receive him as myself.”',
          'Who might God be asking you to welcome back as a brother or sister?'),
        play('phm1-game', 'fillblank', 'Play: fill in the blank'),
        summary('phm-brother-summary', 'Philemon 1: The Big Picture',
          'Philemon is a short personal letter from Paul in prison to Philemon, a believer whose house church he loved. Philemon’s servant Onesimus had run away and, after meeting Paul, had become a follower of Jesus. Paul sends him back, appealing to Philemon in love rather than commanding him. He asks Philemon to receive Onesimus no longer as a servant but as a beloved brother, and offers to pay any debt himself: put that on my account.',
          'Paul’s offer to take Onesimus’s debt on himself is a beautiful picture of what Jesus has done for us, taking our debt so we could be welcomed home.',
          'How does Philemon show the gospel changing relationships?'),
        play('phm-brother-finale', 'crossword', 'Finale: crossword — true', { crossword: CW.cw_phm_brother })
      ]
    }

  );
})();
