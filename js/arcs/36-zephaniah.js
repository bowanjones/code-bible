// js/arcs/36-zephaniah.js
// Story arcs for the book of Zephaniah: The great day of the LORD, and the God who rejoices over his people with singing.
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
  const BOOK = 'Zephaniah';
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
    cw_zep_day: [
      { word: 'WRATH', clue: 'That day is a day of ___', row: 3, col: 7, dir: 'down' },
      { word: 'CANDLES', clue: 'I will search Jerusalem with ___', row: 1, col: 0, dir: 'across' },
      { word: 'LEES', clue: 'Men that are settled on their ___', row: 4, col: 1, dir: 'across' },
      { word: 'MEEK', clue: 'Seek ye the LORD, all ye ___', row: 0, col: 5, dir: 'down' },
      { word: 'NINEVEH', clue: 'The rejoicing city made desolate', row: 1, col: 2, dir: 'down' },
      { word: 'REMNANT', clue: 'The ___ of Israel shall not do iniquity', row: 6, col: 1, dir: 'across' },
      { word: 'MIGHTY', clue: 'The LORD thy God in the midst of thee is ___', row: 10, col: 2, dir: 'across' },
      { word: 'SINGING', clue: 'He will joy over thee with ___', row: 4, col: 4, dir: 'down' }
    ]
  };

  STORY_ARCS.push(

    // ------------------------------------------------------------ Zephaniah 1-3
    {
      id: 'zep-day',
      title: 'He Will Joy Over Thee',
      range: 'Zephaniah 1–3',
      color: 'brass',
      beats: [
        read('zep1-read', 1, null, 'Read Zephaniah 1 — the great day of the LORD',
          'Zephaniah, a descendant of King Hezekiah, prophesies in Josiah’s day. “The great day of the LORD is near... a day of wrath, a day of trouble and distress.” God will search Jerusalem “with candles” and punish those “settled on their lees” who say, “The LORD will not do good, neither will he do evil.” Their silver and gold will not save them.',
          'Why is it dangerous to think God will neither do good nor evil?'),
        read('zep2-read', 2, null, 'Read Zephaniah 2 — seek ye the LORD',
          'Before the day comes: “Seek ye the LORD, all ye meek of the earth... seek righteousness, seek meekness: it may be ye shall be hid in the day of the LORD’S anger.” Then judgment on the Philistines, Moab, Ammon, Ethiopia, and Assyria. Nineveh, “the rejoicing city... that said in her heart, I am, and there is none beside me,” will become a desolation.',
          'What would seeking meekness look like in your life today?'),
        play('zep2-game', 'fillblank', 'Play: fill in the blank'),
        read('zep3-read', 3, null, 'Read Zephaniah 3 — he will rejoice over thee with singing',
          'Jerusalem is rebellious: “she trusted not in the LORD; she drew not near to her God.” But God will purify the nations’ speech so all call on his name, and leave “an afflicted and poor people” who trust in him. Then: “Sing, O daughter of Zion.” “The LORD thy God in the midst of thee is mighty; he will save, he will rejoice over thee with joy; he will rest in his love, he will joy over thee with singing.”',
          'How does it feel to imagine God singing over you with joy?'),
        play('zep3-game', 'versebuilder', 'Play: rebuild the verse'),
        summary('zep-day-summary', 'Zephaniah 1-3: The Big Picture',
          'Zephaniah warns that the great day of the LORD is near: a day of darkness and distress for Judah and all nations. God will search Jerusalem with lamps and judge the complacent who think he does nothing. He urges the humble to seek him, and announces judgment on the surrounding nations, including proud Nineveh. Jerusalem has not trusted God, but he will purify a humble remnant and gather the outcasts. The book ends with one of Scripture’s most tender pictures: God rejoicing over his people with singing.',
          'Zephaniah moves from the darkest day of judgment to the brightest picture of joy. The God who judges sin is the same God who sings over his redeemed people.',
          'What does Zephaniah 3:17 tell you about how God feels about you?'),
        play('zep-day-finale', 'crossword', 'Finale: crossword — true', { crossword: CW.cw_zep_day })
      ]
    }

  );
})();
