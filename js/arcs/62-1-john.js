// js/arcs/62-1-john.js
// Story arcs for the book of 1 John: Walking in the light, God is love, and the assurance of eternal life.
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
  const BOOK = '1 John';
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
    cw_1jn_love: [
      { word: 'LIGHT', clue: 'God is ___', row: 3, col: 6, dir: 'down' },
      { word: 'CONFESS', clue: 'If we ___ our sins', row: 7, col: 4, dir: 'down' },
      { word: 'ADVOCATE', clue: 'We have an ___ with the Father', row: 7, col: 0, dir: 'across' },
      { word: 'WORLD', clue: 'Love not the ___', row: 3, col: 3, dir: 'across' },
      { word: 'MANNER', clue: 'What ___ of love the Father hath bestowed', row: 6, col: 0, dir: 'down' },
      { word: 'DEED', clue: 'Not in word, but in ___ and in truth', row: 0, col: 7, dir: 'down' },
      { word: 'FEAR', clue: 'Perfect love casteth out ___', row: 10, col: 4, dir: 'across' },
      { word: 'VICTORY', clue: 'The ___ that overcometh the world', row: 7, col: 2, dir: 'down' }
    ]
  };

  STORY_ARCS.push(

    // ------------------------------------------------------------ 1 John 1-5
    {
      id: '1jn-love',
      title: 'God Is Love',
      range: '1 John 1–5',
      color: 'brass',
      beats: [
        read('1jn1-read', 1, null, 'Read 1 John 1 — walk in the light',
          'John writes about what he has heard, seen, and handled: “the Word of life.” “God is light, and in him is no darkness at all.” “If we walk in the light, as he is in the light, we have fellowship one with another, and the blood of Jesus Christ his Son cleanseth us from all sin.” “If we confess our sins, he is faithful and just to forgive us our sins.”',
          'What would it look like for you to “walk in the light” this week?'),
        play('1jn1-game', 'fillblank', 'Play: fill in the blank'),
        read('1jn2-read', 2, null, 'Read 1 John 2 — an advocate with the Father',
          '“If any man sin, we have an advocate with the Father, Jesus Christ the righteous.” We know we know him if we keep his commandments. “He that loveth his brother abideth in the light.” “Love not the world, neither the things that are in the world.” “And the world passeth away... but he that doeth the will of God abideth for ever.”',
          'What does it mean to you that Jesus is your advocate?'),
        read('1jn3-read', 3, null, 'Read 1 John 3 — what manner of love',
          '“Behold, what manner of love the Father hath bestowed upon us, that we should be called the sons of God.” “When he shall appear, we shall be like him.” “Hereby perceive we the love of God, because he laid down his life for us.” “My little children, let us not love in word, neither in tongue; but in deed and in truth.”',
          'How could you love someone “in deed and in truth” this week?'),
        play('1jn3-game', 'wordsearch', 'Play: word search', words('Called the sons of God', ['MANNER', 'LOVE', 'BESTOWED', 'SONS', 'APPEAR', 'LIKE', 'DEED', 'TRUTH'])),
        read('1jn4-read', 4, null, 'Read 1 John 4 — God is love',
          'Test the spirits. “Greater is he that is in you, than he that is in the world.” “Beloved, let us love one another: for love is of God.” “He that loveth not knoweth not God; for God is love.” God sent his Son “to be the propitiation for our sins.” “There is no fear in love; but perfect love casteth out fear.” “We love him, because he first loved us.”',
          'Which line about love in 1 John 4 speaks to you most?'),
        play('1jn4-game', 'versebuilder', 'Play: rebuild the verse'),
        read('1jn5-read', 5, null, 'Read 1 John 5 — that ye may know',
          '“For this is the love of God, that we keep his commandments: and his commandments are not grievous.” “This is the victory that overcometh the world, even our faith.” “He that hath the Son hath life; and he that hath not the Son of God hath not life.” “These things have I written unto you... that ye may know that ye have eternal life.” “Little children, keep yourselves from idols.”',
          'How does John’s promise help you know you have eternal life?'),
        play('1jn5-game', 'unscramble', 'Play: unscramble', { scrambleWords: ['VICTORY', 'OVERCOMETH', 'WORLD', 'FAITH', 'WITNESS', 'LIFE', 'KNOW', 'IDOLS'] }),
        summary('1jn-love-summary', '1 John 1-5: The Big Picture',
          'John, who saw and touched Jesus, writes so believers can have fellowship and joy. God is light, so we walk in the light, confess our sins, and are cleansed. If we sin, Jesus is our advocate. Love for God shows in obeying him and loving others, not loving the world. Look at the amazing love that makes us God’s children; we love not only in words but in action. God is love, he sent his Son, and perfect love casts out fear. Whoever has the Son has life, and John writes so we may know we have eternal life.',
          'First John gives believers assurance. We do not have to wonder whether God loves us; he proved it once and for all by sending his Son.',
          'Looking back over 1 John, how does knowing God is love change the way you love others?'),
        play('1jn-love-finale', 'crossword', 'Finale: crossword — true', { crossword: CW.cw_1jn_love })
      ]
    }

  );
})();
