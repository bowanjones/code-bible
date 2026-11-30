// js/arcs/11-1-kings.js
// Story arcs for the book of 1 Kings: Solomon's wisdom and the temple, the queen of Sheba, Solomon's heart turned away, the
// kingdom divided under Rehoboam and Jeroboam, the kings of Israel and Judah, Elijah on Mount
// Carmel and at Horeb, Naboth's vineyard, and the death of Ahab.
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
  const BOOK = '1 Kings';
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
    cw_1ki_solomon: [
      { word: 'ADONIJAH', clue: 'David’s son who tried to make himself king', row: 1, col: 1, dir: 'down' },
      { word: 'GIHON', clue: 'The spring where Solomon was anointed', row: 0, col: 8, dir: 'down' },
      { word: 'GIBEON', clue: 'Where God appeared to Solomon in a dream', row: 3, col: 10, dir: 'down' },
      { word: 'UNDERSTANDING', clue: 'Solomon asked for an ___ heart', row: 4, col: 0, dir: 'across' },
      { word: 'MOTHERS', clue: 'Two of them claimed the same baby', row: 2, col: 6, dir: 'down' },
      { word: 'SWORD', clue: 'Solomon called for one to divide the child', row: 7, col: 3, dir: 'across' },
      { word: 'PROVERBS', clue: 'Solomon spoke three thousand of these', row: 0, col: 3, dir: 'down' },
      { word: 'SAND', clue: 'Israel was as many as the ___ by the sea', row: 8, col: 8, dir: 'across' }
    ],
    cw_1ki_temple: [
      { word: 'TEMPLE', clue: 'The house Solomon built for the LORD', row: 3, col: 2, dir: 'down' },
      { word: 'HIRAM', clue: 'King of Tyre who sent cedar', row: 2, col: 7, dir: 'across' },
      { word: 'CEDAR', clue: 'The wood that lined the temple', row: 8, col: 1, dir: 'across' },
      { word: 'HAMMER', clue: 'Neither ___ nor axe was heard there', row: 2, col: 7, dir: 'down' },
      { word: 'CHERUBIM', clue: 'Two of olive wood stood in the oracle', row: 4, col: 0, dir: 'across' },
      { word: 'JACHIN', clue: 'One of the two bronze pillars', row: 2, col: 0, dir: 'down' },
      { word: 'BOAZ', clue: 'The other pillar', row: 0, col: 10, dir: 'down' },
      { word: 'CLOUD', clue: 'It filled the house of the LORD', row: 1, col: 4, dir: 'down' }
    ],
    cw_1ki_turn: [
      { word: 'SHEBA', clue: 'Its queen came with hard questions', row: 0, col: 6, dir: 'down' },
      { word: 'HALF', clue: 'The ___ was not told me', row: 1, col: 6, dir: 'across' },
      { word: 'IVORY', clue: 'Solomon’s great throne was made of it', row: 2, col: 3, dir: 'down' },
      { word: 'OPHIR', clue: 'Solomon’s navy brought gold from here', row: 6, col: 5, dir: 'down' },
      { word: 'WIVES', clue: 'They turned away Solomon’s heart', row: 0, col: 2, dir: 'across' },
      { word: 'CHEMOSH', clue: 'The abomination of Moab', row: 2, col: 1, dir: 'down' },
      { word: 'AHIJAH', clue: 'The prophet who tore his new garment', row: 8, col: 0, dir: 'across' },
      { word: 'JEROBOAM', clue: 'He received ten pieces', row: 4, col: 0, dir: 'across' }
    ],
    cw_1ki_divided: [
      { word: 'REHOBOAM', clue: 'Solomon’s son who answered the people roughly', row: 0, col: 2, dir: 'down' },
      { word: 'SCORPIONS', clue: 'I will chastise you with ___', row: 3, col: 0, dir: 'across' },
      { word: 'JEROBOAM', clue: 'First king of the northern ten tribes', row: 0, col: 6, dir: 'down' },
      { word: 'CALVES', clue: 'Jeroboam made two of gold', row: 9, col: 3, dir: 'across' },
      { word: 'BETHEL', clue: 'One calf was set up here', row: 1, col: 5, dir: 'across' },
      { word: 'LION', clue: 'It slew the disobedient prophet', row: 1, col: 10, dir: 'down' },
      { word: 'SHISHAK', clue: 'King of Egypt who took the temple treasures', row: 0, col: 0, dir: 'down' },
      { word: 'SHIELDS', clue: 'Rehoboam replaced the gold ones with brass', row: 3, col: 8, dir: 'down' }
    ],
    cw_1ki_omri: [
      { word: 'ASA', clue: 'A king of Judah whose heart was perfect with God', row: 9, col: 4, dir: 'across' },
      { word: 'MAACHAH', clue: 'Asa removed this grandmother from being queen', row: 4, col: 2, dir: 'across' },
      { word: 'BAASHA', clue: 'He killed Nadab and took the throne', row: 0, col: 8, dir: 'down' },
      { word: 'ZIMRI', clue: 'He reigned seven days', row: 8, col: 0, dir: 'across' },
      { word: 'OMRI', clue: 'He bought a hill and built Samaria', row: 3, col: 2, dir: 'down' },
      { word: 'SAMARIA', clue: 'The new capital of Israel', row: 3, col: 4, dir: 'down' },
      { word: 'AHAB', clue: 'He did more evil than all before him', row: 3, col: 6, dir: 'down' },
      { word: 'JEZEBEL', clue: 'Ahab’s wife, daughter of the king of Sidon', row: 0, col: 4, dir: 'across' }
    ],
    cw_1ki_elijah: [
      { word: 'ELIJAH', clue: 'The Tishbite prophet', row: 3, col: 7, dir: 'down' },
      { word: 'RAVENS', clue: 'They brought Elijah bread and flesh', row: 4, col: 0, dir: 'across' },
      { word: 'ZAREPHATH', clue: 'The widow’s town', row: 8, col: 2, dir: 'across' },
      { word: 'CARMEL', clue: 'Where fire fell from heaven', row: 2, col: 0, dir: 'down' },
      { word: 'BAAL', clue: 'His prophets cried out all day with no answer', row: 0, col: 8, dir: 'down' },
      { word: 'JUNIPER', clue: 'Elijah sat under one and asked to die', row: 2, col: 4, dir: 'down' },
      { word: 'HOREB', clue: 'The mount of God where he heard the voice', row: 3, col: 11, dir: 'down' },
      { word: 'ELISHA', clue: 'He was plowing with twelve yoke of oxen', row: 3, col: 7, dir: 'across' }
    ],
    cw_1ki_ahab: [
      { word: 'BENHADAD', clue: 'The king of Syria Ahab spared', row: 2, col: 6, dir: 'down' },
      { word: 'NABOTH', clue: 'He would not sell his inheritance', row: 8, col: 3, dir: 'down' },
      { word: 'VINEYARD', clue: 'What Ahab coveted', row: 8, col: 1, dir: 'across' },
      { word: 'JEZREEL', clue: 'Where Naboth’s vineyard was', row: 3, col: 5, dir: 'across' },
      { word: 'SACKCLOTH', clue: 'Ahab humbled himself in it', row: 6, col: 5, dir: 'across' },
      { word: 'MICAIAH', clue: 'The prophet who spoke only what God said', row: 0, col: 13, dir: 'down' },
      { word: 'ARROW', clue: 'Shot at a venture, it killed Ahab', row: 11, col: 0, dir: 'across' },
      { word: 'DOGS', clue: 'They licked up Ahab’s blood', row: 5, col: 11, dir: 'down' }
    ]
  };

  STORY_ARCS.push(

    // ------------------------------------------------------------ 1 Kings 1-4
    {
      id: '1ki-solomon',
      title: 'Solomon Asks for Wisdom',
      range: '1 Kings 1–4',
      color: 'brass',
      beats: [
        read('1ki1-read', 1, null, 'Read 1 Kings 1 — Adonijah’s plot and Solomon anointed',
          'King David is old and frail. His son Adonijah throws himself a feast and declares himself king. Nathan the prophet and Bathsheba remind David of his promise that Solomon would reign. David acts, and Solomon is anointed at Gihon with trumpets sounding and the people shouting, “God save king Solomon.” Adonijah’s guests scatter in fear.',
          'What promise have you made that you need to follow through on before it is too late?'),
        play('1ki1-game', 'wordsearch', 'Play: word search', words('Solomon becomes king', ['ADONIJAH', 'NATHAN', 'BATHSHEBA', 'SOLOMON', 'GIHON', 'ZADOK', 'BENAIAH', 'TRUMPET'])),
        read('1ki2-read', 2, null, 'Read 1 Kings 2 — David’s charge to Solomon',
          'Before he dies, David tells Solomon, “be thou strong therefore, and shew thyself a man,” and to walk in God’s ways and keep his commandments, so that he may prosper. David dies after forty years as king. Solomon then deals with Adonijah, Joab, and Shimei, and the chapter ends, “the kingdom was established in the hand of Solomon.”',
          'What charge would you most want to pass on to the next generation?'),
        read('1ki3-read', 3, null, 'Read 1 Kings 3 — Solomon asks for an understanding heart',
          'God appears to Solomon in a dream: “Ask what I shall give thee.” Solomon admits he is “but a little child” and asks for “an understanding heart to judge thy people.” God is pleased and gives him wisdom, plus riches and honor he didn’t ask for. Soon two mothers come to him, each claiming the same baby, and Solomon’s wise test reveals the real mother.',
          'If God asked you, “What shall I give thee?”, what would you ask for?'),
        play('1ki3-game', 'fillblank', 'Play: fill in the blank'),
        read('1ki4-read', 4, null, 'Read 1 Kings 4 — Solomon’s officials and wisdom',
          'Solomon organizes his kingdom with officials and twelve governors who provide food for the palace. Judah and Israel are as many “as the sand which is by the sea in multitude, eating and drinking, and making merry.” God gives Solomon wisdom and understanding “exceeding much,” and he speaks three thousand proverbs and a thousand and five songs. People come from all nations to hear him.',
          'What does it look like to use wisdom for the good of others and not just yourself?'),
        play('1ki4-game', 'unscramble', 'Play: unscramble', { scrambleWords: ['PROVERBS', 'SONGS', 'WISDOM', 'OFFICERS', 'CEDAR', 'HYSSOP', 'SAND', 'NATIONS'] }),
        summary('1ki-solomon-summary', '1 Kings 1-4: The Big Picture',
          'As David grows old, his son Adonijah tries to seize the throne, but Nathan and Bathsheba remind David of his promise, and Solomon is anointed king. David charges Solomon to be strong and obey God, and then dies. Solomon secures his throne. At Gibeon, God invites him to ask for anything, and Solomon asks for an understanding heart. God gives him wisdom beyond anyone else, along with riches and honor. His judgment between two mothers and his thousands of proverbs show it.',
          'Solomon starts his reign humbly, aware he cannot lead without God’s wisdom. His request pleased God more than any request for power or wealth.',
          'Where in your life do you most need to ask God for wisdom right now?'),
        play('1ki-solomon-finale', 'crossword', 'Finale: crossword — solomon asks for wisdom', { crossword: CW.cw_1ki_solomon })
      ]
    },

    // ------------------------------------------------------------ 1 Kings 5-8
    {
      id: '1ki-temple',
      title: 'The Temple',
      range: '1 Kings 5–8',
      color: 'brass',
      beats: [
        read('1ki5-read', 5, null, 'Read 1 Kings 5 — cedars from Lebanon',
          'Solomon tells Hiram, king of Tyre, that God has given him rest on every side, so now he will build a house for the name of the LORD, just as God told David. Hiram sends cedar and fir trees floated by sea, and Solomon sends wheat and oil. Thousands of workers cut stone and timber. A friendship between two kings becomes part of God’s plan.',
          'How might God use friendships and partnerships in your life to build something for him?'),
        play('1ki5-game', 'wordsearch', 'Play: word search', words('Building materials', ['HIRAM', 'TYRE', 'CEDAR', 'FIR', 'LEBANON', 'FLOATS', 'STONES', 'WHEAT'])),
        read('1ki6-read', 6, null, 'Read 1 Kings 6 — building the house of the LORD',
          'In the four hundred and eightieth year after the exodus, Solomon begins building the temple. The stones are cut at the quarry so that “there was neither hammer nor axe nor any tool of iron heard in the house.” Inside, everything is cedar overlaid with gold, with cherubim in the most holy place. God promises, “I will dwell among the children of Israel.” It takes seven years.',
          'What does the quiet, careful building of the temple suggest about how God builds his people?'),
        read('1ki7-read', 7, null, 'Read 1 Kings 7 — Solomon’s palace and the temple furnishings',
          'Solomon spends thirteen years building his own house. Then Hiram, a skilled bronze worker, makes two great pillars named Jachin and Boaz for the temple porch, a huge bronze basin called the sea standing on twelve oxen, and lavers, shovels, and bowls. Solomon brings in the gold and silver David had dedicated. Every detail is made with care.',
          'What does it say that Solomon spent longer on his own house than on God’s?'),
        play('1ki7-game', 'unscramble', 'Play: unscramble', { scrambleWords: ['JACHIN', 'BOAZ', 'PILLARS', 'SEA', 'OXEN', 'LAVERS', 'BRASS', 'LILIES'] }),
        read('1ki8-read', 8, null, 'Read 1 Kings 8 — the glory fills the temple',
          'The ark is brought into the most holy place, and a cloud fills the house so that the priests cannot stand to minister. Solomon prays a long prayer, asking God to hear whenever his people pray toward this place, even foreigners. He admits, “the heaven and heaven of heavens cannot contain thee.” He blesses the people: “there hath not failed one word of all his good promise.”',
          'What does it mean to you that the God whom heaven cannot contain chooses to be near his people?'),
        play('1ki8-game', 'versebuilder', 'Play: rebuild the verse'),
        summary('1ki-temple-summary', '1 Kings 5-8: The Big Picture',
          'With peace on every side, Solomon builds the temple his father David had longed to build. Hiram of Tyre supplies cedar and craftsmen, and the stone is prepared at the quarry so no iron tool is heard at the site. The house is lined with cedar and gold, with cherubim in the most holy place. Bronze pillars, a great sea, and furnishings are made. At the dedication, the cloud of God’s glory fills the temple, and Solomon prays that God would hear his people from heaven.',
          'The temple was the place where heaven and earth met. Later, Jesus would speak of his own body as the temple, and Paul says believers are God’s temple too.',
          'How does it change your view of yourself to know that God wants to dwell with his people?'),
        play('1ki-temple-finale', 'crossword', 'Finale: crossword — the temple', { crossword: CW.cw_1ki_temple })
      ]
    },

    // ------------------------------------------------------------ 1 Kings 9-11
    {
      id: '1ki-turn',
      title: 'Sheba, Splendour & a Heart Turned Away',
      range: '1 Kings 9–11',
      color: 'brass',
      beats: [
        read('1ki9-read', 9, null, 'Read 1 Kings 9 — God’s promise and warning',
          'God appears to Solomon a second time. He has heard his prayer and hallowed the temple. If Solomon walks in integrity like David, his throne will last; but if he turns to other gods, Israel will be cut off and the temple will become a heap that people pass by and wonder at. Meanwhile Solomon builds cities, a navy, and a forced labor force.',
          'Why do you think God’s warning came at the very height of Solomon’s success?'),
        play('1ki9-game', 'wordsearch', 'Play: word search', words('A promise and a warning', ['INTEGRITY', 'UPRIGHTNESS', 'TEMPLE', 'HEAP', 'NAVY', 'OPHIR', 'GOLD', 'CITIES'])),
        read('1ki10-read', 10, null, 'Read 1 Kings 10 — the queen of Sheba',
          'The queen of Sheba hears of Solomon’s fame and comes to test him with hard questions. He answers all of them. Seeing his wisdom, his house, and his worship, she says, “the half was not told me,” and blesses the LORD who delighted in Solomon. The chapter then describes Solomon’s staggering wealth: gold shields, an ivory throne, and silver as common as stones.',
          'Who has seen something of God in your life that made them curious about him?'),
        play('1ki10-game', 'fillblank', 'Play: fill in the blank'),
        read('1ki11-read', 11, null, 'Read 1 Kings 11 — Solomon’s heart turned away',
          'Solomon loves many foreign women, and “his wives turned away his heart after other gods.” He builds altars to Chemosh and Molech. God is angry and tells him the kingdom will be torn from his son, though one tribe will remain for David’s sake. Adversaries rise up. The prophet Ahijah tears his new cloak into twelve pieces and gives ten to Jeroboam.',
          'What relationships or loves might be slowly turning your heart away from God?'),
        play('1ki11-game', 'unscramble', 'Play: unscramble', { scrambleWords: ['WIVES', 'HEART', 'CHEMOSH', 'MOLECH', 'HADAD', 'JEROBOAM', 'AHIJAH', 'GARMENT'] }),
        summary('1ki-turn-summary', '1 Kings 9-11: The Big Picture',
          'God appears again to Solomon, promising blessing for obedience and warning that idolatry will bring ruin. Solomon’s fame spreads. The queen of Sheba visits, tests his wisdom, and leaves amazed, saying the half had not been told her. His wealth becomes legendary. But in his old age Solomon’s many foreign wives turn his heart to other gods. God declares that the kingdom will be divided, and raises up adversaries. Ahijah tears his cloak into twelve pieces, giving ten to Jeroboam.',
          'Solomon began with an understanding heart and ended with a divided one. Wisdom, wealth, and success did not protect him from slowly drifting away.',
          'What practices help you keep your whole heart turned toward God over the long haul?'),
        play('1ki-turn-finale', 'crossword', 'Finale: crossword — sheba, splendour & a heart turned away', { crossword: CW.cw_1ki_turn })
      ]
    },

    // ------------------------------------------------------------ 1 Kings 12-14
    {
      id: '1ki-divided',
      title: 'A Kingdom Torn in Two',
      range: '1 Kings 12–14',
      color: 'brass',
      beats: [
        read('1ki12-read', 12, null, 'Read 1 Kings 12 — Rehoboam’s harsh answer',
          'At Solomon’s death, the people ask his son Rehoboam to lighten their heavy load. The old advisers say, serve them and they will serve you. The young men tell him to be harsher: “my father hath chastised you with whips, but I will chastise you with scorpions.” He listens to them, and ten tribes break away and make Jeroboam king. Jeroboam then sets up golden calves at Bethel and Dan.',
          'Whose advice do you tend to listen to, and does it lead you toward humility or pride?'),
        play('1ki12-game', 'wordsearch', 'Play: word search', words('The kingdom divides', ['REHOBOAM', 'SHECHEM', 'YOKE', 'SCORPIONS', 'JEROBOAM', 'CALVES', 'BETHEL', 'DAN'])),
        read('1ki13-read', 13, null, 'Read 1 Kings 13 — the man of God from Judah',
          'A prophet from Judah cries out against Jeroboam’s altar at Bethel, and the altar splits and Jeroboam’s outstretched hand withers until the prophet prays. God told the prophet not to eat or drink there, but an old prophet lies to him and he goes home to eat. On his way back, a lion kills him. Jeroboam still does not turn from his evil way.',
          'How do you test advice, even when it comes from someone who seems spiritual?'),
        read('1ki14-read', 14, null, 'Read 1 Kings 14 — Ahijah’s word to Jeroboam’s wife, and Shishak',
          'Jeroboam’s son is sick, so he sends his wife in disguise to the old prophet Ahijah, who is now blind. God tells Ahijah she is coming, and he gives her hard news about Jeroboam’s house. In Judah, Rehoboam’s people worship idols too. Egypt’s king Shishak takes the temple treasures and Solomon’s gold shields, and Rehoboam replaces them with bronze.',
          'What “gold” have you lost through compromise, and what are you tempted to replace it with?'),
        play('1ki14-game', 'versebuilder', 'Play: rebuild the verse'),
        summary('1ki-divided-summary', '1 Kings 12-14: The Big Picture',
          'After Solomon dies, Rehoboam rejects the elders’ advice and threatens heavier burdens. Ten tribes break away under Jeroboam, leaving Judah and Benjamin to Rehoboam. To keep his people from going to Jerusalem, Jeroboam sets up golden calves at Bethel and Dan, leading Israel into idolatry. A prophet from Judah condemns the altar but dies after disobeying God’s word. Ahijah announces judgment on Jeroboam’s house, and in Judah Shishak of Egypt carries off the temple’s treasures.',
          'The united kingdom of David and Solomon lasted only two generations. Pride, idolatry, and political fear quickly tore it apart.',
          'Where do you see pride or fear pulling apart something God meant to keep together?'),
        play('1ki-divided-finale', 'crossword', 'Finale: crossword — a kingdom torn in two', { crossword: CW.cw_1ki_divided })
      ]
    },

    // ------------------------------------------------------------ 1 Kings 15-16
    {
      id: '1ki-omri',
      title: 'Kings Who Did Evil',
      range: '1 Kings 15–16',
      color: 'brass',
      beats: [
        read('1ki15-read', 15, null, 'Read 1 Kings 15 — Abijam, Asa, and the kings of Israel',
          'In Judah, Abijam follows his father’s sins, but his son Asa does what is right, removes idols, and even removes his grandmother from being queen mother because she made an idol. “Asa’s heart was perfect with the LORD all his days.” In Israel, Nadab is killed by Baasha, who wipes out Jeroboam’s family, as Ahijah had foretold.',
          'Asa made a costly stand even against his own family. Where might faithfulness cost you something with people you love?'),
        play('1ki15-game', 'unscramble', 'Play: unscramble', { scrambleWords: ['ABIJAM', 'ASA', 'IDOL', 'GROVE', 'NADAB', 'BAASHA', 'TIRZAH', 'PERFECT'] }),
        read('1ki16-read', 16, null, 'Read 1 Kings 16 — Zimri, Omri, and Ahab',
          'Israel’s kings come and go: Baasha, Elah, then Zimri, who rules seven days before burning the palace around himself. Omri builds a new capital, Samaria. Then his son Ahab “did more to provoke the LORD God of Israel to anger than all the kings of Israel that were before him.” He marries Jezebel and builds a temple to Baal. The stage is set for Elijah.',
          'When evil seems to be growing worse, how do you hold on to hope that God will act?'),
        play('1ki16-game', 'wordsearch', 'Play: word search', words('The kings of Israel', ['BAASHA', 'ELAH', 'ZIMRI', 'OMRI', 'SAMARIA', 'AHAB', 'JEZEBEL', 'BAAL'])),
        summary('1ki-omri-summary', '1 Kings 15-16: The Big Picture',
          'The two kingdoms continue side by side. In Judah, Abijam is unfaithful, but Asa reforms worship and keeps his heart right with God for forty-one years. In Israel, kings rise and fall in a cycle of conspiracy and murder: Nadab, Baasha, Elah, Zimri, and Omri, who builds Samaria as Israel’s new capital. Omri’s son Ahab is the worst yet. He marries Jezebel of Sidon and sets up Baal worship in Israel.',
          'The quick turnover of Israel’s kings shows a nation without stability, because it has no faithful center. Judah, with Asa, shows what one faithful heart can do.',
          'What gives your life stability when everything around you seems to be changing?'),
        play('1ki-omri-finale', 'crossword', 'Finale: crossword — kings who did evil', { crossword: CW.cw_1ki_omri })
      ]
    },

    // ------------------------------------------------------------ 1 Kings 17-19
    {
      id: '1ki-elijah',
      title: 'Elijah',
      range: '1 Kings 17–19',
      color: 'brass',
      beats: [
        read('1ki17-read', 17, null, 'Read 1 Kings 17 — ravens, a widow, and a boy raised',
          'Elijah suddenly appears and tells Ahab there will be no rain except at his word. God hides him by the brook Cherith, where ravens bring him bread and meat. When the brook dries up, God sends him to a widow in Zarephath, a Gentile town, who is about to cook her last meal. Her flour and oil never run out, and when her son dies, Elijah prays and God gives him back his life.',
          'How has God provided for you in unexpected ways or through unexpected people?'),
        play('1ki17-game', 'wordsearch', 'Play: word search', words('Elijah provided for', ['ELIJAH', 'CHERITH', 'RAVENS', 'ZAREPHATH', 'WIDOW', 'BARREL', 'CRUSE', 'OIL'])),
        read('1ki18-read', 18, null, 'Read 1 Kings 18 — fire on Mount Carmel',
          'After three years of drought, Elijah challenges the 450 prophets of Baal on Mount Carmel. “How long halt ye between two opinions?” he asks. Baal’s prophets cry out all day, and nothing happens. Elijah drenches his altar with water and prays simply, and fire falls from heaven. The people cry, “The LORD, he is the God.” Then Elijah prays, and a cloud the size of a man’s hand brings rain.',
          'Where are you “halting between two opinions” instead of fully following God?'),
        play('1ki18-game', 'fillblank', 'Play: fill in the blank'),
        read('1ki19-read', 19, null, 'Read 1 Kings 19 — a still small voice',
          'Jezebel vows to kill Elijah, and he runs for his life. Under a juniper tree he asks to die: “It is enough.” An angel feeds him twice, and he travels forty days to Horeb. There God passes by, not in the wind, earthquake, or fire, but in “a still small voice,” asking, “What doest thou here, Elijah?” God gives him new work and reminds him seven thousand have not bowed to Baal. Elisha is called.',
          'When you are exhausted and discouraged, how might God want to care for you before he gives you new work?'),
        play('1ki19-game', 'versebuilder', 'Play: rebuild the verse'),
        summary('1ki-elijah-summary', '1 Kings 17-19: The Big Picture',
          'Elijah announces a drought to Ahab and is fed by ravens and then by a widow in Zarephath, whose flour and oil never run out and whose son he raises from the dead. After three years, he confronts Baal’s prophets on Mount Carmel, where God answers by fire and the people declare that the LORD is God. Then rain returns. But Jezebel’s threat sends Elijah fleeing to the wilderness in despair. God feeds him, meets him at Horeb in a still small voice, and gives him Elisha as a successor.',
          'Elijah is both a hero and deeply human. God meets him in his triumph on Carmel and in his despair under the juniper tree.',
          'Which do you identify with more right now: Elijah on Carmel, or Elijah under the juniper tree?'),
        play('1ki-elijah-finale', 'crossword', 'Finale: crossword — elijah', { crossword: CW.cw_1ki_elijah })
      ]
    },

    // ------------------------------------------------------------ 1 Kings 20-22
    {
      id: '1ki-ahab',
      title: 'Naboth’s Vineyard & the Death of Ahab',
      range: '1 Kings 20–22',
      color: 'game',
      beats: [
        read('1ki20-read', 20, null, 'Read 1 Kings 20 — Ahab and Benhadad',
          'Benhadad of Syria besieges Samaria and makes arrogant demands. Ahab answers, “Let not him that girdeth on his harness boast himself as he that putteth it off.” God gives Israel victory twice, to show “I am the LORD.” But Ahab then spares Benhadad and makes a treaty for his own advantage, and a prophet tells him his life will be required for the one he let go.',
          'Why do you think God kept helping Ahab even though he was so unfaithful?'),
        play('1ki20-game', 'unscramble', 'Play: unscramble', { scrambleWords: ['BENHADAD', 'SYRIA', 'SAMARIA', 'HARNESS', 'BOAST', 'APHEK', 'HILLS', 'VALLEYS'] }),
        read('1ki21-read', 21, null, 'Read 1 Kings 21 — Naboth’s vineyard',
          'Ahab wants Naboth’s vineyard, but Naboth won’t sell his family inheritance. Ahab sulks in bed, so Jezebel arranges false witnesses, and Naboth is stoned. As Ahab goes to take the vineyard, Elijah meets him. Ahab says, “Hast thou found me, O mine enemy?” Elijah announces judgment. Surprisingly, Ahab humbles himself in sackcloth, and God delays the disaster.',
          'What does God’s response to Ahab’s humbling say about his mercy, even to the worst?'),
        play('1ki21-game', 'wordsearch', 'Play: word search', words('Naboth’s vineyard', ['NABOTH', 'VINEYARD', 'JEZREEL', 'JEZEBEL', 'LETTERS', 'WITNESSES', 'DOGS', 'SACKCLOTH'])),
        read('1ki22-read', 22, null, 'Read 1 Kings 22 — Micaiah and the death of Ahab',
          'Ahab and Jehoshaphat of Judah plan to attack Ramothgilead. Four hundred prophets promise victory, but Jehoshaphat asks for a prophet of the LORD. Micaiah, whom Ahab hates, says, “what the LORD saith unto me, that will I speak,” and predicts disaster. Ahab disguises himself, but an arrow shot “at a venture” strikes him between the joints of his armor. He dies, and dogs lick his blood.',
          'Do you want to hear the truth from God, or just what you hope he will say?'),
        play('1ki22-game', 'fillblank', 'Play: fill in the blank'),
        summary('1ki-ahab-summary', '1 Kings 20-22: The Big Picture',
          'God gives Ahab victories over Benhadad of Syria, but Ahab spares him for political gain. When Naboth refuses to sell his vineyard, Jezebel has him murdered through false witnesses, and Elijah pronounces judgment on Ahab’s house. Ahab humbles himself, and God delays the disaster. Finally, Ahab rejects the honest prophet Micaiah, goes into battle at Ramothgilead in disguise, and is killed by a random arrow, fulfilling the word of the LORD.',
          'First Kings ends with a king who could not escape God’s word. No disguise and no crowd of agreeable prophets could change the truth.',
          'Looking back over 1 Kings, what warning or encouragement stands out most to you?'),
        play('1ki-ahab-finale', 'crossword', 'Finale: crossword — naboth’s vineyard & the death of ahab', { crossword: CW.cw_1ki_ahab })
      ]
    }

  );
})();
