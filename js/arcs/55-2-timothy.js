// js/arcs/55-2-timothy.js
// Story arcs for the book of 2 Timothy: Paul's last letter: not ashamed, a workman approved, all Scripture inspired, and I have
// finished my course.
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
  const BOOK = '2 Timothy';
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
    cw_2ti_finish: [
      { word: 'LOIS', clue: 'Timothy’s grandmother', row: 2, col: 6, dir: 'across' },
      { word: 'EUNICE', clue: 'Timothy’s mother', row: 3, col: 5, dir: 'down' },
      { word: 'FEAR', clue: 'Not the spirit of ___', row: 0, col: 3, dir: 'down' },
      { word: 'SOLDIER', clue: 'A good ___ of Jesus Christ', row: 2, col: 1, dir: 'down' },
      { word: 'WORKMAN', clue: 'A ___ that needeth not to be ashamed', row: 1, col: 7, dir: 'down' },
      { word: 'INSPIRATION', clue: 'All scripture is given by ___ of God', row: 6, col: 1, dir: 'across' },
      { word: 'COURSE', clue: 'I have finished my ___', row: 3, col: 0, dir: 'across' },
      { word: 'CROWN', clue: 'A ___ of righteousness', row: 4, col: 10, dir: 'down' }
    ]
  };

  STORY_ARCS.push(

    // ------------------------------------------------------------ 2 Timothy 1-4
    {
      id: '2ti-finish',
      title: 'I Have Finished My Course',
      range: '2 Timothy 1–4',
      color: 'brass',
      beats: [
        read('2ti1-read', 1, null, 'Read 2 Timothy 1 — not the spirit of fear',
          'From prison near the end of his life, Paul writes to Timothy, remembering his tears and his “unfeigned faith,” which first lived in his grandmother Lois and mother Eunice. “Stir up the gift of God.” “For God hath not given us the spirit of fear; but of power, and of love, and of a sound mind.” “I know whom I have believed, and am persuaded that he is able to keep that which I have committed unto him.”',
          'Who passed faith on to you, and who could you pass it on to?'),
        play('2ti1-game', 'fillblank', 'Play: fill in the blank'),
        read('2ti2-read', 2, null, 'Read 2 Timothy 2 — a workman approved',
          '“Commit thou to faithful men, who shall be able to teach others also.” Endure hardship “as a good soldier of Jesus Christ.” “If we believe not, yet he abideth faithful.” “Study to shew thyself approved unto God, a workman that needeth not to be ashamed, rightly dividing the word of truth.” “Flee also youthful lusts.” The Lord’s servant must be gentle.',
          'How could you grow as a workman who handles God’s word well?'),
        play('2ti2-game', 'unscramble', 'Play: unscramble', { scrambleWords: ['FAITHFUL', 'SOLDIER', 'ATHLETE', 'HUSBANDMAN', 'STUDY', 'APPROVED', 'WORKMAN', 'GENTLE'] }),
        read('2ti3-read', 3, null, 'Read 2 Timothy 3 — all scripture',
          'In the last days people will be “lovers of their own selves... lovers of pleasures more than lovers of God; Having a form of godliness, but denying the power thereof.” “All that will live godly in Christ Jesus shall suffer persecution.” But Timothy has known the Scriptures from childhood. “All scripture is given by inspiration of God, and is profitable for doctrine, for reproof, for correction, for instruction in righteousness.”',
          'How has Scripture taught, corrected, or trained you?'),
        play('2ti3-game', 'versebuilder', 'Play: rebuild the verse'),
        read('2ti4-read', 4, null, 'Read 2 Timothy 4 — the good fight',
          '“Preach the word; be instant in season, out of season.” Paul knows his time is short: “I have fought a good fight, I have finished my course, I have kept the faith: Henceforth there is laid up for me a crown of righteousness.” Many deserted him, but “Only Luke is with me,” and he asks for Mark, his cloak, and his books. “Notwithstanding the Lord stood with me, and strengthened me.”',
          'What would it mean for you to finish your course faithfully?'),
        summary('2ti-finish-summary', '2 Timothy 1-4: The Big Picture',
          'Paul’s last letter is written from a Roman prison, knowing his death is near. He urges Timothy to fan into flame his gift, not to be ashamed, and to remember that God gives power, love, and a sound mind, not fear. Timothy must pass the faith to faithful people, endure like a soldier, and handle God’s word rightly. Hard times will come, but all Scripture is inspired by God and equips us. Paul charges Timothy to preach the word, and says he has fought the good fight and kept the faith.',
          'Second Timothy is Paul’s farewell. Deserted by many, he still trusts that the Lord stood with him and will bring him safely into his heavenly kingdom.',
          'Looking back over 2 Timothy, what would you want to be able to say at the end of your life?'),
        play('2ti-finish-finale', 'crossword', 'Finale: crossword — true', { crossword: CW.cw_2ti_finish })
      ]
    }

  );
})();
