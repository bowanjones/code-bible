// js/arcs/53-2-thessalonians.js
// Story arcs for the book of 2 Thessalonians: Encouragement under persecution, the man of sin, and a call not to grow weary in well doing.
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
  const BOOK = '2 Thessalonians';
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
    cw_2th_stand: [
      { word: 'GROWETH', clue: 'Your faith ___ exceedingly', row: 5, col: 3, dir: 'down' },
      { word: 'ANGELS', clue: 'Revealed from heaven with his mighty ___', row: 5, col: 1, dir: 'across' },
      { word: 'WORTHY', clue: 'Count you ___ of this calling', row: 7, col: 2, dir: 'across' },
      { word: 'SHAKEN', clue: 'Be not soon ___ in mind', row: 0, col: 2, dir: 'down' },
      { word: 'STAND', clue: '___ fast, and hold the traditions', row: 0, col: 2, dir: 'across' },
      { word: 'FAITHFUL', clue: 'The Lord is ___', row: 10, col: 0, dir: 'across' },
      { word: 'EAT', clue: 'If any would not work, neither should he ___', row: 9, col: 1, dir: 'down' },
      { word: 'WEARY', clue: 'Be not ___ in well doing', row: 2, col: 0, dir: 'across' }
    ]
  };

  STORY_ARCS.push(

    // ------------------------------------------------------------ 2 Thessalonians 1-3
    {
      id: '2th-stand',
      title: 'Be Not Weary in Well Doing',
      range: '2 Thessalonians 1–3',
      color: 'brass',
      beats: [
        read('2th1-read', 1, null, 'Read 2 Thessalonians 1 — counted worthy',
          'Paul thanks God that the Thessalonians’ faith “groweth exceedingly” and their love abounds, even under persecution. God is just: when “the Lord Jesus shall be revealed from heaven with his mighty angels,” he will give rest to the troubled and judge those who refuse the gospel. Paul prays that God “would count you worthy of this calling.”',
          'How does God’s justice give comfort when you are treated unfairly?'),
        read('2th2-read', 2, null, 'Read 2 Thessalonians 2 — stand fast',
          'Some were shaken by claims that the day of the Lord had already come. Paul says a “man of sin” will first be revealed, but the Lord will destroy him “with the brightness of his coming.” “Therefore, brethren, stand fast, and hold the traditions which ye have been taught.” May God “comfort your hearts, and stablish you in every good word and work.”',
          'What helps you stand firm when you hear confusing or frightening teaching?'),
        play('2th2-game', 'wordsearch', 'Play: word search', words('Stand fast', ['SHAKEN', 'TROUBLED', 'DECEIVE', 'APOSTASY', 'BRIGHTNESS', 'STAND', 'FAST', 'STABLISH'])),
        read('2th3-read', 3, null, 'Read 2 Thessalonians 3 — the Lord is faithful',
          'Paul asks for prayer “that the word of the Lord may have free course.” “But the Lord is faithful, who shall stablish you, and keep you from evil.” Some have stopped working, waiting for the end, so Paul says, “if any would not work, neither should he eat.” “But ye, brethren, be not weary in well doing.” “Now the Lord of peace himself give you peace always by all means.”',
          'Where are you tempted to grow weary in doing good?'),
        play('2th3-game', 'versebuilder', 'Play: rebuild the verse'),
        summary('2th-stand-summary', '2 Thessalonians 1-3: The Big Picture',
          'Paul encourages the persecuted Thessalonian believers, whose faith and love keep growing. God will one day set things right when Jesus is revealed from heaven. Some had been shaken by false claims that the day of the Lord had already come, so Paul explains that a man of lawlessness must first appear and that Jesus will destroy him. Meanwhile they should stand firm in what they were taught. Paul corrects those who stopped working and urges everyone not to grow weary in doing good, trusting the faithful Lord of peace.',
          'Second Thessalonians shows that hope in Jesus’ return is not a reason to stop working or worrying, but to keep faithfully doing good.',
          'How can you keep doing good while you wait for Jesus?'),
        play('2th-stand-finale', 'crossword', 'Finale: crossword — true', { crossword: CW.cw_2th_stand })
      ]
    }

  );
})();
