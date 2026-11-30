// js/arcs/34-nahum.js
// Story arcs for the book of Nahum: Nahum announces the fall of Nineveh, and that the LORD is good, a stronghold.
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
  const BOOK = 'Nahum';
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
    cw_na_nineveh: [
      { word: 'NINEVEH', clue: 'The bloody city', row: 7, col: 0, dir: 'across' },
      { word: 'SLOW', clue: 'The LORD is ___ to anger', row: 3, col: 8, dir: 'down' },
      { word: 'GOOD', clue: 'The LORD is ___, a strong hold', row: 5, col: 6, dir: 'across' },
      { word: 'FEET', clue: 'Behold upon the mountains the ___', row: 6, col: 5, dir: 'down' },
      { word: 'TORCHES', clue: 'The chariots shall seem like ___', row: 2, col: 3, dir: 'down' },
      { word: 'LION', clue: 'Where is the dwelling of the ___s?', row: 4, col: 0, dir: 'down' },
      { word: 'FIGS', clue: 'Thy strong holds shall be like ___ trees', row: 0, col: 6, dir: 'down' },
      { word: 'LOCUSTS', clue: 'Thy crowned are as the ___', row: 3, col: 2, dir: 'across' }
    ]
  };

  STORY_ARCS.push(

    // ------------------------------------------------------------ Nahum 1-3
    {
      id: 'na-nineveh',
      title: 'The LORD Is Good, a Stronghold',
      range: 'Nahum 1–3',
      color: 'brass',
      beats: [
        read('na1-read', 1, null, 'Read Nahum 1 — slow to anger, great in power',
          'About a century after Jonah, Nineveh has returned to its cruelty. Nahum declares, “The LORD is slow to anger, and great in power, and will not at all acquit the wicked.” Mountains quake before him. Yet “The LORD is good, a strong hold in the day of trouble; and he knoweth them that trust in him.” To Judah: “Behold upon the mountains the feet of him that bringeth good tidings.”',
          'How can God be both slow to anger and great in power?'),
        play('na1-game', 'fillblank', 'Play: fill in the blank'),
        read('na2-read', 2, null, 'Read Nahum 2 — the lion’s den emptied',
          'Nahum describes Nineveh’s attackers in vivid detail: red shields, flashing chariots “like torches,” and gates of the rivers opened. The palace dissolves. Nineveh, once a den where the lion tore prey for its cubs, is emptied. “Behold, I am against thee, saith the LORD of hosts.”',
          'What does Nineveh’s fall teach about violence that feeds on others?'),
        play('na2-game', 'wordsearch', 'Play: word search', words('Nineveh falls', ['SHIELD', 'CHARIOTS', 'TORCHES', 'GATES', 'RIVERS', 'PALACE', 'LION', 'DEN'])),
        read('na3-read', 3, null, 'Read Nahum 3 — woe to the bloody city',
          '“Woe to the bloody city! it is all full of lies and robbery.” Nineveh will fall like ripe figs shaken into the eater’s mouth. Its merchants, more than the stars, will fly away like locusts. All who hear of Nineveh’s fall will clap their hands, “for upon whom hath not thy wickedness passed continually?”',
          'Why would the nations clap at Nineveh’s fall?'),
        summary('na-nineveh-summary', 'Nahum 1-3: The Big Picture',
          'Nahum announces the fall of Nineveh, capital of the Assyrian empire that had terrorized the world for generations. Though Nineveh repented in Jonah’s day, it has returned to cruelty. God is slow to anger but will not leave the guilty unpunished. To those who trust him, he is good, a stronghold in trouble, and Judah hears good news of peace. Nahum vividly pictures Nineveh’s attackers, the empty lion’s den, and the bloody city whose fall brings relief to every nation it oppressed.',
          'Jonah and Nahum belong together: God’s patience is real, but it is not endless. Mercy refused eventually becomes justice.',
          'How do Jonah and Nahum together shape your view of God?'),
        play('na-nineveh-finale', 'crossword', 'Finale: crossword — true', { crossword: CW.cw_na_nineveh })
      ]
    }

  );
})();
