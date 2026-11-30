// js/arcs/14-2-chronicles.js
// Story arcs for the book of 2 Chronicles: Solomon's temple and "if my people... shall humble themselves", the kings of Judah from
// Rehoboam to Zedekiah (Asa, Jehoshaphat, Uzziah, Hezekiah, Josiah), Manasseh's repentance,
// the exile, and Cyrus's decree sending the people home.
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
  const BOOK = '2 Chronicles';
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
    cw_2ch_temple: [
      { word: 'GIBEON', clue: 'Solomon offered a thousand offerings here', row: 3, col: 3, dir: 'down' },
      { word: 'HURAM', clue: 'King of Tyre who helped build the temple', row: 0, col: 0, dir: 'down' },
      { word: 'MORIAH', clue: 'The mount where the temple was built', row: 4, col: 0, dir: 'across' },
      { word: 'CHERUBIMS', clue: 'Their wings stretched across the holy place (KJV)', row: 6, col: 1, dir: 'across' },
      { word: 'SEA', clue: 'A great bronze basin on twelve oxen', row: 2, col: 7, dir: 'across' },
      { word: 'LAVERS', clue: 'Ten were made for washing', row: 1, col: 9, dir: 'down' },
      { word: 'ONE', clue: 'Singers praised as ___', row: 4, col: 7, dir: 'across' },
      { word: 'CLOUD', clue: 'The house was filled with it', row: 6, col: 1, dir: 'down' }
    ],
    cw_2ch_humble: [
      { word: 'KNEELED', clue: 'Solomon ___ upon his knees before all Israel', row: 5, col: 8, dir: 'down' },
      { word: 'STRANGER', clue: 'Solomon prayed even for him', row: 7, col: 2, dir: 'across' },
      { word: 'FIRE', clue: 'It came down from heaven after the prayer', row: 5, col: 0, dir: 'across' },
      { word: 'PAVEMENT', clue: 'The people bowed with their faces to it', row: 0, col: 3, dir: 'down' },
      { word: 'HUMBLE', clue: 'If my people shall ___ themselves', row: 9, col: 4, dir: 'across' },
      { word: 'HEAL', clue: 'And will ___ their land', row: 1, col: 1, dir: 'across' },
      { word: 'SHEBA', clue: 'Its queen came to prove Solomon', row: 7, col: 2, dir: 'down' },
      { word: 'PEACOCKS', clue: 'Ships of Tarshish brought apes and these', row: 3, col: 2, dir: 'across' }
    ],
    cw_2ch_rest: [
      { word: 'SHEMAIAH', clue: 'He told Rehoboam not to fight his brethren', row: 1, col: 4, dir: 'down' },
      { word: 'SHISHAK', clue: 'King of Egypt who invaded', row: 2, col: 6, dir: 'down' },
      { word: 'ABIJAH', clue: 'He said, God is with us for our captain', row: 7, col: 6, dir: 'across' },
      { word: 'RELIED', clue: 'Judah prevailed because they ___ upon the LORD', row: 4, col: 8, dir: 'down' },
      { word: 'ZERAH', clue: 'The Ethiopian with a vast army', row: 8, col: 0, dir: 'across' },
      { word: 'REST', clue: 'Help us, for we ___ on thee', row: 0, col: 12, dir: 'down' },
      { word: 'HANANI', clue: 'The seer Asa put in prison', row: 4, col: 10, dir: 'down' },
      { word: 'PHYSICIANS', clue: 'Asa sought them and not the LORD', row: 2, col: 3, dir: 'across' }
    ],
    cw_2ch_jehoshaphat: [
      { word: 'JEHOSHAPHAT', clue: 'He sent teachers with the book of the law', row: 0, col: 3, dir: 'down' },
      { word: 'MICAIAH', clue: 'He warned of defeat at Ramothgilead', row: 9, col: 0, dir: 'across' },
      { word: 'CRIED', clue: 'Jehoshaphat ___ out, and the LORD helped him', row: 0, col: 8, dir: 'down' },
      { word: 'JUDGES', clue: 'They were to judge for the LORD, not for man', row: 6, col: 8, dir: 'across' },
      { word: 'COURAGEOUSLY', clue: 'Deal ___, and the LORD shall be with the good', row: 3, col: 2, dir: 'across' },
      { word: 'EYES', clue: 'Our ___ are upon thee', row: 1, col: 1, dir: 'across' },
      { word: 'SINGERS', clue: 'They went out before the army', row: 3, col: 11, dir: 'down' },
      { word: 'BERACHAH', clue: 'The valley of blessing', row: 0, col: 6, dir: 'down' }
    ],
    cw_2ch_joash: [
      { word: 'JEHORAM', clue: 'He departed without being desired', row: 3, col: 5, dir: 'across' },
      { word: 'ELIJAH', clue: 'A writing came from him warning Jehoram', row: 6, col: 0, dir: 'across' },
      { word: 'ATHALIAH', clue: 'She destroyed the seed royal of Judah', row: 1, col: 7, dir: 'down' },
      { word: 'JEHOSHABEATH', clue: 'She hid the baby Joash', row: 1, col: 1, dir: 'across' },
      { word: 'JOASH', clue: 'Crowned at seven years old', row: 4, col: 0, dir: 'across' },
      { word: 'CHEST', clue: 'The people cast their offerings into it', row: 8, col: 1, dir: 'across' },
      { word: 'ZECHARIAH', clue: 'Jehoiada’s son, stoned in the court', row: 0, col: 2, dir: 'down' },
      { word: 'REQUIRE', clue: 'The LORD look upon it, and ___ it', row: 3, col: 9, dir: 'down' }
    ],
    cw_2ch_uzziah: [
      { word: 'AMAZIAH', clue: 'He was told God could give him more than a hundred talents', row: 6, col: 1, dir: 'down' },
      { word: 'TALENTS', clue: 'Amaziah worried about losing a hundred of these', row: 6, col: 3, dir: 'down' },
      { word: 'UZZIAH', clue: 'He was marvellously helped till he was strong', row: 3, col: 3, dir: 'across' },
      { word: 'INCENSE', clue: 'Uzziah tried to burn it in the temple', row: 3, col: 6, dir: 'down' },
      { word: 'LEPROSY', clue: 'It rose up in Uzziah’s forehead', row: 9, col: 5, dir: 'across' },
      { word: 'JOTHAM', clue: 'He prepared his ways before the LORD', row: 0, col: 8, dir: 'down' },
      { word: 'ODED', clue: 'The prophet who rebuked Israel’s army', row: 9, col: 9, dir: 'down' },
      { word: 'CAPTIVES', clue: 'Clothed, fed, and returned to Jericho', row: 6, col: 0, dir: 'across' }
    ],
    cw_2ch_hezekiah: [
      { word: 'DOORS', clue: 'Hezekiah opened them in his first month', row: 7, col: 5, dir: 'across' },
      { word: 'NEGLIGENT', clue: 'My sons, be not now ___', row: 3, col: 3, dir: 'down' },
      { word: 'PASSOVER', clue: 'Hezekiah invited all Israel to keep it', row: 3, col: 6, dir: 'down' },
      { word: 'POSTS', clue: 'The messengers who carried the letters (KJV)', row: 11, col: 0, dir: 'across' },
      { word: 'HEAPS', clue: 'Offerings were laid in them', row: 9, col: 5, dir: 'across' },
      { word: 'SENNACHERIB', clue: 'King of Assyria who invaded', row: 4, col: 2, dir: 'across' },
      { word: 'FLESH', clue: 'With him is an arm of ___', row: 0, col: 8, dir: 'down' },
      { word: 'ANGEL', clue: 'It cut off Assyria’s mighty men', row: 1, col: 4, dir: 'across' }
    ],
    cw_2ch_exile: [
      { word: 'MANASSEH', clue: 'He humbled himself greatly in Babylon', row: 2, col: 0, dir: 'across' },
      { word: 'HUMBLED', clue: 'Manasseh ___ himself and God heard', row: 0, col: 0, dir: 'down' },
      { word: 'YOUNG', clue: 'While he was yet ___, Josiah sought God', row: 7, col: 6, dir: 'across' },
      { word: 'HULDAH', clue: 'The prophetess who spoke to Josiah’s men', row: 0, col: 0, dir: 'across' },
      { word: 'NECHO', clue: 'The Pharaoh who killed Josiah', row: 7, col: 9, dir: 'down' },
      { word: 'MOCKED', clue: 'They ___ the messengers of God', row: 4, col: 2, dir: 'across' },
      { word: 'SEVENTY', clue: 'Years for the land to enjoy her sabbaths', row: 1, col: 6, dir: 'down' },
      { word: 'CYRUS', clue: 'The Persian king who said, let him go up', row: 4, col: 4, dir: 'down' }
    ]
  };

  STORY_ARCS.push(

    // ------------------------------------------------------------ 2 Chronicles 1-5
    {
      id: '2ch-temple',
      title: 'Solomon Builds the Temple',
      range: '2 Chronicles 1–5',
      color: 'brass',
      beats: [
        read('2ch1-read', 1, null, 'Read 2 Chronicles 1 — Solomon asks for wisdom',
          'Solomon goes to the tabernacle at Gibeon and offers a thousand burnt offerings. That night God says, “Ask what I shall give thee.” Solomon asks for “wisdom and knowledge, that I may go out and come in before this people.” God is pleased that he did not ask for riches, honor, or long life, and gives him those too. Solomon’s horses and wealth multiply.',
          'What do your prayers reveal about what you value most?'),
        play('2ch1-game', 'wordsearch', 'Play: word search', words('Solomon’s request', ['GIBEON', 'THOUSAND', 'OFFERINGS', 'WISDOM', 'KNOWLEDGE', 'RICHES', 'HONOUR', 'HORSES'])),
        read('2ch2-read', 2, null, 'Read 2 Chronicles 2 — Solomon writes to Huram',
          'Solomon writes to Huram, king of Tyre, asking for cedar and a skilled craftsman, because “the house which I build is great: for great is our God above all gods.” He admits no house could contain God. Huram replies, “Because the LORD hath loved his people, he hath made thee king over them,” and sends Huram-abi, a master craftsman.',
          'What would it look like to do your work as if it were for a great God?'),
        read('2ch3-read', 3, null, 'Read 2 Chronicles 3 — building on Mount Moriah',
          'Solomon builds the temple “at Jerusalem in mount Moriah,” the place where Abraham had offered Isaac and where David had built an altar on Ornan’s threshing floor. The most holy place is overlaid with fine gold, and two huge cherubim stretch their wings across it. Two pillars stand in front, named Jachin and Boaz.',
          'Why do you think it matters that the temple stood where Abraham had offered Isaac?'),
        play('2ch3-game', 'unscramble', 'Play: unscramble', { scrambleWords: ['MORIAH', 'ORNAN', 'GOLD', 'CHERUBIMS', 'WINGS', 'VEIL', 'JACHIN', 'BOAZ'] }),
        read('2ch4-read', 4, null, 'Read 2 Chronicles 4 — the furnishings',
          'The furnishings are made: a bronze altar, the great sea standing on twelve oxen for the priests to wash in, ten lavers, ten lampstands, ten tables, and a hundred gold basins. There is so much bronze that “the weight of the brass could not be found out.” Every item is designed for worship and for cleansing before approaching God.',
          'What helps you “wash” and prepare your heart before you come to God?'),
        read('2ch5-read', 5, null, 'Read 2 Chronicles 5 — the glory fills the house',
          'The ark is brought into the most holy place. As the trumpeters and singers lift up their voices together “as one,” praising, “For he is good; for his mercy endureth for ever,” the house fills with a cloud. “The priests could not stand to minister by reason of the cloud: for the glory of the LORD had filled the house of God.”',
          'What might happen when God’s people praise him together “as one”?'),
        play('2ch5-game', 'fillblank', 'Play: fill in the blank'),
        summary('2ch-temple-summary', '2 Chronicles 1-5: The Big Picture',
          'Solomon asks God for wisdom and knowledge to lead, and God grants it along with wealth and honor. He partners with Huram of Tyre for materials and a master craftsman, and builds the temple on Mount Moriah, the site connected with Abraham’s offering of Isaac and David’s altar. The building and its furnishings are lavish: gold, cherubim, bronze pillars, the great sea, lampstands, and tables. When the ark is brought in and the singers and trumpeters praise God as one, God’s glory fills the temple as a cloud.',
          'Chronicles lingers over the temple because it represents God dwelling with his people, the heart of the whole story from Eden onward.',
          'Where do you most experience God’s presence with you?'),
        play('2ch-temple-finale', 'crossword', 'Finale: crossword — solomon builds the temple', { crossword: CW.cw_2ch_temple })
      ]
    },

    // ------------------------------------------------------------ 2 Chronicles 6-9
    {
      id: '2ch-humble',
      title: 'If My People Shall Humble Themselves',
      range: '2 Chronicles 6–9',
      color: 'brass',
      beats: [
        read('2ch6-read', 6, null, 'Read 2 Chronicles 6 — Solomon’s prayer of dedication',
          'Solomon kneels on a bronze platform before everyone and spreads his hands to heaven. He prays that whenever Israel sins, suffers drought, famine, or defeat, and turns back and prays toward this house, God will hear from heaven and forgive. He even prays for the foreigner who comes from far away. “Will God in very deed dwell with men on the earth?”',
          'What does it mean to you that Solomon’s prayer made room for foreigners to come to God?'),
        play('2ch6-game', 'wordsearch', 'Play: word search', words('Solomon’s prayer', ['SCAFFOLD', 'KNEELED', 'HANDS', 'HEAVEN', 'FORGIVE', 'DROUGHT', 'STRANGER', 'CAPTIVITY'])),
        read('2ch7-read', 7, null, 'Read 2 Chronicles 7 — fire from heaven, and a promise',
          'When Solomon finishes praying, fire comes down from heaven, and the people bow with their faces to the pavement and worship. Later God appears to Solomon at night with a famous promise: “If my people, which are called by my name, shall humble themselves, and pray, and seek my face, and turn from their wicked ways; then will I hear from heaven, and will forgive their sin, and will heal their land.”',
          'Which part of 2 Chronicles 7:14 is most needed in your life right now?'),
        play('2ch7-game', 'versebuilder', 'Play: rebuild the verse'),
        read('2ch8-read', 8, null, 'Read 2 Chronicles 8 — Solomon’s achievements',
          'Solomon builds cities, store cities, and chariot cities, and makes the remaining Canaanites into forced laborers, while Israelites serve as soldiers and officials. He moves Pharaoh’s daughter to her own house, saying it is not right for her to live where the ark had been. He keeps the offerings and feasts as Moses commanded, with priests and Levites in their courses.',
          'How do you keep regular worship going when life gets busy and successful?'),
        read('2ch9-read', 9, null, 'Read 2 Chronicles 9 — the queen of Sheba, and Solomon’s death',
          'The queen of Sheba visits with hard questions, sees Solomon’s wisdom and his worship, and says “the one half of the greatness of thy wisdom was not told me.” She blesses the LORD who set Solomon on “his throne, to be king for the LORD thy God.” Solomon’s wealth is beyond counting. After forty years he dies, and Rehoboam reigns.',
          'How might people around you see God’s goodness through the way you live?'),
        play('2ch9-game', 'unscramble', 'Play: unscramble', { scrambleWords: ['SHEBA', 'QUEEN', 'QUESTIONS', 'SPICES', 'IVORY', 'THRONE', 'TARSHISH', 'PEACOCKS'] }),
        summary('2ch-humble-summary', '2 Chronicles 6-9: The Big Picture',
          'At the temple’s dedication Solomon prays that God will hear and forgive whenever his people turn to him, and even when foreigners pray toward this house. Fire falls from heaven, God’s glory fills the temple, and the people worship. God appears to Solomon with a promise: if his people humble themselves, pray, seek his face, and turn from wickedness, he will hear, forgive, and heal their land. Solomon builds and organizes his kingdom, the queen of Sheba praises God for his wisdom, and Solomon dies after forty years.',
          'Chronicles presents Solomon at his best, and 7:14 became a promise God’s people have prayed in every single generation since.',
          'What would humbling yourself and seeking God’s face look like for you this week?'),
        play('2ch-humble-finale', 'crossword', 'Finale: crossword — if my people shall humble themselves', { crossword: CW.cw_2ch_humble })
      ]
    },

    // ------------------------------------------------------------ 2 Chronicles 10-16
    {
      id: '2ch-rest',
      title: 'Kings Who Relied on God, or Didn’t',
      range: '2 Chronicles 10–16',
      color: 'brass',
      beats: [
        read('2ch10-read', 10, null, 'Read 2 Chronicles 10 — Rehoboam’s harsh answer',
          'At Shechem, the people ask Rehoboam to lighten their burden. The old advisers counsel kindness, but he follows his young friends and answers harshly. Israel says, “What portion have we in David?” and ten tribes break away. The writer notes, “the cause was of God,” fulfilling the word given through Ahijah. Even this division was not outside God’s plan.',
          'How do you see God’s sovereignty even in the results of bad decisions?'),
        read('2ch11-read', 11, null, 'Read 2 Chronicles 11 — Rehoboam listens, and the faithful come south',
          'Rehoboam gathers an army to win back Israel, but the prophet Shemaiah says, “ye shall not go up, nor fight against your brethren,” and he obeys. When Jeroboam rejects the Levites and sets up calves, priests and others who “set their hearts to seek the LORD God of Israel” move to Jerusalem, and they strengthen Judah for three years.',
          'Would you be willing to move away from comfort to keep seeking God?'),
        play('2ch11-game', 'wordsearch', 'Play: word search', words('Shemaiah’s word', ['SHEMAIAH', 'BRETHREN', 'LEVITES', 'SUBURBS', 'CALVES', 'DEVILS', 'JERUSALEM', 'STRENGTHENED'])),
        read('2ch12-read', 12, null, 'Read 2 Chronicles 12 — Shishak, and Rehoboam humbles himself',
          'Once Rehoboam’s kingdom is strong, “he forsook the law of the LORD, and all Israel with him.” Shishak of Egypt invades. Shemaiah says God has left them to Shishak. The king and princes humble themselves, saying, “The LORD is righteous,” and God gives them some deliverance, though Shishak takes the treasures. Rehoboam “did evil, because he prepared not his heart to seek the LORD.”',
          'What does it mean to “prepare your heart to seek the LORD,” and how could you do it?'),
        read('2ch13-read', 13, null, 'Read 2 Chronicles 13 — Abijah: God is with us for our captain',
          'Abijah of Judah faces Jeroboam’s much larger army. Standing on a mountain, he reminds Israel that the LORD gave David the kingdom and that Judah still worships rightly: “God himself is with us for our captain.” Jeroboam ambushes Judah from behind, but they cry to the LORD, the priests blow trumpets, and Judah wins “because they relied upon the LORD.”',
          'When you feel surrounded, what does it look like to rely on the LORD?'),
        play('2ch13-game', 'unscramble', 'Play: unscramble', { scrambleWords: ['ABIJAH', 'ZEMARAIM', 'JEROBOAM', 'CAPTAIN', 'AMBUSHMENT', 'TRUMPETS', 'SHOUTED', 'RELIED'] }),
        read('2ch14-read', 14, null, 'Read 2 Chronicles 14 — Asa: we rest on thee',
          'Asa removes foreign altars and idols and commands Judah to seek the LORD. Then Zerah the Ethiopian attacks with a million men. Asa prays, “LORD, it is nothing with thee to help, whether with many, or with them that have no power: help us, O LORD our God; for we rest on thee.” God strikes the Ethiopians, and Judah wins.',
          'What would it feel like to “rest” on God in the face of something overwhelming?'),
        play('2ch14-game', 'fillblank', 'Play: fill in the blank'),
        read('2ch15-read', 15, null, 'Read 2 Chronicles 15 — Azariah’s word and Asa’s reform',
          'The prophet Azariah meets Asa: “The LORD is with you, while ye be with him; and if ye seek him, he will be found of you.” Encouraged, Asa removes idols, repairs the altar, and leads the people in a covenant to seek God “with all their heart and with all their soul.” They swear it with shouting and trumpets, and God gives them rest round about.',
          'What would a fresh commitment to seek God with all your heart look like for you?'),
        read('2ch16-read', 16, null, 'Read 2 Chronicles 16 — Asa relies on Syria',
          'Late in his reign Asa pays the king of Syria to fight Israel instead of trusting God. Hanani the seer rebukes him: “the eyes of the LORD run to and fro throughout the whole earth, to shew himself strong in the behalf of them whose heart is perfect toward him.” Asa jails the seer in anger. When his feet become diseased, “he sought not to the LORD, but to the physicians.”',
          'Why do you think it can be harder to trust God late in life, after many victories?'),
        play('2ch16-game', 'versebuilder', 'Play: rebuild the verse'),
        summary('2ch-rest-summary', '2 Chronicles 10-16: The Big Picture',
          'After Solomon, Rehoboam’s harshness splits the kingdom, but Judah is strengthened when faithful priests and Levites move south. Rehoboam forsakes God and is humbled by Egypt’s invasion, then repents in part. Abijah defeats Jeroboam’s larger army because Judah relies on the LORD. Asa reforms worship, wins against an enormous Ethiopian army by resting on God, and leads a covenant renewal. But late in life he trusts Syria instead of God, angrily jails the prophet who rebukes him, and dies without seeking the LORD.',
          'Chronicles teaches through contrast: when Judah relies on God, it wins; when it relies on human strength, it loses. The same king can do both.',
          'Where are you relying on God, and where are you relying on your own resources?'),
        play('2ch-rest-finale', 'crossword', 'Finale: crossword — kings who relied on god, or didn’t', { crossword: CW.cw_2ch_rest })
      ]
    },

    // ------------------------------------------------------------ 2 Chronicles 17-20
    {
      id: '2ch-jehoshaphat',
      title: 'Jehoshaphat: The Battle Is Not Yours',
      range: '2 Chronicles 17–20',
      color: 'brass',
      beats: [
        read('2ch17-read', 17, null, 'Read 2 Chronicles 17 — Jehoshaphat teaches the law',
          'Jehoshaphat “sought to the LORD God of his father, and walked in his commandments.” His heart is “lifted up in the ways of the LORD,” and he removes idols. In his third year he sends officials, Levites, and priests throughout Judah with “the book of the law of the LORD” to teach the people. Surrounding nations fear Judah and bring gifts.',
          'How could you help others learn God’s word?'),
        play('2ch17-game', 'wordsearch', 'Play: word search', words('Teaching the law', ['JEHOSHAPHAT', 'SOUGHT', 'BOOK', 'LAW', 'TAUGHT', 'CITIES', 'PRINCES', 'FEAR'])),
        read('2ch18-read', 18, null, 'Read 2 Chronicles 18 — an alliance with Ahab, and Micaiah',
          'Jehoshaphat makes an alliance with wicked Ahab and agrees to fight at Ramothgilead. He insists on asking a true prophet, and Micaiah warns of defeat. In battle, the Syrians mistake Jehoshaphat for Ahab, but “Jehoshaphat cried out, and the LORD helped him.” Ahab, though disguised, is killed by a random arrow. A good king nearly died for a bad alliance.',
          'Are there partnerships in your life that are pulling you into places you shouldn’t go?'),
        read('2ch19-read', 19, null, 'Read 2 Chronicles 19 — judges who fear the LORD',
          'The seer Jehu rebukes Jehoshaphat: “Shouldest thou help the ungodly, and love them that hate the LORD?” Yet he notes the good in him. Jehoshaphat then appoints judges throughout the land and tells them, “ye judge not for man, but for the LORD,” there is “no iniquity with the LORD our God, nor respect of persons, nor taking of gifts.” He ends, “Deal courageously.”',
          'Where could you act more fairly, as if judging for the LORD and not for people?'),
        read('2ch20-read', 20, null, 'Read 2 Chronicles 20 — singers before the army',
          'A vast army of Moab and Ammon comes against Judah. Jehoshaphat proclaims a fast and prays: “neither know we what to do: but our eyes are upon thee.” God answers through a Levite: “the battle is not yours, but God’s.” The next day Jehoshaphat sends singers ahead of the army, praising. As they sing, the enemies turn on each other. Judah names the valley Berachah, blessing.',
          'What problem are you facing where you need to pray, “I don’t know what to do, but my eyes are on you”?'),
        play('2ch20-game', 'fillblank', 'Play: fill in the blank'),
        summary('2ch-jehoshaphat-summary', '2 Chronicles 17-20: The Big Picture',
          'Jehoshaphat seeks God, removes idols, and sends teachers throughout Judah with the book of the law. But his alliance with Ahab nearly gets him killed at Ramothgilead, and a prophet rebukes him for helping the ungodly. Jehoshaphat responds by appointing fair judges who serve the LORD. When a huge army invades, he and all Judah fast and pray, admitting they don’t know what to do. God promises the battle is his, and as the singers lead the army in praise, the enemy armies destroy each other.',
          'Jehoshaphat’s prayer in chapter 20 is a model for crisis: honest helplessness, eyes fixed on God, and worship before the victory comes.',
          'How could praise be part of how you face your next crisis?'),
        play('2ch-jehoshaphat-finale', 'crossword', 'Finale: crossword — jehoshaphat: the battle is not yours', { crossword: CW.cw_2ch_jehoshaphat })
      ]
    },

    // ------------------------------------------------------------ 2 Chronicles 21-24
    {
      id: '2ch-joash',
      title: 'Athaliah, Joash & a Prophet Stoned',
      range: '2 Chronicles 21–24',
      color: 'brass',
      beats: [
        read('2ch21-read', 21, null, 'Read 2 Chronicles 21 — Jehoram’s evil reign',
          'Jehoshaphat’s son Jehoram kills all his brothers and walks in the ways of Ahab, whose daughter he married. Edom revolts. A letter arrives from Elijah warning of judgment, and Jehoram dies of a painful disease. The chapter ends with a sad epitaph: he “departed without being desired.” Yet God does not destroy David’s house, “because of the covenant that he had made with David.”',
          'How would you want to be remembered, and what does it take to get there?'),
        play('2ch21-game', 'unscramble', 'Play: unscramble', { scrambleWords: ['JEHORAM', 'BROTHERS', 'AHAB', 'EDOM', 'LIBNAH', 'ELIJAH', 'WRITING', 'DESIRED'] }),
        read('2ch22-read', 22, null, 'Read 2 Chronicles 22 — Ahaziah and Athaliah',
          'Ahaziah reigns one year, following his mother Athaliah’s wicked counsel, and is killed by Jehu. Athaliah then destroys the royal family and seizes the throne. But Jehoshabeath, wife of Jehoiada the priest, hides baby Joash, and he is hidden “in the house of God six years.” One small rescue keeps God’s promise to David alive.',
          'Who has quietly protected the things of God in your life when everything seemed lost?'),
        read('2ch23-read', 23, null, 'Read 2 Chronicles 23 — Joash crowned',
          'In the seventh year, Jehoiada organizes the Levites and captains, brings out the young prince, puts the crown on him and the testimony in his hand, and they anoint him. Everyone shouts, “God save the king.” Athaliah cries treason and is removed. Jehoiada makes a covenant that the people “should be the LORD’s people,” and they tear down Baal’s house.',
          'What does it mean for you to belong to “the LORD’s people”?'),
        play('2ch23-game', 'wordsearch', 'Play: word search', words('The hidden king crowned', ['JEHOIADA', 'JOASH', 'CROWN', 'TESTIMONY', 'ATHALIAH', 'TREASON', 'COVENANT', 'BAAL'])),
        read('2ch24-read', 24, null, 'Read 2 Chronicles 24 — Joash forgets, and Zechariah is stoned',
          'Joash repairs the temple using a chest for the people’s offerings, and they give gladly. But after Jehoiada dies, the princes lead Joash into idolatry. God sends prophets, including Jehoiada’s son Zechariah, who says, “Why transgress ye the commandments of the LORD?” Joash has him stoned in the temple court. Zechariah’s last words: “The LORD look upon it, and require it.”',
          'Why do you think Joash’s faith collapsed when Jehoiada died?'),
        summary('2ch-joash-summary', '2 Chronicles 21-24: The Big Picture',
          'Jehoram follows the wicked example of Ahab’s house and dies unmourned, though God preserves David’s line for the covenant’s sake. After Ahaziah’s brief reign, his mother Athaliah murders the royal family, but baby Joash is hidden in the temple. In his seventh year the priest Jehoiada crowns him, Athaliah is removed, and Baal worship is torn down. Joash repairs the temple, but after Jehoiada dies he turns to idols and has Jehoiada’s son Zechariah stoned for speaking God’s word.',
          'Joash’s faith depended on Jehoiada. When his mentor died, his faith died with him. Real faith has to become truly our own.',
          'Is your faith your own, or does it depend on someone else holding you up?'),
        play('2ch-joash-finale', 'crossword', 'Finale: crossword — athaliah, joash & a prophet stoned', { crossword: CW.cw_2ch_joash })
      ]
    },

    // ------------------------------------------------------------ 2 Chronicles 25-28
    {
      id: '2ch-uzziah',
      title: 'Kings Lifted Up & Brought Low',
      range: '2 Chronicles 25–28',
      color: 'brass',
      beats: [
        read('2ch25-read', 25, null, 'Read 2 Chronicles 25 — Amaziah and the hundred talents',
          'Amaziah hires a hundred thousand soldiers from Israel, but a man of God tells him not to use them, because the LORD is not with Israel. Amaziah worries about the hundred talents he paid. The prophet answers, “The LORD is able to give thee much more than this.” He obeys and wins against Edom, but then worships Edom’s gods and is defeated by Israel.',
          'Is there something you’ve invested in that God is asking you to walk away from?'),
        play('2ch25-game', 'wordsearch', 'Play: word search', words('Amaziah', ['AMAZIAH', 'HUNDRED', 'TALENTS', 'EDOM', 'SALT', 'IDOLS', 'JOASH', 'THISTLE'])),
        read('2ch26-read', 26, null, 'Read 2 Chronicles 26 — Uzziah: strong, then proud',
          'Uzziah becomes king at sixteen and seeks God “in the days of Zechariah, who had understanding in the visions of God.” He builds towers, digs wells, loves farming, and his army is powerful: “he was marvellously helped, till he was strong.” But “when he was strong, his heart was lifted up to his destruction.” He burns incense in the temple, the priests resist, and he is struck with leprosy.',
          'How can you guard against pride when things are going well?'),
        play('2ch26-game', 'versebuilder', 'Play: rebuild the verse'),
        read('2ch27-read', 27, null, 'Read 2 Chronicles 27 — Jotham prepares his ways',
          'Uzziah’s son Jotham reigns sixteen years and does right, though the people still act corruptly. He builds the high gate of the temple and cities in the hills, and defeats Ammon. The summary is simple: “Jotham became mighty, because he prepared his ways before the LORD his God.” A short reign, quietly faithful.',
          'What does it mean to “prepare your ways before the LORD” each day?'),
        read('2ch28-read', 28, null, 'Read 2 Chronicles 28 — Ahaz, and a prophet who freed the captives',
          'Ahaz is one of Judah’s worst kings, offering his children in fire. Israel defeats Judah and takes two hundred thousand captives toward Samaria. But the prophet Oded meets the army and rebukes them, and some leaders of Ephraim agree. They clothe, feed, and carry the captives on donkeys back to Jericho. Ahaz, meanwhile, shuts the temple doors.',
          'Where could you show unexpected mercy, the way the leaders of Ephraim did?'),
        play('2ch28-game', 'unscramble', 'Play: unscramble', { scrambleWords: ['AHAZ', 'ODED', 'CAPTIVES', 'CLOTHED', 'SHOD', 'ASSES', 'JERICHO', 'DAMASCUS'] }),
        summary('2ch-uzziah-summary', '2 Chronicles 25-28: The Big Picture',
          'Amaziah obeys God by sending away hired soldiers, trusting God to repay him, and wins, but then worships Edom’s idols and is defeated. Uzziah seeks God and becomes powerful, but pride drives him to burn incense in the temple, and he becomes leprous. Jotham quietly prepares his ways before God and becomes mighty. Ahaz leads Judah into terrible idolatry and is defeated; yet in Israel the prophet Oded persuades the army to free its captives and send them home with kindness.',
          'Strength without humility is dangerous. These chapters show kings rising by God’s help and falling again by their own pride.',
          'Where are you most tempted to forget that your strength comes from God?'),
        play('2ch-uzziah-finale', 'crossword', 'Finale: crossword — kings lifted up & brought low', { crossword: CW.cw_2ch_uzziah })
      ]
    },

    // ------------------------------------------------------------ 2 Chronicles 29-32
    {
      id: '2ch-hezekiah',
      title: 'Hezekiah Opens the Doors',
      range: '2 Chronicles 29–32',
      color: 'brass',
      beats: [
        read('2ch29-read', 29, null, 'Read 2 Chronicles 29 — the temple cleansed',
          'In the first month of his reign, Hezekiah opens the temple doors his father had shut. He tells the Levites, “My sons, be not now negligent,” and they carry out the filth and cleanse the house in sixteen days. Sacrifices are offered, and the singers praise with David’s instruments. “Hezekiah rejoiced, and all the people, that God had prepared the people: for the thing was done suddenly.”',
          'What “doors” in your life with God need to be opened again?'),
        play('2ch29-game', 'wordsearch', 'Play: word search', words('The temple cleansed', ['HEZEKIAH', 'DOORS', 'LEVITES', 'NEGLIGENT', 'CLEANSE', 'KIDRON', 'SINGERS', 'SUDDENLY'])),
        read('2ch30-read', 30, null, 'Read 2 Chronicles 30 — a Passover for everyone',
          'Hezekiah invites all Israel, even the remnant of the northern tribes, to Jerusalem for Passover: “the LORD your God is gracious and merciful, and will not turn away his face from you, if ye return unto him.” Many laugh at the messengers, but some humble themselves and come. Some aren’t ceremonially clean, and Hezekiah prays for them, and God heals the people. There is great joy.',
          'Who could you invite back to worship, even if they think they’ve gone too far?'),
        play('2ch30-game', 'fillblank', 'Play: fill in the blank'),
        read('2ch31-read', 31, null, 'Read 2 Chronicles 31 — heaps of offerings',
          'Inspired, the people tear down idols throughout the land. Hezekiah organizes the priests and Levites and asks the people to give their portion. They give so generously that offerings pile up in heaps for four months. The chief priest says, “we have had enough to eat, and have left plenty.” Hezekiah did everything “with all his heart, and prospered.”',
          'What would it look like to give to God’s work with that kind of overflowing joy?'),
        read('2ch32-read', 32, null, 'Read 2 Chronicles 32 — Sennacherib and an arm of flesh',
          'Sennacherib invades, and Hezekiah stops the springs outside the city, repairs the wall, and encourages the people: “With him is an arm of flesh; but with us is the LORD our God to help us, and to fight our battles.” Hezekiah and Isaiah pray, and an angel cuts down the Assyrian leaders. Later Hezekiah’s heart is lifted up, but he humbles himself.',
          'What “arm of flesh” threatens you, and how big is it compared to God?'),
        play('2ch32-game', 'versebuilder', 'Play: rebuild the verse'),
        summary('2ch-hezekiah-summary', '2 Chronicles 29-32: The Big Picture',
          'Hezekiah immediately reopens and cleanses the temple his father had closed, restores sacrifices and joyful worship, and invites all Israel, north and south, to celebrate the Passover. God pardons those who come with prepared hearts though not ritually clean, and the celebration is the greatest since Solomon. The people tear down idols and give so generously that offerings are piled in heaps. When Sennacherib invades, Hezekiah trusts God, who sends an angel to defeat the Assyrians.',
          'Hezekiah’s story shows that renewal can happen quickly when a leader opens the doors and calls people to return to a gracious God.',
          'What would it look like to invite God to renew your heart this week?'),
        play('2ch-hezekiah-finale', 'crossword', 'Finale: crossword — hezekiah opens the doors', { crossword: CW.cw_2ch_hezekiah })
      ]
    },

    // ------------------------------------------------------------ 2 Chronicles 33-36
    {
      id: '2ch-exile',
      title: 'Manasseh’s Repentance, Josiah & the Exile',
      range: '2 Chronicles 33–36',
      color: 'game',
      beats: [
        read('2ch33-read', 33, null, 'Read 2 Chronicles 33 — Manasseh humbled',
          'Manasseh fills Judah with idols, sorcery, and child sacrifice, and does more evil than the nations God drove out. God sends the Assyrians, who carry him to Babylon in chains. There, in affliction, “he besought the LORD his God, and humbled himself greatly.” God hears him and brings him home. “Then Manasseh knew that the LORD he was God.” He removes the idols.',
          'If God could forgive Manasseh, who in your life, including yourself, is beyond his mercy?'),
        play('2ch33-game', 'unscramble', 'Play: unscramble', { scrambleWords: ['MANASSEH', 'HOOKS', 'FETTERS', 'BABYLON', 'AFFLICTION', 'HUMBLED', 'PRAYER', 'RESTORED'] }),
        read('2ch34-read', 34, null, 'Read 2 Chronicles 34 — Josiah seeks God, and the book is found',
          'Josiah becomes king at eight, and at sixteen, “while he was yet young, he began to seek after the God of David his father.” He purges idols from Judah and Israel. While repairing the temple, Hilkiah finds the book of the law. Josiah tears his clothes and seeks God through the prophetess Huldah. He leads all the people in a covenant to keep God’s words with all their heart.',
          'What could you begin seeking God about now, while you are still young in some area of faith?'),
        read('2ch35-read', 35, null, 'Read 2 Chronicles 35 — Josiah’s Passover and his death',
          'Josiah keeps a Passover like none since Samuel: priests in their places, Levites serving, singers singing, and Josiah giving thousands of animals from his own flocks. But years later, against warning, he goes out to fight Pharaoh Necho at Megiddo and is killed. All Judah mourns him, and Jeremiah writes a lament.',
          'Why do you think even faithful Josiah ignored a warning at the end?'),
        play('2ch35-game', 'wordsearch', 'Play: word search', words('Josiah’s Passover', ['JOSIAH', 'PASSOVER', 'LAMBS', 'KIDS', 'NECHO', 'MEGIDDO', 'ARCHERS', 'LAMENT'])),
        read('2ch36-read', 36, null, 'Read 2 Chronicles 36 — the exile, and Cyrus’s decree',
          'The last kings are taken away by Egypt and Babylon. God sent messengers “rising up betimes,” because he had compassion, “But they mocked the messengers of God.” Jerusalem is burned, and the people go into exile until the land enjoys its sabbaths, seventy years. Then Cyrus of Persia decrees: “Who is there among you of all his people? The LORD his God be with him, and let him go up.”',
          'Why do you think the Hebrew Bible ends with this invitation to “go up”?'),
        play('2ch36-game', 'fillblank', 'Play: fill in the blank'),
        summary('2ch-exile-summary', '2 Chronicles 33-36: The Big Picture',
          'Manasseh is the most wicked king of Judah, yet when he is taken captive to Babylon he humbles himself, prays, and God restores him. Josiah begins seeking God as a teenager, purges idolatry, rediscovers the book of the law, renews the covenant, and holds a great Passover, but dies fighting Pharaoh Necho. Judah’s last kings ignore God’s compassionate warnings, Jerusalem and the temple are destroyed, and the people are exiled for seventy years. Then Cyrus of Persia invites God’s people to go home and rebuild.',
          'Chronicles is the last book of the Hebrew Bible. It ends not with ruin but with an open door: “let him go up.” God’s story with his people keeps going.',
          'Looking back over Chronicles, what has stood out to you about God’s compassion?'),
        play('2ch-exile-finale', 'crossword', 'Finale: crossword — manasseh’s repentance, josiah & the exile', { crossword: CW.cw_2ch_exile })
      ]
    }

  );
})();
