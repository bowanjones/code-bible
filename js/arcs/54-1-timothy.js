// js/arcs/54-1-timothy.js
// Story arcs for the book of 1 Timothy: Paul to his son in the faith: sound teaching, prayer, leaders in the church, godliness with
// contentment, and fight the good fight of faith.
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
  const BOOK = '1 Timothy';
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
    cw_1ti_godly: [
      { word: 'CHIEF', clue: 'Sinners, of whom I am ___', row: 7, col: 0, dir: 'down' },
      { word: 'MEDIATOR', clue: 'One ___ between God and men', row: 5, col: 0, dir: 'across' },
      { word: 'RANSOM', clue: 'Who gave himself a ___ for all', row: 5, col: 9, dir: 'down' },
      { word: 'BLAMELESS', clue: 'A bishop then must be ___', row: 3, col: 4, dir: 'down' },
      { word: 'PILLAR', clue: 'The ___ and ground of the truth', row: 0, col: 7, dir: 'down' },
      { word: 'YOUTH', clue: 'Let no man despise thy ___', row: 9, col: 8, dir: 'across' },
      { word: 'CONTENTMENT', clue: 'Godliness with ___ is great gain', row: 7, col: 0, dir: 'across' },
      { word: 'FIGHT', clue: '___ the good ___ of faith', row: 1, col: 6, dir: 'across' }
    ]
  };

  STORY_ARCS.push(

    // ------------------------------------------------------------ 1 Timothy 1-6
    {
      id: '1ti-godly',
      title: 'Fight the Good Fight',
      range: '1 Timothy 1–6',
      color: 'brass',
      beats: [
        read('1ti1-read', 1, null, 'Read 1 Timothy 1 — Christ came to save sinners',
          'Paul writes to Timothy, “my own son in the faith,” to stop false teaching in Ephesus. “The end of the commandment is charity out of a pure heart.” He remembers his past as a blasphemer and persecutor: “This is a faithful saying, and worthy of all acceptation, that Christ Jesus came into the world to save sinners; of whom I am chief.” He received mercy as a pattern for others.',
          'What does Paul’s story tell you about how far God’s mercy reaches?'),
        play('1ti1-game', 'fillblank', 'Play: fill in the blank'),
        read('1ti2-read', 2, null, 'Read 1 Timothy 2 — one mediator',
          'Paul urges prayers “for all men; For kings, and for all that are in authority; that we may lead a quiet and peaceable life.” God “will have all men to be saved.” “For there is one God, and one mediator between God and men, the man Christ Jesus; Who gave himself a ransom for all.” He gives guidance for worship.',
          'Which leaders could you pray for this week?'),
        read('1ti3-read', 3, null, 'Read 1 Timothy 3 — leaders in God’s house',
          'Paul describes who should lead the church: overseers who are “blameless,” faithful in marriage, self-controlled, hospitable, able to teach, gentle, not lovers of money, and good managers of their homes; and deacons who are serious and tested. The church is “the pillar and ground of the truth.” “God was manifest in the flesh.”',
          'Which quality of a godly leader would you most like to grow in?'),
        play('1ti3-game', 'memorymatch', 'Play: memory match — what goes together', { pairs: [['Blameless', 'A bishop must be'], ['Hospitality', 'Given to it'], ['Apt to teach', 'Able to instruct'], ['Not greedy', 'Of filthy lucre'], ['Deacons', 'Grave, not doubletongued'], ['Pillar', 'And ground of the truth']] }),
        read('1ti4-read', 4, null, 'Read 1 Timothy 4 — an example of the believers',
          'False teachers will forbid marriage and foods, but “every creature of God is good... if it be received with thanksgiving.” “Bodily exercise profiteth little: but godliness is profitable unto all things.” “Let no man despise thy youth; but be thou an example of the believers, in word, in conversation, in charity, in spirit, in faith, in purity.”',
          'In which of these six areas could you be an example to others?'),
        play('1ti4-game', 'versebuilder', 'Play: rebuild the verse'),
        read('1ti5-read', 5, null, 'Read 1 Timothy 5 — honour widows',
          'Paul teaches Timothy to treat older men as fathers, younger men as brothers, older women as mothers, and younger women as sisters “with all purity.” The church should care for widows in real need, and families should care for their own: “if any provide not for his own... he hath denied the faith.” Faithful elders deserve honor.',
          'How could you show family-like care to someone in your church?'),
        read('1ti6-read', 6, null, 'Read 1 Timothy 6 — godliness with contentment',
          '“But godliness with contentment is great gain. For we brought nothing into this world, and it is certain we can carry nothing out.” “For the love of money is the root of all evil.” “But thou, O man of God, flee these things; and follow after righteousness, godliness, faith, love, patience, meekness. Fight the good fight of faith.” The rich should be “rich in good works.”',
          'What helps you be content with what you have?'),
        play('1ti6-game', 'wordsearch', 'Play: word search', words('Godliness with contentment', ['GODLINESS', 'CONTENTMENT', 'GAIN', 'MONEY', 'ROOT', 'FLEE', 'FIGHT', 'RICH'])),
        summary('1ti-godly-summary', '1 Timothy 1-6: The Big Picture',
          'Paul writes to Timothy, his son in the faith, to guide the church in Ephesus. He warns against false teaching and marvels that Christ came to save sinners, of whom Paul was the worst. He urges prayer for everyone, since there is one God and one mediator, Christ Jesus. He describes the character of church leaders and the church as the pillar of truth. He encourages Timothy to be an example despite his youth, to care for widows, and to pursue godliness with contentment, fighting the good fight of faith.',
          'First Timothy shows that how we live together as God’s household matters. The truth of the gospel shapes leaders, families, money, and care for the needy.',
          'Looking back over 1 Timothy, what does it teach you about godly character?'),
        play('1ti-godly-finale', 'crossword', 'Finale: crossword — true', { crossword: CW.cw_1ti_godly })
      ]
    }

  );
})();
