// js/arcs/04-numbers.js
// Story arcs for the book of Numbers: the census and the camp, the priestly blessing,
// following the cloud from Sinai, complaints in the wilderness, the twelve spies, Korah's
// rebellion, the bronze serpent, Balaam and his donkey, a new generation, and Israel on the
// edge of the promised land. Same shape as js/arcs/02-exodus.js (see the comment at the top of
// js/story-data.js for every field), added to STORY_ARCS right after Leviticus.
//
// Shortcuts used below (they produce ordinary beat objects):
//   read(id, chapter, verses, label, reflection, question)
//       verses: null for the whole chapter, [from, to], or [from, to, true] for the
//       last stop of a split chapter (the one that marks the chapter read).
//   play(id, gameId, label, extra)         a game stop; extra holds wordSet etc.
//   summary(id, label, recap, reflection, question)
// Crossword layouts below were generated with scripts/crossword-layout.js.
(function () {
  const BOOK = 'Numbers';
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
    census: [
      { word: 'CENSUS', clue: 'Moses counted every man twenty years old and upward able to go to war', row: 1, col: 0, dir: 'across' },
      { word: 'LEVITES', clue: 'The tribe not counted with the others; they cared for the tabernacle', row: 3, col: 5, dir: 'down' },
      { word: 'STANDARD', clue: 'Each tribe camped by its own ___, with the banner of its father’s house', row: 1, col: 3, dir: 'down' },
      { word: 'JUDAH', clue: 'The tribe that camped first, on the east side toward the sunrise', row: 11, col: 3, dir: 'across' },
      { word: 'KOHATH', clue: 'His sons carried the most holy things, covered by the priests', row: 6, col: 7, dir: 'down' },
      { word: 'MERARI', clue: 'His sons carried the boards, bars, pillars and sockets', row: 0, col: 1, dir: 'down' },
      { word: 'GERSHON', clue: 'His sons carried the curtains and coverings of the tabernacle', row: 1, col: 9, dir: 'down' },
      { word: 'FIRSTBORN', clue: 'The Levites were taken in place of all Israel’s ___', row: 7, col: 1, dir: 'across' }
    ],
    blessing: [
      { word: 'NAZARITE', clue: 'Someone who made a special vow to separate himself unto the LORD', row: 3, col: 3, dir: 'down' },
      { word: 'RAZOR', clue: 'During the vow, no ___ was to come upon the head', row: 1, col: 0, dir: 'across' },
      { word: 'WINE', clue: 'A Nazarite separated himself from this and strong drink', row: 10, col: 0, dir: 'across' },
      { word: 'BLESS', clue: '“The LORD ___ thee, and keep thee”', row: 1, col: 10, dir: 'down' },
      { word: 'COUNTENANCE', clue: '“The LORD lift up his ___ upon thee, and give thee peace”', row: 3, col: 0, dir: 'across' },
      { word: 'PRINCES', clue: 'The leaders of the tribes who brought offerings for twelve days', row: 7, col: 2, dir: 'across' },
      { word: 'WAGONS', clue: 'Six covered ones were given to carry the tabernacle', row: 0, col: 1, dir: 'down' },
      { word: 'LAMPS', clue: 'Aaron lit the seven of these to give light in front of the lampstand', row: 5, col: 6, dir: 'across' }
    ],
    cloud: [
      { word: 'CLOUD', clue: 'When it was taken up from the tabernacle, Israel journeyed', row: 4, col: 1, dir: 'across' },
      { word: 'TRUMPETS', clue: 'Two of silver were made for calling the assembly', row: 7, col: 2, dir: 'across' },
      { word: 'PASSOVER', clue: 'A second one was allowed a month later for those who were unclean', row: 0, col: 3, dir: 'down' },
      { word: 'HOBAB', clue: 'Moses asked him to be “instead of eyes” in the wilderness', row: 1, col: 0, dir: 'across' },
      { word: 'PARAN', clue: 'The cloud rested in this wilderness after Sinai', row: 7, col: 6, dir: 'down' },
      { word: 'ARK', clue: 'When it set forward, Moses said, “Rise up, LORD”', row: 9, col: 5, dir: 'across' },
      { word: 'TENTS', clue: 'At the LORD’s commandment they rested in these', row: 7, col: 2, dir: 'down' },
      { word: 'NIGHT', clue: 'The cloud looked like fire by ___', row: 3, col: 8, dir: 'down' }
    ],
    complaints: [
      { word: 'TABERAH', clue: 'Named for the fire of the LORD that burned among the complainers', row: 5, col: 5, dir: 'down' },
      { word: 'MEEK', clue: 'Moses was very ___, above all the men on the earth', row: 9, col: 3, dir: 'down' },
      { word: 'QUAILS', clue: 'A wind from the LORD brought these from the sea', row: 2, col: 8, dir: 'down' },
      { word: 'ELDAD', clue: 'He and Medad prophesied in the camp', row: 3, col: 2, dir: 'across' },
      { word: 'SEVENTY', clue: 'The number of elders who shared Moses’s burden', row: 5, col: 0, dir: 'across' },
      { word: 'MIRIAM', clue: 'She spoke against Moses and became leprous', row: 9, col: 3, dir: 'across' },
      { word: 'CUCUMBERS', clue: 'One of the Egyptian foods the people missed, with melons and leeks', row: 7, col: 0, dir: 'across' },
      { word: 'BURDEN', clue: 'Moses said he could not bear all this people alone; it was too heavy', row: 0, col: 4, dir: 'down' }
    ],
    spies: [
      { word: 'ESHCOL', clue: 'The brook where the spies cut a branch with one cluster of grapes', row: 6, col: 3, dir: 'down' },
      { word: 'CALEB', clue: 'He said, “Let us go up at once, and possess it”', row: 11, col: 5, dir: 'across' },
      { word: 'JOSHUA', clue: 'With Caleb, the only spy who trusted God', row: 6, col: 6, dir: 'down' },
      { word: 'GRASSHOPPERS', clue: '“We were in our own sight as ___”', row: 7, col: 0, dir: 'across' },
      { word: 'GIANTS', clue: 'The spies said they saw these, the sons of Anak', row: 7, col: 0, dir: 'down' },
      { word: 'FORTY', clue: 'The years Israel would wander, one for each day of spying', row: 4, col: 7, dir: 'across' },
      { word: 'HONEY', clue: 'The land flowed with milk and ___', row: 0, col: 11, dir: 'down' },
      { word: 'GRAPES', clue: 'The cluster was so big two men carried it on a staff', row: 3, col: 9, dir: 'down' }
    ],
    korah: [
      { word: 'KORAH', clue: 'The Levite who led a rebellion against Moses and Aaron', row: 10, col: 4, dir: 'across' },
      { word: 'DATHAN', clue: 'With Abiram, he refused to come up to Moses', row: 2, col: 0, dir: 'across' },
      { word: 'CENSERS', clue: 'They were hammered into plates to cover the altar', row: 6, col: 2, dir: 'across' },
      { word: 'ALMONDS', clue: 'Aaron’s rod budded, bloomed, and yielded these', row: 2, col: 4, dir: 'down' },
      { word: 'ROD', clue: 'Twelve were laid up before the LORD; only one budded', row: 1, col: 8, dir: 'across' },
      { word: 'HEIFER', clue: 'A red one was burned for the water of purification', row: 5, col: 6, dir: 'down' },
      { word: 'PLAGUE', clue: 'Aaron stood between the dead and the living, and it was stayed', row: 0, col: 1, dir: 'down' },
      { word: 'FRINGES', clue: 'Israel wore these with a ribband of blue to remember God’s commands', row: 0, col: 8, dir: 'down' }
    ],
    serpent: [
      { word: 'KADESH', clue: 'Where Miriam died and was buried', row: 0, col: 7, dir: 'down' },
      { word: 'MERIBAH', clue: 'The water of strife, where Moses struck the rock', row: 1, col: 2, dir: 'across' },
      { word: 'EDOM', clue: 'This nation refused to let Israel pass through its land', row: 2, col: 10, dir: 'down' },
      { word: 'HOR', clue: 'The mountain where Aaron died', row: 3, col: 1, dir: 'down' },
      { word: 'SERPENT', clue: 'Moses made one of brass and set it on a pole', row: 0, col: 3, dir: 'down' },
      { word: 'POLE', clue: 'Whoever looked at the brass serpent on it lived', row: 4, col: 0, dir: 'across' },
      { word: 'SIHON', clue: 'King of the Amorites, defeated when he would not let Israel pass', row: 4, col: 7, dir: 'across' },
      { word: 'WELL', clue: 'Israel sang, “Spring up, O ___”', row: 2, col: 9, dir: 'across' }
    ],
    balaam: [
      { word: 'BALAAM', clue: 'The prophet hired to curse Israel', row: 0, col: 10, dir: 'down' },
      { word: 'BALAK', clue: 'King of Moab who sent for Balaam', row: 1, col: 7, dir: 'across' },
      { word: 'ASS', clue: 'Balaam’s animal, which saw the angel and spoke', row: 4, col: 0, dir: 'across' },
      { word: 'ANGEL', clue: 'He stood in the way with a drawn sword', row: 6, col: 1, dir: 'across' },
      { word: 'STAR', clue: '“There shall come a ___ out of Jacob”', row: 4, col: 1, dir: 'down' },
      { word: 'SCEPTRE', clue: '“A ___ shall rise out of Israel”', row: 0, col: 4, dir: 'down' },
      { word: 'TENTS', clue: '“How goodly are thy ___, O Jacob”', row: 0, col: 0, dir: 'across' },
      { word: 'PHINEHAS', clue: 'Aaron’s grandson, given a covenant of peace', row: 3, col: 4, dir: 'across' }
    ],
    newgen: [
      { word: 'ZELOPHEHAD', clue: 'A man who died with five daughters and no sons', row: 0, col: 3, dir: 'down' },
      { word: 'DAUGHTERS', clue: 'They asked Moses for their father’s inheritance', row: 0, col: 7, dir: 'down' },
      { word: 'JOSHUA', clue: '“A man in whom is the spirit,” chosen to lead after Moses', row: 7, col: 0, dir: 'across' },
      { word: 'CENSUS', clue: 'The second one counted a whole new generation', row: 3, col: 9, dir: 'down' },
      { word: 'ABARIM', clue: 'The mountain range God told Moses to climb to see the land', row: 7, col: 5, dir: 'down' },
      { word: 'VOWS', clue: 'Chapter 30 says a man must not break these', row: 3, col: 2, dir: 'across' },
      { word: 'INHERITANCE', clue: 'Land passed down within a family', row: 5, col: 1, dir: 'across' },
      { word: 'SHEPHERD', clue: 'Moses asked that Israel not be like sheep without one', row: 0, col: 11, dir: 'down' }
    ],
    edge: [
      { word: 'REFUGE', clue: 'Six cities where someone who killed by accident could flee', row: 5, col: 3, dir: 'down' },
      { word: 'JORDAN', clue: 'The river Israel was camped beside, across from Jericho', row: 0, col: 4, dir: 'down' },
      { word: 'GILEAD', clue: 'Land east of the Jordan, good for cattle', row: 9, col: 3, dir: 'across' },
      { word: 'REUBEN', clue: 'With Gad, this tribe asked to settle east of the Jordan', row: 2, col: 4, dir: 'across' },
      { word: 'MIDIAN', clue: 'Israel went to war against this people after Baal-peor', row: 7, col: 8, dir: 'down' },
      { word: 'BORDERS', clue: 'Chapter 34 describes the ___ of the land of Canaan', row: 4, col: 1, dir: 'down' },
      { word: 'JOURNEYS', clue: 'Chapter 33 lists these, from Egypt to the plains of Moab', row: 5, col: 0, dir: 'across' },
      { word: 'SIN', clue: '“Be sure your ___ will find you out”', row: 0, col: 9, dir: 'down' }
    ]
  };

  STORY_ARCS.push(

    // ------------------------------------------------------------ Numbers 1-4
    {
      id: 'nu-census',
      title: 'Counted & Arranged',
      range: 'Numbers 1–4',
      color: 'brass',
      beats: [
        read('nu1-read', 1, null, 'Read Numbers 1 — every man counted',
          'A year after leaving Egypt, God tells Moses to count every man twenty years old and older who is able to go to war, tribe by tribe and name by name. The total is 603,550. The Levites are not counted with the others, because their job is to carry and guard the tabernacle. The book gets its name from this census, but the point is that God knows his people one by one.',
          'What does it mean to you that God knows you by name and not only as part of a crowd?'),
        play('nu1-game', 'wordsearch', 'Play: word search', words('The census', ['CENSUS', 'TRIBES', 'REUBEN', 'JUDAH', 'LEVITES', 'NAMES', 'ARMIES', 'SINAI'])),
        read('nu2-read', 2, null, 'Read Numbers 2 — the camp around the tabernacle',
          'God arranges the camp: three tribes on each side, every one under its own standard, with the tabernacle in the middle. Judah camps on the east toward the sunrise and leads the march. The layout is a picture of a people whose whole life is organized around God’s presence. Nobody is far from the center, and everyone knows where they belong.',
          'If your week were laid out like Israel’s camp, what would be at the center?'),
        play('nu2-game', 'unscramble', 'Play: unscramble', { scrambleWords: ['STANDARD', 'BANNER', 'EAST', 'WEST', 'NORTH', 'SOUTH', 'JUDAH', 'CAMP'] }),
        read('nu3-read', 3, null, 'Read Numbers 3 — the Levites in place of the firstborn',
          'The Levites are given to Aaron to serve at the tabernacle. God says, “I have taken the Levites from among the children of Israel instead of all the firstborn.” Back in Egypt the firstborn were spared on Passover night, and now the Levites stand in for them, set apart for God’s service. The extra firstborn, beyond the number of Levites, are redeemed with silver.',
          'How might you see your own work and service as a response to being rescued?'),
        play('nu3-game', 'unscramble', 'Play: unscramble', { scrambleWords: ['LEVITES', 'FIRSTBORN', 'AARON', 'NADAB', 'ELEAZAR', 'REDEEM', 'SHEKELS', 'TABERNACLE'] }),
        read('nu4-read', 4, null, 'Read Numbers 4 — carrying the holy things',
          'Each Levite family has a task when the camp moves. The priests cover the ark and the holy furniture first; then the sons of Kohath carry them on poles. The Gershonites carry the curtains and coverings, and the Merarites carry the boards, bars, pillars, and sockets. Every job, even hauling tent pegs, is named and assigned. No one’s part in God’s work is too small to matter.',
          'What small, unglamorous task might be your part in God’s work right now?'),
        play('nu4-game', 'wordsearch', 'Play: word search', words('Carrying the tabernacle', ['KOHATH', 'GERSHON', 'MERARI', 'CURTAINS', 'BOARDS', 'PILLARS', 'SOCKETS', 'STAVES'])),
        summary('nu-census-summary', 'Numbers 1-4: The Big Picture',
          'Numbers opens in the wilderness of Sinai, a year after the exodus. God has Moses count the fighting men of every tribe, more than six hundred thousand, and arranges the camp with the tabernacle in the middle and the tribes around it under their banners. The Levites are set apart in place of Israel’s firstborn and are counted separately, each family given a specific job in carrying the tabernacle. A crowd of former slaves is becoming an ordered people on the move with God at the center.',
          'Lists and numbers can feel dry, but they say that God knows every person, every tribe, and every task. Nobody in his camp is forgotten or unassigned.',
          'Where do you sense God giving you a place to belong and a part to play?'),
        play('nu-census-finale', 'crossword', 'Finale: crossword — counted and arranged', { crossword: CW.census })
      ]
    },

    // ------------------------------------------------------------ Numbers 5-8
    {
      id: 'nu-blessing',
      title: 'A Holy Camp & a Blessing',
      range: 'Numbers 5–8',
      color: 'brass',
      beats: [
        read('nu5-read', 5, null, 'Read Numbers 5 — keeping the camp clean, and making amends',
          'The camp must be kept clean because God dwells “in the midst” of it. Anyone who wrongs another person must confess, repay in full, and add a fifth. The chapter also describes an ancient ritual for a husband who suspects his wife of unfaithfulness, which placed the matter in God’s hands rather than letting a jealous husband act on suspicion alone. It is strange to modern readers.',
          'When you suspect or fear the worst about someone, what would it mean to bring it to God instead of acting on it?'),
        play('nu5-game', 'fillblank', 'Play: fill in the blank'),
        read('nu6-read', 6, null, 'Read Numbers 6 — the Nazarite vow and the priestly blessing',
          'Anyone, man or woman, can make a Nazarite vow to be set apart for God for a time: no wine, no razor, and no contact with the dead. Then God gives Aaron words to bless the people: “The LORD bless thee, and keep thee: The LORD make his face shine upon thee, and be gracious unto thee: The LORD lift up his countenance upon thee, and give thee peace.”',
          'Who could you speak this blessing over this week?'),
        play('nu6-game', 'versebuilder', 'Play: rebuild the verse'),
        read('nu7-read', 7, null, 'Read Numbers 7 — twelve days of gifts',
          'When the tabernacle is anointed, the leaders of the tribes bring covered wagons and oxen to carry it. Then, one tribe each day for twelve days, they bring identical gifts: a silver dish, a silver bowl, a gold spoon full of incense, and animals for offerings. The repeated list honors each tribe equally. The chapter ends with Moses hearing God’s voice from above the mercy seat.',
          'What does it say to you that God records each tribe’s gift in full, even when they are all the same?'),
        play('nu7-game', 'unscramble', 'Play: unscramble', { scrambleWords: ['PRINCES', 'WAGONS', 'OXEN', 'CHARGER', 'BOWL', 'SPOON', 'INCENSE', 'SILVER'] }),
        read('nu8-read', 8, null, 'Read Numbers 8 — the lamps lit and the Levites cleansed',
          'Aaron lights the seven lamps so they shine in front of the lampstand. The Levites are washed, shaved, and dressed, and the people lay hands on them as they are offered to God for service. They begin work at twenty-five and retire from heavy labor at fifty, though they may keep helping. Service has seasons, and both the work and the rest are part of God’s design.',
          'What season of service are you in right now, and what is God asking of you in it?'),
        play('nu8-game', 'wordsearch', 'Play: word search', words('Lamps and Levites', ['LAMPS', 'LAMPSTAND', 'LEVITES', 'CLEANSE', 'SHAVE', 'SERVICE', 'WAVE', 'OFFERING'])),
        summary('nu-blessing-summary', 'Numbers 5-8: The Big Picture',
          'With the camp arranged, God makes it a holy place to live. Wrongs between neighbors must be confessed and repaid, and difficult cases are placed in God’s hands. Anyone can take a Nazarite vow to be set apart, and God gives the priests the famous blessing: the LORD bless thee and keep thee. The tribal leaders bring generous gifts for twelve days, the lamps are lit, and the Levites are cleansed and presented for service. The camp is ready to follow God through the wilderness.',
          'In the middle of laws and lists sits one of the most beloved blessings in the Bible. God wants his name placed on his people, and he wants them to know his face shines on them.',
          'Do you believe that God’s face shines on you? What makes that hard or easy to believe?'),
        play('nu-blessing-finale', 'crossword', 'Finale: crossword — a holy camp and a blessing', { crossword: CW.blessing })
      ]
    },

    // ------------------------------------------------------------ Numbers 9-10
    {
      id: 'nu-cloud',
      title: 'Following the Cloud',
      range: 'Numbers 9–10',
      color: 'brass',
      beats: [
        read('nu9-read', 9, null, 'Read Numbers 9 — a second Passover, and moving with the cloud',
          'Some men who were ceremonially unclean ask if they must miss the Passover, and God provides a second date a month later, so no one is left out. Then the chapter describes how Israel traveled: when the cloud lifted, they set out, and when it rested, they camped, whether for two days or a year. “At the commandment of the LORD they rested in the tents, and at the commandment of the LORD they journeyed.”',
          'Are you more tempted to run ahead of God or to stay put when he is moving? What helps you follow?'),
        play('nu9-game', 'fillblank', 'Play: fill in the blank'),
        read('nu10-read', 10, null, 'Read Numbers 10 — silver trumpets, and leaving Sinai',
          'Two silver trumpets are made to call the people and signal the march. Then, in the second year, the cloud lifts and Israel leaves Sinai, tribe by tribe. Moses asks his relative Hobab to come along and be “instead of eyes” for them in the wilderness. Whenever the ark set out, Moses prayed, “Rise up, LORD, and let thine enemies be scattered,” and when it rested, “Return, O LORD.”',
          'What would it look like to begin and end each day with a prayer like Moses’s?'),
        play('nu10-game', 'wordsearch', 'Play: word search', words('Leaving Sinai', ['TRUMPETS', 'SILVER', 'CLOUD', 'ARK', 'HOBAB', 'PARAN', 'JOURNEY', 'ALARM'])),
        summary('nu-cloud-summary', 'Numbers 9-10: The Big Picture',
          'Before leaving Sinai, Israel keeps the Passover, and God makes room for those who could not join it the first time. The cloud over the tabernacle becomes their guide: they move when it moves and stay when it stays, however long that takes. Silver trumpets are made to gather the people and sound the march. Finally the cloud lifts, and after nearly a year at the mountain the tribes set out in order toward the promised land, with the ark going before them and Moses praying as it moves.',
          'Following the cloud meant living without a fixed schedule, trusting God’s timing day by day. That is still what following him often feels like.',
          'Where is God asking you to wait, or to move, without knowing how long it will take?'),
        play('nu-cloud-finale', 'crossword', 'Finale: crossword — following the cloud', { crossword: CW.cloud })
      ]
    },

    // ------------------------------------------------------------ Numbers 11-12
    {
      id: 'nu-complaints',
      title: 'Complaints in the Camp',
      range: 'Numbers 11–12',
      color: 'brass',
      beats: [
        read('nu11a-read', 11, [1, 15], 'Read Numbers 11:1-15 — complaining, and a leader at the end of his rope',
          'Only three days out, the people complain, and fire breaks out at Taberah until Moses prays. Then the mixed multitude craves meat, and everyone starts remembering the fish, cucumbers, melons, leeks, onions, and garlic of Egypt. Moses breaks down and tells God, “I am not able to bear all this people alone, because it is too heavy for me.” He brings his exhaustion straight to God.',
          'What burden are you carrying that you need to tell God honestly is too heavy for you?'),
        play('nu11a-game', 'unscramble', 'Play: unscramble', { scrambleWords: ['TABERAH', 'MANNA', 'CUCUMBERS', 'MELONS', 'LEEKS', 'ONIONS', 'GARLICK', 'BURDEN'] }),
        read('nu11b-read', 11, [16, 35, true], 'Read Numbers 11:16-35 — seventy elders, and quail',
          'God answers Moses by putting his Spirit on seventy elders to share the load. When two men, Eldad and Medad, prophesy in the camp, Joshua wants them stopped, but Moses says, “would God that all the LORD’s people were prophets.” God asks, “Is the LORD’s hand waxed short?” and sends quail in huge numbers, but the people’s greed leads to a plague. Craving can become its own judgment.',
          'Is there something you crave so strongly that it is crowding out trust in God?'),
        play('nu11b-game', 'wordsearch', 'Play: word search', words('Elders and quail', ['ELDERS', 'SEVENTY', 'SPIRIT', 'ELDAD', 'MEDAD', 'QUAILS', 'PROPHETS', 'JOSHUA'])),
        read('nu12-read', 12, null, 'Read Numbers 12 — Miriam and Aaron speak against Moses',
          'Miriam and Aaron criticize Moses’s marriage and ask, “Hath the LORD indeed spoken only by Moses?” The text notes that “the man Moses was very meek, above all the men which were upon the face of the earth.” God defends him, and Miriam is struck with leprosy. Moses does not gloat; he cries out, “Heal her now, O God, I beseech thee.” She is healed after seven days outside the camp.',
          'How do you respond when someone criticizes you unfairly? What would Moses’s kind of humility look like?'),
        play('nu12-game', 'versebuilder', 'Play: rebuild the verse'),
        summary('nu-complaints-summary', 'Numbers 11-12: The Big Picture',
          'The journey from Sinai starts badly. The people complain, and fire burns at Taberah. They crave meat and remember Egypt’s food while forgetting its slavery. Moses tells God the burden is too heavy, and God puts his Spirit on seventy elders to share it, then sends quail, though the people’s greed brings a plague. Even Miriam and Aaron turn against Moses, but God defends his humble servant, and Moses prays for his sister’s healing.',
          'Complaining is contagious in these chapters, from the crowd to the leaders’ own family. But God meets honest lament with help, and Moses answers criticism with prayer.',
          'Is there a difference between your complaining and your honest lament to God? What is it?'),
        play('nu-complaints-finale', 'crossword', 'Finale: crossword — complaints in the camp', { crossword: CW.complaints })
      ]
    },

    // ------------------------------------------------------------ Numbers 13-14
    {
      id: 'nu-spies',
      title: 'The Twelve Spies',
      range: 'Numbers 13–14',
      color: 'brass',
      beats: [
        read('nu13-read', 13, null, 'Read Numbers 13 — spying out the land',
          'Twelve men, one from each tribe, explore Canaan for forty days. They come back carrying a single cluster of grapes so big two men carry it on a staff. The land truly flows with milk and honey, they say, but the cities are walled and the people are giants. Caleb says, “Let us go up at once, and possess it; for we are well able,” but the others say, “we were in our own sight as grasshoppers.”',
          'Where do you see yourself as a grasshopper, and what would change if you looked at it the way Caleb did?'),
        play('nu13-game', 'wordsearch', 'Play: word search', words('The twelve spies', ['SPIES', 'CANAAN', 'ESHCOL', 'GRAPES', 'CALEB', 'JOSHUA', 'GIANTS', 'HONEY'])),
        read('nu14a-read', 14, [1, 25], 'Read Numbers 14:1-25 — a people who want to go back, and a leader who prays',
          'The whole congregation weeps all night and talks about choosing a captain to take them back to Egypt. Joshua and Caleb plead, “the LORD is with us: fear them not,” but the people want to stone them. God’s glory appears, and he threatens to destroy them, but Moses intercedes, quoting God’s own words: “The LORD is longsuffering, and of great mercy.” God answers, “I have pardoned.”',
          'When you pray for others, do you appeal to who God has said he is? What could you pray for someone today?'),
        play('nu14a-game', 'fillblank', 'Play: fill in the blank'),
        read('nu14b-read', 14, [26, 45, true], 'Read Numbers 14:26-45 — forty years, and a battle lost',
          'Pardon does not erase consequences. Everyone twenty and older who grumbled will die in the wilderness during forty years of wandering, one year for each day of spying, while their children inherit the land. Only Caleb and Joshua will enter. The next morning the people decide to attack anyway, without God and without Moses, and they are beaten back. Faith delayed is not the same as faith.',
          'Is there an opportunity you missed because of fear? What would it mean to trust God now, in the place you are?'),
        play('nu14b-game', 'unscramble', 'Play: unscramble', { scrambleWords: ['FORTY', 'YEARS', 'WANDER', 'CALEB', 'JOSHUA', 'PARDON', 'HORMAH', 'CHILDREN'] }),
        summary('nu-spies-summary', 'Numbers 13-14: The Big Picture',
          'Israel reaches the edge of Canaan, and twelve spies scout the land for forty days. All agree it is rich and good, but ten say the people are too strong and the cities too great. Only Caleb and Joshua urge the people to trust God. The people panic and want to return to Egypt. God threatens judgment, Moses intercedes, and God pardons them, but that generation will wander forty years and die in the wilderness, while their children will receive the land.',
          'The difference between the ten and the two was not what they saw, but what they believed about God. The land was the same; their view of God was not.',
          'When you look at your challenges, do you start with how big they are or with how big God is?'),
        play('nu-spies-finale', 'crossword', 'Finale: crossword — the twelve spies', { crossword: CW.spies })
      ]
    },

    // ------------------------------------------------------------ Numbers 15-19
    {
      id: 'nu-korah',
      title: 'Korah’s Rebellion & Aaron’s Rod',
      range: 'Numbers 15–19',
      color: 'brass',
      beats: [
        read('nu15-read', 15, null, 'Read Numbers 15 — when ye be come into the land',
          'Right after the disaster of chapter 14, God gives laws that begin, “When ye be come into the land.” The promise still stands for the next generation. The chapter separates sins of ignorance, which can be atoned for, from defiant, high-handed sin. It ends with fringes on the corners of garments with a ribband of blue, so that Israel will “look upon it, and remember all the commandments of the LORD.”',
          'What reminders in your life help you remember God’s ways during an ordinary day?'),
        play('nu15-game', 'unscramble', 'Play: unscramble', { scrambleWords: ['FRINGES', 'RIBBAND', 'BLUE', 'REMEMBER', 'SABBATH', 'IGNORANCE', 'OFFERING', 'STRANGER'] }),
        read('nu16-read', 16, null, 'Read Numbers 16 — Korah’s rebellion',
          'Korah, a Levite, joins with Dathan, Abiram, and two hundred and fifty leaders to challenge Moses and Aaron: “Ye take too much upon you.” Moses falls on his face and leaves the choice to God. The ground opens and swallows the rebels, and fire consumes the two hundred and fifty. When a plague breaks out, Aaron runs with incense and stands “between the dead and the living; and the plague was stayed.”',
          'Where are you tempted to grasp for a position or recognition that is not yours?'),
        play('nu16-game', 'wordsearch', 'Play: word search', words('Korah’s rebellion', ['KORAH', 'DATHAN', 'ABIRAM', 'CENSERS', 'INCENSE', 'PLAGUE', 'EARTH', 'AARON'])),
        read('nu17-read', 17, null, 'Read Numbers 17 — the rod that budded',
          'To end the grumbling once and for all, God tells each tribe to bring a rod with its leader’s name on it, and they are laid before the ark overnight. In the morning Aaron’s rod has budded, blossomed, and produced ripe almonds. A dead stick bursts into life. The rod is kept before the testimony as a sign. God’s choice is shown by life, not by argument.',
          'Where have you seen God bring life out of something that looked dead?'),
        play('nu17-game', 'unscramble', 'Play: unscramble', { scrambleWords: ['ROD', 'ALMONDS', 'BLOSSOMS', 'BUDDED', 'TWELVE', 'TESTIMONY', 'AARON', 'LEVI'] }),
        read('nu18-read', 18, null, 'Read Numbers 18 — the priests’ portion',
          'The priests and Levites are given the hard responsibility of guarding the sanctuary, so that God’s anger does not fall on the people again. They receive no land. Instead, they live from the offerings and tithes. God tells Aaron, “I am thy part and thine inheritance among the children of Israel.” Having God himself as your portion is a gift beyond any piece of land.',
          'What would it mean for you to say to God, “You are my portion”?'),
        play('nu18-game', 'fillblank', 'Play: fill in the blank'),
        read('nu19-read', 19, null, 'Read Numbers 19 — the red heifer and the water of purification',
          'After so much death in the wilderness, God provides a way to be cleansed from contact with the dead. A red heifer without blemish is burned outside the camp with cedar wood, hyssop, and scarlet, and its ashes are mixed with water for purification. Death made people unclean, but God did not leave them without a remedy. Hebrews later points to this ritual as a picture of Christ’s cleansing.',
          'How does it comfort you that God provides cleansing even in a place surrounded by death?'),
        play('nu19-game', 'wordsearch', 'Play: word search', words('The water of purification', ['HEIFER', 'ASHES', 'CEDAR', 'HYSSOP', 'SCARLET', 'WATER', 'CLEAN', 'PURIFY'])),
        summary('nu-korah-summary', 'Numbers 15-19: The Big Picture',
          'After the spies, God’s first words are about what Israel will do when they come into the land, so the promise survives. But rebellion continues. Korah and two hundred and fifty leaders challenge Moses and Aaron, and God judges them dramatically, while Aaron stops a plague by standing between the dead and the living. Aaron’s rod buds overnight to settle who God has chosen. The priests are given God himself as their portion, and the red heifer provides cleansing from death.',
          'These chapters are full of death, yet they keep pointing to life: a promise that still stands, a priest who stands in the gap, a dead rod that blossoms, and water that cleanses.',
          'Who has stood in the gap for you, and for whom could you do the same in prayer?'),
        play('nu-korah-finale', 'crossword', 'Finale: crossword — Korah and the rod', { crossword: CW.korah })
      ]
    },

    // ------------------------------------------------------------ Numbers 20-21
    {
      id: 'nu-serpent',
      title: 'Water from the Rock & the Bronze Serpent',
      range: 'Numbers 20–21',
      color: 'brass',
      beats: [
        read('nu20-read', 20, null, 'Read Numbers 20 — Miriam dies, Moses strikes the rock, and Aaron dies',
          'Miriam dies at Kadesh. The people quarrel over water, and God tells Moses to speak to the rock. Instead Moses says, “Hear now, ye rebels; must we fetch you water out of this rock?” and strikes it twice. Water gushes out, but God says, “ye believed me not,” and Moses will not enter the land. Edom refuses Israel passage, and Aaron dies on Mount Hor. It is a chapter of grief and loss.',
          'When you are worn out and frustrated, how do you keep from taking it out on the people around you?'),
        play('nu20-game', 'versebuilder', 'Play: rebuild the verse'),
        read('nu21-read', 21, null, 'Read Numbers 21 — the bronze serpent, and first victories',
          'The people complain again, and fiery serpents bite them. When they confess, God tells Moses to make a serpent of brass on a pole: “when he beheld the serpent of brass, he lived.” Jesus later says that as Moses lifted up the serpent, so the Son of Man must be lifted up. Then Israel sings over a well God provides, and defeats Sihon and Og, kings who would not let them pass.',
          'Why do you think God told the people to look at the bronze serpent rather than simply taking the snakes away?'),
        play('nu21-game', 'wordsearch', 'Play: word search', words('The bronze serpent', ['SERPENT', 'BRASS', 'POLE', 'FIERY', 'BITTEN', 'WELL', 'SIHON', 'BASHAN'])),
        summary('nu-serpent-summary', 'Numbers 20-21: The Big Picture',
          'Forty years have nearly passed. Miriam dies, and at Meribah Moses strikes the rock in anger instead of speaking to it, and God tells him he will not lead Israel into the land. Edom refuses them passage, and Aaron dies on Mount Hor. When the people complain and are bitten by serpents, God has Moses raise a bronze serpent, and all who look at it live. Then God gives Israel water from a well and its first victories, over Sihon and Og, east of the Jordan.',
          'Jesus pointed to the bronze serpent to explain his own cross in John 3. The cure for the people’s rebellion was simply to look in faith at what God provided.',
          'What does it mean for you to “look and live” when you are hurting from your own failures?'),
        play('nu-serpent-finale', 'crossword', 'Finale: crossword — the rock and the serpent', { crossword: CW.serpent })
      ]
    },

    // ------------------------------------------------------------ Numbers 22-25
    {
      id: 'nu-balaam',
      title: 'Balaam & His Donkey',
      range: 'Numbers 22–25',
      color: 'brass',
      beats: [
        read('nu22a-read', 22, [1, 20], 'Read Numbers 22:1-20 — a king hires a prophet',
          'Balak, king of Moab, is terrified of Israel camped on his border. He sends rich rewards to Balaam, a famous seer, asking him to come and curse Israel. God tells Balaam plainly, “thou shalt not curse the people: for they are blessed.” But when more important princes arrive with bigger promises, Balaam asks God again. Sometimes asking again is really hoping for a different answer.',
          'Is there something you keep asking God about because you do not like the answer he has already given?'),
        play('nu22a-game', 'unscramble', 'Play: unscramble', { scrambleWords: ['BALAK', 'BALAAM', 'MOAB', 'CURSE', 'BLESSED', 'PRINCES', 'REWARD', 'PETHOR'] }),
        read('nu22b-read', 22, [21, 41, true], 'Read Numbers 22:21-41 — the donkey and the angel',
          'On the road, Balaam’s donkey sees the angel of the LORD standing in the way with a drawn sword and turns aside three times. Balaam beats her, and then the LORD opens the donkey’s mouth: “What have I done unto thee?” When Balaam’s eyes are opened, he sees the angel and falls flat. The animal saw more clearly than the famous seer. He goes on, but only to speak God’s words.',
          'What might God be using, even something unexpected, to get your attention right now?'),
        play('nu22b-game', 'wordsearch', 'Play: word search', words('The donkey and the angel', ['BALAAM', 'ASS', 'ANGEL', 'SWORD', 'WALL', 'VINEYARDS', 'MOUTH', 'EYES'])),
        read('nu23-read', 23, null, 'Read Numbers 23 — a curse turned to blessing',
          'Balak builds seven altars, but every time Balaam opens his mouth, a blessing comes out. “How shall I curse, whom God hath not cursed?” Balak moves him to another hilltop to try again, and Balaam speaks one of the great lines about God’s faithfulness: “God is not a man, that he should lie; neither the son of man, that he should repent.” What God has blessed cannot be cursed.',
          'Which promise of God do you most need to hear is one he will not take back?'),
        play('nu23-game', 'fillblank', 'Play: fill in the blank'),
        read('nu24-read', 24, null, 'Read Numbers 24 — a star out of Jacob',
          'Balaam looks over Israel’s camp and sings, “How goodly are thy tents, O Jacob, and thy tabernacles, O Israel!” Balak is furious, but Balaam keeps prophesying, looking far into the future: “there shall come a Star out of Jacob, and a Sceptre shall rise out of Israel.” Christians have long heard in this a promise of the coming Messiah, the king from Jacob’s line.',
          'What hope for the future do you most need God to remind you of today?'),
        play('nu24-game', 'wordsearch', 'Play: word search', { wordSet: { name: 'A star out of Jacob', words: ['STAR', 'SCEPTRE', 'JACOB', 'TENTS', 'BALAAM', 'BALAK', 'VALLEYS', 'GARDENS'] } }),
        read('nu25-read', 25, null, 'Read Numbers 25 — sin at Baal-peor, and Phinehas',
          'Balaam could not curse Israel, but Israel brings trouble on itself. At Shittim, men begin committing immorality with Moabite women and join in worshipping Baal of Peor. A plague breaks out. Phinehas, Aaron’s grandson, acts decisively to stop the sin, and God gives him a “covenant of peace.” Later Scripture says Balaam had advised this trap. What enemies cannot do from outside, compromise can do from within.',
          'Where might compromise be a bigger danger to you than opposition?'),
        play('nu25-game', 'unscramble', 'Play: unscramble', { scrambleWords: ['PHINEHAS', 'PEOR', 'SHITTIM', 'PLAGUE', 'COVENANT', 'PEACE', 'ZEAL', 'MIDIAN'] }),
        summary('nu-balaam-summary', 'Numbers 22-25: The Big Picture',
          'While Israel camps on the plains of Moab, King Balak hires the seer Balaam to curse them. God warns Balaam, then stops him on the road with an angel his donkey can see and he cannot. On one hilltop after another, Balaam tries to curse Israel but can only bless them, declaring that God does not lie and that a star and sceptre will rise from Jacob. Yet in chapter 25 Israel falls into idolatry and immorality at Baal-peor, and Phinehas’s zeal ends the plague.',
          'Israel never even knew Balaam was on the hill. God was protecting them from a threat they could not see, even while they were busy complaining.',
          'How might God be protecting you right now in ways you cannot see?'),
        play('nu-balaam-finale', 'crossword', 'Finale: crossword — Balaam and his donkey', { crossword: CW.balaam })
      ]
    },

    // ------------------------------------------------------------ Numbers 26-30
    {
      id: 'nu-newgen',
      title: 'A New Generation',
      range: 'Numbers 26–30',
      color: 'brass',
      beats: [
        read('nu26-read', 26, null, 'Read Numbers 26 — the second census',
          'After the plague, God orders a new census. The total is 601,730, almost the same as the first, but the names are new. The chapter notes that of all those counted at Sinai, not one remained, except Caleb and Joshua, just as God had said. A whole generation has passed, and God has raised up their children. His promises outlast the people who doubted them.',
          'What promise of God are you trusting will outlast your own season of doubt?'),
        play('nu26-game', 'wordsearch', 'Play: word search', words('A new generation', ['CENSUS', 'FAMILIES', 'TRIBES', 'CALEB', 'JOSHUA', 'MOAB', 'JORDAN', 'LOT'])),
        read('nu27-read', 27, null, 'Read Numbers 27 — five daughters, and a new leader',
          'Zelophehad died with five daughters and no sons, and they come to Moses asking for their father’s inheritance. Moses takes the case to God, who says, “The daughters of Zelophehad speak right,” and changes the law. Then God tells Moses to view the land from the mountains of Abarim, and Moses asks for a leader so Israel won’t be “as sheep which have no shepherd.” God chooses Joshua.',
          'When have you needed the courage of these daughters, to ask for what was right?'),
        play('nu27-game', 'versebuilder', 'Play: rebuild the verse'),
        read('nu28-read', 28, null, 'Read Numbers 28 — daily and festival offerings',
          'God lays out the regular offerings Israel will bring in the land: a lamb every morning and evening, extra offerings on the Sabbath and at the new moon, and offerings for Passover and the feast of weeks. It reads like a calendar of worship. The steady rhythm of morning and evening reminded Israel that every single day belonged to God, not only the special ones.',
          'What could become your own steady morning and evening rhythm with God?'),
        play('nu28-game', 'unscramble', 'Play: unscramble', { scrambleWords: ['MORNING', 'EVENING', 'SABBATH', 'MOON', 'PASSOVER', 'WEEKS', 'LAMB', 'CONTINUAL'] }),
        read('nu29-read', 29, null, 'Read Numbers 29 — the seventh month',
          'The seventh month is full of holy days: the day of blowing trumpets, the Day of Atonement, and the eight days of the feast of tabernacles. Each day of the feast has its own list of offerings, with the number of bulls going down by one each day from thirteen to seven. It is the most crowded month in Israel’s calendar of worship, a season of repentance and rejoicing together.',
          'Do you have seasons in your year for both repentance and celebration? What would help you keep them?'),
        play('nu29-game', 'fillblank', 'Play: fill in the blank'),
        read('nu30-read', 30, null, 'Read Numbers 30 — keeping your word',
          'This chapter is about vows. “If a man vow a vow unto the LORD... he shall not break his word, he shall do according to all that proceedeth out of his mouth.” It then explains how a father or husband could cancel a vow made by a daughter or wife when he first heard it, which protected households from rash promises. Our words to God, and to each other, matter.',
          'Are your words trustworthy? Is there a promise you need to follow through on?'),
        play('nu30-game', 'wordsearch', 'Play: word search', words('Keeping your word', ['VOW', 'BOND', 'WORD', 'MOUTH', 'FATHER', 'HUSBAND', 'PROMISE', 'SOUL'])),
        summary('nu-newgen-summary', 'Numbers 26-30: The Big Picture',
          'A second census counts the generation that will enter the land, and not one of the doubters counted at Sinai remains except Caleb and Joshua. The daughters of Zelophehad boldly ask for their father’s inheritance, and God agrees and changes the law. Moses is told he will soon die, and Joshua is commissioned to lead so the people will not be like sheep without a shepherd. God then sets out the daily and festival offerings for life in the land, and teaches the importance of keeping vows.',
          'God is faithful across generations. The parents failed, but their children are counted, given leaders, and taught how to worship. The promise is passed on.',
          'What faith do you want to pass on to the generation after you?'),
        play('nu-newgen-finale', 'crossword', 'Finale: crossword — a new generation', { crossword: CW.newgen })
      ]
    },

    // ------------------------------------------------------------ Numbers 31-36
    {
      id: 'nu-edge',
      title: 'On the Edge of the Land',
      range: 'Numbers 31–36',
      color: 'game',
      beats: [
        read('nu31-read', 31, null, 'Read Numbers 31 — war against Midian',
          'God tells Moses to fight Midian for leading Israel into sin at Baal-peor. A thousand men from each tribe go, and Balaam is killed among the Midianites. It is a difficult chapter of ancient warfare, judgment, and purification afterward. The officers count their men and find not one is missing, and they bring an offering of gold in thanks. It is honest about how serious the sin at Peor was.',
          'How do you bring difficult, violent passages like this one to God in prayer?'),
        play('nu31-game', 'memorymatch', 'Play: memory match — what goes together', { pairs: [['Caleb', 'We are well able'], ['Korah', 'A rebellion swallowed up'], ['Aaron’s rod', 'Budded and bore almonds'], ['Balaam', 'A donkey that spoke'], ['Brass serpent', 'Look and live'], ['Phinehas', 'A covenant of peace'], ['Miriam', 'Died at Kadesh'], ['Joshua', 'Chosen to lead next']] }),
        read('nu32-read', 32, null, 'Read Numbers 32 — Reuben and Gad, and a sin that will find you out',
          'Reuben and Gad have lots of cattle and ask to settle in the good grazing land east of the Jordan. Moses fears they are repeating the spies’ failure and discouraging everyone else. They promise to cross over armed and fight alongside their brothers until the land is won. Moses agrees, but warns them that if they break their word, “be sure your sin will find you out.”',
          'Is there a commitment to others you are tempted to drop now that your own needs are met?'),
        play('nu32-game', 'unscramble', 'Play: unscramble', { scrambleWords: ['REUBEN', 'GAD', 'MANASSEH', 'GILEAD', 'CATTLE', 'JORDAN', 'ARMED', 'BRETHREN'] }),
        read('nu33-read', 33, null, 'Read Numbers 33 — every stop of the journey',
          'Moses writes down Israel’s journey stage by stage, from Rameses in Egypt to the plains of Moab by the Jordan: more than forty campsites, including Marah, Elim, Sinai, Kadesh, and Mount Hor, where Aaron died. Every stop is remembered, the hard ones too. Then God tells them to drive out idolatry when they enter the land, or it will become “pricks in your eyes.”',
          'If you wrote down the stops of your own journey with God, which ones would you most want to remember?'),
        play('nu33-game', 'wordsearch', 'Play: word search', words('The journey from Egypt', ['RAMESES', 'SUCCOTH', 'MARAH', 'ELIM', 'SINAI', 'KADESH', 'HOR', 'MOAB'])),
        read('nu34-read', 34, null, 'Read Numbers 34 — the borders of the land',
          'God describes the boundaries of Canaan, from the wilderness of Zin in the south to the far north, from the Great Sea in the west to the Jordan and the Salt Sea in the east. Then he names the leaders from each tribe who will divide the land. Before Israel crosses a single river, God has already drawn the map. The promise to Abraham is about to become a place with real edges.',
          'What promise is God making concrete in your life, step by step?'),
        play('nu34-game', 'versebuilder', 'Play: rebuild the verse'),
        read('nu35-read', 35, null, 'Read Numbers 35 — Levite cities and cities of refuge',
          'The Levites receive forty-eight cities scattered across the tribes. Six of these are cities of refuge, where someone who killed another person by accident can flee and be safe from revenge until there is a fair trial. Murder is treated with full seriousness, but the innocent are protected. God’s justice makes room for mercy, and places of refuge are woven into the land.',
          'Who in your life needs a place of refuge, and how could you be one?'),
        play('nu35-game', 'fillblank', 'Play: fill in the blank'),
        read('nu36-read', 36, null, 'Read Numbers 36 — the daughters marry, and the land stays whole',
          'The leaders of Manasseh raise a concern: if Zelophehad’s daughters marry outside their tribe, their land will move to another tribe. Moses answers with God’s word, and the five daughters marry within their father’s family. The book ends quietly, on the plains of Moab by the Jordan near Jericho, with Israel waiting to cross over into the land promised to Abraham long ago.',
          'Numbers ends with Israel waiting at the river. What are you waiting on God for right now?'),
        play('nu36-game', 'unscramble', 'Play: unscramble', { scrambleWords: ['MAHLAH', 'NOAH', 'HOGLAH', 'MILCAH', 'TIRZAH', 'TRIBE', 'MARRIED', 'JERICHO'] }),
        summary('nu-edge-summary', 'Numbers 31-36: The Big Picture',
          'Numbers closes with Israel on the edge of the promised land. They fight Midian for the sin at Peor, and Reuben and Gad are allowed to settle east of the Jordan if they fight alongside the others. Moses records every stop of the forty-year journey, and God draws the borders of Canaan and names the leaders who will divide it. Cities of refuge protect the innocent, and the daughters of Zelophehad marry so their land stays in the family. Israel waits on the plains of Moab across from Jericho.',
          'The book that began with a census at Sinai ends with a new generation at the Jordan. In between are failures, rebellions, and graves, but also a God who keeps leading and keeps his word.',
          'Looking back over Numbers, where do you see God’s faithfulness shining through his people’s failures?'),
        play('nu-edge-finale', 'crossword', 'Finale: crossword — on the edge of the land', { crossword: CW.edge })
      ]
    }

  );
})();
