// js/arcs/27-daniel.js
// Story arcs for the book of Daniel: Daniel and his friends in Babylon: the king's food, the statue dream, the fiery furnace,
// the writing on the wall, the lions' den, and visions of the kingdoms and the Son of man.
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
  const BOOK = 'Daniel';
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
    cw_da_court: [
      { word: 'BELTESHAZZAR', clue: 'Daniel’s Babylonian name', row: 6, col: 2, dir: 'across' },
      { word: 'PULSE', clue: 'The vegetables Daniel asked to eat', row: 2, col: 6, dir: 'down' },
      { word: 'IMAGE', clue: 'Nebuchadnezzar dreamed of a great one', row: 4, col: 12, dir: 'down' },
      { word: 'STONE', clue: 'Cut out without hands', row: 3, col: 0, dir: 'across' },
      { word: 'FURNACE', clue: 'Heated seven times hotter', row: 0, col: 3, dir: 'down' },
      { word: 'FOURTH', clue: 'The form of the ___ is like the Son of God', row: 1, col: 8, dir: 'down' },
      { word: 'GRASS', clue: 'The king ate it as oxen', row: 0, col: 0, dir: 'down' },
      { word: 'TREE', clue: 'Hew it down, said the watcher', row: 8, col: 10, dir: 'across' }
    ],
    cw_da_lions: [
      { word: 'BELSHAZZAR', clue: 'He saw the writing on the wall', row: 5, col: 3, dir: 'across' },
      { word: 'VESSELS', clue: 'Gold ones from the temple, used at a feast', row: 4, col: 4, dir: 'down' },
      { word: 'TEKEL', clue: 'Thou art weighed in the balances', row: 7, col: 8, dir: 'across' },
      { word: 'WANTING', clue: 'Weighed and found ___', row: 4, col: 8, dir: 'down' },
      { word: 'DARIUS', clue: 'The Mede who made Daniel a ruler', row: 0, col: 6, dir: 'down' },
      { word: 'WINDOWS', clue: 'Open toward Jerusalem', row: 9, col: 6, dir: 'across' },
      { word: 'THRICE', clue: 'Daniel prayed this many times a day (KJV word)', row: 2, col: 4, dir: 'across' },
      { word: 'LIONS', clue: 'God shut their mouths', row: 7, col: 0, dir: 'across' }
    ],
    cw_da_visions: [
      { word: 'BEASTS', clue: 'Four came up from the sea', row: 5, col: 8, dir: 'across' },
      { word: 'ANCIENT', clue: 'The ___ of days did sit', row: 1, col: 5, dir: 'across' },
      { word: 'CLOUDS', clue: 'The Son of man came with the ___ of heaven', row: 3, col: 7, dir: 'across' },
      { word: 'RAM', clue: 'It had two horns', row: 3, col: 0, dir: 'down' },
      { word: 'GABRIEL', clue: 'He explained Daniel’s visions', row: 0, col: 5, dir: 'down' },
      { word: 'BELOVED', clue: 'O man greatly ___', row: 0, col: 9, dir: 'down' },
      { word: 'MICHAEL', clue: 'The great prince which standeth for thy people', row: 5, col: 0, dir: 'across' },
      { word: 'STARS', clue: 'They shall shine as the ___ for ever', row: 5, col: 11, dir: 'down' }
    ]
  };

  STORY_ARCS.push(

    // ------------------------------------------------------------ Daniel 1-4
    {
      id: 'da-court',
      title: 'Faithful in Babylon',
      range: 'Daniel 1–4',
      color: 'brass',
      beats: [
        read('da1-read', 1, null, 'Read Daniel 1 — Daniel purposed in his heart',
          'Nebuchadnezzar takes young nobles from Judah to Babylon, renames them, and trains them in Babylonian wisdom. Daniel, Hananiah, Mishael, and Azariah, renamed Belteshazzar, Shadrach, Meshach, and Abednego, are offered the king’s food. “But Daniel purposed in his heart that he would not defile himself.” After ten days of vegetables and water, they look healthier than all the others, and God gives them wisdom.',
          'What small, faithful choice could you make even in a culture that pressures you?'),
        play('da1-game', 'fillblank', 'Play: fill in the blank'),
        read('da2-read', 2, null, 'Read Daniel 2 — the great image',
          'Nebuchadnezzar dreams and demands his wise men tell him both the dream and its meaning, or die. Daniel and his friends pray, and God reveals the secret. Daniel tells the king of a great statue of gold, silver, bronze, iron, and clay, struck by a stone “cut out without hands” that becomes a mountain filling the earth: God’s kingdom that will never be destroyed.',
          'What does it mean to you that God’s kingdom will outlast every human empire?'),
        play('da2-game', 'wordsearch', 'Play: word search', words('The great image', ['IMAGE', 'GOLD', 'SILVER', 'BRASS', 'IRON', 'CLAY', 'STONE', 'MOUNTAIN'])),
        read('da3-read', 3, null, 'Read Daniel 3 — the fiery furnace',
          'Nebuchadnezzar sets up a golden image ninety feet tall and commands everyone to bow. Shadrach, Meshach, and Abednego refuse: “our God whom we serve is able to deliver us... But if not... we will not serve thy gods.” The furnace is heated seven times hotter, yet the king sees four men walking in the fire, “and the form of the fourth is like the Son of God.”',
          'What would it look like for you to trust God with a “but if not” kind of faith?'),
        play('da3-game', 'versebuilder', 'Play: rebuild the verse'),
        read('da4-read', 4, null, 'Read Daniel 4 — the king who ate grass',
          'Nebuchadnezzar tells his own story. He dreamed of a great tree cut down, and Daniel warned him to repent of pride. A year later he boasts, “Is not this great Babylon, that I have built?” Immediately he is driven out to live like an animal, eating grass, until he acknowledges that “the most High ruleth in the kingdom of men.” Then his reason returns, and he praises God.',
          'Where do you need to say, “God, not I, built this”?'),
        summary('da-court-summary', 'Daniel 1-4: The Big Picture',
          'Daniel and his friends are taken to Babylon as young men and given new names and a new education, but they quietly refuse the king’s food and God blesses them. When Nebuchadnezzar dreams of a great statue, God reveals to Daniel that a kingdom not made with hands will one day crush every human empire. Daniel’s friends refuse to bow to a golden image and are thrown into a furnace, but God walks with them in the fire. Proud Nebuchadnezzar is humbled until he confesses that the Most High rules.',
          'Daniel shows how to live faithfully in a culture that does not honor God: serving well, standing firm on what matters, and trusting God with the outcome.',
          'Where is God calling you to be faithful in a “Babylon” of your own?'),
        play('da-court-finale', 'crossword', 'Finale: crossword — faithful in babylon', { crossword: CW.cw_da_court })
      ]
    },

    // ------------------------------------------------------------ Daniel 5-6
    {
      id: 'da-lions',
      title: 'The Lions’ Den',
      range: 'Daniel 5–6',
      color: 'brass',
      beats: [
        read('da5-read', 5, null, 'Read Daniel 5 — the writing on the wall',
          'King Belshazzar throws a feast and drinks from the gold cups taken from God’s temple. Suddenly a hand appears and writes on the wall. Daniel, now old, reads it: “MENE, MENE, TEKEL, UPHARSIN.” God has numbered your kingdom; “Thou art weighed in the balances, and art found wanting”; it is given to the Medes and Persians. That night Belshazzar is killed.',
          'What would it mean to be “weighed in the balances” by God?'),
        play('da5-game', 'unscramble', 'Play: unscramble', { scrambleWords: ['BELSHAZZAR', 'FEAST', 'VESSELS', 'HAND', 'WALL', 'MENE', 'TEKEL', 'WANTING'] }),
        read('da6-read', 6, null, 'Read Daniel 6 — shut the lions’ mouths',
          'Under Darius, Daniel is so excellent that jealous officials can find no fault, except in his faith. They trick the king into banning prayer to anyone but him for thirty days. Daniel goes home, opens his windows toward Jerusalem, and prays three times a day “as he did aforetime.” He is thrown to the lions, but in the morning he says, “My God hath sent his angel, and hath shut the lions mouths.”',
          'What would it take for you to keep praying “as you did before” under pressure?'),
        play('da6-game', 'fillblank', 'Play: fill in the blank'),
        summary('da-lions-summary', 'Daniel 5-6: The Big Picture',
          'Belshazzar, Babylon’s last king, mocks God by drinking from the temple’s holy cups. A mysterious hand writes on the wall, and Daniel reads its meaning: the king has been weighed and found wanting. That night Babylon falls to the Medes and Persians. Under King Darius, Daniel’s rivals trap him with a law against prayer, but he keeps praying openly as always. He is thrown into the lions’ den, and God sends an angel to shut the lions’ mouths. Darius then commands everyone to honor Daniel’s God.',
          'Daniel’s faithfulness wasn’t a sudden act of bravery; it was a lifelong habit of prayer that held steady under pressure.',
          'What daily habit of faith could you build now that would hold you in a hard moment?'),
        play('da-lions-finale', 'crossword', 'Finale: crossword — the lions’ den', { crossword: CW.cw_da_lions })
      ]
    },

    // ------------------------------------------------------------ Daniel 7-12
    {
      id: 'da-visions',
      title: 'One Like the Son of Man',
      range: 'Daniel 7–12',
      color: 'brass',
      beats: [
        read('da7-read', 7, null, 'Read Daniel 7 — the Ancient of days',
          'Daniel dreams of four beasts rising from the sea: a winged lion, a bear, a leopard, and a terrible beast with iron teeth and ten horns. Then thrones are set, and “the Ancient of days did sit,” his garment white as snow. “One like the Son of man came with the clouds of heaven,” and was given an everlasting kingdom. Jesus called himself the Son of man.',
          'How does this vision of the Son of man shape the way you see Jesus?'),
        play('da7-game', 'fillblank', 'Play: fill in the blank'),
        read('da8-read', 8, null, 'Read Daniel 8 — the ram and the goat',
          'Daniel sees a ram with two horns, pushing in every direction, defeated by a goat with one great horn. The angel Gabriel explains: the ram is Media and Persia, the goat is Greece. A cruel king will later rise and stop the daily sacrifice, “but he shall be broken without hand.” Daniel is sick for days afterward.',
          'How does it help to know that even cruel rulers will be “broken without hand”?'),
        read('da9-read', 9, null, 'Read Daniel 9 — Daniel’s prayer',
          'Reading Jeremiah, Daniel realizes the seventy years are nearly over. He prays with fasting and confession: “we have sinned... O Lord, righteousness belongeth unto thee.” “We do not present our supplications before thee for our righteousnesses, but for thy great mercies.” Gabriel comes while he is still praying, saying he is “greatly beloved,” and gives a prophecy of seventy weeks and an Anointed One.',
          'How does Daniel’s prayer model confession that rests on God’s mercy?'),
        play('da9-game', 'wordsearch', 'Play: word search', words('Daniel’s prayer', ['SEVENTY', 'FASTING', 'SACKCLOTH', 'CONFESSION', 'SINNED', 'MERCIES', 'GABRIEL', 'BELOVED'])),
        read('da10-read', 10, null, 'Read Daniel 10 — a man clothed in linen',
          'After three weeks of mourning and fasting, Daniel sees a glorious man clothed in linen, with a face like lightning. Daniel falls down weak. The messenger touches him: “O man greatly beloved, fear not: peace be unto thee, be strong.” He explains that he was delayed by the prince of Persia, a spiritual battle behind the scenes.',
          'How does this chapter change the way you think about unanswered prayer?'),
        read('da11-read', 11, null, 'Read Daniel 11 — kings of the north and south',
          'The messenger describes, in remarkable detail, wars between the kings of the north and south, the rulers who came after Alexander the Great. A contemptible king will rise, profane the sanctuary, and set up an abomination. “But the people that do know their God shall be strong, and do exploits.”',
          'What does it mean to you that “the people that do know their God shall be strong”?'),
        read('da12-read', 12, null, 'Read Daniel 12 — shine as the stars',
          'In the time of the end, Michael the great prince will stand up, and there will be great trouble, but God’s people will be delivered. “Many of them that sleep in the dust of the earth shall awake, some to everlasting life.” “They that turn many to righteousness” will shine “as the stars for ever and ever.” Daniel is told, “go thou thy way till the end... and stand in thy lot.”',
          'Who could you help turn toward righteousness, and shine like a star?'),
        play('da12-game', 'versebuilder', 'Play: rebuild the verse'),
        summary('da-visions-summary', 'Daniel 7-12: The Big Picture',
          'The second half of Daniel is visions. Four beasts represent kingdoms rising and falling, but the Ancient of Days sits in judgment and gives one like a Son of Man an everlasting kingdom. A ram and goat picture Persia and Greece. Daniel reads Jeremiah’s prophecy and prays a humble prayer of confession, and Gabriel brings a message of seventy weeks. A glorious messenger reveals spiritual battles and future wars. The book ends with the promise of resurrection: the wise will shine like stars forever.',
          'Daniel teaches that God rules history. Empires rise and fall, but the kingdom of the Son of Man, Jesus, will never be destroyed.',
          'How does Daniel’s hope of resurrection and an everlasting kingdom give you courage today?'),
        play('da-visions-finale', 'crossword', 'Finale: crossword — true', { crossword: CW.cw_da_visions })
      ]
    }

  );
})();
