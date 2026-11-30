// js/arcs/38-zechariah.js
// Story arcs for the book of Zechariah: Night visions for the rebuilders, the Branch, not by might, and the King riding on a donkey.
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
  const BOOK = 'Zechariah';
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
    cw_zec_visions: [
      { word: 'MYRTLE', clue: 'The man on the red horse stood among these trees', row: 6, col: 1, dir: 'across' },
      { word: 'FIRE', clue: 'I will be unto her a wall of ___', row: 1, col: 11, dir: 'down' },
      { word: 'APPLE', clue: 'The ___ of his eye', row: 4, col: 5, dir: 'across' },
      { word: 'BRAND', clue: 'A ___ plucked out of the fire', row: 5, col: 3, dir: 'down' },
      { word: 'OLIVE', clue: 'Two ___ trees beside the lampstand', row: 0, col: 9, dir: 'down' },
      { word: 'SPIRIT', clue: 'Not by might, nor by power, but by my ___', row: 2, col: 7, dir: 'across' },
      { word: 'SMALL', clue: 'Who hath despised the day of ___ things?', row: 2, col: 5, dir: 'down' },
      { word: 'BRANCH', clue: 'The man whose name is The ___', row: 8, col: 0, dir: 'across' }
    ],
    cw_zec_king: [
      { word: 'DONKEY', clue: 'The King rode lowly on one (modern word)', row: 5, col: 8, dir: 'down' },
      { word: 'PRISONERS', clue: 'Ye ___ of hope', row: 6, col: 4, dir: 'across' },
      { word: 'RAIN', clue: 'Ask ye of the LORD ___', row: 3, col: 3, dir: 'across' },
      { word: 'THIRTY', clue: 'Pieces of silver for the shepherd', row: 2, col: 8, dir: 'across' },
      { word: 'POTTER', clue: 'Cast it unto the ___', row: 6, col: 4, dir: 'down' },
      { word: 'PIERCED', clue: 'They shall look upon me whom they have ___', row: 1, col: 10, dir: 'down' },
      { word: 'FOUNTAIN', clue: 'A ___ opened for sin', row: 0, col: 6, dir: 'down' },
      { word: 'OLIVES', clue: 'His feet shall stand upon the mount of ___', row: 10, col: 0, dir: 'across' }
    ]
  };

  STORY_ARCS.push(

    // ------------------------------------------------------------ Zechariah 1-8
    {
      id: 'zec-visions',
      title: 'Not by Might, Nor by Power',
      range: 'Zechariah 1–8',
      color: 'brass',
      beats: [
        read('zec1-read', 1, null, 'Read Zechariah 1 — turn ye unto me',
          'Zechariah, prophesying alongside Haggai, opens with a call: “Turn ye unto me, saith the LORD of hosts, and I will turn unto you.” Don’t be like your fathers. Then the first night vision: a man on a red horse among myrtle trees, patrolling the earth. God says, “I am returned to Jerusalem with mercies: my house shall be built in it.”',
          'What does God’s promise “I will turn unto you” mean to you?'),
        read('zec2-read', 2, null, 'Read Zechariah 2 — a wall of fire',
          'A man goes to measure Jerusalem, but an angel says it will have no walls, because so many people will live there. “For I, saith the LORD, will be unto her a wall of fire round about, and will be the glory in the midst of her.” “He that toucheth you toucheth the apple of his eye.” Many nations will join the LORD.',
          'What does it mean to you to be the apple of God’s eye?'),
        play('zec2-game', 'wordsearch', 'Play: word search', words('A wall of fire', ['HORNS', 'CARPENTERS', 'LINE', 'MEASURE', 'WALLS', 'FIRE', 'APPLE', 'EYE'])),
        read('zec3-read', 3, null, 'Read Zechariah 3 — filthy garments removed',
          'Joshua the high priest stands before the angel of the LORD in filthy clothes, and Satan stands to accuse him. The LORD says, “Is not this a brand plucked out of the fire?” The filthy garments are removed: “I have caused thine iniquity to pass from thee.” God promises “my servant the BRANCH” and to remove iniquity “in one day.”',
          'How does this vision picture what God does with your sin?'),
        read('zec4-read', 4, null, 'Read Zechariah 4 — the lampstand and two olive trees',
          'Zechariah sees a golden lampstand fed by two olive trees. The message is for Zerubbabel, who is rebuilding the temple: “Not by might, nor by power, but by my spirit, saith the LORD of hosts.” The mountain of difficulty will become a plain. “For who hath despised the day of small things?”',
          'What “small things” in your life might God be using?'),
        play('zec4-game', 'fillblank', 'Play: fill in the blank'),
        read('zec5-read', 5, null, 'Read Zechariah 5 — the flying scroll',
          'A huge flying scroll goes out over the land, carrying a curse on thieves and those who swear falsely. Then a woman called “Wickedness” is shut in a basket and carried away to Babylon. God will remove sin from his land.',
          'What would you want God to carry away from your life?'),
        read('zec6-read', 6, null, 'Read Zechariah 6 — the man called the Branch',
          'Four chariots go out to the four winds of heaven. Then God tells Zechariah to make crowns and set them on Joshua the high priest: “Behold the man whose name is The BRANCH... he shall build the temple of the LORD... and he shall be a priest upon his throne.” Priest and king united in one person.',
          'How does Jesus fulfill the picture of a priest who is also a king?'),
        play('zec6-game', 'unscramble', 'Play: unscramble', { scrambleWords: ['CHARIOTS', 'WINDS', 'CROWNS', 'JOSHUA', 'BRANCH', 'TEMPLE', 'PRIEST', 'THRONE'] }),
        read('zec7-read', 7, null, 'Read Zechariah 7 — fasting for whom?',
          'People ask whether to keep fasting for the temple’s destruction. God asks, “did ye at all fast unto me, even to me?” What he wanted was: “Execute true judgment, and shew mercy and compassions every man to his brother: And oppress not the widow, nor the fatherless, the stranger, nor the poor.” Their fathers refused and made their hearts “as an adamant stone.”',
          'Who are you doing your spiritual habits for?'),
        read('zec8-read', 8, null, 'Read Zechariah 8 — old men and children in the streets',
          '“I am returned unto Zion, and will dwell in the midst of Jerusalem.” Old men and women will sit in the streets again, and the streets will be full of boys and girls playing. “Let your hands be strong.” “Speak ye every man the truth to his neighbour.” Ten men from all nations will grab a Jew’s robe saying, “We will go with you: for we have heard that God is with you.”',
          'What would it look like for people to say, “God is with you” about your life?'),
        play('zec8-game', 'versebuilder', 'Play: rebuild the verse'),
        summary('zec-visions-summary', 'Zechariah 1-8: The Big Picture',
          'Zechariah encourages the returned exiles who are rebuilding the temple. God calls them to turn to him and promises to turn to them. In a series of night visions he shows that he is watching over Jerusalem, will be a wall of fire around it, clothes the high priest in clean garments, and empowers Zerubbabel not by might or power but by his Spirit. A flying scroll and a woman in a basket show sin removed. The Branch will be priest and king. God wants justice and mercy, and promises joyful streets and nations seeking him.',
          'Zechariah reminds discouraged builders that God’s work is done by his Spirit, not human strength, and that small beginnings are not to be despised.',
          'Where do you need to hear “not by might, nor by power, but by my spirit”?'),
        play('zec-visions-finale', 'crossword', 'Finale: crossword — not by might, nor by power', { crossword: CW.cw_zec_visions })
      ]
    },

    // ------------------------------------------------------------ Zechariah 9-14
    {
      id: 'zec-king',
      title: 'Thy King Cometh',
      range: 'Zechariah 9–14',
      color: 'brass',
      beats: [
        read('zec9-read', 9, null, 'Read Zechariah 9 — riding upon an ass',
          'God will judge Israel’s enemies, then: “Rejoice greatly, O daughter of Zion; shout, O daughter of Jerusalem: behold, thy King cometh unto thee: he is just, and having salvation; lowly, and riding upon an ass.” He will speak peace to the nations. “Turn you to the strong hold, ye prisoners of hope.” Jesus fulfilled this on Palm Sunday.',
          'What does it tell you that the King comes “lowly,” on a donkey?'),
        play('zec9-game', 'fillblank', 'Play: fill in the blank'),
        read('zec10-read', 10, null, 'Read Zechariah 10 — ask rain of the LORD',
          '“Ask ye of the LORD rain in the time of the latter rain.” Idols give empty comfort, so the people wander like sheep without a shepherd. But God will care for his flock, strengthen Judah, and save Joseph. “I will hiss for them, and gather them; for I have redeemed them.”',
          'What “rain” would you ask God for in this season?'),
        read('zec11-read', 11, null, 'Read Zechariah 11 — thirty pieces of silver',
          'Zechariah acts out the role of a shepherd for a flock headed for slaughter. He breaks two staffs named Beauty and Bands. When he asks for his wages, they weigh out “thirty pieces of silver,” and God says, “Cast it unto the potter: a goodly price that I was prised at of them.” Matthew sees this fulfilled when Judas’s silver bought the potter’s field.',
          'What does it say about people that they valued the shepherd so cheaply?'),
        play('zec11-game', 'wordsearch', 'Play: word search', words('The rejected shepherd', ['SHEPHERD', 'FLOCK', 'STAVES', 'BEAUTY', 'BANDS', 'THIRTY', 'SILVER', 'POTTER'])),
        read('zec12-read', 12, null, 'Read Zechariah 12 — whom they have pierced',
          'God will make Jerusalem a burdensome stone for all nations. Then: “I will pour upon the house of David... the spirit of grace and of supplications: and they shall look upon me whom they have pierced, and they shall mourn for him, as one mourneth for his only son.” John quotes this at the cross.',
          'How does this verse help you understand the meaning of the cross?'),
        play('zec12-game', 'versebuilder', 'Play: rebuild the verse'),
        read('zec13-read', 13, null, 'Read Zechariah 13 — a fountain opened',
          '“In that day there shall be a fountain opened to the house of David... for sin and for uncleanness.” Idols and false prophets will be removed. “Smite the shepherd, and the sheep shall be scattered,” words Jesus quoted the night he was arrested. A remnant will be refined like silver: “They shall call on my name, and I will hear them.”',
          'What does it mean to you that God opened a fountain for sin?'),
        read('zec14-read', 14, null, 'Read Zechariah 14 — the LORD shall be king over all the earth',
          'Nations attack Jerusalem, but the LORD goes out to fight. “His feet shall stand in that day upon the mount of Olives,” splitting it in two. Living waters flow from Jerusalem. “And the LORD shall be king over all the earth.” Even the bells on the horses and the ordinary cooking pots will be inscribed “HOLINESS UNTO THE LORD.”',
          'What would it look like for the ordinary things in your life to be “holiness unto the LORD”?'),
        play('zec14-game', 'unscramble', 'Play: unscramble', { scrambleWords: ['OLIVES', 'VALLEY', 'LIVING', 'WATERS', 'KING', 'BELLS', 'POTS', 'HOLINESS'] }),
        summary('zec-king-summary', 'Zechariah 9-14: The Big Picture',
          'The second part of Zechariah looks toward the coming King. He arrives righteous and humble, riding on a donkey, speaking peace to the nations. God will gather his scattered flock. Zechariah acts out a rejected shepherd valued at thirty pieces of silver. One day God’s people will look on the one they pierced and mourn, and a fountain will be opened to cleanse sin. The shepherd will be struck and the sheep scattered. Finally the LORD will stand on the Mount of Olives, and he will be King over all the earth.',
          'Zechariah 9 to 14 is quoted again and again in the Gospels’ accounts of Jesus’ last week. Zechariah saw the King, the price, the piercing, and the fountain.',
          'Which of Zechariah’s pictures of Jesus means the most to you?'),
        play('zec-king-finale', 'crossword', 'Finale: crossword — true', { crossword: CW.cw_zec_king })
      ]
    }

  );
})();
