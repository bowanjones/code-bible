// js/arcs/60-1-peter.js
// Story arcs for the book of 1 Peter: Living hope for suffering believers: a royal priesthood, following Christ's example, and
// casting all your care on him.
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
  const BOOK = '1 Peter';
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
    cw_1pe_hope: [
      { word: 'LIVELY', clue: 'Begotten us again unto a ___ hope', row: 4, col: 6, dir: 'down' },
      { word: 'GOLD', clue: 'More precious than ___ tried with fire', row: 6, col: 11, dir: 'down' },
      { word: 'HOLY', clue: 'Be ye ___; for I am ___', row: 7, col: 9, dir: 'down' },
      { word: 'LAMB', clue: 'As of a ___ without blemish', row: 4, col: 6, dir: 'across' },
      { word: 'PRIESTHOOD', clue: 'A royal ___', row: 7, col: 3, dir: 'across' },
      { word: 'STRIPES', clue: 'By whose ___ ye were healed', row: 3, col: 3, dir: 'down' },
      { word: 'REASON', clue: 'A ___ of the hope that is in you', row: 3, col: 0, dir: 'across' },
      { word: 'LION', clue: 'The devil, as a roaring ___', row: 0, col: 5, dir: 'down' }
    ]
  };

  STORY_ARCS.push(

    // ------------------------------------------------------------ 1 Peter 1-5
    {
      id: '1pe-hope',
      title: 'A Living Hope',
      range: '1 Peter 1–5',
      color: 'brass',
      beats: [
        read('1pe1-read', 1, null, 'Read 1 Peter 1 — a lively hope',
          'Peter writes to scattered, suffering believers. God “hath begotten us again unto a lively hope by the resurrection of Jesus Christ from the dead, To an inheritance incorruptible.” Trials test faith like gold in fire. “Whom having not seen, ye love.” “Be ye holy; for I am holy.” We were redeemed not with silver or gold, “But with the precious blood of Christ, as of a lamb without blemish.”',
          'How does a living hope help you face hard things now?'),
        play('1pe1-game', 'fillblank', 'Play: fill in the blank'),
        read('1pe2-read', 2, null, 'Read 1 Peter 2 — a royal priesthood',
          'Like newborn babies, crave the pure milk of the word. Jesus is the living stone, rejected by people but precious to God, and believers are living stones built into a spiritual house. “But ye are a chosen generation, a royal priesthood, an holy nation, a peculiar people... which in time past were not a people, but are now the people of God.” Christ suffered, “leaving us an example, that ye should follow his steps.” “By whose stripes ye were healed.”',
          'What does it mean to you to be part of a royal priesthood?'),
        play('1pe2-game', 'versebuilder', 'Play: rebuild the verse'),
        read('1pe3-read', 3, null, 'Read 1 Peter 3 — a reason of the hope',
          'Peter gives guidance for wives and husbands, and for everyone: “not rendering evil for evil.” “But sanctify the Lord God in your hearts: and be ready always to give an answer to every man that asketh you a reason of the hope that is in you with meekness and fear.” “For Christ also hath once suffered for sins, the just for the unjust, that he might bring us to God.”',
          'How would you explain the reason for your hope to a friend?'),
        play('1pe3-game', 'wordsearch', 'Play: word search', words('The hope within', ['SANCTIFY', 'READY', 'ANSWER', 'REASON', 'HOPE', 'MEEKNESS', 'JUST', 'UNJUST'])),
        read('1pe4-read', 4, null, 'Read 1 Peter 4 — charity covers sins',
          '“And above all things have fervent charity among yourselves: for charity shall cover the multitude of sins.” Use hospitality without grumbling, and use every gift to serve others “as good stewards of the manifold grace of God.” “Think it not strange concerning the fiery trial.” Rejoice to share Christ’s sufferings.',
          'What gift has God given you to serve others with?'),
        read('1pe5-read', 5, null, 'Read 1 Peter 5 — casting all your care',
          'Elders must shepherd God’s flock willingly, not for money, as examples. “Be clothed with humility: for God resisteth the proud, and giveth grace to the humble.” “Casting all your care upon him; for he careth for you.” “Be sober, be vigilant; because your adversary the devil, as a roaring lion, walketh about.” “The God of all grace... make you perfect, stablish, strengthen, settle you.”',
          'What care could you cast on God right now, knowing he cares for you?'),
        summary('1pe-hope-summary', '1 Peter 1-5: The Big Picture',
          'Peter writes to believers scattered and suffering for their faith. God has given them new birth into a living hope through Jesus’ resurrection and an inheritance that cannot fade. Trials refine their faith like gold. Redeemed by Christ’s precious blood, they are called to be holy. They are living stones, a royal priesthood, God’s own people, following Christ’s example in suffering. They should always be ready to explain their hope, love one another deeply, use their gifts, stay humble and alert, and cast all their cares on God.',
          'Peter once denied Jesus three times. Now, restored, he writes to strengthen others who suffer, just as Jesus asked him to.',
          'Looking back over 1 Peter, how does it help you suffer with hope?'),
        play('1pe-hope-finale', 'crossword', 'Finale: crossword — true', { crossword: CW.cw_1pe_hope })
      ]
    }

  );
})();
