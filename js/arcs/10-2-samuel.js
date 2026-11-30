// js/arcs/10-2-samuel.js
// Story arcs for the book of 2 Samuel: David mourns Saul and becomes king, takes Jerusalem and brings up the ark, God's
// covenant with David, kindness to Mephibosheth, Bathsheba and Nathan, Absalom's rebellion,
// and David's last songs and sacrifice.
// Same shape as js/arcs/02-exodus.js (see the comment at the top of js/story-data.js for every
// field). After editing, run `npm run catalog`.
//
// Chapter 13 tells of Amnon's assault on Tamar. Its devotional names what happened plainly but
// without detail.
//
// Shortcuts used below (they produce ordinary beat objects):
//   read(id, chapter, verses, label, reflection, question)
//       verses: null for the whole chapter, [from, to], or [from, to, true] for the
//       last stop of a split chapter (the one that marks the chapter read).
//   play(id, gameId, label, extra)         a game stop; extra holds wordSet etc.
//   summary(id, label, recap, reflection, question)
// Crossword layouts below were generated with scripts/crossword-layout.js.
(function () {
  const BOOK = '2 Samuel';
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
    cw_2sa_mighty: [
      { word: 'LAMENT', clue: 'David wrote one for Saul and Jonathan', row: 1, col: 9, dir: 'down' },
      { word: 'MIGHTY', clue: 'How are the ___ fallen', row: 1, col: 4, dir: 'down' },
      { word: 'HEBRON', clue: 'David was first anointed king of Judah here', row: 0, col: 6, dir: 'down' },
      { word: 'ABNER', clue: 'Saul’s captain who later came over to David', row: 8, col: 0, dir: 'across' },
      { word: 'JOAB', clue: 'David’s fierce captain, son of Zeruiah', row: 6, col: 0, dir: 'down' },
      { word: 'ASAHEL', clue: 'Joab’s brother, light of foot as a wild roe', row: 1, col: 11, dir: 'down' },
      { word: 'GIBEON', clue: 'The pool where the war began', row: 3, col: 2, dir: 'down' },
      { word: 'ISHBOSHETH', clue: 'Saul’s son, made king over Israel by Abner', row: 4, col: 2, dir: 'across' }
    ],
    cw_2sa_covenant: [
      { word: 'ZION', clue: 'The stronghold David captured', row: 5, col: 0, dir: 'down' },
      { word: 'UZZAH', clue: 'He touched the ark and died', row: 10, col: 3, dir: 'across' },
      { word: 'OBEDEDOM', clue: 'The ark stayed in his house for three months', row: 7, col: 0, dir: 'across' },
      { word: 'DANCED', clue: 'David ___ before the LORD with all his might', row: 3, col: 2, dir: 'down' },
      { word: 'MICHAL', clue: 'She despised David in her heart', row: 7, col: 7, dir: 'down' },
      { word: 'NATHAN', clue: 'The prophet who brought God’s promise', row: 4, col: 1, dir: 'across' },
      { word: 'THRONE', clue: 'It would be established for ever', row: 0, col: 6, dir: 'down' },
      { word: 'CEDAR', clue: 'David lived in a house of this wood', row: 9, col: 7, dir: 'across' }
    ],
    cw_2sa_kindness: [
      { word: 'PRESERVED', clue: 'The LORD ___ David whithersoever he went', row: 0, col: 3, dir: 'down' },
      { word: 'JUSTICE', clue: 'David executed judgment and ___', row: 0, col: 9, dir: 'down' },
      { word: 'MEPHIBOSHETH', clue: 'Jonathan’s lame son', row: 2, col: 2, dir: 'across' },
      { word: 'ZIBA', clue: 'Saul’s servant who told David about him', row: 3, col: 0, dir: 'down' },
      { word: 'TABLE', clue: 'Mephibosheth ate at the king’s ___ continually', row: 0, col: 7, dir: 'down' },
      { word: 'HANUN', clue: 'The Ammonite king who insulted David’s men', row: 2, col: 13, dir: 'down' },
      { word: 'BEARDS', clue: 'Half of them were shaved off', row: 5, col: 0, dir: 'across' },
      { word: 'JERICHO', clue: 'The men waited there until they grew back', row: 1, col: 11, dir: 'down' }
    ],
    cw_2sa_nathan: [
      { word: 'BATHSHEBA', clue: 'Uriah’s wife', row: 6, col: 1, dir: 'across' },
      { word: 'URIAH', clue: 'A loyal Hittite soldier', row: 3, col: 0, dir: 'across' },
      { word: 'NATHAN', clue: 'He told the parable of the ewe lamb', row: 5, col: 9, dir: 'down' },
      { word: 'LAMB', clue: 'The poor man had only one little ewe ___', row: 10, col: 3, dir: 'across' },
      { word: 'SINNED', clue: 'David said, “I have ___ against the LORD”', row: 2, col: 7, dir: 'down' },
      { word: 'SOLOMON', clue: 'The son born after David’s repentance', row: 6, col: 5, dir: 'down' },
      { word: 'JEDIDIAH', clue: 'God’s name for Solomon: beloved of the LORD', row: 0, col: 2, dir: 'down' },
      { word: 'FASTED', clue: 'David did this while the child was sick', row: 2, col: 5, dir: 'across' }
    ],
    cw_2sa_absalom: [
      { word: 'TAMAR', clue: 'Absalom’s sister, who lived desolate in his house', row: 3, col: 5, dir: 'down' },
      { word: 'AMNON', clue: 'David’s firstborn son, killed by Absalom', row: 4, col: 7, dir: 'across' },
      { word: 'TEKOAH', clue: 'The wise woman Joab sent came from here', row: 0, col: 3, dir: 'down' },
      { word: 'ABSALOM', clue: 'He stole the hearts of the men of Israel', row: 0, col: 0, dir: 'down' },
      { word: 'SHIMEI', clue: 'He cursed David and threw stones', row: 5, col: 2, dir: 'across' },
      { word: 'AHITHOPHEL', clue: 'His counsel was like the oracle of God', row: 0, col: 0, dir: 'across' },
      { word: 'HUSHAI', clue: 'David’s friend who defeated that counsel', row: 0, col: 7, dir: 'down' },
      { word: 'OAK', clue: 'Absalom’s head was caught in one', row: 4, col: 10, dir: 'down' }
    ],
    cw_2sa_return: [
      { word: 'BARZILLAI', clue: 'The aged Gileadite who fed David in exile', row: 6, col: 2, dir: 'across' },
      { word: 'GILGAL', clue: 'Where the people met the returning king', row: 2, col: 3, dir: 'down' },
      { word: 'SHIMEI', clue: 'He came down to meet David and begged mercy', row: 4, col: 6, dir: 'down' },
      { word: 'FERRY', clue: 'A ___ boat carried the king’s household over Jordan', row: 8, col: 5, dir: 'across' },
      { word: 'SHEBA', clue: 'He blew a trumpet and led Israel away', row: 4, col: 6, dir: 'across' },
      { word: 'AMASA', clue: 'Joab killed him with a kiss and a sword', row: 0, col: 10, dir: 'down' },
      { word: 'ABEL', clue: 'The city where a wise woman saved the day', row: 4, col: 0, dir: 'across' },
      { word: 'WISE', clue: 'The kind of woman who called from the wall', row: 1, col: 8, dir: 'down' }
    ],
    cw_2sa_lastwords: [
      { word: 'RIZPAH', clue: 'She guarded her sons’ bodies from the birds', row: 10, col: 1, dir: 'across' },
      { word: 'GIBEONITES', clue: 'Saul broke Israel’s oath to them', row: 5, col: 0, dir: 'across' },
      { word: 'ROCK', clue: 'The LORD is my ___, and my fortress', row: 1, col: 4, dir: 'across' },
      { word: 'DELIVERER', clue: 'David’s song calls God his rock, fortress, and ___', row: 2, col: 1, dir: 'down' },
      { word: 'WELL', clue: 'David longed for water from Bethlehem’s ___', row: 3, col: 0, dir: 'across' },
      { word: 'CENSUS', clue: 'David’s sinful numbering of the people', row: 4, col: 8, dir: 'down' },
      { word: 'ARAUNAH', clue: 'He offered David his threshing floor for free', row: 8, col: 0, dir: 'across' },
      { word: 'NOTHING', clue: 'David would not offer what cost him ___', row: 0, col: 5, dir: 'down' }
    ]
  };

  STORY_ARCS.push(

    // ------------------------------------------------------------ 2 Samuel 1-4
    {
      id: '2sa-mighty',
      title: 'How Are the Mighty Fallen',
      range: '2 Samuel 1–4',
      color: 'brass',
      beats: [
        read('2sa1-read', 1, null, 'Read 2 Samuel 1 — David mourns Saul and Jonathan',
          'An Amalekite brings David Saul’s crown, expecting a reward for claiming he killed him. Instead David mourns, and executes the man for striking “the LORD’s anointed.” Then David writes a lament for Saul and Jonathan: “how are the mighty fallen!” Of Jonathan he says his love was wonderful. David does not celebrate his enemy’s death; he grieves.',
          'How do you respond when someone who hurt you falls?'),
        play('2sa1-game', 'fillblank', 'Play: fill in the blank'),
        read('2sa2-read', 2, null, 'Read 2 Samuel 2 — king in Hebron, and war at Gibeon',
          'David asks the LORD where to go and is anointed king over Judah at Hebron. But Saul’s general Abner makes Saul’s son Ishbosheth king over the rest of Israel. At the pool of Gibeon a contest turns into battle, and Abner kills Asahel, Joab’s fast-running brother. Abner calls out, “Shall the sword devour for ever?” A long civil war begins.',
          'Where do you see a conflict that could end if someone were willing to stop the fighting first?'),
        play('2sa2-game', 'wordsearch', 'Play: word search', words('Civil war', ['HEBRON', 'JUDAH', 'ABNER', 'ISHBOSHETH', 'JOAB', 'ASAHEL', 'GIBEON', 'POOL'])),
        read('2sa3-read', 3, null, 'Read 2 Samuel 3 — Abner changes sides, and Joab’s revenge',
          'David grows stronger and Saul’s house weaker. After a quarrel with Ishbosheth, Abner offers to bring all Israel over to David, and David agrees and sends him away in peace. But Joab, still angry about his brother, murders Abner at the gate of Hebron. David publicly mourns, walks behind the coffin, and fasts, and the people see he had no part in it.',
          'How can you keep revenge from undoing peace someone else is trying to make?'),
        read('2sa4-read', 4, null, 'Read 2 Samuel 4 — the murder of Ishbosheth',
          'Two captains murder Ishbosheth in his bed and bring his head to David, expecting a reward. Like the Amalekite before them, they get the opposite. David reminds them that God “hath redeemed my soul out of all adversity,” and he refuses to build his throne on murder. He waits for God rather than letting others grab the kingdom for him.',
          'Why do you think David refused to benefit from violence done on his behalf?'),
        play('2sa4-game', 'unscramble', 'Play: unscramble', { scrambleWords: ['ISHBOSHETH', 'BAANAH', 'RECHAB', 'MEPHIBOSHETH', 'LAME', 'HEBRON', 'REDEEMED', 'ADVERSITY'] }),
        summary('2sa-mighty-summary', '2 Samuel 1-4: The Big Picture',
          'David learns that Saul and Jonathan are dead and grieves with a beautiful lament, executing the man who claimed to have killed the LORD’s anointed. Judah anoints David king at Hebron, but Abner makes Ishbosheth king over Israel, and a long war follows. When Abner switches to David, Joab murders him in revenge, and David mourns publicly. When Ishbosheth is assassinated, David punishes the killers. Through all of it he refuses to seize the kingdom by violence.',
          'David’s path to the throne is surrounded by violence, but he keeps his own hands clean and keeps waiting for God’s timing.',
          'Is there something you are tempted to grab that you need to wait for God to give?'),
        play('2sa-mighty-finale', 'crossword', 'Finale: crossword — how are the mighty fallen', { crossword: CW.cw_2sa_mighty })
      ]
    },

    // ------------------------------------------------------------ 2 Samuel 5-7
    {
      id: '2sa-covenant',
      title: 'Jerusalem, the Ark & an Everlasting Throne',
      range: '2 Samuel 5–7',
      color: 'brass',
      beats: [
        read('2sa5-read', 5, null, 'Read 2 Samuel 5 — David takes Jerusalem',
          'All the tribes come to Hebron and anoint David king over Israel. He captures the stronghold of Zion from the Jebusites, who boasted that even the blind and lame could defend it, and it becomes the city of David. Hiram of Tyre builds him a house, and David “perceived that the LORD had established him king.” He asks God before each battle with the Philistines.',
          'David kept asking God before every battle, even after many victories. Where do you need to keep asking?'),
        play('2sa5-game', 'wordsearch', 'Play: word search', words('The city of David', ['JERUSALEM', 'ZION', 'JEBUSITES', 'HIRAM', 'CEDAR', 'MULBERRY', 'BAALPERAZIM', 'STRONGHOLD'])),
        read('2sa6-read', 6, null, 'Read 2 Samuel 6 — the ark comes to Jerusalem',
          'David brings the ark toward Jerusalem on a new cart, as the Philistines once did, and when the oxen stumble, Uzzah touches it and dies. David is angry and afraid. Three months later he tries again, God’s way, carried by Levites, and David dances “before the LORD with all his might.” His wife Michal despises him for it, but David says he will be even more humble before the LORD.',
          'What would it look like to worship God with all your might, without worrying how it looks?'),
        play('2sa6-game', 'versebuilder', 'Play: rebuild the verse'),
        read('2sa7-read', 7, null, 'Read 2 Samuel 7 — God promises David a house',
          'David wants to build God a house of cedar. God replies through Nathan that he will build David a house instead: a dynasty. “Thine house and thy kingdom shall be established for ever before thee: thy throne shall be established for ever.” Overwhelmed, David sits before the LORD and asks, “Who am I, O Lord GOD?” This promise points forward to Jesus, the Son of David.',
          'How does David’s prayer, “Who am I?”, reflect how you feel when God is generous to you?'),
        play('2sa7-game', 'fillblank', 'Play: fill in the blank'),
        summary('2sa-covenant-summary', '2 Samuel 5-7: The Big Picture',
          'All Israel makes David king. He captures Jerusalem and makes it his capital, the city of David. His first attempt to bring the ark there ends in Uzzah’s death, but the second, done as God commanded, is a joyful procession with David dancing before the LORD. When David wants to build God a temple, God instead promises to build David a house: a royal line and a throne established forever. David responds with humble, amazed prayer.',
          'God’s covenant with David is one of the key promises of the Old Testament. It is why the New Testament so carefully calls Jesus the Son of David.',
          'What does it mean to you that God’s promises to David are fulfilled in Jesus?'),
        play('2sa-covenant-finale', 'crossword', 'Finale: crossword — jerusalem, the ark & an everlasting throne', { crossword: CW.cw_2sa_covenant })
      ]
    },

    // ------------------------------------------------------------ 2 Samuel 8-10
    {
      id: '2sa-kindness',
      title: 'Victories & the Kindness of God',
      range: '2 Samuel 8–10',
      color: 'brass',
      beats: [
        read('2sa8-read', 8, null, 'Read 2 Samuel 8 — David’s victories',
          'David defeats the Philistines, Moab, Zobah, Syria, and Edom, and the chapter repeats, “the LORD preserved David whithersoever he went.” He dedicates the gold and silver to the LORD and reigns, and he “executed judgment and justice unto all his people.” A list of officials closes the chapter. Strength in battle is meant to lead to justice at home.',
          'What would it look like for your influence to lead to fairness for the people around you?'),
        read('2sa9-read', 9, null, 'Read 2 Samuel 9 — kindness to Mephibosheth',
          'David asks, “Is there yet any that is left of the house of Saul, that I may shew him kindness for Jonathan’s sake?” There is: Mephibosheth, Jonathan’s son, lame in both feet, who calls himself a “dead dog.” David restores his family land and tells him he will eat at the king’s table continually, like one of the king’s sons.',
          'How does Mephibosheth’s story picture the way God welcomes you to his table?'),
        play('2sa9-game', 'unscramble', 'Play: unscramble', { scrambleWords: ['MEPHIBOSHETH', 'ZIBA', 'LAME', 'TABLE', 'KINDNESS', 'JONATHAN', 'LODEBAR', 'RESTORE'] }),
        read('2sa10-read', 10, null, 'Read 2 Samuel 10 — insulted ambassadors',
          'When the king of Ammon dies, David sends men to comfort his son Hanun. But Hanun’s advisers convince him they are spies, so he shaves off half their beards and cuts their garments, sending them home humiliated. David tells them to wait in Jericho until their beards grow back. War follows, and Joab says, “be of good courage, and let us play the men for our people.”',
          'When your kindness is misread or rejected, how do you respond?'),
        play('2sa10-game', 'wordsearch', 'Play: word search', words('Insult and war', ['HANUN', 'AMMON', 'BEARDS', 'JERICHO', 'SYRIANS', 'JOAB', 'ABISHAI', 'COURAGE'])),
        summary('2sa-kindness-summary', '2 Samuel 8-10: The Big Picture',
          'God gives David victory over the surrounding nations, and David rules with justice. Remembering his covenant with Jonathan, David seeks out Saul’s lame grandson Mephibosheth, restores his land, and seats him at the king’s table for the rest of his life. When David’s kindness to Ammon’s new king is met with insult, war follows, and Joab and Abishai win a hard victory over Ammon and its Syrian allies.',
          'Mephibosheth, lame and afraid, received grace he never earned, because of a promise made to someone else. That is the gospel in miniature.',
          'Where do you see yourself in Mephibosheth’s story?'),
        play('2sa-kindness-finale', 'crossword', 'Finale: crossword — victories & the kindness of god', { crossword: CW.cw_2sa_kindness })
      ]
    },

    // ------------------------------------------------------------ 2 Samuel 11-12
    {
      id: '2sa-nathan',
      title: 'Bathsheba, Nathan & “Thou Art the Man”',
      range: '2 Samuel 11–12',
      color: 'brass',
      beats: [
        read('2sa11-read', 11, null, 'Read 2 Samuel 11 — David and Bathsheba',
          'In spring, when kings go to war, David stays home. From his roof he sees Bathsheba, the wife of Uriah, one of his loyal soldiers, takes her, and she becomes pregnant. David tries to cover it up, and when Uriah’s integrity gets in the way, David arranges his death in battle. The chapter ends with a quiet verdict: “the thing that David had done displeased the LORD.”',
          'Where do you see small compromises in David’s story that led to a terrible fall?'),
        play('2sa11-game', 'wordsearch', 'Play: word search', words('The fall', ['ROOF', 'BATHSHEBA', 'URIAH', 'HITTITE', 'JOAB', 'LETTER', 'RABBAH', 'DISPLEASED'])),
        read('2sa12-read', 12, null, 'Read 2 Samuel 12 — Nathan’s parable and David’s repentance',
          'God sends Nathan, who tells David about a rich man who stole a poor man’s only lamb. David is furious, and Nathan says, “Thou art the man.” David doesn’t make excuses: “I have sinned against the LORD.” He is forgiven, but the child dies. Then God gives David and Bathsheba another son, Solomon, whom God names Jedidiah, which means beloved of the LORD.',
          'When has someone lovingly confronted you, and how did you respond?'),
        play('2sa12-game', 'versebuilder', 'Play: rebuild the verse'),
        summary('2sa-nathan-summary', '2 Samuel 11-12: The Big Picture',
          'While his army fights, David stays home, sleeps with Bathsheba, and when she becomes pregnant, arranges for her husband Uriah to be killed in battle. God sends the prophet Nathan, whose story of a stolen lamb leads David to condemn himself. Nathan says, “Thou art the man,” and David confesses. God forgives him, but the consequences are real: the baby dies, and trouble will come from David’s own house. Yet God gives another son, Solomon, and loves him.',
          'David’s great sin is told without any cover-up, and so is his honest repentance. Psalm 51 is the prayer he wrote afterward.',
          'Is there anything you need to stop hiding and simply confess to God?'),
        play('2sa-nathan-finale', 'crossword', 'Finale: crossword — bathsheba, nathan & “thou art the man”', { crossword: CW.cw_2sa_nathan })
      ]
    },

    // ------------------------------------------------------------ 2 Samuel 13-18
    {
      id: '2sa-absalom',
      title: 'Absalom’s Rebellion',
      range: '2 Samuel 13–18',
      color: 'brass',
      beats: [
        read('2sa13-read', 13, null, 'Read 2 Samuel 13 — Amnon, Tamar, and Absalom’s revenge',
          'David’s son Amnon tricks and assaults his half-sister Tamar, then despises her. She leaves weeping and lives “desolate” in her brother Absalom’s house. David is angry but does nothing. Absalom waits two years, then has Amnon killed at a feast and flees. It is a painful chapter, and it shows the damage when a father fails to act justly in his own family.',
          'Why does it matter so much when leaders fail to act on injustice, especially in their own homes?'),
        read('2sa14-read', 14, null, 'Read 2 Samuel 14 — the woman of Tekoah',
          'Joab sees David longing for Absalom and sends a wise woman from Tekoah with a made-up story to move him. She says God “devise means, that his banished be not expelled from him.” David lets Absalom come home, but refuses to see him for two years. Absalom, handsome and admired, sets Joab’s field on fire to get attention. Finally David kisses him, but nothing is truly healed.',
          'Is there a relationship where you have allowed someone back without real reconciliation?'),
        play('2sa14-game', 'unscramble', 'Play: unscramble', { scrambleWords: ['TEKOAH', 'WOMAN', 'ABSALOM', 'BANISHED', 'HAIR', 'BARLEY', 'FIRE', 'KISSED'] }),
        read('2sa15-read', 15, null, 'Read 2 Samuel 15 — Absalom steals hearts, and David flees',
          'Absalom stands by the city gate, telling people their cases would be heard if only he were judge, “so Absalom stole the hearts of the men of Israel.” He launches a rebellion from Hebron, and David flees Jerusalem barefoot, weeping, up the Mount of Olives. He sends the ark back, saying God can bring him home if he pleases. Hushai returns as a secret friend inside Absalom’s court.',
          'How can you guard your heart against people who flatter and divide?'),
        play('2sa15-game', 'wordsearch', 'Play: word search', words('David flees', ['ABSALOM', 'HEARTS', 'HEBRON', 'OLIVET', 'BAREFOOT', 'ITTAI', 'HUSHAI', 'ZADOK'])),
        read('2sa16-read', 16, null, 'Read 2 Samuel 16 — Ziba, Shimei, and Ahithophel',
          'As David flees, Ziba brings supplies and claims Mephibosheth betrayed him. Then Shimei, from Saul’s family, curses David and throws stones. Abishai wants to cut off his head, but David says, “let him curse,” perhaps the LORD will see his affliction. In Jerusalem, Ahithophel, whose advice was treated like the word of God, gives Absalom shameful counsel.',
          'How do you respond when someone kicks you while you are already down?'),
        read('2sa17-read', 17, null, 'Read 2 Samuel 17 — two counsels',
          'Ahithophel advises Absalom to attack David immediately while he is weary. Hushai, David’s secret friend, gives different advice designed to buy time, and Absalom chooses it, “For the LORD had appointed to defeat the good counsel of Ahithophel.” Messengers warn David, who crosses the Jordan. Friends at Mahanaim bring beds, food, and supplies for the exhausted king.',
          'Who has God sent to supply you when you were weary in the wilderness?'),
        play('2sa17-game', 'unscramble', 'Play: unscramble', { scrambleWords: ['AHITHOPHEL', 'HUSHAI', 'COUNSEL', 'JONATHAN', 'AHIMAAZ', 'WELL', 'MAHANAIM', 'BARZILLAI'] }),
        read('2sa18-read', 18, null, 'Read 2 Samuel 18 — O my son Absalom',
          'David’s army fights Absalom’s in the forest of Ephraim. David begs his captains, “Deal gently for my sake with the young man.” Absalom’s head catches in an oak as his mule runs on, and Joab kills him against David’s orders. When the news comes, David weeps: “O my son Absalom, my son, my son Absalom! would God I had died for thee.” The victory feels like a defeat.',
          'What does David’s grief for a rebellious son tell you about the heart of God for his children?'),
        play('2sa18-game', 'fillblank', 'Play: fill in the blank'),
        summary('2sa-absalom-summary', '2 Samuel 13-18: The Big Picture',
          'Sin spreads in David’s family. Amnon assaults his sister Tamar, and when David does nothing, Absalom kills Amnon and flees. Brought home but not truly forgiven, Absalom wins the people’s hearts and leads a rebellion. David flees Jerusalem in tears, is cursed by Shimei, and is helped by loyal friends. Hushai’s counsel defeats Ahithophel’s, buying David time. In the forest of Ephraim, Absalom is killed hanging from an oak, and David mourns his son bitterly.',
          'Nathan had warned that the sword would not depart from David’s house. These chapters show the long shadow of sin, but also God’s mercy in sustaining David through it.',
          'Where do you need God’s help to break a painful pattern in your family or relationships?'),
        play('2sa-absalom-finale', 'crossword', 'Finale: crossword — absalom’s rebellion', { crossword: CW.cw_2sa_absalom })
      ]
    },

    // ------------------------------------------------------------ 2 Samuel 19-20
    {
      id: '2sa-return',
      title: 'The King Returns',
      range: '2 Samuel 19–20',
      color: 'brass',
      beats: [
        read('2sa19-read', 19, null, 'Read 2 Samuel 19 — the king comes home',
          'Joab rebukes David for grieving so publicly that the soldiers feel ashamed of their victory, and David goes out to the gate. The tribes argue about bringing him back. Shimei begs forgiveness and David spares him. Mephibosheth, who hasn’t washed or trimmed his beard since David left, rejoices that the king is home. Old Barzillai, who fed David in exile, declines a reward.',
          'Who has been loyal to you in hard times, and how could you honor them?'),
        play('2sa19-game', 'wordsearch', 'Play: word search', words('The king comes home', ['JORDAN', 'SHIMEI', 'MEPHIBOSHETH', 'BARZILLAI', 'GILGAL', 'JUDAH', 'FERRY', 'CHIMHAM'])),
        read('2sa20-read', 20, null, 'Read 2 Samuel 20 — Sheba’s revolt and a wise woman',
          'Sheba, a troublemaker from Benjamin, blows a trumpet and calls Israel away from David. Joab murders his rival Amasa, then besieges the city of Abel where Sheba hides. A wise woman calls out from the wall, asking why he would destroy a peaceful city in Israel. She persuades her people to deal with Sheba, and the city is saved. Wisdom accomplishes what armies cannot.',
          'Where could a calm, wise word bring peace in a conflict around you?'),
        summary('2sa-return-summary', '2 Samuel 19-20: The Big Picture',
          'Absalom’s death leaves David crushed, but Joab urges him to encourage his loyal army. The king returns across the Jordan, forgiving Shimei, hearing Mephibosheth’s side, and honoring old Barzillai. Old tribal tensions flare as Judah and Israel argue over who brought the king back, and Sheba leads a short-lived revolt. Joab kills Amasa and besieges Abel, until a wise woman negotiates peace and the city is spared.',
          'Even after a terrible rebellion, David chooses mercy over revenge for those who had wronged him, and kindness for those who stood by him.',
          'Is there someone you could show mercy to, even though they don’t deserve it?'),
        play('2sa-return-finale', 'crossword', 'Finale: crossword — the king returns', { crossword: CW.cw_2sa_return })
      ]
    },

    // ------------------------------------------------------------ 2 Samuel 21-24
    {
      id: '2sa-lastwords',
      title: 'David’s Last Songs',
      range: '2 Samuel 21–24',
      color: 'game',
      beats: [
        read('2sa21-read', 21, null, 'Read 2 Samuel 21 — Rizpah’s vigil, and the giants',
          'A three-year famine is traced to Saul’s broken treaty with the Gibeonites, and seven of Saul’s descendants are handed over. Their mother Rizpah spreads sackcloth on a rock and guards their bodies from birds and beasts for months. Moved, David gives Saul and Jonathan a proper burial. Then David’s men defeat four more giants from Gath.',
          'What does Rizpah’s faithful, silent grief teach you about love that refuses to leave?'),
        read('2sa22-read', 22, null, 'Read 2 Samuel 22 — David’s song of deliverance',
          'Near the end of his life David sings: “The LORD is my rock, and my fortress, and my deliverer.” He remembers the cords of death, his cry for help, and God coming down to rescue him. “As for God, his way is perfect.” This song also appears as Psalm 18. It is the testimony of a lifetime of being rescued.',
          'If you wrote your own song of deliverance, what would you thank God for?'),
        play('2sa22-game', 'versebuilder', 'Play: rebuild the verse'),
        read('2sa23-read', 23, null, 'Read 2 Samuel 23 — last words and mighty men',
          'David’s last words describe a just ruler as “the light of the morning, when the sun riseth.” Then come his mighty men and their exploits. In one story, David longs for water from the well of Bethlehem, and three men break through the Philistine lines to get it. David won’t drink it; he pours it out to the LORD because it cost them their lives.',
          'What would it look like to receive others’ sacrifices for you with that kind of honor?'),
        play('2sa23-game', 'unscramble', 'Play: unscramble', { scrambleWords: ['MIGHTY', 'MEN', 'BETHLEHEM', 'WELL', 'WATER', 'POURED', 'BENAIAH', 'URIAH'] }),
        read('2sa24-read', 24, null, 'Read 2 Samuel 24 — the census and Araunah’s threshing floor',
          'David orders a census, relying on numbers rather than God, and then his heart smites him. A plague falls on Israel. David pleads, “these sheep, what have they done?” Gad tells him to build an altar on Araunah’s threshing floor. Araunah offers it free, but David insists on paying: “neither will I offer... of that which doth cost me nothing.” The plague stops. This place becomes the site of the temple.',
          'What does real worship cost you, and what are you tempted to give God for free?'),
        play('2sa24-game', 'fillblank', 'Play: fill in the blank'),
        summary('2sa-lastwords-summary', '2 Samuel 21-24: The Big Picture',
          'Second Samuel closes with an appendix of stories from David’s life. A famine caused by Saul’s treaty-breaking leads to justice for the Gibeonites and Rizpah’s heartbreaking vigil. David’s men defeat the remaining giants. David sings a great song of deliverance and speaks his last words about just rule. His mighty men are honored, including three who risked their lives for a drink of water. Finally, David’s proud census brings a plague, which stops when he buys Araunah’s threshing floor and offers sacrifice.',
          'David’s life ends not with perfection but with worship: confessing sin, refusing to give God what costs nothing, and pointing to the place where God would dwell.',
          'Looking back over David’s life, what stands out to you most about how God dealt with him?'),
        play('2sa-lastwords-finale', 'crossword', 'Finale: crossword — david’s last songs', { crossword: CW.cw_2sa_lastwords })
      ]
    }

  );
})();
