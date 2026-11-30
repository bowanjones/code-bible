// js/arcs/30-amos.js
// Story arcs for the book of Amos: A shepherd from Tekoa calls for justice to roll down like waters.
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
  const BOOK = 'Amos';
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
    cw_am_roar: [
      { word: 'TEKOA', clue: 'Amos’s hometown', row: 8, col: 0, dir: 'across' },
      { word: 'SHOES', clue: 'They sold the poor for a pair of ___', row: 0, col: 2, dir: 'down' },
      { word: 'AGREED', clue: 'Can two walk together, except they be ___?', row: 4, col: 1, dir: 'down' },
      { word: 'LION', clue: 'The ___ hath roared, who will not fear?', row: 1, col: 5, dir: 'down' },
      { word: 'BASHAN', clue: 'Ye kine of ___', row: 4, col: 0, dir: 'across' },
      { word: 'RETURNED', clue: 'Yet have ye not ___ unto me', row: 6, col: 1, dir: 'across' },
      { word: 'MEET', clue: 'Prepare to ___ thy God', row: 8, col: 7, dir: 'across' },
      { word: 'STREAM', clue: 'Righteousness as a mighty ___', row: 3, col: 7, dir: 'down' }
    ],
    cw_am_plumb: [
      { word: 'EASE', clue: 'Woe to them that are at ___ in Zion', row: 9, col: 0, dir: 'across' },
      { word: 'IVORY', clue: 'They lie upon beds of ___', row: 7, col: 7, dir: 'across' },
      { word: 'PLUMBLINE', clue: 'God held one against a wall', row: 1, col: 3, dir: 'down' },
      { word: 'AMAZIAH', clue: 'The priest of Bethel', row: 3, col: 7, dir: 'down' },
      { word: 'HERDMAN', clue: 'Amos said, I was an ___', row: 3, col: 5, dir: 'down' },
      { word: 'FRUIT', clue: 'A basket of summer ___', row: 1, col: 1, dir: 'down' },
      { word: 'FAMINE', clue: 'A ___ of hearing the words of the LORD', row: 0, col: 10, dir: 'down' },
      { word: 'TABERNACLE', clue: 'The ___ of David that is fallen', row: 5, col: 1, dir: 'across' }
    ]
  };

  STORY_ARCS.push(

    // ------------------------------------------------------------ Amos 1-5
    {
      id: 'am-roar',
      title: 'The LORD Will Roar',
      range: 'Amos 1–5',
      color: 'brass',
      beats: [
        read('am1-read', 1, null, 'Read Amos 1 — for three transgressions, and for four',
          'Amos, a shepherd from Tekoa, hears God roar from Zion. One by one he announces judgment on Israel’s neighbors: Damascus, Gaza, Tyre, Edom, and Ammon. Each starts the same way: “For three transgressions... and for four, I will not turn away the punishment thereof.” Their crimes are cruelty, slave trading, and broken treaties.',
          'Why do you think God judges nations for how they treat other people?'),
        read('am2-read', 2, null, 'Read Amos 2 — and Israel',
          'Moab and Judah are next, and then the surprise: Israel. “They sold the righteous for silver, and the poor for a pair of shoes.” They trample the poor and take garments taken in pledge to lie on by their altars. God reminds them he destroyed the Amorite and brought them out of Egypt.',
          'How might Amos’s first listeners have felt when he turned to Israel?'),
        play('am2-game', 'unscramble', 'Play: unscramble', { scrambleWords: ['DAMASCUS', 'GAZA', 'TYRUS', 'EDOM', 'AMMON', 'MOAB', 'JUDAH', 'ISRAEL'] }),
        read('am3-read', 3, null, 'Read Amos 3 — can two walk together?',
          '“You only have I known of all the families of the earth: therefore I will punish you for all your iniquities.” Amos asks a series of questions: “Can two walk together, except they be agreed?” Does a lion roar without prey? “The lion hath roared, who will not fear? the Lord GOD hath spoken, who can but prophesy?”',
          'Are you and God walking together in agreement?'),
        play('am3-game', 'fillblank', 'Play: fill in the blank'),
        read('am4-read', 4, null, 'Read Amos 4 — yet have ye not returned',
          'Amos calls the rich women of Samaria “kine of Bashan,” who oppress the poor and say, “Bring, and let us drink.” God sent famine, drought, blight, plague, and defeat, but each time, “yet have ye not returned unto me, saith the LORD.” “Prepare to meet thy God, O Israel.”',
          'What hard experiences might God have used to call you back?'),
        read('am5-read', 5, null, 'Read Amos 5 — let justice roll down',
          '“Seek ye me, and ye shall live.” “Hate the evil, and love the good, and establish judgment in the gate.” Israel longs for the day of the LORD, but it will be darkness, “as if a man did flee from a lion, and a bear met him.” God hates their feasts and songs. “But let judgment run down as waters, and righteousness as a mighty stream.”',
          'Where could you help justice “run down as waters” in your community?'),
        play('am5-game', 'versebuilder', 'Play: rebuild the verse'),
        summary('am-roar-summary', 'Amos 1-5: The Big Picture',
          'Amos, a shepherd and fig farmer from Tekoa, announces that the LORD roars from Zion. He lists the sins of Israel’s neighbors, then turns on Israel itself for selling the poor for a pair of shoes. Because God chose Israel, he holds them more accountable. Wealthy women oppress the needy, and though God sent hardship after hardship, they did not return. God rejects their worship and calls instead for justice to roll down like waters and righteousness like a mighty stream.',
          'Amos reminds us that God cares deeply about how we treat the poor. Worship that ignores injustice is noise to him, no matter how beautiful it sounds.',
          'How does your worship connect with how you treat others?'),
        play('am-roar-finale', 'crossword', 'Finale: crossword — the lord will roar', { crossword: CW.cw_am_roar })
      ]
    },

    // ------------------------------------------------------------ Amos 6-9
    {
      id: 'am-plumb',
      title: 'The Plumbline',
      range: 'Amos 6–9',
      color: 'brass',
      beats: [
        read('am6-read', 6, null, 'Read Amos 6 — woe to them at ease',
          '“Woe to them that are at ease in Zion.” They lie on beds of ivory, eat lambs from the flock, sing idle songs, and drink wine from bowls, “but they are not grieved for the affliction of Joseph.” They will be the first to go into exile.',
          'Where might comfort be keeping you from grieving over others’ pain?'),
        read('am7-read', 7, null, 'Read Amos 7 — the plumbline',
          'Amos sees visions of locusts and fire and prays, “O Lord GOD, forgive,” and God relents. Then he sees God holding a plumbline against a wall: Israel is crooked. The priest Amaziah tells Amos to go home. Amos answers, “I was no prophet... but I was an herdman... And the LORD took me as I followed the flock.”',
          'What would God’s plumbline show about your life?'),
        play('am7-game', 'wordsearch', 'Play: word search', words('Visions of Amos', ['LOCUSTS', 'FIRE', 'PLUMBLINE', 'WALL', 'AMAZIAH', 'BETHEL', 'HERDMAN', 'SYCOMORE'])),
        read('am8-read', 8, null, 'Read Amos 8 — a famine of hearing',
          'God shows Amos a basket of summer fruit: the end has come. Merchants can’t wait for the sabbath to end so they can cheat with false scales. “Behold, the days come... that I will send a famine in the land, not a famine of bread, nor a thirst for water, but of hearing the words of the LORD.”',
          'What would a famine of hearing God’s word look like?'),
        read('am9-read', 9, null, 'Read Amos 9 — the tabernacle of David raised',
          'No one can escape God’s judgment, whether in the grave, heaven, Carmel, or the sea. Yet the book ends in hope: “In that day will I raise up the tabernacle of David that is fallen.” The harvests will overflow, “the mountains shall drop sweet wine,” and God will plant his people in their land, “and they shall no more be pulled up.”',
          'How does Amos’s final promise bring hope after so many warnings?'),
        play('am9-game', 'unscramble', 'Play: unscramble', { scrambleWords: ['TABERNACLE', 'DAVID', 'PLOWMAN', 'REAPER', 'MOUNTAINS', 'WINE', 'GARDENS', 'PLANT'] }),
        summary('am-plumb-summary', 'Amos 6-9: The Big Picture',
          'Amos warns those at ease in Zion, lying on ivory beds while ignoring others’ suffering. He sees visions of locusts and fire, and his prayers make God relent, but the plumbline shows Israel is crooked. The priest Amaziah orders him to leave, but Amos says God called him from following sheep. A basket of summer fruit shows the end is near, and a famine of hearing God’s word is coming. Yet the book ends with hope: God will raise David’s fallen tent and plant his people forever.',
          'In Acts 15, James quoted Amos 9 to show that God was welcoming the Gentiles into the rebuilt house of David through Jesus.',
          'What has God’s plumbline revealed to you in Amos?'),
        play('am-plumb-finale', 'crossword', 'Finale: crossword — true', { crossword: CW.cw_am_plumb })
      ]
    }

  );
})();
