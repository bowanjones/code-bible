// js/arcs/35-habakkuk.js
// Story arcs for the book of Habakkuk: Habakkuk asks God hard questions and learns that the just shall live by faith.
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
  const BOOK = 'Habakkuk';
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
    cw_hab_faith: [
      { word: 'LONG', clue: 'O LORD, how ___ shall I cry?', row: 4, col: 4, dir: 'down' },
      { word: 'BABYLON', clue: 'God raised up the Chaldeans (their city)', row: 4, col: 0, dir: 'across' },
      { word: 'WATCH', clue: 'I will stand upon my ___', row: 3, col: 1, dir: 'down' },
      { word: 'PLAIN', clue: 'Write the vision, and make it ___', row: 2, col: 5, dir: 'across' },
      { word: 'TARRY', clue: 'Though it ___, wait for it', row: 0, col: 3, dir: 'down' },
      { word: 'FAITH', clue: 'The just shall live by his ___', row: 0, col: 8, dir: 'down' },
      { word: 'SILENCE', clue: 'Let all the earth keep ___ before him', row: 0, col: 6, dir: 'down' },
      { word: 'HINDS', clue: 'He will make my feet like ___’ feet', row: 4, col: 8, dir: 'across' }
    ]
  };

  STORY_ARCS.push(

    // ------------------------------------------------------------ Habakkuk 1-3
    {
      id: 'hab-faith',
      title: 'The Just Shall Live by Faith',
      range: 'Habakkuk 1–3',
      color: 'brass',
      beats: [
        read('hab1-read', 1, null, 'Read Habakkuk 1 — O LORD, how long?',
          'Habakkuk complains: “O LORD, how long shall I cry, and thou wilt not hear!” Violence and injustice fill Judah. God answers: “I will work a work in your days, which ye will not believe”: he is raising up the Babylonians. Habakkuk is shocked. How can a holy God use a nation more wicked than Judah? “Thou art of purer eyes than to behold evil.”',
          'What “how long” question would you bring honestly to God?'),
        read('hab2-read', 2, null, 'Read Habakkuk 2 — the vision will surely come',
          'Habakkuk climbs his watchtower to wait for an answer. God says, “Write the vision, and make it plain upon tables, that he may run that readeth it.” It will come at the appointed time: “though it tarry, wait for it.” “But the just shall live by his faith.” Five woes fall on Babylon, and “the earth shall be filled with the knowledge of the glory of the LORD.” “The LORD is in his holy temple: let all the earth keep silence before him.”',
          'What does “the just shall live by faith” mean for you while you wait?'),
        play('hab2-game', 'fillblank', 'Play: fill in the blank'),
        read('hab3-read', 3, null, 'Read Habakkuk 3 — yet I will rejoice',
          'Habakkuk prays a song, remembering God’s mighty acts: “in wrath remember mercy.” Then the great ending: “Although the fig tree shall not blossom, neither shall fruit be in the vines... and there shall be no herd in the stalls: Yet I will rejoice in the LORD, I will joy in the God of my salvation. The LORD God is my strength, and he will make my feet like hinds’ feet.”',
          'What would it look like to rejoice in God even if everything else failed?'),
        play('hab3-game', 'versebuilder', 'Play: rebuild the verse'),
        summary('hab-faith-summary', 'Habakkuk 1-3: The Big Picture',
          'Habakkuk does not prophesy to people but argues with God. He asks how long God will allow violence in Judah. God answers that he is raising up Babylon to judge them, which troubles Habakkuk even more. Climbing his watchtower, he waits, and God tells him to write the vision plainly, for it will surely come at its appointed time; meanwhile, the just shall live by faith. The book ends with a prayer of trust: even if every crop and herd fails, Habakkuk will rejoice in the God of his salvation.',
          'Paul quotes the just shall live by faith in Romans and Galatians. It became the heartbeat of the Reformation and is still the heartbeat of the gospel.',
          'Which part of Habakkuk’s final song could become your own prayer?'),
        play('hab-faith-finale', 'crossword', 'Finale: crossword — true', { crossword: CW.cw_hab_faith })
      ]
    }

  );
})();
