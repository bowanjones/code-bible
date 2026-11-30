// js/arcs/05-deuteronomy.js
// Story arcs for the book of Deuteronomy: Moses's farewell sermons on the plains of Moab.
// He looks back over the journey, repeats the Ten Commandments, calls Israel to love God
// with all their heart, sets out laws for life in the land, lays before them life and
// death, commissions Joshua, sings, blesses the tribes, and dies on Mount Nebo. Same shape
// as js/arcs/02-exodus.js (see the comment at the top of js/story-data.js for every field),
// added to STORY_ARCS right after Numbers. This completes the five books of Moses.
//
// Shortcuts used below (they produce ordinary beat objects):
//   read(id, chapter, verses, label, reflection, question)
//   play(id, gameId, label, extra)         a game stop; extra holds wordSet etc.
//   summary(id, label, recap, reflection, question)
// Crossword layouts below were generated with scripts/crossword-layout.js.
(function () {
  const BOOK = 'Deuteronomy';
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
    lookback: [
      { word: 'HOREB', clue: 'The mountain where the journey Moses retells began (another name for Sinai)', row: 3, col: 1, dir: 'across' },
      { word: 'ELEVEN', clue: 'The number of days’ journey from Horeb to Kadeshbarnea', row: 7, col: 9, dir: 'down' },
      { word: 'JUDGES', clue: 'Moses appointed these so he wouldn’t carry every dispute alone', row: 11, col: 5, dir: 'across' },
      { word: 'BASHAN', clue: 'Og’s kingdom; its king had an iron bedstead nine cubits long', row: 3, col: 5, dir: 'down' },
      { word: 'PISGAH', clue: 'Moses was told to climb its top and look at the land he would not enter', row: 5, col: 3, dir: 'across' },
      { word: 'ESAU', clue: 'Israel was told not to fight his children, the people of Seir', row: 0, col: 0, dir: 'across' },
      { word: 'CARRIED', clue: 'God bare Israel in the wilderness as a man doth bear his son', row: 7, col: 4, dir: 'across' },
      { word: 'AMMON', clue: 'Israel was not to meddle with these children of Lot', row: 0, col: 2, dir: 'down' }
    ],
    remember: [
      { word: 'FORGET', clue: '“Take heed to thyself... lest thou ___ the things which thine eyes have seen”', row: 0, col: 8, dir: 'down' },
      { word: 'SEEK', clue: 'If you ___ the LORD with all your heart, you will find him', row: 1, col: 2, dir: 'across' },
      { word: 'MERCIFUL', clue: '“The LORD thy God is a ___ God; he will not forsake thee”', row: 1, col: 0, dir: 'down' },
      { word: 'TEACH', clue: 'Israel was to ___ God’s words to their children and grandchildren', row: 4, col: 10, dir: 'down' },
      { word: 'FIRE', clue: 'God spoke out of the midst of it, and they saw no shape', row: 2, col: 6, dir: 'across' },
      { word: 'REFUGE', clue: 'Moses set apart three cities of ___ east of the Jordan', row: 0, col: 6, dir: 'across' },
      { word: 'COMMANDMENTS', clue: 'Moses repeated the Ten of these in chapter 5', row: 4, col: 0, dir: 'across' },
      { word: 'SERVANT', clue: '“Remember that thou wast a ___ in the land of Egypt”', row: 0, col: 4, dir: 'down' }
    ],
    shema: [
      { word: 'HEAR', clue: '“___, O Israel: The LORD our God is one LORD”', row: 9, col: 5, dir: 'across' },
      { word: 'HEART', clue: 'Love the LORD with all thine ___, soul, and might', row: 0, col: 7, dir: 'down' },
      { word: 'DILIGENTLY', clue: '“Thou shalt teach them ___ unto thy children”', row: 4, col: 0, dir: 'across' },
      { word: 'GATES', clue: 'God’s words were to be written on the posts of the house and on these', row: 1, col: 4, dir: 'across' },
      { word: 'BREAD', clue: '“Man doth not live by ___ only”', row: 0, col: 0, dir: 'down' },
      { word: 'LOVED', clue: 'God chose Israel not for their number, but because he ___ them', row: 6, col: 6, dir: 'down' },
      { word: 'WEALTH', clue: 'It is God who gives power to get ___', row: 1, col: 2, dir: 'down' },
      { word: 'HUMBLE', clue: 'God led them forty years in the wilderness to ___ them and prove them', row: 6, col: 2, dir: 'across' }
    ],
    righteous: [
      { word: 'STIFFNECKED', clue: 'Moses called Israel this, saying they were not chosen for their righteousness', row: 11, col: 3, dir: 'across' },
      { word: 'TABLES', clue: 'God wrote the words again on two new ___ of stone', row: 0, col: 1, dir: 'down' },
      { word: 'CIRCUMCISE', clue: '“___ therefore the foreskin of your heart”', row: 3, col: 3, dir: 'down' },
      { word: 'REQUIRE', clue: '“What doth the LORD thy God ___ of thee, but to fear the LORD”', row: 5, col: 12, dir: 'down' },
      { word: 'STRANGER', clue: '“Love ye therefore the ___: for ye were strangers in Egypt”', row: 5, col: 9, dir: 'down' },
      { word: 'GERIZIM', clue: 'The mountain where the blessing was to be put', row: 4, col: 0, dir: 'across' },
      { word: 'EBAL', clue: 'The mountain where the curse was to be put', row: 8, col: 7, dir: 'across' },
      { word: 'RAIN', clue: 'The former and the latter ___ were promised in their season', row: 9, col: 5, dir: 'down' }
    ],
    worship: [
      { word: 'PLACE', clue: 'Israel was to worship at the ___ the LORD would choose', row: 0, col: 5, dir: 'down' },
      { word: 'PROPHET', clue: 'If one led people to other gods, they were not to listen', row: 4, col: 0, dir: 'across' },
      { word: 'TITHE', clue: 'A tenth of the seed, eaten before the LORD with rejoicing', row: 9, col: 3, dir: 'down' },
      { word: 'RELEASE', clue: 'Every seven years, debts were to be cancelled in a year of ___', row: 4, col: 1, dir: 'down' },
      { word: 'POOR', clue: '“Thou shalt open thine hand wide” to the ___ and needy', row: 0, col: 5, dir: 'across' },
      { word: 'LEVITE', clue: 'He was not to be forsaken, because he had no land of his own', row: 10, col: 0, dir: 'across' },
      { word: 'EMPTY', clue: 'No one was to appear before the LORD at the feasts ___ handed', row: 13, col: 3, dir: 'across' },
      { word: 'REJOICE', clue: 'What Israel was told to do at the feast of tabernacles', row: 7, col: 0, dir: 'across' }
    ],
    justice: [
      { word: 'KING', clue: 'He was to write a copy of the law and read it all his life', row: 2, col: 0, dir: 'across' },
      { word: 'HORSES', clue: 'The king was not to multiply these, or wives, or gold', row: 3, col: 8, dir: 'down' },
      { word: 'PROPHET', clue: 'God promised to raise up one like Moses from among their brethren', row: 10, col: 5, dir: 'across' },
      { word: 'WITNESSES', clue: 'A matter had to be established by two or three of these', row: 6, col: 3, dir: 'across' },
      { word: 'LANDMARK', clue: 'Don’t move your neighbour’s, set by those of old time', row: 4, col: 6, dir: 'down' },
      { word: 'BRIBE', clue: 'Judges were not to take a gift, for it blinds the eyes of the wise', row: 0, col: 1, dir: 'down' },
      { word: 'FEARFUL', clue: 'Before battle, the ___ and fainthearted were sent home', row: 4, col: 0, dir: 'across' },
      { word: 'TREES', clue: 'Israel was not to cut down fruit ___ during a siege', row: 4, col: 10, dir: 'down' }
    ],
    everyday: [
      { word: 'BATTLEMENT', clue: 'A railing to put around a flat roof so no one would fall', row: 6, col: 1, dir: 'across' },
      { word: 'NEST', clue: 'If you found a bird’s ___, you had to let the mother go', row: 0, col: 8, dir: 'down' },
      { word: 'MILLSTONE', clue: 'No one could take this as a pledge, for it was someone’s living', row: 1, col: 3, dir: 'down' },
      { word: 'WAGES', clue: 'A poor hired servant’s ___ were to be paid before sunset', row: 9, col: 0, dir: 'across' },
      { word: 'SHEAF', clue: 'One forgotten in the field was left for the stranger and widow', row: 2, col: 8, dir: 'across' },
      { word: 'CORN', clue: '“Thou shalt not muzzle the ox when he treadeth out the ___”', row: 0, col: 5, dir: 'across' },
      { word: 'WEIGHTS', clue: 'Israel had to use a perfect and just set of these', row: 1, col: 10, dir: 'down' },
      { word: 'BASKET', clue: 'Firstfruits were brought to the priest in one', row: 2, col: 6, dir: 'down' }
    ],
    chooselife: [
      { word: 'LIFE', clue: '“I have set before you ___ and death... therefore choose ___”', row: 0, col: 6, dir: 'down' },
      { word: 'BLESSINGS', clue: 'They would come on Israel and overtake them if they obeyed', row: 1, col: 1, dir: 'across' },
      { word: 'CURSES', clue: 'The Levites read these aloud and the people said, “Amen”', row: 7, col: 0, dir: 'across' },
      { word: 'SECRET', clue: '“The ___ things belong unto the LORD our God”', row: 1, col: 9, dir: 'down' },
      { word: 'NIGH', clue: '“The word is very ___ unto thee, in thy mouth, and in thy heart”', row: 3, col: 1, dir: 'across' },
      { word: 'PLAISTER', clue: 'The KJV word for what was spread on the great stones at Ebal', row: 0, col: 2, dir: 'down' },
      { word: 'HEAD', clue: 'God would make an obedient Israel the ___, and not the tail', row: 5, col: 8, dir: 'across' },
      { word: 'RETURN', clue: 'If Israel would ___ to the LORD, he would gather them again', row: 5, col: 0, dir: 'across' }
    ],
    farewell: [
      { word: 'COURAGE', clue: '“Be strong and of a good ___”', row: 0, col: 1, dir: 'down' },
      { word: 'FORSAKE', clue: 'God “will not fail thee, nor ___ thee”', row: 0, col: 8, dir: 'down' },
      { word: 'ROCK', clue: '“He is the ___, his work is perfect”', row: 6, col: 7, dir: 'down' },
      { word: 'EAGLE', clue: 'God was like an ___ stirring up her nest', row: 3, col: 4, dir: 'down' },
      { word: 'ARMS', clue: '“Underneath are the everlasting ___”', row: 2, col: 7, dir: 'across' },
      { word: 'NEBO', clue: 'The mountain where Moses died after seeing the land', row: 3, col: 3, dir: 'across' },
      { word: 'SEPULCHRE', clue: 'No man knows where Moses’s ___ is, to this day', row: 6, col: 0, dir: 'across' },
      { word: 'JOSHUA', clue: 'He was full of the spirit of wisdom, for Moses had laid hands on him', row: 1, col: 0, dir: 'across' }
    ]
  };

  STORY_ARCS.push(

    // ------------------------------------------------------------ Deuteronomy 1-3
    {
      id: 'dt-lookback',
      title: 'Looking Back on the Journey',
      range: 'Deuteronomy 1–3',
      color: 'brass',
      beats: [
        read('dt1-read', 1, null, 'Read Deuteronomy 1 — from Horeb to Kadesh, and a failure remembered',
          'On the plains of Moab, Moses begins his farewell. It was only “eleven days’ journey from Horeb” to Kadesh, yet it has taken forty years. He remembers appointing judges, sending the spies, and the people’s refusal to go up. He reminds them how God carried them “as a man doth bear his son.” Moses tells the hard parts honestly so the new generation will not repeat them.',
          'What part of your own story do you need to remember honestly so you don’t repeat it?'),
        play('dt1-game', 'wordsearch', 'Play: word search', words('From Horeb to Kadesh', ['HOREB', 'KADESH', 'JUDGES', 'SPIES', 'AMORITES', 'CALEB', 'ESHCOL', 'FORTY'])),
        read('dt2-read', 2, null, 'Read Deuteronomy 2 — passing by Edom, Moab, and Ammon',
          'Moses recalls how God told Israel not to fight the descendants of Esau, Lot, or Ammon, because God had given them their lands too. God cares for other nations and keeps promises to them. Then Sihon, king of Heshbon, refuses to let Israel pass, and God gives Israel the victory. Through forty years, “thou hast lacked nothing,” Moses says.',
          'Looking back, where can you say that God made sure you “lacked nothing”?'),
        play('dt2-game', 'unscramble', 'Play: unscramble', { scrambleWords: ['ESAU', 'SEIR', 'MOAB', 'AMMON', 'SIHON', 'HESHBON', 'ARNON', 'LACKED'] }),
        read('dt3-read', 3, null, 'Read Deuteronomy 3 — Og defeated, and Moses’s plea',
          'Israel defeats Og, king of Bashan, whose iron bedstead was nine cubits long, and the land east of the Jordan is given to Reuben, Gad, and half of Manasseh. Then Moses shares something personal: he begged God to let him cross over and see the good land. God said, “Let it suffice thee,” and told him to view it from Pisgah and encourage Joshua instead.',
          'How do you respond when God says no to something you deeply want?'),
        play('dt3-game', 'wordsearch', 'Play: word search', { wordSet: { name: 'Og and Pisgah', words: ['BASHAN', 'IRON', 'BEDSTEAD', 'PISGAH', 'JORDAN', 'JOSHUA', 'GILEAD', 'ARGOB'] } }),
        summary('dt-lookback-summary', 'Deuteronomy 1-3: The Big Picture',
          'Deuteronomy is Moses’s farewell, spoken on the plains of Moab to the generation about to enter the land. He begins by retelling their story: the judges at Horeb, the spies and the refusal at Kadesh, forty years of wandering in which they lacked nothing, God’s care for neighboring nations, and the victories over Sihon and Og. He closes with his own unanswered prayer to cross the Jordan, and God’s command to strengthen Joshua instead.',
          'Moses doesn’t retell the journey to shame anyone. He tells it so the next generation will trust the God who carried them all the way.',
          'If you told the story of your faith so far, what would you want the next generation to learn from it?'),
        play('dt-lookback-finale', 'crossword', 'Finale: crossword — looking back', { crossword: CW.lookback })
      ]
    },

    // ------------------------------------------------------------ Deuteronomy 4-5
    {
      id: 'dt-remember',
      title: 'Remember, and Do Not Forget',
      range: 'Deuteronomy 4–5',
      color: 'brass',
      beats: [
        read('dt4-read', 4, null, 'Read Deuteronomy 4 — take heed, lest thou forget',
          'Moses urges, “take heed to thyself... lest thou forget the things which thine eyes have seen,” and teach them to your children. At Horeb they heard God’s voice from the fire but saw no form, so they must not make idols. He warns that idolatry will lead to exile, yet even there, “if from thence thou shalt seek the LORD thy God, thou shalt find him, if thou seek him with all thy heart.”',
          'What helps you remember what God has done, so it doesn’t fade over time?'),
        play('dt4-game', 'fillblank', 'Play: fill in the blank'),
        read('dt5-read', 5, null, 'Read Deuteronomy 5 — the Ten Commandments again',
          'Moses repeats the Ten Commandments to the new generation: “The LORD made not this covenant with our fathers, but with us.” The Sabbath command now adds a reason: “remember that thou wast a servant in the land of Egypt.” Rest is a gift to former slaves, and to their servants too. Moses also recalls the people asking him to stand between them and God, and God wishing, “O that there were such an heart in them.”',
          'How does it change the Sabbath for you to see it as freedom from slavery?'),
        play('dt5-game', 'wordsearch', 'Play: word search', words('The commandments again', ['COVENANT', 'HOREB', 'SABBATH', 'SERVANT', 'HONOUR', 'COVET', 'FIRE', 'VOICE'])),
        summary('dt-remember-summary', 'Deuteronomy 4-5: The Big Picture',
          'Moses calls Israel to obey God’s laws and never forget what they saw at Horeb, where God spoke from the fire without showing any form. No nation has a god so near, or laws so just. He warns that idolatry will lead to exile, but promises that those who seek God with all their heart will find him, because he is merciful. Then he repeats the Ten Commandments for this generation, adding that the Sabbath is a reminder that they were once slaves.',
          'Remembering is one of Deuteronomy’s great themes. Forgetting God is the root of every failure Moses warns about, and remembering his rescue is the root of every good thing he hopes for.',
          'What is one thing God has done for you that you never want to forget?'),
        play('dt-remember-finale', 'crossword', 'Finale: crossword — remember', { crossword: CW.remember })
      ]
    },

    // ------------------------------------------------------------ Deuteronomy 6-8
    {
      id: 'dt-shema',
      title: 'Hear, O Israel',
      range: 'Deuteronomy 6–8',
      color: 'brass',
      beats: [
        read('dt6-read', 6, null, 'Read Deuteronomy 6 — love the LORD with all your heart',
          '“Hear, O Israel: The LORD our God is one LORD: And thou shalt love the LORD thy God with all thine heart, and with all thy soul, and with all thy might.” Jesus called this the greatest commandment. These words are to be on the heart and taught to children at home, on the road, at bedtime, and in the morning, and when a child asks what it all means, the answer is the story of rescue.',
          'Where in your daily routine could God’s words naturally come up, at home, on the road, or at bedtime?'),
        play('dt6-game', 'versebuilder', 'Play: rebuild the verse'),
        read('dt7-read', 7, null, 'Read Deuteronomy 7 — chosen because he loved you',
          'Israel is told not to make covenants with the nations of Canaan or adopt their gods. Then Moses explains why Israel was chosen: not because they were many, “for ye were the fewest of all people: But because the LORD loved you,” and kept his oath. God is “the faithful God, which keepeth covenant and mercy with them that love him” to a thousand generations.',
          'How does it feel to know God’s love for you is not based on how impressive you are?'),
        play('dt7-game', 'unscramble', 'Play: unscramble', { scrambleWords: ['CHOSEN', 'LOVED', 'FEWEST', 'OATH', 'FAITHFUL', 'MERCY', 'THOUSAND', 'COVENANT'] }),
        read('dt8-read', 8, null, 'Read Deuteronomy 8 — not by bread only',
          'God led Israel through the wilderness to humble them and teach them “that man doth not live by bread only, but by every word that proceedeth out of the mouth of the LORD.” Jesus quoted this when he was tempted. Moses warns that comfort can be more dangerous than hunger: when you are full and prosperous, remember “it is he that giveth thee power to get wealth.”',
          'Do you remember God more in hard times or in good times? Why do you think that is?'),
        play('dt8-game', 'fillblank', 'Play: fill in the blank'),
        summary('dt-shema-summary', 'Deuteronomy 6-8: The Big Picture',
          'At the center of Deuteronomy is the Shema: the LORD is one, and Israel is to love him with all their heart, soul, and might, and teach that love to their children in every part of life. Israel must stay separate from the gods of Canaan, not because they are better, but because God loved them and kept his promise. The wilderness taught them to depend on God’s word, not only on bread. In the land of plenty, they must not forget who gave it all.',
          'Jesus quoted these chapters more than once, both to name the greatest commandment and to resist temptation. They sit at the heart of his own faith.',
          'What would loving God with all your heart, soul, and strength look like in one specific part of your life?'),
        play('dt-shema-finale', 'crossword', 'Finale: crossword — Hear, O Israel', { crossword: CW.shema })
      ]
    },

    // ------------------------------------------------------------ Deuteronomy 9-11
    {
      id: 'dt-righteous',
      title: 'Not Because of Your Righteousness',
      range: 'Deuteronomy 9–11',
      color: 'brass',
      beats: [
        read('dt9-read', 9, null, 'Read Deuteronomy 9 — not for your righteousness',
          'Moses warns Israel not to think, “For my righteousness the LORD hath brought me in to possess this land.” They are a “stiffnecked people.” He reminds them of the golden calf, and of how he lay before the LORD forty days and nights praying for them. The land is a gift, given because of God’s promise and his judgment on the nations, not because Israel earned it.',
          'Is there any area where you secretly believe you have earned God’s blessing?'),
        play('dt9-game', 'wordsearch', 'Play: word search', words('Not by our righteousness', ['STIFFNECKED', 'CALF', 'FORTY', 'PRAYED', 'TABLES', 'HOREB', 'GIFT', 'ANAKIMS'])),
        read('dt10-read', 10, null, 'Read Deuteronomy 10 — what does the LORD require?',
          'God gives new tablets, and Moses asks, “what doth the LORD thy God require of thee, but to fear the LORD thy God, to walk in all his ways, and to love him, and to serve the LORD thy God with all thy heart.” God “loveth the stranger,” and so must Israel. He calls them to “circumcise therefore the foreskin of your heart,” a change on the inside, not just outward signs.',
          'What would it mean for God to change your heart, not just your behavior?'),
        play('dt10-game', 'versebuilder', 'Play: rebuild the verse'),
        read('dt11-read', 11, null, 'Read Deuteronomy 11 — a land that drinks the rain of heaven',
          'Egypt was watered by irrigation, but the promised land “drinketh water of the rain of heaven,” and it is a land “which the LORD thy God careth for.” Living there means daily dependence on God. Moses tells them to “lay up these my words in your heart” and sets before them a blessing and a curse, to be proclaimed on Mount Gerizim and Mount Ebal when they enter.',
          'Where in your life do you feel most dependent on God, like a land waiting for rain?'),
        play('dt11-game', 'unscramble', 'Play: unscramble', { scrambleWords: ['RAIN', 'HEAVEN', 'GERIZIM', 'EBAL', 'BLESSING', 'CURSE', 'HEART', 'CARETH'] }),
        summary('dt-righteous-summary', 'Deuteronomy 9-11: The Big Picture',
          'Moses warns Israel against pride: they are not receiving the land because they are righteous. He retells the golden calf and his own long intercession on their behalf. God renewed the covenant anyway, and asks simply that they fear him, walk in his ways, love him, and serve him with all their heart, with a heart changed from the inside. They must love the stranger as God does. The land ahead depends on rain from heaven, and they must choose between blessing and curse.',
          'Grace runs through these chapters. Israel’s history is full of failure, yet God keeps giving, and what he asks in return is love and a changed heart.',
          'How does knowing your blessings are a gift change the way you treat others?'),
        play('dt-righteous-finale', 'crossword', 'Finale: crossword — not by our righteousness', { crossword: CW.righteous })
      ]
    },

    // ------------------------------------------------------------ Deuteronomy 12-16
    {
      id: 'dt-worship',
      title: 'Worship, Generosity & Feasts',
      range: 'Deuteronomy 12–16',
      color: 'brass',
      beats: [
        read('dt12-read', 12, null, 'Read Deuteronomy 12 — the place God will choose',
          'When Israel enters the land, they must tear down the shrines of the old gods and bring their offerings to “the place which the LORD your God shall choose” to put his name there. Worship is not to be shaped by personal preference, “every man whatsoever is right in his own eyes.” It is joyful, too: they are to eat before the LORD and “rejoice in all that ye put your hand unto.”',
          'Do you shape your worship around what you like or around what God has asked? Where might you need to adjust?'),
        play('dt12-game', 'wordsearch', 'Play: word search', words('The place God chooses', ['ALTARS', 'GROVES', 'PLACE', 'NAME', 'TITHES', 'REJOICE', 'BLOOD', 'LEVITE'])),
        read('dt13-read', 13, null, 'Read Deuteronomy 13 — when a prophet leads astray',
          'If a prophet or dreamer gives a sign that comes true, but then says, “Let us go after other gods,” Israel must not listen. Even a close relative or friend who entices them to idolatry must not be followed. God may allow such tests “to know whether ye love the LORD your God with all your heart.” Signs and wonders are not the test of truth; faithfulness to God is.',
          'What voices in your life pull you away from God, even if they seem impressive or persuasive?'),
        play('dt13-game', 'versebuilder', 'Play: rebuild the verse'),
        read('dt14-read', 14, null, 'Read Deuteronomy 14 — a holy people, and a tithe to share',
          'Israel is “an holy people unto the LORD,” so they eat only clean animals. Then comes the tithe: a tenth of the harvest is eaten before the LORD with rejoicing, and every third year it is stored up in the towns for the Levite, the stranger, the fatherless, and the widow, “that the LORD thy God may bless thee.” Giving is meant to feed the people who have no other support.',
          'Who could your giving feed or support this month?'),
        play('dt14-game', 'unscramble', 'Play: unscramble', { scrambleWords: ['HOLY', 'TITHE', 'TENTH', 'FATHERLESS', 'WIDOW', 'STRANGER', 'LEVITE', 'GATES'] }),
        read('dt15-read', 15, null, 'Read Deuteronomy 15 — open your hand wide',
          'Every seven years, debts are released. Moses knows that people may refuse to lend as the seventh year approaches, so he warns against a hard heart. “Thou shalt open thine hand wide unto thy brother, to thy poor, and to thy needy.” A freed Hebrew servant must not be sent away empty but given generously, because “thou wast a bondman in the land of Egypt.”',
          'Is your hand open or closed toward the people in need around you?'),
        play('dt15-game', 'fillblank', 'Play: fill in the blank'),
        read('dt16-read', 16, null, 'Read Deuteronomy 16 — three feasts, and justice in the gates',
          'Three times a year Israel goes up to worship: Passover, the feast of weeks, and the feast of tabernacles. At these feasts the son, daughter, servant, Levite, stranger, orphan, and widow all rejoice together, and no one comes “empty.” Then Moses turns to judges: they must not take bribes, and “That which is altogether just shalt thou follow.” Worship and justice belong together.',
          'Who in your community might be left out of celebration, and how could you include them?'),
        play('dt16-game', 'wordsearch', 'Play: word search', words('The three feasts', ['PASSOVER', 'WEEKS', 'TABERNACLES', 'REJOICE', 'JUDGES', 'OFFICERS', 'GIFT', 'JUSTICE'])),
        summary('dt-worship-summary', 'Deuteronomy 12-16: The Big Picture',
          'Moses lays out how Israel will worship in the land. Old shrines must be torn down, and offerings brought to the place God chooses, with joy. False prophets must not be followed, however impressive their signs. As a holy people, Israel eats clean food and shares its tithe with Levites, strangers, orphans, and widows. Every seventh year debts are released, and the poor must be met with an open hand. Three great feasts gather everyone to rejoice, and judges must follow justice alone.',
          'Worship in Deuteronomy is never only about the sanctuary. It always reaches out to the poor, the widow, the orphan, and the stranger.',
          'How could your worship this week overflow into generosity toward someone in need?'),
        play('dt-worship-finale', 'crossword', 'Finale: crossword — worship and generosity', { crossword: CW.worship })
      ]
    },

    // ------------------------------------------------------------ Deuteronomy 17-20
    {
      id: 'dt-justice',
      title: 'Kings, Prophets & Justice',
      range: 'Deuteronomy 17–20',
      color: 'brass',
      beats: [
        read('dt17-read', 17, null, 'Read Deuteronomy 17 — a king who reads the law',
          'After laws about hard court cases, Moses anticipates that Israel will want a king. He must be one God chooses, from among their brothers. He must not multiply horses, wives, or silver and gold. Instead he must write his own copy of the law and “read therein all the days of his life,” so “that his heart be not lifted up above his brethren.” Even the king is under God’s word.',
          'What would it look like for you to read God’s word “all the days of your life”?'),
        play('dt17-game', 'unscramble', 'Play: unscramble', { scrambleWords: ['KING', 'THRONE', 'HORSES', 'WIVES', 'SILVER', 'COPY', 'LAW', 'BRETHREN'] }),
        read('dt18-read', 18, null, 'Read Deuteronomy 18 — a prophet like Moses',
          'The priests and Levites will live from the offerings, because the LORD is their inheritance. Israel must reject the occult practices of Canaan: divination, sorcery, and consulting the dead. Instead God promises, “The LORD thy God will raise up unto thee a Prophet from the midst of thee, of thy brethren, like unto me; unto him ye shall hearken.” The New Testament sees this fulfilled in Jesus.',
          'Where do you look for guidance about the future, and is God’s word first on that list?'),
        play('dt18-game', 'versebuilder', 'Play: rebuild the verse'),
        read('dt19-read', 19, null, 'Read Deuteronomy 19 — cities of refuge, and honest witnesses',
          'Three cities of refuge are set apart in the land so that someone who kills another person accidentally can flee there and be safe. A deliberate murderer, however, is not protected. Israel must not move a neighbour’s landmark, and a charge needs two or three witnesses. A false witness receives the punishment he intended for his neighbor. Justice protects the innocent and refuses to be manipulated.',
          'When you hear an accusation against someone, how careful are you to hear the whole story?'),
        play('dt19-game', 'wordsearch', 'Play: word search', words('Refuge and justice', ['REFUGE', 'CITIES', 'SLAYER', 'AVENGER', 'LANDMARK', 'WITNESSES', 'FALSE', 'INNOCENT'])),
        read('dt20-read', 20, null, 'Read Deuteronomy 20 — rules for war',
          'Before battle, the priest reminds the army, “the LORD your God is he that goeth with you, to fight for you.” Then officers send home anyone who has just built a house, planted a vineyard, or become engaged, and anyone who is fearful and fainthearted. Peace must be offered to distant cities first, and fruit trees must not be cut down in a siege. Even in war, there are limits.',
          'What fear do you need to hear God speak into, the way the priest spoke to the army?'),
        play('dt20-game', 'fillblank', 'Play: fill in the blank'),
        summary('dt-justice-summary', 'Deuteronomy 17-20: The Big Picture',
          'Moses describes leadership in Israel. Hard cases go to the priests and judge. A future king must not pile up horses, wives, or wealth, but must copy and read God’s law all his life. Priests and Levites have the LORD as their inheritance, and Israel must reject the occult, listening instead to a prophet like Moses whom God will raise up. Cities of refuge protect the innocent, and courts need honest witnesses. Even war is limited, with peace offered and fruit trees spared.',
          'Every leader in these chapters, king, priest, judge, and prophet, stands under God’s word. Power is meant to serve, not to rule for its own sake.',
          'If you have any influence over others, how could you use it more like the king described here?'),
        play('dt-justice-finale', 'crossword', 'Finale: crossword — kings, prophets, and justice', { crossword: CW.justice })
      ]
    },

    // ------------------------------------------------------------ Deuteronomy 21-26
    {
      id: 'dt-everyday',
      title: 'Laws for Everyday Life',
      range: 'Deuteronomy 21–26',
      color: 'brass',
      beats: [
        read('dt21-read', 21, null, 'Read Deuteronomy 21 — unsolved murders, family rights, and a hanged man',
          'When a murder goes unsolved, the nearest town’s elders must take responsibility before God. A captive woman taken as a wife must be given time to mourn and not be sold as a slave. A firstborn son keeps his rights even if his father loves another wife more. The chapter ends with the body of a hanged man, for “he that is hanged is accursed of God,” words Paul applies to Christ on the cross.',
          'What does it mean to you that Jesus took on the curse described here?'),
        play('dt21-game', 'unscramble', 'Play: unscramble', { scrambleWords: ['ELDERS', 'HEIFER', 'FIRSTBORN', 'CAPTIVE', 'STUBBORN', 'TREE', 'ACCURSED', 'INHERITANCE'] }),
        read('dt22-read', 22, null, 'Read Deuteronomy 22 — caring for what is your neighbor’s',
          'If you see your brother’s ox or sheep wandering, you “shalt in any case bring them again.” If you find something lost, you must hold it until he comes looking. Build a railing around your roof so no one falls, let a mother bird go free, and keep faith in marriage. Loving your neighbor means noticing their needs and taking responsibility for their safety.',
          'What is one way you could look out for a neighbor’s good this week, even in a small thing?'),
        play('dt22-game', 'wordsearch', 'Play: word search', words('Caring for your neighbour', ['CATTLE', 'SHEEP', 'LOST', 'BATTLEMENT', 'ROOF', 'NEST', 'BROTHER', 'GARMENT'])),
        read('dt23-read', 23, null, 'Read Deuteronomy 23 — who may enter, and a runaway servant',
          'This chapter covers who may join the assembly of the LORD, keeping the camp clean, and promises. One striking law: a servant who has escaped from his master must not be handed back. “He shall dwell with thee... where it liketh him best: thou shalt not oppress him.” Israel also must not charge interest to a brother, and must keep any vow they make. Free people must protect others’ freedom.',
          'Who in your world needs protection rather than to be sent back to a hard place?'),
        play('dt23-game', 'unscramble', 'Play: unscramble', { scrambleWords: ['ASSEMBLY', 'CAMP', 'SERVANT', 'ESCAPED', 'USURY', 'VOW', 'MOUTH', 'VINEYARD'] }),
        read('dt24-read', 24, null, 'Read Deuteronomy 24 — wages, pledges, and gleanings',
          'A newly married man stays home for a year to “cheer up his wife.” No one may take a millstone as a pledge, because that takes away a person’s living. A poor worker must be paid the same day, before the sun goes down. And when you harvest, leave the forgotten sheaf, the leftover olives, and the grapes “for the stranger, for the fatherless, and for the widow,” remembering that you were slaves in Egypt.',
          'What could you leave “at the edges” of your time or money for someone who needs it?'),
        play('dt24-game', 'fillblank', 'Play: fill in the blank'),
        read('dt25-read', 25, null, 'Read Deuteronomy 25 — limits on punishment, and honest weights',
          'Punishment must be limited, so “thy brother should seem vile unto thee” no longer. “Thou shalt not muzzle the ox when he treadeth out the corn,” a verse Paul later uses about paying workers. A brother should raise up a family for a brother who died childless. Weights and measures must be honest. And Israel is told to remember Amalek, who attacked the weak and weary at the back of the line.',
          'Where do you need to be honest in small things that no one else would notice?'),
        play('dt25-game', 'wordsearch', 'Play: word search', words('Honest dealings', ['STRIPES', 'TREADETH', 'MUZZLE', 'CORN', 'WEIGHTS', 'MEASURES', 'JUST', 'AMALEK'])),
        read('dt26-read', 26, null, 'Read Deuteronomy 26 — firstfruits, and a story to tell',
          'When Israel enters the land, each family brings the first of its harvest in a basket and tells the story: “A Syrian ready to perish was my father,” he went down to Egypt, became a nation, was oppressed, and the LORD brought us out “with a mighty hand.” Then they rejoice with the Levite and the stranger. Giving thanks means remembering where you came from.',
          'If you told your own story of God’s faithfulness in a few sentences, what would you say?'),
        play('dt26-game', 'versebuilder', 'Play: rebuild the verse'),
        summary('dt-everyday-summary', 'Deuteronomy 21-26: The Big Picture',
          'These chapters bring God’s law into ordinary life. Towns take responsibility for unsolved crimes, and family members are protected from unfair treatment. Neighbors return lost animals, build safe roofs, and protect runaway servants. Workers are paid the same day, the poor are never stripped of their living, and leftovers in the field are left for the stranger, the orphan, and the widow. Punishments are limited and weights are honest. Each family brings firstfruits and tells the story of rescue.',
          'Again and again the reason is the same: “thou wast a bondman in Egypt.” Remembering God’s rescue is supposed to make his people kind.',
          'How should remembering what God has rescued you from change how you treat people with less power?'),
        play('dt-everyday-finale', 'crossword', 'Finale: crossword — laws for everyday life', { crossword: CW.everyday })
      ]
    },

    // ------------------------------------------------------------ Deuteronomy 27-30
    {
      id: 'dt-chooselife',
      title: 'Choose Life',
      range: 'Deuteronomy 27–30',
      color: 'brass',
      beats: [
        read('dt27-read', 27, null, 'Read Deuteronomy 27 — stones on Ebal, and twelve curses',
          'When Israel crosses the Jordan, they are to set up great stones on Mount Ebal, plaster them, and write the law on them, and build an altar. Then the tribes stand on two mountains, and the Levites read twelve curses aloud, against secret idolatry, dishonoring parents, moving landmarks, misleading the blind, and perverting justice. After each one, “all the people shall say, Amen.”',
          'What would it mean to say “Amen” to God’s ways, not just in church, but with your whole life?'),
        play('dt27-game', 'unscramble', 'Play: unscramble', { scrambleWords: ['STONES', 'PLAISTER', 'EBAL', 'GERIZIM', 'ALTAR', 'CURSED', 'AMEN', 'LEVITES'] }),
        read('dt28-read', 28, null, 'Read Deuteronomy 28 — blessings and curses',
          'Moses lays out what obedience brings: blessing in the city and the field, on children and harvest, “the head, and not the tail.” Then come the curses of disobedience, long and terrible, ending in siege, scattering, and a return to Egypt. Later readers would see in this chapter the story of Israel’s exile. It is a sobering warning that turning from God has real consequences.',
          'Why do you think the warnings in this chapter are so much longer than the blessings?'),
        play('dt28-game', 'wordsearch', 'Play: word search', words('Blessings and curses', ['BLESSED', 'CURSED', 'CITY', 'FIELD', 'BASKET', 'HEAD', 'TAIL', 'SCATTER'])),
        read('dt29-read', 29, null, 'Read Deuteronomy 29 — a covenant renewed in Moab',
          'Moses gathers everyone, from leaders to the woodcutter and water carrier, to enter the covenant again. Through forty years, he says, “your clothes are not waxen old upon you.” He warns against a root of bitterness. The chapter ends with a humble truth: “The secret things belong unto the LORD our God: but those things which are revealed belong unto us and to our children.”',
          'What question do you need to leave with God, while being faithful in what he has already shown you?'),
        play('dt29-game', 'fillblank', 'Play: fill in the blank'),
        read('dt30-read', 30, null, 'Read Deuteronomy 30 — choose life',
          'Even if Israel is scattered, when they return to God with all their heart, he will gather them and “circumcise thine heart.” God’s command is not far off or out of reach: “the word is very nigh unto thee, in thy mouth, and in thy heart.” Then Moses gives his great appeal: “I have set before you life and death, blessing and cursing: therefore choose life.”',
          'What would choosing life look like for you this week, in one specific decision?'),
        play('dt30-game', 'versebuilder', 'Play: rebuild the verse'),
        summary('dt-chooselife-summary', 'Deuteronomy 27-30: The Big Picture',
          'Moses prepares Israel for the ceremony on Mounts Ebal and Gerizim, where the law will be written on stones and the people will say Amen to its curses. He lays out blessings for obedience and long, painful curses for rebellion, foreseeing even exile. In Moab the covenant is renewed with everyone present and with generations to come. Yet even exile is not the end: if Israel returns to God, he will gather them and change their hearts. The choice is set before them: choose life.',
          'Deuteronomy does not end with a threat but with an invitation. God’s word is near, and his people are urged to choose life by loving him and holding fast to him.',
          'What choice is in front of you right now where you need to “choose life”?'),
        play('dt-chooselife-finale', 'crossword', 'Finale: crossword — choose life', { crossword: CW.chooselife })
      ]
    },

    // ------------------------------------------------------------ Deuteronomy 31-34
    {
      id: 'dt-farewell',
      title: 'Moses’s Farewell',
      range: 'Deuteronomy 31–34',
      color: 'game',
      beats: [
        read('dt31-read', 31, null, 'Read Deuteronomy 31 — be strong and of a good courage',
          'Moses is one hundred and twenty and cannot lead them across the Jordan. He tells the people, and then Joshua in front of everyone, “Be strong and of a good courage... he will not fail thee, nor forsake thee.” He writes the law and commands it to be read to all Israel every seven years. God warns that Israel will turn away, and gives Moses a song to be a witness against them.',
          'What fear do you need to hear God answer with, “I will not fail thee, nor forsake thee”?'),
        play('dt31-game', 'fillblank', 'Play: fill in the blank'),
        read('dt32-read', 32, null, 'Read Deuteronomy 32 — the song of Moses',
          'Moses sings a long song for Israel to remember. “He is the Rock, his work is perfect.” God found Israel in a desert and cared for them “as an eagle stirreth up her nest.” But Israel grew fat and forsook the Rock. The song warns of judgment, but ends with God avenging his servants and being merciful to his land and people. Then God tells Moses to climb Mount Nebo to see the land and die.',
          'When has God stirred up your “nest” in a way that helped you grow?'),
        play('dt32-game', 'wordsearch', 'Play: word search', words('The song of Moses', ['ROCK', 'PERFECT', 'EAGLE', 'NEST', 'WINGS', 'JESHURUN', 'NEBO', 'SONG'])),
        read('dt33-read', 33, null, 'Read Deuteronomy 33 — Moses blesses the tribes',
          'Like Jacob before him, Moses blesses the tribes one by one. Benjamin is “the beloved of the LORD” who “shall dwell in safety by him.” Asher’s strength will last as long as his days. Then Moses ends with a word for everyone: “The eternal God is thy refuge, and underneath are the everlasting arms.” His last public words are not warnings but blessing and comfort.',
          'What does it mean to you that “underneath are the everlasting arms”?'),
        play('dt33-game', 'unscramble', 'Play: unscramble', { scrambleWords: ['BLESSING', 'REFUGE', 'ETERNAL', 'ARMS', 'BENJAMIN', 'ASHER', 'JOSEPH', 'BELOVED'] }),
        read('dt34-read', 34, null, 'Read Deuteronomy 34 — Moses dies on Mount Nebo',
          'Moses climbs Nebo to the top of Pisgah, and God shows him the whole land. Then Moses dies there, and God buries him, “but no man knoweth of his sepulchre unto this day.” He was a hundred and twenty, and “his eye was not dim, nor his natural force abated.” Joshua takes over, full of the spirit of wisdom. There never arose a prophet like Moses, “whom the LORD knew face to face.”',
          'What do you want to be remembered for when your journey is over?'),
        play('dt34-game', 'memorymatch', 'Play: memory match — what goes together', { pairs: [['The Shema', 'Hear, O Israel'], ['Mount Nebo', 'Where Moses died'], ['Joshua', 'Be strong and of good courage'], ['Mount Ebal', 'The curses'], ['Mount Gerizim', 'The blessings'], ['The Rock', 'His work is perfect'], ['Everlasting arms', 'Underneath us'], ['Choose life', 'Life and death set before you']] }),
        summary('dt-farewell-summary', 'Deuteronomy 31-34: The Big Picture',
          'At a hundred and twenty, Moses hands leadership to Joshua with the words “be strong and of a good courage,” and promises that God will never forsake them. He writes down the law to be read every seven years and teaches Israel a song about God the Rock who carried them like an eagle. He blesses each tribe and reminds them that the eternal God is their refuge. Then he climbs Mount Nebo, sees the land, and dies. God himself buries him, and Joshua leads on.',
          'The five books of Moses end with the promised land in sight but not yet entered. Moses, the great leader, does not get to finish the journey, but God’s promise goes on without him.',
          'Looking back over the five books of Moses, from Creation to the Jordan, what has surprised you most about God?'),
        play('dt-farewell-finale', 'crossword', 'Finale: crossword — Moses’s farewell', { crossword: CW.farewell })
      ]
    }

  );
})();
