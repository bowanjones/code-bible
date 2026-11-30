// js/arcs/13-1-chronicles.js
// Story arcs for the book of 1 Chronicles: the family tree from Adam to the exiles (with Jabez's prayer), Saul's death, David's
// mighty men, the ark brought to Jerusalem with songs of thanks, God's covenant with David,
// and David's preparations for the temple and his last prayer.
// Same shape as js/arcs/02-exodus.js (see the comment at the top of js/story-data.js for every
// field). After editing, run `npm run catalog`.
//
// Chapters 1-9 are mostly genealogies. Each is still one reading stop; the devotionals pick out
// the people and stories the lists stop to tell.
//
// Shortcuts used below (they produce ordinary beat objects):
//   read(id, chapter, verses, label, reflection, question)
//       verses: null for the whole chapter, [from, to], or [from, to, true] for the
//       last stop of a split chapter (the one that marks the chapter read).
//   play(id, gameId, label, extra)         a game stop; extra holds wordSet etc.
//   summary(id, label, recap, reflection, question)
// Crossword layouts below were generated with scripts/crossword-layout.js.
(function () {
  const BOOK = '1 Chronicles';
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
    cw_1ch_names: [
      { word: 'ADAM', clue: 'The first name in Chronicles', row: 3, col: 8, dir: 'down' },
      { word: 'NOAH', clue: 'His sons were Shem, Ham, and Japheth', row: 5, col: 5, dir: 'down' },
      { word: 'ESAU', clue: 'His descendants ruled in Edom', row: 0, col: 6, dir: 'down' },
      { word: 'JUDAH', clue: 'The tribe of kings', row: 3, col: 5, dir: 'across' },
      { word: 'JESSE', clue: 'He had seven sons, David the seventh', row: 0, col: 3, dir: 'down' },
      { word: 'SOLOMON', clue: 'David’s son who built the temple', row: 6, col: 4, dir: 'across' },
      { word: 'JABEZ', clue: 'More honourable than his brethren', row: 0, col: 3, dir: 'across' },
      { word: 'COAST', clue: 'Jabez asked God to enlarge his ___', row: 2, col: 0, dir: 'across' }
    ],
    cw_1ch_tribes: [
      { word: 'REUBEN', clue: 'He lost his birthright to Joseph', row: 7, col: 5, dir: 'down' },
      { word: 'TRUST', clue: 'They cried to God in battle and put their ___ in him', row: 5, col: 7, dir: 'down' },
      { word: 'LEVI', clue: 'The priestly tribe', row: 3, col: 1, dir: 'down' },
      { word: 'ASAPH', clue: 'One of David’s chief singers', row: 0, col: 5, dir: 'down' },
      { word: 'HEMAN', clue: 'A singer and seer, with Asaph and Ethan', row: 12, col: 1, dir: 'across' },
      { word: 'BERIAH', clue: 'Named because it went evil with his house', row: 4, col: 0, dir: 'across' },
      { word: 'PORTERS', clue: 'They kept the gates of the house of God', row: 8, col: 1, dir: 'across' },
      { word: 'SINGERS', clue: 'They were employed in that work day and night', row: 3, col: 3, dir: 'down' }
    ],
    cw_1ch_david: [
      { word: 'GILBOA', clue: 'Where Saul fell', row: 11, col: 0, dir: 'across' },
      { word: 'ENQUIRED', clue: 'Saul ___ not of the LORD', row: 5, col: 1, dir: 'across' },
      { word: 'HEBRON', clue: 'Where all Israel made David king', row: 0, col: 2, dir: 'down' },
      { word: 'JEBUS', clue: 'The old name of Jerusalem', row: 1, col: 1, dir: 'across' },
      { word: 'BENAIAH', clue: 'He slew a lion in a pit on a snowy day', row: 8, col: 2, dir: 'across' },
      { word: 'BARLEY', clue: 'Eleazar stood in a field full of it', row: 8, col: 2, dir: 'down' },
      { word: 'AMASAI', clue: 'He said, “Thine are we, David”', row: 8, col: 7, dir: 'down' },
      { word: 'ISSACHAR', clue: 'Its men had understanding of the times', row: 5, col: 5, dir: 'down' }
    ],
    cw_1ch_ark: [
      { word: 'UZZA', clue: 'He put forth his hand to hold the ark', row: 0, col: 6, dir: 'down' },
      { word: 'OBEDEDOM', clue: 'His house was blessed for three months', row: 6, col: 3, dir: 'across' },
      { word: 'MULBERRY', clue: 'The sound in the tops of these trees was a signal', row: 3, col: 4, dir: 'down' },
      { word: 'ORDER', clue: 'We sought him not after the due ___', row: 8, col: 0, dir: 'across' },
      { word: 'LEVITES', clue: 'Only they ought to carry the ark', row: 5, col: 7, dir: 'down' },
      { word: 'CYMBALS', clue: 'Heman, Asaph, and Ethan sounded them', row: 3, col: 2, dir: 'across' },
      { word: 'ASAPH', clue: 'David gave him the psalm of thanks', row: 11, col: 6, dir: 'across' },
      { word: 'MERCY', clue: 'His ___ endureth for ever', row: 10, col: 0, dir: 'across' }
    ],
    cw_1ch_covenant: [
      { word: 'COVENANT', clue: 'God’s promise to build David a house', row: 5, col: 0, dir: 'across' },
      { word: 'FOREVER', clue: 'David’s throne would be established ___', row: 4, col: 1, dir: 'down' },
      { word: 'NONE', clue: 'O LORD, there is ___ like thee', row: 13, col: 5, dir: 'across' },
      { word: 'PRESERVED', clue: 'The LORD ___ David whithersoever he went', row: 0, col: 0, dir: 'across' },
      { word: 'HANUN', clue: 'He shamed David’s servants', row: 9, col: 5, dir: 'down' },
      { word: 'VALIANTLY', clue: 'Let us behave ourselves ___ for our people', row: 0, col: 6, dir: 'down' },
      { word: 'RABBAH', clue: 'The Ammonite city Joab took', row: 10, col: 1, dir: 'across' },
      { word: 'GIANT', clue: 'One had six fingers on each hand', row: 2, col: 4, dir: 'down' }
    ],
    cw_1ch_temple: [
      { word: 'NUMBER', clue: 'Satan provoked David to ___ Israel', row: 5, col: 2, dir: 'down' },
      { word: 'ORNAN', clue: 'The Jebusite who owned the threshing floor', row: 3, col: 3, dir: 'across' },
      { word: 'SWORD', clue: 'The angel’s was drawn over Jerusalem', row: 6, col: 6, dir: 'down' },
      { word: 'IRON', clue: 'David prepared it in abundance for nails', row: 0, col: 7, dir: 'down' },
      { word: 'DREAD', clue: 'Be strong, and of good courage; ___ not', row: 9, col: 0, dir: 'across' },
      { word: 'PRAISE', clue: 'Levites stood every morning to thank and ___', row: 2, col: 4, dir: 'down' },
      { word: 'COURSES', clue: 'The priests were divided into twenty-four', row: 6, col: 0, dir: 'across' },
      { word: 'LOT', clue: 'How the priestly divisions were decided', row: 8, col: 5, dir: 'across' }
    ],
    cw_1ch_legacy: [
      { word: 'JEDUTHUN', clue: 'One of the three leaders of temple music', row: 10, col: 3, dir: 'across' },
      { word: 'PSALTERIES', clue: 'Stringed instruments played in the temple', row: 8, col: 0, dir: 'across' },
      { word: 'PORTERS', clue: 'KJV word for gatekeepers', row: 2, col: 9, dir: 'down' },
      { word: 'TREASURES', clue: 'Dedicated spoils kept in the temple', row: 4, col: 1, dir: 'down' },
      { word: 'PATTERN', clue: 'David gave Solomon the ___ of the temple', row: 5, col: 6, dir: 'across' },
      { word: 'WILLING', clue: 'Serve him with a ___ mind', row: 0, col: 12, dir: 'down' },
      { word: 'GREATNESS', clue: 'Thine, O LORD, is the ___', row: 4, col: 4, dir: 'down' },
      { word: 'OWN', clue: 'Of thine ___ have we given thee', row: 0, col: 11, dir: 'across' }
    ]
  };

  STORY_ARCS.push(

    // ------------------------------------------------------------ 1 Chronicles 1-4
    {
      id: '1ch-names',
      title: 'From Adam to David’s Line',
      range: '1 Chronicles 1–4',
      color: 'brass',
      beats: [
        read('1ch1-read', 1, null, 'Read 1 Chronicles 1 — from Adam to Esau',
          'Chronicles begins with a list: “Adam, Sheth, Enosh.” It runs through Noah’s sons, the nations, Abraham, Isaac, and Esau’s descendants in Edom. For the first readers, back from exile, it said: you belong to a story that goes all the way back to creation. Every name is a person God knew. The whole human family is in view before Israel is singled out.',
          'How does it change your sense of identity to know you belong to a story much bigger than yourself?'),
        play('1ch1-game', 'wordsearch', 'Play: word search', words('From Adam to Esau', ['ADAM', 'SHETH', 'NOAH', 'SHEM', 'ABRAHAM', 'ISAAC', 'ESAU', 'EDOM'])),
        read('1ch2-read', 2, null, 'Read 1 Chronicles 2 — the sons of Israel and the family of Judah',
          'The list turns to Jacob’s twelve sons and then focuses on Judah, the tribe of kings. Along the way it mentions Achar, “the troubler of Israel,” and Jesse’s seven sons, ending with David, the seventh. The genealogy is honest about failures and still moves toward the king God chose. God works through real, imperfect families.',
          'What failures and faithfulness are in your own family story, and how might God be working through both?'),
        read('1ch3-read', 3, null, 'Read 1 Chronicles 3 — the sons of David',
          'This chapter lists David’s sons, born in Hebron and Jerusalem, and then the kings of Judah who came from Solomon, all the way through the exile and beyond. For readers after the exile, this was precious: David’s line had not disappeared. Matthew’s Gospel picks up these same names when it traces Jesus’ family tree.',
          'Why do you think God made sure David’s line was carefully remembered?'),
        play('1ch3-game', 'unscramble', 'Play: unscramble', { scrambleWords: ['DAVID', 'HEBRON', 'SOLOMON', 'NATHAN', 'JECONIAH', 'ZERUBBABEL', 'SONS', 'KINGS'] }),
        read('1ch4-read', 4, null, 'Read 1 Chronicles 4 — the prayer of Jabez',
          'In the middle of Judah’s list, one name stops the reader: Jabez, “more honourable than his brethren,” whose name sounded like the word for sorrow. He prays, “Oh that thou wouldest bless me indeed, and enlarge my coast, and that thine hand might be with me, and that thou wouldest keep me from evil.” And “God granted him that which he requested.”',
          'What would you ask God for if you prayed as boldly and simply as Jabez?'),
        play('1ch4-game', 'fillblank', 'Play: fill in the blank'),
        summary('1ch-names-summary', '1 Chronicles 1-4: The Big Picture',
          'First Chronicles opens with a family tree from Adam through Noah, Abraham, Isaac, and Esau, then narrows to Israel’s twelve sons and especially Judah, the royal tribe. It traces David’s descendants through every king of Judah and on past the exile, showing that God’s promise to David survived. In the middle of the names stands Jabez, a man whose name meant sorrow, who asked God to bless him and keep him from evil, and God granted his request.',
          'Chronicles was written for people rebuilding after exile. These lists told them they were not forgotten; they belonged to God’s story from the very beginning.',
          'Where in your life do you need the reminder that God has not forgotten you?'),
        play('1ch-names-finale', 'crossword', 'Finale: crossword — from adam to david’s line', { crossword: CW.cw_1ch_names })
      ]
    },

    // ------------------------------------------------------------ 1 Chronicles 5-9
    {
      id: '1ch-tribes',
      title: 'The Tribes, the Levites & Those Who Returned',
      range: '1 Chronicles 5–9',
      color: 'brass',
      beats: [
        read('1ch5-read', 5, null, 'Read 1 Chronicles 5 — Reuben, Gad, and Manasseh',
          'Reuben lost his birthright because of sin, and it went to Joseph. The tribes east of the Jordan won a war because “they cried to God in the battle, and he was intreated of them; because they put their trust in him.” But later they were unfaithful and were carried away by Assyria. Trust brought victory; turning away brought exile.',
          'Where do you need to cry out to God in the battle you are facing?'),
        play('1ch5-game', 'versebuilder', 'Play: rebuild the verse'),
        read('1ch6-read', 6, null, 'Read 1 Chronicles 6 — Levi: priests and singers',
          'The longest genealogy belongs to Levi: the high priests from Aaron down to the exile, and the singers David appointed, Heman, Asaph, and Ethan, who “ministered before the dwelling place of the tabernacle” with song. The chapter ends with the Levites’ cities. Worship was not an afterthought; it was given a family, a place, and a lineage.',
          'How might God want to use your voice, gifts, or home in worship?'),
        play('1ch6-game', 'wordsearch', 'Play: word search', words('Priests and singers', ['LEVI', 'AARON', 'ELEAZAR', 'PHINEHAS', 'HEMAN', 'ASAPH', 'ETHAN', 'SINGERS'])),
        read('1ch7-read', 7, null, 'Read 1 Chronicles 7 — Issachar, Benjamin, Naphtali, Ephraim, and Asher',
          'More tribes are counted, many listed as “mighty men of valour.” Ephraim’s list tells of a family tragedy, a son Ephraim named Beriah “because it went evil with his house,” and then traces his line down to Joshua, the leader who brought Israel into the land. Sorrow in one generation became hope in a later one.',
          'Where has God brought something good out of a painful time in your family?'),
        read('1ch8-read', 8, null, 'Read 1 Chronicles 8 — Benjamin and the family of Saul',
          'Benjamin’s descendants are traced, including the family of Saul and Jonathan. The line continues through Jonathan’s son Merib-baal, also known as Mephibosheth, for many generations. Jonathan’s family was not wiped out. The kindness David showed Mephibosheth echoes in this list of names that kept on going.',
          'How might your kindness affect people for generations to come?'),
        play('1ch8-game', 'unscramble', 'Play: unscramble', { scrambleWords: ['BENJAMIN', 'SAUL', 'JONATHAN', 'MERIBBAAL', 'ARCHERS', 'GIBEON', 'KISH', 'ABINADAB'] }),
        read('1ch9-read', 9, null, 'Read 1 Chronicles 9 — those who came home',
          'This chapter lists the people who first returned to Jerusalem after the exile: priests, Levites, gatekeepers, and others. Each had a job: guarding the doors, caring for the vessels, baking the bread, and the singers who “were employed in that work day and night.” After everything was lost, ordinary faithful service started again.',
          'What ordinary faithful service could you offer God this week?'),
        play('1ch9-game', 'fillblank', 'Play: fill in the blank'),
        summary('1ch-tribes-summary', '1 Chronicles 5-9: The Big Picture',
          'The genealogies continue through the tribes east of the Jordan, who won battles by trusting God but were later exiled for unfaithfulness. Levi’s line is traced carefully, from Aaron’s priests to the singers David appointed, along with their cities. The other tribes follow, with stories tucked inside: Ephraim’s sorrow and his descendant Joshua, and Saul’s family continuing through Jonathan’s son. Chapter 9 lists those who returned from exile to serve at the temple again.',
          'These lists end with people coming home and getting back to work: gatekeepers, bakers, and singers. Faithfulness after failure begins with small, steady service.',
          'What part do you play in your church or community that might seem small but matters to God?'),
        play('1ch-tribes-finale', 'crossword', 'Finale: crossword — the tribes, the levites & those who returned', { crossword: CW.cw_1ch_tribes })
      ]
    },

    // ------------------------------------------------------------ 1 Chronicles 10-12
    {
      id: '1ch-david',
      title: 'Saul Falls, David Rises',
      range: '1 Chronicles 10–12',
      color: 'brass',
      beats: [
        read('1ch10-read', 10, null, 'Read 1 Chronicles 10 — the death of Saul',
          'Chronicles skips most of Saul’s story and tells only his death on Mount Gilboa. Then it gives the reason: “So Saul died for his transgression which he committed against the LORD,” including that he asked counsel of a medium “and enquired not of the LORD.” So God “turned the kingdom unto David.” The lesson for the returned exiles was plain: seek the LORD.',
          'Where are you seeking guidance, and is the LORD first on that list?'),
        play('1ch10-game', 'wordsearch', 'Play: word search', words('Saul’s death', ['SAUL', 'GILBOA', 'JONATHAN', 'SWORD', 'DAGON', 'JABESH', 'OAK', 'TRANSGRESSION'])),
        read('1ch11-read', 11, null, 'Read 1 Chronicles 11 — David king, and his mighty men',
          'All Israel gathers at Hebron and anoints David king. He captures Jerusalem, and “David waxed greater and greater: for the LORD of hosts was with him.” Then come his mighty men: Jashobeam, Eleazar who held a field of barley, the three who brought water from Bethlehem’s well, Abishai, and Benaiah, who killed a lion in a pit on a snowy day.',
          'Who are the “mighty men and women” who stand with you, and how do you honor them?'),
        read('1ch12-read', 12, null, 'Read 1 Chronicles 12 — all Israel comes to David',
          'Men from every tribe join David, starting at Ziklag when he was still an outlaw. Amasai, moved by the Spirit, says, “Thine are we, David... peace be unto thee.” Issachar sends men “that had understanding of the times, to know what Israel ought to do.” They gather at Hebron with one heart to make David king, and there is three days of feasting and joy.',
          'What would it look like to have “understanding of the times” in your own life?'),
        play('1ch12-game', 'versebuilder', 'Play: rebuild the verse'),
        summary('1ch-david-summary', '1 Chronicles 10-12: The Big Picture',
          'Chronicles turns to narrative with Saul’s death on Mount Gilboa and explains that he died for his unfaithfulness and for not seeking the LORD. All Israel then anoints David king at Hebron, and he captures Jerusalem. The list of David’s mighty men celebrates their courage and loyalty. Chapter 12 shows warriors from every tribe coming to David, from his days in hiding to his coronation, united and joyful, including the wise men of Issachar who understood the times.',
          'Chronicles tells David’s story to show what a united people under a faithful king can look like. It is a picture of the people of God at their best.',
          'What does it take for God’s people to be of “one heart” today?'),
        play('1ch-david-finale', 'crossword', 'Finale: crossword — saul falls, david rises', { crossword: CW.cw_1ch_david })
      ]
    },

    // ------------------------------------------------------------ 1 Chronicles 13-16
    {
      id: '1ch-ark',
      title: 'The Ark Comes Home',
      range: '1 Chronicles 13–16',
      color: 'brass',
      beats: [
        read('1ch13-read', 13, null, 'Read 1 Chronicles 13 — Uzza and the ark',
          'David consults the leaders and decides to bring the ark home, because they had neglected it in Saul’s days. They set it on a new cart, with singing and instruments, but when the oxen stumble, Uzza puts out his hand, and God strikes him. David is afraid and asks, “How shall I bring the ark of God home to me?” The ark stays with Obededom, whose house God blesses.',
          'Have you ever tried to do something for God your own way and had to learn his way?'),
        play('1ch13-game', 'unscramble', 'Play: unscramble', { scrambleWords: ['ARK', 'CART', 'UZZA', 'OXEN', 'CHIDON', 'OBEDEDOM', 'BLESSED', 'AFRAID'] }),
        read('1ch14-read', 14, null, 'Read 1 Chronicles 14 — David established',
          'Hiram of Tyre sends materials for David’s house, and David knows “the LORD had confirmed him king over Israel.” When the Philistines attack, David asks God each time. The second time God says to wait for “a sound of going in the tops of the mulberry trees,” and then attack. “And the fame of David went out into all lands.”',
          'How do you stay sensitive to God’s timing instead of relying on what worked last time?'),
        read('1ch15-read', 15, null, 'Read 1 Chronicles 15 — the ark carried the right way',
          'David prepares a place for the ark and says, “None ought to carry the ark of God but the Levites.” They had failed before “for that we sought him not after the due order.” This time the Levites carry it on their shoulders with poles, and singers with cymbals, harps, and trumpets lead a joyful procession. Michal watches David dancing and despises him.',
          'Is there an area where you need to seek God “after the due order,” his way?'),
        play('1ch15-game', 'wordsearch', 'Play: word search', words('The ark carried rightly', ['LEVITES', 'POLES', 'SHOULDERS', 'CYMBALS', 'PSALTERIES', 'HARPS', 'TRUMPETS', 'CHENANIAH'])),
        read('1ch16-read', 16, null, 'Read 1 Chronicles 16 — David’s psalm of thanks',
          'With the ark in its tent, David appoints Asaph and his brothers to give thanks, and gives them a psalm: “Seek the LORD and his strength, seek his face continually.” It calls all the earth to sing and ends, “O give thanks unto the LORD; for he is good; for his mercy endureth for ever.” Daily worship is organized, and “all the people said, Amen.”',
          'What could you thank God for today, remembering his mercy endures forever?'),
        play('1ch16-game', 'fillblank', 'Play: fill in the blank'),
        summary('1ch-ark-summary', '1 Chronicles 13-16: The Big Picture',
          'David leads all Israel to bring the ark of God to Jerusalem, but the first attempt, on a cart, ends with Uzza’s death. While the ark blesses Obededom’s household, God establishes David’s kingdom and gives him victory over the Philistines. David then prepares a place and has the Levites carry the ark properly, with a great choir and orchestra. When it is set in its tent, David gives Asaph a psalm of thanksgiving, and regular worship before the ark begins.',
          'Chronicles loves worship done wholeheartedly and done rightly. The ark’s return is the joyful center of David’s reign in this book.',
          'What is one way you could give thanks to God more regularly?'),
        play('1ch-ark-finale', 'crossword', 'Finale: crossword — the ark comes home', { crossword: CW.cw_1ch_ark })
      ]
    },

    // ------------------------------------------------------------ 1 Chronicles 17-20
    {
      id: '1ch-covenant',
      title: 'A House for David',
      range: '1 Chronicles 17–20',
      color: 'brass',
      beats: [
        read('1ch17-read', 17, null, 'Read 1 Chronicles 17 — God’s covenant with David',
          'David wants to build God a house, but God says David’s son will build it, and God himself will build David a house, a line of kings: “I will settle him in mine house and in my kingdom for ever.” David sits before the LORD amazed: “Who am I, O LORD God?... O LORD, there is none like thee.” The promise points forward to Jesus.',
          'Which of God’s promises leaves you amazed that he would do this for you?'),
        play('1ch17-game', 'unscramble', 'Play: unscramble', { scrambleWords: ['NATHAN', 'HOUSE', 'CEDARS', 'SON', 'THRONE', 'KINGDOM', 'FOREVER', 'NONE'] }),
        read('1ch18-read', 18, null, 'Read 1 Chronicles 18 — David’s victories and justice',
          'God gives David victory over the Philistines, Moab, Zobah, Syria, and Edom: “Thus the LORD preserved David whithersoever he went.” David dedicates the spoils to the LORD, materials later used for the temple. And “David reigned over all Israel, and executed judgment and justice among all his people.”',
          'How could your successes be dedicated to God’s purposes?'),
        read('1ch19-read', 19, null, 'Read 1 Chronicles 19 — insulted messengers',
          'David sends comfort to Hanun of Ammon after his father dies, but Hanun’s princes convince him the messengers are spies. He shaves them and cuts their garments. Ammon hires Syrian armies, and Joab tells his brother, “Be of good courage, and let us behave ourselves valiantly for our people, and for the cities of our God: and let the LORD do that which is good in his sight.”',
          'What would it look like to do your part bravely and leave the outcome with God?'),
        play('1ch19-game', 'wordsearch', 'Play: word search', words('War with Ammon', ['HANUN', 'AMMON', 'MESSENGERS', 'SHAVED', 'SYRIANS', 'JOAB', 'ABISHAI', 'VALIANTLY'])),
        read('1ch20-read', 20, null, 'Read 1 Chronicles 20 — Rabbah and the giants',
          'Joab captures Rabbah, and David takes the king’s heavy crown. Then David’s men defeat descendants of the giants from Gath, including a giant with six fingers on each hand and six toes on each foot. These enemies, once so terrifying to Israel, fall “by the hand of David, and by the hand of his servants.”',
          'Which old “giants” in your life has God already helped you defeat?'),
        play('1ch20-game', 'versebuilder', 'Play: rebuild the verse'),
        summary('1ch-covenant-summary', '1 Chronicles 17-20: The Big Picture',
          'David wants to build a temple, but God promises instead to build David a lasting house, a dynasty, and to establish his son’s throne forever. David responds in humble, grateful prayer. Then God gives him victory over surrounding nations, and he reigns with justice, dedicating the spoils to God. When Ammon insults his messengers, Joab and Abishai defeat Ammon and its Syrian allies, Rabbah is taken, and David’s men defeat the last of the giants.',
          'Chronicles keeps David’s covenant front and center. For readers without a king, it was a promise to hold on to, and the New Testament sees it fulfilled in Jesus.',
          'How does God’s promise to David give you hope today?'),
        play('1ch-covenant-finale', 'crossword', 'Finale: crossword — a house for david', { crossword: CW.cw_1ch_covenant })
      ]
    },

    // ------------------------------------------------------------ 1 Chronicles 21-24
    {
      id: '1ch-temple',
      title: 'The Threshing Floor & the Temple Plans',
      range: '1 Chronicles 21–24',
      color: 'brass',
      beats: [
        read('1ch21-read', 21, null, 'Read 1 Chronicles 21 — the census and Ornan’s threshing floor',
          '“Satan stood up against Israel, and provoked David to number Israel.” Joab protests, but David insists. God sends a plague, and David sees the angel of the LORD with a drawn sword over Jerusalem. David pleads to bear the punishment himself. He buys Ornan’s threshing floor at full price and builds an altar, and God answers by fire from heaven. This becomes the temple site.',
          'What does David’s willingness to pay full price teach you about worship?'),
        play('1ch21-game', 'unscramble', 'Play: unscramble', { scrambleWords: ['CENSUS', 'JOAB', 'PLAGUE', 'ANGEL', 'ORNAN', 'THRESHING', 'ALTAR', 'FIRE'] }),
        read('1ch22-read', 22, null, 'Read 1 Chronicles 22 — David prepares for the temple',
          'David declares, “This is the house of the LORD God,” and gathers stone, iron, bronze, cedar, gold, and silver in abundance. He tells Solomon why he could not build it himself: he had shed much blood. He charges his son, “Be strong, and of good courage; dread not,” and tells the leaders, “Now set your heart and your soul to seek the LORD your God.”',
          'What could you prepare now that someone after you might build on?'),
        read('1ch23-read', 23, null, 'Read 1 Chronicles 23 — the Levites organized',
          'In his old age David makes Solomon king and organizes the thirty-eight thousand Levites. Since the tabernacle no longer needs to be carried, they are given new work: helping the priests, caring for the courts and holy things, and standing “every morning to thank and praise the LORD, and likewise at even.” Worship becomes a daily rhythm.',
          'What rhythm of morning and evening praise could you build into your days?'),
        play('1ch23-game', 'wordsearch', 'Play: word search', words('The Levites’ work', ['LEVITES', 'GERSHON', 'KOHATH', 'MERARI', 'COURTS', 'SHEWBREAD', 'MORNING', 'EVENING'])),
        read('1ch24-read', 24, null, 'Read 1 Chronicles 24 — the priests’ twenty-four courses',
          'The priests, descendants of Aaron through Eleazar and Ithamar, are divided into twenty-four groups by lot, so that every family has its turn serving at the temple. The lots are cast fairly, “the principal fathers over against their younger brethren.” Centuries later, Zacharias, the father of John the Baptist, is serving in the course of Abijah, one of these.',
          'What does it mean to you that God’s service is shared fairly among all his people?'),
        play('1ch24-game', 'fillblank', 'Play: fill in the blank'),
        summary('1ch-temple-summary', '1 Chronicles 21-24: The Big Picture',
          'Provoked by Satan, David orders a census, and God sends a plague. David repents, buys Ornan’s threshing floor at full price, and God answers his sacrifice with fire. David declares this the site of the temple and begins gathering materials. He charges Solomon and the leaders to build, telling them to seek the LORD with heart and soul. He then organizes the Levites for their new duties of service and daily praise, and divides the priests into twenty-four courses by lot.',
          'David couldn’t build the temple, but he prepared everything for those who would. Some of the most important work is preparing for others to finish.',
          'Who are you preparing the way for, and how can you do it well?'),
        play('1ch-temple-finale', 'crossword', 'Finale: crossword — the threshing floor & the temple plans', { crossword: CW.cw_1ch_temple })
      ]
    },

    // ------------------------------------------------------------ 1 Chronicles 25-29
    {
      id: '1ch-legacy',
      title: 'Singers, Gatekeepers & David’s Last Prayer',
      range: '1 Chronicles 25–29',
      color: 'game',
      beats: [
        read('1ch25-read', 25, null, 'Read 1 Chronicles 25 — the temple musicians',
          'David sets apart the sons of Asaph, Heman, and Jeduthun to “prophesy with harps, with psalteries, and with cymbals.” Two hundred and eighty-eight skilled musicians are organized, “all that were cunning,” and they cast lots for their turns, “as well the small as the great, the teacher as the scholar.” Music in worship is treated as a calling.',
          'How could you use music, or any skill you have, to praise God?'),
        play('1ch25-game', 'unscramble', 'Play: unscramble', { scrambleWords: ['ASAPH', 'HEMAN', 'JEDUTHUN', 'HARPS', 'CYMBALS', 'PROPHESY', 'TEACHER', 'SCHOLAR'] }),
        read('1ch26-read', 26, null, 'Read 1 Chronicles 26 — gatekeepers and treasurers',
          'Others are assigned as gatekeepers, guarding each gate of the temple, and as keepers of the treasuries, including the spoils of war dedicated to the LORD. Obededom, whose house was blessed by the ark, has a large family of gatekeepers, “able men for strength for the service.” Even guarding a door is service before God.',
          'What “gate” has God given you to guard, at home, at work, or in your church?'),
        read('1ch27-read', 27, null, 'Read 1 Chronicles 27 — the army and the king’s officers',
          'The army is organized in twelve divisions of twenty-four thousand, each serving one month a year, with captains named. Leaders of each tribe and officials over the king’s storehouses, vineyards, olive trees, herds, and camels are listed. Behind every great reign are many faithful managers doing their part.',
          'Who are the unseen managers and helpers whose work you depend on, and how could you thank them?'),
        play('1ch27-game', 'wordsearch', 'Play: word search', words('The king’s officers', ['CAPTAINS', 'COURSES', 'MONTH', 'TRIBES', 'VINEYARDS', 'OLIVES', 'CAMELS', 'TREASURES'])),
        read('1ch28-read', 28, null, 'Read 1 Chronicles 28 — David’s charge to Solomon',
          'David gathers all the leaders and gives Solomon the plans for the temple, which God gave him in writing. He tells his son, “know thou the God of thy father, and serve him with a perfect heart and with a willing mind,” for God searches all hearts: “if thou seek him, he will be found of thee.” And again, “Be strong and of good courage, and do it.”',
          'What would it mean to serve God “with a willing mind” in the task in front of you?'),
        play('1ch28-game', 'versebuilder', 'Play: rebuild the verse'),
        read('1ch29-read', 29, null, 'Read 1 Chronicles 29 — freely given, and David’s last prayer',
          'David gives his own treasure for the temple, and the leaders give willingly, and the people rejoice. David blesses God: “Thine, O LORD, is the greatness, and the power, and the glory, and the victory, and the majesty.” He confesses, “all things come of thee, and of thine own have we given thee.” Solomon is made king, and David dies “full of days, riches, and honour.”',
          'How does knowing everything comes from God change the way you give?'),
        play('1ch29-game', 'fillblank', 'Play: fill in the blank'),
        summary('1ch-legacy-summary', '1 Chronicles 25-29: The Big Picture',
          'David organizes temple worship in detail: musicians who prophesy with instruments, gatekeepers for every gate, keepers of the treasuries, army divisions, and royal officials. Then he gathers Israel’s leaders, gives Solomon the plans God revealed, and urges him to know God and serve him wholeheartedly. David gives generously, the people follow with joyful offerings, and David blesses the LORD in a great prayer, acknowledging that everything comes from God. Solomon is anointed, and David dies full of days.',
          'First Chronicles ends not with David’s battles but with his worship and generosity. His final legacy is a people prepared to praise God.',
          'What legacy of worship and generosity would you like to leave?'),
        play('1ch-legacy-finale', 'crossword', 'Finale: crossword — singers, gatekeepers & david’s last prayer', { crossword: CW.cw_1ch_legacy })
      ]
    }

  );
})();
