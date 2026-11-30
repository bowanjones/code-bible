// js/arcs/48-galatians.js
// Story arcs for the book of Galatians: Paul's letter of freedom: justified by faith in Christ, not works of the law, and the
// fruit of the Spirit.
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
  const BOOK = 'Galatians';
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
    cw_ga_free: [
      { word: 'GOSPEL', clue: 'Another ___, which is not another', row: 2, col: 8, dir: 'down' },
      { word: 'REVELATION', clue: 'By the ___ of Jesus Christ', row: 3, col: 0, dir: 'across' },
      { word: 'CEPHAS', clue: 'Paul withstood him to the face', row: 5, col: 6, dir: 'across' },
      { word: 'CRUCIFIED', clue: 'I am ___ with Christ', row: 2, col: 0, dir: 'down' },
      { word: 'BEWITCHED', clue: 'O foolish Galatians, who hath ___ you?', row: 2, col: 3, dir: 'down' },
      { word: 'CURSE', clue: 'Christ was made a ___ for us', row: 2, col: 11, dir: 'down' },
      { word: 'ADOPTION', clue: 'That we might receive the ___ of sons', row: 10, col: 2, dir: 'across' },
      { word: 'ABBA', clue: 'Crying, ___, Father', row: 0, col: 5, dir: 'down' }
    ],
    cw_ga_spirit: [
      { word: 'LIBERTY', clue: 'Stand fast in the ___', row: 1, col: 4, dir: 'down' },
      { word: 'SERVE', clue: 'By love ___ one another', row: 4, col: 10, dir: 'down' },
      { word: 'WALK', clue: '___ in the Spirit', row: 1, col: 6, dir: 'down' },
      { word: 'FRUIT', clue: 'The ___ of the Spirit is love', row: 6, col: 0, dir: 'across' },
      { word: 'MEEKNESS', clue: 'Fruit of the Spirit before temperance', row: 4, col: 3, dir: 'across' },
      { word: 'BURDENS', clue: 'Bear ye one another’s ___', row: 0, col: 8, dir: 'down' },
      { word: 'REAP', clue: 'In due season we shall ___', row: 2, col: 8, dir: 'across' },
      { word: 'CROSS', clue: 'God forbid that I should glory, save in the ___', row: 5, col: 1, dir: 'down' }
    ]
  };

  STORY_ARCS.push(

    // ------------------------------------------------------------ Galatians 1-4
    {
      id: 'ga-free',
      title: 'Not by the Works of the Law',
      range: 'Galatians 1–4',
      color: 'brass',
      beats: [
        read('ga1-read', 1, null, 'Read Galatians 1 — no other gospel',
          'Paul skips his usual thanksgiving: “I marvel that ye are so soon removed... unto another gospel.” There is no other. Some are teaching that Gentile believers must keep the law of Moses to be saved. Paul says his gospel came “by the revelation of Jesus Christ,” and tells how God, who called him by grace, changed him from persecutor to preacher.',
          'Why was Paul so alarmed by a “different gospel”?'),
        read('ga2-read', 2, null, 'Read Galatians 2 — crucified with Christ',
          'The apostles in Jerusalem affirmed Paul’s gospel. When Peter stopped eating with Gentiles in Antioch, Paul confronted him to his face. “A man is not justified by the works of the law, but by the faith of Jesus Christ.” “I am crucified with Christ: nevertheless I live; yet not I, but Christ liveth in me: and the life which I now live in the flesh I live by the faith of the Son of God, who loved me, and gave himself for me.”',
          'What does “Christ liveth in me” mean for your daily life?'),
        play('ga2-game', 'fillblank', 'Play: fill in the blank'),
        read('ga3-read', 3, null, 'Read Galatians 3 — all one in Christ Jesus',
          '“O foolish Galatians, who hath bewitched you?” They received the Spirit by faith, not works. Abraham believed God, and “they which be of faith are blessed with faithful Abraham.” “Christ hath redeemed us from the curse of the law, being made a curse for us.” The law was a schoolmaster to bring us to Christ. “There is neither Jew nor Greek... for ye are all one in Christ Jesus.”',
          'What walls between people does being “one in Christ” break down?'),
        play('ga3-game', 'versebuilder', 'Play: rebuild the verse'),
        read('ga4-read', 4, null, 'Read Galatians 4 — Abba, Father',
          '“But when the fulness of the time was come, God sent forth his Son, made of a woman, made under the law, To redeem them that were under the law, that we might receive the adoption of sons.” “God hath sent forth the Spirit of his Son into your hearts, crying, Abba, Father. Wherefore thou art no more a servant, but a son.” Why go back to slavery?',
          'What does it mean to you to be God’s child and not a slave?'),
        play('ga4-game', 'unscramble', 'Play: unscramble', { scrambleWords: ['FULNESS', 'TIME', 'REDEEM', 'ADOPTION', 'ABBA', 'FATHER', 'HEIR', 'BONDAGE'] }),
        summary('ga-free-summary', 'Galatians 1-4: The Big Picture',
          'Paul writes urgently to the Galatian churches, who are being told that Gentile believers must keep the law of Moses to be saved. He insists there is no other gospel. His message came from Jesus himself, and the apostles confirmed it. He even confronted Peter for drawing back from Gentile believers. People are justified by faith in Christ, not by works of the law. Abraham was blessed by faith, Christ became a curse to redeem us, and all believers are one in Christ, adopted as God’s children.',
          'Galatians is sometimes called the charter of Christian freedom. No one has to earn a place in God’s family; we receive it as a gift in Christ.',
          'Where are you tempted to try to earn God’s love instead of receiving it?'),
        play('ga-free-finale', 'crossword', 'Finale: crossword — not by the works of the law', { crossword: CW.cw_ga_free })
      ]
    },

    // ------------------------------------------------------------ Galatians 5-6
    {
      id: 'ga-spirit',
      title: 'Walk in the Spirit',
      range: 'Galatians 5–6',
      color: 'brass',
      beats: [
        read('ga5-read', 5, null, 'Read Galatians 5 — the fruit of the Spirit',
          '“Stand fast therefore in the liberty wherewith Christ hath made us free.” But freedom is not for the flesh: “by love serve one another.” “Walk in the Spirit, and ye shall not fulfil the lust of the flesh.” The works of the flesh are clear, “But the fruit of the Spirit is love, joy, peace, longsuffering, gentleness, goodness, faith, Meekness, temperance.”',
          'Which fruit of the Spirit do you most want to see grow in you?'),
        play('ga5-game', 'fillblank', 'Play: fill in the blank'),
        read('ga6-read', 6, null, 'Read Galatians 6 — bear ye one another’s burdens',
          'If someone is caught in sin, restore them gently. “Bear ye one another’s burdens, and so fulfil the law of Christ.” “Whatsoever a man soweth, that shall he also reap.” “And let us not be weary in well doing: for in due season we shall reap, if we faint not.” Paul writes in large letters with his own hand: “God forbid that I should glory, save in the cross of our Lord Jesus Christ.”',
          'Whose burden could you help carry this week?'),
        play('ga6-game', 'wordsearch', 'Play: word search', words('The fruit of the Spirit', ['LOVE', 'JOY', 'PEACE', 'GENTLENESS', 'GOODNESS', 'FAITH', 'MEEKNESS', 'TEMPERANCE'])),
        summary('ga-spirit-summary', 'Galatians 5-6: The Big Picture',
          'Christ has set his people free, so they must not go back to slavery under the law. But freedom is not permission to sin; it is freedom to serve one another in love. Those who walk by the Spirit will not carry out the desires of the flesh, and the Spirit grows fruit in them: love, joy, peace, patience, kindness, goodness, faithfulness, gentleness, and self-control. Believers should restore one another gently, bear each other’s burdens, keep doing good, and boast only in the cross.',
          'The fruit of the Spirit is singular: one fruit with many flavors. It grows not by straining but by walking closely with the Spirit.',
          'Looking back over Galatians, how does freedom in Christ change the way you live?'),
        play('ga-spirit-finale', 'crossword', 'Finale: crossword — true', { crossword: CW.cw_ga_spirit })
      ]
    }

  );
})();
