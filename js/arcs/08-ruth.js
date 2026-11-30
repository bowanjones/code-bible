// js/arcs/08-ruth.js
// Story arc for the book of Ruth: Naomi and Ruth return to Bethlehem, Ruth gleans in Boaz's
// field, the night at the threshing floor, and the kinsman-redeemer at the gate. One arc for
// the whole book. Same shape as js/arcs/02-exodus.js (see the comment at the top of
// js/story-data.js for every field). After editing, run `npm run catalog`.
//
// Shortcuts used below (they produce ordinary beat objects):
//   read(id, chapter, verses, label, reflection, question)
//       verses: null for the whole chapter, [from, to], or [from, to, true] for the
//       last stop of a split chapter (the one that marks the chapter read).
//   play(id, gameId, label, extra)         a game stop; extra holds wordSet etc.
//   summary(id, label, recap, reflection, question)
// Crossword layouts below were generated with scripts/crossword-layout.js.
(function () {
  const BOOK = 'Ruth';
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
    ruth: [
      { word: 'RUTH', clue: 'The Moabitess who clave to Naomi', row: 2, col: 2, dir: 'down' },
      { word: 'NAOMI', clue: 'She said, “Call me Mara”', row: 4, col: 4, dir: 'across' },
      { word: 'MARA', clue: 'The name meaning bitter', row: 8, col: 7, dir: 'across' },
      { word: 'BOAZ', clue: 'A mighty man of wealth, kinsman of Elimelech', row: 2, col: 0, dir: 'down' },
      { word: 'GLEAN', clue: 'What Ruth did in the fields after the reapers', row: 0, col: 4, dir: 'down' },
      { word: 'BARLEY', clue: 'They came to Bethlehem at the start of this harvest', row: 2, col: 0, dir: 'across' },
      { word: 'WINGS', clue: '“Under whose ___ thou art come to trust”', row: 0, col: 1, dir: 'across' },
      { word: 'OBED', clue: 'Ruth’s son, grandfather of David', row: 4, col: 6, dir: 'down' },
      { word: 'KINSMAN', clue: 'A near one could redeem the family’s land', row: 3, col: 8, dir: 'down' }
    ]
  };

  STORY_ARCS.push(

    // ------------------------------------------------------------ Ruth 1-4
    {
      id: 'ru-ruth',
      title: 'Ruth: Kindness & a Redeemer',
      range: 'Ruth 1–4',
      color: 'game',
      beats: [
        read('ru1a-read', 1, [1, 14], 'Read Ruth 1:1-14 — famine, loss, and a hard goodbye',
          'In the days when the judges ruled, a famine drives Elimelech and Naomi from Bethlehem to Moab with their two sons. Then Naomi’s husband dies, and ten years later both sons die too, leaving her with two Moabite daughters-in-law, Orpah and Ruth. Naomi decides to go home and urges them to return to their own families. Orpah kisses her goodbye, “but Ruth clave unto her.”',
          'Who has stayed with you in a season of loss, and who might need you to stay with them?'),
        play('ru1a-game', 'wordsearch', 'Play: word search', words('From Bethlehem to Moab', ['FAMINE', 'BETHLEHEM', 'MOAB', 'ELIMELECH', 'NAOMI', 'ORPAH', 'RUTH', 'CLAVE'])),
        read('ru1b-read', 1, [15, 22, true], 'Read Ruth 1:15-22 — whither thou goest, I will go',
          'Ruth answers with words of fierce loyalty: “whither thou goest, I will go; and where thou lodgest, I will lodge: thy people shall be my people, and thy God my God.” She chooses Naomi, Israel, and Israel’s God. In Bethlehem, grieving Naomi says, “Call me not Naomi, call me Mara,” bitter, because “the LORD hath brought me home again empty.” But they arrive just as the barley harvest begins.',
          'Naomi felt empty, but she had Ruth beside her. What blessings might you be overlooking in a hard season?'),
        play('ru1b-game', 'versebuilder', 'Play: rebuild the verse'),
        read('ru2-read', 2, null, 'Read Ruth 2 — gleaning in the field of Boaz',
          'Ruth goes out to glean leftover grain, and “her hap was to light on a part of the field belonging unto Boaz,” a relative of Elimelech. Boaz notices her, protects her, and lets her glean among the sheaves. He blesses her: may the LORD reward you, the God “under whose wings thou art come to trust.” He even tells his workers to drop extra grain for her. Naomi realizes Boaz is one of their near kinsmen.',
          'Where have you seen God’s care hidden in what looked like chance?'),
        play('ru2-game', 'fillblank', 'Play: fill in the blank'),
        read('ru3-read', 3, null, 'Read Ruth 3 — at the threshing floor',
          'Naomi sends Ruth to the threshing floor at night to ask Boaz to act as their kinsman-redeemer. Ruth lies at his feet and says, “spread therefore thy skirt over thine handmaid; for thou art a near kinsman.” Boaz is moved and promises to do it, telling her that “all the city of my people doth know that thou art a virtuous woman.” But there is a closer relative who must be asked first.',
          'Ruth asked Boaz to cover and protect her. What does it mean to you that God covers you with his care?'),
        play('ru3-game', 'unscramble', 'Play: unscramble', { scrambleWords: ['THRESHING', 'FLOOR', 'BOAZ', 'SKIRT', 'KINSMAN', 'VIRTUOUS', 'BARLEY', 'MEASURES'] }),
        read('ru4-read', 4, null, 'Read Ruth 4 — the redeemer at the gate',
          'At the city gate, the nearer kinsman wants the land but not Ruth, saying, “I cannot redeem it for myself, lest I mar mine own inheritance.” He hands over his shoe, and Boaz redeems everything and marries Ruth. They have a son, Obed. The women of Bethlehem bless God, who “hath not left thee this day without a kinsman,” and say Ruth is better to Naomi “than seven sons.” Obed is David’s grandfather.',
          'How does Boaz paying the price to redeem Ruth help you understand what Jesus has done for you?'),
        play('ru4-game', 'memorymatch', 'Play: memory match — what goes together', { pairs: [['Ruth', 'Whither thou goest'], ['Naomi', 'Call me Mara'], ['Orpah', 'Kissed and went home'], ['Boaz', 'A near kinsman'], ['Gleaning', 'Leftover grain'], ['Threshing floor', 'A night request'], ['The city gate', 'A shoe exchanged'], ['Obed', 'Grandfather of David']] }),
        summary('ru-ruth-summary', 'Ruth: The Big Picture',
          'During the days of the judges, Naomi loses her husband and sons in Moab and returns to Bethlehem empty and bitter. Her Moabite daughter-in-law Ruth refuses to leave her, choosing Naomi’s people and Naomi’s God. Ruth gleans in the field of Boaz, a kind and godly relative, who protects and provides for her. At the threshing floor Ruth asks him to redeem the family, and at the city gate Boaz does, marrying Ruth. Their son Obed becomes the grandfather of King David.',
          'After the darkness of Judges, Ruth is a quiet story of faithfulness and kindness. God works through ordinary loyalty and generosity to prepare the way for Israel’s king, and for Jesus, who is born in Bethlehem from this same family line.',
          'Where could you show Ruth’s loyalty or Boaz’s kindness to someone this week?'),
        play('ru-ruth-finale', 'crossword', 'Finale: crossword — Ruth', { crossword: CW.ruth })
      ]
    }

  );
})();
