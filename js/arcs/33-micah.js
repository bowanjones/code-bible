// js/arcs/33-micah.js
// Story arcs for the book of Micah: Micah of Moresheth: judgment on injustice, a ruler from Bethlehem, and what the LORD requires.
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
  const BOOK = 'Micah';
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
    cw_mi_justly: [
      { word: 'MORESHETH', clue: 'Micah’s hometown', row: 8, col: 2, dir: 'across' },
      { word: 'WAX', clue: 'The mountains melt like ___', row: 4, col: 4, dir: 'down' },
      { word: 'FIELDS', clue: 'They covet ___ and take them', row: 1, col: 0, dir: 'across' },
      { word: 'PLOWED', clue: 'Zion shall be ___ like a field', row: 4, col: 1, dir: 'across' },
      { word: 'VINE', clue: 'Every man under his ___', row: 5, col: 8, dir: 'down' },
      { word: 'BETHLEHEM', clue: 'Little among the thousands of Judah', row: 0, col: 2, dir: 'down' },
      { word: 'HUMBLY', clue: 'Walk ___ with thy God', row: 8, col: 7, dir: 'down' },
      { word: 'SEA', clue: 'Cast all their sins into the depths of the ___', row: 7, col: 5, dir: 'down' }
    ]
  };

  STORY_ARCS.push(

    // ------------------------------------------------------------ Micah 1-7
    {
      id: 'mi-justly',
      title: 'Do Justly, Love Mercy',
      range: 'Micah 1–7',
      color: 'brass',
      beats: [
        read('mi1-read', 1, null, 'Read Micah 1 — the LORD cometh forth',
          'Micah, from the small town of Moresheth, sees the LORD coming down from his place, and the mountains melting like wax. The reason: the sins of Samaria and Jerusalem. Micah mourns, going “stripped and naked,” and wails over the towns of Judah, “for her wound is incurable; for it is come unto Judah.”',
          'How does Micah’s grief show what judgment costs?'),
        read('mi2-read', 2, null, 'Read Micah 2 — they covet fields',
          'Woe to those who lie awake planning evil and do it at dawn: “they covet fields, and take them by violence.” They steal homes and inheritances. They tell Micah, “Prophesy ye not.” They would prefer a prophet who preaches about wine and strong drink. Yet God promises to gather the remnant like sheep, with their King going before them.',
          'Why do people want preachers who only tell them comfortable things?'),
        read('mi3-read', 3, null, 'Read Micah 3 — leaders who hate the good',
          'Micah condemns the rulers “who hate the good, and love the evil,” who tear the skin off the poor. Prophets preach peace for payment. “But truly I am full of power by the spirit of the LORD, and of judgment, and of might, to declare unto Jacob his transgression.” Because of them, “Zion for your sake be plowed as a field.”',
          'Where do you need the Spirit’s courage to speak honestly?'),
        play('mi3-game', 'wordsearch', 'Play: word search', words('Rulers judged', ['RULERS', 'HATE', 'GOOD', 'EVIL', 'PROPHETS', 'HIRE', 'POWER', 'PLOWED'])),
        read('mi4-read', 4, null, 'Read Micah 4 — every man under his vine',
          'In the last days the mountain of the LORD will be raised and nations will come to learn his ways. “They shall beat their swords into plowshares.” “But they shall sit every man under his vine and under his fig tree; and none shall make them afraid.” The lame and outcast will be gathered.',
          'What would it look like to live “under your vine” with no one to make you afraid?'),
        read('mi5-read', 5, null, 'Read Micah 5 — out of Bethlehem',
          '“But thou, Bethlehem Ephratah, though thou be little among the thousands of Judah, yet out of thee shall he come forth unto me that is to be ruler in Israel; whose goings forth have been from of old, from everlasting.” He will shepherd his flock in the LORD’s strength, “And this man shall be the peace.” The wise men were pointed to Bethlehem by this verse.',
          'What does it mean that God chose “little” Bethlehem?'),
        play('mi5-game', 'fillblank', 'Play: fill in the blank'),
        read('mi6-read', 6, null, 'Read Micah 6 — what doth the LORD require?',
          'God puts Israel on trial: “O my people, what have I done unto thee?” He reminds them he brought them out of Egypt. The people ask what offering would please God: thousands of rams, rivers of oil, even their firstborn? “He hath shewed thee, O man, what is good; and what doth the LORD require of thee, but to do justly, and to love mercy, and to walk humbly with thy God?”',
          'Which of the three, justice, mercy, or humility, do you most need to grow in?'),
        play('mi6-game', 'versebuilder', 'Play: rebuild the verse'),
        read('mi7-read', 7, null, 'Read Micah 7 — who is a God like unto thee?',
          'Micah sees no faithful person left; even families are turned against each other. “Therefore I will look unto the LORD; I will wait for the God of my salvation.” “When I fall, I shall arise; when I sit in darkness, the LORD shall be a light unto me.” “Who is a God like unto thee, that pardoneth iniquity... he delighteth in mercy.” He will cast all their sins “into the depths of the sea.”',
          'What does it mean to you that God delights in mercy?'),
        play('mi7-game', 'unscramble', 'Play: unscramble', { scrambleWords: ['WATCHTOWER', 'LOOK', 'WAIT', 'ARISE', 'DARKNESS', 'LIGHT', 'PARDON', 'DEPTHS'] }),
        summary('mi-justly-summary', 'Micah 1-7: The Big Picture',
          'Micah, a country prophet from Moresheth, sees God coming in judgment on Samaria and Jerusalem. Powerful people seize fields and homes, rulers crush the poor, and prophets preach for pay. Zion will be plowed like a field. Yet in the last days, nations will learn God’s ways, swords will become plowshares, and everyone will rest safely. A ruler will come from little Bethlehem, whose origins are from everlasting. God sums up what he requires: justice, mercy, humility. Micah ends in awe: who is a God like you, who delights in mercy?',
          'Micah’s name means who is like the LORD. The book answers its own question: no one, for no one else pardons sin and casts it into the sea.',
          'Which verse from Micah do you want to carry with you?'),
        play('mi-justly-finale', 'crossword', 'Finale: crossword — true', { crossword: CW.cw_mi_justly })
      ]
    }

  );
})();
