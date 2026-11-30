// js/arcs/12-2-kings.js
// Story arcs for the book of 2 Kings: Elijah taken up and Elisha's miracles, Naaman healed, chariots of fire, Jehu, Joash and
// the temple repairs, the fall of Samaria, Hezekiah's prayer, Josiah's reform, and the fall
// of Jerusalem to Babylon.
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
  const BOOK = '2 Kings';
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
    cw_2ki_mantle: [
      { word: 'BAALZEBUB', clue: 'The god of Ekron Ahaziah tried to consult', row: 5, col: 0, dir: 'across' },
      { word: 'MANTLE', clue: 'Elijah struck the waters with it', row: 0, col: 5, dir: 'down' },
      { word: 'DOUBLE', clue: 'Elisha asked for a ___ portion', row: 3, col: 7, dir: 'down' },
      { word: 'WHIRLWIND', clue: 'Elijah went up by one into heaven', row: 1, col: 3, dir: 'down' },
      { word: 'CHARIOT', clue: 'A ___ of fire parted the two prophets', row: 3, col: 1, dir: 'down' },
      { word: 'ELISHA', clue: 'He saw Elijah go and cried, “My father”', row: 7, col: 6, dir: 'across' },
      { word: 'SALT', clue: 'Elisha cast it into Jericho’s spring', row: 7, col: 9, dir: 'down' },
      { word: 'JORDAN', clue: 'Elijah and then Elisha parted it', row: 3, col: 11, dir: 'down' }
    ],
    cw_2ki_elisha: [
      { word: 'DITCHES', clue: 'Elisha said to make the valley full of them', row: 2, col: 0, dir: 'across' },
      { word: 'WIDOW', clue: 'Her oil filled every borrowed vessel', row: 0, col: 0, dir: 'down' },
      { word: 'SHUNEM', clue: 'The town of the great woman who built a room', row: 2, col: 6, dir: 'down' },
      { word: 'GEHAZI', clue: 'Elisha’s servant who later lied', row: 0, col: 4, dir: 'down' },
      { word: 'POTTAGE', clue: 'There was death in the pot of this', row: 0, col: 2, dir: 'down' },
      { word: 'NAAMAN', clue: 'Captain of the host of the king of Syria', row: 5, col: 6, dir: 'across' },
      { word: 'SEVEN', clue: 'Times Naaman was told to wash', row: 1, col: 11, dir: 'down' },
      { word: 'MAID', clue: 'A little captive ___ told of the prophet', row: 7, col: 6, dir: 'across' }
    ],
    cw_2ki_chariots: [
      { word: 'AXE', clue: 'Its iron head swam', row: 2, col: 3, dir: 'down' },
      { word: 'DOTHAN', clue: 'The city surrounded by Syrian horses', row: 7, col: 1, dir: 'across' },
      { word: 'HORSES', clue: 'The mountain was full of them, and chariots of fire', row: 6, col: 10, dir: 'down' },
      { word: 'BLINDNESS', clue: 'Elisha prayed that the Syrians be struck with it', row: 9, col: 3, dir: 'across' },
      { word: 'SAMARIA', clue: 'The city under siege and famine', row: 4, col: 5, dir: 'down' },
      { word: 'LEPERS', clue: 'Four of them found the empty camp', row: 4, col: 0, dir: 'across' },
      { word: 'TIDINGS', clue: 'This day is a day of good ___', row: 5, col: 8, dir: 'down' },
      { word: 'HAZAEL', clue: 'He would become king of Syria', row: 0, col: 1, dir: 'down' }
    ],
    cw_2ki_jehu: [
      { word: 'JEHU', clue: 'He drove furiously', row: 5, col: 0, dir: 'across' },
      { word: 'JEZREEL', clue: 'Where Jezebel was thrown down', row: 3, col: 2, dir: 'across' },
      { word: 'JEZEBEL', clue: 'She painted her face and looked out a window', row: 2, col: 6, dir: 'down' },
      { word: 'BAAL', clue: 'Jehu destroyed this god’s worshippers', row: 0, col: 8, dir: 'down' },
      { word: 'CALVES', clue: 'Jehu still kept these golden idols', row: 10, col: 1, dir: 'across' },
      { word: 'ATHALIAH', clue: 'She destroyed all the seed royal', row: 8, col: 2, dir: 'across' },
      { word: 'JOASH', clue: 'The boy hidden in the temple', row: 6, col: 8, dir: 'down' },
      { word: 'JEHOIADA', clue: 'The priest who crowned the young king', row: 3, col: 2, dir: 'down' }
    ],
    cw_2ki_joash: [
      { word: 'CHEST', clue: 'Jehoiada bored a hole in its lid', row: 0, col: 0, dir: 'across' },
      { word: 'REPAIR', clue: 'Joash wanted to ___ the breaches of the house', row: 2, col: 4, dir: 'across' },
      { word: 'JEHOASH', clue: 'He wept over the dying Elisha', row: 8, col: 5, dir: 'across' },
      { word: 'ARROWS', clue: 'Elisha told the king to smite the ground with them', row: 4, col: 7, dir: 'across' },
      { word: 'THRICE', clue: 'How many times the king struck', row: 0, col: 4, dir: 'down' },
      { word: 'BONES', clue: 'A dead man touched Elisha’s and revived', row: 0, col: 12, dir: 'down' },
      { word: 'AMAZIAH', clue: 'He became proud after defeating Edom', row: 2, col: 7, dir: 'down' },
      { word: 'THISTLE', clue: 'In the fable, it asked the cedar for a wife', row: 6, col: 5, dir: 'across' }
    ],
    cw_2ki_samaria: [
      { word: 'UZZIAH', clue: 'Another name for King Azariah', row: 8, col: 3, dir: 'across' },
      { word: 'MENAHEM', clue: 'He paid Assyria a thousand talents', row: 0, col: 1, dir: 'down' },
      { word: 'PEKAH', clue: 'He killed Pekahiah and reigned', row: 1, col: 0, dir: 'across' },
      { word: 'AHAZ', clue: 'He copied an altar from Damascus', row: 5, col: 5, dir: 'down' },
      { word: 'DAMASCUS', clue: 'Where Ahaz saw the pagan altar', row: 3, col: 0, dir: 'across' },
      { word: 'HOSHEA', clue: 'Israel’s last king', row: 8, col: 8, dir: 'down' },
      { word: 'SAMARIA', clue: 'Besieged for three years and taken', row: 0, col: 3, dir: 'down' },
      { word: 'ASSYRIA', clue: 'The empire that carried Israel away', row: 2, col: 7, dir: 'down' }
    ],
    cw_2ki_hezekiah: [
      { word: 'HEZEKIAH', clue: 'After him was none like him among Judah’s kings', row: 7, col: 3, dir: 'across' },
      { word: 'NEHUSHTAN', clue: 'The name given to the brazen serpent he broke', row: 0, col: 0, dir: 'down' },
      { word: 'RABSHAKEH', clue: 'Assyria’s spokesman at the wall', row: 0, col: 6, dir: 'down' },
      { word: 'SENNACHERIB', clue: 'King of Assyria who sent the letter', row: 4, col: 0, dir: 'across' },
      { word: 'LETTER', clue: 'Hezekiah spread it before the LORD', row: 6, col: 4, dir: 'down' },
      { word: 'ISAIAH', clue: 'The prophet who brought God’s answer', row: 7, col: 8, dir: 'down' },
      { word: 'SHADOW', clue: 'It went back ten degrees as a sign', row: 6, col: 10, dir: 'down' },
      { word: 'BABYLON', clue: 'Its envoys saw all of Hezekiah’s treasures', row: 2, col: 4, dir: 'across' }
    ],
    cw_2ki_josiah: [
      { word: 'MANASSEH', clue: 'He reigned 55 years and did great evil', row: 5, col: 2, dir: 'across' },
      { word: 'DISH', clue: 'God would wipe Jerusalem as a man wipes one', row: 1, col: 11, dir: 'down' },
      { word: 'JOSIAH', clue: 'He began to reign at eight years old', row: 3, col: 6, dir: 'down' },
      { word: 'HILKIAH', clue: 'The priest who found the book', row: 0, col: 3, dir: 'down' },
      { word: 'HULDAH', clue: 'The prophetess Josiah consulted', row: 8, col: 1, dir: 'across' },
      { word: 'TENDER', clue: 'Josiah’s heart was ___', row: 1, col: 8, dir: 'across' },
      { word: 'TOPHETH', clue: 'Josiah defiled it so no child would be sacrificed', row: 1, col: 8, dir: 'down' },
      { word: 'MEGIDDO', clue: 'Where Josiah was killed', row: 1, col: 0, dir: 'across' }
    ],
    cw_2ki_exile: [
      { word: 'BABYLON', clue: 'The empire that took Jerusalem', row: 1, col: 10, dir: 'down' },
      { word: 'JEHOIACHIN', clue: 'He was carried away, and later lifted up', row: 7, col: 1, dir: 'across' },
      { word: 'ZEDEKIAH', clue: 'Judah’s last king, blinded', row: 6, col: 2, dir: 'down' },
      { word: 'TEMPLE', clue: 'Burned with fire', row: 5, col: 6, dir: 'across' },
      { word: 'FAMINE', clue: 'It prevailed in the city during the siege', row: 0, col: 7, dir: 'down' },
      { word: 'GEDALIAH', clue: 'The governor who was murdered', row: 9, col: 1, dir: 'across' },
      { word: 'PRISON', clue: 'Jehoiachin was released from it', row: 11, col: 0, dir: 'across' },
      { word: 'TABLE', clue: 'He ate at the king’s ___ all his days', row: 2, col: 9, dir: 'across' }
    ]
  };

  STORY_ARCS.push(

    // ------------------------------------------------------------ 2 Kings 1-2
    {
      id: '2ki-mantle',
      title: 'Chariots of Fire & a Double Portion',
      range: '2 Kings 1–2',
      color: 'brass',
      beats: [
        read('2ki1-read', 1, null, 'Read 2 Kings 1 — Ahaziah and the god of Ekron',
          'King Ahaziah falls through a lattice and sends messengers to ask Baalzebub, the god of Ekron, whether he will recover. Elijah intercepts them: “Is it not because there is not a God in Israel, that ye go to enquire of Baal-zebub the god of Ekron?” Two captains sent to arrest Elijah are consumed by fire. The third begs for mercy and is spared.',
          'When you are worried, where do you go for answers before you go to God?'),
        play('2ki1-game', 'unscramble', 'Play: unscramble', { scrambleWords: ['AHAZIAH', 'LATTICE', 'BAALZEBUB', 'EKRON', 'CAPTAIN', 'FIFTY', 'FIRE', 'HAIRY'] }),
        read('2ki2-read', 2, null, 'Read 2 Kings 2 — Elijah taken up, and Elisha’s double portion',
          'Elijah and Elisha walk from Gilgal to Bethel to Jericho to the Jordan, and Elisha refuses to leave him. Elijah parts the river with his mantle. Elisha asks for “a double portion of thy spirit.” Chariots and horses of fire appear, and Elijah goes up by a whirlwind into heaven. Elisha picks up the mantle, strikes the water, and asks, “Where is the LORD God of Elijah?” The river parts.',
          'Who has been an Elijah to you, and who could you pass faith on to?'),
        play('2ki2-game', 'fillblank', 'Play: fill in the blank'),
        summary('2ki-mantle-summary', '2 Kings 1-2: The Big Picture',
          'After Ahab’s death, his son Ahaziah seeks a pagan god after an injury, and Elijah condemns him; fire consumes the soldiers sent to seize the prophet. Then comes one of the Bible’s great scenes. Elisha follows Elijah to the Jordan, refusing to leave him, and asks for a double portion of his spirit. Elijah is taken to heaven in a whirlwind, with chariots of fire between them. Elisha takes up Elijah’s mantle, parts the Jordan, heals Jericho’s water, and begins his own ministry.',
          'Elijah did not die like other prophets; he was taken. Centuries later he appears with Moses beside Jesus on the mount of transfiguration.',
          'What would it mean for you to pick up the mantle of faith passed down to you?'),
        play('2ki-mantle-finale', 'crossword', 'Finale: crossword — chariots of fire & a double portion', { crossword: CW.cw_2ki_mantle })
      ]
    },

    // ------------------------------------------------------------ 2 Kings 3-5
    {
      id: '2ki-elisha',
      title: 'Elisha’s Miracles & Naaman',
      range: '2 Kings 3–5',
      color: 'brass',
      beats: [
        read('2ki3-read', 3, null, 'Read 2 Kings 3 — water in the ditches',
          'Israel, Judah, and Edom march against Moab and run out of water in the wilderness. Elisha tells them to dig ditches, and says that without wind or rain the valley will be filled with water, “and this is but a light thing in the sight of the LORD.” In the morning the ditches are full. To the Moabites, the water glows red in the sunrise, and they rush into a trap.',
          'What “ditches” could you dig, preparing in faith for what God will do?'),
        play('2ki3-game', 'wordsearch', 'Play: word search', words('Ditches in the valley', ['MOAB', 'MESHA', 'EDOM', 'DITCHES', 'WATER', 'MINSTREL', 'MORNING', 'RED'])),
        read('2ki4-read', 4, null, 'Read 2 Kings 4 — oil, a son, a pot, and bread',
          'A prophet’s widow is about to lose her sons to a creditor, and Elisha tells her to borrow empty vessels. Her little oil fills every one. A wealthy woman of Shunem builds Elisha a room and is given a son, and when he dies, Elisha raises him. Elisha also makes poisoned stew safe and feeds a hundred men with twenty loaves, with some left over.',
          'Which of these miracles speaks most to a need in your life right now?'),
        play('2ki4-game', 'unscramble', 'Play: unscramble', { scrambleWords: ['WIDOW', 'VESSELS', 'OIL', 'SHUNAMMITE', 'CHAMBER', 'GEHAZI', 'POTTAGE', 'LOAVES'] }),
        read('2ki5-read', 5, null, 'Read 2 Kings 5 — Naaman washes in the Jordan',
          'Naaman, Syria’s great general, has leprosy. A captive Israelite girl tells his wife about the prophet in Samaria. Elisha doesn’t even come out; he sends word to wash in the Jordan seven times. Naaman is furious, but his servants persuade him, and “his flesh came again like unto the flesh of a little child.” Gehazi later lies to get Naaman’s gifts and is struck with leprosy.',
          'Is pride keeping you from doing something simple that God has asked of you?'),
        play('2ki5-game', 'versebuilder', 'Play: rebuild the verse'),
        summary('2ki-elisha-summary', '2 Kings 3-5: The Big Picture',
          'Elisha’s ministry overflows with miracles. He fills ditches with water for three armies in the wilderness. He multiplies a widow’s oil to save her sons from slavery, gives a son to a generous Shunammite woman and later raises him from the dead, makes a poisoned pot of stew safe, and feeds a hundred men with a little bread. Naaman, a Syrian general with leprosy, is healed when he humbles himself and washes in the Jordan, while Elisha’s servant Gehazi is judged for his greed.',
          'Many of Elisha’s miracles point ahead to Jesus, who also multiplied bread, raised a widow’s son, and healed a foreigner’s leprosy.',
          'Which of Elisha’s miracles most reminds you of what Jesus did?'),
        play('2ki-elisha-finale', 'crossword', 'Finale: crossword — elisha’s miracles & naaman', { crossword: CW.cw_2ki_elisha })
      ]
    },

    // ------------------------------------------------------------ 2 Kings 6-8
    {
      id: '2ki-chariots',
      title: 'Open His Eyes',
      range: '2 Kings 6–8',
      color: 'brass',
      beats: [
        read('2ki6-read', 6, null, 'Read 2 Kings 6 — a floating axe and an army of fire',
          'A borrowed axe head flies into the Jordan, and Elisha makes the iron float. When the Syrian king surrounds Dothan to capture Elisha, his servant panics. Elisha says, “Fear not: for they that be with us are more than they that be with them,” and prays, “LORD, I pray thee, open his eyes.” The hills are full of horses and chariots of fire. Later a terrible siege brings famine to Samaria.',
          'If God opened your eyes today, what might you see around you that you are missing?'),
        play('2ki6-game', 'fillblank', 'Play: fill in the blank'),
        read('2ki7-read', 7, null, 'Read 2 Kings 7 — four lepers and good news',
          'Elisha promises food will be cheap by tomorrow, and a royal officer scoffs. That night God makes the Syrians hear the sound of a great army, and they flee. Four starving lepers wander into the empty camp, eat, and start hiding treasure, then stop: “We do not well: this day is a day of good tidings, and we hold our peace.” They tell the city, and the famine ends.',
          'What good news have you received that you are keeping to yourself?'),
        play('2ki7-game', 'wordsearch', 'Play: word search', words('Four lepers', ['LEPERS', 'GATE', 'SYRIANS', 'CAMP', 'TENTS', 'TIDINGS', 'FLOUR', 'BARLEY'])),
        read('2ki8-read', 8, null, 'Read 2 Kings 8 — the Shunammite’s land, and Hazael',
          'The Shunammite woman, who left during a famine on Elisha’s advice, comes to the king to ask for her land back, just as Gehazi is telling the king about her son being raised. The king restores everything. Then Elisha weeps as he tells Hazael of Syria the evil he will do to Israel. Hazael murders his master and becomes king. In Judah, Jehoram and Ahaziah follow Ahab’s ways.',
          'Where have you seen God’s perfect timing in an ordinary conversation?'),
        summary('2ki-chariots-summary', '2 Kings 6-8: The Big Picture',
          'Elisha’s miracles continue: an axe head floats, and when Syria surrounds Dothan to capture him, his servant’s eyes are opened to see an army of fire protecting them. Elisha leads the blinded Syrians to Samaria and has them fed and sent home. During a terrible siege of Samaria, God scatters the Syrian army with a sound, and four lepers discover the abandoned camp and share the good news. The Shunammite gets her land back, and Elisha foresees the cruelty of Hazael, the next king of Syria.',
          'Again and again, God works where his people cannot see: in invisible armies, in a sound in the night, and in perfectly timed conversations.',
          'Where do you need God to open your eyes to his presence and protection?'),
        play('2ki-chariots-finale', 'crossword', 'Finale: crossword — open his eyes', { crossword: CW.cw_2ki_chariots })
      ]
    },

    // ------------------------------------------------------------ 2 Kings 9-11
    {
      id: '2ki-jehu',
      title: 'Jehu & a Hidden King',
      range: '2 Kings 9–11',
      color: 'brass',
      beats: [
        read('2ki9-read', 9, null, 'Read 2 Kings 9 — Jehu anointed, and the end of Jezebel',
          'Elisha sends a young prophet to anoint Jehu, an army commander, as king over Israel with orders to destroy Ahab’s house. Jehu drives his chariot “furiously” to Jezreel, kills King Joram, and throws his body on Naboth’s field. Jezebel paints her eyes and taunts him from a window. Her servants throw her down, and dogs eat her, just as Elijah had said.',
          'What does Jezebel’s end say about God’s word, even when it takes years to come true?'),
        play('2ki9-game', 'unscramble', 'Play: unscramble', { scrambleWords: ['JEHU', 'FURIOUSLY', 'JORAM', 'NABOTH', 'JEZEBEL', 'WINDOW', 'EUNUCHS', 'DOGS'] }),
        read('2ki10-read', 10, null, 'Read 2 Kings 10 — Jehu destroys Baal worship',
          'Jehu wipes out Ahab’s family and tricks the worshippers of Baal into gathering for a great sacrifice, then destroys them and turns Baal’s temple into a latrine. God says Jehu did well in this. Yet the chapter ends sadly: Jehu “took no heed to walk in the law of the LORD God of Israel with all his heart,” and he kept Jeroboam’s golden calves.',
          'Is it possible to fight against evil zealously and still not follow God with your whole heart?'),
        read('2ki11-read', 11, null, 'Read 2 Kings 11 — Athaliah and the hidden boy king',
          'When Judah’s king dies, his mother Athaliah murders the royal family to seize power. But his sister Jehosheba hides baby Joash, and he grows up hidden in the temple for six years. When Joash is seven, Jehoiada the priest gathers the guards, brings out the boy, crowns him, and the people clap and shout, “God save the king.” Athaliah is removed, and the covenant is renewed.',
          'How did God preserve his promise to David through one hidden child?'),
        play('2ki11-game', 'wordsearch', 'Play: word search', words('The hidden king', ['ATHALIAH', 'JEHOSHEBA', 'JOASH', 'HIDDEN', 'TEMPLE', 'JEHOIADA', 'CROWN', 'COVENANT'])),
        summary('2ki-jehu-summary', '2 Kings 9-11: The Big Picture',
          'Elisha has Jehu anointed king of Israel to end Ahab’s dynasty. Jehu drives furiously to Jezreel, kills King Joram of Israel and King Ahaziah of Judah, and Jezebel is thrown from a window and eaten by dogs. He then destroys Ahab’s descendants and the worshippers of Baal, but he keeps Jeroboam’s golden calves. In Judah, Athaliah tries to wipe out the royal line, but the infant Joash is hidden in the temple for six years and then crowned, and David’s line continues.',
          'God kept his promise to David by saving one baby from a massacre. His plans can seem to hang by a thread and still never fail.',
          'Where do you need to trust that God’s promises are safe, even when they look fragile?'),
        play('2ki-jehu-finale', 'crossword', 'Finale: crossword — jehu & a hidden king', { crossword: CW.cw_2ki_jehu })
      ]
    },

    // ------------------------------------------------------------ 2 Kings 12-14
    {
      id: '2ki-joash',
      title: 'Temple Repairs & Elisha’s Last Days',
      range: '2 Kings 12–14',
      color: 'brass',
      beats: [
        read('2ki12-read', 12, null, 'Read 2 Kings 12 — Joash repairs the temple',
          'Joash does right “all his days wherein Jehoiada the priest instructed him.” When the priests are slow to repair the temple, Jehoiada sets a chest with a hole in its lid beside the altar, and the people give generously. The workmen are so honest that no accounting is needed. But later Joash pays off the Syrian king Hazael with the temple treasures.',
          'Who has instructed you in faith, and what happens to your faith when that influence is gone?'),
        play('2ki12-game', 'unscramble', 'Play: unscramble', { scrambleWords: ['JOASH', 'JEHOIADA', 'CHEST', 'HOLE', 'REPAIR', 'BREACHES', 'HAZAEL', 'FAITHFULLY'] }),
        read('2ki13-read', 13, null, 'Read 2 Kings 13 — Elisha’s arrows and his bones',
          'Israel’s kings Jehoahaz and Jehoash struggle under Syria. When Elisha is dying, Jehoash visits him weeping. Elisha tells him to shoot an arrow and then to strike the ground with arrows. Jehoash strikes only three times, and Elisha is angry: he should have struck five or six times for full victory. After Elisha dies, a dead man thrown into his tomb touches his bones and stands up alive.',
          'Where might you be “striking only three times,” settling for less than God offers?'),
        play('2ki13-game', 'wordsearch', 'Play: word search', words('Elisha’s arrows', ['JEHOAHAZ', 'JEHOASH', 'ARROW', 'WINDOW', 'EASTWARD', 'THRICE', 'BONES', 'SEPULCHRE'])),
        read('2ki14-read', 14, null, 'Read 2 Kings 14 — Amaziah’s pride',
          'Amaziah of Judah defeats Edom and gets proud. He challenges Jehoash of Israel, who replies with a fable about a thistle and a cedar: “why shouldest thou meddle to thy hurt?” Amaziah won’t listen, is defeated, and Jerusalem’s wall is broken. In Israel, Jeroboam II restores territory, because God saw Israel’s bitter affliction and there was no one else to help them.',
          'When a success goes to your head, what helps you stay humble?'),
        summary('2ki-joash-summary', '2 Kings 12-14: The Big Picture',
          'Joash of Judah, guided by Jehoiada the priest, repairs the temple using a collection chest and honest workers, but later gives the treasures to Syria. In Israel, kings Jehoahaz and Jehoash suffer under Syria, but God shows mercy. The dying Elisha tells Jehoash to strike the ground with arrows, and his half-hearted three strikes limit his victories. Even after his death, Elisha’s bones bring a dead man back to life. Amaziah of Judah’s pride brings defeat, while God helps Israel through Jeroboam II.',
          'God keeps showing mercy to both kingdoms, even to kings who only half follow him. But half-hearted faith brings half the blessing.',
          'What would whole-hearted faith look like in the area of life you are most hesitant about?'),
        play('2ki-joash-finale', 'crossword', 'Finale: crossword — temple repairs & elisha’s last days', { crossword: CW.cw_2ki_joash })
      ]
    },

    // ------------------------------------------------------------ 2 Kings 15-17
    {
      id: '2ki-samaria',
      title: 'The Fall of Samaria',
      range: '2 Kings 15–17',
      color: 'brass',
      beats: [
        read('2ki15-read', 15, null, 'Read 2 Kings 15 — a parade of kings',
          'In Judah, Azariah (also called Uzziah) and Jotham do right, though the high places remain. In Israel, kings fall in quick succession: Zachariah reigns six months before Shallum kills him, Shallum one month before Menahem kills him, then Pekahiah, then Pekah. Assyria begins taking Israelites captive. The northern kingdom is collapsing from within and without.',
          'What does a nation or a life look like when there is no steady faithfulness at the center?'),
        play('2ki15-game', 'unscramble', 'Play: unscramble', { scrambleWords: ['AZARIAH', 'JOTHAM', 'ZACHARIAH', 'SHALLUM', 'MENAHEM', 'PEKAH', 'ASSYRIA', 'CAPTIVE'] }),
        read('2ki16-read', 16, null, 'Read 2 Kings 16 — Ahaz copies a pagan altar',
          'Ahaz of Judah does evil, even making his son pass through the fire. When Syria and Israel attack, he sends temple silver and gold to the king of Assyria for help. On a visit to Damascus he sees a pagan altar, sends its pattern home, and has the priest build a copy for the temple. He relies on Assyria’s power and borrows its worship.',
          'Where are you tempted to copy the world’s ways and bring them into your worship?'),
        read('2ki17-read', 17, null, 'Read 2 Kings 17 — Samaria falls, and why',
          'Hoshea, Israel’s last king, rebels against Assyria. The Assyrians besiege Samaria for three years, capture it, and carry Israel away. The writer explains why: they feared other gods, built high places, made calves, worshipped Baal, and ignored the prophets who said, “Turn ye from your evil ways.” Foreigners are resettled in Samaria, mixing worship of the LORD with their own gods.',
          'Which of the reasons listed for Israel’s fall feels most relevant to the world today?'),
        play('2ki17-game', 'wordsearch', 'Play: word search', words('The fall of Samaria', ['HOSHEA', 'SHALMANESER', 'SAMARIA', 'ASSYRIA', 'CAPTIVITY', 'PROPHETS', 'SEERS', 'TURN'])),
        summary('2ki-samaria-summary', '2 Kings 15-17: The Big Picture',
          'Judah has some good kings, Azariah and Jotham, while Israel’s throne changes hands through repeated assassinations. Assyria’s power grows. Ahaz of Judah turns to Assyria for help and even copies a pagan altar for the temple. Then Hoshea of Israel rebels, and after a three-year siege Samaria falls in 722 BC. The northern kingdom is carried into exile. Chapter 17 explains it was not an accident: Israel abandoned God despite the prophets’ warnings, and their land is resettled with foreigners.',
          'The fall of Samaria is a turning point. God was patient for two centuries, sending prophet after prophet, but Israel would not turn.',
          'What warnings has God given you that you are tempted to keep ignoring?'),
        play('2ki-samaria-finale', 'crossword', 'Finale: crossword — the fall of samaria', { crossword: CW.cw_2ki_samaria })
      ]
    },

    // ------------------------------------------------------------ 2 Kings 18-20
    {
      id: '2ki-hezekiah',
      title: 'Hezekiah Trusts the LORD',
      range: '2 Kings 18–20',
      color: 'brass',
      beats: [
        read('2ki18-read', 18, null, 'Read 2 Kings 18 — Hezekiah trusts, and Assyria taunts',
          'Hezekiah “trusted in the LORD God of Israel; so that after him was none like him among all the kings of Judah.” He removes the high places and even breaks Moses’ bronze serpent, which people had started worshipping. Then Assyria invades, and the Rabshakeh shouts in Hebrew to the people on the wall that no god can save them.',
          'Is there something good from your past that has become an idol you need to break?'),
        play('2ki18-game', 'unscramble', 'Play: unscramble', { scrambleWords: ['HEZEKIAH', 'TRUSTED', 'NEHUSHTAN', 'SERPENT', 'RABSHAKEH', 'LACHISH', 'WALL', 'HEBREW'] }),
        read('2ki19-read', 19, null, 'Read 2 Kings 19 — Hezekiah spreads the letter before the LORD',
          'Hezekiah receives a threatening letter from Sennacherib and takes it to the temple and “spread it before the LORD.” He prays, “thou art the God, even thou alone, of all the kingdoms of the earth.” Isaiah brings God’s answer: the Assyrian king will go home by the way he came. That night the angel of the LORD strikes the Assyrian camp, and Sennacherib returns to Nineveh.',
          'What “letter” could you spread out before the LORD in prayer today?'),
        play('2ki19-game', 'fillblank', 'Play: fill in the blank'),
        read('2ki20-read', 20, null, 'Read 2 Kings 20 — Hezekiah’s illness and the Babylonian envoys',
          'Hezekiah is sick to death. He turns his face to the wall and prays with tears, and God says, “I have heard thy prayer, I have seen thy tears.” He adds fifteen years to his life, and the shadow on the sundial goes back ten degrees as a sign. But Hezekiah then proudly shows Babylonian envoys all his treasures, and Isaiah warns that one day Babylon will carry it all away.',
          'How do you handle answered prayer, with gratitude or with pride?'),
        summary('2ki-hezekiah-summary', '2 Kings 18-20: The Big Picture',
          'Hezekiah becomes one of Judah’s greatest kings, trusting God, removing idols, and even destroying the old bronze serpent that had become an object of worship. When Assyria’s Sennacherib invades, his spokesman mocks God before the people. Hezekiah spreads Sennacherib’s letter before the LORD and prays, and the angel of the LORD strikes the Assyrian camp. Later, Hezekiah is healed and given fifteen more years, but his pride before Babylonian envoys prompts Isaiah’s warning of exile to come.',
          'Hezekiah shows what real trust looks like under pressure: taking threats straight to God. Yet even a faithful king can stumble into pride.',
          'What threat in your life do you need to spread out before God the way Hezekiah did?'),
        play('2ki-hezekiah-finale', 'crossword', 'Finale: crossword — hezekiah trusts the lord', { crossword: CW.cw_2ki_hezekiah })
      ]
    },

    // ------------------------------------------------------------ 2 Kings 21-23
    {
      id: '2ki-josiah',
      title: 'Manasseh & Josiah',
      range: '2 Kings 21–23',
      color: 'brass',
      beats: [
        read('2ki21-read', 21, null, 'Read 2 Kings 21 — Manasseh, the worst king of Judah',
          'Hezekiah’s son Manasseh reigns fifty-five years and undoes everything his father did. He rebuilds the high places, builds altars to Baal, sets an idol in the temple, practices sorcery, makes his son pass through the fire, and sheds “innocent blood very much.” God declares he will wipe Jerusalem “as a man wipeth a dish.” His son Amon is no better and is assassinated.',
          'How can one generation undo the faith of the generation before it, and what can protect against that?'),
        play('2ki21-game', 'unscramble', 'Play: unscramble', { scrambleWords: ['MANASSEH', 'ALTARS', 'GROVE', 'SORCERY', 'INNOCENT', 'DISH', 'AMON', 'UZZA'] }),
        read('2ki22-read', 22, null, 'Read 2 Kings 22 — the book of the law is found',
          'Josiah becomes king at eight and does right, not turning “to the right hand or to the left.” While the temple is being repaired, the priest Hilkiah finds the book of the law. When it is read to Josiah, he tears his clothes. The prophetess Huldah confirms that judgment will come, but because Josiah’s heart was tender and he humbled himself, it will not come in his lifetime.',
          'How does your heart respond when you read God’s word: with indifference or with a tender heart?'),
        play('2ki22-game', 'wordsearch', 'Play: word search', words('The book found', ['JOSIAH', 'HILKIAH', 'SHAPHAN', 'BOOK', 'LAW', 'RENT', 'HULDAH', 'TENDER'])),
        read('2ki23-read', 23, null, 'Read 2 Kings 23 — Josiah’s great reform',
          'Josiah reads the whole book to the people and makes a covenant before the LORD. Then he cleans house: he removes Baal’s vessels, tears down the high places, defiles Topheth so no child will be sacrificed there, and destroys Jeroboam’s altar at Bethel, as a prophet foretold three centuries before. They keep the Passover like none since the judges. Yet Josiah dies in battle at Megiddo.',
          'What would a “Josiah reform” look like in your own life: what needs to be cleared out?'),
        play('2ki23-game', 'versebuilder', 'Play: rebuild the verse'),
        summary('2ki-josiah-summary', '2 Kings 21-23: The Big Picture',
          'Manasseh, Hezekiah’s son, leads Judah into the worst idolatry it has ever known, filling Jerusalem with innocent blood and sealing its coming judgment. His son Amon follows him. Then Josiah becomes king as a boy, seeks God, and during temple repairs the book of the law is discovered. Josiah is cut to the heart, the prophetess Huldah confirms the coming judgment but promises him peace, and Josiah leads the most thorough reform in Judah’s history and celebrates a great Passover.',
          'Josiah’s reform began when God’s word was rediscovered. Scripture that is neglected can be lost even inside the temple itself.',
          'What happens in your life when God’s word is neglected, and what happens when it is rediscovered?'),
        play('2ki-josiah-finale', 'crossword', 'Finale: crossword — manasseh & josiah', { crossword: CW.cw_2ki_josiah })
      ]
    },

    // ------------------------------------------------------------ 2 Kings 24-25
    {
      id: '2ki-exile',
      title: 'Jerusalem Falls',
      range: '2 Kings 24–25',
      color: 'game',
      beats: [
        read('2ki24-read', 24, null, 'Read 2 Kings 24 — the first exiles to Babylon',
          'Nebuchadnezzar of Babylon comes up, and Jehoiakim becomes his servant, then rebels. The writer says this came “at the commandment of the LORD,” because of Manasseh’s sins. Young King Jehoiachin surrenders, and Nebuchadnezzar carries him to Babylon with the temple treasures and ten thousand captives, including craftsmen and soldiers. Zedekiah is left as a puppet king.',
          'How do you see God still at work even in a time of loss and judgment?'),
        play('2ki24-game', 'unscramble', 'Play: unscramble', { scrambleWords: ['BABYLON', 'JEHOIAKIM', 'JEHOIACHIN', 'CAPTIVES', 'CRAFTSMEN', 'SMITHS', 'ZEDEKIAH', 'TREASURES'] }),
        read('2ki25-read', 25, null, 'Read 2 Kings 25 — the temple burned, and a king lifted up',
          'Zedekiah rebels, Babylon besieges Jerusalem for two years, and famine sets in. The wall is broken, Zedekiah is captured and blinded, and the temple, palace, and houses are burned. The people are carried away. Yet the book ends with a small sign of hope: after thirty-seven years in prison, King Jehoiachin is released and eats at the king of Babylon’s table for the rest of his life.',
          'Why do you think 2 Kings ends with this small detail about Jehoiachin?'),
        play('2ki25-game', 'fillblank', 'Play: fill in the blank'),
        summary('2ki-exile-summary', '2 Kings 24-25: The Big Picture',
          'Babylon rises under Nebuchadnezzar. Jehoiakim submits and then rebels; his son Jehoiachin is taken to Babylon with the temple treasures and thousands of Judah’s leaders and craftsmen. Zedekiah, the last king, also rebels. Babylon besieges Jerusalem until famine sets in, breaks through the walls, blinds Zedekiah, burns the temple and the city, and carries the people into exile. The governor Gedaliah is murdered. But after thirty-seven years, Jehoiachin is released from prison and honored at the king’s table.',
          'Kings ends in ruin, but not in silence. David’s descendant is still alive and lifted up, a quiet sign that God’s promise to David has not been cancelled.',
          'Looking back over 1 and 2 Kings, what have you learned about God’s patience and his faithfulness?'),
        play('2ki-exile-finale', 'crossword', 'Finale: crossword — jerusalem falls', { crossword: CW.cw_2ki_exile })
      ]
    }

  );
})();
