// js/arcs/52-1-thessalonians.js
// Story arcs for the book of 1 Thessalonians: A young church praised for faith, labour of love, and hope; the Lord's coming; pray
// without ceasing.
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
  const BOOK = '1 Thessalonians';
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
    cw_1th_hope: [
      { word: 'LABOUR', clue: 'Work of faith, and ___ of love', row: 3, col: 2, dir: 'across' },
      { word: 'IDOLS', clue: 'Ye turned to God from ___', row: 5, col: 0, dir: 'across' },
      { word: 'NURSE', clue: 'Gentle as a ___ cherisheth her children', row: 0, col: 3, dir: 'across' },
      { word: 'TIMOTHY', clue: 'Paul sent him to establish them', row: 6, col: 6, dir: 'down' },
      { word: 'ASLEEP', clue: 'Concerning them which are ___', row: 3, col: 3, dir: 'down' },
      { word: 'SHOUT', clue: 'The Lord shall descend with a ___', row: 0, col: 6, dir: 'down' },
      { word: 'THIEF', clue: 'The day of the Lord cometh as a ___', row: 3, col: 0, dir: 'down' },
      { word: 'CEASING', clue: 'Pray without ___', row: 7, col: 2, dir: 'across' }
    ]
  };

  STORY_ARCS.push(

    // ------------------------------------------------------------ 1 Thessalonians 1-5
    {
      id: '1th-hope',
      title: 'Comfort One Another',
      range: '1 Thessalonians 1–5',
      color: 'brass',
      beats: [
        read('1th1-read', 1, null, 'Read 1 Thessalonians 1 — work of faith, labour of love',
          'Paul thanks God for the young church in Thessalonica, remembering their “work of faith, and labour of love, and patience of hope in our Lord Jesus Christ.” They received the word “in much affliction, with joy of the Holy Ghost,” and “turned to God from idols to serve the living and true God; And to wait for his Son from heaven.”',
          'Which of faith, love, or hope is strongest in you right now?'),
        read('1th2-read', 2, null, 'Read 1 Thessalonians 2 — gentle as a nurse',
          'Paul reminds them how he lived among them: not flattering or greedy, but “gentle among you, even as a nurse cherisheth her children.” He shared “not the gospel of God only, but also our own souls.” He worked night and day so as not to be a burden. “For ye are our glory and joy.”',
          'Who has shared not only the gospel but their life with you?'),
        read('1th3-read', 3, null, 'Read 1 Thessalonians 3 — increase in love',
          'Unable to wait, Paul sent Timothy to strengthen them in their trials. Timothy brought back good news of their faith and love, and Paul is overjoyed: “For now we live, if ye stand fast in the Lord.” He prays, “the Lord make you to increase and abound in love one toward another, and toward all men.”',
          'Whom could you pray for today, the way Paul prayed for this church?'),
        play('1th3-game', 'unscramble', 'Play: unscramble', { scrambleWords: ['TIMOTHY', 'ESTABLISH', 'COMFORT', 'AFFLICTIONS', 'TIDINGS', 'INCREASE', 'ABOUND', 'HOLINESS'] }),
        read('1th4-read', 4, null, 'Read 1 Thessalonians 4 — the Lord himself shall descend',
          'Paul calls them to holy living, brotherly love, and quiet, honest work. Some are grieving believers who have died. “I would not have you to be ignorant, brethren, concerning them which are asleep, that ye sorrow not, even as others which have no hope.” “For the Lord himself shall descend from heaven with a shout... and the dead in Christ shall rise first... and so shall we ever be with the Lord. Wherefore comfort one another with these words.”',
          'How does the hope of Jesus’ return comfort you about loved ones who have died?'),
        play('1th4-game', 'fillblank', 'Play: fill in the blank'),
        read('1th5-read', 5, null, 'Read 1 Thessalonians 5 — pray without ceasing',
          'The day of the Lord comes “as a thief in the night,” but believers are “children of light.” “Putting on the breastplate of faith and love; and for an helmet, the hope of salvation.” Then quick commands: “Rejoice evermore. Pray without ceasing. In every thing give thanks: for this is the will of God in Christ Jesus concerning you.” “Faithful is he that calleth you, who also will do it.”',
          'What would “in every thing give thanks” look like in your day today?'),
        play('1th5-game', 'versebuilder', 'Play: rebuild the verse'),
        summary('1th-hope-summary', '1 Thessalonians 1-5: The Big Picture',
          'Paul writes warmly to the young church in Thessalonica, which turned from idols to the living God and became an example to others despite suffering. He reminds them of his gentle, sacrificial ministry among them, like a nursing mother. Overjoyed by Timothy’s report, he prays for their love to grow. He calls them to holy living and comforts them about believers who have died: the Lord will descend, the dead in Christ will rise, and we will always be with the Lord. He ends with a call to rejoice always, pray without ceasing, and give thanks.',
          'First Thessalonians is one of Paul’s earliest letters. It shows that hope in Jesus’ return is meant to comfort us and spur us to love now.',
          'Looking back over 1 Thessalonians, what does it teach you about living with hope?'),
        play('1th-hope-finale', 'crossword', 'Finale: crossword — true', { crossword: CW.cw_1th_hope })
      ]
    }

  );
})();
