// js/arcs/24-jeremiah.js
// Story arcs for the book of Jeremiah: Jeremiah, the weeping prophet: his call as a youth, broken cisterns, the potter's house,
// the temple sermon, the yoke, the letter to the exiles, the new covenant, the fall of
// Jerusalem, and the oracles against the nations.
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
  const BOOK = 'Jeremiah';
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
    cw_je_call: [
      { word: 'ANATHOTH', clue: 'Jeremiah’s hometown', row: 1, col: 3, dir: 'down' },
      { word: 'CHILD', clue: 'I cannot speak: for I am a ___', row: 8, col: 2, dir: 'across' },
      { word: 'ALMOND', clue: 'Jeremiah saw a rod of an ___ tree', row: 3, col: 6, dir: 'down' },
      { word: 'CISTERNS', clue: 'Broken ___, that can hold no water', row: 0, col: 8, dir: 'down' },
      { word: 'FOUNTAIN', clue: 'The ___ of living waters', row: 6, col: 5, dir: 'across' },
      { word: 'BACKSLIDING', clue: 'Return, ye ___ children', row: 1, col: 2, dir: 'across' },
      { word: 'FALLOW', clue: 'Break up your ___ ground', row: 5, col: 10, dir: 'down' },
      { word: 'PATHS', clue: 'Ask for the old ___', row: 5, col: 0, dir: 'across' }
    ],
    cw_je_temple: [
      { word: 'TEMPLE', clue: 'The ___ of the LORD, said three times', row: 6, col: 6, dir: 'down' },
      { word: 'ROBBERS', clue: 'Is this house become a den of ___?', row: 7, col: 2, dir: 'across' },
      { word: 'SHILOH', clue: 'Go now unto my place which was in ___', row: 3, col: 3, dir: 'down' },
      { word: 'STORK', clue: 'It knoweth her appointed times', row: 3, col: 3, dir: 'across' },
      { word: 'GILEAD', clue: 'Is there no balm in ___?', row: 11, col: 3, dir: 'across' },
      { word: 'TEARS', clue: 'Mine eyes a fountain of ___', row: 0, col: 6, dir: 'down' },
      { word: 'GLORY', clue: 'Let him that glorieth ___ in this', row: 4, col: 0, dir: 'down' },
      { word: 'LIVING', clue: 'He is the ___ God', row: 5, col: 0, dir: 'across' }
    ],
    cw_je_girdle: [
      { word: 'ANATHOTH', clue: 'Men of this town plotted against Jeremiah', row: 6, col: 4, dir: 'across' },
      { word: 'LAMB', clue: 'I was like a ___ brought to the slaughter', row: 12, col: 8, dir: 'across' },
      { word: 'HORSES', clue: 'How canst thou contend with ___?', row: 0, col: 2, dir: 'down' },
      { word: 'GIRDLE', clue: 'A linen one, buried and marred', row: 8, col: 8, dir: 'down' },
      { word: 'LEOPARD', clue: 'Can the ___ change his spots?', row: 2, col: 4, dir: 'down' },
      { word: 'DROUGHT', clue: 'Jeremiah 14 describes the dearth', row: 8, col: 4, dir: 'across' },
      { word: 'WORDS', clue: 'Thy ___ were found, and I did eat them', row: 10, col: 6, dir: 'across' },
      { word: 'FISHERS', clue: 'I will send for many ___', row: 3, col: 0, dir: 'across' }
    ],
    cw_je_potter: [
      { word: 'TRUSTETH', clue: 'Blessed is the man that ___ in the LORD', row: 0, col: 4, dir: 'down' },
      { word: 'TREE', clue: 'He shall be as a ___ planted by the waters', row: 2, col: 6, dir: 'down' },
      { word: 'DECEITFUL', clue: 'The heart is ___ above all things', row: 5, col: 3, dir: 'across' },
      { word: 'POTTER', clue: 'Go down to the ___’s house', row: 0, col: 2, dir: 'across' },
      { word: 'CLAY', clue: 'As the ___ is in the potter’s hand', row: 2, col: 8, dir: 'across' },
      { word: 'HINNOM', clue: 'The valley where the flask was broken', row: 7, col: 4, dir: 'across' },
      { word: 'PASHUR', clue: 'This priest put Jeremiah in the stocks', row: 1, col: 10, dir: 'down' },
      { word: 'BONES', clue: 'A burning fire shut up in my ___', row: 3, col: 0, dir: 'across' }
    ],
    cw_je_kings: [
      { word: 'ZEDEKIAH', clue: 'The last king of Judah', row: 4, col: 2, dir: 'across' },
      { word: 'LIFE', clue: 'I set before you the way of ___', row: 6, col: 0, dir: 'across' },
      { word: 'JOSIAH', clue: 'He judged the cause of the poor and needy', row: 9, col: 6, dir: 'across' },
      { word: 'PASTORS', clue: 'Woe be unto the ___ that scatter the sheep', row: 3, col: 8, dir: 'down' },
      { word: 'BRANCH', clue: 'A righteous ___ from David', row: 4, col: 11, dir: 'down' },
      { word: 'HAMMER', clue: 'My word is like a ___ that breaketh the rock', row: 0, col: 5, dir: 'down' },
      { word: 'FIGS', clue: 'Two baskets of them', row: 5, col: 1, dir: 'down' },
      { word: 'SEVENTY', clue: 'Years Babylon would rule', row: 3, col: 3, dir: 'down' }
    ],
    cw_je_yoke: [
      { word: 'AHIKAM', clue: 'His hand protected Jeremiah', row: 2, col: 5, dir: 'across' },
      { word: 'MICAH', clue: 'He prophesied in Hezekiah’s days', row: 2, col: 10, dir: 'down' },
      { word: 'YOKE', clue: 'Jeremiah wore a wooden one', row: 1, col: 2, dir: 'across' },
      { word: 'HANANIAH', clue: 'He broke Jeremiah’s yoke', row: 0, col: 5, dir: 'across' },
      { word: 'IRON', clue: 'A yoke of ___ was coming', row: 2, col: 7, dir: 'down' },
      { word: 'LETTER', clue: 'Jeremiah sent one to the exiles', row: 3, col: 0, dir: 'across' },
      { word: 'PEACE', clue: 'Seek the ___ of the city', row: 2, col: 1, dir: 'down' },
      { word: 'HEART', clue: 'Search for me with all your ___', row: 0, col: 5, dir: 'down' }
    ],
    cw_je_newcovenant: [
      { word: 'JACOB', clue: 'The time of ___’s trouble', row: 1, col: 0, dir: 'across' },
      { word: 'HEALTH', clue: 'I will restore ___ unto thee', row: 2, col: 5, dir: 'down' },
      { word: 'EVERLASTING', clue: 'I have loved thee with an ___ love', row: 3, col: 3, dir: 'across' },
      { word: 'RACHEL', clue: 'She wept for her children', row: 2, col: 8, dir: 'down' },
      { word: 'COVENANT', clue: 'I will make a new ___', row: 0, col: 3, dir: 'down' },
      { word: 'FIELD', clue: 'Jeremiah bought one in Anathoth', row: 2, col: 11, dir: 'down' },
      { word: 'HARD', clue: 'Is there any thing too ___ for me?', row: 0, col: 1, dir: 'down' },
      { word: 'CALL', clue: '___ unto me, and I will answer thee', row: 5, col: 2, dir: 'across' }
    ],
    cw_je_scroll: [
      { word: 'LIBERTY', clue: 'They proclaimed it, then took it back', row: 7, col: 8, dir: 'down' },
      { word: 'RECHABITES', clue: 'They refused to drink wine', row: 3, col: 3, dir: 'across' },
      { word: 'BARUCH', clue: 'Jeremiah’s scribe', row: 7, col: 1, dir: 'down' },
      { word: 'PENKNIFE', clue: 'The king cut the roll with it', row: 8, col: 3, dir: 'across' },
      { word: 'JEHOIAKIM', clue: 'He burned the scroll', row: 5, col: 3, dir: 'across' },
      { word: 'DUNGEON', clue: 'Jeremiah was cast into it', row: 10, col: 0, dir: 'across' },
      { word: 'MIRE', clue: 'Jeremiah sunk in it', row: 0, col: 11, dir: 'down' },
      { word: 'EBEDMELECH', clue: 'The Ethiopian who rescued Jeremiah (as one word)', row: 3, col: 4, dir: 'down' }
    ],
    cw_je_fall: [
      { word: 'JERICHO', clue: 'Zedekiah was overtaken in its plains', row: 5, col: 0, dir: 'across' },
      { word: 'BLIND', clue: 'Zedekiah’s eyes were put out', row: 0, col: 5, dir: 'across' },
      { word: 'GEDALIAH', clue: 'Governor after the fall', row: 4, col: 1, dir: 'down' },
      { word: 'MIZPAH', clue: 'Gedaliah’s headquarters', row: 4, col: 3, dir: 'down' },
      { word: 'ISHMAEL', clue: 'He murdered the governor', row: 9, col: 1, dir: 'across' },
      { word: 'TAHPANHES', clue: 'Jeremiah buried stones here in Egypt', row: 7, col: 0, dir: 'across' },
      { word: 'QUEEN', clue: 'They burned incense to the ___ of heaven', row: 3, col: 4, dir: 'across' },
      { word: 'BARUCH', clue: 'Seekest thou great things for thyself?', row: 0, col: 5, dir: 'down' }
    ],
    cw_je_nations: [
      { word: 'CARCHEMISH', clue: 'Egypt was defeated there', row: 5, col: 0, dir: 'across' },
      { word: 'NILE', clue: 'Egypt riseth up like a flood', row: 2, col: 5, dir: 'down' },
      { word: 'GAZA', clue: 'A Philistine city judged', row: 0, col: 3, dir: 'down' },
      { word: 'LEES', clue: 'Moab hath settled on his ___', row: 7, col: 0, dir: 'across' },
      { word: 'EAGLE', clue: 'Though thou make thy nest as high as the ___', row: 0, col: 1, dir: 'across' },
      { word: 'EDOM', clue: 'Thy terribleness hath deceived thee', row: 2, col: 7, dir: 'across' },
      { word: 'SERAIAH', clue: 'He was to sink the book in the river', row: 1, col: 7, dir: 'down' },
      { word: 'EUPHRATES', clue: 'Thus shall Babylon sink', row: 0, col: 1, dir: 'down' }
    ],
    cw_je_end: [
      { word: 'SIEGE', clue: 'It lasted about eighteen months', row: 9, col: 0, dir: 'across' },
      { word: 'FAMINE', clue: 'There was no bread for the people', row: 4, col: 3, dir: 'across' },
      { word: 'PILLARS', clue: 'The brass ones were broken', row: 0, col: 4, dir: 'down' },
      { word: 'JEHOIACHIN', clue: 'The captive king lifted from prison', row: 1, col: 1, dir: 'down' },
      { word: 'EVILMERODACH', clue: 'Babylon’s king who showed kindness (one word)', row: 2, col: 1, dir: 'across' },
      { word: 'TABLE', clue: 'Jehoiachin ate at the king’s ___', row: 1, col: 10, dir: 'down' },
      { word: 'WEEPING', clue: 'Jeremiah is called the ___ prophet', row: 0, col: 6, dir: 'down' },
      { word: 'HOPE', clue: 'There is ___ in thine end', row: 1, col: 8, dir: 'down' }
    ]
  };

  STORY_ARCS.push(

    // ------------------------------------------------------------ Jeremiah 1-6
    {
      id: 'je-call',
      title: 'Before I Formed Thee',
      range: 'Jeremiah 1–6',
      color: 'brass',
      beats: [
        read('je1-read', 1, null, 'Read Jeremiah 1 — the call of a young prophet',
          'God calls Jeremiah, a priest’s son from Anathoth: “Before I formed thee in the belly I knew thee... I ordained thee a prophet unto the nations.” Jeremiah protests, “I cannot speak: for I am a child.” God touches his mouth and says, “I have put my words in thy mouth.” He shows him an almond branch and a boiling pot: God is watching, and trouble is coming from the north.',
          'What does it mean to you that God knew you before you were born?'),
        play('je1-game', 'fillblank', 'Play: fill in the blank'),
        read('je2-read', 2, null, 'Read Jeremiah 2 — broken cisterns',
          'God remembers Israel’s early love, like a bride following him in the wilderness. But now: “my people have committed two evils; they have forsaken me the fountain of living waters, and hewed them out cisterns, broken cisterns, that can hold no water.” Israel has chased other gods like a wild animal in heat, yet still claims innocence.',
          'What “broken cisterns” do people dig instead of coming to God, the living fountain?'),
        play('je2-game', 'versebuilder', 'Play: rebuild the verse'),
        read('je3-read', 3, null, 'Read Jeremiah 3 — return, ye backsliding children',
          'Israel has been unfaithful like an adulterous wife, and Judah, watching her sister, did no better. Yet God pleads: “Return, thou backsliding Israel... for I am merciful.” “Turn, O backsliding children... for I am married unto you.” He promises shepherds after his own heart. The people answer, “Behold, we come unto thee; for thou art the LORD our God.”',
          'What does God’s repeated “return” tell you about his heart when you drift?'),
        play('je3-game', 'unscramble', 'Play: unscramble', { scrambleWords: ['BACKSLIDING', 'RETURN', 'MERCIFUL', 'MARRIED', 'PASTORS', 'HEART', 'ARK', 'TURN'] }),
        read('je4-read', 4, null, 'Read Jeremiah 4 — break up your fallow ground',
          '“Break up your fallow ground, and sow not among thorns. Circumcise yourselves to the LORD.” A lion is coming from the north to destroy. Jeremiah feels it in his body: “My bowels, my bowels! I am pained at my very heart.” He sees the earth “without form, and void,” as if creation were undone.',
          'What hard, “fallow” ground in your heart needs breaking up?'),
        read('je5-read', 5, null, 'Read Jeremiah 5 — run through the streets',
          '“Run ye to and fro through the streets of Jerusalem... if ye can find a man... that executeth judgment, that seeketh the truth; and I will pardon it.” No one is found, rich or poor. The people say of God, “It is not he.” “The prophets prophesy falsely... and my people love to have it so.”',
          'Why do you think people “love to have it so” when leaders tell them what they want to hear?'),
        play('je5-game', 'wordsearch', 'Play: word search', words('Through the streets', ['STREETS', 'JUDGMENT', 'TRUTH', 'PARDON', 'SAND', 'BOUND', 'PROPHETS', 'FALSELY'])),
        read('je6-read', 6, null, 'Read Jeremiah 6 — the old paths',
          'Jerusalem’s enemy approaches. “From the least of them even unto the greatest... every one is given to covetousness.” Leaders say, “Peace, peace; when there is no peace.” They are not even ashamed. God says, “Stand ye in the ways, and see, and ask for the old paths, where is the good way, and walk therein.” But they answered, “We will not walk therein.”',
          'What “old path” of faithfulness do you want to walk in?'),
        play('je6-game', 'fillblank', 'Play: fill in the blank'),
        summary('je-call-summary', 'Jeremiah 1-6: The Big Picture',
          'God calls young Jeremiah, known before birth, to speak to the nations, and touches his mouth with God’s own words. His first messages expose Judah’s unfaithfulness: they have forsaken God, the fountain of living waters, for broken cisterns. God pleads with his backsliding children to return. Jeremiah urges them to break up their hard hearts before the enemy from the north arrives, but no one in Jerusalem seeks truth, and false prophets cry “Peace, peace” when there is no peace. God calls them to walk the old paths, but they refuse.',
          'Jeremiah’s ministry spans forty years of mostly rejected warnings. His faithfulness was not measured by results but by obedience.',
          'Where do you need courage to stay faithful even when no one seems to listen?'),
        play('je-call-finale', 'crossword', 'Finale: crossword — before i formed thee', { crossword: CW.cw_je_call })
      ]
    },

    // ------------------------------------------------------------ Jeremiah 7-10
    {
      id: 'je-temple',
      title: 'The Temple Sermon',
      range: 'Jeremiah 7–10',
      color: 'brass',
      beats: [
        read('je7-read', 7, null, 'Read Jeremiah 7 — the temple of the LORD',
          'Jeremiah stands in the temple gate: “Trust ye not in lying words, saying, The temple of the LORD, The temple of the LORD.” They steal, murder, and worship Baal, then come to the temple and say, “We are delivered.” “Is this house... become a den of robbers in your eyes?” Remember Shiloh, God says: it was destroyed too.',
          'Where might you be trusting in religious places or habits instead of God himself?'),
        read('je8-read', 8, null, 'Read Jeremiah 8 — is there no balm in Gilead?',
          'Even the stork knows its seasons, “but my people know not the judgment of the LORD.” The harvest is past and they are not saved. Jeremiah grieves: “For the hurt of the daughter of my people am I hurt... Is there no balm in Gilead; is there no physician there? why then is not the health of the daughter of my people recovered?”',
          'Whose hurt do you feel deeply, and how do you bring it to God?'),
        play('je8-game', 'wordsearch', 'Play: word search', words('Balm in Gilead', ['STORK', 'TURTLE', 'CRANE', 'SWALLOW', 'HARVEST', 'BALM', 'GILEAD', 'PHYSICIAN'])),
        read('je9-read', 9, null, 'Read Jeremiah 9 — let him glory in this',
          '“Oh that my head were waters, and mine eyes a fountain of tears.” Jeremiah weeps for his people, whose tongues are like arrows of lies. Then God says: “let not the rich man glory in his riches”; instead, “let him that glorieth glory in this, that he understandeth and knoweth me.”',
          'What are you most tempted to boast in, and what would it mean to boast in knowing God?'),
        play('je9-game', 'fillblank', 'Play: fill in the blank'),
        read('je10-read', 10, null, 'Read Jeremiah 10 — scarecrows in a cucumber field',
          'The nations’ idols are cut from trees, decorated with silver and gold, and fastened with nails. “They are upright as the palm tree, but speak not.” “But the LORD is the true God, he is the living God.” Jeremiah prays, “O LORD, I know that the way of man is not in himself: it is not in man that walketh to direct his steps.”',
          'How does knowing that the way of man “is not in himself” lead you to pray?'),
        summary('je-temple-summary', 'Jeremiah 7-10: The Big Picture',
          'In his temple sermon, Jeremiah warns that the temple will not protect people who steal, murder, and worship idols; God destroyed Shiloh before and can do it again. The people know less than migrating birds about God’s ways. Jeremiah weeps over his wounded people and asks if there is no balm in Gilead. God says to boast only in knowing him. Idols are lifeless, like scarecrows, but the LORD is the true and living God.',
          'Jesus echoed Jeremiah 7 when he cleared the temple and called it a den of thieves. Religious places mean nothing if our lives deny the God we claim to worship there.',
          'What would it look like to glory in knowing God more than in anything else?'),
        play('je-temple-finale', 'crossword', 'Finale: crossword — the temple sermon', { crossword: CW.cw_je_temple })
      ]
    },

    // ------------------------------------------------------------ Jeremiah 11-16
    {
      id: 'je-girdle',
      title: 'Signs and Laments',
      range: 'Jeremiah 11–16',
      color: 'brass',
      beats: [
        read('je11-read', 11, null, 'Read Jeremiah 11 — a lamb brought to the slaughter',
          'Judah has broken the covenant God made at the exodus. God tells Jeremiah not even to pray for them. Then Jeremiah discovers that the men of his own hometown plot to kill him: “I was like a lamb or an ox that is brought to the slaughter.” He commits his cause to God, who judges righteously.',
          'How do you handle betrayal by people close to you?'),
        read('je12-read', 12, null, 'Read Jeremiah 12 — running with horsemen',
          'Jeremiah asks God, “Wherefore doth the way of the wicked prosper?” God answers with a hard question: “If thou hast run with the footmen, and they have wearied thee, then how canst thou contend with horses?” Harder days are coming. Yet God promises compassion even for the nations who learn his ways.',
          'How does God’s answer to Jeremiah prepare him, and you, for harder seasons?'),
        play('je12-game', 'unscramble', 'Play: unscramble', { scrambleWords: ['WICKED', 'PROSPER', 'FOOTMEN', 'WEARIED', 'HORSES', 'JORDAN', 'SWELLING', 'COMPASSION'] }),
        read('je13-read', 13, null, 'Read Jeremiah 13 — the ruined linen girdle',
          'God tells Jeremiah to bury a linen belt by the Euphrates. Later he digs it up, and it is rotten, “profitable for nothing.” So God will mar the pride of Judah, which he had bound to himself “that they might be unto me for a people... but they would not hear.” “Can the Ethiopian change his skin, or the leopard his spots?”',
          'What does the ruined belt show about what happens when we pull away from God?'),
        read('je14-read', 14, null, 'Read Jeremiah 14 — drought',
          'A severe drought hits Judah: no rain, cracked ground, wild animals without grass. Jeremiah prays, “O LORD, though our iniquities testify against us, do thou it for thy name’s sake.” But God says false prophets are promising peace he never spoke. Jeremiah weeps “night and day” for his people.',
          'When have you prayed “for thy name’s sake” instead of for what you deserve?'),
        read('je15-read', 15, null, 'Read Jeremiah 15 — thy words were found',
          'God says even Moses and Samuel couldn’t change his mind now. Jeremiah laments being born, a man of strife. Yet he says: “Thy words were found, and I did eat them; and thy word was unto me the joy and rejoicing of mine heart.” When he complains, God says: “If thou return... thou shalt be as my mouth.”',
          'How has God’s word been “the joy and rejoicing” of your heart?'),
        play('je15-game', 'versebuilder', 'Play: rebuild the verse'),
        read('je16-read', 16, null, 'Read Jeremiah 16 — no wife, no feasting',
          'God tells Jeremiah not to marry, not to mourn at funerals, and not to attend feasts, because judgment is so close. His lonely life becomes a sign. Yet God promises that one day people will speak not of the God who brought Israel out of Egypt, but of the God who “brought up the children of Israel from the land of the north,” a new exodus.',
          'How might your life choices be a message to others about God?'),
        play('je16-game', 'wordsearch', 'Play: word search', words('A new exodus', ['WIFE', 'MOURNING', 'FEASTING', 'NORTH', 'FISHERS', 'HUNTERS', 'GENTILES', 'REFUGE'])),
        summary('je-girdle-summary', 'Jeremiah 11-16: The Big Picture',
          'Jeremiah’s message brings him suffering. His hometown plots against him, and he asks God why the wicked prosper; God tells him harder days are coming. Through a rotten linen belt, God shows how Judah’s pride is ruined because they would not cling to him. A drought strikes, and Jeremiah prays for mercy, but false prophets mislead the people. Jeremiah laments his birth yet finds joy in God’s words. God even tells him not to marry, as a sign of coming judgment, while promising a future new exodus.',
          'Jeremiah is honest with God about his pain. His laments show that faith can include complaint, as long as we bring it to God.',
          'What honest prayer of lament might you need to bring to God?'),
        play('je-girdle-finale', 'crossword', 'Finale: crossword — signs and laments', { crossword: CW.cw_je_girdle })
      ]
    },

    // ------------------------------------------------------------ Jeremiah 17-20
    {
      id: 'je-potter',
      title: 'The Potter’s House',
      range: 'Jeremiah 17–20',
      color: 'brass',
      beats: [
        read('je17-read', 17, null, 'Read Jeremiah 17 — the tree by the waters',
          '“Cursed be the man that trusteth in man.” He is like a desert shrub. “Blessed is the man that trusteth in the LORD... For he shall be as a tree planted by the waters.” Then the warning: “The heart is deceitful above all things, and desperately wicked: who can know it? I the LORD search the heart.” God also calls Judah to keep the sabbath holy.',
          'How is your life like a tree planted by water, or a dry shrub in the desert?'),
        play('je17-game', 'fillblank', 'Play: fill in the blank'),
        read('je18-read', 18, null, 'Read Jeremiah 18 — the potter and the clay',
          'God sends Jeremiah to the potter’s house. The clay pot is marred, so the potter remakes it into another vessel. “O house of Israel, cannot I do with you as this potter?” If a nation turns from evil, God will relent. But Judah says, “There is no hope: but we will walk after our own devices,” and plots against Jeremiah.',
          'Where do you need to let God reshape you like clay?'),
        play('je18-game', 'fillblank', 'Play: fill in the blank'),
        read('je19-read', 19, null, 'Read Jeremiah 19 — the broken flask',
          'Jeremiah buys a clay jar, takes elders to the valley of the son of Hinnom where children were sacrificed, and smashes it. “Even so will I break this people and this city, as one breaketh a potter’s vessel, that cannot be made whole again.” Clay can be reshaped while soft; once hardened and broken, it cannot.',
          'What is the difference between soft clay and a hardened pot in your own heart?'),
        read('je20-read', 20, null, 'Read Jeremiah 20 — a burning fire shut up in my bones',
          'Pashur the priest beats Jeremiah and puts him in stocks. Afterward, Jeremiah pours out his pain: “O LORD, thou hast deceived me... I am in derision daily.” He tries to stop speaking, “But his word was in mine heart as a burning fire shut up in my bones.” He sings, “the LORD is with me as a mighty terrible one,” then curses the day he was born.',
          'Have you ever felt God’s word like a fire you couldn’t hold in?'),
        play('je20-game', 'wordsearch', 'Play: word search', words('Fire in my bones', ['PASHUR', 'STOCKS', 'DERISION', 'BURNING', 'FIRE', 'BONES', 'MIGHTY', 'CURSED'])),
        summary('je-potter-summary', 'Jeremiah 17-20: The Big Picture',
          'Those who trust in man are like dry desert shrubs, but those who trust the LORD are like trees planted by water. The human heart is deceitful, but God searches it. At the potter’s house, Jeremiah sees God reshape marred clay and learns that God can remake a nation that turns to him. But Judah refuses, so Jeremiah smashes a hardened clay jar as a sign of coming judgment. Beaten and put in stocks, Jeremiah wrestles with God, yet cannot hold in the word that burns like fire in his bones.',
          'The potter’s house is a picture of both hope and warning: God can remake us while we are soft in his hands, but a heart that hardens against him risks being broken.',
          'Where is God reshaping you right now?'),
        play('je-potter-finale', 'crossword', 'Finale: crossword — the potter’s house', { crossword: CW.cw_je_potter })
      ]
    },

    // ------------------------------------------------------------ Jeremiah 21-25
    {
      id: 'je-kings',
      title: 'Woe to the Shepherds',
      range: 'Jeremiah 21–25',
      color: 'brass',
      beats: [
        read('je21-read', 21, null, 'Read Jeremiah 21 — the way of life and the way of death',
          'King Zedekiah sends to ask if God will do a miracle against Babylon. Jeremiah’s answer is shocking: God himself will fight against Jerusalem. “Behold, I set before you the way of life, and the way of death.” Those who surrender to Babylon will live. The king is told, “Execute judgment in the morning.”',
          'Why might surrender sometimes be the way of life?'),
        read('je22-read', 22, null, 'Read Jeremiah 22 — to know me',
          'Jeremiah tells the kings of Judah to do justice and protect the stranger, the fatherless, and the widow. He rebukes Jehoiakim for building a palace with unpaid labor. Of his father Josiah, God says: “He judged the cause of the poor and needy; then it was well with him: was not this to know me? saith the LORD.”',
          'How is caring for the poor connected to knowing God?'),
        play('je22-game', 'unscramble', 'Play: unscramble', { scrambleWords: ['JUSTICE', 'WIDOW', 'FATHERLESS', 'STRANGER', 'CEDAR', 'JOSIAH', 'POOR', 'CONIAH'] }),
        read('je23-read', 23, null, 'Read Jeremiah 23 — the LORD our righteousness',
          '“Woe be unto the pastors that destroy and scatter the sheep.” God himself will gather the flock and raise up “a righteous Branch” from David, called “THE LORD OUR RIGHTEOUSNESS.” He condemns false prophets who speak visions from their own hearts: “Is not my word like as a fire?... and like a hammer that breaketh the rock in pieces?”',
          'How is God’s word like fire and like a hammer?'),
        play('je23-game', 'wordsearch', 'Play: word search', words('A righteous Branch', ['PASTORS', 'SHEEP', 'BRANCH', 'RIGHTEOUS', 'DAVID', 'PROPHETS', 'HAMMER', 'ROCK'])),
        read('je24-read', 24, null, 'Read Jeremiah 24 — two baskets of figs',
          'After the first exiles are taken, God shows Jeremiah two baskets of figs: one very good, one rotten. The good figs are the exiles in Babylon, whom God will watch over: “I will give them an heart to know me... for they shall return unto me with their whole heart.” The bad figs are those who stayed and trusted Egypt.',
          'How might God be working good in a season that looks like loss?'),
        read('je25-read', 25, null, 'Read Jeremiah 25 — seventy years',
          'For twenty-three years Jeremiah has warned them, but they have not listened. So Babylon will rule for seventy years. Then God will judge Babylon too. Jeremiah is told to make all nations drink the “wine cup of this fury.” The LORD has a controversy with the nations.',
          'How does the “seventy years” promise show God’s limits on suffering?'),
        play('je25-game', 'fillblank', 'Play: fill in the blank'),
        summary('je-kings-summary', 'Jeremiah 21-25: The Big Picture',
          'Zedekiah hopes for a miracle, but God says he will fight against Jerusalem; surrender to Babylon is the way of life. God rebukes kings who build palaces through injustice, and says caring for the poor is what it means to know him. He condemns shepherds who scatter the flock and promises a righteous Branch from David called the LORD our Righteousness. Two baskets of figs show that God will care for the exiles. Babylon will rule for seventy years, and then be judged itself.',
          'The promise of a righteous Branch points forward to Jesus, the true Shepherd-King from David’s line, who gathers the scattered sheep that bad shepherds left behind.',
          'What does it mean to you that Jesus is “the LORD our righteousness”?'),
        play('je-kings-finale', 'crossword', 'Finale: crossword — woe to the shepherds', { crossword: CW.cw_je_kings })
      ]
    },

    // ------------------------------------------------------------ Jeremiah 26-29
    {
      id: 'je-yoke',
      title: 'Wearing the Yoke',
      range: 'Jeremiah 26–29',
      color: 'brass',
      beats: [
        read('je26-read', 26, null, 'Read Jeremiah 26 — Jeremiah on trial',
          'Jeremiah repeats his temple warning, and the priests and prophets seize him: “Thou shalt surely die.” Jeremiah says, “As for me, behold, I am in your hand.” Some elders remind everyone that Hezekiah listened to Micah’s similar warning. Ahikam protects Jeremiah, though another prophet, Urijah, is killed.',
          'What gives Jeremiah the courage to say “I am in your hand”?'),
        read('je27-read', 27, null, 'Read Jeremiah 27 — bonds and yokes',
          'God tells Jeremiah to wear a wooden yoke and send messages to the surrounding kings: God has given the nations to Nebuchadnezzar, “my servant.” Any nation that serves Babylon will stay in its land. “hearken not ye to your prophets” who promise otherwise. Even the temple vessels will be taken.',
          'Why would God tell his people to accept the yoke of Babylon?'),
        play('je27-game', 'unscramble', 'Play: unscramble', { scrambleWords: ['YOKE', 'BONDS', 'KING', 'SERVANT', 'BABYLON', 'VESSELS', 'PROPHETS', 'SERVE'] }),
        read('je28-read', 28, null, 'Read Jeremiah 28 — Hananiah breaks the yoke',
          'The prophet Hananiah announces that within two years God will break Babylon’s yoke, and he snaps the wooden yoke off Jeremiah’s neck. Jeremiah says, “Amen: the LORD do so,” but warns that true prophets are proven by fulfillment. God replies: Hananiah broke a wooden yoke, but an iron one is coming. Hananiah dies that year.',
          'How can you tell the difference between a hopeful message and a true one?'),
        read('je29-read', 29, null, 'Read Jeremiah 29 — a letter to the exiles',
          'Jeremiah writes to the exiles in Babylon: build houses, plant gardens, marry, “seek the peace of the city... and pray unto the LORD for it.” After seventy years God will bring them home. “For I know the thoughts that I think toward you... thoughts of peace, and not of evil, to give you an expected end... And ye shall seek me, and find me, when ye shall search for me with all your heart.”',
          'Where is God asking you to “seek the peace of the city” where you are?'),
        play('je29-game', 'versebuilder', 'Play: rebuild the verse'),
        summary('je-yoke-summary', 'Jeremiah 26-29: The Big Picture',
          'Jeremiah is put on trial for prophesying against the temple, but elders remember Micah and he is spared. God has Jeremiah wear a yoke as a sign that the nations must serve Babylon. The prophet Hananiah breaks the yoke and promises quick deliverance, but God says an iron yoke is coming, and Hananiah dies. Jeremiah writes to the exiles to settle down, pray for Babylon, and trust that God has plans of peace and a future for them.',
          'Jeremiah 29:11 is one of the most loved verses in the Bible. It was written to people in exile, promising hope on God’s timeline, not theirs.',
          'How does knowing the context of Jeremiah 29:11 change how you hold onto it?'),
        play('je-yoke-finale', 'crossword', 'Finale: crossword — wearing the yoke', { crossword: CW.cw_je_yoke })
      ]
    },

    // ------------------------------------------------------------ Jeremiah 30-33
    {
      id: 'je-newcovenant',
      title: 'The New Covenant',
      range: 'Jeremiah 30–33',
      color: 'brass',
      beats: [
        read('je30-read', 30, null, 'Read Jeremiah 30 — I will restore health unto thee',
          'God tells Jeremiah to write a book of hope. A day of great trouble, “the time of Jacob’s trouble,” is coming, “but he shall be saved out of it.” Their wound seems incurable, “For I will restore health unto thee, and I will heal thee of thy wounds.” “Ye shall be my people, and I will be your God.”',
          'Where do you need God to heal a wound that seems incurable?'),
        read('je31-read', 31, null, 'Read Jeremiah 31 — a new covenant',
          '“I have loved thee with an everlasting love.” Rachel weeps for her children, but God says, “Refrain thy voice from weeping.” Then the great promise: “I will make a new covenant with the house of Israel... I will put my law in their inward parts, and write it in their hearts... for I will forgive their iniquity, and I will remember their sin no more.”',
          'What difference does it make to have God’s law written on your heart?'),
        play('je31-game', 'fillblank', 'Play: fill in the blank'),
        read('je32-read', 32, null, 'Read Jeremiah 32 — buying a field during a siege',
          'Babylon besieges Jerusalem, and Jeremiah is in prison. Yet God tells him to buy a field in Anathoth, a sign that “Houses and fields and vineyards shall be possessed again in this land.” Jeremiah prays, “there is nothing too hard for thee.” God replies, “Behold, I am the LORD, the God of all flesh: is there any thing too hard for me?”',
          'What “field” might God be asking you to buy in hope?'),
        play('je32-game', 'versebuilder', 'Play: rebuild the verse'),
        read('je33-read', 33, null, 'Read Jeremiah 33 — call unto me',
          'While Jeremiah is still in prison, God says, “Call unto me, and I will answer thee, and shew thee great and mighty things.” Joy will return to the empty streets: “the voice of the bridegroom, and the voice of the bride.” The righteous Branch will come, and God’s covenant with David is as sure as day and night.',
          'What would you like to call to God about today?'),
        play('je33-game', 'wordsearch', 'Play: word search', words('Great and mighty things', ['CALL', 'ANSWER', 'MIGHTY', 'HEALTH', 'CURE', 'BRIDEGROOM', 'BRIDE', 'BRANCH'])),
        summary('je-newcovenant-summary', 'Jeremiah 30-33: The Big Picture',
          'In the middle of Jeremiah’s warnings comes the Book of Consolation. God promises to heal wounds that seem incurable and bring his people home. He has loved them with an everlasting love, and will make a new covenant, writing his law on their hearts and forgetting their sins. During the siege, Jeremiah buys a field as a sign that life will return, because nothing is too hard for God. God invites him to call and promises great things, joy in the streets, and a righteous Branch from David.',
          'The new covenant of Jeremiah 31 is quoted in Hebrews and fulfilled by Jesus, who at the Last Supper called the cup the new testament in his blood.',
          'How does Jeremiah’s new covenant shape how you understand the Lord’s Supper?'),
        play('je-newcovenant-finale', 'crossword', 'Finale: crossword — the new covenant', { crossword: CW.cw_je_newcovenant })
      ]
    },

    // ------------------------------------------------------------ Jeremiah 34-38
    {
      id: 'je-scroll',
      title: 'The Burned Scroll',
      range: 'Jeremiah 34–38',
      color: 'brass',
      beats: [
        read('je34-read', 34, null, 'Read Jeremiah 34 — broken promises to slaves',
          'During the siege, Zedekiah and the people make a covenant to free their Hebrew slaves, as the law commands. But when Babylon’s army briefly withdraws, they take the slaves back. God says, “Ye... polluted my name.” Since they have not proclaimed liberty, God says, “I proclaim a liberty for you,” to the sword.',
          'Why is keeping promises when pressure lifts a test of real faith?'),
        read('je35-read', 35, null, 'Read Jeremiah 35 — the faithful Rechabites',
          'Jeremiah brings the Rechabite family into the temple and sets wine before them. They refuse: their ancestor Jonadab commanded them never to drink wine, and they have obeyed for generations. God contrasts them with Judah: these keep a human father’s command, but my people won’t listen to me.',
          'What example of faithfulness have you seen that challenged you?'),
        play('je35-game', 'unscramble', 'Play: unscramble', { scrambleWords: ['RECHABITES', 'JONADAB', 'WINE', 'TENTS', 'VINEYARD', 'OBEYED', 'FATHER', 'STAND'] }),
        read('je36-read', 36, null, 'Read Jeremiah 36 — the king burns the scroll',
          'God tells Jeremiah to write all his words on a scroll. Baruch the scribe writes it and reads it at the temple. Officials bring it to King Jehoiakim, who sits by a fire, cuts off sections with a penknife as they are read, and burns it all. God simply says: take another roll and write it again, with even more words added.',
          'What does it tell you that God’s word cannot be destroyed by burning it?'),
        play('je36-game', 'wordsearch', 'Play: word search', words('The scroll', ['ROLL', 'BARUCH', 'SCRIBE', 'INK', 'JEHOIAKIM', 'PENKNIFE', 'FIRE', 'HEARTH'])),
        read('je37-read', 37, null, 'Read Jeremiah 37 — arrested as a deserter',
          'Egypt’s army comes and Babylon temporarily withdraws. Zedekiah asks Jeremiah to pray, but Jeremiah says Babylon will return. When Jeremiah tries to visit his land, he is accused of deserting to Babylon and thrown into a dungeon. Zedekiah secretly asks, “Is there any word from the LORD?” “There is,” says Jeremiah: you will be delivered to Babylon.',
          'Why do you think Zedekiah kept asking for God’s word but never obeyed it?'),
        read('je38-read', 38, null, 'Read Jeremiah 38 — rescued from the cistern',
          'The officials lower Jeremiah into a muddy cistern to die. Ebed-melech, an Ethiopian servant in the palace, goes to the king and pleads for him, then lowers soft rags and ropes to pull Jeremiah out. Zedekiah again meets Jeremiah in secret, and Jeremiah urges him to surrender. The king is too afraid.',
          'Who is an Ebed-melech in your life, someone who acted courageously for you?'),
        play('je38-game', 'fillblank', 'Play: fill in the blank'),
        summary('je-scroll-summary', 'Jeremiah 34-38: The Big Picture',
          'As Jerusalem’s end draws near, its leaders break a covenant to free their slaves, while the Rechabites show what faithful obedience looks like. Jeremiah dictates his prophecies to Baruch, and King Jehoiakim cuts up and burns the scroll, but God has it written again. Jeremiah is arrested as a deserter and imprisoned. Zedekiah secretly seeks God’s word but won’t obey it. Officials throw Jeremiah into a muddy cistern, and Ebed-melech, an Ethiopian servant, courageously rescues him.',
          'Jehoiakim tried to destroy God’s word, but it was simply rewritten with more added. Every attempt to silence God’s word has failed, and every attempt still will.',
          'How can you respond to God’s word with obedience rather than secret curiosity?'),
        play('je-scroll-finale', 'crossword', 'Finale: crossword — the burned scroll', { crossword: CW.cw_je_scroll })
      ]
    },

    // ------------------------------------------------------------ Jeremiah 39-45
    {
      id: 'je-fall',
      title: 'Jerusalem Falls',
      range: 'Jeremiah 39–45',
      color: 'brass',
      beats: [
        read('je39-read', 39, null, 'Read Jeremiah 39 — the city is broken up',
          'In the eleventh year of Zedekiah, the city wall is breached. Zedekiah flees but is captured at Jericho. He watches his sons killed, then his eyes are put out, and he is taken to Babylon in chains. The city and temple are burned. But Nebuchadnezzar orders Jeremiah cared for, and God promises Ebed-melech, “because thou hast put thy trust in me,” he will live.',
          'How did God keep his word, both in judgment and in protection?'),
        read('je40-read', 40, null, 'Read Jeremiah 40 — Gedaliah the governor',
          'Jeremiah is released and chooses to stay in the land with the poor who remain. Babylon appoints Gedaliah as governor at Mizpah, and scattered Jews return to gather harvest. Gedaliah is warned that Ishmael plans to kill him, but he refuses to believe it.',
          'Why might Jeremiah have chosen to stay with the poor rather than go to comfort in Babylon?'),
        read('je41-read', 41, null, 'Read Jeremiah 41 — Ishmael’s treachery',
          'Ishmael, a member of the royal family, murders Gedaliah at a meal, along with others, and throws bodies into a cistern. He takes the remaining people captive. Johanan and the captains rescue them, but now they are terrified of Babylon’s revenge and head toward Egypt.',
          'How does fear push people toward bad decisions?'),
        play('je41-game', 'wordsearch', 'Play: word search', words('After the fall', ['GEDALIAH', 'MIZPAH', 'ISHMAEL', 'JOHANAN', 'CAPTAINS', 'PIT', 'CHIMHAM', 'EGYPT'])),
        read('je42-read', 42, null, 'Read Jeremiah 42 — we will obey',
          'The remnant asks Jeremiah to pray for guidance, promising, “Whether it be good, or whether it be evil, we will obey the voice of the LORD.” Ten days later God answers: stay in the land and I will build you up; “be not afraid of the king of Babylon.” But if you go to Egypt, the sword you fear will find you there.',
          'Have you ever asked God for guidance with your mind already made up?'),
        play('je42-game', 'fillblank', 'Play: fill in the blank'),
        read('je43-read', 43, null, 'Read Jeremiah 43 — into Egypt anyway',
          'Johanan and the proud men say, “Thou speakest falsely.” They take everyone to Egypt, including Jeremiah and Baruch. At Tahpanhes, God has Jeremiah bury large stones at Pharaoh’s palace entrance: Nebuchadnezzar will set his throne right here.',
          'What does it look like to say “you speak falsely” to God’s word when it isn’t what we want?'),
        read('je44-read', 44, null, 'Read Jeremiah 44 — the queen of heaven',
          'In Egypt, the Jews burn incense to “the queen of heaven,” a goddess. When Jeremiah confronts them, they say things went better when they worshiped her. Jeremiah answers that their idolatry is exactly why disaster came. “All the remnant of Judah... shall know whose words shall stand, mine, or theirs.”',
          'How do people misread their circumstances to justify what they want?'),
        play('je44-game', 'unscramble', 'Play: unscramble', { scrambleWords: ['PATHROS', 'NOPH', 'INCENSE', 'QUEEN', 'HEAVEN', 'CAKES', 'REMNANT', 'HOPHRA'] }),
        read('je45-read', 45, null, 'Read Jeremiah 45 — a word for Baruch',
          'A short personal word to Baruch, Jeremiah’s scribe, who is worn out with grief: “Seekest thou great things for thyself? seek them not.” God is tearing down what he built, but promises Baruch, “thy life will I give unto thee for a prey in all places whither thou goest.”',
          'What “great things for yourself” might God be asking you to set down?'),
        summary('je-fall-summary', 'Jeremiah 39-45: The Big Picture',
          'Jerusalem falls exactly as Jeremiah warned. Zedekiah is captured and blinded, and the city is burned, yet Jeremiah and Ebed-melech are protected. Jeremiah stays with the poor under Governor Gedaliah, until Ishmael murders Gedaliah. The terrified remnant asks Jeremiah for God’s guidance, promising to obey, then rejects God’s answer to stay and flees to Egypt, dragging Jeremiah along. There they worship the queen of heaven. God gives a tender word to weary Baruch: do not seek great things for yourself.',
          'Even after Jerusalem falls, the people repeat the same pattern: asking for God’s word but refusing to obey it. Disaster alone does not change a heart; only turning to God does.',
          'What would it look like to truly obey when God’s answer is not what you hoped?'),
        play('je-fall-finale', 'crossword', 'Finale: crossword — jerusalem falls', { crossword: CW.cw_je_fall })
      ]
    },

    // ------------------------------------------------------------ Jeremiah 46-51
    {
      id: 'je-nations',
      title: 'The Cup of the Nations',
      range: 'Jeremiah 46–51',
      color: 'brass',
      beats: [
        read('je46-read', 46, null, 'Read Jeremiah 46 — Egypt at Carchemish',
          'God’s judgment on the nations begins with Egypt. Pharaoh Necho’s army is defeated by Nebuchadnezzar at Carchemish by the Euphrates. Egypt rose up like the Nile in flood, but stumbled and fell. Yet God tells Israel, “Fear thou not, O Jacob my servant, saith the LORD: for I am with thee.”',
          'How does God’s word to Jacob encourage you when the world’s powers are shaking?'),
        read('je47-read', 47, null, 'Read Jeremiah 47 — the Philistines',
          'Waters rise out of the north, an overflowing flood against the Philistines of Gaza and Ashkelon. Fathers flee so fast they don’t look back for their children. “O thou sword of the LORD, how long will it be ere thou be quiet?” It cannot rest, for the LORD has given it a charge.',
          'What does this short chapter teach about God’s judgment being purposeful?'),
        read('je48-read', 48, null, 'Read Jeremiah 48 — Moab settled on his lees',
          'Moab has been at ease from its youth, “settled on his lees,” like wine never poured from vessel to vessel, so its pride has never changed. Its god Chemosh will go into captivity. Jeremiah mourns: “mine heart shall sound for Moab like pipes.” Yet the chapter ends: “Yet will I bring again the captivity of Moab in the latter days.”',
          'How can ease and comfort keep a heart from changing?'),
        play('je48-game', 'wordsearch', 'Play: word search', words('Moab', ['MOAB', 'CHEMOSH', 'LEES', 'VESSEL', 'PRIDE', 'PIPES', 'HORN', 'CAPTIVITY'])),
        read('je49-read', 49, null, 'Read Jeremiah 49 — Ammon, Edom, Damascus, Elam',
          'Judgment comes to Ammon, Edom, Damascus, Kedar, Hazor, and Elam. Edom thought itself safe in rocky heights: “though thou shouldest make thy nest as high as the eagle, I will bring thee down from thence.” Yet God also says to Edom, “Leave thy fatherless children, I will preserve them alive; and let thy widows trust in me.”',
          'Where are you tempted to build your “nest” high, out of reach of God?'),
        read('je50-read', 50, null, 'Read Jeremiah 50 — Babylon’s turn',
          '“Babylon is taken.” The great empire that destroyed Jerusalem will fall to a nation from the north. Israel and Judah will come together, weeping, seeking the LORD, joining him “in a perpetual covenant that shall not be forgotten.” “Their Redeemer is strong; the LORD of hosts is his name.”',
          'What does it mean to you that “their Redeemer is strong”?'),
        play('je50-game', 'unscramble', 'Play: unscramble', { scrambleWords: ['BABYLON', 'TAKEN', 'MERODACH', 'NORTH', 'PERPETUAL', 'COVENANT', 'REDEEMER', 'STRONG'] }),
        read('je51-read', 51, null, 'Read Jeremiah 51 — a stone in the Euphrates',
          'God declares Babylon a golden cup that made the nations drunk, now suddenly broken. “Flee out of the midst of Babylon.” Jeremiah writes all these words in a book and sends it with Seraiah, who is to read it in Babylon, tie a stone to it, and throw it into the Euphrates: “Thus shall Babylon sink, and shall not rise.”',
          'How does Babylon’s fall encourage you that evil powers will not last forever?'),
        play('je51-game', 'fillblank', 'Play: fill in the blank'),
        summary('je-nations-summary', 'Jeremiah 46-51: The Big Picture',
          'Jeremiah was called as a prophet to the nations, and these chapters carry God’s word to them. Egypt is defeated at Carchemish, the Philistines are flooded, proud Moab is emptied of its complacency, and Ammon, Edom, Damascus, and Elam are judged, though God shows mercy to widows and promises future restoration to some. Finally, Babylon itself, the empire that destroyed Jerusalem, will fall. Jeremiah’s words are tied to a stone and sunk in the Euphrates as a sign that Babylon will sink and never rise.',
          'Revelation echoes Jeremiah 50 and 51 when it describes the fall of Babylon the great, the final picture of every proud power that opposes God.',
          'How does it change your outlook to know God will judge every proud power?'),
        play('je-nations-finale', 'crossword', 'Finale: crossword — the cup of the nations', { crossword: CW.cw_je_nations })
      ]
    },

    // ------------------------------------------------------------ Jeremiah 52
    {
      id: 'je-end',
      title: 'The Last Word',
      range: 'Jeremiah 52',
      color: 'brass',
      beats: [
        read('je52-read', 52, null, 'Read Jeremiah 52 — the fall remembered, and a lifted head',
          'The book ends with a historical summary: Zedekiah’s rebellion, the eighteen-month siege, the famine, the breach in the wall, the burning of the temple, and the bronze pillars broken and carried away. But the very last verses show hope: in Babylon, King Evil-merodach releases King Jehoiachin from prison, speaks kindly to him, and gives him a seat at his table for the rest of his life.',
          'Why do you think Jeremiah ends with a small act of kindness to a captive king?'),
        summary('je-end-summary', 'Jeremiah 52: The Big Picture',
          'Jeremiah’s book closes by retelling the fall of Jerusalem in plain detail: the siege, the famine, Zedekiah’s capture, the destruction of the temple, and the deportations. Every warning Jeremiah gave came true. But the final scene is a quiet sign of hope: Jehoiachin, a king of David’s line, is lifted from prison in Babylon and eats at the king’s table. David’s family is not finished, and God’s promises to bring his people home still stand.',
          'Jeremiah spent his whole life warning a people who would not listen. Yet his book ends not in despair but with a flicker of grace.',
          'Looking back on Jeremiah, what has God shown you about faithfulness when no one listens?'),
        play('je-end-finale', 'crossword', 'Finale: crossword — true', { crossword: CW.cw_je_end })
      ]
    }

  );
})();
