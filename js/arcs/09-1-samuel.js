// js/arcs/09-1-samuel.js
// Story arcs for the book of 1 Samuel: Hannah's prayer and Samuel's call, the ark captured and returned, Israel asks for a
// king, Saul's rise and fall, David and Goliath, Jonathan's friendship, David on the run, and
// Saul's death on Mount Gilboa.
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
  const BOOK = '1 Samuel';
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
    cw_1sa_hannah: [
      { word: 'HANNAH', clue: 'She prayed so hard Eli thought she was drunk', row: 6, col: 2, dir: 'across' },
      { word: 'SAMUEL', clue: '“Asked of God”: Hannah’s son', row: 4, col: 3, dir: 'across' },
      { word: 'ELI', clue: 'The old priest at Shiloh', row: 2, col: 0, dir: 'across' },
      { word: 'PENINNAH', clue: 'Hannah’s rival, who provoked her', row: 0, col: 0, dir: 'across' },
      { word: 'SHILOH', clue: 'Where the tabernacle stood', row: 5, col: 2, dir: 'down' },
      { word: 'COAT', clue: 'Hannah made Samuel a little one every year', row: 2, col: 5, dir: 'across' },
      { word: 'HEARETH', clue: '“Speak; for thy servant ___”', row: 0, col: 7, dir: 'down' },
      { word: 'PRECIOUS', clue: 'The word of the LORD was ___ in those days', row: 0, col: 0, dir: 'down' }
    ],
    cw_1sa_ark: [
      { word: 'ARK', clue: 'Israel took it into battle and lost it', row: 0, col: 3, dir: 'across' },
      { word: 'ICHABOD', clue: 'His name means the glory has departed', row: 3, col: 2, dir: 'down' },
      { word: 'DAGON', clue: 'The Philistine god that fell on its face', row: 9, col: 2, dir: 'across' },
      { word: 'ASHDOD', clue: 'The first city the ark was taken to', row: 5, col: 0, dir: 'across' },
      { word: 'CART', clue: 'The ark came home on a new one', row: 5, col: 8, dir: 'down' },
      { word: 'KINE', clue: 'KJV word for the cows that pulled it', row: 0, col: 5, dir: 'down' },
      { word: 'MIZPEH', clue: 'Where Israel gathered to fast and confess', row: 3, col: 1, dir: 'across' },
      { word: 'EBENEZER', clue: '“Hitherto hath the LORD helped us”', row: 7, col: 1, dir: 'across' }
    ],
    cw_1sa_king: [
      { word: 'SAUL', clue: 'Israel’s first king, from Benjamin', row: 6, col: 3, dir: 'across' },
      { word: 'KISH', clue: 'Saul’s father, who lost his donkeys', row: 8, col: 1, dir: 'across' },
      { word: 'SEER', clue: 'The old word for a prophet like Samuel', row: 8, col: 3, dir: 'down' },
      { word: 'ANOINTED', clue: 'What Samuel did with a vial of oil', row: 3, col: 0, dir: 'across' },
      { word: 'STUFF', clue: 'Saul hid himself among it', row: 0, col: 0, dir: 'across' },
      { word: 'NAHASH', clue: 'The Ammonite who threatened Jabeshgilead', row: 3, col: 4, dir: 'down' },
      { word: 'THUNDER', clue: 'Samuel called it down at wheat harvest', row: 0, col: 1, dir: 'down' },
      { word: 'PRAY', clue: 'Samuel would not cease to ___ for Israel', row: 11, col: 2, dir: 'across' }
    ],
    cw_1sa_saulfails: [
      { word: 'GILGAL', clue: 'Where Saul offered the sacrifice too soon', row: 1, col: 11, dir: 'down' },
      { word: 'JONATHAN', clue: 'Saul’s son who trusted God against the garrison', row: 5, col: 5, dir: 'across' },
      { word: 'MICHMASH', clue: 'The pass where Jonathan climbed', row: 0, col: 8, dir: 'down' },
      { word: 'HONEY', clue: 'Jonathan tasted it, not knowing his father’s oath', row: 9, col: 2, dir: 'across' },
      { word: 'AGAG', clue: 'The Amalekite king Saul spared', row: 4, col: 1, dir: 'down' },
      { word: 'OBEY', clue: 'To ___ is better than sacrifice', row: 9, col: 3, dir: 'down' },
      { word: 'MANTLE', clue: 'Saul tore Samuel’s as he turned to go', row: 4, col: 0, dir: 'across' },
      { word: 'REJECTED', clue: 'What God did to Saul as king', row: 3, col: 5, dir: 'down' }
    ],
    cw_1sa_goliath: [
      { word: 'DAVID', clue: 'The youngest son, keeping the sheep', row: 1, col: 6, dir: 'down' },
      { word: 'JESSE', clue: 'David’s father, from Bethlehem', row: 6, col: 0, dir: 'across' },
      { word: 'HEART', clue: 'The LORD looketh on the ___', row: 0, col: 8, dir: 'down' },
      { word: 'HARP', clue: 'David played it to soothe Saul', row: 0, col: 8, dir: 'across' },
      { word: 'GOLIATH', clue: 'The champion of Gath', row: 4, col: 3, dir: 'across' },
      { word: 'SLING', clue: 'David’s weapon of choice', row: 7, col: 4, dir: 'across' },
      { word: 'STONES', clue: 'David chose five smooth ones from the brook', row: 2, col: 4, dir: 'down' },
      { word: 'BEAR', clue: 'With a lion, it threatened David’s flock', row: 5, col: 1, dir: 'down' }
    ],
    cw_1sa_jonathan: [
      { word: 'JONATHAN', clue: 'His soul was knit with David’s', row: 0, col: 3, dir: 'down' },
      { word: 'ROBE', clue: 'Jonathan gave David this, with his sword and bow', row: 3, col: 5, dir: 'down' },
      { word: 'THOUSANDS', clue: 'Saul hath slain his ___', row: 4, col: 3, dir: 'across' },
      { word: 'JAVELIN', clue: 'Saul threw one at David while he played', row: 2, col: 7, dir: 'across' },
      { word: 'MICHAL', clue: 'Saul’s daughter who loved David', row: 0, col: 7, dir: 'across' },
      { word: 'WINDOW', clue: 'David escaped through one at night', row: 6, col: 7, dir: 'across' },
      { word: 'ARROWS', clue: 'Jonathan’s secret signal', row: 1, col: 0, dir: 'across' },
      { word: 'COVENANT', clue: 'What Jonathan and David made before the LORD', row: 0, col: 9, dir: 'down' }
    ],
    cw_1sa_cave: [
      { word: 'NOB', clue: 'The city of priests where David got bread', row: 4, col: 1, dir: 'across' },
      { word: 'SHEWBREAD', clue: 'The holy bread the priest gave David', row: 8, col: 2, dir: 'across' },
      { word: 'DOEG', clue: 'The Edomite who betrayed the priests', row: 0, col: 4, dir: 'across' },
      { word: 'ADULLAM', clue: 'The cave where David’s band gathered', row: 3, col: 9, dir: 'down' },
      { word: 'ABIATHAR', clue: 'The one priest who escaped to David', row: 3, col: 3, dir: 'down' },
      { word: 'KEILAH', clue: 'The town David saved from the Philistines', row: 3, col: 5, dir: 'across' },
      { word: 'ENGEDI', clue: 'Where David spared Saul in a cave', row: 0, col: 6, dir: 'down' },
      { word: 'SKIRT', clue: 'David cut off the edge of Saul’s robe (KJV word)', row: 10, col: 0, dir: 'across' }
    ],
    cw_1sa_abigail: [
      { word: 'ABIGAIL', clue: 'A woman of good understanding, Nabal’s wife', row: 3, col: 3, dir: 'across' },
      { word: 'NABAL', clue: 'His name means fool, and folly was with him', row: 8, col: 2, dir: 'across' },
      { word: 'CARMEL', clue: 'Where Nabal sheared his sheep', row: 2, col: 7, dir: 'down' },
      { word: 'ABISHAI', clue: 'He went with David into Saul’s camp at night', row: 3, col: 3, dir: 'down' },
      { word: 'SPEAR', clue: 'David took it from beside the sleeping Saul', row: 0, col: 2, dir: 'across' },
      { word: 'CRUSE', clue: 'The water container David also took', row: 6, col: 0, dir: 'across' },
      { word: 'ACHISH', clue: 'The king of Gath who sheltered David', row: 0, col: 5, dir: 'down' },
      { word: 'ZIKLAG', clue: 'The town Achish gave David', row: 0, col: 9, dir: 'down' }
    ],
    cw_1sa_gilboa: [
      { word: 'ENDOR', clue: 'Where Saul visited a woman with a familiar spirit', row: 9, col: 8, dir: 'across' },
      { word: 'ZIKLAG', clue: 'David’s town, burned by raiders', row: 4, col: 5, dir: 'down' },
      { word: 'AMALEKITES', clue: 'They took the families captive', row: 6, col: 0, dir: 'across' },
      { word: 'EGYPTIAN', clue: 'An abandoned servant who led David to the raiders', row: 0, col: 2, dir: 'down' },
      { word: 'GILBOA', clue: 'The mountain where Saul died', row: 1, col: 2, dir: 'across' },
      { word: 'BETHSHAN', clue: 'Its wall held the bodies of Saul and his sons', row: 2, col: 9, dir: 'down' },
      { word: 'JABESH', clue: 'Its men gave Saul an honorable burial', row: 3, col: 6, dir: 'across' },
      { word: 'ENCOURAGED', clue: 'David ___ himself in the LORD his God', row: 0, col: 0, dir: 'down' }
    ]
  };

  STORY_ARCS.push(

    // ------------------------------------------------------------ 1 Samuel 1-3
    {
      id: '1sa-hannah',
      title: 'Hannah’s Prayer & Samuel’s Call',
      range: '1 Samuel 1–3',
      color: 'brass',
      beats: [
        read('1sa1-read', 1, null, 'Read 1 Samuel 1 — Hannah prays for a son',
          'Hannah has no children, and her rival Peninnah mocks her year after year. At the tabernacle in Shiloh she pours out her soul so intensely that Eli the priest thinks she is drunk. She promises that if God gives her a son, she will give him back. God remembers her, and Samuel is born. Later she says, “For this child I prayed,” and she keeps her promise.',
          'What deep longing could you pour out honestly to God, the way Hannah did?'),
        play('1sa1-game', 'fillblank', 'Play: fill in the blank'),
        read('1sa2-read', 2, null, 'Read 1 Samuel 2 — Hannah’s song, and Eli’s sons',
          'Hannah sings: “There is none holy as the LORD.” God lifts the poor from the dust and humbles the proud. Meanwhile Eli’s sons, Hophni and Phinehas, abuse their position as priests, and “they knew not the LORD.” Young Samuel grows up serving God, wearing the little coat his mother brings each year. God warns Eli: “them that honour me I will honour.”',
          'Who in your life needs to see a faithful example the way young Samuel needed one?'),
        play('1sa2-game', 'wordsearch', 'Play: word search', words('Hannah’s song', ['HANNAH', 'SONG', 'ROCK', 'HOLY', 'HOPHNI', 'PHINEHAS', 'COAT', 'SHILOH'])),
        read('1sa3-read', 3, null, 'Read 1 Samuel 3 — Speak; for thy servant heareth',
          '“The word of the LORD was precious in those days.” One night God calls the boy Samuel three times, and he keeps running to Eli. Finally Eli understands, and Samuel answers, “Speak; for thy servant heareth.” The message is hard, about judgment on Eli’s house, but Samuel tells it all. God was with him and let “none of his words fall to the ground.”',
          'How can you make space this week to listen for God, and not just talk to him?'),
        play('1sa3-game', 'versebuilder', 'Play: rebuild the verse'),
        summary('1sa-hannah-summary', '1 Samuel 1-3: The Big Picture',
          'Hannah, childless and mocked, prays at Shiloh and promises her son to God. Samuel is born, and she brings him to serve with Eli the priest, singing a song about the God who lifts up the humble. Eli’s sons are corrupt priests who despise the offerings, and a prophet warns of judgment on Eli’s family. In a time when God’s word is rare, the boy Samuel hears God call his name, answers, “Speak; for thy servant heareth,” and grows into a prophet all Israel trusts.',
          'At the end of Judges hardly anyone listened to God. Now a praying mother and a listening boy begin to turn the story of the whole nation around.',
          'What would it look like for you to be both a Hannah who prays and a Samuel who listens?'),
        play('1sa-hannah-finale', 'crossword', 'Finale: crossword — hannah’s prayer & samuel’s call', { crossword: CW.cw_1sa_hannah })
      ]
    },

    // ------------------------------------------------------------ 1 Samuel 4-7
    {
      id: '1sa-ark',
      title: 'The Ark Captured & Returned',
      range: '1 Samuel 4–7',
      color: 'brass',
      beats: [
        read('1sa4-read', 4, null, 'Read 1 Samuel 4 — the ark is taken',
          'Israel loses a battle to the Philistines and decides to bring the ark to the front lines, as if it were a lucky charm. It doesn’t work. The ark is captured, Hophni and Phinehas are killed, and when old Eli hears the news he falls and dies. His grieving daughter-in-law names her son Ichabod, saying, “The glory is departed from Israel.”',
          'Do you ever treat God like a good-luck charm instead of the Lord you follow?'),
        play('1sa4-game', 'unscramble', 'Play: unscramble', { scrambleWords: ['ARK', 'APHEK', 'HOPHNI', 'PHINEHAS', 'ELI', 'ICHABOD', 'GLORY', 'DEPARTED'] }),
        read('1sa5-read', 5, null, 'Read 1 Samuel 5 — Dagon falls before the ark',
          'The Philistines put the ark in their god Dagon’s temple as a trophy. The next morning Dagon is face down before it. They set him up again, and the next morning he has fallen again, with his head and hands broken off. Plague breaks out in every city where the ark goes. Israel’s God doesn’t need rescuing; he defends his own name.',
          'What would it look like for the idols in your life to fall down before God?'),
        play('1sa5-game', 'wordsearch', 'Play: word search', words('Dagon falls', ['DAGON', 'ASHDOD', 'GATH', 'EKRON', 'HEAD', 'HANDS', 'TEMPLE', 'MORNING'])),
        read('1sa6-read', 6, null, 'Read 1 Samuel 6 — the ark comes home on a cart',
          'After seven months the Philistines send the ark back on a new cart pulled by two cows that have just calved. Against their instincts the cows walk straight to Israel, lowing as they go, which shows the LORD is at work. The people of Bethshemesh rejoice but then look into the ark and are struck down. They ask, “Who is able to stand before this holy LORD God?”',
          'How do you hold together joy at God’s presence and reverence for his holiness?'),
        read('1sa7-read', 7, null, 'Read 1 Samuel 7 — Ebenezer: hitherto hath the LORD helped us',
          'Twenty years later Samuel tells Israel to put away their foreign gods and “prepare your hearts unto the LORD, and serve him only.” They gather at Mizpeh to fast and confess. When the Philistines attack, God thunders and they flee. Samuel sets up a stone and names it Ebenezer, saying, “Hitherto hath the LORD helped us.”',
          'What would your own Ebenezer stone mark, a place where you can say God has helped you this far?'),
        play('1sa7-game', 'fillblank', 'Play: fill in the blank'),
        summary('1sa-ark-summary', '1 Samuel 4-7: The Big Picture',
          'Israel carries the ark into battle like a charm, and the Philistines capture it. Eli’s sons die, Eli dies at the news, and a baby is named Ichabod because the glory has departed. But in the Philistine temple their god Dagon falls before the ark, and plagues follow it from city to city until the Philistines send it home on a cart. Twenty years later Samuel calls Israel to true repentance. God routs the Philistines, and Samuel sets up the Ebenezer stone.',
          'God cannot be used or captured. He brings himself home, and he helps his people when they return to him with their whole heart.',
          'Where do you need to stop using God and start serving him only?'),
        play('1sa-ark-finale', 'crossword', 'Finale: crossword — the ark captured & returned', { crossword: CW.cw_1sa_ark })
      ]
    },

    // ------------------------------------------------------------ 1 Samuel 8-12
    {
      id: '1sa-king',
      title: 'Give Us a King',
      range: '1 Samuel 8–12',
      color: 'brass',
      beats: [
        read('1sa8-read', 8, null, 'Read 1 Samuel 8 — make us a king like all the nations',
          'Samuel’s sons take bribes, and the elders ask for “a king to judge us like all the nations.” Samuel is hurt, but God tells him, “they have not rejected thee, but they have rejected me.” Samuel warns them what a king will take: their sons, daughters, fields, and a tenth of everything. The people insist anyway. They want to be like everyone else.',
          'Where are you tempted to want what everyone else has instead of what God offers?'),
        play('1sa8-game', 'unscramble', 'Play: unscramble', { scrambleWords: ['ELDERS', 'RAMAH', 'KING', 'NATIONS', 'REJECTED', 'TENTH', 'SERVANTS', 'BRIBES'] }),
        read('1sa9-read', 9, null, 'Read 1 Samuel 9 — Saul looking for lost donkeys',
          'Saul, a tall, impressive young man from Benjamin, is out searching for his father’s lost donkeys. When he can’t find them, his servant suggests asking the seer in the next town. That seer is Samuel, and God had told him the day before that this man was coming. Saul thinks he’s on an errand. God is arranging his future.',
          'Looking back, when has an ordinary errand turned out to be God’s guidance?'),
        read('1sa10-read', 10, null, 'Read 1 Samuel 10 — Saul anointed, and hiding among the baggage',
          'Samuel pours oil on Saul’s head, and everything happens just as he predicted: men bring news of the donkeys, and the Spirit of God comes upon Saul so that he prophesies. Later, when Samuel gathers Israel to choose the king by lot and Saul is chosen, they can’t find him. He has “hid himself among the stuff.” The people shout, “God save the king.”',
          'Why do you think Saul hid? What makes you want to hide from what God calls you to?'),
        play('1sa10-game', 'wordsearch', 'Play: word search', words('Saul is chosen', ['SAUL', 'KISH', 'OIL', 'ANOINTED', 'PROPHETS', 'STUFF', 'LOTS', 'MIZPEH'])),
        read('1sa11-read', 11, null, 'Read 1 Samuel 11 — Saul rescues Jabeshgilead',
          'Nahash the Ammonite threatens to gouge out the right eye of every man in Jabeshgilead. When the news reaches Saul, the Spirit of God comes on him, he summons Israel, and they rescue the city. Some had doubted Saul, but he refuses to punish them: “for to day the LORD hath wrought salvation in Israel.” The kingdom is renewed at Gilgal.',
          'How do you respond to people who doubted you once you succeed?'),
        read('1sa12-read', 12, null, 'Read 1 Samuel 12 — Samuel’s farewell',
          'Samuel asks the nation, “Whose ox have I taken?” and they confirm he has been honest. He reviews their history and calls down thunder at harvest to show their sin in asking for a king. Yet he promises not to give up on them: “God forbid that I should sin against the LORD in ceasing to pray for you.” Only fear the LORD, he says, and serve him.',
          'Who could you commit to keep praying for, even when they don’t take your advice?'),
        play('1sa12-game', 'versebuilder', 'Play: rebuild the verse'),
        summary('1sa-king-summary', '1 Samuel 8-12: The Big Picture',
          'Samuel grows old and his sons are corrupt, so the elders demand a king like the other nations. God tells Samuel they are rejecting God, not him, and Samuel warns what kings will take. Still, God gives them Saul, a tall Benjamite found while searching for donkeys. Samuel anoints him, the Spirit comes upon him, and though he hides at his public selection, he soon leads Israel to rescue Jabeshgilead. Samuel retires with a final appeal: fear the LORD and serve him with all your heart.',
          'God gave Israel what they asked for, but not without warning them. Even in a choice he didn’t want, he kept working and kept calling them back.',
          'Is there something you asked God for that turned out differently than you expected?'),
        play('1sa-king-finale', 'crossword', 'Finale: crossword — give us a king', { crossword: CW.cw_1sa_king })
      ]
    },

    // ------------------------------------------------------------ 1 Samuel 13-15
    {
      id: '1sa-saulfails',
      title: 'To Obey Is Better Than Sacrifice',
      range: '1 Samuel 13–15',
      color: 'brass',
      beats: [
        read('1sa13-read', 13, null, 'Read 1 Samuel 13 — Saul cannot wait',
          'With the Philistines massing and his army slipping away, Saul is told to wait seven days for Samuel. On the seventh day, when Samuel hasn’t yet arrived, Saul offers the sacrifice himself. Samuel arrives just as he finishes: “Thou hast done foolishly.” Saul’s kingdom will not last; God has sought “a man after his own heart.”',
          'When you feel pressure, are you tempted to take shortcuts with God? What does waiting look like for you?'),
        play('1sa13-game', 'wordsearch', 'Play: word search', words('Saul’s foolish sacrifice', ['SAUL', 'GILGAL', 'SEVEN', 'WAIT', 'OFFERING', 'FOOLISHLY', 'HEART', 'SMITH'])),
        read('1sa14-read', 14, null, 'Read 1 Samuel 14 — Jonathan’s faith at Michmash',
          'While Saul sits under a pomegranate tree, his son Jonathan and his armourbearer climb toward a Philistine outpost, trusting that “there is no restraint to the LORD to save by many or by few.” God gives them a victory that starts a rout. But Saul’s rash vow that no one may eat nearly costs Jonathan his life, until the people rescue him.',
          'What step of faith could you take this week, trusting God to work through little?'),
        play('1sa14-game', 'unscramble', 'Play: unscramble', { scrambleWords: ['JONATHAN', 'MICHMASH', 'ARMOURBEARER', 'CRAG', 'HONEY', 'OATH', 'RESCUED', 'FEW'] }),
        read('1sa15-read', 15, null, 'Read 1 Samuel 15 — Saul and the Amalekites',
          'God tells Saul to destroy Amalek completely. Saul wins but keeps King Agag and the best animals, then claims he saved them for sacrifice. Samuel answers with words that echo through Scripture: “to obey is better than sacrifice.” Saul admits his sin but cares more about how he looks to the people. God rejects him as king, and Samuel mourns.',
          'Is there an area where you are offering God “sacrifices” instead of simple obedience?'),
        play('1sa15-game', 'fillblank', 'Play: fill in the blank'),
        summary('1sa-saulfails-summary', '1 Samuel 13-15: The Big Picture',
          'Saul’s reign begins to unravel. Pressured by the Philistines, he offers a sacrifice instead of waiting for Samuel, and learns that God will seek a man after his own heart. His son Jonathan shows real faith, attacking a Philistine garrison with one companion and sparking a great victory, but Saul’s rash oath nearly gets Jonathan killed. Finally, Saul disobeys God’s command about Amalek, keeping the best for himself, and Samuel declares that God has rejected him as king.',
          'Saul kept doing religious things while ignoring what God actually said. Jonathan, by contrast, simply trusted God and acted.',
          'What is the difference between looking religious and actually obeying God, in your life?'),
        play('1sa-saulfails-finale', 'crossword', 'Finale: crossword — to obey is better than sacrifice', { crossword: CW.cw_1sa_saulfails })
      ]
    },

    // ------------------------------------------------------------ 1 Samuel 16-17
    {
      id: '1sa-goliath',
      title: 'David & Goliath',
      range: '1 Samuel 16–17',
      color: 'brass',
      beats: [
        read('1sa16-read', 16, null, 'Read 1 Samuel 16 — the LORD looketh on the heart',
          'God sends Samuel to Bethlehem to anoint one of Jesse’s sons. Samuel looks at tall Eliab and thinks he must be the one, but God says, “man looketh on the outward appearance, but the LORD looketh on the heart.” Seven sons pass by. The youngest, David, is out with the sheep. Samuel anoints him, and the Spirit comes upon him from that day forward.',
          'What do you think God sees when he looks at your heart?'),
        play('1sa16-game', 'versebuilder', 'Play: rebuild the verse'),
        read('1sa17a-read', 17, [1, 30], 'Read 1 Samuel 17:1-30 — a giant’s challenge',
          'For forty days the giant Goliath, over nine feet tall, challenges Israel to send a man to fight him, and Saul’s army is terrified. David arrives with food for his brothers and is shocked: “who is this uncircumcised Philistine, that he should defy the armies of the living God?” His oldest brother mocks him, but David can’t stop asking.',
          'What is defying God’s people today that needs someone with David’s kind of courage to speak up?'),
        play('1sa17a-game', 'wordsearch', 'Play: word search', words('The giant’s challenge', ['GOLIATH', 'GATH', 'ELAH', 'ELIAB', 'CHEESES', 'FORTY', 'DEFY', 'CHAMPION'])),
        read('1sa17b-read', 17, [31, 58, true], 'Read 1 Samuel 17:31-58 — five smooth stones',
          'David tells Saul how God delivered him from a lion and a bear while keeping sheep. He can’t walk in Saul’s armor, so he takes his sling and five smooth stones. He tells Goliath, “Thou comest to me with a sword... but I come to thee in the name of the LORD of hosts,” because “the battle is the LORD’s.” One stone, and the giant falls.',
          'What “lion and bear” stories from your past help you trust God with the giant in front of you?'),
        play('1sa17b-game', 'fillblank', 'Play: fill in the blank'),
        summary('1sa-goliath-summary', '1 Samuel 16-17: The Big Picture',
          'God sends Samuel to anoint a new king from Jesse’s family in Bethlehem. Passing over the impressive older brothers, God chooses the youngest, the shepherd boy David, because the LORD looks on the heart. David begins to serve Saul, playing the harp to calm him. When Goliath defies Israel for forty days, David volunteers, trusting the God who saved him from lions and bears. With a sling and a stone, in the name of the LORD of hosts, he defeats the giant.',
          'David’s courage came from his history with God, not from armor, size, or experience in war. He knew the battle belonged to the LORD.',
          'What giant in your life do you need to face in the name of the LORD, not your own strength?'),
        play('1sa-goliath-finale', 'crossword', 'Finale: crossword — david & goliath', { crossword: CW.cw_1sa_goliath })
      ]
    },

    // ------------------------------------------------------------ 1 Samuel 18-20
    {
      id: '1sa-jonathan',
      title: 'Saul’s Jealousy & Jonathan’s Friendship',
      range: '1 Samuel 18–20',
      color: 'brass',
      beats: [
        read('1sa18-read', 18, null, 'Read 1 Samuel 18 — thousands and ten thousands',
          'Jonathan’s soul is “knit with the soul of David,” and he gives David his robe, sword, and bow. But when the women sing, “Saul hath slain his thousands, and David his ten thousands,” Saul becomes jealous. From that day “Saul eyed David.” He throws a javelin at him and tries to get him killed by the Philistines, but David succeeds in everything, and Michal, Saul’s daughter, loves him.',
          'How do you handle it when someone else gets praise you wanted?'),
        play('1sa18-game', 'unscramble', 'Play: unscramble', { scrambleWords: ['JONATHAN', 'KNIT', 'ROBE', 'THOUSANDS', 'JAVELIN', 'MICHAL', 'JEALOUS', 'WISELY'] }),
        read('1sa19-read', 19, null, 'Read 1 Samuel 19 — escaping through a window',
          'Saul openly orders David killed. Jonathan speaks up for his friend, and Saul relents for a while, but then throws another javelin. Michal helps David escape through a window at night and puts an image in his bed to fool the soldiers. David flees to Samuel, and when Saul comes after him, the Spirit of God comes upon Saul and he lies prophesying all night.',
          'Who has been a protector for you, the way Jonathan and Michal were for David?'),
        read('1sa20-read', 20, null, 'Read 1 Samuel 20 — arrows in the field',
          'David tells Jonathan, “there is but a step between me and death.” They make a covenant and plan a signal with arrows. At the new moon feast Saul explodes in rage, even throwing a spear at Jonathan. Jonathan shoots the arrows that tell David to flee, and the two friends weep together. Jonathan says, “The LORD be between me and thee, and between my seed and thy seed for ever.”',
          'Who is a friend you could be loyal to at real cost to yourself?'),
        play('1sa20-game', 'wordsearch', 'Play: word search', words('The arrows', ['ARROWS', 'LAD', 'FIELD', 'MOON', 'FEAST', 'COVENANT', 'WEPT', 'EZEL'])),
        summary('1sa-jonathan-summary', '1 Samuel 18-20: The Big Picture',
          'After Goliath, Jonathan loves David as his own soul and makes a covenant with him. But Saul grows jealous of David’s success and the people’s praise, and his jealousy turns murderous: javelins, deadly assignments, and an order to kill. Michal helps David escape through a window, and Saul’s attempts to capture him are overwhelmed by God’s Spirit. Jonathan finally confirms his father’s intent, signals David with arrows, and the friends part in tears, bound by a covenant before the LORD.',
          'Jonathan, the heir to the throne, chose loyalty to David over his own ambition. It is one of the most beautiful friendships in the Bible.',
          'What would it look like for you to be a friend like Jonathan to someone this week?'),
        play('1sa-jonathan-finale', 'crossword', 'Finale: crossword — saul’s jealousy & jonathan’s friendship', { crossword: CW.cw_1sa_jonathan })
      ]
    },

    // ------------------------------------------------------------ 1 Samuel 21-24
    {
      id: '1sa-cave',
      title: 'David on the Run',
      range: '1 Samuel 21–24',
      color: 'brass',
      beats: [
        read('1sa21-read', 21, null, 'Read 1 Samuel 21 — holy bread and Goliath’s sword',
          'Alone and hungry, David comes to the priest Ahimelech at Nob, who gives him the holy shewbread and Goliath’s old sword. But Doeg the Edomite, Saul’s servant, is watching. David flees to Gath, the Philistine city, and when he is recognized, he pretends to be insane, scribbling on the gate and drooling, to escape.',
          'When fear drives you to desperate choices, how does God still care for you?'),
        read('1sa22-read', 22, null, 'Read 1 Samuel 22 — the cave of Adullam, and the priests of Nob',
          'David hides in the cave of Adullam, and about four hundred men join him, everyone “in distress” or “in debt” or “discontented.” That is David’s army. Meanwhile Saul learns from Doeg that the priests helped David, and he has Doeg murder eighty-five priests of Nob. Only Abiathar escapes to David, who says, “Abide thou with me, fear not.”',
          'Who are the distressed and discontented people God might be gathering around you?'),
        play('1sa22-game', 'wordsearch', 'Play: word search', words('The cave of Adullam', ['ADULLAM', 'CAVE', 'DISTRESS', 'DEBT', 'DOEG', 'NOB', 'ABIATHAR', 'PRIESTS'])),
        read('1sa23-read', 23, null, 'Read 1 Samuel 23 — Keilah, and Jonathan strengthens David',
          'David asks God and then rescues the town of Keilah from the Philistines, but they would hand him over to Saul, so he leaves. While he hides in the wilderness of Ziph, Jonathan finds him and “strengthened his hand in God,” telling him he will be king. Then Saul’s army nearly surrounds David, until a Philistine raid calls Saul away.',
          'Who could you go find this week to strengthen their hand in God?'),
        play('1sa23-game', 'unscramble', 'Play: unscramble', { scrambleWords: ['KEILAH', 'ZIPH', 'MAON', 'WILDERNESS', 'EPHOD', 'STRENGTHENED', 'ROCK', 'ESCAPE'] }),
        read('1sa24-read', 24, null, 'Read 1 Samuel 24 — David spares Saul in the cave',
          'Saul goes into a cave at Engedi, not knowing David and his men are hiding deep inside. David’s men urge him to kill Saul, but David only cuts off a corner of his robe, and even that troubles his conscience because Saul is “the LORD’s anointed.” Outside, David shows Saul the cloth. Saul weeps: “Thou art more righteous than I.”',
          'Is there someone who has wronged you that you are tempted to take revenge on? How might you leave it with God?'),
        summary('1sa-cave-summary', '1 Samuel 21-24: The Big Picture',
          'David becomes a fugitive. He gets bread and Goliath’s sword from the priest at Nob, then escapes Gath by pretending to be mad. In the cave of Adullam, a band of distressed and indebted men gathers around him. Saul has Doeg massacre the priests of Nob, and Abiathar flees to David. David rescues Keilah, hides in the wilderness, and is strengthened by Jonathan. When Saul walks into David’s cave at Engedi, David refuses to kill him, and Saul admits David is more righteous.',
          'David’s years in the wilderness shaped him into a king who would not seize the throne for himself, but waited for God to give it.',
          'What “wilderness season” has God used to shape you?'),
        play('1sa-cave-finale', 'crossword', 'Finale: crossword — david on the run', { crossword: CW.cw_1sa_cave })
      ]
    },

    // ------------------------------------------------------------ 1 Samuel 25-27
    {
      id: '1sa-abigail',
      title: 'Abigail, a Spear & a Water Jug',
      range: '1 Samuel 25–27',
      color: 'brass',
      beats: [
        read('1sa25-read', 25, null, 'Read 1 Samuel 25 — Nabal and Abigail',
          'Samuel dies, and all Israel mourns. David’s men have protected the flocks of a rich, rude man named Nabal, but when David asks for food, Nabal insults him. David sets out to kill every man in Nabal’s house. Nabal’s wise wife Abigail rides out with food and humbly pleads with David, who says, “Blessed be thy advice.” God deals with Nabal, and David marries Abigail.',
          'Who has been an Abigail for you, stopping you from doing something you would regret?'),
        play('1sa25-game', 'wordsearch', 'Play: word search', words('Abigail’s wisdom', ['SAMUEL', 'NABAL', 'CARMEL', 'ABIGAIL', 'SHEEP', 'FIGS', 'ADVICE', 'CHURLISH'])),
        read('1sa26-read', 26, null, 'Read 1 Samuel 26 — a spear and a water jug',
          'Saul hunts David again in Ziph. At night David and Abishai slip into the camp, where Saul and his guards are in “a deep sleep from the LORD.” Abishai wants to pin Saul to the ground with one blow. David refuses again, taking only Saul’s spear and water jug as proof. From a distance he calls out, and Saul confesses, “I have played the fool.”',
          'David had a second chance to take revenge and refused again. What helps you keep choosing what is right?'),
        read('1sa27-read', 27, null, 'Read 1 Samuel 27 — David among the Philistines',
          'Worn down, David thinks, “I shall now perish one day by the hand of Saul,” and moves to Philistine territory with his men. King Achish of Gath gives him the town of Ziklag. For sixteen months David raids Israel’s enemies but tells Achish he is raiding Judah. It is a season of discouragement and deception.',
          'What happens to your choices when discouragement takes over? How can you hold onto God’s promises then?'),
        play('1sa27-game', 'unscramble', 'Play: unscramble', { scrambleWords: ['ACHISH', 'GATH', 'ZIKLAG', 'MONTHS', 'GESHURITES', 'AMALEKITES', 'RAIDS', 'PERISH'] }),
        summary('1sa-abigail-summary', '1 Samuel 25-27: The Big Picture',
          'Samuel dies. When the rich fool Nabal insults David, David sets out for revenge, but Nabal’s wife Abigail meets him with gifts and wise words, and David turns back, blessing her. God strikes Nabal, and David marries Abigail. In Ziph, David again finds Saul asleep and again refuses to harm the LORD’s anointed, taking only a spear and a water jug. But worn out, David moves to Philistine territory and lives at Ziklag, deceiving King Achish.',
          'David grows in restraint, refusing revenge twice, yet he is also human, giving in to fear and discouragement. The Bible tells his story honestly.',
          'Where do you see both faith and fear in your own life right now?'),
        play('1sa-abigail-finale', 'crossword', 'Finale: crossword — abigail, a spear & a water jug', { crossword: CW.cw_1sa_abigail })
      ]
    },

    // ------------------------------------------------------------ 1 Samuel 28-31
    {
      id: '1sa-gilboa',
      title: 'Endor, Ziklag & Mount Gilboa',
      range: '1 Samuel 28–31',
      color: 'game',
      beats: [
        read('1sa28-read', 28, null, 'Read 1 Samuel 28 — Saul and the woman of Endor',
          'The Philistines gather for war, and Saul is terrified. He asks God, “the LORD answered him not.” In desperation he disguises himself and visits a medium at Endor, though he had banned such practices. Samuel appears, to her own shock, and gives Saul a devastating message: “the LORD is departed from thee,” and tomorrow Saul and his sons will die.',
          'When God seems silent, where are you tempted to look for answers instead?'),
        read('1sa29-read', 29, null, 'Read 1 Samuel 29 — David sent away from the battle',
          'David and his men march with the Philistines toward the battle against Israel. Would David have fought his own people? We never find out. The Philistine lords don’t trust him and insist he go home. What looked like rejection was really God rescuing David from an impossible situation.',
          'When has a closed door turned out to be God’s protection?'),
        play('1sa29-game', 'wordsearch', 'Play: word search', words('Sent home', ['APHEK', 'JEZREEL', 'LORDS', 'ACHISH', 'ANGEL', 'MORNING', 'RETURN', 'PHILISTINES'])),
        read('1sa30-read', 30, null, 'Read 1 Samuel 30 — David encouraged himself in the LORD',
          'David returns to find Ziklag burned and every family taken captive by Amalekites. His men weep until they have no strength left, and then talk of stoning him. In that moment, “David encouraged himself in the LORD his God.” He asks God, pursues, finds an abandoned Egyptian slave who guides them, and recovers everything. He shares the spoil with those too tired to fight.',
          'When everyone around you is falling apart, how can you encourage yourself in the LORD?'),
        play('1sa30-game', 'versebuilder', 'Play: rebuild the verse'),
        read('1sa31-read', 31, null, 'Read 1 Samuel 31 — the death of Saul on Gilboa',
          'The Philistines win on Mount Gilboa. Jonathan and two of his brothers are killed, and Saul, badly wounded, falls on his own sword. The Philistines hang their bodies on the wall of Bethshan. But the men of Jabeshgilead, whom Saul rescued at the start of his reign, travel all night to take the bodies down and bury them with honor.',
          'How does this sad ending to Saul’s story move you? What do you take from his life?'),
        play('1sa31-game', 'unscramble', 'Play: unscramble', { scrambleWords: ['GILBOA', 'SAUL', 'JONATHAN', 'SWORD', 'ARMOURBEARER', 'BETHSHAN', 'JABESH', 'FASTED'] }),
        summary('1sa-gilboa-summary', '1 Samuel 28-31: The Big Picture',
          'Facing the Philistines and hearing nothing from God, Saul consults a medium at Endor, and Samuel’s spirit tells him he and his sons will die. David, marching with the Philistines, is sent home by their suspicious lords. He returns to find Ziklag burned and families taken, and in his darkest hour he strengthens himself in God, pursues the raiders, and recovers everything. On Mount Gilboa, Saul and Jonathan die, and the men of Jabeshgilead give them an honorable burial.',
          'First Samuel ends with two men in crisis. Saul seeks help everywhere but God; David turns to God when everything is lost.',
          'Looking over 1 Samuel, what is the biggest difference you see between Saul and David?'),
        play('1sa-gilboa-finale', 'crossword', 'Finale: crossword — endor, ziklag & mount gilboa', { crossword: CW.cw_1sa_gilboa })
      ]
    }

  );
})();
