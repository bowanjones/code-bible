// js/arcs/51-colossians.js
// Story arcs for the book of Colossians: Christ, the image of the invisible God, before all things and all in all; set your
// affection on things above.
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
  const BOOK = 'Colossians';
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
    cw_col_christ: [
      { word: 'IMAGE', clue: 'The ___ of the invisible God', row: 1, col: 3, dir: 'across' },
      { word: 'CONSIST', clue: 'By him all things ___', row: 0, col: 9, dir: 'down' },
      { word: 'HOPE', clue: 'Christ in you, the ___ of glory', row: 7, col: 2, dir: 'down' },
      { word: 'ROOTED', clue: '___ and built up in him', row: 4, col: 4, dir: 'down' },
      { word: 'COMPLETE', clue: 'Ye are ___ in him', row: 6, col: 3, dir: 'across' },
      { word: 'ABOVE', clue: 'Set your affection on things ___', row: 8, col: 0, dir: 'across' },
      { word: 'HEARTILY', clue: 'Do it ___, as to the Lord', row: 0, col: 7, dir: 'down' },
      { word: 'SALT', clue: 'Your speech seasoned with ___', row: 0, col: 5, dir: 'down' }
    ]
  };

  STORY_ARCS.push(

    // ------------------------------------------------------------ Colossians 1-4
    {
      id: 'col-christ',
      title: 'Christ Is All',
      range: 'Colossians 1–4',
      color: 'brass',
      beats: [
        read('col1-read', 1, null, 'Read Colossians 1 — the image of the invisible God',
          'Paul prays that the Colossians would be filled with knowledge of God’s will and walk worthy of the Lord. Then he praises Christ: “Who is the image of the invisible God, the firstborn of every creature: For by him were all things created.” “And he is before all things, and by him all things consist.” Through his blood on the cross, God reconciles all things to himself. “Christ in you, the hope of glory.”',
          'What does it mean to you that all things hold together in Christ?'),
        play('col1-game', 'fillblank', 'Play: fill in the blank'),
        read('col2-read', 2, null, 'Read Colossians 2 — complete in him',
          '“As ye have therefore received Christ Jesus the Lord, so walk ye in him: Rooted and built up in him.” Beware of empty philosophy and human traditions. “For in him dwelleth all the fulness of the Godhead bodily. And ye are complete in him.” At the cross, God blotted out what was against us, “nailing it to his cross.”',
          'Where are you tempted to look for something “more” than Christ?'),
        play('col2-game', 'unscramble', 'Play: unscramble', { scrambleWords: ['ROOTED', 'BUILT', 'STABLISHED', 'FULNESS', 'GODHEAD', 'COMPLETE', 'NAILING', 'TRIUMPHING'] }),
        read('col3-read', 3, null, 'Read Colossians 3 — things above',
          '“If ye then be risen with Christ, seek those things which are above.” “Set your affection on things above.” Put off anger and lying; “put on therefore... bowels of mercies, kindness, humbleness of mind, meekness, longsuffering.” “Above all these things put on charity.” “Let the peace of God rule in your hearts.” “And whatsoever ye do, do it heartily, as to the Lord.”',
          'What would it look like to do your work today “heartily, as to the Lord”?'),
        play('col3-game', 'versebuilder', 'Play: rebuild the verse'),
        read('col4-read', 4, null, 'Read Colossians 4 — seasoned with salt',
          '“Continue in prayer, and watch in the same with thanksgiving.” Pray for open doors for the word. “Let your speech be alway with grace, seasoned with salt, that ye may know how ye ought to answer every man.” Paul sends greetings from Luke, “the beloved physician,” Mark, and others, and signs: “Remember my bonds.”',
          'How could your words be “seasoned with salt” this week?'),
        summary('col-christ-summary', 'Colossians 1-4: The Big Picture',
          'Paul writes to believers in Colosse, a church he had not visited, who were being pulled toward empty philosophies and rules. He lifts up Christ: the image of the invisible God, the creator and sustainer of all things, head of the church, and the one who reconciled all things through the cross. In Christ dwells all the fullness of God, and believers are complete in him. Raised with Christ, they set their minds on things above, put on love and compassion, do everything for the Lord, and speak with grace.',
          'Colossians answers every teaching that adds something to Jesus with one truth: Christ is all, and in him we are complete. We need nothing added to him.',
          'Looking back over Colossians, how has your picture of Christ grown bigger?'),
        play('col-christ-finale', 'crossword', 'Finale: crossword — true', { crossword: CW.cw_col_christ })
      ]
    }

  );
})();
