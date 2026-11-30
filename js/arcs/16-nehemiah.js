// js/arcs/16-nehemiah.js
// Story arcs for the book of Nehemiah: Nehemiah's prayer and his journey to Jerusalem, rebuilding the wall under threat in
// fifty-two days, Ezra reading the law and "the joy of the LORD is your strength", the
// covenant renewed, and the wall dedicated.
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
  const BOOK = 'Nehemiah';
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
    cw_neh_walls: [
      { word: 'NEHEMIAH', clue: 'The king’s cupbearer', row: 2, col: 12, dir: 'down' },
      { word: 'CUPBEARER', clue: 'Nehemiah’s job in the palace', row: 0, col: 4, dir: 'down' },
      { word: 'ARTAXERXES', clue: 'The king who let him go', row: 5, col: 4, dir: 'across' },
      { word: 'SANBALLAT', clue: 'He mocked the builders', row: 1, col: 7, dir: 'down' },
      { word: 'TOBIAH', clue: 'An Ammonite who joined in the mockery', row: 9, col: 7, dir: 'across' },
      { word: 'FOX', clue: 'If one went up, the wall would fall, they joked', row: 6, col: 2, dir: 'down' },
      { word: 'MIND', clue: 'The people had a ___ to work', row: 2, col: 10, dir: 'across' },
      { word: 'TROWEL', clue: 'Builders worked with one hand and held a weapon with the other', row: 7, col: 0, dir: 'across' }
    ],
    cw_neh_finished: [
      { word: 'USURY', clue: 'Nehemiah told the nobles to stop exacting it', row: 4, col: 3, dir: 'across' },
      { word: 'MORTGAGED', clue: 'The poor had ___ their lands', row: 7, col: 0, dir: 'across' },
      { word: 'ONO', clue: 'The plain where enemies wanted to meet', row: 7, col: 1, dir: 'down' },
      { word: 'FLEE', clue: 'Should such a man as I ___?', row: 0, col: 7, dir: 'across' },
      { word: 'FIFTY', clue: 'The wall was finished in ___ and two days', row: 0, col: 7, dir: 'down' },
      { word: 'WROUGHT', clue: 'This work was ___ of our God', row: 1, col: 3, dir: 'down' },
      { word: 'HANANIAH', clue: 'A faithful man who feared God above many', row: 6, col: 5, dir: 'down' },
      { word: 'REGISTER', clue: 'The genealogy of those who came up first', row: 6, col: 7, dir: 'down' }
    ],
    cw_neh_law: [
      { word: 'EZRA', clue: 'He read from the book of the law', row: 6, col: 7, dir: 'across' },
      { word: 'PULPIT', clue: 'Ezra stood upon one of wood', row: 0, col: 5, dir: 'down' },
      { word: 'SENSE', clue: 'The Levites gave the ___ of the reading', row: 5, col: 7, dir: 'down' },
      { word: 'JOY', clue: 'The ___ of the LORD is your strength', row: 4, col: 3, dir: 'down' },
      { word: 'BOOTHS', clue: 'They dwelt in them during the feast', row: 5, col: 2, dir: 'across' },
      { word: 'PARDON', clue: 'Thou art a God ready to ___', row: 0, col: 5, dir: 'across' },
      { word: 'SACKCLOTH', clue: 'They assembled with fasting and ___', row: 2, col: 0, dir: 'across' },
      { word: 'SEALED', clue: 'The leaders ___ the covenant', row: 2, col: 0, dir: 'down' }
    ],
    cw_neh_dedication: [
      { word: 'WILLINGLY', clue: 'The people blessed those who ___ offered themselves', row: 5, col: 3, dir: 'down' },
      { word: 'TENTH', clue: 'One family in ten came to live in the city', row: 0, col: 9, dir: 'down' },
      { word: 'CHOIRS', clue: 'Two great companies gave thanks on the wall', row: 1, col: 1, dir: 'across' },
      { word: 'DEDICATION', clue: 'The wall’s ___ was kept with gladness', row: 6, col: 0, dir: 'across' },
      { word: 'TOBIAH', clue: 'He was given a room in the temple', row: 4, col: 4, dir: 'across' },
      { word: 'STUFF', clue: 'Nehemiah cast out Tobiah’s household ___', row: 0, col: 8, dir: 'across' },
      { word: 'SABBATH', clue: 'Nehemiah shut the gates so it was kept', row: 1, col: 6, dir: 'down' },
      { word: 'REMEMBER', clue: '___ me, O my God, for good', row: 5, col: 1, dir: 'down' }
    ]
  };

  STORY_ARCS.push(

    // ------------------------------------------------------------ Nehemiah 1-4
    {
      id: 'neh-walls',
      title: 'Let Us Rise Up & Build',
      range: 'Nehemiah 1–4',
      color: 'brass',
      beats: [
        read('neh1-read', 1, null, 'Read Nehemiah 1 — Nehemiah weeps and prays',
          'In the Persian palace, Nehemiah hears that Jerusalem’s wall is broken down and its gates burned. He sits down and weeps, mourns, fasts, and prays for days. His prayer begins with God’s greatness and faithfulness, confesses “both I and my father’s house have sinned,” and holds God to his promise to gather his people. Then he asks for favor with the king, because he is the king’s cupbearer.',
          'What burden has God placed on your heart that you could bring to him in prayer?'),
        play('neh1-game', 'wordsearch', 'Play: word search', words('Nehemiah’s burden', ['NEHEMIAH', 'SHUSHAN', 'WALL', 'GATES', 'WEPT', 'FASTED', 'CUPBEARER', 'PRAYED'])),
        read('neh2-read', 2, null, 'Read Nehemiah 2 — a quick prayer and a night ride',
          'The king notices Nehemiah’s sad face and asks what he wants. “So I prayed to the God of heaven,” Nehemiah says, and then answers the king. He is given leave, letters, and timber. In Jerusalem he inspects the ruined walls secretly by night, then tells the leaders, “Let us rise up and build.” When Sanballat and Tobiah mock, he answers, “The God of heaven, he will prosper us.”',
          'Nehemiah prayed in the moment before answering. How could you build that habit?'),
        play('neh2-game', 'fillblank', 'Play: fill in the blank'),
        read('neh3-read', 3, null, 'Read Nehemiah 3 — everyone takes a section',
          'This chapter lists who rebuilt each part of the wall: priests, goldsmiths, perfumers, rulers, and families, even one man with his daughters. Each repairs the section near his own house. Some nobles “put not their necks to the work.” It is a picture of a whole community working side by side, each doing their part.',
          'What “section of the wall” near your own home is yours to build?'),
        read('neh4-read', 4, null, 'Read Nehemiah 4 — a sword and a trowel',
          'Sanballat and Tobiah mock: if a fox climbed the wall it would fall. Nehemiah prays, and they build, “for the people had a mind to work.” When enemies plot an attack, Nehemiah sets guards and says, “Be not ye afraid of them: remember the Lord, which is great and terrible, and fight for your brethren.” From then on, builders work with one hand and hold a weapon with the other.',
          'What would it look like to keep building while also guarding what matters?'),
        play('neh4-game', 'versebuilder', 'Play: rebuild the verse'),
        summary('neh-walls-summary', 'Nehemiah 1-4: The Big Picture',
          'Nehemiah, cupbearer to the Persian king, hears that Jerusalem’s walls are in ruins and responds with days of weeping, fasting, and prayer. When the king asks what he wants, he prays quickly and asks to go rebuild. In Jerusalem he inspects the walls by night and rallies the people: let us rise up and build. Families, priests, and tradesmen each take a section. Though Sanballat and Tobiah mock and threaten, the people work with determination, building with one hand and guarding with the other.',
          'Nehemiah combines prayer and planning, trust and hard work. He prays constantly, and then he does what needs to be done.',
          'Where do you need to combine prayer with practical action in your life right now?'),
        play('neh-walls-finale', 'crossword', 'Finale: crossword — let us rise up & build', { crossword: CW.cw_neh_walls })
      ]
    },

    // ------------------------------------------------------------ Nehemiah 5-7
    {
      id: 'neh-finished',
      title: 'The Wall Finished in Fifty-Two Days',
      range: 'Nehemiah 5–7',
      color: 'brass',
      beats: [
        read('neh5-read', 5, null, 'Read Nehemiah 5 — justice for the poor',
          'Hard times come, and poor families are mortgaging fields and selling their children into debt slavery to fellow Jews. Nehemiah is “very angry” and confronts the nobles: “Ought ye not to walk in the fear of our God?” They agree to return the land and stop charging interest. Nehemiah himself refuses the governor’s food allowance for twelve years and feeds many at his own table.',
          'Where could you use your position to lighten someone else’s burden?'),
        play('neh5-game', 'unscramble', 'Play: unscramble', { scrambleWords: ['USURY', 'MORTGAGED', 'NOBLES', 'ANGRY', 'RESTORE', 'GOVERNOR', 'BREAD', 'FEAR'] }),
        read('neh6-read', 6, null, 'Read Nehemiah 6 — I am doing a great work',
          'With the wall nearly done, enemies try to lure Nehemiah away to a meeting to harm him. Four times he sends the same answer: “I am doing a great work, so that I cannot come down.” They spread rumors, and a hired prophet urges him to hide in the temple, but he refuses: “Should such a man as I flee?” The wall is finished in fifty-two days, and the enemies realize “this work was wrought of our God.”',
          'What distractions keep pulling you away from the great work God has given you?'),
        play('neh6-game', 'fillblank', 'Play: fill in the blank'),
        read('neh7-read', 7, null, 'Read Nehemiah 7 — gatekeepers and the register',
          'Nehemiah appoints gatekeepers, singers, and Levites, and puts his brother Hanani and Hananiah in charge of Jerusalem, because Hananiah “was a faithful man, and feared God above many.” The city is large but has few people. God puts it in Nehemiah’s heart to gather the families, and he finds the register of those who first returned.',
          'What does it mean to be “a faithful man” or woman who “fears God above many”?'),
        summary('neh-finished-summary', 'Nehemiah 5-7: The Big Picture',
          'Nehemiah confronts injustice within the community, making wealthy Jews stop exploiting their poor neighbors, and he sets a personal example of generosity. Enemies try trickery, false accusations, and a hired prophet to stop him, but Nehemiah refuses to come down from his great work or to flee in fear. The wall is completed in fifty-two days, and even the enemies admit it was the work of God. Nehemiah then appoints faithful leaders and gathers the records of the families who first returned.',
          'Nehemiah protected both the city’s walls and its weakest people. Real rebuilding includes justice inside the walls, not just strength around them.',
          'How could you protect both the work God has given you and the people around you?'),
        play('neh-finished-finale', 'crossword', 'Finale: crossword — the wall finished in fifty-two days', { crossword: CW.cw_neh_finished })
      ]
    },

    // ------------------------------------------------------------ Nehemiah 8-10
    {
      id: 'neh-law',
      title: 'The Joy of the LORD',
      range: 'Nehemiah 8–10',
      color: 'brass',
      beats: [
        read('neh8-read', 8, null, 'Read Nehemiah 8 — Ezra reads the law',
          'All the people gather “as one man” and ask Ezra to bring the book of the law. He reads from morning to midday on a wooden pulpit, and when he opens it, they stand. Levites explain it so they understand. The people weep as they hear it, but Nehemiah says, “neither be ye sorry; for the joy of the LORD is your strength.” They celebrate the feast of tabernacles with great gladness.',
          'When God’s word convicts you, how can you also find joy in it?'),
        play('neh8-game', 'versebuilder', 'Play: rebuild the verse'),
        read('neh9-read', 9, null, 'Read Nehemiah 9 — a great prayer of confession',
          'The people fast in sackcloth, separate themselves, confess their sins, and read the law. The Levites lead a long prayer retelling Israel’s story from creation to their own day: God’s faithfulness and Israel’s repeated rebellion. Through it all, “thou art a God ready to pardon, gracious and merciful, slow to anger, and of great kindness, and forsookest them not.”',
          'If you retold your own story with God, where would you see his faithfulness most clearly?'),
        play('neh9-game', 'fillblank', 'Play: fill in the blank'),
        read('neh10-read', 10, null, 'Read Nehemiah 10 — the covenant sealed',
          'Leaders, priests, and Levites put their names on a written covenant, and the rest of the people join, promising to walk in God’s law. They commit to specific things: no marriages into pagan worship, keeping the Sabbath, the seventh-year release of debts, giving for the temple, bringing firstfruits and tithes. They end, “we will not forsake the house of our God.”',
          'What specific commitments might help you stay faithful in the long run?'),
        play('neh10-game', 'wordsearch', 'Play: word search', words('The covenant', ['COVENANT', 'SEALED', 'SABBATH', 'FIRSTFRUITS', 'TITHES', 'WOOD', 'OFFERING', 'FORSAKE'])),
        summary('neh-law-summary', 'Nehemiah 8-10: The Big Picture',
          'With the wall finished, the people gather to hear Ezra read the law from morning until midday, with Levites explaining its meaning. They weep at what they hear, but Nehemiah tells them the joy of the LORD is their strength, and they celebrate the feast of tabernacles. Weeks later they fast and confess, praying a great prayer that recounts God’s patient faithfulness through all their history. Then they sign a written covenant committing to specific acts of obedience and support for God’s house.',
          'The physical rebuilding leads to spiritual rebuilding. God’s word brings tears, then joy, then confession, then renewed commitment.',
          'Which of those four, tears, joy, confession, or commitment, is God inviting you into right now?'),
        play('neh-law-finale', 'crossword', 'Finale: crossword — the joy of the lord', { crossword: CW.cw_neh_law })
      ]
    },

    // ------------------------------------------------------------ Nehemiah 11-13
    {
      id: 'neh-dedication',
      title: 'The Wall Dedicated',
      range: 'Nehemiah 11–13',
      color: 'game',
      beats: [
        read('neh11-read', 11, null, 'Read Nehemiah 11 — volunteers for Jerusalem',
          'Jerusalem needs people, so the leaders live there and lots are cast to bring one family in ten to the city. Others volunteer: “the people blessed all the men, that willingly offered themselves to dwell at Jerusalem.” The chapter lists those who settled in the city and in the surrounding towns.',
          'Where could you willingly offer yourself to serve where you are needed most?'),
        read('neh12-read', 12, null, 'Read Nehemiah 12 — two great choirs',
          'The priests and Levites are listed, and then the wall is dedicated. Two great thanksgiving choirs march on top of the wall in opposite directions and meet at the temple. They offer sacrifices and rejoice, “for God had made them rejoice with great joy: the wives also and the children rejoiced: so that the joy of Jerusalem was heard even afar off.”',
          'What is something God has done that deserves a celebration “heard afar off”?'),
        play('neh12-game', 'unscramble', 'Play: unscramble', { scrambleWords: ['DEDICATION', 'CHOIRS', 'THANKS', 'CYMBALS', 'PSALTERIES', 'HARPS', 'REJOICED', 'AFAR'] }),
        read('neh13-read', 13, null, 'Read Nehemiah 13 — Nehemiah’s final reforms',
          'Nehemiah returns after time away to find things slipping: Tobiah living in a temple storeroom, Levites unpaid, the Sabbath used for trade, and marriages into pagan worship. He throws out Tobiah’s furniture, restores the tithes, shuts the gates on the Sabbath, and confronts the people. He ends with a simple prayer: “Remember me, O my God, for good.”',
          'What has slowly slipped in your own commitments that needs to be restored?'),
        play('neh13-game', 'fillblank', 'Play: fill in the blank'),
        summary('neh-dedication-summary', 'Nehemiah 11-13: The Big Picture',
          'Jerusalem is repopulated as leaders and volunteers settle in the city. The wall is dedicated with two great choirs processing on top of it in opposite directions and meeting at the temple, with sacrifices and joy so loud it is heard far away. But when Nehemiah later returns from Persia, he finds the people’s commitments slipping: an enemy housed in the temple, Levites neglected, the Sabbath broken, and faithless marriages. He acts decisively to set things right, and prays for God to remember him.',
          'Nehemiah ends honestly: great celebrations can be followed by slow drift. Faithfulness needs ongoing attention, not just one big moment.',
          'Looking back over Ezra and Nehemiah, what do you learn about rebuilding a life with God?'),
        play('neh-dedication-finale', 'crossword', 'Finale: crossword — the wall dedicated', { crossword: CW.cw_neh_dedication })
      ]
    }

  );
})();
