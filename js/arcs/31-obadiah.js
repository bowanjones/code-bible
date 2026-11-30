// js/arcs/31-obadiah.js
// Story arcs for the book of Obadiah: A short vision against proud Edom, and the kingdom that shall be the LORD’s.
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
  const BOOK = 'Obadiah';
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
    cw_ob_edom: [
      { word: 'EDOM', clue: 'The nation Obadiah prophesied against', row: 4, col: 6, dir: 'down' },
      { word: 'ESAU', clue: 'Edom’s ancestor', row: 4, col: 6, dir: 'across' },
      { word: 'PRIDE', clue: 'The ___ of thine heart hath deceived thee', row: 4, col: 4, dir: 'down' },
      { word: 'ROCK', clue: 'Edom dwelt in the clefts of the ___', row: 4, col: 0, dir: 'down' },
      { word: 'STARS', clue: 'Though thou set thy nest among the ___', row: 0, col: 7, dir: 'down' },
      { word: 'EAGLE', clue: 'Though thou exalt thyself as the ___', row: 2, col: 6, dir: 'across' },
      { word: 'ZION', clue: 'Upon mount ___ shall be deliverance', row: 4, col: 2, dir: 'down' },
      { word: 'KINGDOM', clue: 'The ___ shall be the LORD’S', row: 7, col: 0, dir: 'across' }
    ]
  };

  STORY_ARCS.push(

    // ------------------------------------------------------------ Obadiah 1
    {
      id: 'ob-edom',
      title: 'The Pride of Thine Heart',
      range: 'Obadiah 1',
      color: 'brass',
      beats: [
        read('ob1-read', 1, null, 'Read Obadiah 1 — the kingdom shall be the LORD’s',
          'The shortest book in the Old Testament is a vision against Edom, the descendants of Esau. Edom lived high in rocky cliffs and said, “Who shall bring me down?” God answers, “Though thou set thy nest among the stars, thence will I bring thee down.” Edom stood by, even helped, when Jerusalem fell. “As thou hast done, it shall be done unto thee.” But Zion will be holy, “and the kingdom shall be the LORD’S.”',
          'Where is pride telling you that no one could ever bring you down?'),
        play('ob1-game', 'fillblank', 'Play: fill in the blank'),
        summary('ob-edom-summary', 'Obadiah 1: The Big Picture',
          'Obadiah’s single chapter announces judgment on Edom, the nation descended from Jacob’s brother Esau. Edom trusted in its high rocky fortress and was deceived by its pride. When Babylon attacked Jerusalem, Edom gloated, looted, and even handed over fleeing survivors. God says the day of the LORD is near for every nation, and what Edom did will return on its own head. But on Mount Zion there will be deliverance and holiness, and the kingdom will belong to the LORD.',
          'Obadiah shows that standing by while others suffer, especially family, is itself a sin. Pride leads to a fall, but God’s kingdom will last.',
          'Is there someone you have stood aloof from when you should have helped?'),
        play('ob-edom-finale', 'crossword', 'Finale: crossword — true', { crossword: CW.cw_ob_edom })
      ]
    }

  );
})();
