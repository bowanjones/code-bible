// js/arcs/03-leviticus.js
// Story arcs for the book of Leviticus: the offerings, the priests ordained, clean and
// unclean, the Day of Atonement, the call to be holy, the feasts and the Jubile, and the
// blessings and warnings of the covenant. Same shape as js/arcs/02-exodus.js (see the comment
// at the top of js/story-data.js for every field), added to STORY_ARCS right after Exodus.
//
// Leviticus is mostly instruction rather than story, so every chapter is one whole-chapter
// reading stop, and the devotionals focus on what each law shows about God and about
// drawing near to him.
//
// Shortcuts used below (they produce ordinary beat objects):
//   read(id, chapter, verses, label, reflection, question)
//   play(id, gameId, label, extra)         a game stop; extra holds wordSet etc.
//   summary(id, label, recap, reflection, question)
// Crossword layouts below were generated with scripts/crossword-layout.js.
(function () {
  const BOOK = 'Leviticus';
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
    offerings: [
      { word: 'BURNT', clue: 'The offering wholly consumed on the altar, “a sweet savour unto the LORD”', row: 3, col: 1, dir: 'down' },
      { word: 'BLEMISH', clue: 'A male “without ___” was required for the burnt offering', row: 3, col: 4, dir: 'down' },
      { word: 'SALT', clue: '“With all thine offerings thou shalt offer ___”', row: 7, col: 7, dir: 'down' },
      { word: 'FLOUR', clue: 'The grain offering was made of fine ___ with oil and frankincense', row: 9, col: 6, dir: 'across' },
      { word: 'PEACE', clue: 'The ___ offering was a shared meal of fellowship with God', row: 0, col: 9, dir: 'down' },
      { word: 'FAT', clue: '“All the ___ is the LORD’s”', row: 2, col: 8, dir: 'across' },
      { word: 'TURTLEDOVES', clue: 'Birds a poorer worshipper could bring instead of a bull or lamb', row: 4, col: 0, dir: 'across' },
      { word: 'SAVOUR', clue: 'A sweet ___ unto the LORD', row: 4, col: 10, dir: 'down' }
    ],
    singuilt: [
      { word: 'IGNORANCE', clue: 'The sin offering covered sins done “through ___”', row: 2, col: 2, dir: 'down' },
      { word: 'CONFESS', clue: 'The guilty person had to ___ that he had sinned in that thing', row: 0, col: 7, dir: 'across' },
      { word: 'TRESPASS', clue: 'The offering that came with repaying what was wrongly taken', row: 10, col: 0, dir: 'across' },
      { word: 'FIFTH', clue: 'Restitution was the full amount plus a ___ part more', row: 2, col: 1, dir: 'across' },
      { word: 'FIRE', clue: 'It was to be ever burning on the altar and never go out', row: 2, col: 8, dir: 'across' },
      { word: 'THANKSGIVING', clue: 'One kind of peace offering was offered for this', row: 7, col: 0, dir: 'across' },
      { word: 'FORGIVEN', clue: 'The promise at the end of each offering: “it shall be ___ him”', row: 0, col: 10, dir: 'down' },
      { word: 'ATONEMENT', clue: 'The priest shall make an ___ for him', row: 5, col: 0, dir: 'across' }
    ],
    ordination: [
      { word: 'NADAB', clue: 'Aaron’s son who, with Abihu, offered strange fire', row: 7, col: 2, dir: 'across' },
      { word: 'ABIHU', clue: 'Nadab’s brother, who died before the LORD', row: 7, col: 5, dir: 'down' },
      { word: 'ANOINTING', clue: 'Moses poured this oil on Aaron’s head', row: 0, col: 2, dir: 'down' },
      { word: 'SEVEN', clue: 'The number of days the priests stayed at the door of the tent', row: 2, col: 8, dir: 'across' },
      { word: 'STRANGE', clue: 'The kind of fire the LORD had not commanded', row: 5, col: 1, dir: 'across' },
      { word: 'SHOUTED', clue: 'When fire consumed the offering, the people ___ and fell on their faces', row: 2, col: 0, dir: 'across' },
      { word: 'SANCTIFIED', clue: '“I will be ___ in them that come nigh me”', row: 0, col: 1, dir: 'across' },
      { word: 'ELEAZAR', clue: 'One of Aaron’s two surviving sons, with Ithamar', row: 0, col: 9, dir: 'down' }
    ],
    clean: [
      { word: 'UNCLEAN', clue: 'The cry of the person with a skin disease: “___, ___”', row: 1, col: 0, dir: 'across' },
      { word: 'LEPROSY', clue: 'The KJV name for the skin diseases the priest examined', row: 1, col: 3, dir: 'down' },
      { word: 'CUD', clue: 'A clean land animal divides the hoof and chews this', row: 0, col: 0, dir: 'down' },
      { word: 'BIRDS', clue: 'Two of these were used to cleanse a healed leper; one flew free', row: 4, col: 1, dir: 'across' },
      { word: 'HYSSOP', clue: 'Dipped with cedar wood and scarlet in the cleansing ritual', row: 6, col: 1, dir: 'across' },
      { word: 'HOLY', clue: '“Ye shall be ___; for I am ___”', row: 6, col: 1, dir: 'down' },
      { word: 'PRIEST', clue: 'He went out of the camp to look at the healed person', row: 6, col: 6, dir: 'down' },
      { word: 'WASH', clue: 'What the unclean person did with his clothes and his body', row: 10, col: 4, dir: 'across' }
    ],
    atonement: [
      { word: 'SCAPEGOAT', clue: 'The goat that carried the people’s sins away into the wilderness', row: 3, col: 4, dir: 'down' },
      { word: 'WILDERNESS', clue: 'Where the second goat was let go', row: 7, col: 0, dir: 'across' },
      { word: 'VEIL', clue: 'Once a year Aaron went within it, into the most holy place', row: 10, col: 6, dir: 'across' },
      { word: 'BLOOD', clue: '“The life of the flesh is in the ___”', row: 6, col: 2, dir: 'down' },
      { word: 'INCENSE', clue: 'Its cloud covered the mercy seat so Aaron would not die', row: 4, col: 7, dir: 'down' },
      { word: 'LOTS', clue: 'Aaron cast these over the two goats', row: 3, col: 1, dir: 'across' },
      { word: 'LINEN', clue: 'The plain garments Aaron wore on the Day of Atonement', row: 4, col: 6, dir: 'across' },
      { word: 'CLEAN', clue: '“That ye may be ___ from all your sins before the LORD”', row: 0, col: 8, dir: 'down' }
    ],
    holiness: [
      { word: 'NEIGHBOUR', clue: '“Thou shalt love thy ___ as thyself”', row: 5, col: 2, dir: 'across' },
      { word: 'GLEANINGS', clue: 'What was left in the field for the poor and the stranger', row: 1, col: 2, dir: 'down' },
      { word: 'STRANGER', clue: '“Thou shalt love him as thyself; for ye were strangers in Egypt”', row: 9, col: 2, dir: 'across' },
      { word: 'WAGES', clue: 'A hired man’s ___ were not to be kept overnight', row: 1, col: 0, dir: 'across' },
      { word: 'DEAF', clue: '“Thou shalt not curse the ___”', row: 7, col: 4, dir: 'across' },
      { word: 'BLIND', clue: 'Do not put a stumblingblock before the ___', row: 3, col: 4, dir: 'down' },
      { word: 'HOARY', clue: '“Thou shalt rise up before the ___ head”', row: 2, col: 10, dir: 'down' },
      { word: 'MOLECH', clue: 'A false god to whom children were given; strictly forbidden', row: 0, col: 6, dir: 'down' }
    ],
    feasts: [
      { word: 'JUBILE', clue: 'The fiftieth year, spelled this way in the KJV', row: 0, col: 7, dir: 'down' },
      { word: 'LIBERTY', clue: 'Proclaim ___ throughout all the land', row: 2, col: 5, dir: 'across' },
      { word: 'BOOTHS', clue: 'Israel lived in these for seven days to remember the wilderness', row: 5, col: 0, dir: 'across' },
      { word: 'TRUMPETS', clue: 'The first day of the seventh month was a memorial of blowing these', row: 2, col: 10, dir: 'down' },
      { word: 'FIRSTFRUITS', clue: 'A sheaf of these was waved before the LORD', row: 9, col: 0, dir: 'across' },
      { word: 'PENTECOST', clue: 'Later name for the feast fifty days after the firstfruits', row: 11, col: 1, dir: 'across' },
      { word: 'SOJOURNERS', clue: '“The land is mine; for ye are strangers and ___ with me”', row: 4, col: 2, dir: 'down' },
      { word: 'REDEEM', clue: 'A near kinsman could ___ land his poor brother had sold', row: 7, col: 6, dir: 'across' }
    ],
    blessings: [
      { word: 'UPRIGHT', clue: 'God broke the bands of their yoke and made them go ___', row: 2, col: 0, dir: 'across' },
      { word: 'YOKE', clue: 'God said, “I have broken the bands of your ___”', row: 5, col: 3, dir: 'down' },
      { word: 'RAIN', clue: 'God promised to give it “in due season”', row: 0, col: 3, dir: 'down' },
      { word: 'REMEMBER', clue: 'Even in exile God would ___ his covenant with Jacob', row: 8, col: 2, dir: 'across' },
      { word: 'WALK', clue: '“I will ___ among you, and will be your God”', row: 5, col: 8, dir: 'across' },
      { word: 'TITHE', clue: 'A tenth of the land’s seed and fruit, “holy unto the LORD”', row: 2, col: 6, dir: 'down' },
      { word: 'VOWS', clue: 'Chapter 27 sets values for these promises made to God', row: 3, col: 8, dir: 'down' },
      { word: 'CONFESS', clue: 'If they ___ their iniquity, God would remember his covenant', row: 6, col: 2, dir: 'across' }
    ]
  };

  STORY_ARCS.push(

    // ------------------------------------------------------------ Leviticus 1-3
    {
      id: 'lv-offerings',
      title: 'Offerings That Draw Near',
      range: 'Leviticus 1–3',
      color: 'brass',
      beats: [
        read('lv1-read', 1, null, 'Read Leviticus 1 — the burnt offering',
          'The book opens with God calling to Moses from the new tabernacle. The first offering is the burnt offering: an animal without blemish, brought “of his own voluntary will,” with the worshipper laying a hand on its head before it is wholly burned. Bull, lamb, or bird, each one rises as “a sweet savour unto the LORD.” Drawing near to God begins with giving him everything.',
          'What would it look like to bring God something whole this week, not just what is left over?'),
        play('lv1-game', 'wordsearch', 'Play: word search', words('The burnt offering', ['OFFERING', 'BLEMISH', 'ALTAR', 'BULLOCK', 'LAMB', 'TURTLEDOVES', 'SAVOUR', 'PRIEST'])),
        read('lv2-read', 2, null, 'Read Leviticus 2 — the grain offering, seasoned with salt',
          'Not every offering is an animal. The grain offering (the “meat offering” in the KJV) is fine flour with oil and frankincense, baked or raw, given from the work of a farmer’s hands. No leaven or honey is burned, but every offering must be seasoned with salt, “the salt of the covenant of thy God.” Everyday bread becomes worship when it is offered to God.',
          'What ordinary work of your hands could you offer to God as worship?'),
        play('lv2-game', 'unscramble', 'Play: unscramble', { scrambleWords: ['FLOUR', 'OIL', 'SALT', 'FRANKINCENSE', 'LEAVEN', 'HONEY', 'OVEN', 'COVENANT'] }),
        read('lv3-read', 3, null, 'Read Leviticus 3 — the peace offering',
          'The peace offering is different from the burnt offering: only the fat and certain parts are burned on the altar, and the rest is eaten by the worshipper and the priests. It is a fellowship meal, a picture of being at peace with God and sharing his table. The chapter ends with a reminder that the best belongs to God: “all the fat is the LORD’s.”',
          'Do you think of your relationship with God as a shared table? What would help you enjoy his company more?'),
        play('lv3-game', 'wordsearch', 'Play: word search', { wordSet: { name: 'The peace offering', words: ['PEACE', 'FAT', 'KIDNEYS', 'CAUL', 'LIVER', 'FLOCK', 'GOAT', 'HERD'] } }),
        summary('lv-offerings-summary', 'Leviticus 1-3: The Big Picture',
          'Exodus ended with the glory of the LORD filling the tabernacle so fully that Moses could not go in. Leviticus begins with God calling from that same tent and explaining how his people can come near. The first three offerings are all voluntary gifts: the burnt offering, completely given to God; the grain offering, the fruit of daily work, seasoned with the salt of the covenant; and the peace offering, a meal shared in God’s presence. Rich or poor, everyone has a way to come.',
          'These offerings show that God is not distant. He gives his people a way to approach, and he provides options for the poor as well as the rich, so no one is shut out.',
          'Which of these three offerings best describes what you want to bring to God right now: everything, your work, or your company?'),
        play('lv-offerings-finale', 'crossword', 'Finale: crossword — offerings that draw near', { crossword: CW.offerings })
      ]
    },

    // ------------------------------------------------------------ Leviticus 4-7
    {
      id: 'lv-singuilt',
      title: 'Sin, Guilt & a Fire That Never Goes Out',
      range: 'Leviticus 4–7',
      color: 'brass',
      beats: [
        read('lv4-read', 4, null, 'Read Leviticus 4 — the sin offering, for sins done unknowingly',
          'This chapter begins, “If a soul shall sin through ignorance.” Sin is serious even when it is unintended, and nobody is exempt: the priest, the whole congregation, a ruler, or an ordinary person each has an offering to bring. Blood is put on the altar, and the promise repeats like a refrain: the priest shall make an atonement, “and it shall be forgiven.”',
          'Are there ways you may have hurt someone or wandered from God without realizing it? What would it mean to bring those to him too?'),
        play('lv4-game', 'fillblank', 'Play: fill in the blank'),
        read('lv5-read', 5, null, 'Read Leviticus 5 — confession, and an offering for every budget',
          'Here the guilty person must speak up: “he shall confess that he hath sinned in that thing.” If he cannot afford a lamb, he may bring two turtledoves; if not even those, a little fine flour. God does not price anyone out of forgiveness. The chapter then turns to the trespass offering, for wrongs done against the LORD’s holy things.',
          'What is something you have been carrying that you need to name out loud to God?'),
        play('lv5-game', 'wordsearch', 'Play: word search', words('Confession and the trespass offering', ['CONFESS', 'TRESPASS', 'IGNORANCE', 'TURTLEDOVES', 'PIGEONS', 'FLOUR', 'FORGIVEN', 'GUILTY'])),
        read('lv6-read', 6, null, 'Read Leviticus 6 — making it right, and a fire kept burning',
          'If someone cheats a neighbor, lies about a deposit, or keeps something lost, he must restore it in full and add a fifth more, and then bring his offering. Getting right with God includes making things right with people. The priests are told, “The fire shall ever be burning upon the altar; it shall never go out.” Worship is meant to be tended every morning.',
          'Is there someone you need to make something right with, not just apologize to?'),
        play('lv6-game', 'unscramble', 'Play: unscramble', { scrambleWords: ['RESTORE', 'FIFTH', 'NEIGHBOUR', 'FIRE', 'ALTAR', 'ASHES', 'MORNING', 'DECEIVED'] }),
        read('lv7-read', 7, null, 'Read Leviticus 7 — the rules for each offering, and thanksgiving',
          'This chapter gathers the details: which parts of each offering go to the priests, when the meat must be eaten, and who may eat it. One kind of peace offering is offered “for a thanksgiving,” with cakes and bread, and its meat is eaten the same day. Gratitude is not saved for later. The chapter ends by summing up all the offerings God gave at Sinai.',
          'What are you thankful for today that you could tell God about right now, before the day moves on?'),
        play('lv7-game', 'versebuilder', 'Play: rebuild the verse'),
        summary('lv-singuilt-summary', 'Leviticus 4-7: The Big Picture',
          'The next offerings deal with what goes wrong. The sin offering covers sins committed in ignorance, by anyone from the high priest to an ordinary worshipper. The trespass offering comes with confession and with making things right, paying back what was taken plus a fifth more. A poor person can bring birds or even a little flour. Then come the rules for the priests, a fire that must never go out, and the thanksgiving offering. Each time, the promise is the same: it shall be forgiven.',
          'God takes sin seriously, but he takes forgiveness seriously too. These chapters keep repeating that the guilty can be forgiven, and that no one is too poor to come.',
          'Which comes harder to you: believing you need forgiveness, or believing you are truly forgiven?'),
        play('lv-singuilt-finale', 'crossword', 'Finale: crossword — sin, guilt, and forgiveness', { crossword: CW.singuilt })
      ]
    },

    // ------------------------------------------------------------ Leviticus 8-10
    {
      id: 'lv-ordination',
      title: 'Priests Ordained & Strange Fire',
      range: 'Leviticus 8–10',
      color: 'brass',
      beats: [
        read('lv8-read', 8, null, 'Read Leviticus 8 — Aaron and his sons are ordained',
          'Moses does everything God described back in Exodus 29. In front of the whole congregation he washes Aaron and his sons, dresses Aaron in the holy garments, and pours anointing oil on his head. Blood is put on their right ears, thumbs, and big toes. For seven days they stay at the door of the tent. The phrase repeats: it was done “as the LORD commanded Moses.”',
          'What would it look like for your ears, hands, and feet to be set apart for God this week?'),
        play('lv8-game', 'wordsearch', 'Play: word search', words('The priests ordained', ['AARON', 'ANOINTING', 'GARMENTS', 'MITRE', 'WASHED', 'SEVEN', 'RAM', 'CONSECRATE'])),
        read('lv9-read', 9, null, 'Read Leviticus 9 — the first offerings, and fire from the LORD',
          'On the eighth day Aaron offers sacrifices for himself and for the people for the first time. Moses tells them, “to day the LORD will appear unto you.” Aaron lifts his hands and blesses the people, and the glory of the LORD appears. Fire comes out from before the LORD and consumes the offering, and when the people see it, “they shouted, and fell on their faces.”',
          'When have you been overwhelmed by a sense of God’s nearness? How did you respond?'),
        play('lv9-game', 'fillblank', 'Play: fill in the blank'),
        read('lv10-read', 10, null, 'Read Leviticus 10 — Nadab and Abihu, and strange fire',
          'Right after that glorious day, Aaron’s sons Nadab and Abihu offer “strange fire before the LORD, which he commanded them not,” and fire from the LORD consumes them. Moses says God told him, “I will be sanctified in them that come nigh me,” and “Aaron held his peace.” It is a hard, sobering chapter. God’s nearness is a gift, but it is never something to treat carelessly.',
          'In what ways might you be tempted to come to God on your own terms rather than his?'),
        play('lv10-game', 'unscramble', 'Play: unscramble', { scrambleWords: ['NADAB', 'ABIHU', 'STRANGE', 'CENSER', 'ELEAZAR', 'ITHAMAR', 'HOLY', 'PEACE'] }),
        summary('lv-ordination-summary', 'Leviticus 8-10: The Big Picture',
          'Aaron and his sons are washed, clothed, anointed, and set apart over seven days, exactly as God commanded. On the eighth day Aaron offers the first sacrifices, blesses the people, and the glory of the LORD appears as fire consumes the offering and the people shout and fall on their faces. Then tragedy strikes: two of Aaron’s sons offer fire God had not commanded and die before the LORD. The joy of God’s presence and the danger of treating it lightly sit side by side.',
          'The same fire that showed God’s acceptance also judged careless worship. These chapters hold together the closeness and the holiness of God.',
          'How do you hold together God’s welcome and his holiness in the way you pray and worship?'),
        play('lv-ordination-finale', 'crossword', 'Finale: crossword — priests ordained', { crossword: CW.ordination })
      ]
    },

    // ------------------------------------------------------------ Leviticus 11-15
    {
      id: 'lv-clean',
      title: 'Clean & Unclean',
      range: 'Leviticus 11–15',
      color: 'brass',
      beats: [
        read('lv11-read', 11, null, 'Read Leviticus 11 — clean and unclean food',
          'God tells Israel which animals they may eat: land animals that divide the hoof and chew the cud, fish with fins and scales, and certain birds and insects. The reasons are not fully explained, but the purpose is: “ye shall therefore be holy, for I am holy.” Even the dinner table was a daily reminder that Israel belonged to God and was set apart.',
          'What everyday habit could become a reminder to you that you belong to God?'),
        play('lv11-game', 'wordsearch', 'Play: word search', words('Clean and unclean', ['CLEAN', 'UNCLEAN', 'HOOF', 'CUD', 'FINS', 'SCALES', 'LOCUST', 'HOLY'])),
        read('lv12-read', 12, null, 'Read Leviticus 12 — after childbirth',
          'After giving birth, a mother waits a set number of days and then brings an offering: a lamb and a bird, or if she cannot afford a lamb, two turtledoves or two young pigeons. Uncleanness here is not about sin; it marks the powerful mysteries of life and blood. Centuries later, Mary and Joseph bring the poor family’s offering of two birds when Jesus is born.',
          'How does it strike you that the family of Jesus came to God with the offering of the poor?'),
        play('lv12-game', 'wordsearch', 'Play: word search', { wordSet: { name: 'After childbirth', words: ['MOTHER', 'CHILD', 'LAMB', 'PIGEON', 'TURTLEDOVE', 'PRIEST', 'PURIFYING', 'SANCTUARY'] } }),
        read('lv13-read', 13, null, 'Read Leviticus 13 — the priest examines skin disease',
          'The priest acts almost like a health inspector, examining spots and sores to decide whether a person has a contagious skin disease, called leprosy in the KJV. Someone found unclean must tear their clothes, cover their lip, cry “Unclean, unclean,” and live outside the camp. It is a lonely picture of what separation feels like, and it helps us see why Jesus touching lepers was so astonishing.',
          'Who around you might feel “outside the camp,” and how could you draw near to them?'),
        play('lv13-game', 'unscramble', 'Play: unscramble', { scrambleWords: ['LEPROSY', 'PRIEST', 'PLAGUE', 'CAMP', 'ALONE', 'SKIN', 'GARMENT', 'UNCLEAN'] }),
        read('lv14-read', 14, null, 'Read Leviticus 14 — cleansing and coming home',
          'This chapter is about what happens when someone is healed. The priest goes outside the camp to them, and two birds are brought: one is killed, and the other is dipped in its blood and let “loose into the open field.” After washing, shaving, and offerings, the person is welcomed back. The chapter also covers mold in houses. God’s law makes a way home.',
          'What does it mean to you that God’s law includes a path back for someone who had to live apart?'),
        play('lv14-game', 'fillblank', 'Play: fill in the blank'),
        read('lv15-read', 15, null, 'Read Leviticus 15 — bodily discharges',
          'This chapter deals frankly with bodily discharges for men and women, how they make a person ceremonially unclean, and how washing and time bring cleansing. These are ordinary parts of life, not sins. The purpose is stated at the end: to keep Israel from defiling God’s tabernacle “that is among them.” God’s presence in the camp touched every part of life, even the most private.',
          'Are there private parts of your life you keep separate from God? What would it look like to bring them to him?'),
        play('lv15-game', 'versebuilder', 'Play: rebuild the verse'),
        summary('lv-clean-summary', 'Leviticus 11-15: The Big Picture',
          'These chapters sort life into clean and unclean: what Israel may eat, how a mother is purified after childbirth, how the priest examines skin diseases and mold, how a healed person is welcomed back into the camp, and how ordinary bodily discharges are handled. Uncleanness is mostly not about sin. It marks the boundary between death and life, and between the holy God and a broken world. Over and over, the reason given is that God is holy and lives among his people.',
          'Clean and unclean taught Israel that every part of life mattered to God. In the Gospels, Jesus touches the unclean and makes them clean, turning the direction of these laws inside out.',
          'Where in your life do you most need Jesus’s cleansing touch?'),
        play('lv-clean-finale', 'crossword', 'Finale: crossword — clean and unclean', { crossword: CW.clean })
      ]
    },

    // ------------------------------------------------------------ Leviticus 16-17
    {
      id: 'lv-atonement',
      title: 'The Day of Atonement',
      range: 'Leviticus 16–17',
      color: 'brass',
      beats: [
        read('lv16-read', 16, null, 'Read Leviticus 16 — the Day of Atonement and the scapegoat',
          'Once a year the high priest goes behind the veil into the most holy place. Aaron offers for his own sins first, then takes two goats. One is sacrificed, and its blood is sprinkled on the mercy seat. Over the other, Aaron confesses all the sins of Israel, and it carries them away into the wilderness. The purpose: “to cleanse you, that ye may be clean from all your sins before the LORD.”',
          'What sin would you most like to see carried far away, never to return?'),
        play('lv16-game', 'wordsearch', 'Play: word search', words('The Day of Atonement', ['ATONEMENT', 'SCAPEGOAT', 'VEIL', 'MERCYSEAT', 'INCENSE', 'GOATS', 'LINEN', 'WILDERNESS'])),
        read('lv17-read', 17, null, 'Read Leviticus 17 — the life is in the blood',
          'Sacrifices must be brought to the tabernacle, not offered just anywhere, and Israel must never eat blood. The reason is one of the key verses of the book: “the life of the flesh is in the blood: and I have given it to you upon the altar to make an atonement for your souls.” A life is given for a life. God himself provides the way of atonement.',
          'How does this verse help you understand what Jesus gave when he gave his life?'),
        play('lv17-game', 'fillblank', 'Play: fill in the blank'),
        summary('lv-atonement-summary', 'Leviticus 16-17: The Big Picture',
          'The Day of Atonement is the heart of Leviticus. Once a year, the high priest enters the most holy place with blood and incense to make atonement for the sanctuary, the priests, and the people. One goat is sacrificed, and the other carries Israel’s confessed sins away into the wilderness. Chapter 17 explains why blood matters so much: the life is in the blood, and God has given it on the altar to make atonement. The whole nation is cleansed before the LORD.',
          'The New Testament book of Hebrews says Jesus is both the high priest and the sacrifice, entering God’s presence once for all. The Day of Atonement is the picture; Jesus is the fulfillment.',
          'What does it mean to you that your sins can be carried completely away?'),
        play('lv-atonement-finale', 'crossword', 'Finale: crossword — the Day of Atonement', { crossword: CW.atonement })
      ]
    },

    // ------------------------------------------------------------ Leviticus 18-22
    {
      id: 'lv-holiness',
      title: 'Be Holy, for I Am Holy',
      range: 'Leviticus 18–22',
      color: 'brass',
      beats: [
        read('lv18-read', 18, null, 'Read Leviticus 18 — not like Egypt, not like Canaan',
          'God tells Israel not to live by “the doings of the land of Egypt” they left or of Canaan where they are going. Instead they should keep his statutes, “which if a man do, he shall live in them.” Most of the chapter guards family and sexual boundaries, protecting the vulnerable inside households. Holiness means being shaped by God, not by the culture around you.',
          'Where do you feel the pull of the culture around you most strongly, and what would it mean to live differently there?'),
        play('lv18-game', 'unscramble', 'Play: unscramble', { scrambleWords: ['STATUTES', 'JUDGMENTS', 'EGYPT', 'CANAAN', 'FAMILY', 'DEFILE', 'LIVE', 'HOLY'] }),
        read('lv19-read', 19, null, 'Read Leviticus 19 — love your neighbour as yourself',
          'This chapter begins, “Ye shall be holy: for I the LORD your God am holy,” and then shows what that looks like: leave the edges of your field for the poor, pay wages on time, don’t curse the deaf or trip the blind, judge fairly, honor the elderly, use honest weights. In the middle is the verse Jesus called the second greatest command: “thou shalt love thy neighbour as thyself.”',
          'Which practical command in this chapter would most change how you treat people this week?'),
        play('lv19-game', 'versebuilder', 'Play: rebuild the verse'),
        read('lv20-read', 20, null, 'Read Leviticus 20 — the seriousness of holiness',
          'This chapter attaches penalties to many of the sins named in chapter 18, beginning with giving children to Molech, a practice of child sacrifice. It is severe reading. But the heart of it is a call and a promise: “Sanctify yourselves therefore, and be ye holy,” and “I am the LORD which sanctify you.” God does not only demand holiness; he is the one who makes his people holy.',
          'How does it change things to know that God is the one who makes you holy, not you alone?'),
        play('lv20-game', 'wordsearch', 'Play: word search', words('Set apart', ['SANCTIFY', 'HOLY', 'MOLECH', 'SEPARATED', 'STATUTES', 'PEOPLE', 'LAND', 'CHILDREN'])),
        read('lv21-read', 21, null, 'Read Leviticus 21 — the holiness of the priests',
          'The priests are held to a higher standard in mourning, marriage, and conduct, because they offer “the bread of their God.” The high priest especially must stay set apart. Those born with a physical blemish could not serve at the altar, but they could still eat the holy food. The rules pointed to a perfect priest, and they did not cut anyone off from God’s provision.',
          'How do you respond when you feel you fall short of what God’s service seems to require?'),
        play('lv21-game', 'memorymatch', 'Play: memory match — what goes together', { pairs: [['Burnt offering', 'Wholly given to God'], ['Grain offering', 'Seasoned with salt'], ['Peace offering', 'A shared meal'], ['Nadab and Abihu', 'Strange fire'], ['Scapegoat', 'Sins carried away'], ['Leviticus 19', 'Love thy neighbour'], ['Aaron', 'Ordained for seven days'], ['Leper', 'Cleansed outside the camp']] }),
        read('lv22-read', 22, null, 'Read Leviticus 22 — holy things and offerings without blemish',
          'The priests must handle the holy offerings with care, and only certain people may eat them. Offerings must be without blemish: a lame or sick animal is not acceptable. God says his name must not be profaned, because “I am the LORD which hallow you, that brought you out of the land of Egypt, to be your God.” What we give God should reflect how much he is worth.',
          'Are you giving God your best, or what is easiest to give up?'),
        play('lv22-game', 'fillblank', 'Play: fill in the blank'),
        summary('lv-holiness-summary', 'Leviticus 18-22: The Big Picture',
          'These chapters are often called the Holiness Code. They call Israel to be different from Egypt and Canaan, guarding family life and rejecting practices like child sacrifice. Chapter 19 shows that holiness is practical: caring for the poor, paying workers fairly, judging justly, honoring the elderly, loving the stranger, and loving your neighbour as yourself. The priests are held to an even higher standard, and offerings must be without blemish. Over it all stands the refrain: I am the LORD.',
          'Holiness in Leviticus is not just about rituals. It is about how you treat the poor, the deaf, the blind, the stranger, and your neighbor. God’s character is meant to show up in everyday life.',
          'If someone watched your ordinary week, what would they learn about the God you worship?'),
        play('lv-holiness-finale', 'crossword', 'Finale: crossword — be holy', { crossword: CW.holiness })
      ]
    },

    // ------------------------------------------------------------ Leviticus 23-25
    {
      id: 'lv-feasts',
      title: 'Feasts, Sabbaths & Jubile',
      range: 'Leviticus 23–25',
      color: 'brass',
      beats: [
        read('lv23-read', 23, null, 'Read Leviticus 23 — the feasts of the LORD',
          'God gives Israel a calendar of holy days: the weekly Sabbath, Passover and Unleavened Bread, firstfruits, the feast of weeks, trumpets, the Day of Atonement, and the feast of tabernacles, when they lived in booths for seven days “that your generations may know that I made the children of Israel to dwell in booths.” Israel’s year was built around remembering and rejoicing.',
          'What rhythms in your year help you remember what God has done?'),
        play('lv23-game', 'wordsearch', 'Play: word search', words('The feasts of the LORD', ['SABBATH', 'PASSOVER', 'FIRSTFRUITS', 'WEEKS', 'TRUMPETS', 'ATONEMENT', 'BOOTHS', 'HARVEST'])),
        read('lv24-read', 24, null, 'Read Leviticus 24 — the lamp, the bread, and one law for all',
          'Pure olive oil keeps the lamp burning, and twelve loaves are set out on the table every Sabbath, one for each tribe. Then a man blasphemes the name of the LORD during a fight, and God gives a judgment. The chapter sets limits on punishment with “eye for eye, tooth for tooth” and insists on one law for everyone: “as well for the stranger, as for one of your own country.”',
          'Where do you see the temptation to have one rule for yourself and another for others?'),
        play('lv24-game', 'unscramble', 'Play: unscramble', { scrambleWords: ['LAMP', 'OLIVE', 'LOAVES', 'TABLE', 'NAME', 'STRANGER', 'JUDGMENT', 'TWELVE'] }),
        read('lv25-read', 25, null, 'Read Leviticus 25 — the Sabbath year and the Jubile',
          'Every seventh year the land rests. Every fiftieth year is the Jubile: “proclaim liberty throughout all the land,” debts are released, and family land returns to its owners. God explains why: “the land is mine; for ye are strangers and sojourners with me.” A near kinsman can redeem what a poor brother has lost. No one is meant to stay poor forever.',
          'What would change if you treated everything you own as belonging to God?'),
        play('lv25-game', 'versebuilder', 'Play: rebuild the verse'),
        summary('lv-feasts-summary', 'Leviticus 23-25: The Big Picture',
          'God builds Israel’s calendar around worship and memory: the weekly Sabbath, Passover, firstfruits, the feast of weeks, trumpets, the Day of Atonement, and the feast of booths. Lamps and bread are kept before the LORD, and one law applies to native and stranger alike. Every seventh year the land rests, and every fiftieth year the Jubile proclaims liberty, returning land and freedom to the poor. Time itself, and the land, belong to God.',
          'When Jesus began his ministry in Nazareth, he read from Isaiah about proclaiming liberty and the acceptable year of the Lord, language that echoes the Jubile.',
          'What would a Jubile look like in your life: something to release, forgive, or give back?'),
        play('lv-feasts-finale', 'crossword', 'Finale: crossword — feasts and Jubile', { crossword: CW.feasts })
      ]
    },

    // ------------------------------------------------------------ Leviticus 26-27
    {
      id: 'lv-blessings',
      title: 'Blessings, Warnings & Vows',
      range: 'Leviticus 26–27',
      color: 'brass',
      beats: [
        read('lv26-read', 26, null, 'Read Leviticus 26 — blessing, warning, and a God who remembers',
          'God promises rain in due season, peace in the land, and his own presence: “I will walk among you, and will be your God, and ye shall be my people.” He reminds them, “I have broken the bands of your yoke, and made you go upright.” Then come sobering warnings of what disobedience will bring. Yet even in exile, if they confess, God will remember his covenant.',
          'What does it mean to you that God’s warnings end with a promise to remember?'),
        play('lv26-game', 'fillblank', 'Play: fill in the blank'),
        read('lv27-read', 27, null, 'Read Leviticus 27 — vows, and what is holy to the LORD',
          'The book ends with practical rules for keeping promises made to God: vows of people, animals, houses, and fields, and how they could be redeemed. The tithe of the land is “holy unto the LORD.” It may seem like a quiet ending, but it says something important: a relationship with God includes keeping your word, and giving him what you promised.',
          'Is there a promise you have made to God that you need to keep?'),
        play('lv27-game', 'wordsearch', 'Play: word search', words('Vows and tithes', ['VOWS', 'TITHE', 'SHEKEL', 'REDEEM', 'FIELD', 'HOLY', 'PROMISE', 'JUBILE'])),
        summary('lv-blessings-summary', 'Leviticus 26-27: The Big Picture',
          'Leviticus closes with the covenant laid out plainly. If Israel walks in God’s ways, he promises rain, harvest, peace, and his presence walking among them. If they turn away, discipline will grow heavier, ending in exile. But even then, if they confess, God will remember his covenant with Jacob, Isaac, and Abraham. The final chapter deals with vows and tithes, things set apart as holy to the LORD. The book that began with offerings ends with promises kept.',
          'Leviticus is not just a rulebook. Its last word is a God who walks among his people and does not forget his covenant, even when they do.',
          'Looking back over Leviticus, what is one thing you have learned about what it means to come near to God?'),
        play('lv-blessings-finale', 'crossword', 'Finale: crossword — blessings and vows', { crossword: CW.blessings })
      ]
    }

  );
})();
