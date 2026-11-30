// js/arcs/02-exodus.js
// Story arcs for the book of Exodus: Israel in slavery, the burning bush, the plagues,
// the Passover and the Red Sea, the wilderness, Sinai and the law, the tabernacle, the
// golden calf, and the glory of the LORD filling the tent. Same shape as the arcs in
// js/arcs/01-genesis.js (see the comment at the top of js/story-data.js for every field),
// added to STORY_ARCS in reading order right after Genesis.
//
// Each arc is: readings with a devotional, a game after each reading, a "Big Picture"
// recap, and a crossword finale. Long chapters are split by verse range; every chapter
// of Exodus (1-40) has a reading stop, because the arc tests don't allow skipped chapters.
// Games used here are the ones that are fully built; the arcade games still marked
// "In the works" (like Exodus Escape) are not wired in.
//
// Shortcuts used below (they produce ordinary beat objects):
//   read(id, chapter, verses, label, reflection, question)
//       verses: null for the whole chapter, [from, to], or [from, to, true] for the
//       last stop of a split chapter (the one that marks the chapter read).
//   play(id, gameId, label, extra)         a game stop; extra holds wordSet etc.
//   summary(id, label, recap, reflection, question)
//
// The arcs are added in two STORY_ARCS.push(...) blocks (Exodus 1-30, then 31-40) only
// because they were written in two passes; it makes no difference to the app.
(function () {
  const BOOK = 'Exodus';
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

  // Crossword layouts for each arc's finale. row/col place each word on a grid;
  // every word crosses at least one other (tests/unit/arcs.test.js checks this).
  const CW = {
    slavery: [
      { word: 'BULRUSHES', clue: 'What the baby’s little ark was made of', row: 2, col: 0, dir: 'across' },
      { word: 'SISTER', clue: 'She stood afar off to see what would happen to the baby', row: 0, col: 5, dir: 'down' },
      { word: 'MOSES', clue: 'His name means “Because I drew him out of the water”', row: 4, col: 2, dir: 'across' },
      { word: 'MIDIAN', clue: 'The land Moses fled to, where a priest had seven daughters', row: 4, col: 2, dir: 'down' },
      { word: 'SHIPHRAH', clue: 'One of the two midwives who feared God and let the boys live', row: 2, col: 8, dir: 'down' },
      { word: 'GERSHOM', clue: 'Moses’s son, whose name recalls being “a stranger in a strange land”', row: 0, col: 2, dir: 'across' },
      { word: 'PHARAOH', clue: 'The king of Egypt who tried to destroy the Hebrew baby boys', row: 8, col: 0, dir: 'across' },
      { word: 'BRICK', clue: 'What the Hebrews were forced to make, along with mortar', row: 2, col: 0, dir: 'down' }
    ],
    bush: [
      { word: 'ELOQUENT', clue: 'Moses said, “I am not ___,” and called himself slow of speech', row: 6, col: 0, dir: 'across' },
      { word: 'SERPENT', clue: 'What the rod became when Moses threw it down', row: 0, col: 7, dir: 'down' },
      { word: 'LEPROUS', clue: 'Moses’s hand turned “___ as snow” when he took it from his bosom', row: 0, col: 1, dir: 'across' },
      { word: 'AARON', clue: 'The brother who “can speak well”', row: 3, col: 2, dir: 'down' },
      { word: 'BUSH', clue: 'It burned with fire, yet was not consumed', row: 5, col: 4, dir: 'down' },
      { word: 'ROD', clue: 'What was in Moses’s hand until it became a serpent', row: 0, col: 4, dir: 'down' },
      { word: 'HOREB', clue: 'The mountain of God where Moses saw the burning bush', row: 3, col: 0, dir: 'down' },
      { word: 'SHOES', clue: 'Moses was told to take these off, for the ground was holy', row: 8, col: 3, dir: 'across' }
    ],
    pharaoh: [
      { word: 'TASKMASTERS', clue: 'The Egyptian overseers who drove the Hebrew workers', row: 8, col: 0, dir: 'across' },
      { word: 'MAGICIANS', clue: 'Pharaoh’s wise men, who copied the serpent sign', row: 0, col: 6, dir: 'down' },
      { word: 'EIGHTY', clue: 'Moses’s age when he spoke to Pharaoh (“fourscore” in the KJV)', row: 2, col: 4, dir: 'across' },
      { word: 'BRICKS', clue: 'The daily number Pharaoh refused to lower', row: 3, col: 10, dir: 'down' },
      { word: 'REDEEM', clue: 'God promised, “I will ___ you with a stretched out arm”', row: 1, col: 4, dir: 'down' },
      { word: 'LEVI', clue: 'The tribe of Moses and Aaron', row: 5, col: 3, dir: 'across' },
      { word: 'BLOOD', clue: 'What the water of the Nile turned into', row: 3, col: 0, dir: 'across' },
      { word: 'STRAW', clue: 'Pharaoh stopped supplying this for making brick', row: 1, col: 8, dir: 'down' }
    ],
    plagues: [
      { word: 'FIRSTBORN', clue: 'The final plague was announced against all of these in Egypt', row: 4, col: 0, dir: 'across' },
      { word: 'DARKNESS', clue: 'A plague “which may be felt,” lasting three days', row: 0, col: 8, dir: 'down' },
      { word: 'GOSHEN', clue: 'The land where Israel lived, spared from the flies and the hail', row: 2, col: 3, dir: 'down' },
      { word: 'LICE', clue: 'The magicians could not copy this plague and said, “the finger of God”', row: 6, col: 0, dir: 'across' },
      { word: 'HAIL', clue: 'It came mingled with fire and struck every herb of the field', row: 1, col: 7, dir: 'across' },
      { word: 'LOCUSTS', clue: 'They covered the face of the whole earth and ate every green thing', row: 1, col: 10, dir: 'down' },
      { word: 'BOILS', clue: 'Breaking forth with blains on man and beast', row: 3, col: 6, dir: 'down' },
      { word: 'FROGS', clue: 'They filled the houses, even the ovens and kneadingtroughs', row: 2, col: 0, dir: 'across' }
    ],
    passover: [
      { word: 'UNLEAVENED', clue: 'Bread without yeast, eaten for seven days', row: 4, col: 0, dir: 'across' },
      { word: 'BLOOD', clue: 'Struck on the two side posts and the upper door post', row: 3, col: 2, dir: 'down' },
      { word: 'PILLAR', clue: 'The LORD went before them by day in a ___ of a cloud', row: 0, col: 4, dir: 'down' },
      { word: 'SUCCOTH', clue: 'The first stop after Israel journeyed from Rameses', row: 3, col: 0, dir: 'down' },
      { word: 'LAMB', clue: 'Each household took one “without blemish”', row: 2, col: 4, dir: 'across' },
      { word: 'JOSEPH', clue: 'Moses took this man’s bones with him', row: 0, col: 0, dir: 'across' },
      { word: 'HYSSOP', clue: 'A bunch of this plant was dipped in the blood', row: 9, col: 0, dir: 'across' },
      { word: 'MIDNIGHT', clue: 'When the LORD struck down the firstborn in Egypt', row: 2, col: 9, dir: 'down' }
    ],
    redsea: [
      { word: 'SALVATION', clue: '“The LORD is my strength and song, and he is become my ___”', row: 8, col: 0, dir: 'across' },
      { word: 'MIRIAM', clue: 'The prophetess, Aaron’s sister, who led the women in dance', row: 4, col: 1, dir: 'down' },
      { word: 'MARAH', clue: 'The place where the water was bitter', row: 5, col: 4, dir: 'down' },
      { word: 'HORSEMEN', clue: 'Pharaoh’s ___ and chariots followed Israel into the sea', row: 1, col: 8, dir: 'down' },
      { word: 'WALL', clue: 'The waters were this to Israel on the right hand and on the left', row: 6, col: 3, dir: 'across' },
      { word: 'TIMBREL', clue: 'The hand drum Miriam took in her hand', row: 0, col: 6, dir: 'down' },
      { word: 'ELIM', clue: 'Twelve wells and seventy palm trees were found here', row: 2, col: 3, dir: 'across' },
      { word: 'CHARIOTS', clue: 'Pharaoh took six hundred chosen ones and chased Israel', row: 0, col: 0, dir: 'across' }
    ],
    wilderness: [
      { word: 'SABBATH', clue: 'On the sixth day they gathered twice as much for this day of rest', row: 3, col: 3, dir: 'across' },
      { word: 'QUAIL', clue: 'Birds that covered the camp in the evening', row: 1, col: 7, dir: 'down' },
      { word: 'JETHRO', clue: 'Moses’s father in law, who told him to share the load', row: 0, col: 9, dir: 'down' },
      { word: 'AMALEK', clue: 'The people who fought Israel at Rephidim', row: 1, col: 4, dir: 'down' },
      { word: 'MANNA', clue: 'The bread from heaven that appeared with the dew', row: 1, col: 0, dir: 'across' },
      { word: 'ROCK', clue: 'Moses struck this at Horeb and water came out', row: 6, col: 1, dir: 'across' },
      { word: 'OMER', clue: 'The measure of manna gathered for each person', row: 0, col: 0, dir: 'down' },
      { word: 'HUR', clue: 'He and Aaron held up Moses’s hands', row: 4, col: 1, dir: 'down' }
    ],
    sinai: [
      { word: 'TREASURE', clue: 'A “peculiar ___” above all people', row: 6, col: 1, dir: 'across' },
      { word: 'TRUMPET', clue: 'A loud one sounded from the mountain', row: 4, col: 6, dir: 'down' },
      { word: 'EAGLES', clue: 'God said he carried Israel on these “wings”', row: 9, col: 2, dir: 'across' },
      { word: 'BONDAGE', clue: 'God brought Israel out of the house of ___', row: 0, col: 3, dir: 'down' },
      { word: 'COVET', clue: 'You shall not ___ your neighbour’s house', row: 3, col: 8, dir: 'down' },
      { word: 'HONOUR', clue: 'The fifth commandment: “___ thy father and thy mother”', row: 2, col: 1, dir: 'across' },
      { word: 'SABBATH', clue: 'Remember this day, to keep it holy', row: 0, col: 1, dir: 'across' },
      { word: 'SINAI', clue: 'The mountain where the LORD came down in thick cloud and fire', row: 4, col: 0, dir: 'across' }
    ],
    lawcov: [
      { word: 'STRANGER', clue: 'Do not oppress one, for you were strangers in Egypt', row: 6, col: 0, dir: 'across' },
      { word: 'JOSHUA', clue: 'Moses’s minister, who went up the mountain with him', row: 1, col: 3, dir: 'down' },
      { word: 'BLOOD', clue: 'Moses sprinkled it on the people: “the blood of the covenant”', row: 2, col: 1, dir: 'across' },
      { word: 'WITNESS', clue: 'Do not be an unrighteous one', row: 4, col: 1, dir: 'down' },
      { word: 'ELDERS', clue: 'Seventy of these saw the God of Israel and ate and drank', row: 8, col: 1, dir: 'across' },
      { word: 'SAPPHIRE', clue: 'The paved work under God’s feet looked like this stone', row: 0, col: 7, dir: 'down' },
      { word: 'SERVANT', clue: 'A Hebrew one served six years and went out free in the seventh', row: 10, col: 1, dir: 'across' },
      { word: 'WIDOW', clue: 'You shall not afflict her or the fatherless', row: 0, col: 5, dir: 'down' }
    ],
    tabernacle: [
      { word: 'SANCTUARY', clue: 'Israel was to make one so that God could dwell among them', row: 5, col: 0, dir: 'across' },
      { word: 'MERCYSEAT', clue: 'The lid of the ark, where God said he would meet with Moses', row: 0, col: 0, dir: 'down' },
      { word: 'CHERUBIM', clue: 'Two golden figures with outstretched wings covered the mercy seat', row: 1, col: 5, dir: 'down' },
      { word: 'OIL', clue: 'Pure olive ___ kept the lamp burning always', row: 7, col: 4, dir: 'across' },
      { word: 'SHITTIM', clue: 'The kind of wood used for the ark and the table', row: 2, col: 4, dir: 'across' },
      { word: 'LAMPSTAND', clue: 'A stand of beaten gold with seven lamps', row: 0, col: 10, dir: 'down' },
      { word: 'ARK', clue: 'The gold-covered chest that held the testimony', row: 4, col: 7, dir: 'down' },
      { word: 'VEIL', clue: 'It divided the holy place from the most holy place', row: 0, col: 7, dir: 'across' }
    ],
    priests: [
      { word: 'POMEGRANATES', clue: 'They alternated with golden bells on the hem of the robe', row: 8, col: 0, dir: 'across' },
      { word: 'HOLINESS', clue: 'The gold plate on the turban read “___ to the LORD”', row: 1, col: 11, dir: 'down' },
      { word: 'EPHOD', clue: 'The priest’s garment of gold, blue, purple and scarlet', row: 2, col: 8, dir: 'across' },
      { word: 'BREASTPLATE', clue: 'It held twelve stones, one for each tribe, over Aaron’s heart', row: 6, col: 1, dir: 'across' },
      { word: 'INCENSE', clue: 'Burned on the golden altar every morning and evening', row: 0, col: 3, dir: 'down' },
      { word: 'SHEKEL', clue: 'Half of one was the atonement offering from each person', row: 3, col: 1, dir: 'across' },
      { word: 'ONYX', clue: 'Two of these stones on the shoulders were engraved with the tribes’ names', row: 1, col: 2, dir: 'across' },
      { word: 'URIM', clue: 'It was put in the breastplate along with Thummim', row: 4, col: 9, dir: 'across' }
    ],
    calf: [
      { word: 'BEZALEEL', clue: 'The craftsman God filled with his spirit to build the tabernacle', row: 1, col: 0, dir: 'across' },
      { word: 'EARRINGS', clue: 'The people broke off their golden ___ and gave them to Aaron', row: 1, col: 5, dir: 'down' },
      { word: 'CALF', clue: 'Aaron shaped one from the people’s gold', row: 0, col: 3, dir: 'down' },
      { word: 'GLORY', clue: 'Moses asked God, “Shew me thy ___”', row: 0, col: 7, dir: 'down' },
      { word: 'MERCIFUL', clue: 'The LORD proclaimed himself “___ and gracious, longsuffering”', row: 0, col: 1, dir: 'down' },
      { word: 'PRESENCE', clue: '“My ___ shall go with thee, and I will give thee rest”', row: 8, col: 2, dir: 'across' },
      { word: 'TABLETS', clue: 'Moses broke them at the foot of the mountain', row: 4, col: 9, dir: 'down' },
      { word: 'LEVITES', clue: 'The tribe that gathered to Moses when he asked who was on the LORD’s side', row: 10, col: 3, dir: 'across' }
    ],
    glory: [
      { word: 'TABERNACLE', clue: 'Moses set it up on the first day of the first month', row: 0, col: 0, dir: 'across' },
      { word: 'AHOLIAB', clue: 'He worked beside Bezaleel as a skilled craftsman', row: 0, col: 6, dir: 'down' },
      { word: 'WILLING', clue: 'Offerings came from every ___ heart', row: 4, col: 2, dir: 'across' },
      { word: 'CLOUD', clue: 'It covered the tent, and Moses could not enter', row: 2, col: 4, dir: 'across' },
      { word: 'MIRRORS', clue: 'The women’s bronze ___ were used to make the basin', row: 3, col: 3, dir: 'down' },
      { word: 'FIRE', clue: 'By night it was on the tabernacle in the sight of all Israel', row: 8, col: 1, dir: 'across' },
      { word: 'GLORY', clue: 'The ___ of the LORD filled the tabernacle', row: 6, col: 0, dir: 'across' },
      { word: 'ENOUGH', clue: 'The workmen said the people had brought more than ___', row: 2, col: 0, dir: 'down' }
    ]
  };

  // ============================================================ Exodus 1-30
  STORY_ARCS.push(

    // ------------------------------------------------------------ Exodus 1-2
    {
      id: 'ex-slavery',
      title: 'Slaves in Egypt & the Baby in the Basket',
      range: 'Exodus 1–2',
      color: 'brass',
      beats: [
        read('ex1-read', 1, null, 'Read Exodus 1 — a new king, and midwives who feared God',
          'Joseph’s family has grown into a nation, but a new king “which knew not Joseph” treats that growth as a threat and works the Hebrews hard. The more they are oppressed, the more they multiply. Meanwhile two midwives, Shiphrah and Puah, quietly refuse to kill the baby boys, because they “feared God.”',
          'Where might fear of God ask you to quietly refuse to go along with something everyone else accepts?'),
        play('ex1-game', 'wordsearch', 'Play: word search', words('Slaves in Egypt', ['PHARAOH', 'HEBREWS', 'BRICKS', 'MIDWIVES', 'SHIPHRAH', 'PUAH', 'EGYPT', 'NILE'])),
        read('ex2a-read', 2, [1, 10], 'Read Exodus 2:1-10 — a baby in a basket, and a princess’s pity',
          'A Levite mother hides her baby for three months, then sets him afloat in a little ark among the reeds while his sister watches from a distance. Pharaoh’s own daughter finds him, takes pity, and pays the baby’s mother to nurse him. The child Pharaoh wanted dead grows up in Pharaoh’s house. God’s rescue arrives through a basket, a sister, and a princess’s compassion.',
          'What small, ordinary act of faithfulness might God be using in your life right now without your noticing?'),
        play('ex2a-game', 'unscramble', 'Play: unscramble', { scrambleWords: ['ARK', 'BULRUSHES', 'PITCH', 'RIVER', 'SISTER', 'NURSE', 'MOSES', 'DAUGHTER'] }),
        read('ex2b-read', 2, [11, 25, true], 'Read Exodus 2:11-25 — Moses flees to Midian, and God remembers',
          'Moses sees an Egyptian beating a Hebrew and kills him, then learns the deed is known and flees to Midian. There he defends seven sisters at a well, marries Zipporah, and becomes a shepherd. Back in Egypt, Israel groans under slavery, and the chapter ends with a quiet turn: “God heard their groaning, and God remembered his covenant.” He had not forgotten them.',
          'When have your own attempts to fix something in your own strength made things harder? What did God do next?'),
        play('ex2b-game', 'fillblank', 'Play: fill in the blank'),
        summary('ex-slavery-summary', 'Exodus 1-2: The Big Picture',
          'Exodus picks up where Genesis ended: Jacob’s family has become a nation in Egypt, and a new king no longer remembers Joseph. The Hebrews are enslaved, their baby boys are targeted, and two midwives who fear God refuse to obey. A Hebrew baby floats down the Nile in a basket and is raised in Pharaoh’s own house. Grown, Moses tries to take matters into his own hands, fails, and flees to Midian. The arc closes with the sentence everything turns on: God heard their groaning, and remembered his covenant.',
          'Two chapters, and no miracle yet: just a baby, a basket, some midwives, and a man who runs away. But God is already at work in all of it, and he has not forgotten his promise to Abraham, Isaac, and Jacob.',
          'Looking at Exodus 1-2, where do you see God quietly at work before anything dramatic happens?'),
        play('ex-slavery-finale', 'crossword', 'Finale: crossword — Slaves in Egypt', { crossword: CW.slavery })
      ]
    },

    // ------------------------------------------------------------ Exodus 3-4
    {
      id: 'ex-bush',
      title: 'The Burning Bush',
      range: 'Exodus 3–4',
      color: 'brass',
      beats: [
        read('ex3-read', 3, null, 'Read Exodus 3 — the burning bush, and the name I AM',
          'While tending sheep at Horeb, Moses sees a bush that burns without burning up. God calls him by name, tells him to take off his shoes because the ground is holy, and says he has seen his people’s misery and is “come down to deliver them.” When Moses asks, “Who am I?” God doesn’t list Moses’s credentials. He answers, “Certainly I will be with thee.”',
          'What is the “Who am I?” you keep bringing to God, and how might his “I will be with thee” answer it?'),
        play('ex3-game', 'wordsearch', 'Play: word search', words('The burning bush', ['MOSES', 'HOREB', 'BUSH', 'FLAME', 'HOLY', 'SHOES', 'JETHRO', 'DELIVER'])),
        read('ex4a-read', 4, [1, 17], 'Read Exodus 4:1-17 — signs, excuses, and Aaron',
          'Moses still protests: they won’t believe me, I’m not eloquent, please send someone else. God answers each objection with a sign or a promise, including “I will be with thy mouth.” When Moses finally asks him to send anyone but himself, God’s anger burns, yet he provides: Aaron will speak for him. God meets reluctance with both honesty and provision.',
          'What excuse do you tend to reach for when God asks something hard of you, and what fear sits underneath it?'),
        play('ex4a-game', 'unscramble', 'Play: unscramble', { scrambleWords: ['STAFF', 'SERPENT', 'LEPROUS', 'AARON', 'SIGNS', 'MOUTH', 'ELOQUENT', 'EXCUSES'] }),
        read('ex4b-read', 4, [18, 31, true], 'Read Exodus 4:18-31 — back to Egypt, and a people who believe',
          'Moses asks Jethro’s leave and heads back with his family. God calls Israel “my son, even my firstborn” and warns that Pharaoh’s heart will be hard. A strange, sobering night scene shows that even the man God is sending cannot treat God’s covenant lightly. Aaron meets Moses at the mountain, the elders gather, and when the people hear that God has seen their affliction, they “bowed their heads and worshipped.”',
          'How would your week change if you took God’s smallest instructions as seriously as his biggest ones?'),
        play('ex4b-game', 'versebuilder', 'Play: rebuild the verse'),
        summary('ex-bush-summary', 'Exodus 3-4: The Big Picture',
          'At Horeb, God meets a shepherd in a bush that burns but is not consumed. He announces that he has seen his people’s suffering and is coming down to rescue them, and he sends Moses, a man with every excuse, to go. God answers “Who am I?” with “I will be with thee,” gives Moses signs, and provides Aaron as a helper. Back in Egypt, the elders and the people believe, bow their heads, and worship. The rescue has not happened yet, but the God who sees has sent someone to act.',
          'God’s call never depends on how capable the person feels. Moses’s excuses are answered again and again with the same thing: God’s own presence and provision.',
          'What is God asking of you that you have been answering with “Who am I?” instead of trusting his “I will be with thee”?'),
        play('ex-bush-finale', 'crossword', 'Finale: crossword — the burning bush', { crossword: CW.bush })
      ]
    },

    // ------------------------------------------------------------ Exodus 5-7
    {
      id: 'ex-pharaoh',
      title: 'Let My People Go',
      range: 'Exodus 5–7',
      color: 'brass',
      beats: [
        read('ex5-read', 5, null, 'Read Exodus 5 — “Let my people go,” and then worse work',
          'Moses and Aaron ask Pharaoh to let Israel go worship, and Pharaoh answers, “Who is the LORD, that I should obey his voice?” He makes the work harder by refusing to supply straw while demanding the same number of bricks. Israel’s officers are beaten, and Moses complains to God that his obedience has only made things worse. Sometimes the first result of faithfulness is more pressure, not less.',
          'When obedience makes things harder before it makes them better, how do you handle the “Why, Lord?” that rises up inside you?'),
        play('ex5-game', 'wordsearch', 'Play: word search', words('Bricks without straw', ['PHARAOH', 'STRAW', 'BRICKS', 'TASKMASTERS', 'OFFICERS', 'HEBREWS', 'AARON', 'MOSES'])),
        read('ex6-read', 6, null, 'Read Exodus 6 — “I am the LORD,” and a promise in four parts',
          'Moses is discouraged, and the people are too crushed to listen. God answers with a promise that repeats “I will”: I will bring you out, rid you of bondage, redeem you, and take you for my people. He grounds it in his name: “I am the LORD.” A family record of Levi, Moses, and Aaron follows, a reminder that this rescue is carried out by real people from a real family.',
          'What promise of God do you most need to hold onto when you are too weary to feel it?'),
        play('ex6-game', 'fillblank', 'Play: fill in the blank'),
        read('ex7-read', 7, null, 'Read Exodus 7 — the rod becomes a serpent, and the Nile turns to blood',
          'Moses is eighty and Aaron eighty-three when they stand before Pharaoh. Aaron’s rod becomes a serpent, and Pharaoh’s magicians copy it, but Aaron’s serpent swallows theirs. Pharaoh stays hard-hearted. Then comes the first plague: the Nile turns to blood. God says the point is that “the Egyptians shall know that I am the LORD.” Stubbornness can look at a clear sign and still refuse it.',
          'Where do you see stubbornness, in the world or in yourself, that keeps refusing what is plainly in front of it?'),
        play('ex7-game', 'unscramble', 'Play: unscramble', { scrambleWords: ['SERPENT', 'MAGICIANS', 'NILE', 'BLOOD', 'FOURSCORE', 'HEART', 'HARDENED', 'SIGN'] }),
        summary('ex-pharaoh-summary', 'Exodus 5-7: The Big Picture',
          'Moses and Aaron deliver God’s demand, and Pharaoh answers with contempt and heavier labor. Israel’s officers are beaten, and Moses brings his complaint to God. God does not rebuke the honesty; he restates his plan in a fourfold promise to bring Israel out, deliver them, redeem them, and take them as his people. Back before Pharaoh, a rod becomes a serpent and the Nile turns to blood, and the contest between the God of Israel and the power of Egypt begins in earnest.',
          'Notice that Moses brings his raw complaint straight to God and is answered with a promise, not a scolding. God can handle honest questions.',
          'What honest complaint do you need to bring to God instead of carrying it alone?'),
        play('ex-pharaoh-finale', 'crossword', 'Finale: crossword — Let my people go', { crossword: CW.pharaoh })
      ]
    },

    // ------------------------------------------------------------ Exodus 8-11
    {
      id: 'ex-plagues',
      title: 'The Plagues of Egypt',
      range: 'Exodus 8–11',
      color: 'brass',
      beats: [
        read('ex8-read', 8, null, 'Read Exodus 8 — frogs, lice, and flies',
          'Frogs fill every house, and Pharaoh begs Moses to pray for relief, promising to let Israel go. When the frogs die, he changes his mind. The lice come next, and the magicians admit, “This is the finger of God.” With the flies, God separates Goshen from the rest of Egypt. Pharaoh keeps bargaining, offering partial compromises, and each time relief arrives, his heart hardens again.',
          'What is your own version of Pharaoh’s “tomorrow,” a change you keep promising and postponing?'),
        play('ex8-game', 'wordsearch', 'Play: word search', words('Frogs, lice and flies', ['FROGS', 'LICE', 'FLIES', 'GOSHEN', 'MAGICIANS', 'FINGER', 'DUST', 'PHARAOH'])),
        read('ex9-read', 9, null, 'Read Exodus 9 — livestock, boils, and hail',
          'Three more plagues: the livestock of Egypt die while Israel’s are untouched, boils break out on man and beast, and a violent hailstorm strikes the land. Some of Pharaoh’s servants take God’s warning seriously and bring their animals in. Pharaoh says, “I have sinned this time,” yet when the hail stops he sins yet more. Real repentance changes direction; regret about consequences does not.',
          'What is the difference between being sorry about consequences and truly turning around?'),
        play('ex9-game', 'fillblank', 'Play: fill in the blank'),
        read('ex10-read', 10, null, 'Read Exodus 10 — locusts, and a darkness that can be felt',
          'Pharaoh’s own servants ask, “Knowest thou not yet that Egypt is destroyed?” Locusts strip what the hail left, and Pharaoh again confesses and again relents. Then comes a darkness “which may be felt” that lasts three days, while “all the children of Israel had light in their dwellings.” Pharaoh orders Moses out and says he will never see his face again.',
          'Where do you need God’s light right now, in a place where everything around you feels dark?'),
        play('ex10-game', 'unscramble', 'Play: unscramble', { scrambleWords: ['LOCUSTS', 'DARKNESS', 'LIGHT', 'PHARAOH', 'SERVANTS', 'GOSHEN', 'EGYPT', 'THREE'] }),
        read('ex11-read', 11, null, 'Read Exodus 11 — the last plague announced',
          'God tells Moses that one more plague will make Pharaoh let Israel go. At midnight every firstborn in Egypt will die, and there will be a great cry such as never was before, but among Israel not even a dog will move its tongue, so that all will know the LORD puts “a difference” between Egypt and Israel. It is a weighty, sobering chapter, and Moses leaves Pharaoh in great anger.',
          'How do you hold together God’s justice and his mercy when you read a chapter like this?'),
        play('ex11-game', 'versebuilder', 'Play: rebuild the verse'),
        summary('ex-plagues-summary', 'Exodus 8-11: The Big Picture',
          'After the Nile turned to blood, the plagues keep coming: frogs, lice, flies, livestock, boils, hail, locusts, and darkness, with a tenth announced at the end. Each one confronts something Egypt trusted, and each shows God setting his people apart. Pharaoh bargains, confesses, and relents, but only while the pressure lasts. By chapter 11 the final plague is announced, and every firstborn in the land is at stake. The question was never whether God could free Israel, but whether Pharaoh would stop resisting.',
          'Pharaoh keeps saying the right words when the pressure is on and changing nothing when it lifts. The plagues are a long picture of what hardness of heart looks like, and of how patient God is.',
          'What would it look like for your “sorry” to last past the moment the pressure is gone?'),
        play('ex-plagues-finale', 'crossword', 'Finale: crossword — the plagues of Egypt', { crossword: CW.plagues })
      ]
    },

    // ------------------------------------------------------------ Exodus 12-13
    {
      id: 'ex-passover',
      title: 'The Passover & the Exodus',
      range: 'Exodus 12–13',
      color: 'brass',
      beats: [
        read('ex12a-read', 12, [1, 28], 'Read Exodus 12:1-28 — the lamb, the blood, and the Passover',
          'God makes this month the start of Israel’s year. Each household takes a lamb without blemish, kills it in the evening, and puts its blood on the doorposts: “When I see the blood, I will pass over you.” They eat in haste, dressed to leave, and are told to keep the day as a memorial, so that when their children ask, “What mean ye by this service?” the story is told. The people bow and worship.',
          'What practices or stories help you and the people around you remember what God has done?'),
        play('ex12a-game', 'fillblank', 'Play: fill in the blank'),
        read('ex12b-read', 12, [29, 51, true], 'Read Exodus 12:29-51 — midnight, and Israel goes out',
          'At midnight the LORD strikes the firstborn of Egypt, and a great cry rises because “there was not a house where there was not one dead.” Pharaoh summons Moses by night and tells Israel to go. The Egyptians urge them to hurry and hand over silver, gold, and clothing. After four hundred and thirty years, about six hundred thousand men on foot leave with their families and a mixed crowd. It becomes “a night to be much observed.”',
          'What would you say to God about a long wait you have endured, or are still enduring?'),
        play('ex12b-game', 'wordsearch', 'Play: word search', words('The first Passover', ['MIDNIGHT', 'FIRSTBORN', 'PASSOVER', 'LAMB', 'BLOOD', 'UNLEAVENED', 'SUCCOTH', 'RAMESES'])),
        read('ex13-read', 13, null, 'Read Exodus 13 — the firstborn set apart, and a cloud by day, fire by night',
          'God asks Israel to set apart every firstborn and keep the Feast of Unleavened Bread, so that parents can tell their children, “By strength of hand the LORD brought us out.” God does not lead them by the nearest road, where war might scare them back, but by the way of the wilderness. Moses carries Joseph’s bones, and the LORD goes before them in a pillar of cloud by day and a pillar of fire by night.',
          'Where might God be leading you by a longer route than the one you would have chosen, and why might it be for your good?'),
        play('ex13-game', 'unscramble', 'Play: unscramble', { scrambleWords: ['PILLAR', 'CLOUD', 'FIRE', 'BONES', 'JOSEPH', 'ETHAM', 'FIRSTBORN', 'REDEEM'] }),
        summary('ex-passover-summary', 'Exodus 12-13: The Big Picture',
          'The night God frees his people begins with a meal. Each household takes a lamb, marks its door with blood, and eats ready to leave, while the LORD passes over the houses where he sees the blood and strikes the firstborn of Egypt. Pharaoh finally sends Israel out, and they leave with Egypt’s silver and gold after four hundred and thirty years. God then asks them to remember this deliverance every year, and he leads them by a pillar of cloud by day and a pillar of fire by night.',
          'Israel is saved by trusting God’s word about the blood on the door, not by anything they have done. Then they are told to remember it in a meal, so that no generation forgets how freedom began.',
          'What meal, ritual, or story helps you remember how God has saved you?'),
        play('ex-passover-finale', 'crossword', 'Finale: crossword — the Passover', { crossword: CW.passover })
      ]
    },

    // ------------------------------------------------------------ Exodus 14-15
    {
      id: 'ex-redsea',
      title: 'Crossing the Red Sea',
      range: 'Exodus 14–15',
      color: 'brass',
      beats: [
        read('ex14a-read', 14, [1, 14], 'Read Exodus 14:1-14 — trapped between the sea and the army',
          'God tells Israel to camp by the sea, and Pharaoh changes his mind and chases them with six hundred chosen chariots. The people are terrified and lash out at Moses: “Because there were no graves in Egypt, hast thou taken us away to die in the wilderness?” Moses answers, “Fear ye not, stand still, and see the salvation of the LORD.” God had led them into this corner on purpose.',
          'Where do you feel trapped between the sea and the army, and what would “standing still” look like there?'),
        play('ex14a-game', 'versebuilder', 'Play: rebuild the verse'),
        read('ex14b-read', 14, [15, 31, true], 'Read Exodus 14:15-31 — the sea divides',
          'God tells Moses, “Wherefore criest thou unto me? speak unto the children of Israel, that they go forward.” The cloud moves between Israel and Egypt, a strong east wind drives the sea back all night, and the waters stand as a wall on both sides. Israel crosses on dry ground, and the sea closes over Pharaoh’s army. Seeing it, the people “feared the LORD, and believed the LORD, and his servant Moses.”',
          'What “go forward” step is God asking of you before the whole path is visible?'),
        play('ex14b-game', 'wordsearch', 'Play: word search', words('Through the sea', ['CHARIOTS', 'HORSEMEN', 'CLOUD', 'WALL', 'PHARAOH', 'WATERS', 'ISRAEL', 'MORNING'])),
        read('ex15a-read', 15, [1, 21], 'Read Exodus 15:1-21 — the song of Moses, and Miriam’s timbrel',
          'On the far shore, Moses and Israel sing: “The LORD is my strength and song, and he is become my salvation.” The song celebrates God’s victory over Pharaoh’s army and asks, “Who is like unto thee, O LORD, among the gods?” Miriam the prophetess takes a timbrel in her hand, and the women follow her out with dancing. Rescue is answered with worship.',
          'What has God done in your story that deserves a song, written or sung aloud?'),
        play('ex15a-game', 'wordsearch', 'Play: word search', { wordSet: { name: 'The song of Moses', words: ['SONG', 'STRENGTH', 'SALVATION', 'MIRIAM', 'TIMBREL', 'DANCES', 'HORSE', 'RIDER'] } }),
        read('ex15b-read', 15, [22, 27, true], 'Read Exodus 15:22-27 — bitter water at Marah, and a God who heals',
          'Only three days after the song, the people find no water, and what they find at Marah is bitter. They grumble, “What shall we drink?” God shows Moses a tree that makes the water sweet and declares, “I am the LORD that healeth thee.” Then he brings them to Elim, where there are twelve wells and seventy palm trees. Praise is easy on the shore; trust is tested in the desert.',
          'How quickly do you move from praise to complaint, and what helps you remember what God has already done?'),
        play('ex15b-game', 'unscramble', 'Play: unscramble', { scrambleWords: ['MARAH', 'BITTER', 'TREE', 'ELIM', 'PALMS', 'WELLS', 'HEALER', 'SWEET'] }),
        summary('ex-redsea-summary', 'Exodus 14-15: The Big Picture',
          'Trapped between the sea and Pharaoh’s chariots, Israel panics, and Moses tells them to stand still and watch the LORD fight for them. God parts the sea, Israel walks through on dry ground, and Egypt’s army is swallowed up. The people believe, and Moses and Miriam lead them in song. Three days later they are grumbling over bitter water at Marah, where God heals the water and calls himself the LORD who heals. God is faithful when Israel sings, and faithful when they grumble.',
          'The Red Sea is one of the great pictures in the Old Testament: God acts, his people are brought through, and he is worshipped as the one who saves. Marah is a reminder that the walk afterward still takes trust.',
          'Which is harder for you right now, trusting God at the sea, or trusting him afterward in the desert?'),
        play('ex-redsea-finale', 'crossword', 'Finale: crossword — crossing the Red Sea', { crossword: CW.redsea })
      ]
    },

    // ------------------------------------------------------------ Exodus 16-18
    {
      id: 'ex-wilderness',
      title: 'Manna, Water & Jethro',
      range: 'Exodus 16–18',
      color: 'brass',
      beats: [
        read('ex16-read', 16, null, 'Read Exodus 16 — manna and quail, and a day of rest',
          'A month in, the people wish they had died in Egypt beside the pots of meat. God answers with bread from heaven: each morning there is manna on the ground, enough for each person for the day. Those who try to hoard it find it spoiled, and on the sixth day they gather a double portion so they can rest on the Sabbath. “He that gathered much had nothing over, and he that gathered little had no lack.”',
          'What would trusting God for daily bread, rather than stockpiling for tomorrow, look like in your life this week?'),
        play('ex16-game', 'wordsearch', 'Play: word search', words('Bread from heaven', ['MANNA', 'QUAIL', 'OMER', 'SABBATH', 'WILDERNESS', 'HONEY', 'EVENING', 'MORNING'])),
        read('ex17-read', 17, null, 'Read Exodus 17 — water from the rock, and hands held up',
          'At Rephidim the people quarrel with Moses over water and ask, “Is the LORD among us, or not?” God tells Moses to strike the rock at Horeb, and water pours out. Then Amalek attacks. While Joshua fights, Moses holds up his hands, and Israel prevails as long as they stay up. When Moses tires, Aaron and Hur hold his arms steady until sunset.',
          'Who are the people who hold up your hands, and whose arms could you steady this week?'),
        play('ex17-game', 'fillblank', 'Play: fill in the blank'),
        read('ex18-read', 18, null, 'Read Exodus 18 — Jethro’s advice, and a shared load',
          'Jethro brings Moses’s wife and sons to the camp and rejoices over all God has done. The next day he watches Moses judge the people from morning till evening and says, “The thing that thou doest is not good.” He warns that Moses will “wear away,” and advises him to appoint capable, God-fearing leaders over thousands, hundreds, fifties, and tens. Moses listens and does it.',
          'What are you carrying alone that you could share, and who is the “Jethro” you need to listen to?'),
        play('ex18-game', 'unscramble', 'Play: unscramble', { scrambleWords: ['JETHRO', 'JUDGES', 'ADVICE', 'RULERS', 'HUNDREDS', 'THOUSANDS', 'ZIPPORAH', 'GERSHOM'] }),
        summary('ex-wilderness-summary', 'Exodus 16-18: The Big Picture',
          'Weeks after the sea, Israel is hungry and thirsty, and God provides: manna and quail from heaven, and water from a rock at Horeb. The people keep asking whether the LORD is really among them, and each time he answers by supplying what they need. When Amalek attacks, victory comes through a battle fought on the plain and a prayer held up on the hill. At last Jethro sees Moses wearing out and gives wise advice about sharing the load. God provides through bread, water, helpers, and wise counsel.',
          'Every need in these chapters is met in an unexpected way: bread from the ground, water from a rock, help from friends, advice from an in-law. God’s care shows up in many forms.',
          'In what unexpected ways has God provided for you, and have you thanked him for them?'),
        play('ex-wilderness-finale', 'crossword', 'Finale: crossword — manna, water and Jethro', { crossword: CW.wilderness })
      ]
    },

    // ------------------------------------------------------------ Exodus 19-20
    {
      id: 'ex-sinai',
      title: 'Mount Sinai & the Ten Commandments',
      range: 'Exodus 19–20',
      color: 'brass',
      beats: [
        read('ex19-read', 19, null, 'Read Exodus 19 — Israel arrives at Sinai',
          'Three months out of Egypt, Israel camps at Sinai, and God reminds them, “Ye have seen what I did unto the Egyptians, and how I bare you on eagles’ wings, and brought you unto myself.” Then he offers a covenant: if they obey, they will be his “peculiar treasure” and “a kingdom of priests, and an holy nation.” The people agree, and the mountain is wrapped in thunder, smoke, and a trumpet blast.',
          'God begins with what he has done before he says what he asks. How does remembering your rescue shape the way you obey?'),
        play('ex19-game', 'wordsearch', 'Play: word search', words('Arrival at Sinai', ['SINAI', 'EAGLES', 'COVENANT', 'PRIESTS', 'THUNDER', 'TRUMPET', 'TREASURE', 'MOUNTAIN'])),
        read('ex20a-read', 20, [1, 17], 'Read Exodus 20:1-17 — the Ten Commandments',
          'God speaks all these words, beginning with who he is: “I am the LORD thy God, which have brought thee out of the land of Egypt, out of the house of bondage.” The first commands concern God himself: no other gods, no images, no misuse of his name, and a day of rest. The rest concern neighbors: honor your parents, and do not murder, steal, lie, or covet. They describe a way of life for people who have been set free.',
          'Which of the ten do you most need to hear today as an invitation to freedom rather than a restriction?'),
        play('ex20a-game', 'versebuilder', 'Play: rebuild the verse'),
        read('ex20b-read', 20, [18, 26, true], 'Read Exodus 20:18-26 — a trembling people, and an altar of earth',
          'The people see the thunder, lightning, and smoking mountain, and they “stood afar off.” They tell Moses, “Speak thou with us, and we will hear: but let not God speak with us, lest we die.” Moses answers, “Fear not: for God is come to prove you,” and he draws near to the thick darkness where God is. God then gives simple instructions for an altar of earth.',
          'When God feels overwhelming, do you keep your distance, or do you draw near the way Moses did?'),
        play('ex20b-game', 'unscramble', 'Play: unscramble', { scrambleWords: ['THUNDER', 'LIGHTNING', 'SMOKE', 'TRUMPET', 'AFAR', 'DARKNESS', 'ALTAR', 'EARTH'] }),
        summary('ex-sinai-summary', 'Exodus 19-20: The Big Picture',
          'Israel reaches Sinai, where God reminds them that he carried them on eagles’ wings and offers them a covenant: they will be his treasured people, a kingdom of priests and a holy nation. The mountain shakes with thunder and fire as God speaks the Ten Commandments, starting with who he is and what he has done. The people tremble and stand back, while Moses draws near. The law is given to people who have already been saved, as a way of living that fits the God who freed them.',
          'The commandments begin with grace: God reminds Israel that he brought them out of Egypt. The order matters. God rescues first, then tells his people how to live as free people.',
          'How does it change the way you read God’s commands to know they come after his rescue, not before?'),
        play('ex-sinai-finale', 'crossword', 'Finale: crossword — Sinai and the commandments', { crossword: CW.sinai })
      ]
    },

    // ------------------------------------------------------------ Exodus 21-24
    {
      id: 'ex-lawcov',
      title: 'Laws for a Free People & the Covenant Sealed',
      range: 'Exodus 21–24',
      color: 'brass',
      beats: [
        read('ex21-read', 21, null, 'Read Exodus 21 — laws about servants, injury, and the value of life',
          'These laws can be hard to read. They belong to an ancient setting, and they regulate practices, like servitude, that they do not celebrate. Notice what they do: a Hebrew servant goes free in the seventh year, retaliation is limited to what is fair, and human life and bodily harm are taken seriously. The God who freed slaves cares about how people are treated.',
          'What do you do with Bible passages that are hard to read: take them to God, or avoid them?'),
        play('ex21-game', 'unscramble', 'Play: unscramble', { scrambleWords: ['SERVANT', 'SEVENTH', 'JUSTICE', 'INJURY', 'RANSOM', 'MASTER', 'PAYMENT', 'LIFE'] }),
        read('ex22-read', 22, null, 'Read Exodus 22 — repaying what is owed, and caring for the vulnerable',
          'Most of this chapter deals with making things right: repaying stolen goods, paying for damage, returning what was entrusted to a neighbor. Then it turns to the vulnerable: “Thou shalt neither vex a stranger, nor oppress him: for ye were strangers in the land of Egypt.” God warns that if widows and orphans cry out, “I will surely hear their cry.” Memory of rescue is meant to shape how Israel treats the weak.',
          'Who is the stranger, widow, or fatherless person in your world that God may be asking you to notice?'),
        play('ex22-game', 'fillblank', 'Play: fill in the blank'),
        read('ex23-read', 23, null, 'Read Exodus 23 — honest courts, a day of rest, and three feasts',
          'The chapter protects justice: no false reports, no following the crowd to do wrong, no favoring the poor or the powerful in court. It asks Israel to help even an enemy’s straying animal, to give the land and the workers rest, and to keep three yearly feasts. God also promises to send an angel before them to guard the way, driving out the inhabitants “by little and little.”',
          'Which practice of rest, honesty, or generosity in this chapter would most change your week?'),
        play('ex23-game', 'wordsearch', 'Play: word search', words('Justice and rest', ['SABBATH', 'HARVEST', 'FEASTS', 'STRANGER', 'ENEMY', 'ANGEL', 'WITNESS', 'JUSTICE'])),
        read('ex24-read', 24, null, 'Read Exodus 24 — the covenant sealed, and a meal with God',
          'Moses reads the book of the covenant, and the people answer, “All that the LORD hath said will we do, and be obedient.” He seals it with the blood of sacrifice. Then Moses, Aaron, Nadab, Abihu, and seventy elders go up and see the God of Israel, and they “did eat and drink.” Moses climbs higher into the cloud and stays forty days and forty nights. God does not only give rules; he invites people to his table.',
          'What does it mean to you that God invites people into a relationship, and not only into rule-keeping?'),
        play('ex24-game', 'versebuilder', 'Play: rebuild the verse'),
        summary('ex-lawcov-summary', 'Exodus 21-24: The Big Picture',
          'After the Ten Commandments, God gives the laws that turn a rescued crowd into a just community: fair treatment of servants, repayment for harm, care for strangers, widows, and orphans, honest courts, a weekly rest, and three yearly feasts. Then the covenant is sealed. The people promise to do all that God has said, blood is sprinkled, and Moses and the elders see the God of Israel and eat and drink in his presence. Moses goes up the mountain for forty days to receive more.',
          'The laws and the meal belong together. God cares about how his people treat the weak, and he cares about being with them, and the covenant holds both.',
          'Where do you see God’s concern for justice and his desire for closeness side by side, and how does that shape how you live?'),
        play('ex-lawcov-finale', 'crossword', 'Finale: crossword — laws and the covenant', { crossword: CW.lawcov })
      ]
    },

    // ------------------------------------------------------------ Exodus 25-27
    {
      id: 'ex-tabernacle',
      title: 'A Dwelling for God',
      range: 'Exodus 25–27',
      color: 'brass',
      beats: [
        read('ex25-read', 25, null, 'Read Exodus 25 — the ark, the table, and the lampstand',
          'God asks for offerings from “every man that giveth it willingly with his heart,” and then explains why: “let them make me a sanctuary; that I may dwell among them.” The plans begin at the center, with the ark of the covenant and its mercy seat, where God says, “there I will meet with thee.” Then come a table for bread and a golden lampstand. The point of the gold is not the gold, but the presence.',
          'Where do you sense God wanting to be closer in your ordinary days, and what might making room look like?'),
        play('ex25-game', 'wordsearch', 'Play: word search', words('The ark and the lampstand', ['SANCTUARY', 'MERCYSEAT', 'CHERUBIM', 'LAMPSTAND', 'SHITTIM', 'SHEWBREAD', 'GOLD', 'ARK'])),
        read('ex26-read', 26, null, 'Read Exodus 26 — curtains, boards, and the veil',
          'The tabernacle is a tent: layers of linen curtains woven with blue, purple, and scarlet and embroidered with cherubim, goats’ hair and skin coverings above them, and upright frames of acacia wood on silver bases. A veil separates the holy place from the most holy place, where the ark will rest. The God of the universe chooses to live in a tent, moving with his people.',
          'What does it say to you that God chose to dwell in a portable tent among a traveling people?'),
        play('ex26-game', 'unscramble', 'Play: unscramble', { scrambleWords: ['CURTAINS', 'BOARDS', 'TACHES', 'LOOPS', 'VEIL', 'LINEN', 'SCARLET', 'PURPLE'] }),
        read('ex27-read', 27, null, 'Read Exodus 27 — the altar and the courtyard',
          'Before anyone reaches the tabernacle itself, they meet the bronze altar in the courtyard, with horns at its four corners, where sacrifices are burned. A curtained court surrounds it. The chapter ends with a command that oil be kept ready “to cause the lamp to burn always.” Approaching God costs something, and he asks for steady, daily faithfulness.',
          'What daily “lamp” of prayer, Scripture, or worship are you keeping lit, and what does it take to tend it?'),
        play('ex27-game', 'wordsearch', 'Play: word search', { wordSet: { name: 'The altar and the courtyard', words: ['ALTAR', 'HORNS', 'BRASS', 'COURT', 'HANGINGS', 'PILLARS', 'OLIVE', 'LAMP'] } }),
        summary('ex-tabernacle-summary', 'Exodus 25-27: The Big Picture',
          'God gives Moses a pattern for a portable sanctuary so that he can live among his people. At its heart is the ark with its mercy seat, with the table of bread and the golden lampstand near it. A tent of linen curtains and acacia frames surrounds them, with a veil to mark the most holy place, and a courtyard with a bronze altar stands in front. The details are many, but the purpose is simple and repeated: “that I may dwell among them.”',
          'The tabernacle is the story’s first big answer to how a holy God can live near his people. He provides the way: a place, a pattern, and a sacrifice.',
          'What do these chapters teach you about how God makes a way to be near his people?'),
        play('ex-tabernacle-finale', 'crossword', 'Finale: crossword — a dwelling for God', { crossword: CW.tabernacle })
      ]
    },

    // ------------------------------------------------------------ Exodus 28-30
    {
      id: 'ex-priests',
      title: 'Priests, Incense & Atonement',
      range: 'Exodus 28–30',
      color: 'brass',
      beats: [
        read('ex28-read', 28, null, 'Read Exodus 28 — the garments of the priests',
          'Aaron and his sons are set apart as priests, with garments “for glory and for beauty.” Aaron’s ephod carries two stones engraved with the names of the tribes on his shoulders, and the breastplate holds twelve stones over his heart. On his turban is a gold plate: “HOLINESS TO THE LORD.” The high priest literally carries the people’s names into God’s presence, on his shoulders and on his heart.',
          'Whose name would you carry on your heart before God this week, and what would you ask for them?'),
        play('ex28-game', 'wordsearch', 'Play: word search', words('The priest’s garments', ['EPHOD', 'BREASTPLATE', 'ONYX', 'POMEGRANATES', 'BELLS', 'AARON', 'URIM', 'THUMMIM'])),
        read('ex29-read', 29, null, 'Read Exodus 29 — setting the priests apart',
          'The chapter describes a seven-day ordination: washing, clothing, anointing with oil, and offerings, with blood touched to the ear, thumb, and toe, a picture of a whole person devoted to God. It also sets a daily pattern of one lamb in the morning and one in the evening. The chapter ends with God’s purpose: “I will dwell among the children of Israel, and will be their God.”',
          'How does the repeated purpose, “that I may dwell among them,” change how you read these ritual details?'),
        play('ex29-game', 'unscramble', 'Play: unscramble', { scrambleWords: ['PRIESTS', 'ANOINT', 'BULLOCK', 'CONSECRATE', 'OFFERING', 'WASHING', 'LAMB', 'ALTAR'] }),
        read('ex30-read', 30, null, 'Read Exodus 30 — incense, a ransom for every soul, and a bronze basin',
          'The chapter adds an altar of incense, a half-shekel ransom for every person counted, a bronze basin for the priests to wash, a holy anointing oil, and a special incense. The ransom is the same for everyone: “The rich shall not give more, and the poor shall not give less.” Before God, no one’s worth is measured by wealth, and the priests must be cleansed before they come near.',
          'What does the equal half-shekel say to you about how God sees every person’s worth before him?'),
        play('ex30-game', 'fillblank', 'Play: fill in the blank'),
        summary('ex-priests-summary', 'Exodus 28-30: The Big Picture',
          'Aaron and his sons are chosen as priests, dressed in garments that carry the names of Israel’s twelve tribes on their shoulders and over their hearts. A week-long ordination sets them apart, and a daily lamb marks each morning and evening. An altar of incense, a ransom paid equally by every person, a bronze basin for washing, and a holy anointing oil complete the plans. All of it points to a single goal: that God will dwell among his people and be their God.',
          'The priests stand between God and the people, and they bear the people’s names. It is a picture of intercession: someone who carries others before God.',
          'Who carries you before God in prayer, and for whom do you do the same?'),
        play('ex-priests-finale', 'crossword', 'Finale: crossword — priests and incense', { crossword: CW.priests })
      ]
    }

  );

  // ============================================================ Exodus 31-40
  STORY_ARCS.push(

    // ------------------------------------------------------------ Exodus 31-34
    {
      id: 'ex-calf',
      title: 'The Golden Calf & the Presence of God',
      range: 'Exodus 31–34',
      color: 'brass',
      beats: [
        read('ex31-read', 31, null, 'Read Exodus 31 — Bezaleel, Aholiab, and the Sabbath sign',
          'God names the craftsmen for the work: Bezaleel and Aholiab, whom he fills with his Spirit, with skill and understanding for every kind of craft. Skill in making things is treated as a gift from God. The chapter closes with the Sabbath, a sign between God and Israel through all generations, and with Moses receiving two stone tablets written by God’s own finger.',
          'What skill or craft has God given you, and how could you offer it for the good of others?'),
        play('ex31-game', 'unscramble', 'Play: unscramble', { scrambleWords: ['BEZALEEL', 'AHOLIAB', 'SABBATH', 'WISDOM', 'TABLETS', 'STONE', 'FINGER', 'CRAFT'] }),
        read('ex32-read', 32, null, 'Read Exodus 32 — the golden calf, and Moses pleads for the people',
          'While Moses is on the mountain, the people grow impatient and ask Aaron to make gods for them. Aaron collects their gold and shapes a calf, and they celebrate it. God’s anger burns, but Moses pleads for them, then comes down and breaks the tablets. Aaron makes excuses, and Moses calls everyone on the LORD’s side to come to him. The Levites answer. Moses then asks God to forgive the people, even at cost to himself.',
          'What do you reach for when waiting on God feels too long?'),
        play('ex32-game', 'wordsearch', 'Play: word search', words('The golden calf', ['CALF', 'GOLD', 'AARON', 'TABLETS', 'LEVITES', 'EARRINGS', 'SINAI', 'MOUNTAIN'])),
        read('ex33-read', 33, null, 'Read Exodus 33 — “My presence shall go with thee”',
          'After the calf, God says he will send an angel but will not go among such a stubborn people. Moses pleads that he would rather not move at all without God’s presence, and God agrees: “My presence shall go with thee, and I will give thee rest.” Moses then asks to see God’s glory. God will let his goodness pass by, but no one can see his face and live, so he hides Moses in a cleft of the rock.',
          'Do you want God’s presence more than his gifts? What would change if that were your first request?'),
        play('ex33-game', 'fillblank', 'Play: fill in the blank'),
        read('ex34-read', 34, null, 'Read Exodus 34 — the LORD proclaims his name, and the tablets are renewed',
          'Moses cuts two new tablets and climbs the mountain again. The LORD passes before him and proclaims his own name: “merciful and gracious, longsuffering, and abundant in goodness and truth,” forgiving sin yet not ignoring guilt. Moses bows and asks him to go with them and pardon them. God renews the covenant, and Moses comes down with a face so bright that he covers it with a veil.',
          'When you picture God, do you start with the character he describes here, or with something else?'),
        play('ex34-game', 'versebuilder', 'Play: rebuild the verse'),
        summary('ex-calf-summary', 'Exodus 31-34: The Big Picture',
          'God names Bezaleel and Aholiab to build his dwelling, and then the story takes a dark turn. While Moses is on the mountain, Israel makes a golden calf and worships it, breaking the covenant they just promised to keep. Moses pleads for them, judgment falls, and the question is whether God will still go with them. He will: “My presence shall go with thee.” God reveals his name as merciful, gracious, and patient, and renews the covenant with new tablets.',
          'Right after the people fail, Exodus gives one of its clearest pictures of who God is: not indifferent to sin, but rich in mercy, and willing to stay with those who have broken faith.',
          'What does it mean for you that God stays with people who fail?'),
        play('ex-calf-finale', 'crossword', 'Finale: crossword — the golden calf and God’s presence', { crossword: CW.calf })
      ]
    },

    // ------------------------------------------------------------ Exodus 35-40
    {
      id: 'ex-glory',
      title: 'Building the Tabernacle & the Glory of God',
      range: 'Exodus 35–40',
      color: 'game',
      beats: [
        read('ex35-read', 35, null, 'Read Exodus 35 — a willing heart, and gifted hands',
          'Moses calls Israel to build, starting with the Sabbath, then asking for offerings from “whosoever is of a willing heart.” Men and women bring gold, jewelry, yarn, skins, and spices. Women who are skilled spin and weave, and Bezaleel and Aholiab are called to lead the work. Generosity and skill are given freely, from every kind of person, and every gift has a place in God’s dwelling.',
          'What would willing-hearted generosity, of time, skill, or resources, look like for you right now?'),
        play('ex35-game', 'wordsearch', 'Play: word search', words('A willing heart', ['WILLING', 'OFFERING', 'BRACELETS', 'EARRINGS', 'LINEN', 'GOLD', 'SKILL', 'HEARTS'])),
        read('ex36-read', 36, null, 'Read Exodus 36 — more than enough',
          'The people keep bringing gifts every morning until the craftsmen report that there is far more than enough. Moses sends word that no one should bring any more, and the people stop giving. The chapter then records the first curtains and frames being made just as God instructed. It is rare to hear anyone say “we have enough”; here a whole people gave until that was said.',
          'When have you felt the joy of having more than enough to give, and what makes it hard to say “enough”?'),
        play('ex36-game', 'unscramble', 'Play: unscramble', { scrambleWords: ['ENOUGH', 'CURTAINS', 'BOARDS', 'MORNING', 'WORKMEN', 'GENEROUS', 'OFFERING', 'SANCTUARY'] }),
        read('ex37-read', 37, null, 'Read Exodus 37 — the ark, table, lampstand, and incense altar are made',
          'Bezaleel builds the furnishings one by one: the ark with its gold mercy seat and two cherubim, the table, the lampstand of beaten gold, and the altar of incense. Almost every line echoes the instructions of chapters 25 and 30. This is obedience as careful craft: doing what God said, the way he said it, with attention to detail.',
          'Where is God asking you to follow through on something he has already said, instead of starting something new?'),
        play('ex37-game', 'fillblank', 'Play: fill in the blank'),
        read('ex38-read', 38, null, 'Read Exodus 38 — the altar, the basin, and an honest accounting',
          'The bronze altar and the courtyard are completed. The basin for washing is made from the bronze mirrors of the women who served at the entrance, so something ordinary and personal becomes part of worship. The chapter then closes with an exact accounting of the silver and bronze that were given, recorded so that every gift can be traced.',
          'What ordinary thing in your life could you offer to God, and how can you handle resources so they stay trustworthy?'),
        play('ex38-game', 'memorymatch', 'Play: memory match — what goes together', { pairs: [['Moses', 'The burning bush'], ['Aaron', 'The high priest'], ['Miriam', 'A timbrel and a song'], ['Pharaoh', 'A hardened heart'], ['Jethro', 'Advice to share the load'], ['Bezaleel', 'Filled with skill to build'], ['Manna', 'Bread from heaven'], ['Sinai', 'The Ten Commandments']] }),
        read('ex39-read', 39, null, 'Read Exodus 39 — the garments finished, and Moses’s blessing',
          'The priestly garments are made: the ephod, the breastplate with its twelve stones, the robe with bells and pomegranates, and the gold plate engraved “Holiness to the LORD.” The same phrase returns again and again: they did it “as the LORD commanded Moses.” When Moses inspects the finished work, he sees that it is done as God directed, and he blesses the people.',
          'What have you seen through to the end because you were committed to doing it as God asked?'),
        play('ex39-game', 'wordsearch', 'Play: word search', words('The finished garments', ['EPHOD', 'BREASTPLATE', 'GARMENTS', 'MITRE', 'HOLINESS', 'BLESSED', 'FINISHED', 'COMMANDED'])),
        read('ex40-read', 40, null, 'Read Exodus 40 — the glory fills the tabernacle',
          'On the first day of the first month, Moses sets up the tabernacle and puts everything in its place: the ark, the table, the lampstand, the altars, and the basin. When the work is finished, “a cloud covered the tent of the congregation, and the glory of the LORD filled the tabernacle.” Moses cannot enter. From then on, the cloud by day and fire by night show Israel when to stay and when to go.',
          'The book ends with God’s presence in the middle of the camp. What would it mean to live as if that were true of you?'),
        play('ex40-game', 'versebuilder', 'Play: rebuild the verse'),
        summary('ex-glory-summary', 'Exodus 35-40: The Big Picture',
          'Israel responds to God with willing hearts and skilled hands, giving so generously that Moses has to ask them to stop. Bezaleel, Aholiab, and the craftsmen build everything exactly as God instructed, from the ark and the lampstand to the priests’ garments. On the first day of the first month the tabernacle is set up, and God’s glory fills it. Exodus began with a people enslaved in Egypt and ends with God dwelling in the middle of their camp, leading them with cloud and fire.',
          'Exodus does not end with a land or a victory. It ends with a tent, and the glory of the LORD filling it. The goal of the whole rescue was not just freedom from Egypt but life with God.',
          'Looking back over all of Exodus, what is the one thing you most want to remember about who God is?'),
        play('ex-glory-finale', 'crossword', 'Finale: crossword — the glory of the LORD', { crossword: CW.glory })
      ]
    }

  );
})();
