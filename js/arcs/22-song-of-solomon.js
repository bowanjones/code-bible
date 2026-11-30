// js/arcs/22-song-of-solomon.js
// Story arcs for the book of Song of Solomon: a love poem between a bride and her beloved: the rose of Sharon, the little foxes,
// searching by night, a garden enclosed, and "love is strong as death".
// Same shape as js/arcs/02-exodus.js (see the comment at the top of js/story-data.js for every
// field). After editing, run `npm run catalog`.
//
// The Song celebrates love between husband and wife. The devotionals honor that, and also
// note how readers through the centuries have seen in it a picture of God's love for his people.
//
// Shortcuts used below (they produce ordinary beat objects):
//   read(id, chapter, verses, label, reflection, question)
//       verses: null for the whole chapter, [from, to], or [from, to, true] for the
//       last stop of a split chapter (the one that marks the chapter read).
//   play(id, gameId, label, extra)         a game stop; extra holds wordSet etc.
//   summary(id, label, recap, reflection, question)
// Crossword layouts below were generated with scripts/crossword-layout.js.
(function () {
  const BOOK = 'Song of Solomon';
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
    cw_so_song: [
      { word: 'SHARON', clue: 'I am the rose of ___', row: 5, col: 3, dir: 'across' },
      { word: 'LILY', clue: 'And the ___ of the valleys', row: 3, col: 7, dir: 'across' },
      { word: 'BANNER', clue: 'His ___ over me was love', row: 4, col: 5, dir: 'down' },
      { word: 'FOXES', clue: 'The little ___ that spoil the vines', row: 3, col: 0, dir: 'across' },
      { word: 'GARDEN', clue: 'A ___ inclosed is my sister, my spouse', row: 9, col: 3, dir: 'across' },
      { word: 'FRIEND', clue: 'This is my beloved, and this is my ___', row: 1, col: 8, dir: 'down' },
      { word: 'SEAL', clue: 'Set me as a ___ upon thine heart', row: 1, col: 1, dir: 'across' },
      { word: 'WATERS', clue: 'Many ___ cannot quench love', row: 0, col: 3, dir: 'down' }
    ]
  };

  STORY_ARCS.push(

    // ------------------------------------------------------------ Song of Solomon 1-8
    {
      id: 'so-song',
      title: 'Love Is Strong as Death',
      range: 'Song of Solomon 1–8',
      color: 'game',
      beats: [
        read('so1-read', 1, null, 'Read Song of Solomon 1 — the song of songs',
          '“The song of songs, which is Solomon’s.” A young woman longs for her beloved, and they praise each other with joy. She says, “I am black, but comely,” darkened by the sun from working in the vineyards. The Song celebrates love between a man and a woman as a good gift from God, honest and full of delight.',
          'What does it say about God that he included a love song in the Bible?'),
        read('so2-read', 2, null, 'Read Song of Solomon 2 — the rose of Sharon',
          '“I am the rose of Sharon, and the lily of the valleys.” She delights in him: “he brought me to the banqueting house, and his banner over me was love.” Winter is past; flowers appear; it is time to sing. “Take us the foxes, the little foxes, that spoil the vines.” And: “My beloved is mine, and I am his.”',
          'What “little foxes” could spoil something precious in your relationships?'),
        play('so2-game', 'fillblank', 'Play: fill in the blank'),
        read('so3-read', 3, null, 'Read Song of Solomon 3 — searching by night',
          'At night she longs for “him whom my soul loveth,” searches the city streets, and asks the watchmen. When she finds him, she holds him and will not let him go. Then a royal procession arrives: Solomon’s wedding day, “the day of the gladness of his heart.” Love seeks, and love celebrates.',
          'Do you seek God with the kind of longing this bride has for her beloved?'),
        play('so3-game', 'wordsearch', 'Play: word search', words('Searching by night', ['NIGHT', 'BED', 'SOUGHT', 'STREETS', 'WATCHMEN', 'FOUND', 'LEBANON', 'CROWNED'])),
        read('so4-read', 4, null, 'Read Song of Solomon 4 — a garden enclosed',
          'The beloved praises his bride, comparing her beauty to doves, flocks, and pomegranates. “Thou art all fair, my love; there is no spot in thee.” He calls her “a garden inclosed... a spring shut up, a fountain sealed,” precious and faithful, kept for him. Paul later says Christ will present his church without spot (Ephesians 5:27).',
          'What does it mean to you that Christ sees his people as beautiful?'),
        read('so5-read', 5, null, 'Read Song of Solomon 5 — this is my beloved',
          'She hesitates when he knocks at night, and when she opens the door, he is gone. She searches and is mistreated by the watchmen. The other women ask what makes him special, and she describes him with love, ending, “This is my beloved, and this is my friend.” Love that has been delayed searches all the harder.',
          'How would you describe the God you love to someone who asked what is so special about him?'),
        play('so5-game', 'unscramble', 'Play: unscramble', { scrambleWords: ['KNOCKETH', 'DOOR', 'WATCHMEN', 'BELOVED', 'FRIEND', 'RUDDY', 'GOLD', 'CEDARS'] }),
        read('so6-read', 6, null, 'Read Song of Solomon 6 — I am my beloved’s',
          'Her beloved has gone down to his garden, and she affirms, “I am my beloved’s, and my beloved is mine.” He praises her again: she is unique, “but one,” beautiful “as Tirzah,” comely “as Jerusalem,” and “terrible as an army with banners.” Love is exclusive and secure.',
          'What does it mean to you to belong completely to someone, and to God?'),
        read('so7-read', 7, null, 'Read Song of Solomon 7 — his desire is toward me',
          'The beloved praises his bride from head to foot with rich images: feet, neck, eyes, and hair. She responds, “I am my beloved’s, and his desire is toward me,” and invites him to go out to the fields and vineyards together. Love in this song is mutual, joyful, and unashamed.',
          'How could you show the people you love that you delight in them?'),
        play('so7-game', 'wordsearch', 'Play: word search', words('The vineyards', ['FIELDS', 'VILLAGES', 'VINEYARDS', 'VINE', 'POMEGRANATES', 'MANDRAKES', 'DESIRE', 'BELOVED'])),
        read('so8-read', 8, null, 'Read Song of Solomon 8 — love is strong as death',
          'She asks, “Set me as a seal upon thine heart, as a seal upon thine arm: for love is strong as death.” “Many waters cannot quench love, neither can the floods drown it: if a man would give all the substance of his house for love, it would utterly be contemned.” Real love can’t be bought; it can only be given.',
          'Where have you seen love that “many waters cannot quench”?'),
        play('so8-game', 'versebuilder', 'Play: rebuild the verse'),
        summary('so-song-summary', 'Song of Solomon 1-8: The Big Picture',
          'The Song of Solomon is a poem of love between a bride and her beloved. They delight in each other, praise each other’s beauty, long for each other when apart, and search for each other by night. Images of gardens, vineyards, springtime, and royal processions fill the poem, along with warnings about the little foxes that spoil the vines. The Song ends with one of the strongest statements about love in all literature: love is as strong as death, and many waters cannot quench it.',
          'The Song honors married love as God’s good gift. Through the centuries, Jews and Christians have also read it as a picture of God’s passionate, faithful love for his people.',
          'What has the Song shown you about love, both human love and God’s love?'),
        play('so-song-finale', 'crossword', 'Finale: crossword — love is strong as death', { crossword: CW.cw_so_song })
      ]
    }

  );
})();
