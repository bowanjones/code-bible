// js/arcs/07-judges.js
// Story arcs for the book of Judges: the cycle of forgetting and rescue, Ehud and Deborah,
// Gideon, Abimelech and Jephthah, Samson, and the dark closing chapters when "there was no
// king in Israel". Same shape as js/arcs/02-exodus.js (see the comment at the top of
// js/story-data.js for every field). After editing, run `npm run catalog`.
//
// Judges 19-21 tell of terrible violence. The devotionals name what happened plainly but
// without detail, and point to what the book itself is saying through it.
//
// Shortcuts used below (they produce ordinary beat objects):
//   read(id, chapter, verses, label, reflection, question)
//       verses: null for the whole chapter, [from, to], or [from, to, true] for the
//       last stop of a split chapter (the one that marks the chapter read).
//   play(id, gameId, label, extra)         a game stop; extra holds wordSet etc.
//   summary(id, label, recap, reflection, question)
// Crossword layouts below were generated with scripts/crossword-layout.js.
(function () {
  const BOOK = 'Judges';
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
    cycle: [
      { word: 'BOCHIM', clue: 'The place of weeping where the angel spoke', row: 1, col: 11, dir: 'down' },
      { word: 'THUMBS', clue: 'Adonibezek had cut off kings’ ___ and great toes', row: 0, col: 0, dir: 'across' },
      { word: 'GENERATION', clue: 'Another one arose which knew not the LORD', row: 5, col: 4, dir: 'across' },
      { word: 'BAALIM', clue: 'The gods Israel served after Joshua died', row: 3, col: 1, dir: 'across' },
      { word: 'JUDGES', clue: 'The LORD raised them up to deliver Israel', row: 7, col: 0, dir: 'across' },
      { word: 'SPOILERS', clue: 'God delivered Israel into the hands of these', row: 0, col: 5, dir: 'down' },
      { word: 'COVENANT', clue: '“I will never break my ___ with you”', row: 0, col: 9, dir: 'down' },
      { word: 'WEPT', clue: 'What the people did at Bochim', row: 4, col: 7, dir: 'down' }
    ],
    deborah: [
      { word: 'EHUD', clue: 'The left-handed judge with a hidden dagger', row: 2, col: 0, dir: 'across' },
      { word: 'EGLON', clue: 'The very fat king of Moab', row: 6, col: 7, dir: 'across' },
      { word: 'SHAMGAR', clue: 'He slew 600 Philistines with an ox goad', row: 8, col: 2, dir: 'across' },
      { word: 'DEBORAH', clue: 'Prophetess who judged under a palm tree', row: 2, col: 3, dir: 'down' },
      { word: 'BARAK', clue: 'He would not go to battle unless Deborah went too', row: 6, col: 1, dir: 'across' },
      { word: 'SISERA', clue: 'Jabin’s captain, with 900 chariots of iron', row: 3, col: 7, dir: 'down' },
      { word: 'JAEL', clue: 'She killed Sisera in her tent', row: 0, col: 0, dir: 'down' },
      { word: 'STARS', clue: '“The ___ in their courses fought against Sisera”', row: 3, col: 7, dir: 'across' }
    ],
    gideon: [
      { word: 'GIDEON', clue: 'He was threshing wheat by the winepress', row: 1, col: 4, dir: 'down' },
      { word: 'VALOUR', clue: '“Thou mighty man of ___”', row: 5, col: 1, dir: 'across' },
      { word: 'FLEECE', clue: 'Gideon laid it on the floor, asking for a sign', row: 0, col: 8, dir: 'down' },
      { word: 'LAPPED', clue: 'The 300 ___ water with their hands to their mouths', row: 4, col: 2, dir: 'down' },
      { word: 'PITCHERS', clue: 'The 300 broke these to reveal their lamps', row: 2, col: 3, dir: 'across' },
      { word: 'MIDIAN', clue: 'The enemy that came like grasshoppers', row: 9, col: 0, dir: 'across' },
      { word: 'BARLEY', clue: 'A cake of this tumbled into the Midianite camp in a dream', row: 8, col: 4, dir: 'down' },
      { word: 'EPHOD', clue: 'Gideon made one of gold; it became a snare', row: 12, col: 4, dir: 'across' }
    ],
    jephthah: [
      { word: 'ABIMELECH', clue: 'Gideon’s son who killed seventy brothers to rule', row: 0, col: 2, dir: 'down' },
      { word: 'JOTHAM', clue: 'The youngest son, who told the fable of the trees', row: 6, col: 7, dir: 'across' },
      { word: 'BRAMBLE', clue: 'In the fable, the only tree willing to be king', row: 0, col: 0, dir: 'across' },
      { word: 'MILLSTONE', clue: 'A woman dropped a piece of one on Abimelech’s head', row: 0, col: 8, dir: 'down' },
      { word: 'JEPHTHAH', clue: 'A rejected son who became a judge', row: 1, col: 10, dir: 'down' },
      { word: 'VOW', clue: 'Jephthah said, “I have opened my mouth unto the LORD”', row: 7, col: 6, dir: 'down' },
      { word: 'SHIBBOLETH', clue: 'The word Ephraimites could not say right', row: 8, col: 1, dir: 'across' },
      { word: 'TOB', clue: 'The land where Jephthah lived after being driven out', row: 6, col: 4, dir: 'down' }
    ],
    samson: [
      { word: 'SAMSON', clue: 'A Nazarite from birth, strong but reckless', row: 0, col: 9, dir: 'down' },
      { word: 'MANOAH', clue: 'Samson’s father', row: 1, col: 8, dir: 'across' },
      { word: 'LION', clue: 'Samson tore one apart with his bare hands', row: 3, col: 4, dir: 'across' },
      { word: 'RIDDLE', clue: '“Out of the eater came forth meat”', row: 1, col: 0, dir: 'across' },
      { word: 'FOXES', clue: 'Samson tied 300 of them tail to tail with firebrands', row: 0, col: 11, dir: 'down' },
      { word: 'JAWBONE', clue: 'With this, Samson slew a thousand men', row: 5, col: 4, dir: 'across' },
      { word: 'DELILAH', clue: 'She found out the secret of his strength', row: 0, col: 5, dir: 'down' },
      { word: 'DAGON', clue: 'The Philistine god whose house fell', row: 1, col: 2, dir: 'down' }
    ],
    noking: [
      { word: 'MICAH', clue: 'A man of Ephraim who made a house of gods', row: 4, col: 7, dir: 'down' },
      { word: 'LEVITE', clue: 'Micah hired one to be his priest', row: 0, col: 0, dir: 'down' },
      { word: 'TERAPHIM', clue: 'Household idols, with an ephod and a graven image', row: 4, col: 0, dir: 'across' },
      { word: 'DAN', clue: 'This tribe took Micah’s idols and his priest', row: 7, col: 2, dir: 'down' },
      { word: 'LAISH', clue: 'The quiet city the Danites burned and rebuilt', row: 8, col: 1, dir: 'across' },
      { word: 'GIBEAH', clue: 'The town in Benjamin where a terrible crime happened', row: 0, col: 3, dir: 'down' },
      { word: 'SHILOH', clue: 'Its daughters came out to dance in the vineyards', row: 3, col: 5, dir: 'down' },
      { word: 'KING', clue: '“In those days there was no ___ in Israel”', row: 1, col: 2, dir: 'across' }
    ]
  };

  STORY_ARCS.push(

    // ------------------------------------------------------------ Judges 1-2
    {
      id: 'jg-cycle',
      title: 'The Cycle Begins',
      range: 'Judges 1–2',
      color: 'brass',
      beats: [
        read('jg1-read', 1, null, 'Read Judges 1 — a job left half done',
          'After Joshua dies, the tribes keep fighting for their land, and Judah starts well. But the chapter turns into a list of failures: tribe after tribe “did not drive out” the Canaanites, and lets them stay, often putting them to forced labor instead. Nobody rebels against God outright. They just settle for less than he told them to do, and that slow compromise sets up the whole book.',
          'Where might small compromises be quietly shaping the direction of your life?'),
        play('jg1-game', 'unscramble', 'Play: unscramble', { scrambleWords: ['JUDAH', 'SIMEON', 'BEZEK', 'THUMBS', 'OTHNIEL', 'ACHSAH', 'CANAANITES', 'TRIBUTE'] }),
        read('jg2-read', 2, null, 'Read Judges 2 — a generation that knew not the LORD',
          'The angel of the LORD tells Israel, “I will never break my covenant with you,” but they have broken theirs, and the people weep at Bochim. Then comes the saddest line in the book: “there arose another generation after them, which knew not the LORD.” The chapter lays out the cycle that repeats: Israel turns to other gods, enemies oppress them, they cry out, God raises up a judge, and when the judge dies, they turn away again.',
          'What helps faith pass from one generation to the next, and what can you do about it?'),
        play('jg2-game', 'fillblank', 'Play: fill in the blank'),
        summary('jg-cycle-summary', 'Judges 1-2: The Big Picture',
          'Judges begins after Joshua’s death. The tribes win some battles but repeatedly fail to drive out the Canaanites, choosing coexistence and forced labor instead of obedience. The angel of the LORD confronts them at Bochim. When Joshua’s generation dies, a new one grows up that does not know the LORD or what he did. Chapter 2 then explains the pattern of the whole book: Israel worships Baal, God lets enemies oppress them, they cry out, God raises up a judge to rescue them, and after the judge dies, they fall back again.',
          'Judges is honest about how quickly faith can fade. It also shows a God who keeps rescuing a people who keep forgetting him.',
          'Do you see a cycle like this in your own life? Where are you in it right now?'),
        play('jg-cycle-finale', 'crossword', 'Finale: crossword — the cycle begins', { crossword: CW.cycle })
      ]
    },

    // ------------------------------------------------------------ Judges 3-5
    {
      id: 'jg-deborah',
      title: 'Ehud, Deborah & Jael',
      range: 'Judges 3–5',
      color: 'brass',
      beats: [
        read('jg3-read', 3, null, 'Read Judges 3 — Othniel, Ehud, and Shamgar',
          'The cycle starts. Othniel, Caleb’s nephew, delivers Israel first. Then Moab rules for eighteen years until God raises up Ehud, a left-handed man who hides a dagger on his right thigh. He tells fat King Eglon, “I have a message from God unto thee,” and kills him. The land rests eighty years. Shamgar fights the Philistines with an ox goad. God uses unlikely people and unlikely tools.',
          'What “unlikely” thing about you might God want to use?'),
        play('jg3-game', 'wordsearch', 'Play: word search', words('The first judges', ['OTHNIEL', 'EHUD', 'EGLON', 'MOAB', 'DAGGER', 'MESSAGE', 'SHAMGAR', 'GOAD'])),
        read('jg4-read', 4, null, 'Read Judges 4 — Deborah, Barak, and Jael',
          'Jabin and his general Sisera, with nine hundred chariots of iron, oppress Israel for twenty years. Deborah, a prophetess who judges Israel under a palm tree, calls Barak to fight. He says, “If thou wilt go with me, then I will go.” She goes, but tells him the honor will go to a woman. God routs Sisera’s army, and Sisera flees to the tent of Jael, who kills him with a tent peg.',
          'Is there something God is calling you to do that you will only do if someone goes with you?'),
        play('jg4-game', 'unscramble', 'Play: unscramble', { scrambleWords: ['DEBORAH', 'BARAK', 'SISERA', 'JABIN', 'CHARIOTS', 'KISHON', 'JAEL', 'NAIL'] }),
        read('jg5-read', 5, null, 'Read Judges 5 — the song of Deborah',
          'Deborah and Barak sing about the victory. The song praises God, who marched out ahead of them, and the volunteers who “willingly offered themselves.” It even says “The stars in their courses fought against Sisera.” It scolds the tribes who stayed home, honors Jael, and pictures Sisera’s mother waiting at a window. It ends with a prayer: may those who love God “be as the sun when he goeth forth in his might.”',
          'How might you willingly offer yourself to what God is doing right now?'),
        play('jg5-game', 'versebuilder', 'Play: rebuild the verse'),
        summary('jg-deborah-summary', 'Judges 3-5: The Big Picture',
          'The cycle begins in earnest. Othniel rescues Israel from a Mesopotamian king. Ehud, a left-handed Benjamite, assassinates Moab’s King Eglon and leads Israel to eighty years of rest. Shamgar strikes the Philistines with an ox goad. When Jabin and Sisera oppress Israel with iron chariots, the prophetess Deborah calls Barak to battle, God routs the enemy at the Kishon, and Jael kills Sisera in her tent. Deborah and Barak celebrate in a song that praises God and the people who volunteered.',
          'In these chapters God uses a left-handed man, a farmer’s tool, and two women to save his people. He is not limited by who people expect a hero to be.',
          'Whose courage in these stories most inspires you, and why?'),
        play('jg-deborah-finale', 'crossword', 'Finale: crossword — Ehud, Deborah and Jael', { crossword: CW.deborah })
      ]
    },

    // ------------------------------------------------------------ Judges 6-8
    {
      id: 'jg-gideon',
      title: 'Gideon',
      range: 'Judges 6–8',
      color: 'brass',
      beats: [
        read('jg6a-read', 6, [1, 24], 'Read Judges 6:1-24 — thou mighty man of valour',
          'The Midianites swarm the land like grasshoppers every harvest, and Israel hides in caves. The angel of the LORD finds Gideon threshing wheat in a winepress, hiding from the enemy, and greets him: “The LORD is with thee, thou mighty man of valour.” Gideon objects that his family is poor and “I am the least in my father’s house.” God answers, “Surely I will be with thee.” Gideon builds an altar and calls it Jehovahshalom.',
          'What does God see in you that you have trouble seeing in yourself?'),
        play('jg6a-game', 'unscramble', 'Play: unscramble', { scrambleWords: ['GIDEON', 'MIDIAN', 'WINEPRESS', 'WHEAT', 'VALOUR', 'OPHRAH', 'LEAST', 'PEACE'] }),
        read('jg6b-read', 6, [25, 40, true], 'Read Judges 6:25-40 — a torn-down altar and a fleece',
          'Gideon’s first assignment is at home: tear down his father’s altar to Baal. He does it, but at night, because he is afraid. When the town wants him killed, his father says, let Baal defend himself, and Gideon gets a new name, Jerubbaal. Then the Spirit of the LORD comes upon him, and he gathers an army. Still unsure, he asks God for signs with a fleece, wet and then dry, and God patiently answers.',
          'Where does your obedience to God need to start, maybe close to home?'),
        play('jg6b-game', 'fillblank', 'Play: fill in the blank'),
        read('jg7-read', 7, null, 'Read Judges 7 — three hundred men',
          'Gideon has thirty-two thousand men, and God says that is too many, “lest Israel vaunt themselves against me.” The fearful go home, then God chooses only the three hundred who lap water from their hands. At night they surround the Midianite camp with trumpets and lamps hidden in pitchers, break the pitchers, and shout, “The sword of the LORD, and of Gideon.” The enemy panics and flees.',
          'When has God let you feel weak so that it would be clear the victory was his?'),
        play('jg7-game', 'wordsearch', 'Play: word search', words('Gideon’s three hundred', ['HUNDRED', 'LAPPED', 'WATER', 'TRUMPETS', 'PITCHERS', 'LAMPS', 'SWORD', 'BARLEY'])),
        read('jg8-read', 8, null, 'Read Judges 8 — a crown refused, and an ephod that became a snare',
          'Gideon calms angry Ephraim with a humble answer and pursues the Midianite kings. When Israel asks him to rule over them, he says the right thing: “I will not rule over you, neither shall my son rule over you: the LORD shall rule over you.” But he asks for their gold earrings and makes an ephod, and it becomes “a snare unto Gideon, and to his house.” After he dies, Israel turns to Baal again.',
          'How might something good in your life become a snare if it takes God’s place?'),
        play('jg8-game', 'versebuilder', 'Play: rebuild the verse'),
        summary('jg-gideon-summary', 'Judges 6-8: The Big Picture',
          'When Midian overruns Israel, God calls Gideon, a fearful man hiding in a winepress, a mighty man of valour. Gideon tears down his father’s Baal altar, receives the Spirit, and asks for signs with a fleece. God whittles his army down to three hundred, and they rout Midian at night with trumpets, lamps, and pitchers. Gideon refuses to be king, saying the LORD shall rule. But his golden ephod becomes an idol, and when he dies Israel forgets God again.',
          'Gideon’s story is about God’s patience with a doubting man and God’s power in weakness. Its sad ending shows how even a faithful leader can leave behind a snare.',
          'What does God’s patience with Gideon’s questions teach you about bringing your doubts to him?'),
        play('jg-gideon-finale', 'crossword', 'Finale: crossword — Gideon', { crossword: CW.gideon })
      ]
    },

    // ------------------------------------------------------------ Judges 9-12
    {
      id: 'jg-jephthah',
      title: 'Abimelech, Jephthah & a Hard Vow',
      range: 'Judges 9–12',
      color: 'brass',
      beats: [
        read('jg9-read', 9, null, 'Read Judges 9 — Abimelech, and the fable of the trees',
          'Gideon’s son Abimelech murders seventy of his brothers to make himself king at Shechem. The youngest, Jotham, escapes and shouts a fable from Mount Gerizim: the trees ask the olive, the fig, and the vine to be king, but only the useless bramble agrees. Within three years Abimelech and Shechem turn on each other, and a woman drops a piece of millstone on his head. “Thus God rendered the wickedness of Abimelech.”',
          'Why do you think people who grab power are often the ones least fit to have it?'),
        play('jg9-game', 'wordsearch', 'Play: word search', words('Jotham’s fable', ['ABIMELECH', 'JOTHAM', 'OLIVE', 'FIG', 'VINE', 'BRAMBLE', 'SHECHEM', 'MILLSTONE'])),
        read('jg10-read', 10, null, 'Read Judges 10 — deliver us only, we pray thee',
          'Tola and Jair judge quietly for forty-five years. Then Israel serves the gods of every nation around them, and the Philistines and Ammonites oppress them. When they cry out, God says, “Go and cry unto the gods which ye have chosen.” The people answer, “We have sinned... deliver us only, we pray thee, this day,” and they put away their idols. Then this tender line: “his soul was grieved for the misery of Israel.”',
          'What does it mean to you that God is grieved by your misery, even when it is your own fault?'),
        play('jg10-game', 'fillblank', 'Play: fill in the blank'),
        read('jg11-read', 11, null, 'Read Judges 11 — Jephthah and his vow',
          'Jephthah, rejected by his brothers because his mother was a harlot, is asked to lead Israel against Ammon. He sends a careful message about the history of the land, then the Spirit of the LORD comes on him. But before the battle he makes a rash vow to sacrifice whatever comes out of his house first. It is his only daughter. He says, “I have opened my mouth unto the LORD, and I cannot go back.” It is one of the Bible’s most heartbreaking stories.',
          'Why do you think the Bible includes stories like this without explaining or approving them?'),
        play('jg11-game', 'unscramble', 'Play: unscramble', { scrambleWords: ['JEPHTHAH', 'GILEAD', 'TOB', 'AMMON', 'VOW', 'DAUGHTER', 'TIMBRELS', 'MIZPEH'] }),
        read('jg12-read', 12, null, 'Read Judges 12 — Shibboleth',
          'The men of Ephraim pick a fight with Jephthah for not inviting them to battle, the same complaint they made to Gideon. This time it ends in civil war. At the fords of the Jordan, Ephraimites are caught because they cannot pronounce “Shibboleth” and say “Sibboleth” instead. Forty-two thousand die. Then three minor judges, Ibzan, Elon, and Abdon, are briefly listed. Israel is now fighting itself.',
          'How can you keep small offenses from growing into real division?'),
        play('jg12-game', 'wordsearch', 'Play: word search', words('Shibboleth', ['EPHRAIM', 'JORDAN', 'PASSAGES', 'SHIBBOLETH', 'IBZAN', 'ELON', 'ABDON', 'GILEADITES'])),
        summary('jg-jephthah-summary', 'Judges 9-12: The Big Picture',
          'Gideon’s son Abimelech kills his brothers to become king, and Jotham’s fable of the trees predicts the disaster that follows: Abimelech and Shechem destroy each other. After two quiet judges, Israel falls into deep idolatry, then truly repents, and God is grieved by their suffering. Jephthah, a rejected son, leads Israel against Ammon, but his rash vow costs him his daughter. Ephraim’s jealousy leads to civil war at the Jordan. The book is getting darker.',
          'These chapters show leaders growing worse and Israel turning against itself. Yet God still hears when his people cry out, and his heart grieves for them.',
          'How do you respond when even the “good” characters in a story make terrible choices?'),
        play('jg-jephthah-finale', 'crossword', 'Finale: crossword — Abimelech and Jephthah', { crossword: CW.jephthah })
      ]
    },

    // ------------------------------------------------------------ Judges 13-16
    {
      id: 'jg-samson',
      title: 'Samson',
      range: 'Judges 13–16',
      color: 'brass',
      beats: [
        read('jg13-read', 13, null, 'Read Judges 13 — a son promised',
          'The Philistines rule Israel for forty years. An angel appears to Manoah’s wife, who has no children, and promises a son who will be a Nazarite from birth: no razor on his head, and “he shall begin to deliver Israel out of the hand of the Philistines.” Manoah prays to know how to raise the child. The angel ascends in the altar flame. Samson is born, and the Spirit of the LORD begins to move him.',
          'If you are a parent or mentor, what would you want to ask God about raising the people in your care?'),
        play('jg13-game', 'unscramble', 'Play: unscramble', { scrambleWords: ['MANOAH', 'ZORAH', 'NAZARITE', 'RAZOR', 'ANGEL', 'FLAME', 'WONDERFULLY', 'SAMSON'] }),
        read('jg14-read', 14, null, 'Read Judges 14 — a lion and a riddle',
          'Samson wants a Philistine wife from Timnath against his parents’ wishes. On the way he tears a lion apart with his bare hands, and later finds honey in its carcass. At the wedding feast he poses a riddle: “Out of the eater came forth meat, and out of the strong came forth sweetness.” His bride pries the answer out of him for her people, and the feast ends in anger and violence.',
          'Samson was gifted but driven by what he wanted. Where do your desires need God’s direction?'),
        play('jg14-game', 'wordsearch', 'Play: word search', words('The lion and the riddle', ['TIMNATH', 'LION', 'HONEY', 'CARCASE', 'RIDDLE', 'EATER', 'SWEETNESS', 'FEAST'])),
        read('jg15-read', 15, null, 'Read Judges 15 — foxes and a jawbone',
          'Samson’s revenge escalates: he ties three hundred foxes tail to tail with torches and burns the Philistines’ grain, and they burn his wife and her father. The men of Judah hand Samson over bound, but the Spirit comes on him, the ropes melt like flax, and he kills a thousand with a donkey’s jawbone. Then, nearly dying of thirst, he prays, and God opens a spring for him.',
          'Even in Samson’s messy story, God answers his cry for water. What does that tell you about God?'),
        play('jg15-game', 'unscramble', 'Play: unscramble', { scrambleWords: ['FOXES', 'FIREBRANDS', 'CORN', 'JAWBONE', 'THOUSAND', 'JUDAH', 'THIRST', 'LEHI'] }),
        read('jg16a-read', 16, [1, 22], 'Read Judges 16:1-22 — Samson and Delilah',
          'Delilah is paid by the Philistine lords to discover the secret of Samson’s strength. Three times he lies, and three times she betrays him. Finally “he told her all his heart.” While he sleeps, his hair is shaved, and the saddest line follows: “he wist not that the LORD was departed from him.” Blinded and chained, he grinds grain in prison. But his hair begins to grow again.',
          'What does “the hair began to grow again” say to you about God after failure?'),
        play('jg16a-game', 'wordsearch', 'Play: word search', words('Samson and Delilah', ['DELILAH', 'WITHS', 'ROPES', 'LOCKS', 'RAZOR', 'SHAVEN', 'GAZA', 'PRISON'])),
        read('jg16b-read', 16, [23, 31, true], 'Read Judges 16:23-31 — remember me, I pray thee',
          'The Philistines throw a feast to their god Dagon and bring blind Samson out to mock him. Standing between the pillars, Samson prays, “O Lord GOD, remember me, I pray thee, and strengthen me, I pray thee, only this once.” He pushes, the house falls, and he dies with the Philistines. Samson’s life was full of failure, yet his final prayer was heard, and Hebrews 11 lists him among the faithful.',
          'Is there a part of your life where you need to pray, “Remember me, and strengthen me”?'),
        play('jg16b-game', 'versebuilder', 'Play: rebuild the verse'),
        summary('jg-samson-summary', 'Judges 13-16: The Big Picture',
          'An angel announces Samson’s birth as a Nazarite who will begin to deliver Israel from the Philistines. Samson grows up with God’s Spirit and enormous strength, but he follows his own desires: a Philistine wife, a riddle that ends in violence, revenge with foxes and fire, and a thousand killed with a jawbone. Delilah betrays him for money, his hair is cut, God’s strength leaves him, and he is blinded and imprisoned. In the end he prays one last time and brings down Dagon’s temple.',
          'Samson is a hero and a warning at the same time. God worked through him despite his choices, and heard him when he finally called out in humility.',
          'What do you take away from Samson: a warning, an encouragement, or both?'),
        play('jg-samson-finale', 'crossword', 'Finale: crossword — Samson', { crossword: CW.samson })
      ]
    },

    // ------------------------------------------------------------ Judges 17-21
    {
      id: 'jg-noking',
      title: 'No King in Israel',
      range: 'Judges 17–21',
      color: 'game',
      beats: [
        read('jg17-read', 17, null, 'Read Judges 17 — Micah’s homemade religion',
          'A man named Micah steals silver from his mother, gives it back, and she uses it to make an idol. Micah builds a shrine, makes an ephod and teraphim, and hires a wandering Levite as his personal priest, saying, “Now know I that the LORD will do me good.” The book explains what is wrong: “every man did that which was right in his own eyes.” It is religion made to order.',
          'Where are you tempted to build a faith that fits your preferences instead of God’s word?'),
        play('jg17-game', 'fillblank', 'Play: fill in the blank'),
        read('jg18-read', 18, null, 'Read Judges 18 — the tribe of Dan takes a priest',
          'The tribe of Dan has not taken its land, so it sends spies who find the peaceful town of Laish. On the way, six hundred armed Danites steal Micah’s idols and talk his priest into coming with them. Micah protests, “Ye have taken away my gods which I made,” a line that shows how empty they were. The Danites destroy Laish and set up the idols. A whole tribe now has its own false worship.',
          'What does Micah’s complaint about “my gods which I made” say about the things people trust instead of God?'),
        play('jg18-game', 'memorymatch', 'Play: memory match — what goes together', { pairs: [['Ehud', 'A left-handed dagger'], ['Deborah', 'Judged under a palm tree'], ['Jael', 'A tent nail'], ['Gideon', 'A fleece, wet and dry'], ['The three hundred', 'Trumpets and pitchers'], ['Jotham', 'The fable of the trees'], ['Jephthah', 'A rash vow'], ['Samson', 'A riddle about a lion']] }),
        read('jg19-read', 19, null, 'Read Judges 19 — a crime at Gibeah',
          'This is one of the darkest chapters in Scripture. A Levite and his concubine stay the night in Gibeah of Benjamin, and men of the town surround the house. The woman is handed over, abused all night, and dies. The Levite’s response is shocking too. The chapter says nothing like it had happened since the exodus. The Bible tells it to show how far a people with no fear of God can fall, and who suffers most when they do.',
          'How does this chapter make you feel about the need for God’s justice and protection of the vulnerable?'),
        play('jg19-game', 'unscramble', 'Play: unscramble', { scrambleWords: ['LEVITE', 'BETHLEHEM', 'GIBEAH', 'BENJAMIN', 'JEBUS', 'EPHRAIM', 'HOSPITALITY', 'JUSTICE'] }),
        read('jg20-read', 20, null, 'Read Judges 20 — Israel against Benjamin',
          'The tribes gather at Mizpeh, hear what happened, and demand that Benjamin hand over the guilty men. Benjamin refuses and goes to war against the rest of Israel, including seven hundred left-handed slingers who “could sling stones at an hair breadth, and not miss.” Israel loses twice, weeps and fasts before the LORD at Bethel, and wins the third battle. Benjamin is nearly wiped out. Justice has become civil war.',
          'Why do you think Israel only began to fast and weep before God after two defeats?'),
        play('jg20-game', 'wordsearch', 'Play: word search', words('Civil war', ['MIZPEH', 'BENJAMIN', 'GIBEAH', 'SLING', 'STONES', 'BETHEL', 'FASTED', 'RIMMON'])),
        read('jg21-read', 21, null, 'Read Judges 21 — no king in Israel',
          'Israel regrets that one tribe is almost gone, but they have sworn not to give their daughters to Benjamin. Their solutions are violent and twisted: destroying Jabeshgilead and seizing women dancing at Shiloh. The book ends with its verdict on the whole era: “In those days there was no king in Israel: every man did that which was right in his own eyes.” Israel needs a better king, and ultimately the true King.',
          'What would it look like in your life to stop doing what is right in your own eyes and let God be King?'),
        play('jg21-game', 'versebuilder', 'Play: rebuild the verse'),
        summary('jg-noking-summary', 'Judges 17-21: The Big Picture',
          'The last chapters of Judges show Israel at its worst. Micah sets up a homemade shrine with a hired Levite, and the tribe of Dan steals both to set up their own idolatry. In Gibeah of Benjamin, a horrific crime against a Levite’s concubine leads to war between Benjamin and the rest of Israel, and Benjamin is almost destroyed. Israel’s attempts to repair the damage involve more violence. The repeated refrain sums it up: there was no king in Israel, and everyone did what was right in their own eyes.',
          'Judges ends in darkness so that the reader will long for a faithful king. The story that follows, beginning quietly in Ruth, leads to David, and ultimately to Jesus.',
          'Looking back over Judges, where do you see God’s mercy shining through such dark times?'),
        play('jg-noking-finale', 'crossword', 'Finale: crossword — no king in Israel', { crossword: CW.noking })
      ]
    }

  );
})();
