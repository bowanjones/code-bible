// js/arcs/39-malachi.js
// Story arcs for the book of Malachi: God’s last Old Testament word: I have loved you, bring the tithes, and the sun of righteousness.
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
  const BOOK = 'Malachi';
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
    cw_mal_love: [
      { word: 'LOVED', clue: 'I have ___ you, saith the LORD', row: 3, col: 1, dir: 'down' },
      { word: 'LAME', clue: 'Ye offer the ___ and the sick', row: 0, col: 0, dir: 'down' },
      { word: 'LEVI', clue: 'My covenant was with him of life and peace', row: 0, col: 2, dir: 'down' },
      { word: 'REFINER', clue: 'He is like a ___’s fire', row: 6, col: 3, dir: 'across' },
      { word: 'CHANGE', clue: 'I am the LORD, I ___ not', row: 1, col: 4, dir: 'down' },
      { word: 'TITHES', clue: 'Bring ye all the ___ into the storehouse', row: 2, col: 8, dir: 'down' },
      { word: 'WINGS', clue: 'With healing in his ___', row: 5, col: 6, dir: 'down' },
      { word: 'ELIJAH', clue: 'I will send you ___ the prophet', row: 3, col: 0, dir: 'across' }
    ]
  };

  STORY_ARCS.push(

    // ------------------------------------------------------------ Malachi 1-4
    {
      id: 'mal-love',
      title: 'The Sun of Righteousness',
      range: 'Malachi 1–4',
      color: 'brass',
      beats: [
        read('mal1-read', 1, null, 'Read Malachi 1 — I have loved you',
          '“I have loved you, saith the LORD. Yet ye say, Wherein hast thou loved us?” Malachi is written as an argument, with God answering the people’s questions. The priests despise God’s name by offering blind, lame, and sick animals. “Offer it now unto thy governor; will he be pleased with thee?” Yet “my name shall be great among the heathen.”',
          'Where might you be offering God your leftovers instead of your best?'),
        read('mal2-read', 2, null, 'Read Malachi 2 — the covenant of Levi',
          'God reminds the priests of his covenant with Levi: “The law of truth was in his mouth... he walked with me in peace and equity.” Today’s priests have caused many to stumble. The people also break faith with the wives of their youth: “let none deal treacherously against the wife of his youth.” They weary God by saying evildoers are good in his sight.',
          'How do faithfulness to God and faithfulness in marriage relate?'),
        play('mal2-game', 'wordsearch', 'Play: word search', words('Covenant broken', ['PRIESTS', 'LEVI', 'TRUTH', 'LIPS', 'MESSENGER', 'COVENANT', 'YOUTH', 'TREACHEROUSLY'])),
        read('mal3-read', 3, null, 'Read Malachi 3 — bring ye all the tithes',
          '“Behold, I will send my messenger, and he shall prepare the way before me.” He comes like “a refiner’s fire, and like fullers’ sope.” “For I am the LORD, I change not.” They rob God in tithes and offerings, so God says, “prove me now herewith... if I will not open you the windows of heaven.” Those who feared the LORD spoke together, and a book of remembrance was written.',
          'What would it look like to “prove” God with your giving or trust?'),
        play('mal3-game', 'fillblank', 'Play: fill in the blank'),
        read('mal4-read', 4, null, 'Read Malachi 4 — healing in his wings',
          'The day is coming that burns like an oven for the proud. “But unto you that fear my name shall the Sun of righteousness arise with healing in his wings; and ye shall go forth, and grow up as calves of the stall.” Remember the law of Moses. “Behold, I will send you Elijah the prophet before... the great and dreadful day of the LORD: And he shall turn the heart of the fathers to the children.”',
          'Whose heart might God want to turn toward someone in your family?'),
        play('mal4-game', 'versebuilder', 'Play: rebuild the verse'),
        summary('mal-love-summary', 'Malachi 1-4: The Big Picture',
          'Malachi is God’s final Old Testament message to the returned exiles, written as a conversation. God begins, “I have loved you,” but the people question it. Priests offer blemished sacrifices, teachers cause people to stumble, and husbands betray the wives of their youth. God promises to send his messenger to prepare the way, and then come himself like a refiner’s fire. He does not change. He calls them to bring their tithes and test his generosity. The book ends with the promise of the Sun of righteousness and of Elijah’s return.',
          'After Malachi, there are four hundred years of silence until John the Baptist comes in the spirit of Elijah, preparing the way for Jesus. The Old Testament ends looking forward.',
          'Now that you have read the whole Old Testament, what are you most looking forward to finding in the New?'),
        play('mal-love-finale', 'crossword', 'Finale: crossword — true', { crossword: CW.cw_mal_love })
      ]
    }

  );
})();
