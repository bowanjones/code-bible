// js/arcs/50-philippians.js
// Story arcs for the book of Philippians: Paul's letter of joy from prison: to live is Christ, the mind of Christ, pressing on, and
// the peace of God.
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
  const BOOK = 'Philippians';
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
    cw_php_joy: [
      { word: 'BEGUN', clue: 'He which hath ___ a good work in you', row: 8, col: 1, dir: 'across' },
      { word: 'GAIN', clue: 'To die is ___', row: 8, col: 3, dir: 'down' },
      { word: 'SERVANT', clue: 'He took upon him the form of a ___', row: 5, col: 0, dir: 'across' },
      { word: 'KNEE', clue: 'Every ___ should bow', row: 0, col: 3, dir: 'down' },
      { word: 'LOSS', clue: 'I counted ___ for Christ', row: 3, col: 0, dir: 'down' },
      { word: 'MARK', clue: 'I press toward the ___', row: 0, col: 0, dir: 'across' },
      { word: 'PEACE', clue: 'The ___ of God, which passeth all understanding', row: 3, col: 2, dir: 'across' },
      { word: 'CONTENT', clue: 'In whatsoever state I am, to be ___', row: 3, col: 5, dir: 'down' }
    ]
  };

  STORY_ARCS.push(

    // ------------------------------------------------------------ Philippians 1-4
    {
      id: 'php-joy',
      title: 'Rejoice in the Lord Alway',
      range: 'Philippians 1–4',
      color: 'brass',
      beats: [
        read('php1-read', 1, null, 'Read Philippians 1 — to live is Christ',
          'Writing from prison, Paul thanks God for the Philippians, “Being confident of this very thing, that he which hath begun a good work in you will perform it until the day of Jesus Christ.” His chains have actually spread the gospel. “For to me to live is Christ, and to die is gain.” He urges them to live “as it becometh the gospel of Christ.”',
          'What good work has God begun in you that you trust him to finish?'),
        play('php1-game', 'fillblank', 'Play: fill in the blank'),
        read('php2-read', 2, null, 'Read Philippians 2 — the mind of Christ',
          '“Let this mind be in you, which was also in Christ Jesus.” Though equal with God, he “made himself of no reputation, and took upon him the form of a servant... and became obedient unto death, even the death of the cross.” So God exalted him, “That at the name of Jesus every knee should bow.” “Do all things without murmurings and disputings,” shining “as lights in the world.”',
          'Where could you take the humble “mind of Christ” this week?'),
        play('php2-game', 'wordsearch', 'Play: word search', words('The mind of Christ', ['MIND', 'SERVANT', 'HUMBLED', 'OBEDIENT', 'CROSS', 'EXALTED', 'KNEE', 'CONFESS'])),
        read('php3-read', 3, null, 'Read Philippians 3 — I press toward the mark',
          'Paul had every religious credential, but “what things were gain to me, those I counted loss for Christ.” “That I may know him, and the power of his resurrection, and the fellowship of his sufferings.” He hasn’t arrived yet: “forgetting those things which are behind... I press toward the mark for the prize of the high calling of God in Christ Jesus.”',
          'What “things behind” do you need to forget as you press forward?'),
        read('php4-read', 4, null, 'Read Philippians 4 — the peace of God',
          '“Rejoice in the Lord alway: and again I say, Rejoice.” “Be careful for nothing; but in every thing by prayer and supplication with thanksgiving let your requests be made known unto God. And the peace of God, which passeth all understanding, shall keep your hearts and minds.” Think on whatever is true, honest, just, pure, lovely. “I have learned, in whatsoever state I am, therewith to be content.”',
          'What worry could you turn into a prayer with thanksgiving right now?'),
        play('php4-game', 'versebuilder', 'Play: rebuild the verse'),
        summary('php-joy-summary', 'Philippians 1-4: The Big Picture',
          'Paul writes from prison to a church he loves, full of joy and gratitude. He is confident God will finish the good work he began in them, and rejoices that his chains have spread the gospel, for to live is Christ and to die is gain. He calls them to the humble mind of Christ, who emptied himself to the cross and was exalted above every name. Paul counts all his achievements as loss compared to knowing Christ and presses on toward the goal. He urges them to rejoice, pray instead of worry, and find contentment in Christ.',
          'Philippians mentions joy or rejoicing again and again, yet Paul wrote it in chains. Christian joy doesn’t depend on circumstances, but on Christ.',
          'Looking back over Philippians, where could you choose joy in a hard circumstance?'),
        play('php-joy-finale', 'crossword', 'Finale: crossword — true', { crossword: CW.cw_php_joy })
      ]
    }

  );
})();
