// js/arcs/37-haggai.js
// Story arcs for the book of Haggai: Haggai stirs the returned exiles to rebuild the temple: consider your ways.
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
  const BOOK = 'Haggai';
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
    cw_hag_build: [
      { word: 'CONSIDER', clue: '___ your ways', row: 2, col: 5, dir: 'down' },
      { word: 'CIELED', clue: 'Dwell in your ___ houses (KJV spelling)', row: 4, col: 12, dir: 'down' },
      { word: 'HOLES', clue: 'Wages put into a bag with ___', row: 1, col: 0, dir: 'across' },
      { word: 'ZERUBBABEL', clue: 'Governor of Judah', row: 8, col: 4, dir: 'across' },
      { word: 'JOSHUA', clue: 'The high priest', row: 3, col: 10, dir: 'down' },
      { word: 'STRONG', clue: 'Be ___, all ye people of the land', row: 4, col: 1, dir: 'across' },
      { word: 'DESIRE', clue: 'The ___ of all nations shall come', row: 0, col: 3, dir: 'down' },
      { word: 'SIGNET', clue: 'I will make thee as a ___', row: 4, col: 1, dir: 'down' }
    ]
  };

  STORY_ARCS.push(

    // ------------------------------------------------------------ Haggai 1-2
    {
      id: 'hag-build',
      title: 'Consider Your Ways',
      range: 'Haggai 1–2',
      color: 'brass',
      beats: [
        read('hag1-read', 1, null, 'Read Haggai 1 — is it time for you to dwell in ceiled houses?',
          'Back from exile, the people say, “The time is not come... that the LORD’S house should be built.” God asks, “Is it time for you, O ye, to dwell in your cieled houses, and this house lie waste?” “Consider your ways.” They sow much and harvest little, and earn wages “to put it into a bag with holes.” Zerubbabel, Joshua, and the people obey, and God says, “I am with you.”',
          'What “bag with holes” might show that your priorities need rethinking?'),
        play('hag1-game', 'fillblank', 'Play: fill in the blank'),
        read('hag2-read', 2, null, 'Read Haggai 2 — the glory of this latter house',
          'The older people weep because the new temple looks like nothing compared to Solomon’s. God says, “Be strong... and work: for I am with you... fear ye not.” “I will shake all nations, and the desire of all nations shall come.” “The glory of this latter house shall be greater than of the former.” God calls Zerubbabel his signet ring.',
          'When something you’re building for God looks small, how does this promise help?'),
        play('hag2-game', 'versebuilder', 'Play: rebuild the verse'),
        summary('hag-build-summary', 'Haggai 1-2: The Big Picture',
          'About eighteen years after returning from exile, God’s people have built their own homes but left the temple in ruins. Through Haggai, God tells them to consider their ways: they work hard but never have enough, because they have neglected his house. The leaders Zerubbabel and Joshua and the people obey, and God promises his presence. When the new temple looks small compared to Solomon’s, God says to be strong and work, for he will fill it with glory greater than before.',
          'The greater glory of the latter house came when Jesus himself walked into that temple. God’s presence matters more than the size of the building.',
          'What might God be calling you to put first again?'),
        play('hag-build-finale', 'crossword', 'Finale: crossword — true', { crossword: CW.cw_hag_build })
      ]
    }

  );
})();
