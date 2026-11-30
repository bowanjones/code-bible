// js/arcs/26-ezekiel.js
// Story arcs for the book of Ezekiel: Ezekiel among the exiles: the wheels and the glory, the watchman, the glory leaving the
// temple, the good shepherd, a new heart, the valley of dry bones, and the river from the temple.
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
  const BOOK = 'Ezekiel';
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
    cw_ez_glory: [
      { word: 'CHEBAR', clue: 'The river where Ezekiel saw visions', row: 3, col: 6, dir: 'down' },
      { word: 'WHEELS', clue: 'A wheel in the middle of a wheel', row: 5, col: 3, dir: 'across' },
      { word: 'RAINBOW', clue: 'As the bow in the cloud', row: 1, col: 0, dir: 'down' },
      { word: 'GLORY', clue: 'The likeness of the ___ of the LORD', row: 1, col: 5, dir: 'across' },
      { word: 'BRIERS', clue: 'Though ___ and thorns be with thee', row: 0, col: 8, dir: 'down' },
      { word: 'HONEY', clue: 'The roll was in my mouth as ___', row: 7, col: 4, dir: 'down' },
      { word: 'FLINT', clue: 'Harder than ___ have I made thy forehead', row: 9, col: 1, dir: 'across' },
      { word: 'WATCHMAN', clue: 'I have made thee a ___', row: 7, col: 0, dir: 'across' }
    ],
    cw_ez_signs: [
      { word: 'BRICK', clue: 'Ezekiel drew Jerusalem upon it', row: 10, col: 7, dir: 'across' },
      { word: 'LEFT', clue: 'He lay on this side 390 days', row: 0, col: 0, dir: 'down' },
      { word: 'FORTY', clue: 'Days on his right side', row: 3, col: 6, dir: 'down' },
      { word: 'RAZOR', clue: 'A barber’s ___ for his head', row: 3, col: 3, dir: 'down' },
      { word: 'THIRD', clue: 'Each part of the divided hair', row: 3, col: 0, dir: 'across' },
      { word: 'MOUNTAINS', clue: 'Prophesy against the ___ of Israel', row: 6, col: 2, dir: 'across' },
      { word: 'END', clue: 'An ___ is come', row: 1, col: 4, dir: 'down' },
      { word: 'SILVER', clue: 'They shall cast it in the streets', row: 5, col: 8, dir: 'down' }
    ],
    cw_ez_departs: [
      { word: 'LOCK', clue: 'The Spirit took Ezekiel by a ___ of his hair', row: 2, col: 1, dir: 'down' },
      { word: 'TAMMUZ', clue: 'Women wept for him', row: 3, col: 10, dir: 'down' },
      { word: 'SUN', clue: 'They worshipped it toward the east', row: 7, col: 2, dir: 'across' },
      { word: 'INKHORN', clue: 'The man in linen carried a writer’s ___', row: 0, col: 6, dir: 'down' },
      { word: 'FOREHEADS', clue: 'A mark upon the ___', row: 9, col: 1, dir: 'across' },
      { word: 'CHERUBIM', clue: 'The glory went up from between them', row: 5, col: 3, dir: 'across' },
      { word: 'SANCTUARY', clue: 'I will be to them as a little ___', row: 2, col: 3, dir: 'down' },
      { word: 'FLESH', clue: 'An heart of ___', row: 2, col: 0, dir: 'across' }
    ],
    cw_ez_parables: [
      { word: 'WHITEWASH', clue: 'Flimsy walls covered with untempered morter', row: 3, col: 1, dir: 'across' },
      { word: 'FOXES', clue: 'Thy prophets are like them in the deserts', row: 0, col: 5, dir: 'down' },
      { word: 'NOAH', clue: 'Though Noah, Daniel, and Job were in it', row: 0, col: 9, dir: 'down' },
      { word: 'VINE', clue: 'Its wood is not fit for any work', row: 6, col: 0, dir: 'across' },
      { word: 'LIVE', clue: 'When thou wast in thy blood, ___', row: 4, col: 0, dir: 'down' },
      { word: 'CEDAR', clue: 'A tender twig from its top', row: 5, col: 6, dir: 'across' },
      { word: 'GRAPES', clue: 'The fathers have eaten sour ___', row: 1, col: 7, dir: 'down' },
      { word: 'LIONESS', clue: 'Israel’s mother in the lament', row: 2, col: 3, dir: 'down' }
    ],
    cw_ez_gap: [
      { word: 'NAME', clue: 'I wrought for my ___’s sake', row: 1, col: 5, dir: 'down' },
      { word: 'SWORD', clue: 'A ___, a ___ is sharpened', row: 0, col: 0, dir: 'down' },
      { word: 'LOTS', clue: 'The king of Babylon used them at the crossroads', row: 1, col: 7, dir: 'down' },
      { word: 'RIGHT', clue: 'Until he come whose ___ it is', row: 3, col: 3, dir: 'down' },
      { word: 'GAP', clue: 'Stand in the ___ before me', row: 1, col: 9, dir: 'down' },
      { word: 'HEDGE', clue: 'A man that should make up the ___', row: 6, col: 3, dir: 'across' },
      { word: 'AHOLAH', clue: 'The elder sister, Samaria', row: 2, col: 5, dir: 'across' },
      { word: 'DESIRE', clue: 'The ___ of thine eyes', row: 4, col: 0, dir: 'across' }
    ],
    cw_ez_tyre: [
      { word: 'AMMON', clue: 'They clapped their hands at the temple’s fall', row: 4, col: 5, dir: 'down' },
      { word: 'TYRE', clue: 'A rock for the spreading of nets', row: 0, col: 10, dir: 'down' },
      { word: 'SHIP', clue: 'Tyre pictured as a great one', row: 0, col: 1, dir: 'down' },
      { word: 'EDEN', clue: 'Thou hast been in ___ the garden of God', row: 1, col: 8, dir: 'down' },
      { word: 'CHERUB', clue: 'Thou art the anointed ___', row: 1, col: 0, dir: 'across' },
      { word: 'DRAGON', clue: 'Pharaoh, the great ___ in his rivers', row: 4, col: 3, dir: 'across' },
      { word: 'REED', clue: 'Egypt was a staff of it', row: 1, col: 3, dir: 'down' },
      { word: 'CEDAR', clue: 'The Assyrian was one in Lebanon', row: 2, col: 6, dir: 'across' }
    ],
    cw_ez_shepherd: [
      { word: 'TURN', clue: '___ ye, ___ ye from your evil ways', row: 3, col: 6, dir: 'across' },
      { word: 'SONG', clue: 'Thou art unto them as a very lovely ___', row: 10, col: 0, dir: 'across' },
      { word: 'SHEPHERD', clue: 'I will set up one ___ over them', row: 5, col: 0, dir: 'across' },
      { word: 'LOST', clue: 'I will seek that which was ___', row: 3, col: 1, dir: 'across' },
      { word: 'SEIR', clue: 'O mount ___, I am against thee', row: 0, col: 8, dir: 'down' },
      { word: 'WATER', clue: 'I will sprinkle clean ___ upon you', row: 1, col: 6, dir: 'down' },
      { word: 'BONES', clue: 'Can these ___ live?', row: 2, col: 2, dir: 'down' },
      { word: 'STICKS', clue: 'Two became one in his hand', row: 5, col: 0, dir: 'down' }
    ],
    cw_ez_gog: [
      { word: 'GOG', clue: 'Of the land of Magog', row: 5, col: 7, dir: 'down' },
      { word: 'MAGOG', clue: 'Gog’s land', row: 5, col: 2, dir: 'down' },
      { word: 'CLOUD', clue: 'Like a ___ to cover the land', row: 8, col: 0, dir: 'across' },
      { word: 'HAILSTONES', clue: 'God will rain them upon Gog', row: 6, col: 1, dir: 'across' },
      { word: 'SEVEN', clue: 'Months to bury, years to burn', row: 5, col: 9, dir: 'down' },
      { word: 'WEAPONS', clue: 'Israel burned them with fire', row: 0, col: 5, dir: 'down' },
      { word: 'FACE', clue: 'Neither will I hide my ___ any more', row: 1, col: 2, dir: 'across' },
      { word: 'SPIRIT', clue: 'I have poured out my ___', row: 3, col: 4, dir: 'across' }
    ],
    cw_ez_temple: [
      { word: 'REED', clue: 'The man’s measuring tool', row: 6, col: 6, dir: 'across' },
      { word: 'EAST', clue: 'The glory came from the way of the ___', row: 8, col: 6, dir: 'down' },
      { word: 'WATERS', clue: 'His voice was like a noise of many ___', row: 3, col: 7, dir: 'down' },
      { word: 'ZADOK', clue: 'Only his sons may come near', row: 7, col: 1, dir: 'down' },
      { word: 'BALANCES', clue: 'Ye shall have just ___', row: 8, col: 0, dir: 'across' },
      { word: 'RIVER', clue: 'A ___ that could not be passed over', row: 3, col: 1, dir: 'across' },
      { word: 'MEDICINE', clue: 'The leaf thereof for ___', row: 2, col: 4, dir: 'down' },
      { word: 'THERE', clue: 'The LORD is ___', row: 0, col: 1, dir: 'down' }
    ]
  };

  STORY_ARCS.push(

    // ------------------------------------------------------------ Ezekiel 1-3
    {
      id: 'ez-glory',
      title: 'Wheels Within Wheels',
      range: 'Ezekiel 1–3',
      color: 'brass',
      beats: [
        read('ez1-read', 1, null, 'Read Ezekiel 1 — the vision of God’s glory',
          'Ezekiel, a priest among the exiles by the river Chebar, sees “visions of God.” A storm from the north, four living creatures with four faces, wheels “in the middle of a wheel” full of eyes, and above them a throne with a figure like a man, glowing with fire and a rainbow. “This was the appearance of the likeness of the glory of the LORD.” Ezekiel falls on his face.',
          'What does it mean to you that God’s glory appeared to exiles far from the temple?'),
        play('ez1-game', 'wordsearch', 'Play: word search', words('The vision', ['CHEBAR', 'WHIRLWIND', 'CREATURES', 'FACES', 'WHEELS', 'EYES', 'THRONE', 'RAINBOW'])),
        read('ez2-read', 2, null, 'Read Ezekiel 2 — whether they will hear',
          'God calls Ezekiel “Son of man” and sends him to a rebellious people. “Whether they will hear, or whether they will forbear... yet shall know that there hath been a prophet among them.” He is told not to fear their words, though they are like briers and scorpions. A hand holds out a scroll written with “lamentations, and mourning, and woe.”',
          'How does God measure Ezekiel’s success, if not by whether people listen?'),
        read('ez3-read', 3, null, 'Read Ezekiel 3 — the watchman',
          'Ezekiel eats the scroll, and it is “as honey for sweetness.” God hardens his forehead like flint against hard-hearted people. After sitting stunned among the exiles for seven days, God says, “I have made thee a watchman unto the house of Israel.” If he warns the wicked and they don’t turn, he has delivered his soul. If he stays silent, their blood is on his hands.',
          'Who has God placed you near as a kind of watchman?'),
        play('ez3-game', 'fillblank', 'Play: fill in the blank'),
        summary('ez-glory-summary', 'Ezekiel 1-3: The Big Picture',
          'In Babylon, five years into the exile, the priest Ezekiel sees a stunning vision of God’s glory: living creatures, wheels within wheels full of eyes, and a fiery throne with a rainbow. God calls him “Son of man” and sends him to rebellious Israel, whether they listen or not. He eats a scroll of lament that tastes like honey. God makes him a watchman, responsible to warn the people faithfully, though he cannot make them turn.',
          'God’s glory was not trapped in Jerusalem. He met his people in exile, beside a foreign river, before the temple had even fallen. There is no place too far for his presence.',
          'Where do you need to know that God’s glory can reach you?'),
        play('ez-glory-finale', 'crossword', 'Finale: crossword — wheels within wheels', { crossword: CW.cw_ez_glory })
      ]
    },

    // ------------------------------------------------------------ Ezekiel 4-7
    {
      id: 'ez-signs',
      title: 'Signs of the Siege',
      range: 'Ezekiel 4–7',
      color: 'brass',
      beats: [
        read('ez4-read', 4, null, 'Read Ezekiel 4 — the brick and the siege',
          'God tells Ezekiel to act out Jerusalem’s siege. He draws the city on a clay brick and builds siege works against it. He lies on his left side 390 days and on his right side 40 days, bearing the people’s sin, eating rationed bread cooked over dung. The exiles watching would see what was coming to their beloved city.',
          'Why might God use acted-out signs instead of only words?'),
        read('ez5-read', 5, null, 'Read Ezekiel 5 — the shaved hair',
          'Ezekiel shaves his head and beard with a sword, then divides the hair into thirds: one burned, one struck with the sword, one scattered to the wind. A few hairs are tucked into his garment. Jerusalem has been more wicked than the nations around her, so judgment will be complete, with only a tiny remnant kept.',
          'What does the small bundle of hair kept in his garment say about God’s mercy?'),
        play('ez5-game', 'unscramble', 'Play: unscramble', { scrambleWords: ['RAZOR', 'BEARD', 'BALANCES', 'THIRD', 'FIRE', 'SWORD', 'WIND', 'SKIRTS'] }),
        read('ez6-read', 6, null, 'Read Ezekiel 6 — against the mountains',
          'Ezekiel prophesies against Israel’s mountains, where idols were worshiped on high places. Their altars will be destroyed, and bodies scattered around them. Yet a remnant will remember God among the nations: “they shall lothe themselves for the evils which they have committed.” “And they shall know that I am the LORD.”',
          'Why does Ezekiel keep repeating “they shall know that I am the LORD”?'),
        read('ez7-read', 7, null, 'Read Ezekiel 7 — an end is come',
          '“An end, the end is come upon the four corners of the land.” Buyers and sellers mean nothing now. “They shall cast their silver in the streets... their silver and their gold shall not be able to deliver them in the day of the wrath of the LORD.” They will seek a vision from the prophet, but it will not come.',
          'What things that people trust in cannot help in the day of trouble?'),
        play('ez7-game', 'wordsearch', 'Play: word search', words('The end is come', ['END', 'CORNERS', 'BUYER', 'SELLER', 'SILVER', 'STREETS', 'GOLD', 'VISION'])),
        summary('ez-signs-summary', 'Ezekiel 4-7: The Big Picture',
          'God has Ezekiel act out the coming siege of Jerusalem: drawing the city on a brick, lying on his side for over a year, eating meager rationed bread. He shaves his hair and divides it to show the fate of Jerusalem’s people, keeping just a few strands for the remnant. He prophesies against the mountains where idols were worshiped. Finally he announces that the end has come: money will be thrown in the streets because it cannot save anyone.',
          'Ezekiel’s strange actions were a living sermon. God was so serious about warning his people that he made his prophet’s whole life a message.',
          'What message is your daily life sending about what you trust?'),
        play('ez-signs-finale', 'crossword', 'Finale: crossword — signs of the siege', { crossword: CW.cw_ez_signs })
      ]
    },

    // ------------------------------------------------------------ Ezekiel 8-11
    {
      id: 'ez-departs',
      title: 'The Glory Departs',
      range: 'Ezekiel 8–11',
      color: 'brass',
      beats: [
        read('ez8-read', 8, null, 'Read Ezekiel 8 — abominations in the temple',
          'The Spirit lifts Ezekiel by a lock of his hair and brings him in visions to Jerusalem. He digs through a wall into the temple and sees elders burning incense to creeping things, women weeping for Tammuz, and men with their backs to the temple, worshiping the sun. “Hast thou seen what the ancients of the house of Israel do in the dark?”',
          'What might be hidden “in the dark” in a life that looks religious on the outside?'),
        read('ez9-read', 9, null, 'Read Ezekiel 9 — the mark on the forehead',
          'Six men with weapons come, and a man clothed in linen with a writer’s inkhorn. God tells him to put a mark on the foreheads of those who “sigh and that cry for all the abominations.” Those with the mark are spared. Ezekiel falls down and cries, “Ah Lord GOD! wilt thou destroy all the residue of Israel?”',
          'Who are the people who “sigh and cry” over evil, and why does God protect them?'),
        play('ez9-game', 'wordsearch', 'Play: word search', words('The marked ones', ['LINEN', 'INKHORN', 'MARK', 'FOREHEADS', 'SIGH', 'CRY', 'SANCTUARY', 'RESIDUE'])),
        read('ez10-read', 10, null, 'Read Ezekiel 10 — the glory leaves the house',
          'The man in linen takes burning coals from between the cherubim to scatter over the city. Then Ezekiel sees the most terrible sight: “the glory of the LORD went up from the cherub, and stood over the threshold of the house.” The cherubim and the wheels lift up, and the glory moves to the east gate. God is leaving his temple.',
          'How would you feel watching God’s presence leave the place you worship?'),
        read('ez11-read', 11, null, 'Read Ezekiel 11 — a new heart and a little sanctuary',
          'Leaders in Jerusalem think they are safe like meat in a pot. But God promises the exiles: he will “be to them as a little sanctuary in the countries where they shall come.” “I will give them one heart, and I will put a new spirit within you; and I will take the stony heart out of their flesh, and will give them an heart of flesh.” Then the glory leaves the city entirely.',
          'Where do you need God to replace a “stony heart” with a heart of flesh?'),
        play('ez11-game', 'versebuilder', 'Play: rebuild the verse'),
        summary('ez-departs-summary', 'Ezekiel 8-11: The Big Picture',
          'In a vision, Ezekiel is taken to Jerusalem and shown secret idolatry in the temple itself: leaders worshiping creeping things, women weeping for a false god, men bowing to the sun. A man in linen marks those who grieve over these sins, and they are spared from judgment. Then Ezekiel sees the unthinkable: the glory of the LORD lifts from the temple, pauses at the east gate, and leaves the city. Yet God promises to be a sanctuary for the exiles and give them a new heart.',
          'The departure of God’s glory is one of the saddest moments in the Old Testament. It sets up the joy of chapter 43, when the glory returns.',
          'What does it mean to you that God promised to be a “little sanctuary” to exiles?'),
        play('ez-departs-finale', 'crossword', 'Finale: crossword — the glory departs', { crossword: CW.cw_ez_departs })
      ]
    },

    // ------------------------------------------------------------ Ezekiel 12-19
    {
      id: 'ez-parables',
      title: 'Parables of Judgment',
      range: 'Ezekiel 12–19',
      color: 'brass',
      beats: [
        read('ez12-read', 12, null, 'Read Ezekiel 12 — the exile’s baggage',
          'Ezekiel packs an exile’s bag in daylight, digs through his wall at night, and carries it out with his face covered. It’s a sign: the prince in Jerusalem will try to escape the same way and be captured. The people say, “The days are prolonged, and every vision faileth.” God answers: “The days are at hand.”',
          'Why do people assume that because judgment hasn’t come, it never will?'),
        read('ez13-read', 13, null, 'Read Ezekiel 13 — whitewashed walls',
          'False prophets “have seduced my people, saying, Peace; and there was no peace.” They are like people who build a flimsy wall and cover it with whitewash. When God sends storm and hail, the wall will fall. Women who make magic charms to trap souls will also be stopped.',
          'Where are you tempted to whitewash something rather than fix it?'),
        play('ez13-game', 'unscramble', 'Play: unscramble', { scrambleWords: ['FOOLISH', 'PROPHETS', 'FOXES', 'PEACE', 'WALL', 'UNTEMPERED', 'MORTER', 'HAILSTONES'] }),
        read('ez14-read', 14, null, 'Read Ezekiel 14 — Noah, Daniel, and Job',
          'Elders come to Ezekiel with idols set up in their hearts. God says he will answer them himself. Even if Noah, Daniel, and Job lived in a land under judgment, “they should deliver but their own souls by their righteousness.” Each person stands before God for themselves.',
          'What “idols of the heart” might people bring to God while asking for guidance?'),
        read('ez15-read', 15, null, 'Read Ezekiel 15 — the useless vine',
          'What good is the wood of a vine? You can’t make furniture from it, not even a peg to hang a pot on. Once burned, it is good for nothing. So Jerusalem, called to be God’s fruitful vine, has become useless wood fit only for the fire.',
          'What does this short parable teach about the purpose God gives his people?'),
        read('ez16-read', 16, null, 'Read Ezekiel 16 — the foundling bride',
          'God tells Jerusalem’s story as an abandoned baby girl, left in a field. “I said unto thee when thou wast in thy blood, Live.” He raises her, marries her, and adorns her with beauty, but she trusts her beauty and gives herself to others. Yet God concludes: “I will remember my covenant with thee... and I will establish unto thee an everlasting covenant.”',
          'How does this story show God’s love even beneath his anger?'),
        play('ez16-game', 'wordsearch', 'Play: word search', words('The foundling', ['FIELD', 'BLOOD', 'LIVE', 'COVENANT', 'BEAUTY', 'CROWN', 'SODOM', 'EVERLASTING'])),
        read('ez17-read', 17, null, 'Read Ezekiel 17 — two eagles and a cedar',
          'A great eagle plucks the top of a cedar and plants it in a city of merchants: Babylon taking King Jehoiachin. A vine turns toward another eagle, Egypt, and will wither. But God himself will take a tender twig from the cedar and plant it on a high mountain in Israel, and it will become a goodly cedar where every bird nests.',
          'What does God’s planting of a tender twig suggest about the future King?'),
        read('ez18-read', 18, null, 'Read Ezekiel 18 — the soul that sinneth',
          'The people complain, “The fathers have eaten sour grapes, and the children’s teeth are set on edge.” God says no: “The soul that sinneth, it shall die.” Each is responsible for their own choices. If the wicked turns, he will live. “For I have no pleasure in the death of him that dieth... wherefore turn yourselves, and live ye.”',
          'What does it mean to you that God takes no pleasure in anyone’s death?'),
        play('ez18-game', 'fillblank', 'Play: fill in the blank'),
        read('ez19-read', 19, null, 'Read Ezekiel 19 — a lament for the princes',
          'Ezekiel sings a lament for Israel’s princes. Their mother was a lioness who raised cubs, but each was trapped and carried to Egypt or Babylon. She was also like a fruitful vine, but it was plucked up in fury and planted in the wilderness. “This is a lamentation, and shall be for a lamentation.”',
          'Why do you think God has Ezekiel grieve over leaders who did wrong?'),
        summary('ez-parables-summary', 'Ezekiel 12-19: The Big Picture',
          'Through signs and parables, Ezekiel answers exiles who still hope Jerusalem will be spared. He packs an exile’s bag as a sign of the king’s capture. False prophets whitewash flimsy walls. Not even Noah, Daniel, and Job could save the city. Jerusalem is a useless vine, and an unfaithful bride God rescued as an abandoned baby, yet he will remember his covenant. Two eagles show Judah’s politics, but God will plant a tender twig that becomes a great cedar. Each soul is responsible, and God pleads, “turn yourselves, and live.”',
          'Ezekiel 18 is a beautiful window into God’s heart: he does not want anyone to die, but calls everyone to turn and live. No family history can stop a person from turning to God.',
          'What would it look like for you to “turn and live” today?'),
        play('ez-parables-finale', 'crossword', 'Finale: crossword — parables of judgment', { crossword: CW.cw_ez_parables })
      ]
    },

    // ------------------------------------------------------------ Ezekiel 20-24
    {
      id: 'ez-gap',
      title: 'Standing in the Gap',
      range: 'Ezekiel 20–24',
      color: 'brass',
      beats: [
        read('ez20-read', 20, null, 'Read Ezekiel 20 — for my name’s sake',
          'Elders come to inquire again, and God retells Israel’s history: rebellion in Egypt, in the wilderness, and in the land. Again and again he could have destroyed them, “But I wrought for my name’s sake.” He promises to bring them out of the nations, purge the rebels, and accept them “with your sweet savour.”',
          'How has God acted “for his name’s sake” in your story?'),
        read('ez21-read', 21, null, 'Read Ezekiel 21 — the sword is sharpened',
          '“A sword, a sword is sharpened, and also furbished.” Ezekiel groans and claps his hands. The king of Babylon stands at a fork in the road, casting lots to decide whether to attack Ammon or Jerusalem, and the lot falls on Jerusalem. The crown will be removed “until he come whose right it is; and I will give it him.”',
          'Who is the one “whose right it is” to wear the crown?'),
        play('ez21-game', 'unscramble', 'Play: unscramble', { scrambleWords: ['SWORD', 'SHARPENED', 'FURBISHED', 'PARTING', 'ARROWS', 'DIADEM', 'CROWN', 'RIGHT'] }),
        read('ez22-read', 22, null, 'Read Ezekiel 22 — a man to stand in the gap',
          'Jerusalem is a city of bloodshed: princes oppress, priests profane holy things, prophets whitewash, and people rob the poor and stranger. God will melt them like metal in a furnace. “And I sought for a man among them, that should make up the hedge, and stand in the gap before me for the land, that I should not destroy it: but I found none.”',
          'Where could you “stand in the gap” in prayer for someone else?'),
        play('ez22-game', 'fillblank', 'Play: fill in the blank'),
        read('ez23-read', 23, null, 'Read Ezekiel 23 — two unfaithful sisters',
          'Ezekiel tells a harsh parable of two sisters, Aholah (Samaria) and Aholibah (Jerusalem), who were unfaithful to God by chasing Assyria, Babylon, and Egypt. Jerusalem saw her sister’s fate and did worse. The shocking language shows how God feels about his people trusting other powers instead of him.',
          'Why does God use such strong, personal language about unfaithfulness?'),
        read('ez24-read', 24, null, 'Read Ezekiel 24 — the death of Ezekiel’s wife',
          'On the very day Babylon begins the siege, God tells Ezekiel, “I take away from thee the desire of thine eyes with a stroke: yet neither shalt thou mourn nor weep.” His wife dies that evening, and he does not mourn publicly. When the people ask why, he says the temple, the desire of their eyes, will be destroyed, and they too will be too stunned to mourn.',
          'What do you think it cost Ezekiel to obey God in his grief?'),
        play('ez24-game', 'wordsearch', 'Play: word search', words('The desire of thine eyes', ['CALDRON', 'SCUM', 'SIEGE', 'DESIRE', 'EYES', 'WIFE', 'MOURN', 'SIGN'])),
        summary('ez-gap-summary', 'Ezekiel 20-24: The Big Picture',
          'God recounts Israel’s long history of rebellion and his patience for his name’s sake. Ezekiel sees the sword of Babylon sharpened, and the king’s lot falls on Jerusalem; the crown will wait for the one whose right it is. Jerusalem is full of injustice from leaders to people, and God searched for someone to stand in the gap, but found no one. A parable of two unfaithful sisters shows Samaria and Jerusalem’s betrayal. As the siege begins, Ezekiel’s beloved wife dies, a heartbreaking sign of the temple’s coming loss.',
          'God looked for one person to stand in the gap and found none. Jesus is the one who finally stood in the gap for all of us.',
          'How can you pray today for your family, city, or nation, standing in the gap?'),
        play('ez-gap-finale', 'crossword', 'Finale: crossword — standing in the gap', { crossword: CW.cw_ez_gap })
      ]
    },

    // ------------------------------------------------------------ Ezekiel 25-32
    {
      id: 'ez-tyre',
      title: 'Against the Nations',
      range: 'Ezekiel 25–32',
      color: 'brass',
      beats: [
        read('ez25-read', 25, null, 'Read Ezekiel 25 — Ammon, Moab, Edom, Philistia',
          'The nations around Judah cheered when the temple fell. Ammon clapped and stamped its feet; Moab said Judah was like everyone else; Edom and the Philistines took revenge. God judges each one. The repeated purpose: “they shall know that I am the LORD.”',
          'Why does God take it seriously when people rejoice at others’ downfall?'),
        read('ez26-read', 26, null, 'Read Ezekiel 26 — Tyre made a bare rock',
          'Tyre said of Jerusalem’s fall, “Aha... I shall be replenished, now she is laid waste.” So God will bring Nebuchadnezzar against Tyre and many nations like waves of the sea. Tyre will become “like the top of a rock,” a place to spread fishing nets. The coastlands tremble at her fall.',
          'What does Tyre’s attitude reveal about using others’ misfortune for gain?'),
        read('ez27-read', 27, null, 'Read Ezekiel 27 — the shipwreck of Tyre',
          'Ezekiel sings a lament for Tyre as a magnificent ship, built of cedar and oak, with linen sails and crew from many nations, loaded with goods from all over the world. But the east wind breaks it in the heart of the seas. Sailors weep and merchants hiss. All its wealth sinks with it.',
          'What “ship” of success or wealth could sink in a moment?'),
        play('ez27-game', 'wordsearch', 'Play: word search', words('The ship of Tyre', ['TYRE', 'SHIP', 'CEDARS', 'OAKS', 'LINEN', 'MARINERS', 'MERCHANTS', 'WIND'])),
        read('ez28-read', 28, null, 'Read Ezekiel 28 — thou hast said, I am a God',
          'The prince of Tyre says in his heart, “I am a God,” but he is a man. Ezekiel laments the king of Tyre as one who was “in Eden the garden of God,” covered with precious stones, “the anointed cherub,” perfect until iniquity was found in him. Many see in this the fall of Satan too. Then God promises to gather Israel and let them live securely.',
          'How does pride lead people to think they are a god?'),
        play('ez28-game', 'fillblank', 'Play: fill in the blank'),
        read('ez29-read', 29, null, 'Read Ezekiel 29 — Egypt, the great dragon',
          'God speaks against Pharaoh, “the great dragon that lieth in the midst of his rivers,” who said, “My river is mine own, and I have made it.” Egypt has been a staff of reed to Israel, breaking when leaned on. God will give Egypt to Nebuchadnezzar as wages for his work against Tyre.',
          'What do you claim as “mine own, and I have made it” that really comes from God?'),
        read('ez30-read', 30, null, 'Read Ezekiel 30 — the day of Egypt',
          '“Howl ye, Woe worth the day!” The day of the LORD comes on Egypt and its allies. God will break Pharaoh’s arms, both the strong and the broken one, so he cannot hold a sword, and strengthen the arms of Babylon’s king.',
          'Whose arms are strong in your life, God’s or your own?'),
        play('ez30-game', 'unscramble', 'Play: unscramble', { scrambleWords: ['HOWL', 'WOE', 'CLOUDY', 'ETHIOPIA', 'PATHROS', 'ZOAN', 'ARMS', 'PHARAOH'] }),
        read('ez31-read', 31, null, 'Read Ezekiel 31 — the cedar of Lebanon',
          'Pharaoh is compared to Assyria, once a towering cedar of Lebanon, so beautiful that the trees of Eden envied it. But it grew proud of its height, and God cut it down. If great Assyria fell, so will Egypt.',
          'How can you guard against growing proud of your own “height”?'),
        read('ez32-read', 32, null, 'Read Ezekiel 32 — a lament for Pharaoh',
          'A lament for Pharaoh, “like a young lion... and... as a whale in the seas,” caught in God’s net. Then Ezekiel describes the grave: Assyria, Elam, Meshech, Tubal, Edom, and Sidon lie there with the uncircumcised. The mighty who spread terror in the land of the living lie together in shame, and Pharaoh joins them.',
          'What does this chapter suggest about how worldly power looks at the end?'),
        summary('ez-tyre-summary', 'Ezekiel 25-32: The Big Picture',
          'Ezekiel turns to the nations who mocked Jerusalem’s fall. Ammon, Moab, Edom, and Philistia are judged for rejoicing at Judah’s ruin. Tyre, the rich sea-trading city that hoped to profit from Jerusalem’s fall, is pictured as a magnificent ship wrecked at sea, and its proud king who claimed to be a god is cast down. Egypt, the great dragon of the Nile who claimed to have made his river, is humbled, its arms broken, cut down like a proud cedar, and laid in the grave with other fallen empires.',
          'God judges nations not only for what they do to his people but for their pride, their cruelty, and their joy at others’ suffering. No power is beyond his reach.',
          'What pride or self-sufficiency might God be inviting you to lay down?'),
        play('ez-tyre-finale', 'crossword', 'Finale: crossword — against the nations', { crossword: CW.cw_ez_tyre })
      ]
    },

    // ------------------------------------------------------------ Ezekiel 33-37
    {
      id: 'ez-shepherd',
      title: 'I Will Seek That Which Was Lost',
      range: 'Ezekiel 33–37',
      color: 'brass',
      beats: [
        read('ez33-read', 33, null, 'Read Ezekiel 33 — the city is smitten',
          'God renews Ezekiel’s call as watchman. “As I live... I have no pleasure in the death of the wicked; but that the wicked turn from his way and live: turn ye, turn ye... for why will ye die?” Then a refugee arrives: “The city is smitten.” People now flock to hear Ezekiel, but treat him like “a very lovely song”: they hear his words but don’t do them.',
          'Where do you enjoy hearing God’s word without doing it?'),
        read('ez34-read', 34, null, 'Read Ezekiel 34 — the good shepherd',
          'God condemns Israel’s shepherds who fed themselves and not the flock. “Behold, I, even I, will both search my sheep, and seek them out.” “I will seek that which was lost, and bring again that which was driven away, and will bind up that which was broken.” He will set over them “one shepherd... even my servant David.” Jesus later calls himself the good shepherd.',
          'Which part of God’s shepherding care in verse 16 do you most need right now?'),
        play('ez34-game', 'fillblank', 'Play: fill in the blank'),
        read('ez35-read', 35, null, 'Read Ezekiel 35 — against mount Seir',
          'Edom (Mount Seir) has held a “perpetual hatred” against Israel and gloated over its ruin, even claiming its land. God says, “As thou didst rejoice at the inheritance of the house of Israel, because it was desolate, so will I do unto thee.”',
          'How can long-held hatred poison a person or a people?'),
        read('ez36-read', 36, null, 'Read Ezekiel 36 — a new heart',
          'God speaks to Israel’s mountains: you will be fruitful again. He will restore his people, not for their sake, but for his holy name. “Then will I sprinkle clean water upon you, and ye shall be clean... A new heart also will I give you, and a new spirit will I put within you... And I will put my spirit within you.” The desolate land will become “like the garden of Eden.”',
          'What would change in you if God gave you a brand new heart?'),
        play('ez36-game', 'versebuilder', 'Play: rebuild the verse'),
        read('ez37-read', 37, null, 'Read Ezekiel 37 — the valley of dry bones',
          'The Spirit sets Ezekiel in a valley full of very dry bones. “Son of man, can these bones live?” “O Lord GOD, thou knowest.” He prophesies, and the bones rattle together, gain flesh, and when he calls the breath, “they lived, and stood up upon their feet, an exceeding great army.” Then two sticks become one: Israel and Judah reunited under one king.',
          'What part of your life feels like dry bones that only God’s breath can revive?'),
        play('ez37-game', 'wordsearch', 'Play: word search', words('Dry bones', ['VALLEY', 'BONES', 'DRY', 'SINEWS', 'FLESH', 'SKIN', 'BREATH', 'ARMY'])),
        summary('ez-shepherd-summary', 'Ezekiel 33-37: The Big Picture',
          'When news arrives that Jerusalem has fallen, Ezekiel’s message turns to hope. God pleads, “Why will ye die?” He condemns selfish shepherds and promises to shepherd his sheep himself, seeking the lost and binding up the broken, and to set his servant David over them. Edom will be judged for its hatred. God will cleanse his people, give them a new heart and his Spirit. In the valley of dry bones, God’s breath raises a great army, and two sticks become one nation.',
          'Ezekiel 34 and 37 shine with gospel hope. Jesus, the Good Shepherd, seeks the lost, and his Spirit brings dead hearts to life.',
          'Who in your life seems like dry bones that you could pray God would breathe on?'),
        play('ez-shepherd-finale', 'crossword', 'Finale: crossword — i will seek that which was lost', { crossword: CW.cw_ez_shepherd })
      ]
    },

    // ------------------------------------------------------------ Ezekiel 38-39
    {
      id: 'ez-gog',
      title: 'Gog and Magog',
      range: 'Ezekiel 38–39',
      color: 'brass',
      beats: [
        read('ez38-read', 38, null, 'Read Ezekiel 38 — Gog of the land of Magog',
          'In the latter days, after Israel is restored and living securely, Gog of the land of Magog will gather a vast army of nations to invade “like a cloud to cover the land.” But God himself will fight: an earthquake, pestilence, hailstones, fire, and brimstone. “Thus will I magnify myself... and they shall know that I am the LORD.”',
          'How does this vision encourage God’s people facing overwhelming enemies?'),
        read('ez39-read', 39, null, 'Read Ezekiel 39 — I will not hide my face',
          'Gog’s army falls on the mountains of Israel. It takes seven months to bury the dead and seven years to burn their weapons. Birds and beasts are called to a great feast. Then God promises: “Now will I bring again the captivity of Jacob... Neither will I hide my face any more from them: for I have poured out my spirit upon the house of Israel.”',
          'What does it mean to you that God promises not to hide his face any more?'),
        play('ez39-game', 'unscramble', 'Play: unscramble', { scrambleWords: ['GOG', 'MAGOG', 'WEAPONS', 'SEVEN', 'BURY', 'HAMONGOG', 'FACE', 'SPIRIT'] }),
        summary('ez-gog-summary', 'Ezekiel 38-39: The Big Picture',
          'Ezekiel sees a future attack by Gog of Magog, leading a huge coalition of nations against restored Israel. God himself defeats them with earthquake, hail, and fire, so thoroughly that it takes months to bury the dead and years to burn the weapons. The point is that all nations will know the LORD. The section ends with God’s promise to restore his people, pour out his Spirit, and never hide his face from them again.',
          'Revelation 20 echoes Gog and Magog as the final enemies of God’s people. Ezekiel and John both assure us that God wins the final battle.',
          'How does God’s final victory help you face the battles you fight today?'),
        play('ez-gog-finale', 'crossword', 'Finale: crossword — gog and magog', { crossword: CW.cw_ez_gog })
      ]
    },

    // ------------------------------------------------------------ Ezekiel 40-48
    {
      id: 'ez-temple',
      title: 'The LORD Is There',
      range: 'Ezekiel 40–48',
      color: 'brass',
      beats: [
        read('ez40-read', 40, null, 'Read Ezekiel 40 — a man with a measuring reed',
          'Twenty-five years into the exile, Ezekiel is taken in visions to a very high mountain and sees a city-like structure. A man shining like brass, holding a measuring reed, guides him: “declare all that thou seest to the house of Israel.” They measure the walls, gates, and courts of a new temple.',
          'Why might God show exiles detailed plans of a future temple?'),
        read('ez41-read', 41, null, 'Read Ezekiel 41 — the most holy place',
          'The guide measures the temple itself: the sanctuary, the side rooms, and the inner room, “the most holy place.” The walls are carved with cherubim and palm trees, each cherub with two faces, a man and a lion. There is a table of wood: “This is the table that is before the LORD.”',
          'What does the attention to detail in the temple suggest about God?'),
        read('ez42-read', 42, null, 'Read Ezekiel 42 — between holy and profane',
          'The priests’ chambers are measured, where they eat holy offerings and change their garments. Then the guide measures the outer wall on all four sides, five hundred reeds each: a square, “to make a separation between the sanctuary and the profane place.”',
          'What does it look like to keep a separation between holy and common in your life?'),
        play('ez42-game', 'wordsearch', 'Play: word search', words('Measuring the temple', ['REED', 'MEASURE', 'GATE', 'PORCH', 'CHAMBERS', 'CHERUBIM', 'PALM', 'SQUARE'])),
        read('ez43-read', 43, null, 'Read Ezekiel 43 — the glory returns',
          '“Behold, the glory of the God of Israel came from the way of the east.” His voice is like many waters, and the earth shines with his glory. Ezekiel falls on his face. The glory that left in chapter 10 fills the house again. “Son of man, the place of my throne... where I will dwell in the midst of the children of Israel for ever.”',
          'How does the return of God’s glory give hope after a long absence?'),
        play('ez43-game', 'fillblank', 'Play: fill in the blank'),
        read('ez44-read', 44, null, 'Read Ezekiel 44 — the shut gate',
          'The east gate is shut, “because the LORD, the God of Israel, hath entered in by it.” Only the prince may sit there to eat before the LORD. God gives rules for the priests: only the faithful sons of Zadok may come near, and they will teach the people the difference between holy and profane. “I am their inheritance.”',
          'What does it mean for God himself to be your inheritance?'),
        read('ez45-read', 45, null, 'Read Ezekiel 45 — just balances',
          'Land is set aside for the sanctuary, the priests, and the prince. God commands: “Let it suffice you, O princes of Israel: remove violence and spoil, and execute judgment and justice.” “Ye shall have just balances.” Feasts and offerings are restored.',
          'Where could you practice “just balances” in your dealings with others?'),
        play('ez45-game', 'unscramble', 'Play: unscramble', { scrambleWords: ['OBLATION', 'PRINCE', 'VIOLENCE', 'JUSTICE', 'BALANCES', 'EPHAH', 'BATH', 'PASSOVER'] }),
        read('ez46-read', 46, null, 'Read Ezekiel 46 — the worshipers’ path',
          'The prince and the people worship together on sabbaths and new moons. Those who come in by the north gate must leave by the south gate, and those who enter by the south must leave by the north: no one leaves the same way they came. The prince may not take the people’s land.',
          'How does meeting God change the “direction” of your life?'),
        read('ez47-read', 47, null, 'Read Ezekiel 47 — the river from the temple',
          'Water flows from under the temple threshold toward the east. Ezekiel wades in: ankle deep, knee deep, waist deep, then “a river that I could not pass over.” Wherever it flows, it brings life, even healing the Dead Sea. Trees grow on its banks, bearing fruit every month, “and the leaf thereof for medicine.” Revelation 22 echoes this river.',
          'How deep are you willing to go into the river of God’s life?'),
        play('ez47-game', 'versebuilder', 'Play: rebuild the verse'),
        read('ez48-read', 48, null, 'Read Ezekiel 48 — Jehovah-shammah',
          'The land is divided among the twelve tribes, with the holy portion in the middle. The city has twelve gates, three on each side, named for the tribes. Ezekiel’s book ends with the city’s new name: “and the name of the city from that day shall be, The LORD is there.”',
          'What would it mean for your home or life to be called “The LORD is there”?'),
        play('ez48-game', 'fillblank', 'Play: fill in the blank'),
        summary('ez-temple-summary', 'Ezekiel 40-48: The Big Picture',
          'Ezekiel’s final vision is of a restored temple, measured in great detail by a shining guide, separating holy from common. Then the high point: the glory of the LORD that departed in chapter 10 returns through the east gate and fills the temple, and God promises to dwell with his people forever. Priests are to teach holiness, princes to practice justice, and worshipers leave by a different gate than they entered. A river flows from the temple, growing deeper and bringing life wherever it goes. The city is named “The LORD is there.”',
          'Ezekiel begins with God’s glory appearing in exile and ends with God dwelling among his people forever. The whole Bible ends the same way, in Revelation 21–22.',
          'Looking back over Ezekiel, how has God shown you his presence and his power to make dead things live?'),
        play('ez-temple-finale', 'crossword', 'Finale: crossword — true', { crossword: CW.cw_ez_temple })
      ]
    }

  );
})();
