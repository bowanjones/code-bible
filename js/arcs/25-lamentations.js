// js/arcs/25-lamentations.js
// Story arcs for the book of Lamentations: Five poems of grief over fallen Jerusalem, with great is thy faithfulness at the center.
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
  const BOOK = 'Lamentations';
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
    cw_la_weep: [
      { word: 'SOLITARY', clue: 'How doth the city sit ___', row: 4, col: 1, dir: 'down' },
      { word: 'WIDOW', clue: 'How is she become as a ___', row: 7, col: 0, dir: 'across' },
      { word: 'SORROW', clue: 'See if there be any ___ like unto my ___', row: 4, col: 1, dir: 'across' },
      { word: 'WATER', clue: 'Pour out thine heart like ___', row: 0, col: 3, dir: 'down' },
      { word: 'MORNING', clue: 'His mercies are new every ___', row: 4, col: 8, dir: 'down' },
      { word: 'FAITHFULNESS', clue: 'Great is thy ___', row: 9, col: 0, dir: 'across' },
      { word: 'GOLD', clue: 'How is the ___ become dim', row: 5, col: 7, dir: 'across' },
      { word: 'RENEW', clue: '___ our days as of old', row: 7, col: 6, dir: 'across' }
    ]
  };

  STORY_ARCS.push(

    // ------------------------------------------------------------ Lamentations 1-5
    {
      id: 'la-weep',
      title: 'How Doth the City Sit Solitary',
      range: 'Lamentations 1–5',
      color: 'brass',
      beats: [
        read('la1-read', 1, null, 'Read Lamentations 1 — is it nothing to you?',
          '“How doth the city sit solitary, that was full of people! how is she become as a widow!” Jerusalem weeps at night with no one to comfort her. The poem admits, “Jerusalem hath grievously sinned.” Then the city cries out to passersby: “Is it nothing to you, all ye that pass by? behold, and see if there be any sorrow like unto my sorrow.”',
          'How can you be someone who stops for others’ sorrow rather than passing by?'),
        play('la1-game', 'wordsearch', 'Play: word search', words('The lonely city', ['SOLITARY', 'WIDOW', 'WEEPETH', 'NIGHT', 'COMFORTER', 'ZION', 'SORROW', 'AFFLICTION'])),
        read('la2-read', 2, null, 'Read Lamentations 2 — the LORD was as an enemy',
          'The second poem says plainly that God himself has brought this judgment: “The Lord was as an enemy.” The temple is destroyed, the law is no more, children faint in the streets from hunger. The poet’s eyes fail with tears. He urges the city, “Pour out thine heart like water before the face of the Lord.”',
          'What does it look like to pour out your heart like water before God?'),
        read('la3-read', 3, null, 'Read Lamentations 3 — great is thy faithfulness',
          'The poet speaks as one man who has seen affliction: God has walled him in, and he feels his hope has perished. But then he turns: “This I recall to my mind, therefore have I hope. It is of the LORD’S mercies that we are not consumed, because his compassions fail not. They are new every morning: great is thy faithfulness.” “The LORD is good unto them that wait for him.”',
          'What could you “recall to mind” today to give you hope?'),
        play('la3-game', 'fillblank', 'Play: fill in the blank'),
        read('la4-read', 4, null, 'Read Lamentations 4 — the gold become dim',
          '“How is the gold become dim!” The precious sons of Zion are treated like clay pots. Famine is so terrible it is worse than the sword. The prophets and priests are to blame, and even the king, “the breath of our nostrils,” was captured. Yet the poem ends with a promise: “The punishment of thine iniquity is accomplished, O daughter of Zion.”',
          'What does it mean that the punishment has an end?'),
        play('la4-game', 'unscramble', 'Play: unscramble', { scrambleWords: ['GOLD', 'DIM', 'STONES', 'FAMINE', 'PROPHETS', 'PRIESTS', 'NOSTRILS', 'ACCOMPLISHED'] }),
        read('la5-read', 5, null, 'Read Lamentations 5 — turn thou us unto thee',
          'The final poem is a community prayer: “Remember, O LORD, what is come upon us.” Orphans, widows, slavery, and hunger mark their days. The joy of their heart has ceased. “Thou, O LORD, remainest for ever; thy throne from generation to generation.” “Turn thou us unto thee, O LORD, and we shall be turned; renew our days as of old.”',
          'What would you ask God to renew in your life?'),
        play('la5-game', 'versebuilder', 'Play: rebuild the verse'),
        summary('la-weep-summary', 'Lamentations 1-5: The Big Picture',
          'Lamentations is five poems of grief after Babylon destroyed Jerusalem. The once-crowded city sits alone like a widow, crying to passersby to see her sorrow. The poems are honest that God brought this judgment because of sin, and they describe famine, ruined walls, and a destroyed temple without softening them. Yet at the very center, in chapter 3, hope rises: God’s mercies are new every morning and great is his faithfulness. The book ends with a prayer for God to turn his people back and renew them.',
          'Lamentations gives God’s people permission to grieve. Faith does not ignore pain; it brings the pain to God and waits for his mercy.',
          'What grief do you need to bring honestly to God, trusting his mercies are new?'),
        play('la-weep-finale', 'crossword', 'Finale: crossword — how doth the city sit solitary', { crossword: CW.cw_la_weep })
      ]
    }

  );
})();
