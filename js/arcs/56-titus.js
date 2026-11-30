// js/arcs/56-titus.js
// Story arcs for the book of Titus: Paul to Titus in Crete: godly leaders, the grace of God that teaches us, and saved by his mercy.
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
  const BOOK = 'Titus';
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
    cw_tit_grace: [
      { word: 'CRETE', clue: 'Paul left Titus there', row: 4, col: 0, dir: 'down' },
      { word: 'ELDERS', clue: 'Ordain ___ in every city', row: 6, col: 0, dir: 'across' },
      { word: 'HOSPITALITY', clue: 'A lover of ___', row: 4, col: 2, dir: 'across' },
      { word: 'GRACE', clue: 'The ___ of God that bringeth salvation', row: 9, col: 8, dir: 'across' },
      { word: 'SOBERLY', clue: 'We should live ___, righteously, and godly', row: 3, col: 3, dir: 'down' },
      { word: 'HOPE', clue: 'Looking for that blessed ___', row: 6, col: 8, dir: 'across' },
      { word: 'MERCY', clue: 'According to his ___ he saved us', row: 0, col: 12, dir: 'down' },
      { word: 'WASHING', clue: 'The ___ of regeneration', row: 3, col: 8, dir: 'down' }
    ]
  };

  STORY_ARCS.push(

    // ------------------------------------------------------------ Titus 1-3
    {
      id: 'tit-grace',
      title: 'The Grace of God Hath Appeared',
      range: 'Titus 1–3',
      color: 'brass',
      beats: [
        read('tit1-read', 1, null, 'Read Titus 1 — set in order',
          'Paul left Titus in Crete to “set in order the things that are wanting, and ordain elders in every city.” Elders must be blameless, faithful in family, hospitable, lovers of good, self-controlled, holding fast the faithful word. False teachers “profess that they know God; but in works they deny him.”',
          'How can what you believe and how you live match more closely?'),
        read('tit2-read', 2, null, 'Read Titus 2 — grace that teaches',
          'Titus is to teach older men and women, younger men and women, and servants to live so as to “adorn the doctrine of God our Saviour.” “For the grace of God that bringeth salvation hath appeared to all men, Teaching us that, denying ungodliness and worldly lusts, we should live soberly, righteously, and godly, in this present world; Looking for that blessed hope.”',
          'How has God’s grace taught you to say no to something and yes to something better?'),
        play('tit2-game', 'fillblank', 'Play: fill in the blank'),
        read('tit3-read', 3, null, 'Read Titus 3 — according to his mercy',
          'Be ready to every good work, gentle toward all. “For we ourselves also were sometimes foolish, disobedient, deceived.” “But after that the kindness and love of God our Saviour toward man appeared, Not by works of righteousness which we have done, but according to his mercy he saved us, by the washing of regeneration, and renewing of the Holy Ghost.” Avoid foolish arguments; be careful to maintain good works.',
          'How does remembering who you once were help you be gentle with others?'),
        play('tit3-game', 'versebuilder', 'Play: rebuild the verse'),
        summary('tit-grace-summary', 'Titus 1-3: The Big Picture',
          'Paul writes to Titus, whom he left in Crete to organize the churches and appoint godly elders who hold to sound teaching. False teachers claim to know God but deny him by their actions. Titus is to teach every group in the church to live in a way that makes the gospel attractive. The grace of God has appeared, bringing salvation and teaching us to live godly lives while we wait for Jesus. God saved us not by our good works but by his mercy, through the Spirit’s renewing.',
          'Titus shows that grace is not only what saves us but also what trains us. Good works are the fruit of salvation, never the root.',
          'Looking back over Titus, how is God’s grace training you right now?'),
        play('tit-grace-finale', 'crossword', 'Finale: crossword — true', { crossword: CW.cw_tit_grace })
      ]
    }

  );
})();
