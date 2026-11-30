// js/arcs/66-revelation.js
// Story arcs for the book of Revelation: The revelation of Jesus Christ to John on Patmos: the seven churches, the throne and the
// Lamb, seals, trumpets, the dragon, Babylon's fall, and a new heaven and a new earth.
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
  const BOOK = 'Revelation';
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
    cw_rev_churches: [
      { word: 'PATMOS', clue: 'John was on this isle', row: 1, col: 8, dir: 'down' },
      { word: 'TRUMPET', clue: 'A great voice, as of a ___', row: 0, col: 4, dir: 'down' },
      { word: 'SMYRNA', clue: 'Be thou faithful unto death', row: 1, col: 10, dir: 'down' },
      { word: 'OMEGA', clue: 'I am Alpha and ___', row: 0, col: 6, dir: 'down' },
      { word: 'FIRST', clue: 'Thou hast left thy ___ love', row: 6, col: 0, dir: 'across' },
      { word: 'CROWN', clue: 'I will give thee a ___ of life', row: 5, col: 2, dir: 'down' },
      { word: 'LUKEWARM', clue: 'Neither cold nor hot', row: 2, col: 3, dir: 'across' },
      { word: 'KNOCK', clue: 'I stand at the door, and ___', row: 9, col: 1, dir: 'across' }
    ],
    cw_rev_throne: [
      { word: 'THRONE', clue: 'A ___ was set in heaven', row: 0, col: 2, dir: 'across' },
      { word: 'RAINBOW', clue: 'Round about the throne, like an emerald', row: 0, col: 4, dir: 'down' },
      { word: 'ELDERS', clue: 'Four and twenty of them', row: 0, col: 7, dir: 'down' },
      { word: 'ALMIGHTY', clue: 'Holy, holy, holy, Lord God ___', row: 0, col: 0, dir: 'down' },
      { word: 'SEALS', clue: 'The book was sealed with seven', row: 5, col: 7, dir: 'across' },
      { word: 'LION', clue: 'The ___ of the tribe of Juda', row: 2, col: 2, dir: 'down' },
      { word: 'LAMB', clue: 'Worthy is the ___ that was slain', row: 4, col: 9, dir: 'down' },
      { word: 'MULTITUDE', clue: 'A great ___, which no man could number', row: 2, col: 0, dir: 'across' }
    ],
    cw_rev_trumpets: [
      { word: 'SILENCE', clue: 'There was ___ in heaven about half an hour', row: 0, col: 6, dir: 'down' },
      { word: 'INCENSE', clue: 'The prayers of the saints rose with it', row: 1, col: 6, dir: 'across' },
      { word: 'WORMWOOD', clue: 'The name of the star', row: 4, col: 3, dir: 'down' },
      { word: 'LOCUSTS', clue: 'They came out of the smoke of the pit', row: 0, col: 0, dir: 'across' },
      { word: 'REPENTED', clue: 'Yet they ___ not', row: 6, col: 3, dir: 'across' },
      { word: 'HONEY', clue: 'In thy mouth sweet as ___', row: 9, col: 2, dir: 'across' },
      { word: 'WITNESSES', clue: 'Two of them prophesied', row: 4, col: 3, dir: 'across' },
      { word: 'REIGN', clue: 'He shall ___ for ever and ever', row: 8, col: 5, dir: 'down' }
    ],
    cw_rev_dragon: [
      { word: 'DRAGON', clue: 'A great red one', row: 2, col: 6, dir: 'across' },
      { word: 'MICHAEL', clue: 'He and his angels fought', row: 0, col: 1, dir: 'down' },
      { word: 'SERPENT', clue: 'That old ___, called the Devil', row: 0, col: 7, dir: 'down' },
      { word: 'TESTIMONY', clue: 'They overcame by the word of their ___', row: 5, col: 0, dir: 'across' },
      { word: 'BEAST', clue: 'It rose up out of the sea', row: 0, col: 4, dir: 'across' },
      { word: 'MARK', clue: 'No man might buy or sell, save he had the ___', row: 5, col: 5, dir: 'down' },
      { word: 'SION', clue: 'The Lamb stood on mount ___', row: 1, col: 0, dir: 'across' },
      { word: 'GOSPEL', clue: 'The everlasting ___', row: 1, col: 10, dir: 'down' }
    ],
    cw_rev_babylon: [
      { word: 'GLASS', clue: 'A sea of ___ mingled with fire', row: 5, col: 2, dir: 'across' },
      { word: 'MOSES', clue: 'They sing the song of ___ and the Lamb', row: 11, col: 0, dir: 'across' },
      { word: 'BOWLS', clue: 'Seven golden vials (modern word)', row: 9, col: 2, dir: 'across' },
      { word: 'ARMAGEDDON', clue: 'The place where the kings were gathered', row: 3, col: 1, dir: 'across' },
      { word: 'DONE', clue: 'It is ___', row: 2, col: 9, dir: 'down' },
      { word: 'SCARLET', clue: 'The woman sat upon a ___ coloured beast', row: 7, col: 3, dir: 'across' },
      { word: 'LORDS', clue: 'He is Lord of ___, and King of kings', row: 0, col: 7, dir: 'down' },
      { word: 'MILLSTONE', clue: 'Cast into the sea like a great ___', row: 3, col: 3, dir: 'down' }
    ],
    cw_rev_new: [
      { word: 'ALLELUIA', clue: 'Heaven’s cry of praise', row: 6, col: 1, dir: 'down' },
      { word: 'MARRIAGE', clue: 'The ___ supper of the Lamb', row: 6, col: 0, dir: 'across' },
      { word: 'FAITHFUL', clue: 'He that sat on the white horse was called ___ and True', row: 13, col: 0, dir: 'across' },
      { word: 'THRONE', clue: 'A great white ___', row: 1, col: 1, dir: 'across' },
      { word: 'JERUSALEM', clue: 'The holy city, new ___', row: 9, col: 0, dir: 'across' },
      { word: 'TEARS', clue: 'God shall wipe away all ___', row: 3, col: 3, dir: 'down' },
      { word: 'NEW', clue: 'Behold, I make all things ___', row: 8, col: 7, dir: 'down' },
      { word: 'HEALING', clue: 'The leaves were for the ___ of the nations', row: 0, col: 6, dir: 'down' }
    ]
  };

  STORY_ARCS.push(

    // ------------------------------------------------------------ Revelation 1-3
    {
      id: 'rev-churches',
      title: 'Letters to the Seven Churches',
      range: 'Revelation 1–3',
      color: 'brass',
      beats: [
        read('rev1-read', 1, null, 'Read Revelation 1 — Alpha and Omega',
          '“The Revelation of Jesus Christ.” John, exiled on the island of Patmos, is “in the Spirit on the Lord’s day” and hears a voice like a trumpet. He sees the risen Jesus among seven golden lampstands, with eyes like fire and a face like the sun, and falls as dead. Jesus lays his right hand on him: “Fear not; I am the first and the last: I am he that liveth, and was dead; and, behold, I am alive for evermore.”',
          'How does this picture of the risen Jesus change how you see him?'),
        play('rev1-game', 'fillblank', 'Play: fill in the blank'),
        read('rev2-read', 2, null, 'Read Revelation 2 — thou hast left thy first love',
          'Jesus speaks to four churches. To Ephesus: you work hard, “Nevertheless I have somewhat against thee, because thou hast left thy first love.” To Smyrna, poor and suffering: “be thou faithful unto death, and I will give thee a crown of life.” Pergamos and Thyatira are tolerating false teaching. To each he promises a reward “To him that overcometh.”',
          'How is your “first love” for Jesus right now?'),
        play('rev2-game', 'memorymatch', 'Play: memory match — what goes together', { pairs: [['Ephesus', 'Left thy first love'], ['Smyrna', 'Faithful unto death'], ['Pergamos', 'Where Satan’s seat is'], ['Thyatira', 'That woman Jezebel'], ['Sardis', 'A name that thou livest'], ['Philadelphia', 'An open door'], ['Laodicea', 'Neither cold nor hot']] }),
        read('rev3-read', 3, null, 'Read Revelation 3 — I stand at the door and knock',
          'Sardis has “a name that thou livest, and art dead.” Philadelphia, weak but faithful, is given “an open door, and no man can shut it.” Laodicea is lukewarm, “neither cold nor hot,” and thinks it is rich while it is “wretched, and miserable, and poor, and blind, and naked.” Yet Jesus says, “Behold, I stand at the door, and knock: if any man hear my voice, and open the door, I will come in to him, and will sup with him.”',
          'Where might Jesus be knocking at the door of your heart?'),
        play('rev3-game', 'versebuilder', 'Play: rebuild the verse'),
        summary('rev-churches-summary', 'Revelation 1-3: The Big Picture',
          'Revelation is the unveiling of Jesus Christ given to John, exiled on Patmos. John sees the risen Lord in glory, walking among seven golden lampstands, which are his churches, and Jesus tells him not to fear, for he holds the keys of death. Jesus sends personal messages to seven churches in Asia. He praises their faithfulness and endurance, rebukes lost first love, compromise, deadness, and lukewarmness, and promises rewards to all who overcome. To the lukewarm he still says: I stand at the door and knock.',
          'Before Revelation shows us beasts and battles, it shows us Jesus walking among his churches, knowing them, correcting them, and loving them.',
          'Which church’s message most applies to you, and how will you respond?'),
        play('rev-churches-finale', 'crossword', 'Finale: crossword — letters to the seven churches', { crossword: CW.cw_rev_churches })
      ]
    },

    // ------------------------------------------------------------ Revelation 4-7
    {
      id: 'rev-throne',
      title: 'The Throne and the Lamb',
      range: 'Revelation 4–7',
      color: 'brass',
      beats: [
        read('rev4-read', 4, null, 'Read Revelation 4 — holy, holy, holy',
          'A door opens in heaven. John sees a throne, and one sitting on it shining like jasper, with a rainbow like emerald. Twenty-four elders and four living creatures worship day and night: “Holy, holy, holy, Lord God Almighty, which was, and is, and is to come.” The elders cast their crowns: “Thou art worthy, O Lord, to receive glory and honour and power: for thou hast created all things.”',
          'What does it mean to you that heaven’s worship never stops?'),
        play('rev4-game', 'fillblank', 'Play: fill in the blank'),
        read('rev5-read', 5, null, 'Read Revelation 5 — worthy is the Lamb',
          'God holds a scroll sealed with seven seals, and no one is worthy to open it. John weeps. Then an elder says, “Behold, the Lion of the tribe of Juda... hath prevailed.” John looks and sees “a Lamb as it had been slain.” All heaven sings a new song: “for thou wast slain, and hast redeemed us to God by thy blood out of every kindred, and tongue, and people, and nation.” “Worthy is the Lamb that was slain.”',
          'Why do you think the Lion turns out to be a slain Lamb?'),
        play('rev5-game', 'versebuilder', 'Play: rebuild the verse'),
        read('rev6-read', 6, null, 'Read Revelation 6 — the seals opened',
          'The Lamb opens the seals. Four horsemen ride out: conquest, war, famine, and death. The souls of martyrs cry, “How long, O Lord?” and are told to rest a little while. At the sixth seal the sky rolls up like a scroll, and the mighty hide in caves, crying, “the great day of his wrath is come; and who shall be able to stand?”',
          'How do the martyrs’ “how long” prayers give you permission to ask honest questions?'),
        read('rev7-read', 7, null, 'Read Revelation 7 — a great multitude',
          'Before more judgment, God’s servants are sealed. Then John sees “a great multitude, which no man could number, of all nations, and kindreds, and people, and tongues,” clothed in white with palms in their hands, crying, “Salvation to our God.” They have “washed their robes, and made them white in the blood of the Lamb.” “And God shall wipe away all tears from their eyes.”',
          'What does the picture of every nation worshiping together stir in you?'),
        play('rev7-game', 'wordsearch', 'Play: word search', words('Every nation', ['MULTITUDE', 'NATIONS', 'KINDREDS', 'TONGUES', 'WHITE', 'PALMS', 'ROBES', 'TEARS'])),
        summary('rev-throne-summary', 'Revelation 4-7: The Big Picture',
          'John is taken up to heaven and sees God on his throne surrounded by worshipers crying “Holy, holy, holy.” God holds a sealed scroll that no one can open, until the Lion of Judah appears as a Lamb who was slain, and all heaven sings that he is worthy because he redeemed people from every nation by his blood. The Lamb opens the seals, releasing conquest, war, famine, and death, while martyrs cry out for justice. God seals his servants, and John sees a countless multitude from every nation, washed in the Lamb’s blood, whose tears God will wipe away.',
          'The center of Revelation is not a beast or a battle; it is a throne, and a Lamb who was slain. Everything else in the book is seen from there.',
          'How does seeing God on his throne change the way you face chaos in the world?'),
        play('rev-throne-finale', 'crossword', 'Finale: crossword — the throne and the lamb', { crossword: CW.cw_rev_throne })
      ]
    },

    // ------------------------------------------------------------ Revelation 8-11
    {
      id: 'rev-trumpets',
      title: 'Seven Trumpets',
      range: 'Revelation 8–11',
      color: 'brass',
      beats: [
        read('rev8-read', 8, null, 'Read Revelation 8 — silence in heaven',
          'When the seventh seal is opened, “there was silence in heaven about the space of half an hour.” The prayers of the saints rise like incense before God, then fire is thrown to the earth. Seven angels prepare seven trumpets. The first four bring hail and fire, a burning mountain into the sea, a star called Wormwood poisoning the waters, and darkness on a third of the sun.',
          'What does it mean that the prayers of the saints rise before God like incense?'),
        read('rev9-read', 9, null, 'Read Revelation 9 — yet they repented not',
          'The fifth and sixth trumpets bring terrible locusts from the pit and a vast army from the Euphrates. A third of mankind dies. Yet those who survive “repented not of the works of their hands, that they should not worship devils, and idols.” Judgment alone does not change hard hearts.',
          'Why do you think people keep refusing to repent even under judgment?'),
        play('rev9-game', 'unscramble', 'Play: unscramble', { scrambleWords: ['TRUMPET', 'STAR', 'PIT', 'LOCUSTS', 'SCORPIONS', 'EUPHRATES', 'HORSEMEN', 'REPENTED'] }),
        read('rev10-read', 10, null, 'Read Revelation 10 — the little book',
          'A mighty angel stands with one foot on the sea and one on the land, holding a little open book. John is told to eat it: “it shall make thy belly bitter, but it shall be in thy mouth sweet as honey,” like Ezekiel. “Thou must prophesy again before many peoples, and nations, and tongues, and kings.”',
          'How is God’s word both sweet and hard to carry?'),
        read('rev11-read', 11, null, 'Read Revelation 11 — the kingdoms of this world',
          'Two witnesses prophesy, are killed, and then rise again before their enemies. Then the seventh trumpet sounds, and great voices in heaven say, “The kingdoms of this world are become the kingdoms of our Lord, and of his Christ; and he shall reign for ever and ever.” The elders fall down and worship, and God’s temple in heaven opens, showing the ark of his covenant.',
          'What does it mean to you that Christ will reign forever and ever?'),
        play('rev11-game', 'wordsearch', 'Play: word search', words('He shall reign', ['WITNESSES', 'OLIVE', 'CANDLESTICKS', 'SEVENTH', 'KINGDOMS', 'CHRIST', 'REIGN', 'ARK'])),
        summary('rev-trumpets-summary', 'Revelation 8-11: The Big Picture',
          'When the seventh seal is opened, heaven falls silent, and the prayers of the saints rise to God. Seven trumpets sound, bringing judgments on land, sea, waters, and sky, echoing the plagues of Egypt, and then demonic locusts and a huge army. Yet survivors refuse to repent of their idols. John eats a little scroll, sweet and bitter, and is sent to prophesy again. Two witnesses testify, die, and rise. At the seventh trumpet, heaven announces that the kingdom of the world has become the kingdom of our Lord and of his Christ.',
          'The trumpets warn the world, like the plagues on Egypt. But the final trumpet announces the best news: Christ shall reign for ever and ever.',
          'How does the promise of Christ’s reign help you hold on through hard times?'),
        play('rev-trumpets-finale', 'crossword', 'Finale: crossword — seven trumpets', { crossword: CW.cw_rev_trumpets })
      ]
    },

    // ------------------------------------------------------------ Revelation 12-14
    {
      id: 'rev-dragon',
      title: 'The Dragon and the Lamb',
      range: 'Revelation 12–14',
      color: 'brass',
      beats: [
        read('rev12-read', 12, null, 'Read Revelation 12 — the woman and the dragon',
          'A sign in heaven: a woman clothed with the sun gives birth to a son who will rule the nations, and a great red dragon tries to devour him. The child is caught up to God. Michael and his angels fight the dragon, “that old serpent, called the Devil, and Satan,” and cast him out. “And they overcame him by the blood of the Lamb, and by the word of their testimony; and they loved not their lives unto the death.”',
          'How do believers overcome the enemy, according to verse 11?'),
        read('rev13-read', 13, null, 'Read Revelation 13 — the beasts',
          'A beast rises from the sea with ten horns and seven heads, given power by the dragon, and the world wonders and worships it: “Who is like unto the beast?” A second beast from the earth deceives people and forces them to take the mark of the beast to buy or sell. “Here is the patience and the faith of the saints.”',
          'Where do you see the world being amazed by power that sets itself against God?'),
        play('rev13-game', 'memorymatch', 'Play: memory match — what goes together', { pairs: [['Dragon', 'That old serpent'], ['Michael', 'Fought against the dragon'], ['Sea beast', 'Ten horns, seven heads'], ['Mark', 'In the right hand or forehead'], ['Six hundred', 'Threescore and six'], ['Babylon', 'That great city is fallen'], ['Mount Sion', 'The Lamb stood on it']] }),
        read('rev14-read', 14, null, 'Read Revelation 14 — the everlasting gospel',
          'The Lamb stands on Mount Sion with 144,000 who follow him wherever he goes. An angel flies with “the everlasting gospel to preach unto them that dwell on the earth.” “Fear God, and give glory to him.” Another cries, “Babylon is fallen.” A voice says, “Blessed are the dead which die in the Lord from henceforth.” Then the harvest of the earth is reaped.',
          'What does it mean to “follow the Lamb whithersoever he goeth”?'),
        summary('rev-dragon-summary', 'Revelation 12-14: The Big Picture',
          'Revelation pulls back the curtain on the spiritual war behind history. A woman gives birth to a son who will rule the nations, and a great dragon, Satan, tries to destroy him but is defeated and thrown down. Believers overcome him by the blood of the Lamb and their testimony. The dragon raises two beasts, one from the sea and one from the earth, who demand worship and control buying and selling. But the Lamb stands on Mount Zion with his people, angels proclaim the everlasting gospel, and Babylon’s fall is announced.',
          'Revelation 12 shows that the cross was the decisive victory. The dragon is furious because he knows his time is short, and the Lamb has already won.',
          'How does knowing the enemy is already defeated encourage you?'),
        play('rev-dragon-finale', 'crossword', 'Finale: crossword — the dragon and the lamb', { crossword: CW.cw_rev_dragon })
      ]
    },

    // ------------------------------------------------------------ Revelation 15-18
    {
      id: 'rev-babylon',
      title: 'Babylon Is Fallen',
      range: 'Revelation 15–18',
      color: 'brass',
      beats: [
        read('rev15-read', 15, null, 'Read Revelation 15 — the song of Moses and the Lamb',
          'Those who overcame the beast stand on a sea of glass mingled with fire, holding harps. They sing “the song of Moses the servant of God, and the song of the Lamb, saying, Great and marvellous are thy works, Lord God Almighty; just and true are thy ways, thou King of saints.” Seven angels receive seven bowls of God’s wrath.',
          'Why do you think the victors sing the song of Moses, from the Red Sea?'),
        read('rev16-read', 16, null, 'Read Revelation 16 — the seven bowls',
          'The bowls are poured out: sores, seas turned to blood, scorching sun, darkness, and the drying of the Euphrates. The nations gather at a place called Armageddon. Still people “blasphemed the God of heaven... and repented not of their deeds.” At the seventh bowl a voice from the throne says, “It is done.”',
          'What does “It is done” remind you of from the cross?'),
        read('rev17-read', 17, null, 'Read Revelation 17 — the great whore',
          'John sees a woman sitting on a scarlet beast, dressed in purple and gold, drunk with the blood of the saints: “BABYLON THE GREAT.” She stands for the proud world system of every age. The beast and kings make war with the Lamb, “and the Lamb shall overcome them: for he is Lord of lords, and King of kings.”',
          'What makes the world’s “Babylon” attractive, and why will it not last?'),
        play('rev17-game', 'unscramble', 'Play: unscramble', { scrambleWords: ['SCARLET', 'PURPLE', 'GOLD', 'CUP', 'BABYLON', 'MYSTERY', 'LORDS', 'KINGS'] }),
        read('rev18-read', 18, null, 'Read Revelation 18 — come out of her, my people',
          '“Babylon the great is fallen, is fallen.” A voice says, “Come out of her, my people, that ye be not partakers of her sins.” Kings and merchants weep as her luxury and trade vanish in an hour: gold, silver, spices, and even “slaves, and souls of men.” A mighty angel throws a millstone into the sea: so Babylon will be thrown down and found no more.',
          'What would it mean for you to “come out of Babylon” in your daily life?'),
        play('rev18-game', 'wordsearch', 'Play: word search', words('Babylon falls', ['FALLEN', 'MERCHANTS', 'WEEP', 'HOUR', 'SPICES', 'SOULS', 'MILLSTONE', 'SEA'])),
        summary('rev-babylon-summary', 'Revelation 15-18: The Big Picture',
          'The overcomers sing the song of Moses and the Lamb, praising God’s just and true ways. Seven bowls of wrath are poured out, the final judgments, yet people still curse God and refuse to repent. The nations gather at Armageddon, and a voice declares, “It is done.” Babylon the great, a proud and wealthy city drunk on the blood of the saints, rides the beast, but the Lamb will overcome, for he is Lord of lords and King of kings. God calls his people to come out of her, and Babylon falls in a single hour.',
          'Babylon stands for every proud, rich, cruel power that sets itself against God. Its fall is sudden and complete, but the Lamb’s kingdom stands forever.',
          'Where are you tempted to love what Babylon offers?'),
        play('rev-babylon-finale', 'crossword', 'Finale: crossword — babylon is fallen', { crossword: CW.cw_rev_babylon })
      ]
    },

    // ------------------------------------------------------------ Revelation 19-22
    {
      id: 'rev-new',
      title: 'Behold, I Make All Things New',
      range: 'Revelation 19–22',
      color: 'game',
      beats: [
        read('rev19-read', 19, null, 'Read Revelation 19 — the marriage supper of the Lamb',
          'Heaven rings with “Alleluia,” for God has judged Babylon. “For the marriage of the Lamb is come, and his wife hath made herself ready.” “Blessed are they which are called unto the marriage supper of the Lamb.” Heaven opens, and Jesus rides out on a white horse, called Faithful and True and “The Word of God,” with the name “KING OF KINGS, AND LORD OF LORDS.” The beast and false prophet are defeated.',
          'What does it mean to you that Jesus is called Faithful and True?'),
        read('rev20-read', 20, null, 'Read Revelation 20 — the great white throne',
          'Satan is bound for a thousand years while the saints reign with Christ. Then he is released, deceives the nations of Gog and Magog, and is thrown into the lake of fire forever. John sees “a great white throne,” and the dead, small and great, are judged. Death and hell are cast into the lake of fire. Whoever is not found in the book of life faces the second death.',
          'How does knowing there will be a final judgment shape the way you live?'),
        read('rev21-read', 21, null, 'Read Revelation 21 — all things new',
          '“And I saw a new heaven and a new earth.” The holy city, new Jerusalem, comes down “as a bride adorned for her husband.” “Behold, the tabernacle of God is with men, and he will dwell with them.” “And God shall wipe away all tears from their eyes; and there shall be no more death, neither sorrow, nor crying.” “Behold, I make all things new.” The city shines with God’s glory, and the Lamb is its light.',
          'Which promise about the new creation fills you with the most hope?'),
        play('rev21-game', 'fillblank', 'Play: fill in the blank'),
        read('rev22-read', 22, null, 'Read Revelation 22 — even so, come, Lord Jesus',
          'A river of the water of life flows from the throne, and the tree of life grows on both sides, its leaves “for the healing of the nations.” “And there shall be no more curse.” “They shall see his face.” “And the Spirit and the bride say, Come... And whosoever will, let him take the water of life freely.” “Surely I come quickly. Amen. Even so, come, Lord Jesus.”',
          'Looking back over the whole Bible, how do you want to answer “Surely I come quickly”?'),
        play('rev22-game', 'versebuilder', 'Play: rebuild the verse'),
        summary('rev-new-summary', 'Revelation 19-22: The Big Picture',
          'Heaven rejoices because Babylon has fallen, and announces the marriage supper of the Lamb. Jesus rides out as Faithful and True, the Word of God, King of kings, and defeats the beast. Satan is bound, released, and finally thrown into the lake of fire. All the dead are judged at the great white throne. Then John sees a new heaven and a new earth, and the new Jerusalem coming down like a bride. God dwells with his people, wipes away every tear, and makes all things new. The river and tree of life return, the curse is gone, and his people see his face.',
          'The Bible began in a garden with a tree of life and ends in a garden-city with the tree of life restored. From Genesis to Revelation, it is one story: God making his home with his people.',
          'Now that you have walked through the whole Bible, what has God shown you about his story and your place in it?'),
        play('rev-new-finale', 'crossword', 'Finale: crossword — true', { crossword: CW.cw_rev_new })
      ]
    }

  );
})();
