// js/arcs/15-ezra.js
// Story arcs for the book of Ezra: the exiles return under Cyrus, the altar and foundation laid, opposition and the temple
// finished under Darius, and Ezra the scribe teaching the law and calling the people back.
// Same shape as js/arcs/02-exodus.js (see the comment at the top of js/story-data.js for every
// field). After editing, run `npm run catalog`.
//
// Chapters 9-10 deal with marriages to foreign wives. The devotionals focus on what the book
// focuses on: faithfulness to God and wholehearted repentance.
//
// Shortcuts used below (they produce ordinary beat objects):
//   read(id, chapter, verses, label, reflection, question)
//       verses: null for the whole chapter, [from, to], or [from, to, true] for the
//       last stop of a split chapter (the one that marks the chapter read).
//   play(id, gameId, label, extra)         a game stop; extra holds wordSet etc.
//   summary(id, label, recap, reflection, question)
// Crossword layouts below were generated with scripts/crossword-layout.js.
(function () {
  const BOOK = 'Ezra';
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
    cw_ezr_return: [
      { word: 'CYRUS', clue: 'King of Persia stirred by the LORD', row: 10, col: 1, dir: 'across' },
      { word: 'VESSELS', clue: 'Temple items returned from Babylon', row: 4, col: 5, dir: 'down' },
      { word: 'ZERUBBABEL', clue: 'He led the people home', row: 5, col: 4, dir: 'across' },
      { word: 'JESHUA', clue: 'The high priest who returned', row: 0, col: 10, dir: 'down' },
      { word: 'ALTAR', clue: 'The first thing they rebuilt', row: 6, col: 3, dir: 'down' },
      { word: 'FOUNDATION', clue: 'Laid in the second year', row: 3, col: 7, dir: 'down' },
      { word: 'SHOUTED', clue: 'The young ___ for joy', row: 0, col: 12, dir: 'down' },
      { word: 'WEPT', clue: 'The old men ___ with a loud voice', row: 8, col: 0, dir: 'across' }
    ],
    cw_ezr_opposition: [
      { word: 'ADVERSARIES', clue: 'They troubled the builders', row: 8, col: 1, dir: 'across' },
      { word: 'HAGGAI', clue: 'A prophet who stirred the people to build', row: 7, col: 7, dir: 'down' },
      { word: 'ZECHARIAH', clue: 'The son of Iddo, another prophet', row: 3, col: 5, dir: 'down' },
      { word: 'TATNAI', clue: 'The governor who asked who gave the order', row: 3, col: 9, dir: 'down' },
      { word: 'DARIUS', clue: 'He ordered the work to continue at royal expense', row: 4, col: 8, dir: 'across' },
      { word: 'ROLL', clue: 'The record of Cyrus’s decree was found in one', row: 11, col: 0, dir: 'across' },
      { word: 'DEDICATION', clue: 'Kept with joy when the house was finished', row: 3, col: 1, dir: 'down' },
      { word: 'JOYFUL', clue: 'The LORD had made them ___', row: 0, col: 12, dir: 'down' }
    ],
    cw_ezr_scribe: [
      { word: 'EZRA', clue: 'A ready scribe in the law of Moses', row: 6, col: 6, dir: 'down' },
      { word: 'SCRIBE', clue: 'Ezra’s role, along with priest', row: 6, col: 1, dir: 'across' },
      { word: 'PREPARED', clue: 'Ezra had ___ his heart to seek the law', row: 1, col: 3, dir: 'down' },
      { word: 'AHAVA', clue: 'The river where they fasted', row: 3, col: 9, dir: 'down' },
      { word: 'SOLDIERS', clue: 'Ezra was ashamed to ask for them', row: 8, col: 0, dir: 'across' },
      { word: 'BLUSH', clue: 'I am ashamed and ___ to lift up my face', row: 0, col: 1, dir: 'down' },
      { word: 'SHECHANIAH', clue: 'He said there is hope in Israel', row: 3, col: 1, dir: 'across' },
      { word: 'RAIN', clue: 'The people stood trembling in the great ___', row: 0, col: 7, dir: 'down' }
    ]
  };

  STORY_ARCS.push(

    // ------------------------------------------------------------ Ezra 1-3
    {
      id: 'ezr-return',
      title: 'Home Again',
      range: 'Ezra 1–3',
      color: 'brass',
      beats: [
        read('ezr1-read', 1, null, 'Read Ezra 1 — Cyrus lets the people go',
          'Seventy years after Jerusalem fell, “the LORD stirred up the spirit of Cyrus king of Persia.” He announces that God has charged him to build a house in Jerusalem and invites any of God’s people to go. Those “whose spirit God had raised” get ready, and neighbors give them gold and supplies. Cyrus even returns the temple vessels Nebuchadnezzar had taken.',
          'Where have you seen God stir up a heart, maybe even an unlikely one, to do his work?'),
        play('ezr1-game', 'wordsearch', 'Play: word search', words('Cyrus’s decree', ['CYRUS', 'PERSIA', 'STIRRED', 'SPIRIT', 'JERUSALEM', 'VESSELS', 'GOLD', 'SHESHBAZZAR'])),
        read('ezr2-read', 2, null, 'Read Ezra 2 — the list of those who returned',
          'This chapter lists the families who came home: by clan, by town, priests, Levites, singers, gatekeepers, and temple servants, about forty-two thousand people plus servants and animals. Some could not prove their family line. When they arrive, the leaders give freely toward rebuilding God’s house. Every family that took the risk to come home is named.',
          'What risk might God be asking you to take to be part of his work?'),
        read('ezr3-read', 3, null, 'Read Ezra 3 — the altar and the foundation',
          'In the seventh month the people gather “as one man” and rebuild the altar, offering sacrifices morning and evening, though they fear the nations around them. The next year they lay the temple foundation. The priests blow trumpets and everyone sings that God “is good, for his mercy endureth for ever.” Young people shout for joy, but old men who remembered Solomon’s temple weep aloud.',
          'Have you ever felt joy and grief at the same time over something God was rebuilding?'),
        play('ezr3-game', 'fillblank', 'Play: fill in the blank'),
        summary('ezr-return-summary', 'Ezra 1-3: The Big Picture',
          'God stirs the heart of Cyrus, king of Persia, to send the Jewish exiles home to rebuild the temple, and he returns the sacred vessels Nebuchadnezzar had taken. About forty-two thousand people make the journey, listed family by family. Arriving in Jerusalem, they first rebuild the altar and restore the daily sacrifices, then lay the foundation of the new temple. The celebration mixes shouts of joy from the young with the loud weeping of older people who remembered the first temple’s glory.',
          'Ezra begins with God keeping his promise through Jeremiah that the exile would end. The people come home, and worship is the first thing they rebuild, even before walls or houses.',
          'What should be the first thing rebuilt when God restores something in your life?'),
        play('ezr-return-finale', 'crossword', 'Finale: crossword — home again', { crossword: CW.cw_ezr_return })
      ]
    },

    // ------------------------------------------------------------ Ezra 4-6
    {
      id: 'ezr-opposition',
      title: 'Opposition & the Temple Finished',
      range: 'Ezra 4–6',
      color: 'brass',
      beats: [
        read('ezr4-read', 4, null, 'Read Ezra 4 — adversaries stop the work',
          'The people of the land offer to help build, but the leaders refuse, and the neighbors turn hostile. They “weakened the hands of the people of Judah, and troubled them in building,” hired counselors against them, and wrote accusing letters to the Persian kings. Eventually a royal order stops the work, and the temple sits unfinished for years.',
          'What discouragement has caused you to stop working on something God gave you to do?'),
        play('ezr4-game', 'unscramble', 'Play: unscramble', { scrambleWords: ['ADVERSARIES', 'WEAKENED', 'COUNSELLORS', 'LETTERS', 'ARTAXERXES', 'REHUM', 'SHIMSHAI', 'CEASED'] }),
        read('ezr5-read', 5, null, 'Read Ezra 5 — the prophets get them building again',
          'The prophets Haggai and Zechariah stir the people, and Zerubbabel and Jeshua start building again, “and with them were the prophets of God helping them.” When the governor Tattenai asks who authorized them, they answer, “We are the servants of the God of heaven and earth,” and tell the whole story. He writes to King Darius to check, and the work continues meanwhile, because “the eye of their God was upon the elders.”',
          'Who are the voices that encourage you to get back to work for God?'),
        read('ezr6-read', 6, null, 'Read Ezra 6 — the temple completed',
          'Darius finds Cyrus’s original decree and orders the governor not only to let the work go on but to pay for it from royal taxes. The temple is finished, dedicated with joy, and the priests are set in their courses. They keep the Passover, “for the LORD had made them joyful, and turned the heart of the king of Assyria unto them.”',
          'Where have you seen God turn opposition into help?'),
        play('ezr6-game', 'wordsearch', 'Play: word search', words('The temple finished', ['DARIUS', 'DECREE', 'ROLL', 'ACHMETHA', 'FINISHED', 'DEDICATION', 'PASSOVER', 'JOYFUL'])),
        summary('ezr-opposition-summary', 'Ezra 4-6: The Big Picture',
          'When neighbors are refused a share in the building, they become enemies, discouraging and slandering the returned exiles until Persian kings order the work stopped. Years pass. Then the prophets Haggai and Zechariah stir the people to start again. The governor questions them and writes to King Darius, who finds Cyrus’s decree and orders the temple completed at royal expense. The temple is finished and dedicated with joy, and the people keep the Passover, glad in what God has done.',
          'Opposition delayed God’s work, but it couldn’t stop it. The same Persian government that halted the building ended up paying for it.',
          'What unfinished work for God might be ready to start again in your life?'),
        play('ezr-opposition-finale', 'crossword', 'Finale: crossword — opposition & the temple finished', { crossword: CW.cw_ezr_opposition })
      ]
    },

    // ------------------------------------------------------------ Ezra 7-10
    {
      id: 'ezr-scribe',
      title: 'Ezra the Scribe',
      range: 'Ezra 7–10',
      color: 'game',
      beats: [
        read('ezr7-read', 7, null, 'Read Ezra 7 — Ezra sets his heart',
          'Decades later, Ezra, a priest and “a ready scribe in the law of Moses,” travels from Babylon to Jerusalem with the king’s blessing. The key to his life: “Ezra had prepared his heart to seek the law of the LORD, and to do it, and to teach in Israel statutes and judgments.” Seek, do, teach, in that order. Ezra credits it all: “the hand of the LORD my God was upon me.”',
          'Which of the three, seek, do, or teach, is God calling you to grow in?'),
        play('ezr7-game', 'versebuilder', 'Play: rebuild the verse'),
        read('ezr8-read', 8, null, 'Read Ezra 8 — a fast by the river Ahava',
          'Ezra gathers families and Levites for the journey and carries a fortune in gold and silver. He is “ashamed to require of the king a band of soldiers” because he had told the king, “The hand of our God is upon all them for good that seek him.” So they fast and pray by the river Ahava for protection, and God brings them safely to Jerusalem.',
          'Is there a step of trust where your actions need to match what you’ve said about God?'),
        play('ezr8-game', 'fillblank', 'Play: fill in the blank'),
        read('ezr9-read', 9, null, 'Read Ezra 9 — Ezra’s prayer of confession',
          'Ezra learns that many, including leaders, have married into the surrounding nations and joined in their practices. He tears his clothes and sits stunned until the evening sacrifice. Then he falls on his knees and prays, “O my God, I am ashamed and blush to lift up my face to thee.” He includes himself in the confession, though he hadn’t done it, and admits God has punished them less than they deserved.',
          'What does it look like to pray for your community’s sins as if they were your own?'),
        play('ezr9-game', 'unscramble', 'Play: unscramble', { scrambleWords: ['EZRA', 'ASHAMED', 'BLUSH', 'CONFESSION', 'MANTLE', 'ASTONIED', 'REMNANT', 'NAIL'] }),
        read('ezr10-read', 10, null, 'Read Ezra 10 — the people respond',
          'As Ezra prays and weeps before the temple, a great crowd gathers and weeps bitterly too. Shechaniah says, “yet now there is hope in Israel concerning this thing,” and proposes a covenant to put things right. In heavy rain, the people gather and agree. A careful process is set up, and the book ends with a list of those who made the change, leaders included.',
          'Where do you need to hear that “there is hope” even after serious failure?'),
        summary('ezr-scribe-summary', 'Ezra 7-10: The Big Picture',
          'Ezra, a priest and scribe devoted to studying, obeying, and teaching God’s law, leads a second group of exiles to Jerusalem. Trusting God instead of a royal escort, they fast and pray at the river Ahava, and God protects their journey and its treasure. In Jerusalem Ezra discovers that many have married into pagan nations and adopted their ways. He mourns and prays a deep confession on behalf of the whole people. Moved by his grief, the people commit to a covenant of repentance and set things right.',
          'Ezra shows how one person devoted to God’s word can bring a whole community back. His confession is honest, humble, and full of hope in God’s mercy.',
          'Looking at Ezra’s life, what would it look like to prepare your heart to seek God’s word, do it, and teach it?'),
        play('ezr-scribe-finale', 'crossword', 'Finale: crossword — ezra the scribe', { crossword: CW.cw_ezr_scribe })
      ]
    }

  );
})();
