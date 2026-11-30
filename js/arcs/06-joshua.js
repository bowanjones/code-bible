// js/arcs/06-joshua.js
// Story arcs for the book of Joshua: Joshua commissioned and Rahab's scarlet thread, the
// Jordan crossing, Jericho and Achan, Gibeon and the long day, the land divided (Caleb's
// mountain, Shiloh, the cities of refuge), and "as for me and my house" at Shechem.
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
  const BOOK = 'Joshua';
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
    courage: [
      { word: 'JOSHUA', clue: 'Moses’ minister, now told to lead Israel over the Jordan', row: 4, col: 0, dir: 'across' },
      { word: 'COURAGE', clue: '“Be strong and of a good ___”', row: 2, col: 4, dir: 'down' },
      { word: 'MEDITATE', clue: '“Thou shalt ___ therein day and night”', row: 8, col: 3, dir: 'across' },
      { word: 'RAHAB', clue: 'She hid the two spies in Jericho', row: 5, col: 7, dir: 'across' },
      { word: 'FLAX', clue: 'Rahab hid the spies under stalks of this on her roof', row: 6, col: 2, dir: 'across' },
      { word: 'SCARLET', clue: 'The colour of the thread Rahab bound in her window', row: 2, col: 7, dir: 'down' },
      { word: 'CORD', clue: 'Rahab let the spies down by one through the window', row: 3, col: 7, dir: 'across' },
      { word: 'SPIES', clue: 'The two men sent secretly from Shittim', row: 0, col: 2, dir: 'down' }
    ],
    jordan: [
      { word: 'JORDAN', clue: 'The river that stood up in a heap', row: 0, col: 8, dir: 'down' },
      { word: 'ARK', clue: 'The priests carried it into the water first', row: 8, col: 5, dir: 'across' },
      { word: 'STONES', clue: 'Twelve were taken from the riverbed as a memorial', row: 10, col: 2, dir: 'across' },
      { word: 'GILGAL', clue: 'Where Israel camped and set up the twelve stones', row: 1, col: 6, dir: 'down' },
      { word: 'MANNA', clue: 'It stopped the day after Israel ate the produce of the land', row: 7, col: 5, dir: 'down' },
      { word: 'CAPTAIN', clue: 'He came as ___ of the host of the LORD', row: 5, col: 2, dir: 'across' },
      { word: 'SHOE', clue: '“Loose thy ___ from off thy foot”', row: 8, col: 0, dir: 'across' },
      { word: 'HARVEST', clue: 'The Jordan overflowed its banks all the time of this', row: 4, col: 3, dir: 'down' }
    ],
    jericho: [
      { word: 'JERICHO', clue: 'The walled city that fell', row: 1, col: 3, dir: 'down' },
      { word: 'TRUMPETS', clue: 'Seven priests blew these, made of rams’ horns', row: 3, col: 2, dir: 'across' },
      { word: 'SHOUT', clue: 'What the people did when the wall fell down flat', row: 3, col: 9, dir: 'down' },
      { word: 'SEVEN', clue: 'Times they circled the city on the last day', row: 0, col: 7, dir: 'down' },
      { word: 'ACHAN', clue: 'He took a Babylonish garment, silver and gold', row: 5, col: 2, dir: 'across' },
      { word: 'WEDGE', clue: 'Achan hid a ___ of gold in his tent', row: 1, col: 6, dir: 'across' },
      { word: 'ACHOR', clue: 'The valley of trouble', row: 7, col: 0, dir: 'across' },
      { word: 'EBAL', clue: 'Joshua built an altar on this mountain and read the law', row: 5, col: 0, dir: 'down' }
    ],
    conquest: [
      { word: 'GIBEON', clue: 'Its people tricked Joshua into a treaty', row: 1, col: 0, dir: 'across' },
      { word: 'MOULDY', clue: 'How the Gibeonites’ bread looked', row: 5, col: 7, dir: 'down' },
      { word: 'COUNSEL', clue: 'Israel “asked not ___ at the mouth of the LORD”', row: 0, col: 4, dir: 'down' },
      { word: 'SUN', clue: '“___, stand thou still upon Gibeon”', row: 6, col: 5, dir: 'down' },
      { word: 'MOON', clue: 'It stayed in the valley of Ajalon', row: 3, col: 1, dir: 'across' },
      { word: 'HAILSTONES', clue: 'More died from these than from the sword', row: 6, col: 1, dir: 'across' },
      { word: 'HAZOR', clue: 'Jabin’s city, the head of the northern kingdoms', row: 6, col: 1, dir: 'down' },
      { word: 'RESTED', clue: '“And the land ___ from war”', row: 5, col: 9, dir: 'down' }
    ],
    inheritance: [
      { word: 'CALEB', clue: 'At 85 he said, “Give me this mountain”', row: 7, col: 9, dir: 'across' },
      { word: 'HEBRON', clue: 'The city Caleb received', row: 4, col: 2, dir: 'down' },
      { word: 'MOUNTAIN', clue: '“Now therefore give me this ___”', row: 5, col: 5, dir: 'across' },
      { word: 'ACHSAH', clue: 'Caleb’s daughter, who asked for springs of water', row: 0, col: 5, dir: 'across' },
      { word: 'OTHNIEL', clue: 'He took Kirjathsepher and married Achsah', row: 1, col: 11, dir: 'down' },
      { word: 'SPRINGS', clue: 'Achsah asked for upper and nether ones', row: 7, col: 0, dir: 'across' },
      { word: 'EPHRAIM', clue: 'Joseph’s younger son’s tribe, given land in chapter 16', row: 2, col: 2, dir: 'across' },
      { word: 'CHARIOTS', clue: 'The Canaanites had iron ones, but could still be driven out', row: 0, col: 6, dir: 'down' }
    ],
    shiloh: [
      { word: 'SHILOH', clue: 'Where the tabernacle was set up', row: 7, col: 5, dir: 'across' },
      { word: 'SLACK', clue: '“How long are ye ___ to go to possess the land”', row: 0, col: 8, dir: 'down' },
      { word: 'LOTS', clue: 'How the land was divided before the LORD', row: 6, col: 9, dir: 'down' },
      { word: 'REFUGE', clue: 'Six cities of this were appointed', row: 6, col: 0, dir: 'across' },
      { word: 'LEVITES', clue: 'They received 48 cities among the tribes', row: 1, col: 5, dir: 'down' },
      { word: 'KEDESH', clue: 'A city of refuge in Galilee', row: 3, col: 1, dir: 'down' },
      { word: 'FAILED', clue: '“There ___ not ought of any good thing”', row: 0, col: 10, dir: 'down' },
      { word: 'BENJAMIN', clue: 'The first tribe to receive its lot at Shiloh', row: 2, col: 4, dir: 'across' }
    ],
    farewell: [
      { word: 'CHOOSE', clue: '“___ you this day whom ye will serve”', row: 0, col: 7, dir: 'down' },
      { word: 'HOUSE', clue: '“As for me and my ___, we will serve the LORD”', row: 2, col: 11, dir: 'down' },
      { word: 'SHECHEM', clue: 'Where Joshua gathered the tribes for the last time', row: 5, col: 2, dir: 'across' },
      { word: 'WITNESS', clue: 'The great stone under the oak was set up as one', row: 0, col: 2, dir: 'down' },
      { word: 'ALTAR', clue: 'The eastern tribes built a great one by the Jordan, as a witness', row: 2, col: 0, dir: 'across' },
      { word: 'OAK', clue: 'The stone was set up under this tree', row: 1, col: 0, dir: 'down' },
      { word: 'JOSEPH', clue: 'His bones were finally buried at Shechem', row: 2, col: 6, dir: 'across' },
      { word: 'SERVE', clue: 'The people answered, “We will ___ the LORD”', row: 4, col: 4, dir: 'down' }
    ]
  };

  STORY_ARCS.push(

    // ------------------------------------------------------------ Joshua 1-2
    {
      id: 'js-courage',
      title: 'Be Strong and of a Good Courage',
      range: 'Joshua 1–2',
      color: 'brass',
      beats: [
        read('js1-read', 1, null, 'Read Joshua 1 — a new leader, and an old promise',
          'Moses is dead, and the job of leading Israel across the Jordan falls to Joshua. God does not give him a strategy first; he gives him a promise and a habit. “Be strong and of a good courage,” he says three times, and keep the book of the law close: “thou shalt meditate therein day and night.” Joshua’s courage is meant to grow out of God’s presence and God’s word.',
          'What new responsibility makes you feel unready, and what promise of God could you hold onto in it?'),
        play('js1-game', 'fillblank', 'Play: fill in the blank'),
        read('js2-read', 2, null, 'Read Joshua 2 — Rahab and the scarlet thread',
          'Two spies slip into Jericho and end up at the house of Rahab, a prostitute. She hides them under stalks of flax on her roof and tells them why: “the LORD your God, he is God in heaven above, and in earth beneath.” She has heard what God did, and she believes. The spies promise to spare her family if she ties a scarlet thread in her window. An outsider becomes the first person in Canaan to trust Israel’s God.',
          'Who might you have written off as being too far from God? What does Rahab’s story say about that?'),
        play('js2-game', 'wordsearch', 'Play: word search', words('Rahab and the spies', ['RAHAB', 'SPIES', 'JERICHO', 'FLAX', 'ROOF', 'SCARLET', 'THREAD', 'WINDOW'])),
        summary('js-courage-summary', 'Joshua 1-2: The Big Picture',
          'After Moses dies, God commissions Joshua to lead Israel into the land, promising, “as I was with Moses, so I will be with thee.” He tells him again and again to be strong and courageous, and to keep God’s law in his mouth and heart. The eastern tribes promise to fight alongside the others. Joshua sends two spies to Jericho, where Rahab hides them, confesses faith in the LORD, and asks for mercy for her family. They escape with a report: the people of the land are already melting with fear.',
          'The book opens with two surprising sources of faith: a new leader learning to trust God’s promise, and a Canaanite woman who believed before Israel crossed a single river.',
          'Which do you need more right now: Joshua’s courage, or Rahab’s willingness to switch sides and trust God?'),
        play('js-courage-finale', 'crossword', 'Finale: crossword — be strong and of a good courage', { crossword: CW.courage })
      ]
    },

    // ------------------------------------------------------------ Joshua 3-5
    {
      id: 'js-jordan',
      title: 'Crossing the Jordan',
      range: 'Joshua 3–5',
      color: 'brass',
      beats: [
        read('js3-read', 3, null, 'Read Joshua 3 — feet in the water',
          'It is harvest time, and the Jordan is overflowing its banks. Joshua tells the people, “Sanctify yourselves: for to morrow the LORD will do wonders among you.” The priests carrying the ark have to step into the river before anything happens. As soon as their feet touch the water, it stops and stands up in a heap far upstream, and the whole nation crosses on dry ground.',
          'Is God asking you to take a step before you can see how things will work out?'),
        play('js3-game', 'unscramble', 'Play: unscramble', { scrambleWords: ['JORDAN', 'PRIESTS', 'ARK', 'HEAP', 'DRY', 'GROUND', 'WONDERS', 'HARVEST'] }),
        read('js4-read', 4, null, 'Read Joshua 4 — twelve stones',
          'One man from each tribe carries a stone from the middle of the riverbed, and Joshua sets them up at Gilgal. They are for the children who will ask, “What mean these stones?” The answer is a story: Israel came over this Jordan on dry land. And they are for everyone else, “That all the people of the earth might know the hand of the LORD, that it is mighty.” Memorials keep faith alive.',
          'What “stones” could you set up so you and the people around you remember what God has done?'),
        play('js4-game', 'wordsearch', 'Play: word search', words('Twelve stones', ['STONES', 'TWELVE', 'MEMORIAL', 'GILGAL', 'CHILDREN', 'TRIBES', 'RIVER', 'MIGHTY'])),
        read('js5-read', 5, null, 'Read Joshua 5 — Gilgal, Passover, and the captain of the host',
          'Before any battle, Israel stops. The men are circumcised, and God says, “This day have I rolled away the reproach of Egypt.” They keep the Passover, and the next day the manna stops: they eat the food of the land. Then Joshua meets a man with a drawn sword and asks whose side he is on. The answer: “Nay; but as captain of the host of the LORD am I now come.” Joshua falls on his face.',
          'Do you tend to ask whether God is on your side, or whether you are on his?'),
        play('js5-game', 'unscramble', 'Play: unscramble', { scrambleWords: ['GILGAL', 'PASSOVER', 'MANNA', 'CORN', 'CAPTAIN', 'SWORD', 'HOLY', 'SHOE'] }),
        summary('js-jordan-summary', 'Joshua 3-5: The Big Picture',
          'Israel crosses the Jordan at flood season. When the priests carrying the ark step into the river, the water stops and the people cross on dry ground, just as their parents crossed the Red Sea. Twelve stones from the riverbed become a memorial at Gilgal for future generations. Before fighting, Israel renews the covenant sign of circumcision, keeps the Passover, and sees the manna stop. Then Joshua meets the captain of the LORD’s host and learns that the battle belongs to God.',
          'Israel’s first acts in the land are not battles but worship: remembering, renewing the covenant, and bowing before God. Getting ready spiritually comes first.',
          'Before you face your next big challenge, what would “stopping at Gilgal” look like for you?'),
        play('js-jordan-finale', 'crossword', 'Finale: crossword — crossing the Jordan', { crossword: CW.jordan })
      ]
    },

    // ------------------------------------------------------------ Joshua 6-8
    {
      id: 'js-jericho',
      title: 'Jericho, Achan & Ai',
      range: 'Joshua 6–8',
      color: 'brass',
      beats: [
        read('js6-read', 6, null, 'Read Joshua 6 — the walls of Jericho',
          'God’s battle plan makes no military sense: march around the city once a day for six days, seven times on the seventh, with priests blowing trumpets of rams’ horns, then shout. Israel obeys, and “the wall fell down flat.” Rahab and her whole family are rescued, just as the spies promised, and she lives among Israel from then on. Obedience, not strategy, wins the first battle.',
          'Is there something God has asked of you that seems strange or slow? What would it look like to keep walking?'),
        play('js6-game', 'fillblank', 'Play: fill in the blank'),
        read('js7-read', 7, null, 'Read Joshua 7 — Achan’s hidden sin',
          'After Jericho, a small force attacks Ai and is routed. Joshua tears his clothes and falls on his face, and God tells him, “Israel hath sinned.” One man, Achan, took a Babylonish garment, silver, and a wedge of gold and hid them in his tent. Joshua urges him, “give, I pray thee, glory to the LORD God of Israel, and make confession unto him.” Hidden sin affected everyone, and the valley is named Achor, trouble.',
          'Is there anything you are hiding “in your tent” that is affecting more people than just you?'),
        play('js7-game', 'wordsearch', 'Play: word search', words('Achan’s sin', ['ACHAN', 'GARMENT', 'SILVER', 'WEDGE', 'GOLD', 'TENT', 'CONFESSION', 'ACHOR'])),
        read('js8-read', 8, null, 'Read Joshua 8 — Ai taken, and the law read at Ebal',
          'With the sin dealt with, God says, “Fear not,” and gives Joshua a plan to take Ai with an ambush. Then Israel does what Moses commanded in Deuteronomy: Joshua builds an altar on Mount Ebal, writes the law on stones, and reads every word to the whole assembly, including women, children, and strangers. “There was not a word of all that Moses commanded, which Joshua read not.”',
          'After a failure, what helps you return to God’s word and start again?'),
        play('js8-game', 'unscramble', 'Play: unscramble', { scrambleWords: ['AMBUSH', 'SPEAR', 'EBAL', 'GERIZIM', 'ALTAR', 'STONES', 'BLESSINGS', 'CURSINGS'] }),
        summary('js-jericho-summary', 'Joshua 6-8: The Big Picture',
          'Jericho falls when Israel follows God’s unusual instructions: seven days of marching, trumpets, and a shout. Rahab and her family are saved. But at Ai, Israel is defeated because Achan secretly kept treasure that belonged to God. When his sin is exposed and judged, God gives victory over Ai. Joshua then gathers the nation between Mount Ebal and Mount Gerizim, builds an altar, writes the law on stones, and reads all of it to everyone, renewing the covenant in the land.',
          'Victory at Jericho came through faith; defeat at Ai came through hidden sin. These chapters show that Israel’s strength depended on faithfulness, not numbers.',
          'What does it look like to deal honestly with sin before it causes bigger damage?'),
        play('js-jericho-finale', 'crossword', 'Finale: crossword — Jericho, Achan and Ai', { crossword: CW.jericho })
      ]
    },

    // ------------------------------------------------------------ Joshua 9-12
    {
      id: 'js-conquest',
      title: 'Gibeon & the Long Day',
      range: 'Joshua 9–12',
      color: 'brass',
      beats: [
        read('js9-read', 9, null, 'Read Joshua 9 — fooled by mouldy bread',
          'The people of Gibeon, a nearby city, pretend to come from far away, with worn-out sacks, patched shoes, and bread that is dry and mouldy. Israel’s leaders inspect the evidence and make a treaty, but they “asked not counsel at the mouth of the LORD.” Three days later the truth comes out. Israel keeps its oath anyway, and the Gibeonites become woodcutters and water carriers for the house of God.',
          'What decision are you making right now where you need to ask God before relying on what you can see?'),
        play('js9-game', 'wordsearch', 'Play: word search', words('The Gibeonite trick', ['GIBEON', 'SACKS', 'BOTTLES', 'SHOES', 'MOULDY', 'BREAD', 'LEAGUE', 'COUNSEL'])),
        read('js10-read', 10, null, 'Read Joshua 10 — the sun stands still',
          'Five Amorite kings attack Gibeon for making peace with Israel, and Joshua keeps his promise and marches all night to defend them. God throws the enemy into confusion and sends great hailstones. Then Joshua prays, “Sun, stand thou still upon Gibeon,” and the day is lengthened. The writer says, “there was no day like that before it or after it, that the LORD hearkened unto the voice of a man.”',
          'What bold prayer have you been hesitant to pray?'),
        play('js10-game', 'versebuilder', 'Play: rebuild the verse'),
        read('js11-read', 11, null, 'Read Joshua 11 — the northern kings, and the land at rest',
          'Jabin, king of Hazor, gathers a huge northern alliance “as the sand that is upon the sea shore,” with horses and chariots. God tells Joshua not to be afraid, and Israel wins at the waters of Merom. The campaign lasts a long time, but Joshua does everything the LORD commanded Moses. The chapter ends with a quiet line after years of war: “And the land rested from war.”',
          'Where do you long for God to bring rest after a long struggle?'),
        play('js11-game', 'unscramble', 'Play: unscramble', { scrambleWords: ['JABIN', 'HAZOR', 'MEROM', 'CHARIOTS', 'HORSES', 'SAND', 'ANAKIMS', 'RESTED'] }),
        read('js12-read', 12, null, 'Read Joshua 12 — the kings defeated',
          'This chapter is a list: the two kings Moses defeated east of the Jordan, Sihon and Og, and then thirty-one kings defeated by Joshua west of the Jordan, from Jericho and Ai onward. Lists like this were Israel’s way of giving God the credit. Every name was once a fortified city and a frightening enemy. Now each is a line on a record of God’s faithfulness.',
          'If you made a list of the battles God has carried you through, what would be on it?'),
        play('js12-game', 'wordsearch', 'Play: word search', words('The kings defeated', ['SIHON', 'JERICHO', 'HEBRON', 'LACHISH', 'HAZOR', 'TIRZAH', 'GEZER', 'MEGIDDO'])),
        summary('js-conquest-summary', 'Joshua 9-12: The Big Picture',
          'The Gibeonites trick Israel into a peace treaty because Israel’s leaders did not ask the LORD. Israel keeps its word anyway, and when five Amorite kings attack Gibeon, Joshua defends it. God sends hailstones and answers Joshua’s prayer for the sun to stand still. Southern and then northern alliances fall, including Jabin of Hazor and his chariots. After a long war the land rests, and chapter 12 lists the thirty-one kings defeated west of the Jordan.',
          'Even a mistake made without prayer became a story of faithfulness, as Israel kept its promise and God fought for the Gibeonites too.',
          'How has God worked through a decision you regret, or a promise you kept when it was costly?'),
        play('js-conquest-finale', 'crossword', 'Finale: crossword — Gibeon and the long day', { crossword: CW.conquest })
      ]
    },

    // ------------------------------------------------------------ Joshua 13-17
    {
      id: 'js-inheritance',
      title: 'Caleb’s Mountain & the Tribes’ Land',
      range: 'Joshua 13–17',
      color: 'brass',
      beats: [
        read('js13-read', 13, null, 'Read Joshua 13 — very much land still to possess',
          'God tells Joshua, “Thou art old and stricken in years, and there remaineth yet very much land to be possessed.” The big battles are over, but the work is not. The chapter describes the land still to be taken and the land east of the Jordan given to Reuben, Gad, and half of Manasseh. The tribe of Levi gets no land, because the offerings to the LORD, and God himself, are its inheritance.',
          'What “land” in your life with God still needs to be possessed, even after big victories?'),
        play('js13-game', 'unscramble', 'Play: unscramble', { scrambleWords: ['REUBEN', 'GAD', 'MANASSEH', 'LEVI', 'GILEAD', 'BASHAN', 'ARNON', 'OLD'] }),
        read('js14-read', 14, null, 'Read Joshua 14 — Caleb asks for a mountain',
          'Forty-five years after he spied out the land, Caleb comes to Joshua. He is eighty-five, and says, “As yet I am as strong this day as I was in the day that Moses sent me.” He does not ask for an easy retirement but for the hill country where the giants live: “Now therefore give me this mountain.” Joshua blesses him and gives him Hebron, because Caleb “wholly followed the LORD.”',
          'What “mountain” might God be inviting you to take on, whatever your age or stage of life?'),
        play('js14-game', 'wordsearch', 'Play: word search', words('Caleb’s mountain', ['CALEB', 'HEBRON', 'MOUNTAIN', 'STRONG', 'ANAKIMS', 'WHOLLY', 'FOLLOWED', 'BLESSED'])),
        read('js15-read', 15, null, 'Read Joshua 15 — Judah’s land, and Achsah’s request',
          'Most of this chapter traces Judah’s borders and lists its towns. In the middle is a short story: Caleb promises his daughter Achsah to whoever takes Kirjathsepher, and Othniel wins her. Then Achsah boldly asks her father for more: “give me also springs of water.” He gives her the upper and nether springs. The chapter ends noting that Judah could not drive the Jebusites out of Jerusalem.',
          'Is there something good you have been afraid to ask God for?'),
        play('js15-game', 'unscramble', 'Play: unscramble', { scrambleWords: ['JUDAH', 'ACHSAH', 'OTHNIEL', 'SPRINGS', 'WATER', 'BLESSING', 'JEBUSITES', 'BORDER'] }),
        read('js16-read', 16, null, 'Read Joshua 16 — Ephraim’s inheritance',
          'The children of Joseph receive their lot, beginning with Ephraim, the younger son Jacob blessed above his brother. The borders are traced around Bethel and down to the sea. But the chapter ends with a warning sign: “they drave not out the Canaanites that dwelt in Gezer.” Instead the Canaanites live among them and serve them. Half-finished obedience will cause trouble later.',
          'Is there an area of your life where you have settled for “mostly” obedient?'),
        play('js16-game', 'wordsearch', 'Play: word search', words('Ephraim’s land', ['EPHRAIM', 'JOSEPH', 'BETHEL', 'JERICHO', 'GEZER', 'BORDER', 'SEA', 'LOT'])),
        read('js17-read', 17, null, 'Read Joshua 17 — Manasseh, Zelophehad’s daughters, and a forest to clear',
          'Manasseh receives its land, and the daughters of Zelophehad remind the leaders of what Moses promised them; they receive their inheritance. Then the children of Joseph complain that their share is too small. Joshua answers: you are a great people, so go and clear the forest, “for thou shalt drive out the Canaanites, though they have iron chariots, and though they be strong.” Opportunity often comes with work.',
          'Where are you waiting for more, when God may be calling you to work with what you have?'),
        play('js17-game', 'fillblank', 'Play: fill in the blank'),
        summary('js-inheritance-summary', 'Joshua 13-17: The Big Picture',
          'With the main battles over, God tells the aging Joshua that much land is still to be possessed. The land east of the Jordan goes to Reuben, Gad, and half of Manasseh, while Levi’s inheritance is the LORD. Caleb, faithful at eighty-five, asks for the giants’ mountain and receives Hebron. Judah’s borders are drawn, and Achsah asks for springs of water. Ephraim and Manasseh receive their land, and Zelophehad’s daughters are given theirs, but some Canaanites are left in place.',
          'Caleb and Achsah both ask boldly for what God has promised. Meanwhile, the tribes’ unfinished work leaves enemies in the land, a warning that will echo all through Judges.',
          'Are you more like Caleb asking for the mountain, or like the tribes settling for less than God offered?'),
        play('js-inheritance-finale', 'crossword', 'Finale: crossword — Caleb’s mountain', { crossword: CW.inheritance })
      ]
    },

    // ------------------------------------------------------------ Joshua 18-21
    {
      id: 'js-shiloh',
      title: 'Shiloh, Refuge & Every Promise Kept',
      range: 'Joshua 18–21',
      color: 'brass',
      beats: [
        read('js18-read', 18, null, 'Read Joshua 18 — the tabernacle at Shiloh',
          'The tabernacle is set up at Shiloh, at the center of the land. Seven tribes still have not received their inheritance, and Joshua asks, “How long are ye slack to go to possess the land, which the LORD God of your fathers hath given you?” He sends men to walk the land and describe it in a book, then casts lots before the LORD. Benjamin’s lot falls between Judah and Joseph.',
          'Is there a gift from God you have been slow to take hold of?'),
        play('js18-game', 'unscramble', 'Play: unscramble', { scrambleWords: ['SHILOH', 'TABERNACLE', 'SLACK', 'LOTS', 'BOOK', 'BENJAMIN', 'SEVEN', 'PARTS'] }),
        read('js19-read', 19, null, 'Read Joshua 19 — the last tribes, and Joshua’s own city',
          'Simeon, Zebulun, Issachar, Asher, Naphtali, and Dan receive their lots. Simeon’s land lies inside Judah’s, because Judah’s portion was too large for them. Only when every tribe has its inheritance does Joshua receive his, and he asks for a modest city, Timnathserah, in the hills of Ephraim. The leader who brought everyone in takes his own share last.',
          'What would it look like to put others’ needs ahead of your own the way Joshua did?'),
        play('js19-game', 'wordsearch', 'Play: word search', words('The last lots', ['SIMEON', 'ZEBULUN', 'ISSACHAR', 'ASHER', 'NAPHTALI', 'DAN', 'TIMNATHSERAH', 'JOSHUA'])),
        read('js20-read', 20, null, 'Read Joshua 20 — cities of refuge',
          'God tells Joshua to appoint the cities of refuge Moses spoke of. Someone who kills another person by accident can run to one, explain the case to the elders at the gate, and be taken in and protected until a fair trial. Six cities are named, spread across the land so that one is always within reach: Kedesh, Shechem, Hebron, Bezer, Ramoth, and Golan.',
          'Who in your life needs a safe place while they wait for justice or healing?'),
        play('js20-game', 'unscramble', 'Play: unscramble', { scrambleWords: ['REFUGE', 'KEDESH', 'SHECHEM', 'HEBRON', 'BEZER', 'RAMOTH', 'GOLAN', 'ELDERS'] }),
        read('js21-read', 21, null, 'Read Joshua 21 — Levite cities, and not one promise failed',
          'The Levites receive forty-eight cities with their pasture lands, scattered among all the tribes, so God’s teachers and worshippers live everywhere in Israel. Then the narrator steps back and sums up the whole book so far: God gave the land, the people rested, and “There failed not ought of any good thing which the LORD had spoken unto the house of Israel; all came to pass.”',
          'Which of God’s promises have you already seen come true in your life?'),
        play('js21-game', 'versebuilder', 'Play: rebuild the verse'),
        summary('js-shiloh-summary', 'Joshua 18-21: The Big Picture',
          'Israel sets up the tabernacle at Shiloh, and Joshua urges the seven remaining tribes to stop delaying. The land is surveyed and divided by lot, and each tribe receives its inheritance, with Joshua taking his own city last. Six cities of refuge are appointed so the innocent can find protection, and the Levites receive forty-eight cities spread across the land. The section ends with one of the great summary verses in the Bible: not one of God’s good promises failed; all came to pass.',
          'After centuries of waiting, from Abraham onward, the promise of land is fulfilled in detail. The God who made the promise kept it.',
          'What promise of God are you still waiting for, and how does this chapter help you keep trusting?'),
        play('js-shiloh-finale', 'crossword', 'Finale: crossword — Shiloh and every promise kept', { crossword: CW.shiloh })
      ]
    },

    // ------------------------------------------------------------ Joshua 22-24
    {
      id: 'js-farewell',
      title: 'As for Me and My House',
      range: 'Joshua 22–24',
      color: 'game',
      beats: [
        read('js22-read', 22, null, 'Read Joshua 22 — an altar by the Jordan, and a war avoided',
          'Their job done, the eastern tribes go home and build a great altar by the Jordan. The other tribes assume the worst and prepare for war. But Phinehas and the leaders go to talk first, and they learn the altar is not for sacrifices: it is a witness that the eastern tribes belong to the LORD too. Everyone is relieved. A misunderstanding that could have become a civil war is solved by asking.',
          'Is there a situation where you have assumed the worst about someone instead of asking first?'),
        play('js22-game', 'unscramble', 'Play: unscramble', { scrambleWords: ['ALTAR', 'JORDAN', 'WITNESS', 'PHINEHAS', 'REUBEN', 'GAD', 'TRESPASS', 'PEACE'] }),
        read('js23-read', 23, null, 'Read Joshua 23 — Joshua’s charge to the leaders',
          'Joshua, now very old, gathers Israel’s leaders. He reminds them that God fought for them, and urges, “Take good heed therefore unto yourselves, that ye love the LORD your God.” He warns them not to mix with the nations’ gods. Then he says something powerful at the end of his life: “I am going the way of all the earth,” and “not one thing hath failed of all the good things which the LORD your God spake.”',
          'What do you want to be able to say about God’s faithfulness at the end of your life?'),
        play('js23-game', 'memorymatch', 'Play: memory match — what goes together', { pairs: [['Rahab', 'A scarlet thread'], ['The Jordan', 'Stood up in a heap'], ['Twelve stones', 'A memorial at Gilgal'], ['Jericho', 'The walls fell down'], ['Achan', 'Hidden treasure'], ['Gibeonites', 'Mouldy bread'], ['Caleb', 'Give me this mountain'], ['Shiloh', 'The tabernacle']] }),
        read('js24-read', 24, null, 'Read Joshua 24 — choose you this day',
          'At Shechem Joshua retells the whole story from Abraham to the land, in God’s own voice. Then he calls for a decision: “choose you this day whom ye will serve... but as for me and my house, we will serve the LORD.” The people answer, “we will serve the LORD,” and Joshua sets up a stone under an oak as a witness. Joshua dies at a hundred and ten, and Joseph’s bones are finally buried in Shechem.',
          'What would it mean for you to say, “As for me and my house, we will serve the LORD”?'),
        play('js24-game', 'fillblank', 'Play: fill in the blank'),
        summary('js-farewell-summary', 'Joshua 22-24: The Big Picture',
          'The eastern tribes return home and build an altar that nearly sparks a civil war, until talking reveals it is a witness of shared faith. Joshua, old and near death, urges Israel’s leaders to love God and stay faithful, reminding them that not one of God’s promises has failed. At Shechem he renews the covenant, retelling Israel’s history and calling everyone to choose whom they will serve. The people promise to serve the LORD. Joshua dies, and Joseph’s bones are laid to rest in the land promised long ago.',
          'Joshua ends not with a victory but with a choice. Every generation has to decide for itself whether it will serve the LORD.',
          'Looking back over Joshua, what has God shown you about courage, obedience, and keeping promises?'),
        play('js-farewell-finale', 'crossword', 'Finale: crossword — as for me and my house', { crossword: CW.farewell })
      ]
    }

  );
})();
