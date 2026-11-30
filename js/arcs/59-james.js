// js/arcs/59-james.js
// Story arcs for the book of James: Practical faith: joy in trials, doers of the word, faith that works, taming the tongue,
// and the prayer of faith.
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
  const BOOK = 'James';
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
    cw_jas_works: [
      { word: 'JOY', clue: 'Count it all ___ when ye fall into temptations', row: 6, col: 2, dir: 'down' },
      { word: 'WISDOM', clue: 'If any of you lack ___', row: 5, col: 3, dir: 'across' },
      { word: 'DOERS', clue: 'Be ye ___ of the word', row: 7, col: 1, dir: 'across' },
      { word: 'DEAD', clue: 'Faith without works is ___', row: 0, col: 0, dir: 'across' },
      { word: 'TONGUE', clue: 'The ___ can no man tame', row: 4, col: 7, dir: 'down' },
      { word: 'RESIST', clue: '___ the devil, and he will flee', row: 3, col: 5, dir: 'down' },
      { word: 'VAPOUR', clue: 'Your life is even a ___', row: 3, col: 0, dir: 'across' },
      { word: 'ELIAS', clue: 'He prayed earnestly that it might not rain', row: 0, col: 1, dir: 'down' }
    ]
  };

  STORY_ARCS.push(

    // ------------------------------------------------------------ James 1-5
    {
      id: 'jas-works',
      title: 'Faith That Works',
      range: 'James 1–5',
      color: 'brass',
      beats: [
        read('jas1-read', 1, null, 'Read James 1 — doers of the word',
          'James, the brother of Jesus, writes to scattered believers: “count it all joy when ye fall into divers temptations; Knowing this, that the trying of your faith worketh patience.” “If any of you lack wisdom, let him ask of God.” “Every good gift and every perfect gift is from above.” “Let every man be swift to hear, slow to speak, slow to wrath.” “But be ye doers of the word, and not hearers only.”',
          'What is one thing you’ve heard from God’s word that you could do this week?'),
        play('jas1-game', 'versebuilder', 'Play: rebuild the verse'),
        read('jas2-read', 2, null, 'Read James 2 — faith without works is dead',
          'Don’t favor the rich over the poor: “Hath not God chosen the poor of this world rich in faith?” “If a brother or sister be naked, and destitute of daily food,” and you only say “be ye warmed and filled,” what good is it? “Even so faith, if it hath not works, is dead, being alone.” Abraham and Rahab showed their faith by what they did.',
          'How is your faith showing up in what you do for others?'),
        read('jas3-read', 3, null, 'Read James 3 — taming the tongue',
          'The tongue is small but powerful, like a ship’s rudder or a spark that sets a forest on fire. “But the tongue can no man tame.” “Out of the same mouth proceedeth blessing and cursing. My brethren, these things ought not so to be.” Wisdom from above is “pure, then peaceable, gentle, and easy to be intreated, full of mercy.”',
          'What would help you speak words that bless rather than curse this week?'),
        play('jas3-game', 'unscramble', 'Play: unscramble', { scrambleWords: ['TONGUE', 'BITS', 'HORSES', 'RUDDER', 'FIRE', 'BLESSING', 'CURSING', 'WISDOM'] }),
        read('jas4-read', 4, null, 'Read James 4 — draw nigh to God',
          'Quarrels come from selfish desires. “Ye have not, because ye ask not.” “God resisteth the proud, but giveth grace unto the humble. Submit yourselves therefore to God. Resist the devil, and he will flee from you. Draw nigh to God, and he will draw nigh to you.” “Humble yourselves in the sight of the Lord, and he shall lift you up.” Life is a vapor, so say, “If the Lord will.”',
          'What would it look like for you to “draw nigh to God” today?'),
        play('jas4-game', 'fillblank', 'Play: fill in the blank'),
        read('jas5-read', 5, null, 'Read James 5 — the prayer of faith',
          'James warns rich people who hoard and cheat workers. “Be patient therefore, brethren, unto the coming of the Lord,” like a farmer waiting for rain. Remember Job’s patience. “Is any among you afflicted? let him pray.” “Confess your faults one to another, and pray one for another... The effectual fervent prayer of a righteous man availeth much,” like Elijah’s.',
          'Who could you pray for, and maybe confess to, this week?'),
        summary('jas-works-summary', 'James 1-5: The Big Picture',
          'James, the brother of Jesus, writes a very practical letter. Trials can produce endurance and joy, and God gives wisdom generously to all who ask. Believers must be doers of the word, not just hearers. Favoring the rich over the poor is wrong, and faith without works is dead. The tongue is small but powerful, so we must guard our speech and seek wisdom from above. James calls readers to humble themselves, resist the devil, and draw near to God, to wait patiently for the Lord, and to pray for one another.',
          'James and Paul agree: we are saved by faith alone, but the faith that saves is never alone. Real faith always shows up in how we live.',
          'Looking back over James, where is God calling you to put your faith into action?'),
        play('jas-works-finale', 'crossword', 'Finale: crossword — true', { crossword: CW.cw_jas_works })
      ]
    }

  );
})();
