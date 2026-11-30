// js/arcs/32-jonah.js
// Story arcs for the book of Jonah: Jonah runs from God, is swallowed by a great fish, preaches to Nineveh, and sulks under a gourd.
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
  const BOOK = 'Jonah';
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
    cw_jon_run: [
      { word: 'NINEVEH', clue: 'That great city', row: 0, col: 9, dir: 'down' },
      { word: 'TARSHISH', clue: 'Jonah fled toward it', row: 0, col: 6, dir: 'down' },
      { word: 'JOPPA', clue: 'Jonah found a ship there', row: 6, col: 0, dir: 'across' },
      { word: 'FISH', clue: 'The LORD prepared a great one', row: 4, col: 3, dir: 'across' },
      { word: 'THREE', clue: 'Days and nights in the fish', row: 8, col: 0, dir: 'across' },
      { word: 'SALVATION', clue: '___ is of the LORD', row: 0, col: 1, dir: 'across' },
      { word: 'SACKCLOTH', clue: 'Nineveh’s king covered himself with it', row: 0, col: 1, dir: 'down' },
      { word: 'GOURD', clue: 'It came up in a night', row: 2, col: 3, dir: 'across' }
    ]
  };

  STORY_ARCS.push(

    // ------------------------------------------------------------ Jonah 1-4
    {
      id: 'jon-run',
      title: 'Running From God',
      range: 'Jonah 1–4',
      color: 'brass',
      beats: [
        read('jon1-read', 1, null, 'Read Jonah 1 — the storm and the sailors',
          'God tells Jonah to go to Nineveh, the cruel capital of Assyria, and cry against it. Jonah instead boards a ship to Tarshish, the opposite direction, “from the presence of the LORD.” God sends a great storm. The pagan sailors pray while Jonah sleeps. Jonah admits the truth and says, “cast me forth into the sea.” They do, the sea calms, and “the LORD had prepared a great fish to swallow up Jonah.”',
          'Where are you tempted to run the opposite direction from what God asks?'),
        play('jon1-game', 'wordsearch', 'Play: word search', words('Jonah runs', ['NINEVEH', 'JOPPA', 'TARSHISH', 'SHIP', 'TEMPEST', 'MARINERS', 'LOTS', 'FISH'])),
        read('jon2-read', 2, null, 'Read Jonah 2 — prayer from the fish',
          'Inside the fish for three days and nights, Jonah prays. “I cried by reason of mine affliction unto the LORD, and he heard me.” The waters closed over him, weeds wrapped his head, he went down to the bottoms of the mountains, “yet hast thou brought up my life from corruption.” “Salvation is of the LORD.” And the fish vomits Jonah onto dry land.',
          'When have you prayed from the bottom and found that God heard you?'),
        play('jon2-game', 'fillblank', 'Play: fill in the blank'),
        read('jon3-read', 3, null, 'Read Jonah 3 — Nineveh repents',
          'God speaks to Jonah “the second time.” This time he goes. He walks into the huge city and announces, “Yet forty days, and Nineveh shall be overthrown.” Astonishingly, the people believe God. From the greatest to the least, even the king, they put on sackcloth and turn from violence. “And God saw their works... and God repented of the evil.”',
          'What does God giving Jonah a second chance mean to you?'),
        play('jon3-game', 'unscramble', 'Play: unscramble', { scrambleWords: ['SECOND', 'NINEVEH', 'FORTY', 'OVERTHROWN', 'BELIEVED', 'SACKCLOTH', 'KING', 'VIOLENCE'] }),
        read('jon4-read', 4, null, 'Read Jonah 4 — the gourd and God’s compassion',
          'Jonah is furious: “I knew that thou art a gracious God, and merciful, slow to anger, and of great kindness.” He sits outside the city to sulk. God grows a gourd to shade him, then sends a worm to kill it, and Jonah is angry again. God asks: you pitied a plant you didn’t make; “should not I spare Nineveh, that great city,” with so many people and also much cattle?',
          'Who do you struggle to want God to show mercy to?'),
        play('jon4-game', 'versebuilder', 'Play: rebuild the verse'),
        summary('jon-run-summary', 'Jonah 1-4: The Big Picture',
          'God calls Jonah to preach to Nineveh, the capital of Israel’s brutal enemy Assyria, but Jonah flees by ship toward Tarshish. God sends a storm, Jonah is thrown overboard, and a great fish swallows him. From inside the fish Jonah prays, and God brings him to land. Given a second chance, Jonah preaches, and the whole city repents, so God spares it. Jonah is angry that God is so merciful. The book ends with God’s question about why he should not care for a great city full of people.',
          'Jesus pointed to Jonah’s three days in the fish as a sign of his own death and resurrection. The book also asks us whether we share God’s heart for our enemies.',
          'How would you answer God’s final question to Jonah?'),
        play('jon-run-finale', 'crossword', 'Finale: crossword — true', { crossword: CW.cw_jon_run })
      ]
    }

  );
})();
