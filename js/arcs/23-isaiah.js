// js/arcs/23-isaiah.js
// Story arcs for the book of Isaiah: Isaiah's call ("Here am I; send me"), Immanuel and the child born, the branch of Jesse,
// the oracles against the nations, Hezekiah and Assyria, "Comfort ye my people", the
// servant songs and the man of sorrows, the great invitation, and new heavens and a new earth.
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
  const BOOK = 'Isaiah';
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
    cw_is_vision: [
      { word: 'SCARLET', clue: 'Though your sins be as ___', row: 2, col: 5, dir: 'down' },
      { word: 'SNOW', clue: 'They shall be as white as ___', row: 6, col: 13, dir: 'down' },
      { word: 'REASON', clue: 'Come now, and let us ___ together', row: 3, col: 8, dir: 'down' },
      { word: 'PLOWSHARES', clue: 'Swords beaten into ___', row: 6, col: 4, dir: 'across' },
      { word: 'BRANCH', clue: 'The ___ of the LORD shall be beautiful', row: 3, col: 7, dir: 'across' },
      { word: 'VINEYARD', clue: 'My wellbeloved hath one in a very fruitful hill', row: 1, col: 10, dir: 'down' },
      { word: 'GRAPES', clue: 'It brought forth wild ___', row: 2, col: 0, dir: 'across' },
      { word: 'WOE', clue: '___ unto them that call evil good', row: 0, col: 4, dir: 'down' }
    ],
    cw_is_call: [
      { word: 'UZZIAH', clue: 'In the year he died, Isaiah saw the Lord', row: 6, col: 1, dir: 'across' },
      { word: 'SERAPHIMS', clue: 'Each one had six wings (KJV)', row: 0, col: 4, dir: 'down' },
      { word: 'HOLY', clue: '___, ___, ___, is the LORD of hosts', row: 6, col: 6, dir: 'down' },
      { word: 'UNDONE', clue: 'Woe is me! for I am ___', row: 6, col: 1, dir: 'down' },
      { word: 'COAL', clue: 'A live one touched Isaiah’s lips', row: 9, col: 0, dir: 'across' },
      { word: 'SEND', clue: 'Here am I; ___ me', row: 2, col: 7, dir: 'down' },
      { word: 'IMMANUEL', clue: 'God with us', row: 3, col: 1, dir: 'across' },
      { word: 'COUNSELLOR', clue: 'Wonderful, ___, The mighty God', row: 0, col: 0, dir: 'across' }
    ],
    cw_is_jesse: [
      { word: 'ROD', clue: 'Assyria was called the ___ of mine anger', row: 4, col: 3, dir: 'down' },
      { word: 'AXE', clue: 'Shall it boast against him that heweth with it?', row: 0, col: 1, dir: 'down' },
      { word: 'REMNANT', clue: 'The ___ shall return', row: 4, col: 3, dir: 'across' },
      { word: 'JESSE', clue: 'A rod shall come out of his stem', row: 0, col: 4, dir: 'down' },
      { word: 'BRANCH', clue: 'It shall grow out of his roots', row: 1, col: 6, dir: 'down' },
      { word: 'WOLF', clue: 'It shall dwell with the lamb', row: 2, col: 0, dir: 'down' },
      { word: 'CHILD', clue: 'A little ___ shall lead them', row: 6, col: 5, dir: 'across' },
      { word: 'WELLS', clue: 'Draw water out of the ___ of salvation', row: 2, col: 0, dir: 'across' }
    ],
    cw_is_nations1: [
      { word: 'BURDEN', clue: 'Isaiah’s word for these oracles', row: 4, col: 0, dir: 'down' },
      { word: 'BABYLON', clue: 'The glory of kingdoms, to be overthrown', row: 4, col: 0, dir: 'across' },
      { word: 'LUCIFER', clue: 'How art thou fallen, O ___, son of the morning', row: 0, col: 0, dir: 'across' },
      { word: 'MOAB', clue: 'Isaiah’s heart cried out for it', row: 4, col: 9, dir: 'across' },
      { word: 'MERCY', clue: 'In ___ shall the throne be established', row: 4, col: 9, dir: 'down' },
      { word: 'DAMASCUS', clue: 'It shall be a ruinous heap', row: 7, col: 4, dir: 'across' },
      { word: 'MAKER', clue: 'In that day shall a man look to his ___', row: 6, col: 7, dir: 'down' },
      { word: 'ETHIOPIA', clue: 'A land shadowing with wings, beyond its rivers', row: 0, col: 5, dir: 'down' }
    ],
    cw_is_nations2: [
      { word: 'EGYPT', clue: 'Blessed be ___ my people', row: 0, col: 9, dir: 'down' },
      { word: 'HIGHWAY', clue: 'There shall be one out of Egypt to Assyria', row: 7, col: 3, dir: 'across' },
      { word: 'BAREFOOT', clue: 'Isaiah walked naked and ___ three years', row: 4, col: 2, dir: 'across' },
      { word: 'WATCHMAN', clue: '___, what of the night?', row: 3, col: 3, dir: 'down' },
      { word: 'VISION', clue: 'The burden of the valley of ___', row: 0, col: 7, dir: 'down' },
      { word: 'ELIAKIM', clue: 'He was given the key of the house of David', row: 9, col: 0, dir: 'across' },
      { word: 'KEY', clue: 'He shall open, and none shall shut', row: 8, col: 0, dir: 'down' },
      { word: 'TYRE', clue: 'The crowning city, whose merchants are princes', row: 1, col: 5, dir: 'down' }
    ],
    cw_is_perfectpeace: [
      { word: 'EMPTY', clue: 'The LORD maketh the earth ___', row: 8, col: 2, dir: 'across' },
      { word: 'COVENANT', clue: 'They have broken the everlasting ___', row: 1, col: 5, dir: 'down' },
      { word: 'FEAST', clue: 'A ___ of fat things for all people', row: 0, col: 1, dir: 'down' },
      { word: 'SWALLOW', clue: 'He will ___ up death in victory', row: 2, col: 8, dir: 'down' },
      { word: 'TEARS', clue: 'The Lord GOD will wipe away ___', row: 7, col: 2, dir: 'down' },
      { word: 'PERFECT', clue: 'Thou wilt keep him in ___ peace', row: 1, col: 0, dir: 'across' },
      { word: 'STAYED', clue: 'Whose mind is ___ on thee', row: 2, col: 11, dir: 'down' },
      { word: 'LEVIATHAN', clue: 'The piercing serpent God will punish', row: 4, col: 4, dir: 'across' }
    ],
    cw_is_woes: [
      { word: 'PRECEPT', clue: '___ upon precept; line upon line', row: 3, col: 7, dir: 'down' },
      { word: 'TRIED', clue: 'A ___ stone, a precious corner stone', row: 2, col: 9, dir: 'down' },
      { word: 'MOUTH', clue: 'They draw near me with their ___', row: 3, col: 0, dir: 'down' },
      { word: 'RETURNING', clue: 'In ___ and rest shall ye be saved', row: 4, col: 3, dir: 'across' },
      { word: 'QUIETNESS', clue: 'In ___ and in confidence shall be your strength', row: 1, col: 4, dir: 'down' },
      { word: 'WAY', clue: 'This is the ___, walk ye in it', row: 0, col: 6, dir: 'down' },
      { word: 'HORSES', clue: 'Woe to them that stay on them', row: 7, col: 0, dir: 'across' },
      { word: 'BEAUTY', clue: 'Thine eyes shall see the king in his ___', row: 2, col: 1, dir: 'across' }
    ],
    cw_is_highway: [
      { word: 'EDOM', clue: 'Isaiah 34 pictures its desolation', row: 5, col: 7, dir: 'down' },
      { word: 'SCROLL', clue: 'The heavens shall be rolled together as one', row: 0, col: 6, dir: 'down' },
      { word: 'BOOK', clue: 'Seek ye out of the ___ of the LORD', row: 2, col: 3, dir: 'down' },
      { word: 'ROSE', clue: 'The desert shall blossom as the ___', row: 0, col: 4, dir: 'across' },
      { word: 'WEAK', clue: 'Strengthen ye the ___ hands', row: 5, col: 0, dir: 'across' },
      { word: 'LEAP', clue: 'Then shall the lame man ___ as an hart', row: 5, col: 6, dir: 'across' },
      { word: 'HIGHWAY', clue: 'It shall be called The way of holiness', row: 1, col: 0, dir: 'down' },
      { word: 'SORROW', clue: '___ and sighing shall flee away', row: 3, col: 2, dir: 'across' }
    ],
    cw_is_hezekiah: [
      { word: 'RABSHAKEH', clue: 'Assyria’s commander who mocked at the wall', row: 5, col: 1, dir: 'across' },
      { word: 'REED', clue: 'Egypt was called a broken one', row: 10, col: 2, dir: 'across' },
      { word: 'LETTER', clue: 'Hezekiah spread it before the LORD', row: 0, col: 1, dir: 'down' },
      { word: 'ALONE', clue: 'Thou art the God, even thou ___', row: 0, col: 0, dir: 'across' },
      { word: 'ANGEL', clue: 'It smote the camp of the Assyrians', row: 7, col: 3, dir: 'down' },
      { word: 'TEARS', clue: 'I have seen thy ___', row: 2, col: 1, dir: 'across' },
      { word: 'FIFTEEN', clue: 'Years added to Hezekiah’s life', row: 1, col: 8, dir: 'down' },
      { word: 'BABYLON', clue: 'Its envoys saw Hezekiah’s treasures', row: 7, col: 2, dir: 'across' }
    ],
    cw_is_comfort: [
      { word: 'COMFORT', clue: '___ ye, ___ ye my people', row: 3, col: 6, dir: 'down' },
      { word: 'GRASS', clue: 'All flesh is ___', row: 0, col: 1, dir: 'down' },
      { word: 'EAGLES', clue: 'They shall mount up with wings as ___', row: 5, col: 9, dir: 'down' },
      { word: 'DISMAYED', clue: 'Be not ___; for I am thy God', row: 5, col: 3, dir: 'across' },
      { word: 'REED', clue: 'A bruised ___ shall he not break', row: 2, col: 10, dir: 'down' },
      { word: 'WATERS', clue: 'When thou passest through the ___', row: 2, col: 0, dir: 'across' },
      { word: 'NEW', clue: 'Behold, I will do a ___ thing', row: 9, col: 8, dir: 'across' },
      { word: 'RESIDUE', clue: 'Of the ___ he maketh a god', row: 2, col: 4, dir: 'down' }
    ],
    cw_is_cyrus: [
      { word: 'CYRUS', clue: 'God called him his anointed', row: 3, col: 4, dir: 'down' },
      { word: 'POTTER', clue: 'Shall the clay say to him, What makest thou?', row: 2, col: 9, dir: 'down' },
      { word: 'KNEE', clue: 'Unto me every ___ shall bow', row: 5, col: 6, dir: 'down' },
      { word: 'BEL', clue: 'He boweth down', row: 8, col: 5, dir: 'across' },
      { word: 'NEBO', clue: 'He stoopeth with Bel', row: 3, col: 6, dir: 'across' },
      { word: 'CARRY', clue: 'Even to hoar hairs will I ___ you', row: 4, col: 0, dir: 'across' },
      { word: 'FURNACE', clue: 'I have chosen thee in the ___ of affliction', row: 6, col: 3, dir: 'across' },
      { word: 'RIVER', clue: 'Then had thy peace been as a ___', row: 0, col: 2, dir: 'down' }
    ],
    cw_is_servant: [
      { word: 'GENTILES', clue: 'The servant is a light to the ___', row: 4, col: 3, dir: 'across' },
      { word: 'PALMS', clue: 'Graven upon the ___ of my hands', row: 6, col: 0, dir: 'across' },
      { word: 'SMITERS', clue: 'I gave my back to the ___', row: 0, col: 4, dir: 'down' },
      { word: 'FLINT', clue: 'I set my face like a ___', row: 3, col: 8, dir: 'down' },
      { word: 'FEET', clue: 'How beautiful are the ___ of him that bringeth good tidings', row: 7, col: 5, dir: 'across' },
      { word: 'SORROWS', clue: 'A man of ___', row: 0, col: 4, dir: 'across' },
      { word: 'STRIPES', clue: 'With his ___ we are healed', row: 2, col: 1, dir: 'across' },
      { word: 'LAMB', clue: 'He is brought as a ___ to the slaughter', row: 5, col: 1, dir: 'down' }
    ],
    cw_is_invitation: [
      { word: 'ENLARGE', clue: '___ the place of thy tent', row: 5, col: 5, dir: 'across' },
      { word: 'KINDNESS', clue: 'My ___ shall not depart from thee', row: 3, col: 6, dir: 'down' },
      { word: 'THIRSTETH', clue: 'Ho, every one that ___', row: 8, col: 0, dir: 'across' },
      { word: 'VOID', clue: 'My word shall not return unto me ___', row: 7, col: 9, dir: 'across' },
      { word: 'PRAYER', clue: 'An house of ___ for all people', row: 0, col: 9, dir: 'down' },
      { word: 'CONTRITE', clue: 'With him that is of a ___ and humble spirit', row: 3, col: 2, dir: 'down' },
      { word: 'DELIGHT', clue: 'Call the sabbath a ___', row: 4, col: 11, dir: 'down' },
      { word: 'SHORTENED', clue: 'The LORD’s hand is not ___', row: 4, col: 0, dir: 'down' }
    ],
    cw_is_newearth: [
      { word: 'SHINE', clue: 'Arise, ___; for thy light is come', row: 1, col: 9, dir: 'down' },
      { word: 'ASHES', clue: 'Beauty for ___', row: 5, col: 12, dir: 'down' },
      { word: 'MOURNING', clue: 'The oil of joy for ___', row: 4, col: 0, dir: 'across' },
      { word: 'HEPHZIBAH', clue: 'My delight is in her', row: 7, col: 4, dir: 'across' },
      { word: 'AFFLICTED', clue: 'In all their affliction he was ___', row: 0, col: 5, dir: 'down' },
      { word: 'CLAY', clue: 'We are the ___, and thou our potter', row: 0, col: 13, dir: 'down' },
      { word: 'NEW', clue: 'I create ___ heavens and a ___ earth', row: 4, col: 9, dir: 'across' },
      { word: 'FOOTSTOOL', clue: 'The earth is my ___', row: 1, col: 5, dir: 'across' }
    ]
  };

  STORY_ARCS.push(

    // ------------------------------------------------------------ Isaiah 1-5
    {
      id: 'is-vision',
      title: 'Come Now, and Let Us Reason Together',
      range: 'Isaiah 1–5',
      color: 'brass',
      beats: [
        read('is1-read', 1, null, 'Read Isaiah 1 — though your sins be as scarlet',
          'Isaiah’s vision begins with God calling heaven and earth as witnesses: “I have nourished and brought up children, and they have rebelled against me.” Their worship is empty while their hands are full of blood. “Learn to do well; seek judgment, relieve the oppressed.” Then the invitation: “Come now, and let us reason together... though your sins be as scarlet, they shall be as white as snow.”',
          'What does God’s invitation to “reason together” mean for something you feel stained by?'),
        play('is1-game', 'fillblank', 'Play: fill in the blank'),
        read('is2-read', 2, null, 'Read Isaiah 2 — swords into plowshares',
          'Isaiah sees a future day when the mountain of the LORD’s house is raised up and all nations stream to it to learn his ways. “They shall beat their swords into plowshares, and their spears into pruninghooks: nation shall not lift up sword against nation.” But now, Judah is full of idols and pride, and the day of the LORD will humble every proud thing.',
          'What would it look like to beat a “sword” in your life into something that builds?'),
        play('is2-game', 'wordsearch', 'Play: word search', words('Swords into plowshares', ['MOUNTAIN', 'NATIONS', 'SWORDS', 'PLOWSHARES', 'SPEARS', 'PRUNINGHOOKS', 'IDOLS', 'LOFTY'])),
        read('is3-read', 3, null, 'Read Isaiah 3 — judgment on Jerusalem’s leaders',
          'God will remove the leaders Judah depends on, and children will rule. The rulers have crushed God’s people and ground the faces of the poor. The proud daughters of Zion, with their jewelry and fine clothes, will be humbled. Yet, “Say ye to the righteous, that it shall be well with him.”',
          'How do leaders’ choices affect the poor, and what does God think about that?'),
        read('is4-read', 4, null, 'Read Isaiah 4 — the branch of the LORD',
          'After judgment comes hope: “In that day shall the branch of the LORD be beautiful and glorious.” Those left in Zion will be called holy, washed clean. Over Mount Zion God will create a cloud by day and fire by night, like in the wilderness, a shelter from the heat and the storm.',
          'What does it mean to you that God promises shelter after cleansing?'),
        read('is5-read', 5, null, 'Read Isaiah 5 — the song of the vineyard',
          'Isaiah sings about a vineyard on a fruitful hill. The owner did everything for it, but it grew wild grapes. The vineyard is Israel: “he looked for judgment, but behold oppression; for righteousness, but behold a cry.” Woes follow, including “Woe unto them that call evil good, and good evil.”',
          'Where do you see people today “calling evil good, and good evil”?'),
        play('is5-game', 'unscramble', 'Play: unscramble', { scrambleWords: ['VINEYARD', 'FRUITFUL', 'GRAPES', 'WILD', 'HEDGE', 'JUDGMENT', 'OPPRESSION', 'WOE'] }),
        summary('is-vision-summary', 'Isaiah 1-5: The Big Picture',
          'Isaiah opens with God’s lawsuit against Judah: rebellious children whose worship is empty because their hands are full of injustice. Yet God invites them to come and be washed white as snow. Isaiah sees a future when all nations come to God’s mountain and turn swords into plowshares, but for now judgment is coming on Jerusalem’s proud leaders and wealthy women. After judgment, the Branch of the LORD will be glorious. The song of the vineyard shows God’s grief over a people who yielded wild grapes.',
          'Isaiah holds together sharp judgment and stunning hope. God’s heart is to cleanse and restore, not just to condemn, and his warnings are themselves an invitation to come home.',
          'Where do you need to hear both God’s honest warning and his gracious invitation?'),
        play('is-vision-finale', 'crossword', 'Finale: crossword — come now, and let us reason together', { crossword: CW.cw_is_vision })
      ]
    },

    // ------------------------------------------------------------ Isaiah 6-9
    {
      id: 'is-call',
      title: 'Here Am I; Send Me',
      range: 'Isaiah 6–9',
      color: 'brass',
      beats: [
        read('is6-read', 6, null, 'Read Isaiah 6 — holy, holy, holy',
          '“In the year that king Uzziah died I saw also the Lord sitting upon a throne, high and lifted up.” Seraphim cry, “Holy, holy, holy, is the LORD of hosts: the whole earth is full of his glory.” Isaiah cries, “Woe is me! for I am undone.” A coal touches his lips: his sin is purged. Then God asks, “Whom shall I send?” and Isaiah answers, “Here am I; send me.”',
          'How might seeing God’s holiness change how you respond to his call?'),
        play('is6-game', 'versebuilder', 'Play: rebuild the verse'),
        read('is7-read', 7, null, 'Read Isaiah 7 — Immanuel',
          'Syria and Israel threaten King Ahaz, and his heart shakes “as the trees of the wood are moved with the wind.” Isaiah tells him, “Take heed, and be quiet; fear not.” Ahaz refuses to ask for a sign, so God gives one anyway: “Behold, a virgin shall conceive, and bear a son, and shall call his name Immanuel,” God with us. Matthew sees it fulfilled in Jesus.',
          'What does it mean to you that God’s answer to fear is “God with us”?'),
        play('is7-game', 'fillblank', 'Play: fill in the blank'),
        read('is8-read', 8, null, 'Read Isaiah 8 — sanctify the LORD of hosts',
          'Isaiah’s son is given a long name meaning that plunder is coming quickly, and Assyria will sweep over the land like a flood. God tells Isaiah not to fear what the people fear: “Sanctify the LORD of hosts himself; and let him be your fear.” When people consult mediums, he says, go “To the law and to the testimony.”',
          'What are people around you afraid of, and what would it mean to fear God instead?'),
        read('is9-read', 9, null, 'Read Isaiah 9 — unto us a child is born',
          '“The people that walked in darkness have seen a great light.” Galilee, the first area struck by Assyria, will see the light first. “For unto us a child is born, unto us a son is given: and the government shall be upon his shoulder: and his name shall be called Wonderful, Counsellor, The mighty God, The everlasting Father, The Prince of Peace.” His kingdom will never end.',
          'Which name of this promised child means the most to you right now?'),
        play('is9-game', 'wordsearch', 'Play: word search', words('Unto us a child', ['DARKNESS', 'LIGHT', 'CHILD', 'WONDERFUL', 'COUNSELLOR', 'MIGHTY', 'PRINCE', 'PEACE'])),
        summary('is-call-summary', 'Isaiah 6-9: The Big Picture',
          'In the year King Uzziah dies, Isaiah sees the LORD on his throne and hears the seraphim crying, “Holy, holy, holy.” Undone by his sin, he is cleansed by a coal from the altar and answers God’s call: “Here am I; send me.” When Ahaz trembles before his enemies, God promises a sign: a virgin will bear a son named Immanuel. Assyria is coming like a flood, but God’s people should fear him alone. And in the darkness, a great light: a child is born whose name is Wonderful, Counsellor, the mighty God, the Prince of Peace.',
          'These chapters are some of the clearest promises of the Messiah in the Old Testament, read at Christmas around the world.',
          'How do Isaiah 7 and 9 deepen the way you think about Jesus’ birth?'),
        play('is-call-finale', 'crossword', 'Finale: crossword — here am i; send me', { crossword: CW.cw_is_call })
      ]
    },

    // ------------------------------------------------------------ Isaiah 10-12
    {
      id: 'is-jesse',
      title: 'A Rod Out of the Stem of Jesse',
      range: 'Isaiah 10–12',
      color: 'brass',
      beats: [
        read('is10-read', 10, null, 'Read Isaiah 10 — Assyria, the rod of God’s anger',
          'God uses Assyria as “the rod of mine anger” to discipline his people, but Assyria thinks it is acting by its own strength. “Shall the axe boast itself against him that heweth therewith?” God will judge proud Assyria, and “the remnant shall return,” those who “stay upon the LORD, the Holy One of Israel, in truth.”',
          'How does it help to know that even powerful nations are tools in God’s hand?'),
        read('is11-read', 11, null, 'Read Isaiah 11 — the wolf and the lamb',
          '“There shall come forth a rod out of the stem of Jesse, and a Branch shall grow out of his roots.” The Spirit of the LORD will rest on him, and he will judge the poor with righteousness. In his kingdom “The wolf also shall dwell with the lamb... and a little child shall lead them.” “The earth shall be full of the knowledge of the LORD, as the waters cover the sea.”',
          'What part of this picture of God’s coming kingdom do you most long for?'),
        play('is11-game', 'fillblank', 'Play: fill in the blank'),
        read('is12-read', 12, null, 'Read Isaiah 12 — wells of salvation',
          'A short song of praise for that day: “O LORD, I will praise thee: though thou wast angry with me, thine anger is turned away, and thou comfortedst me. Behold, God is my salvation; I will trust, and not be afraid.” “Therefore with joy shall ye draw water out of the wells of salvation.”',
          'How could you “draw water with joy” from God’s salvation today?'),
        play('is12-game', 'versebuilder', 'Play: rebuild the verse'),
        summary('is-jesse-summary', 'Isaiah 10-12: The Big Picture',
          'God uses proud Assyria to discipline Israel, but will judge Assyria for its arrogance, and a faithful remnant will return. Then Isaiah sees a shoot growing from the stump of Jesse, David’s family tree: a King filled with the Spirit who judges the poor fairly and brings a kingdom where wolves live with lambs and the whole earth is full of the knowledge of the LORD. Chapter 12 responds with a song of salvation, trust, and joy.',
          'Isaiah 11 pictures the Messiah’s reign restoring not just people but all creation. It is one of the Bible’s most beautiful visions of peace.',
          'How does this vision of the future change how you live today?'),
        play('is-jesse-finale', 'crossword', 'Finale: crossword — a rod out of the stem of jesse', { crossword: CW.cw_is_jesse })
      ]
    },

    // ------------------------------------------------------------ Isaiah 13-18
    {
      id: 'is-nations1',
      title: 'The LORD of All Nations',
      range: 'Isaiah 13–18',
      color: 'brass',
      beats: [
        read('is13-read', 13, null, 'Read Isaiah 13 — the burden of Babylon',
          'Isaiah begins a series of “burdens,” messages about the nations. First, Babylon. God musters an army for the day of the LORD, when the stars will not give their light. Babylon, “the glory of kingdoms,” will be overthrown like Sodom and Gomorrah and become a home for wild animals. No empire is too great for God to judge.',
          'What empires or powers in today’s world seem untouchable? How does Isaiah see them?'),
        read('is14-read', 14, null, 'Read Isaiah 14 — how art thou fallen',
          'Israel will one day taunt the fallen king of Babylon: “How art thou fallen from heaven, O Lucifer, son of the morning!” He said, “I will ascend into heaven... I will be like the most High,” but he is brought down to the pit. Many readers have also seen in this the pride and fall of Satan. Then God promises to break Assyria and Philistia.',
          'Where do you see the danger of wanting to “be like the most High”?'),
        play('is14-game', 'unscramble', 'Play: unscramble', { scrambleWords: ['BABYLON', 'LUCIFER', 'MORNING', 'ASCEND', 'THRONE', 'PIT', 'ASSYRIAN', 'PALESTINA'] }),
        read('is15-read', 15, null, 'Read Isaiah 15 — weeping for Moab',
          'The burden of Moab describes cities destroyed overnight and people weeping in sackcloth. Surprisingly, Isaiah grieves with them: “My heart shall cry out for Moab.” God judges nations, but he does not take pleasure in their suffering, and neither should his people.',
          'How can you hold justice and compassion together toward people who oppose you?'),
        read('is16-read', 16, null, 'Read Isaiah 16 — a throne established in mercy',
          'Moab is urged to shelter Judah’s refugees, and Isaiah sees a coming king: “in mercy shall the throne be established: and he shall sit upon it in truth in the tabernacle of David.” But Moab’s pride leads to its fall, and Isaiah weeps again: “my bowels shall sound like an harp for Moab.”',
          'Who are the refugees or outcasts that God might be asking you to shelter?'),
        read('is17-read', 17, null, 'Read Isaiah 17 — the burden of Damascus',
          'Damascus, Syria’s capital, will become a ruinous heap, and Israel, its ally, will be stripped like an olive tree after harvest. Why? “Because thou hast forgotten the God of thy salvation, and hast not been mindful of the rock of thy strength.” In that day people will look to their Maker instead of their altars.',
          'What happens when we forget “the rock of our strength”?'),
        play('is17-game', 'wordsearch', 'Play: word search', words('Damascus and Israel', ['DAMASCUS', 'HEAP', 'GLEANING', 'OLIVE', 'MAKER', 'ALTARS', 'FORGOTTEN', 'ROCK'])),
        read('is18-read', 18, null, 'Read Isaiah 18 — a land beyond Ethiopia',
          'Isaiah speaks to a distant, powerful nation beyond the rivers of Ethiopia, sending ambassadors by sea. God says he will quietly watch from his dwelling place, like heat on a sunny day, and act at the right moment. In the end, that far-off nation will bring a present to the LORD of hosts at Mount Zion.',
          'How does God’s patient timing encourage you when you want him to act now?'),
        summary('is-nations1-summary', 'Isaiah 13-18: The Big Picture',
          'Isaiah delivers oracles, called burdens, against the nations. Babylon, the glory of kingdoms, will fall, and its proud king, pictured as the morning star who wanted to be like the Most High, will be brought down to the grave. Moab will be ruined, yet Isaiah weeps for it and sees a merciful throne in David’s house. Damascus and Israel will fall because they forgot the God of their salvation. Even a distant, powerful nation beyond Ethiopia will one day bring gifts to Zion.',
          'These chapters declare that God is not just Israel’s God but the LORD of all nations. Every empire is accountable to him, and every nation is invited to worship him.',
          'How does knowing God rules over all nations shape how you read the news?'),
        play('is-nations1-finale', 'crossword', 'Finale: crossword — the lord of all nations', { crossword: CW.cw_is_nations1 })
      ]
    },

    // ------------------------------------------------------------ Isaiah 19-23
    {
      id: 'is-nations2',
      title: 'Blessed Be Egypt My People',
      range: 'Isaiah 19–23',
      color: 'brass',
      beats: [
        read('is19-read', 19, null, 'Read Isaiah 19 — Egypt, my people',
          'God comes to Egypt riding on a swift cloud; its idols tremble, the Nile dries, and its wise counselors become fools. But then a surprise: Egypt will cry to the LORD, and he will send a savior and heal them. There will be a highway from Egypt to Assyria, and God will say, “Blessed be Egypt my people, and Assyria the work of my hands, and Israel mine inheritance.”',
          'What does it tell you about God that he calls former enemies “my people”?'),
        play('is19-game', 'fillblank', 'Play: fill in the blank'),
        read('is20-read', 20, null, 'Read Isaiah 20 — a three-year sign',
          'God tells Isaiah to walk barefoot and stripped for three years as a sign: Egypt and Ethiopia, the allies Judah was counting on, will be led away captive by Assyria the same way. Those who trusted in them will ask, “how shall we escape?” Trust in human allies instead of God leads to shame.',
          'Who or what are you tempted to rely on instead of God?'),
        read('is21-read', 21, null, 'Read Isaiah 21 — watchman, what of the night?',
          'Isaiah sees a vision so terrible it makes him tremble: “Babylon is fallen, is fallen.” Then a voice calls from Edom: “Watchman, what of the night? Watchman, what of the night?” The watchman answers, “The morning cometh, and also the night.” History has both: light and dark, judgment and hope.',
          'In what “night” are you asking the watchman when morning will come?'),
        play('is21-game', 'wordsearch', 'Play: word search', words('Watchman', ['VISION', 'BABYLON', 'FALLEN', 'WATCHMAN', 'NIGHT', 'MORNING', 'DUMAH', 'ARABIA'])),
        read('is22-read', 22, null, 'Read Isaiah 22 — the valley of vision',
          'Jerusalem prepares for siege: counting houses, storing water, fortifying walls, “But ye have not looked unto the maker thereof.” Instead of repenting, people say, “let us eat and drink; for to morrow we shall die.” God removes the proud steward Shebna and gives Eliakim “the key of the house of David,” words Jesus later applies to himself.',
          'Where are you preparing for trouble without looking to God?'),
        read('is23-read', 23, null, 'Read Isaiah 23 — the burden of Tyre',
          'Tyre, the great sea trading city, “whose merchants are princes,” will be laid waste, and the ships of Tarshish will howl. The LORD of hosts “hath purposed it, to stain the pride of all glory.” Yet after seventy years Tyre’s wealth will one day be “holiness to the LORD.” Even commerce can belong to God.',
          'How could your work and money become “holiness to the LORD”?'),
        play('is23-game', 'unscramble', 'Play: unscramble', { scrambleWords: ['TYRE', 'ZIDON', 'TARSHISH', 'MERCHANTS', 'PRINCES', 'HOWL', 'PRIDE', 'HOLINESS'] }),
        summary('is-nations2-summary', 'Isaiah 19-23: The Big Picture',
          'The oracles continue. Egypt will be humbled, its wisdom confounded, yet it will turn to the LORD, and God will bless Egypt and Assyria alongside Israel. Isaiah walks barefoot as a sign that trusting Egypt and Ethiopia is foolish. Babylon will fall, and a watchman calls that morning and night are both coming. Jerusalem prepares for siege without looking to God, and the proud steward is replaced by Eliakim, given the key of David. Finally, the merchant city of Tyre is brought low, but its wealth will one day be holy to the LORD.',
          'Isaiah 19 is one of the most surprising passages in the Old Testament: God calling Egypt and Assyria, Israel’s old enemies, his people.',
          'Who might God be calling into his family that you have not expected?'),
        play('is-nations2-finale', 'crossword', 'Finale: crossword — blessed be egypt my people', { crossword: CW.cw_is_nations2 })
      ]
    },

    // ------------------------------------------------------------ Isaiah 24-27
    {
      id: 'is-perfectpeace',
      title: 'Perfect Peace',
      range: 'Isaiah 24–27',
      color: 'brass',
      beats: [
        read('is24-read', 24, null, 'Read Isaiah 24 — the earth made empty',
          'Isaiah now sees judgment on the whole earth: it is emptied, mourns, and fades, because people “have transgressed the laws, changed the ordinance, broken the everlasting covenant.” Yet from the ends of the earth songs are heard, “glory to the righteous,” and in the end “the LORD of hosts shall reign in mount Zion.”',
          'How do you keep praising God when the world seems to be falling apart?'),
        read('is25-read', 25, null, 'Read Isaiah 25 — he will swallow up death',
          'Isaiah praises God for his faithfulness. On God’s mountain he will make a feast for all peoples. “He will swallow up death in victory; and the Lord GOD will wipe away tears from off all faces.” People will say, “Lo, this is our God; we have waited for him, and he will save us.” Paul and Revelation both quote this hope.',
          'Whose tears do you long for God to wipe away?'),
        play('is25-game', 'wordsearch', 'Play: word search', words('A feast for all peoples', ['FEAST', 'WINES', 'MOUNTAIN', 'VAIL', 'SWALLOW', 'DEATH', 'TEARS', 'WAITED'])),
        read('is26-read', 26, null, 'Read Isaiah 26 — perfect peace',
          'A song for the land of Judah: “Thou wilt keep him in perfect peace, whose mind is stayed on thee: because he trusteth in thee. Trust ye in the LORD for ever: for in the LORD JEHOVAH is everlasting strength.” In the night the soul longs for God. And then a promise: “Thy dead men shall live... Awake and sing, ye that dwell in dust.”',
          'What would it mean for your mind to be “stayed” on God today?'),
        play('is26-game', 'fillblank', 'Play: fill in the blank'),
        read('is27-read', 27, null, 'Read Isaiah 27 — a vineyard of red wine',
          'In that day God will slay leviathan, the dragon in the sea. Then Isaiah sings a new vineyard song, unlike chapter 5: “I the LORD do keep it; I will water it every moment.” Israel will blossom and fill the world with fruit. A great trumpet will sound and the scattered will come home to worship.',
          'How does God’s care for his vineyard, “every moment,” encourage you?'),
        summary('is-perfectpeace-summary', 'Isaiah 24-27: The Big Picture',
          'These chapters, sometimes called Isaiah’s apocalypse, look beyond individual nations to the whole world. The earth is judged for breaking God’s covenant, yet songs of glory rise from its ends. God will prepare a great feast on his mountain, swallow up death forever, and wipe away every tear. Those who trust him will be kept in perfect peace, and the dead will rise. God will defeat leviathan and lovingly tend his vineyard, gathering his scattered people home with a great trumpet.',
          'Isaiah 25 and 26 are among the brightest promises of resurrection in the Old Testament. Death itself will be swallowed up.',
          'How does the promise of resurrection change the way you face death and loss?'),
        play('is-perfectpeace-finale', 'crossword', 'Finale: crossword — perfect peace', { crossword: CW.cw_is_perfectpeace })
      ]
    },

    // ------------------------------------------------------------ Isaiah 28-33
    {
      id: 'is-woes',
      title: 'In Returning and Rest',
      range: 'Isaiah 28–33',
      color: 'brass',
      beats: [
        read('is28-read', 28, null, 'Read Isaiah 28 — line upon line',
          'Israel’s leaders are drunk and mock Isaiah’s teaching as childish: “precept upon precept; line upon line.” They think they have made a deal with death. But God says, “Behold, I lay in Zion for a foundation a stone, a tried stone, a precious corner stone, a sure foundation: he that believeth shall not make haste.” Peter applies this to Jesus.',
          'What are you building your life on, and how sure is it?'),
        play('is28-game', 'unscramble', 'Play: unscramble', { scrambleWords: ['DRUNKARDS', 'PRECEPT', 'LINE', 'COVENANT', 'DEATH', 'STONE', 'CORNER', 'FOUNDATION'] }),
        read('is29-read', 29, null, 'Read Isaiah 29 — near with their mouth',
          'Jerusalem will be humbled, yet her enemies will vanish like a dream. God says, “this people draw near me with their mouth, and with their lips do honour me, but have removed their heart far from me.” Jesus quotes this. Yet the deaf will hear, the blind will see, and “the meek also shall increase their joy in the LORD.”',
          'Where might your words to God be ahead of your heart?'),
        read('is30-read', 30, null, 'Read Isaiah 30 — in returning and rest',
          'Judah runs to Egypt for help instead of God. God says, “In returning and rest shall ye be saved; in quietness and in confidence shall be your strength: and ye would not.” Yet “the LORD wait, that he may be gracious unto you.” And he promises guidance: “thine ears shall hear a word behind thee, saying, This is the way, walk ye in it.”',
          'What would “returning and rest” look like for you this week?'),
        play('is30-game', 'versebuilder', 'Play: rebuild the verse'),
        read('is31-read', 31, null, 'Read Isaiah 31 — woe to them that go down to Egypt',
          '“Woe to them that go down to Egypt for help; and stay on horses.” Egyptians are men, not God, and their horses are flesh, not spirit. God will defend Jerusalem like a lion over its prey and “as birds flying.” “Turn ye unto him from whom the children of Israel have deeply revolted.”',
          'What “horses” are you trusting instead of the Holy One?'),
        read('is32-read', 32, null, 'Read Isaiah 32 — a king shall reign in righteousness',
          '“Behold, a king shall reign in righteousness.” He will be like a shelter from the wind and “as the shadow of a great rock in a weary land.” Isaiah warns careless, complacent women that trouble is coming, until the Spirit is poured out from on high, and “the work of righteousness shall be peace.”',
          'Where do you need God to be the “shadow of a great rock in a weary land”?'),
        play('is32-game', 'wordsearch', 'Play: word search', words('A king in righteousness', ['KING', 'RIGHTEOUSNESS', 'HIDING', 'WIND', 'COVERT', 'SHADOW', 'ROCK', 'WEARY'])),
        read('is33-read', 33, null, 'Read Isaiah 33 — the LORD is our king',
          'A treacherous enemy is judged. “O LORD, be gracious unto us; we have waited for thee.” Who can live with God’s consuming fire? The one who walks righteously and refuses bribes. “Thine eyes shall see the king in his beauty.” “For the LORD is our judge, the LORD is our lawgiver, the LORD is our king; he will save us.”',
          'What does it mean to you that the LORD is judge, lawgiver, and king all at once?'),
        play('is33-game', 'fillblank', 'Play: fill in the blank'),
        summary('is-woes-summary', 'Isaiah 28-33: The Big Picture',
          'Isaiah pronounces woes on leaders who mock God’s word, trust in deals with death, honor God with words but not hearts, and run to Egypt for help instead of resting in God. Yet throughout, God promises a tested cornerstone in Zion, healing for the deaf and blind, a gracious God who waits to show mercy, a voice that says this is the way, a righteous King who is a shelter in a weary land, and a day when his people will see the King in his beauty.',
          'God’s offer runs through these warnings: in returning and rest shall ye be saved. The tragedy is the phrase that follows: and ye would not.',
          'What would change if you accepted God’s offer of quietness and trust?'),
        play('is-woes-finale', 'crossword', 'Finale: crossword — in returning and rest', { crossword: CW.cw_is_woes })
      ]
    },

    // ------------------------------------------------------------ Isaiah 34-35
    {
      id: 'is-highway',
      title: 'The Desert Shall Blossom',
      range: 'Isaiah 34–35',
      color: 'brass',
      beats: [
        read('is34-read', 34, null, 'Read Isaiah 34 — the day of the LORD’s vengeance',
          'Isaiah calls the nations to listen: God’s anger is against all who oppose him, and Edom stands for them. The heavens roll up like a scroll, and Edom becomes a wasteland of thorns and wild animals. “Seek ye out of the book of the LORD, and read”: God’s word will come true.',
          'How does knowing God will one day set everything right affect you today?'),
        read('is35-read', 35, null, 'Read Isaiah 35 — the way of holiness',
          'After judgment, beauty: “The wilderness and the solitary place shall be glad for them; and the desert shall rejoice, and blossom as the rose.” “Strengthen ye the weak hands.” “Say to them that are of a fearful heart, Be strong, fear not.” The blind see, the lame leap, and a highway called “The way of holiness” leads the redeemed home with singing.',
          'Who could you encourage this week with “Be strong, fear not”?'),
        play('is35-game', 'wordsearch', 'Play: word search', words('The way of holiness', ['WILDERNESS', 'DESERT', 'ROSE', 'BLIND', 'LAME', 'HIGHWAY', 'HOLINESS', 'REDEEMED'])),
        summary('is-highway-summary', 'Isaiah 34-35: The Big Picture',
          'Isaiah 34 describes God’s final judgment on all nations hostile to him, pictured by Edom becoming a desolate wasteland, and assures readers that every word of God’s book will be fulfilled. Isaiah 35 answers with a burst of hope: the desert blossoms, the weak are strengthened, the fearful are told not to fear, the blind see and the lame leap, and a highway of holiness carries the redeemed home to Zion with everlasting joy.',
          'When John the Baptist asked if Jesus was the one, Jesus pointed to Isaiah 35: the blind see and the lame walk. The highway home had already begun to open in him.',
          'Where in your life do you need the desert to blossom?'),
        play('is-highway-finale', 'crossword', 'Finale: crossword — the desert shall blossom', { crossword: CW.cw_is_highway })
      ]
    },

    // ------------------------------------------------------------ Isaiah 36-39
    {
      id: 'is-hezekiah',
      title: 'Hezekiah & the Assyrians',
      range: 'Isaiah 36–39',
      color: 'brass',
      beats: [
        read('is36-read', 36, null, 'Read Isaiah 36 — the Rabshakeh’s taunts',
          'Sennacherib’s field commander, the Rabshakeh, stands outside Jerusalem’s walls and mocks Judah in Hebrew so everyone can hear. Don’t trust Egypt, he says, it’s a broken reed; don’t trust Hezekiah or the LORD; no god has saved any nation from Assyria. The people stay silent, as Hezekiah commanded.',
          'How do you respond when voices mock your trust in God?'),
        read('is37-read', 37, null, 'Read Isaiah 37 — Hezekiah spreads the letter',
          'Hezekiah tears his clothes, goes to the temple, and sends to Isaiah. When Sennacherib sends a threatening letter, Hezekiah spreads it before the LORD and prays: “thou art the God, even thou alone.” Isaiah answers that God has heard. That night the angel of the LORD strikes the Assyrian camp, and Sennacherib goes home.',
          'What threat could you “spread before the LORD” today?'),
        play('is37-game', 'unscramble', 'Play: unscramble', { scrambleWords: ['HEZEKIAH', 'SACKCLOTH', 'LETTER', 'SPREAD', 'PRAYED', 'ANGEL', 'ASSYRIANS', 'NINEVEH'] }),
        read('is38-read', 38, null, 'Read Isaiah 38 — fifteen more years',
          'Hezekiah becomes deathly ill and Isaiah tells him to set his house in order. He turns to the wall and weeps, and God says, “I have heard thy prayer, I have seen thy tears: behold, I will add unto thy days fifteen years.” The shadow on the sundial goes back as a sign. Hezekiah writes a psalm: “thou hast cast all my sins behind thy back.”',
          'What prayer with tears have you seen God answer?'),
        read('is39-read', 39, null, 'Read Isaiah 39 — visitors from Babylon',
          'Envoys from Babylon bring Hezekiah gifts, and he proudly shows them all his treasures. Isaiah warns that one day everything will be carried to Babylon, and some of his descendants will serve there. Hezekiah responds, “Good is the word of the LORD,” relieved there will be peace in his own days. The stage is set for exile.',
          'Why do you think Hezekiah was more concerned about his own days than his children’s?'),
        summary('is-hezekiah-summary', 'Isaiah 36-39: The Big Picture',
          'These chapters repeat the history from 2 Kings at the center of Isaiah’s book. The Assyrian commander mocks Judah and its God from outside Jerusalem’s walls. Hezekiah turns to God in prayer, spreading Sennacherib’s letter before him, and God answers through Isaiah and strikes the Assyrian camp. Hezekiah falls ill, prays with tears, and receives fifteen more years. But when he proudly shows Babylonian envoys his treasures, Isaiah foretells the coming exile to Babylon.',
          'These chapters form a hinge in Isaiah: Assyria is defeated, but Babylon is coming. The rest of the book speaks to God’s people in and after exile.',
          'How does Hezekiah’s mix of faith and pride warn and encourage you?'),
        play('is-hezekiah-finale', 'crossword', 'Finale: crossword — hezekiah & the assyrians', { crossword: CW.cw_is_hezekiah })
      ]
    },

    // ------------------------------------------------------------ Isaiah 40-44
    {
      id: 'is-comfort',
      title: 'Comfort Ye My People',
      range: 'Isaiah 40–44',
      color: 'brass',
      beats: [
        read('is40-read', 40, null, 'Read Isaiah 40 — they that wait upon the LORD',
          '“Comfort ye, comfort ye my people, saith your God.” A voice cries, “Prepare ye the way of the LORD.” People are like grass, “but the word of our God shall stand for ever.” God tends his flock like a shepherd, measures the oceans in his hand, and calls the stars by name. “But they that wait upon the LORD shall renew their strength; they shall mount up with wings as eagles.”',
          'Where do you need God’s comfort and renewed strength today?'),
        play('is40-game', 'fillblank', 'Play: fill in the blank'),
        read('is41-read', 41, null, 'Read Isaiah 41 — fear thou not',
          'God speaks to Israel, his chosen servant: “Fear thou not; for I am with thee: be not dismayed; for I am thy God: I will strengthen thee; yea, I will help thee; yea, I will uphold thee with the right hand of my righteousness.” He calls Israel a worm, yet will make it a threshing sledge, and turn the wilderness into pools of water.',
          'Which of God’s promises in verse 10 do you most need: strength, help, or being upheld?'),
        play('is41-game', 'versebuilder', 'Play: rebuild the verse'),
        read('is42-read', 42, null, 'Read Isaiah 42 — a bruised reed',
          'The first servant song: “Behold my servant, whom I uphold; mine elect, in whom my soul delighteth.” He will bring justice to the nations gently: “A bruised reed shall he not break, and the smoking flax shall he not quench.” Matthew applies this to Jesus. Then a call: “Sing unto the LORD a new song.”',
          'Where are you a “bruised reed,” and what does it mean that Jesus won’t break you?'),
        play('is42-game', 'wordsearch', 'Play: word search', words('The servant', ['SERVANT', 'ELECT', 'DELIGHTETH', 'BRUISED', 'REED', 'FLAX', 'GENTILES', 'LIGHT'])),
        read('is43-read', 43, null, 'Read Isaiah 43 — when thou passest through the waters',
          '“Fear not: for I have redeemed thee, I have called thee by thy name; thou art mine. When thou passest through the waters, I will be with thee.” Israel is precious in God’s sight. “Remember ye not the former things... Behold, I will do a new thing.” God will make a way in the wilderness and blot out their sins “for mine own sake.”',
          'What “waters” are you passing through, and how does God’s promise meet you there?'),
        play('is43-game', 'fillblank', 'Play: fill in the blank'),
        read('is44-read', 44, null, 'Read Isaiah 44 — the foolishness of idols',
          'God pours his Spirit on Israel’s children. Then Isaiah mocks idol-making: a man cuts down a tree, burns half to cook his food and warm himself, and from the rest makes a god and prays to it, “Deliver me; for thou art my god.” He doesn’t stop to think. God, by contrast, formed Israel, blots out their sins, and calls Cyrus by name.',
          'What modern “idols” do people make with their own hands and then trust?'),
        play('is44-game', 'unscramble', 'Play: unscramble', { scrambleWords: ['SPIRIT', 'SMITH', 'CARPENTER', 'CEDAR', 'FIRE', 'RESIDUE', 'IDOL', 'CYRUS'] }),
        summary('is-comfort-summary', 'Isaiah 40-44: The Big Picture',
          'The second half of Isaiah begins with comfort for exiles. Their warfare is over, their sin pardoned. A voice prepares the LORD’s way through the wilderness. People fade like grass, but God’s word stands forever, and those who wait on him renew their strength. God tells Israel not to fear, for he is with them. His servant will bring justice gently, never breaking a bruised reed. God promises to be with his people through fire and water, to do a new thing, and he exposes the foolishness of idols made from firewood.',
          'Isaiah 40 is quoted in all four Gospels about John the Baptist preparing the way for Jesus. Comfort has come, and it comes in the person of God himself.',
          'Which promise from these chapters do you want to hold onto this week?'),
        play('is-comfort-finale', 'crossword', 'Finale: crossword — comfort ye my people', { crossword: CW.cw_is_comfort })
      ]
    },

    // ------------------------------------------------------------ Isaiah 45-48
    {
      id: 'is-cyrus',
      title: 'Look Unto Me, and Be Saved',
      range: 'Isaiah 45–48',
      color: 'brass',
      beats: [
        read('is45-read', 45, null, 'Read Isaiah 45 — Cyrus, my anointed',
          'God calls Cyrus, the Persian king, “his anointed,” and will open doors for him for Israel’s sake, though Cyrus doesn’t know God. “I am the LORD, and there is none else.” Should the clay argue with the potter? Then God invites the whole world: “Look unto me, and be ye saved, all the ends of the earth: for I am God.” “Unto me every knee shall bow.”',
          'What does it mean to you that God invites “all the ends of the earth” to look to him?'),
        play('is45-game', 'versebuilder', 'Play: rebuild the verse'),
        read('is46-read', 46, null, 'Read Isaiah 46 — I will carry you',
          'Babylon’s gods, Bel and Nebo, have to be carried on animals, a heavy load. But God says to Israel: “even to your old age I am he; and even to hoar hairs will I carry you: I have made, and I will bear; even I will carry, and will deliver you.” People carry idols; God carries his people.',
          'What is the difference between carrying your gods and being carried by God?'),
        read('is47-read', 47, null, 'Read Isaiah 47 — Babylon humbled',
          '“Come down, and sit in the dust, O virgin daughter of Babylon.” The proud empire that said, “I shall be a lady for ever” and “none seeth me” will be brought low in one day. Her astrologers and stargazers cannot save her. Pride says, “I am, and none else beside me,” the very words God says about himself.',
          'Where are you tempted to say “I am, and none else beside me”?'),
        play('is47-game', 'wordsearch', 'Play: word search', words('Babylon brought low', ['BABYLON', 'DUST', 'LADY', 'WIDOW', 'SORCERIES', 'ASTROLOGERS', 'STARGAZERS', 'STUBBLE'])),
        read('is48-read', 48, null, 'Read Isaiah 48 — the furnace of affliction',
          'Israel is stubborn, “thy neck is an iron sinew,” yet God refines them for his own name’s sake: “I have chosen thee in the furnace of affliction.” “O that thou hadst hearkened to my commandments! then had thy peace been as a river.” Then the call: “Go ye forth of Babylon,” and declare that the LORD has redeemed his servant Jacob.',
          'How has God used a “furnace of affliction” to refine you?'),
        summary('is-cyrus-summary', 'Isaiah 45-48: The Big Picture',
          'God names Cyrus of Persia as his anointed instrument to free his people, though Cyrus does not know him, and declares himself the only God. He invites all the ends of the earth to look to him and be saved. Babylon’s idols must be carried, but God carries his people from birth to old age. Proud Babylon, who thought she would be queen forever, will be humbled. God has refined stubborn Israel in the furnace of affliction and now calls them to leave Babylon with singing.',
          'God controls history, even naming a foreign king generations in advance, so that his people will know there is no God beside him.',
          'What would it look like to trust God to carry you through every stage of life?'),
        play('is-cyrus-finale', 'crossword', 'Finale: crossword — look unto me, and be saved', { crossword: CW.cw_is_cyrus })
      ]
    },

    // ------------------------------------------------------------ Isaiah 49-53
    {
      id: 'is-servant',
      title: 'The Man of Sorrows',
      range: 'Isaiah 49–53',
      color: 'brass',
      beats: [
        read('is49-read', 49, null, 'Read Isaiah 49 — graven upon the palms of my hands',
          'The servant speaks: God called him from the womb and will make him “a light to the Gentiles,” so salvation reaches the end of the earth. Zion complains, “The LORD hath forsaken me.” God answers, “Can a woman forget her sucking child?... yea, they may forget, yet will I not forget thee. Behold, I have graven thee upon the palms of my hands.”',
          'What does it mean to you to be engraved on the palms of God’s hands?'),
        play('is49-game', 'fillblank', 'Play: fill in the blank'),
        read('is50-read', 50, null, 'Read Isaiah 50 — I gave my back to the smiters',
          'The servant says God has given him “the tongue of the learned, that I should know how to speak a word in season to him that is weary.” He doesn’t turn back: “I gave my back to the smiters... I hid not my face from shame and spitting.” “Therefore have I set my face like a flint.” The Gospels show Jesus doing exactly this.',
          'Who is weary around you that could use a word in season?'),
        read('is51-read', 51, null, 'Read Isaiah 51 — awake, awake',
          '“Look unto the rock whence ye are hewn,” to Abraham and Sarah. God will comfort Zion and make her wilderness like Eden. “The redeemed of the LORD shall return, and come with singing unto Zion.” “Awake, awake, put on strength, O arm of the LORD.” God has taken the cup of his fury from his people’s hand.',
          'Where do you need the “arm of the LORD” to awake on your behalf?'),
        play('is51-game', 'wordsearch', 'Play: word search', words('Awake, awake', ['ROCK', 'HEWN', 'ABRAHAM', 'SARAH', 'EDEN', 'AWAKE', 'ARM', 'CUP'])),
        read('is52-read', 52, null, 'Read Isaiah 52 — how beautiful are the feet',
          '“Awake, awake; put on thy strength, O Zion.” “How beautiful upon the mountains are the feet of him that bringeth good tidings, that publisheth peace... that saith unto Zion, Thy God reigneth!” The watchmen sing together. Then the fourth servant song begins: “Behold, my servant shall deal prudently,” but “his visage was so marred more than any man.”',
          'Whose “beautiful feet” brought you the good news of God?'),
        read('is53-read', 53, null, 'Read Isaiah 53 — wounded for our transgressions',
          '“Who hath believed our report?” The servant “is despised and rejected of men; a man of sorrows, and acquainted with grief.” “Surely he hath borne our griefs... But he was wounded for our transgressions, he was bruised for our iniquities... and with his stripes we are healed. All we like sheep have gone astray.” He was led as a lamb to the slaughter, and he “bare the sin of many.”',
          'Read verses 4 to 6 slowly, putting your own name in. How does that move you?'),
        play('is53-game', 'versebuilder', 'Play: rebuild the verse'),
        summary('is-servant-summary', 'Isaiah 49-53: The Big Picture',
          'The servant songs reach their climax. The servant is called to be a light to the Gentiles. God will never forget Zion; she is engraved on his palms. The servant listens to God, comforts the weary, and gives his back to those who strike him, setting his face like flint. Zion is called to wake up, for messengers bring good news: your God reigns. Then Isaiah 53 describes the servant who is despised and rejected, wounded for our transgressions, and by whose stripes we are healed.',
          'Isaiah 53 was written about seven hundred years before Jesus, yet it describes the cross so clearly that the New Testament quotes it again and again.',
          'What does it mean to you that “with his stripes we are healed”?'),
        play('is-servant-finale', 'crossword', 'Finale: crossword — the man of sorrows', { crossword: CW.cw_is_servant })
      ]
    },

    // ------------------------------------------------------------ Isaiah 54-59
    {
      id: 'is-invitation',
      title: 'Ho, Every One That Thirsteth',
      range: 'Isaiah 54–59',
      color: 'brass',
      beats: [
        read('is54-read', 54, null, 'Read Isaiah 54 — enlarge the place of thy tent',
          '“Sing, O barren... Enlarge the place of thy tent.” Israel, once forsaken like a grieving wife, is called back by her husband, “the LORD of hosts.” “For a small moment have I forsaken thee; but with great mercies will I gather thee.” “For the mountains shall depart... but my kindness shall not depart from thee.”',
          'What does it mean to you that God’s kindness will outlast the mountains?'),
        read('is55-read', 55, null, 'Read Isaiah 55 — come ye to the waters',
          '“Ho, every one that thirsteth, come ye to the waters, and he that hath no money; come ye, buy, and eat.” Why spend money on what doesn’t satisfy? “Seek ye the LORD while he may be found.” “For my thoughts are not your thoughts.” God’s word “shall not return unto me void,” and his people will go out with joy as the trees clap their hands.',
          'What are you spending yourself on that doesn’t truly satisfy?'),
        play('is55-game', 'fillblank', 'Play: fill in the blank'),
        read('is56-read', 56, null, 'Read Isaiah 56 — a house of prayer for all people',
          'God welcomes eunuchs and foreigners who love his name and keep his covenant: “even unto them will I give in mine house and within my walls a place and a name better than of sons and of daughters.” “For mine house shall be called an house of prayer for all people.” Jesus quoted this when he cleared the temple.',
          'Who might feel excluded from God’s house, and how could you welcome them?'),
        play('is56-game', 'unscramble', 'Play: unscramble', { scrambleWords: ['EUNUCHS', 'STRANGERS', 'SABBATH', 'COVENANT', 'NAME', 'HOUSE', 'PRAYER', 'PEOPLE'] }),
        read('is57-read', 57, null, 'Read Isaiah 57 — with the contrite and humble',
          'The righteous die and no one notices, and idolatry is everywhere. Yet God says: “I dwell in the high and holy place, with him also that is of a contrite and humble spirit, to revive the spirit of the humble.” He will heal and comfort the mourners. “But the wicked are like the troubled sea... There is no peace, saith my God, to the wicked.”',
          'What does it mean to you that the high and holy God lives with the humble?'),
        read('is58-read', 58, null, 'Read Isaiah 58 — the fast that I have chosen',
          'The people fast and complain God doesn’t notice, while they oppress their workers and quarrel. God says the fast he wants is “to loose the bands of wickedness... to let the oppressed go free... to deal thy bread to the hungry.” Then “thy light break forth as the morning,” and you will be “like a watered garden.” And “call the sabbath a delight.”',
          'What would a fast “God has chosen” look like in your life this week?'),
        play('is58-game', 'wordsearch', 'Play: word search', words('The true fast', ['FAST', 'LOOSE', 'BANDS', 'OPPRESSED', 'BREAD', 'HUNGRY', 'GARDEN', 'SABBATH'])),
        read('is59-read', 59, null, 'Read Isaiah 59 — his hand is not shortened',
          '“Behold, the LORD’s hand is not shortened, that it cannot save.” The problem is ours: “your iniquities have separated between you and your God.” Justice stands far off; truth falls in the street. God saw there was no one to intervene, so “his arm brought salvation unto him.” “The Redeemer shall come to Zion.”',
          'What sin might be separating you from God, and how has God reached across that gap?'),
        play('is59-game', 'versebuilder', 'Play: rebuild the verse'),
        summary('is-invitation-summary', 'Isaiah 54-59: The Big Picture',
          'After the servant’s suffering, God’s invitations flow. The barren will sing and enlarge her tent, for God’s kindness will never depart. Everyone who thirsts is invited to come and drink freely, to seek the LORD while he may be found. God welcomes foreigners and eunuchs into his house of prayer for all peoples, and dwells with the humble and contrite. True fasting means freeing the oppressed and feeding the hungry. Sin separates people from God, but God himself acts to save, and the Redeemer will come to Zion.',
          'Isaiah 55 is one of the Bible’s great gospel invitations: salvation is free, for anyone who is thirsty, and no one is too poor to come and receive it.',
          'Who could you invite to “come to the waters” this week?'),
        play('is-invitation-finale', 'crossword', 'Finale: crossword — ho, every one that thirsteth', { crossword: CW.cw_is_invitation })
      ]
    },

    // ------------------------------------------------------------ Isaiah 60-66
    {
      id: 'is-newearth',
      title: 'New Heavens & a New Earth',
      range: 'Isaiah 60–66',
      color: 'game',
      beats: [
        read('is60-read', 60, null, 'Read Isaiah 60 — arise, shine',
          '“Arise, shine; for thy light is come, and the glory of the LORD is risen upon thee.” Though darkness covers the earth, nations will come to Zion’s light, bringing their wealth. “The sun shall be no more thy light by day... but the LORD shall be unto thee an everlasting light.” Revelation borrows this picture for the new Jerusalem.',
          'How could you “arise and shine” with God’s light in a dark place?'),
        read('is61-read', 61, null, 'Read Isaiah 61 — beauty for ashes',
          '“The Spirit of the Lord GOD is upon me; because the LORD hath anointed me to preach good tidings unto the meek.” He will bind up the brokenhearted, proclaim liberty to captives, and give “beauty for ashes, the oil of joy for mourning, the garment of praise for the spirit of heaviness.” Jesus read this in the synagogue at Nazareth and said it was fulfilled that very day.',
          'Where do you need God to give you beauty for ashes?'),
        play('is61-game', 'fillblank', 'Play: fill in the blank'),
        read('is62-read', 62, null, 'Read Isaiah 62 — Hephzibah: my delight is in her',
          'Isaiah will not rest until Jerusalem shines. She will no longer be called Forsaken or Desolate, but “Hephzibah,” my delight is in her. “As the bridegroom rejoiceth over the bride, so shall thy God rejoice over thee.” Watchmen are set on the walls to pray day and night and “give him no rest.”',
          'What does it mean to you that God rejoices over his people like a bridegroom?'),
        play('is62-game', 'unscramble', 'Play: unscramble', { scrambleWords: ['ZION', 'RIGHTEOUSNESS', 'LAMP', 'CROWN', 'HEPHZIBAH', 'BEULAH', 'BRIDEGROOM', 'WATCHMEN'] }),
        read('is63-read', 63, null, 'Read Isaiah 63 — in all their affliction he was afflicted',
          'A mighty warrior comes from Edom in red-stained garments, having trodden the winepress of judgment alone. Then Isaiah remembers God’s lovingkindness to Israel: “In all their affliction he was afflicted, and the angel of his presence saved them.” Yet they grieved his Holy Spirit. Isaiah prays, “thou, O LORD, art our father, our redeemer.”',
          'What does it mean to you that God feels your affliction with you?'),
        read('is64-read', 64, null, 'Read Isaiah 64 — we are the clay',
          '“Oh that thou wouldest rend the heavens, that thou wouldest come down.” Isaiah confesses, “all our righteousnesses are as filthy rags.” Yet he appeals to God as Father: “But now, O LORD, thou art our father; we are the clay, and thou our potter; and we all are the work of thy hand.”',
          'How does seeing yourself as clay in God’s hands change how you face this season?'),
        play('is64-game', 'versebuilder', 'Play: rebuild the verse'),
        read('is65-read', 65, null, 'Read Isaiah 65 — new heavens and a new earth',
          'God has been reaching out to a rebellious people all day long, and to those who didn’t seek him. But he will keep a faithful remnant. “For, behold, I create new heavens and a new earth.” There will be no more weeping, people will build and enjoy, and “The wolf and the lamb shall feed together.” “Before they call, I will answer.”',
          'Which detail of God’s new creation most fills you with hope?'),
        play('is65-game', 'wordsearch', 'Play: word search', words('New heavens and earth', ['CREATE', 'HEAVENS', 'EARTH', 'WEEPING', 'BUILD', 'PLANT', 'WOLF', 'ANSWER'])),
        read('is66-read', 66, null, 'Read Isaiah 66 — as one whom his mother comforteth',
          '“The heaven is my throne, and the earth is my footstool.” What house could hold God? Yet “to this man will I look, even to him that is poor and of a contrite spirit, and trembleth at my word.” “As one whom his mother comforteth, so will I comfort you.” Isaiah ends with all nations coming to worship before the LORD in the new heavens and new earth.',
          'What does it mean to you that God comforts like a mother?'),
        play('is66-game', 'fillblank', 'Play: fill in the blank'),
        summary('is-newearth-summary', 'Isaiah 60-66: The Big Picture',
          'Isaiah’s final chapters shine with hope. Zion is told to arise and shine, for God’s glory is her light. The Spirit-anointed one brings good news to the poor and gives beauty for ashes, words Jesus claimed for himself. Zion will be called God’s delight. A divine warrior brings judgment, and Isaiah remembers God’s tender love and prays for him to come down, confessing that we are clay in the Potter’s hands. God promises new heavens and a new earth, and comforts his people like a mother.',
          'Isaiah began with a rebellious people and ends with a new creation. The book’s hope is finally fulfilled in Jesus and the new heaven and earth of Revelation.',
          'Looking back over Isaiah, what has most deepened your hope?'),
        play('is-newearth-finale', 'crossword', 'Finale: crossword — new heavens & a new earth', { crossword: CW.cw_is_newearth })
      ]
    }

  );
})();
