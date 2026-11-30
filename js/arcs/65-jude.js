// js/arcs/65-jude.js
// Story arcs for the book of Jude: Contend for the faith, keep yourselves in the love of God, and the great doxology.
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
  const BOOK = 'Jude';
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
    cw_jude_keep: [
      { word: 'CONTEND', clue: 'Earnestly ___ for the faith', row: 4, col: 4, dir: 'across' },
      { word: 'CREPT', clue: 'Certain men ___ in unawares', row: 0, col: 7, dir: 'down' },
      { word: 'SODOM', clue: '___ and Gomorrha, an example', row: 2, col: 0, dir: 'across' },
      { word: 'MICHAEL', clue: 'The archangel who disputed about Moses', row: 2, col: 4, dir: 'down' },
      { word: 'ENOCH', clue: 'The seventh from Adam prophesied', row: 0, col: 4, dir: 'across' },
      { word: 'MERCY', clue: 'Looking for the ___ of our Lord Jesus Christ', row: 2, col: 6, dir: 'across' },
      { word: 'FALLING', clue: 'Able to keep you from ___', row: 6, col: 3, dir: 'across' },
      { word: 'JOY', clue: 'Faultless with exceeding ___', row: 1, col: 1, dir: 'down' }
    ]
  };

  STORY_ARCS.push(

    // ------------------------------------------------------------ Jude 1
    {
      id: 'jude-keep',
      title: 'Able to Keep You from Falling',
      range: 'Jude 1',
      color: 'brass',
      beats: [
        read('jude1-read', 1, null, 'Read Jude 1 — contend for the faith',
          'Jude, brother of James, planned to write about salvation but instead urges believers to “earnestly contend for the faith which was once delivered unto the saints.” Ungodly people have crept in, turning grace into an excuse for sin. He reminds them of Israel in the wilderness, rebellious angels, and Sodom. “But ye, beloved, building up yourselves on your most holy faith... Keep yourselves in the love of God.” Then: “Now unto him that is able to keep you from falling.”',
          'What does it mean to you that God is able to keep you from falling?'),
        play('jude1-game', 'fillblank', 'Play: fill in the blank'),
        summary('jude-keep-summary', 'Jude 1: The Big Picture',
          'Jude, a brother of Jesus and James, writes an urgent letter. False teachers have slipped into the church, twisting God’s grace into permission for immorality and rejecting authority. Jude reminds readers how God judged unbelief in the wilderness, rebellious angels, and Sodom and Gomorrah. He urges believers to contend for the faith, build themselves up, pray in the Spirit, keep themselves in God’s love, and show mercy to doubters. He ends with one of the Bible’s great doxologies to the God who keeps us from falling.',
          'Jude is full of warnings, but it ends in worship. We hold onto God, but even more, he holds onto us and will present us before his glory with joy.',
          'How does Jude’s closing blessing encourage you?'),
        play('jude-keep-finale', 'crossword', 'Finale: crossword — true', { crossword: CW.cw_jude_keep })
      ]
    }

  );
})();
