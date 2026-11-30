// js/arcs/41-mark.js
// Story arcs for the book of Mark: The fast-moving Gospel of the servant Son of God: "straightway" from the Jordan to the
// cross and the empty tomb.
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
  const BOOK = 'Mark';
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
    cw_mk_begin: [
      { word: 'GOSPEL', clue: 'The beginning of the ___ of Jesus Christ', row: 2, col: 3, dir: 'down' },
      { word: 'JORDAN', clue: 'Jesus was baptized in it', row: 0, col: 7, dir: 'down' },
      { word: 'NETS', clue: 'Straightway they forsook their ___', row: 5, col: 0, dir: 'down' },
      { word: 'LEPER', clue: 'Jesus put forth his hand and touched him', row: 6, col: 5, dir: 'down' },
      { word: 'ROOF', clue: 'They uncovered it to lower the sick man', row: 1, col: 6, dir: 'across' },
      { word: 'LEVI', clue: 'Son of Alphaeus, called from the custom', row: 9, col: 4, dir: 'across' },
      { word: 'SABBATH', clue: 'Made for man', row: 4, col: 3, dir: 'across' },
      { word: 'TWELVE', clue: 'He ordained them to be with him', row: 7, col: 0, dir: 'across' }
    ],
    cw_mk_whoisthis: [
      { word: 'SOWER', clue: 'He went out to sow', row: 5, col: 6, dir: 'across' },
      { word: 'STILL', clue: 'Peace, be ___', row: 0, col: 0, dir: 'down' },
      { word: 'LEGION', clue: 'My name is ___: for we are many', row: 1, col: 2, dir: 'down' },
      { word: 'SWINE', clue: 'The unclean spirits entered into them', row: 1, col: 9, dir: 'down' },
      { word: 'WHOLE', clue: 'Thy faith hath made thee ___', row: 5, col: 8, dir: 'down' },
      { word: 'JAIRUS', clue: 'A ruler of the synagogue', row: 0, col: 6, dir: 'down' },
      { word: 'TALITHA', clue: '___ cumi', row: 1, col: 0, dir: 'across' },
      { word: 'REST', clue: 'Come apart and ___ a while', row: 5, col: 10, dir: 'down' }
    ],
    cw_mk_bread: [
      { word: 'TRADITION', clue: 'Ye hold the ___ of men', row: 6, col: 3, dir: 'across' },
      { word: 'HEART', clue: 'Out of the ___ proceed evil thoughts', row: 0, col: 7, dir: 'across' },
      { word: 'CRUMBS', clue: 'The dogs eat of the children’s ___', row: 5, col: 4, dir: 'down' },
      { word: 'EPHPHATHA', clue: 'That is, Be opened', row: 0, col: 8, dir: 'down' },
      { word: 'WELL', clue: 'He hath done all things ___', row: 9, col: 2, dir: 'down' },
      { word: 'TREES', clue: 'I see men as ___, walking', row: 10, col: 0, dir: 'across' },
      { word: 'CHRIST', clue: 'Thou art the ___', row: 2, col: 7, dir: 'across' },
      { word: 'SOUL', clue: 'Gain the whole world, and lose his own ___', row: 5, col: 10, dir: 'down' }
    ],
    cw_mk_servant: [
      { word: 'TRANSFIGURED', clue: 'Jesus was ___ before them', row: 4, col: 0, dir: 'across' },
      { word: 'UNBELIEF', clue: 'Help thou mine ___', row: 3, col: 3, dir: 'down' },
      { word: 'SERVANT', clue: '___ of all', row: 9, col: 2, dir: 'across' },
      { word: 'CHILDREN', clue: 'Suffer the little ___ to come unto me', row: 0, col: 11, dir: 'down' },
      { word: 'RICH', clue: 'He went away grieved, for he was ___', row: 3, col: 6, dir: 'down' },
      { word: 'RANSOM', clue: 'To give his life a ___ for many', row: 7, col: 7, dir: 'down' },
      { word: 'JERICHO', clue: 'Bartimaeus sat by the road there', row: 2, col: 9, dir: 'down' },
      { word: 'BARTIMAEUS', clue: 'The blind son of Timaeus', row: 1, col: 0, dir: 'down' }
    ],
    cw_mk_jerusalem: [
      { word: 'COLT', clue: 'Jesus sat upon it', row: 2, col: 12, dir: 'down' },
      { word: 'HOSANNA', clue: 'They cried, ___', row: 0, col: 4, dir: 'down' },
      { word: 'FIG', clue: 'No man eat fruit of thee hereafter', row: 1, col: 1, dir: 'down' },
      { word: 'PRAYER', clue: 'The house of ___ for all nations', row: 1, col: 6, dir: 'down' },
      { word: 'VINEYARD', clue: 'A certain man planted one', row: 4, col: 2, dir: 'across' },
      { word: 'WIDOW', clue: 'She cast in all that she had', row: 2, col: 9, dir: 'down' },
      { word: 'MITES', clue: 'Two of them, which make a farthing', row: 2, col: 0, dir: 'across' },
      { word: 'WATCH', clue: 'Take ye heed, ___ and pray', row: 2, col: 9, dir: 'across' }
    ],
    cw_mk_cross: [
      { word: 'ALABASTER', clue: 'A box of ointment of spikenard', row: 3, col: 0, dir: 'across' },
      { word: 'ABBA', clue: '___, Father', row: 0, col: 2, dir: 'down' },
      { word: 'CUP', clue: 'Take away this ___ from me', row: 1, col: 8, dir: 'across' },
      { word: 'PETER', clue: 'He wept when the cock crew twice', row: 5, col: 2, dir: 'across' },
      { word: 'CYRENE', clue: 'Simon came from there', row: 1, col: 8, dir: 'down' },
      { word: 'ELOI', clue: '___, ___, lama sabachthani?', row: 7, col: 4, dir: 'across' },
      { word: 'CENTURION', clue: 'He said, Truly this man was the Son of God', row: 0, col: 6, dir: 'down' },
      { word: 'CREATURE', clue: 'Preach the gospel to every ___', row: 0, col: 0, dir: 'down' }
    ]
  };

  STORY_ARCS.push(

    // ------------------------------------------------------------ Mark 1-3
    {
      id: 'mk-begin',
      title: 'The Beginning of the Gospel',
      range: 'Mark 1–3',
      color: 'brass',
      beats: [
        read('mk1-read', 1, null, 'Read Mark 1 — straightway',
          '“The beginning of the gospel of Jesus Christ, the Son of God.” Mark moves fast. John baptizes, the Spirit descends, the voice from heaven speaks, Jesus is tempted, and he preaches, “The time is fulfilled... repent ye, and believe the gospel.” He calls fishermen, who “straightway” leave their nets. He casts out a demon, heals Peter’s mother-in-law, and touches a leper.',
          'What would it look like for you to follow Jesus “straightway” in something?'),
        play('mk1-game', 'fillblank', 'Play: fill in the blank'),
        read('mk2-read', 2, null, 'Read Mark 2 — through the roof',
          'Four friends can’t reach Jesus through the crowd, so they dig through the roof and lower their paralyzed friend. Jesus says, “Son, thy sins be forgiven thee,” then tells him to take up his bed and walk. He calls Levi and eats with sinners, and says, “The sabbath was made for man, and not man for the sabbath.”',
          'Who could you “carry” to Jesus through prayer or help?'),
        read('mk3-read', 3, null, 'Read Mark 3 — the twelve and Jesus’ true family',
          'Jesus heals a withered hand on the sabbath, and the Pharisees begin plotting with the Herodians to destroy him. Crowds come from everywhere. He appoints twelve “that they should be with him, and that he might send them forth to preach.” His family thinks he is out of his mind, but he says, “whosoever shall do the will of God, the same is my brother.”',
          'Why do you think Jesus called the twelve first to “be with him”?'),
        play('mk3-game', 'memorymatch', 'Play: memory match — what goes together', { pairs: [['Simon', 'Surnamed Peter'], ['James and John', 'Sons of thunder'], ['Andrew', 'Peter’s brother'], ['Matthew', 'Once a tax collector'], ['Thomas', 'One of the twelve'], ['Judas Iscariot', 'Which also betrayed him'], ['Boanerges', 'Means sons of thunder']] }),
        summary('mk-begin-summary', 'Mark 1-3: The Big Picture',
          'Mark’s Gospel opens at full speed. John the Baptist prepares the way, Jesus is baptized and tempted, and he announces that the kingdom of God is at hand. He calls fishermen who leave everything at once, drives out demons, heals the sick, and touches a leper. Friends lower a paralyzed man through a roof, and Jesus forgives his sins and heals him. He eats with sinners and is Lord of the sabbath. Opposition grows, but Jesus appoints twelve apostles to be with him and to be sent out.',
          'Mark’s favorite word is “straightway.” His Gospel feels urgent because the good news is urgent: the King has come, and he is on the move.',
          'What part of Jesus’ ministry in these chapters stands out to you most?'),
        play('mk-begin-finale', 'crossword', 'Finale: crossword — the beginning of the gospel', { crossword: CW.cw_mk_begin })
      ]
    },

    // ------------------------------------------------------------ Mark 4-6
    {
      id: 'mk-whoisthis',
      title: 'What Manner of Man Is This?',
      range: 'Mark 4–6',
      color: 'brass',
      beats: [
        read('mk4-read', 4, null, 'Read Mark 4 — peace, be still',
          'Jesus teaches the parable of the sower, a lamp under a bushel, seed growing secretly, and the mustard seed. That evening a great storm fills the boat. The disciples wake him: “Master, carest thou not that we perish?” He rebukes the wind and says to the sea, “Peace, be still.” They fear greatly and ask, “What manner of man is this, that even the wind and the sea obey him?”',
          'Where do you need Jesus to say “Peace, be still” in your life?'),
        play('mk4-game', 'versebuilder', 'Play: rebuild the verse'),
        read('mk5-read', 5, null, 'Read Mark 5 — Legion, a woman, and a little girl',
          'A man possessed by a legion of demons lives among tombs. Jesus casts them into pigs, and the man sits “clothed, and in his right mind.” A woman bleeding for twelve years touches his garment and is healed: “Daughter, thy faith hath made thee whole.” Then Jairus’s daughter dies, but Jesus says, “Be not afraid, only believe,” and raises her: “Talitha cumi.”',
          'Which of these three people do you most relate to, and why?'),
        play('mk5-game', 'wordsearch', 'Play: word search', words('Three healings', ['LEGION', 'TOMBS', 'SWINE', 'GARMENT', 'TWELVE', 'JAIRUS', 'DAMSEL', 'BELIEVE'])),
        read('mk6-read', 6, null, 'Read Mark 6 — come apart and rest awhile',
          'Jesus is rejected in his hometown, and sends out the twelve. Herod beheads John the Baptist. When the apostles return, Jesus says, “Come ye yourselves apart into a desert place, and rest a while.” He has compassion on the crowd, “as sheep not having a shepherd,” and feeds five thousand. That night he walks on the water: “Be of good cheer: it is I; be not afraid.”',
          'How could you “come apart and rest awhile” with Jesus this week?'),
        summary('mk-whoisthis-summary', 'Mark 4-6: The Big Picture',
          'Jesus teaches in parables about seed and soil, then shows his power: he calms a storm, frees a man tormented by a legion of demons, heals a woman who touched his garment, and raises Jairus’s daughter from death. Yet his hometown rejects him. He sends out the twelve, and Herod kills John the Baptist. Jesus invites his tired apostles to rest, then feeds five thousand with compassion and walks on the sea, telling his frightened disciples not to fear.',
          'Mark keeps raising the question of who Jesus is. Every storm calmed, every demon cast out, and every life restored points to the answer: the Son of God.',
          'How do these chapters answer the question “What manner of man is this?” for you?'),
        play('mk-whoisthis-finale', 'crossword', 'Finale: crossword — what manner of man is this?', { crossword: CW.cw_mk_whoisthis })
      ]
    },

    // ------------------------------------------------------------ Mark 7-8
    {
      id: 'mk-bread',
      title: 'Ears to Hear, Eyes to See',
      range: 'Mark 7–8',
      color: 'brass',
      beats: [
        read('mk7-read', 7, null, 'Read Mark 7 — from within, out of the heart',
          'Pharisees complain that the disciples eat with unwashed hands. Jesus says they have replaced God’s commands with their traditions. “For from within, out of the heart of men, proceed evil thoughts.” A Syrophenician woman’s faith wins healing for her daughter. Jesus heals a deaf man, saying, “Ephphatha, that is, Be opened.” People say, “He hath done all things well.”',
          'What does Jesus say is the real source of what makes us unclean?'),
        read('mk8-read', 8, null, 'Read Mark 8 — whom say ye that I am?',
          'Jesus feeds four thousand. The disciples still don’t understand: “Having eyes, see ye not?” He heals a blind man in two stages. Then he asks, “But whom say ye that I am?” Peter answers, “Thou art the Christ.” Jesus begins to teach that he must suffer, die, and rise. “For what shall it profit a man, if he shall gain the whole world, and lose his own soul?”',
          'What might you be tempted to “gain” at the cost of your soul?'),
        play('mk8-game', 'unscramble', 'Play: unscramble', { scrambleWords: ['LOAVES', 'BASKETS', 'LEAVEN', 'BLIND', 'TREES', 'CHRIST', 'CROSS', 'SOUL'] }),
        summary('mk-bread-summary', 'Mark 7-8: The Big Picture',
          'Jesus exposes religious traditions that replace God’s word and teaches that evil comes from the heart. He heals a Gentile woman’s daughter and opens a deaf man’s ears. After feeding four thousand, he warns his disciples that they still have eyes that don’t see. He heals a blind man in two stages, a picture of the disciples’ slow understanding. Finally Peter sees clearly: Jesus is the Christ. Jesus then teaches that he must suffer and rise, and that following him means taking up a cross.',
          'The two-stage healing of the blind man sits right before Peter’s confession. Like him, the disciples see partly at first, then more clearly.',
          'Where is Jesus helping you see more clearly than before?'),
        play('mk-bread-finale', 'crossword', 'Finale: crossword — ears to hear, eyes to see', { crossword: CW.cw_mk_bread })
      ]
    },

    // ------------------------------------------------------------ Mark 9-10
    {
      id: 'mk-servant',
      title: 'To Serve and to Give',
      range: 'Mark 9–10',
      color: 'brass',
      beats: [
        read('mk9-read', 9, null, 'Read Mark 9 — help thou mine unbelief',
          'Jesus is transfigured on the mountain. Coming down, he finds a father whose son has a spirit the disciples couldn’t cast out. “If thou canst believe, all things are possible to him that believeth.” The father cries, “Lord, I believe; help thou mine unbelief.” The disciples argue about who is greatest, and Jesus says, “If any man desire to be first, the same shall be last of all, and servant of all.”',
          'Where do you need to pray, “Lord, I believe; help thou mine unbelief”?'),
        play('mk9-game', 'fillblank', 'Play: fill in the blank'),
        read('mk10-read', 10, null, 'Read Mark 10 — Bartimaeus',
          'Jesus blesses children: “of such is the kingdom of God.” A rich man goes away sad. James and John ask for glory, and Jesus says, “the Son of man came not to be ministered unto, but to minister, and to give his life a ransom for many.” Near Jericho, blind Bartimaeus cries, “Jesus, thou son of David, have mercy on me.” Jesus asks, “What wilt thou that I should do unto thee?” He receives his sight and follows Jesus.',
          'If Jesus asked you, “What wilt thou that I should do unto thee?”, what would you say?'),
        play('mk10-game', 'versebuilder', 'Play: rebuild the verse'),
        summary('mk-servant-summary', 'Mark 9-10: The Big Picture',
          'On the mountain, Jesus is transfigured and the Father says, “hear him.” Below, a struggling father prays, “Lord, I believe; help thou mine unbelief,” and Jesus frees his son. The disciples argue about greatness, but Jesus says the first must be servant of all, and welcomes children. A rich man walks away sad. Jesus explains he came not to be served but to serve and give his life as a ransom for many. Blind Bartimaeus calls out for mercy, receives his sight, and follows Jesus on the road.',
          'Mark 10:45 is a summary of the whole Gospel: Jesus came to serve and to give his life. Everything in Mark leads to that ransom at the cross.',
          'How does Jesus’ example of serving shape the way you treat others?'),
        play('mk-servant-finale', 'crossword', 'Finale: crossword — to serve and to give', { crossword: CW.cw_mk_servant })
      ]
    },

    // ------------------------------------------------------------ Mark 11-13
    {
      id: 'mk-jerusalem',
      title: 'In the Temple Courts',
      range: 'Mark 11–13',
      color: 'brass',
      beats: [
        read('mk11-read', 11, null, 'Read Mark 11 — a house of prayer for all nations',
          'Jesus rides a colt into Jerusalem as the crowds shout, “Hosanna; Blessed is he that cometh in the name of the Lord.” He curses a fruitless fig tree and drives out the money changers: “My house shall be called of all nations the house of prayer.” He teaches about faith and forgiveness in prayer: “when ye stand praying, forgive.”',
          'Is there anyone you need to forgive before you pray?'),
        read('mk12-read', 12, null, 'Read Mark 12 — the widow’s two mites',
          'Jesus tells of tenants who kill the owner’s son. He answers questions about taxes, resurrection, and the greatest commandment. Then he watches people give at the temple. Rich people give much, but a poor widow puts in two mites. “This poor widow hath cast more in, than all they... she of her want did cast in all that she had.”',
          'What does the widow’s gift teach you about how God measures generosity?'),
        play('mk12-game', 'wordsearch', 'Play: word search', words('In the temple', ['VINEYARD', 'HEIR', 'CAESAR', 'PENNY', 'NEIGHBOUR', 'WIDOW', 'MITES', 'TREASURY'])),
        read('mk13-read', 13, null, 'Read Mark 13 — take ye heed, watch and pray',
          'Jesus foretells the temple’s fall and warns of wars, earthquakes, false Christs, and persecution. “The gospel must first be published among all nations.” The Son of man will come with power and glory. “Heaven and earth shall pass away: but my words shall not pass away.” “Take ye heed, watch and pray: for ye know not when the time is.”',
          'What helps you stay watchful and prayerful?'),
        summary('mk-jerusalem-summary', 'Mark 11-13: The Big Picture',
          'Jesus enters Jerusalem on a colt amid shouts of Hosanna. He curses a barren fig tree, cleanses the temple so it can be a house of prayer for all nations, and teaches about faith and forgiveness. In the temple courts he tells the parable of the wicked tenants and answers every trap set by the leaders. He honors a poor widow who gives everything she has. Then on the Mount of Olives he foretells the temple’s destruction and his return, calling his followers to watch and pray.',
          'In the middle of political traps and religious debates, Jesus notices a poor widow. God sees what others overlook, and he measures a gift by the heart behind it.',
          'Who might God be asking you to notice that others overlook?'),
        play('mk-jerusalem-finale', 'crossword', 'Finale: crossword — in the temple courts', { crossword: CW.cw_mk_jerusalem })
      ]
    },

    // ------------------------------------------------------------ Mark 14-16
    {
      id: 'mk-cross',
      title: 'He Is Risen',
      range: 'Mark 14–16',
      color: 'brass',
      beats: [
        read('mk14-read', 14, null, 'Read Mark 14 — Abba, Father',
          'A woman breaks an alabaster box of ointment over Jesus: “She hath done what she could.” At the Last Supper, he gives bread and cup. In Gethsemane he prays, “Abba, Father, all things are possible unto thee; take away this cup from me: nevertheless not what I will, but what thou wilt.” He is arrested, and a young man flees naked. Before the high priest Jesus says, “I am.” Peter denies him and weeps.',
          'What does Jesus calling God “Abba, Father” in his anguish mean to you?'),
        read('mk15-read', 15, null, 'Read Mark 15 — truly this man was the Son of God',
          'Pilate releases Barabbas and hands Jesus over. Soldiers mock him in purple. Simon of Cyrene carries his cross. At the third hour they crucify him, with the sign “THE KING OF THE JEWS.” Jesus cries, “Eloi, Eloi, lama sabachthani?” and dies. The veil is torn, and a Roman centurion says, “Truly this man was the Son of God.” Joseph of Arimathaea buries him.',
          'Why do you think Mark makes a Roman soldier the one to say Jesus is the Son of God?'),
        play('mk15-game', 'fillblank', 'Play: fill in the blank'),
        read('mk16-read', 16, null, 'Read Mark 16 — go into all the world',
          'Early on the first day of the week, the women find the stone rolled away. A young man in white says, “Be not affrighted: Ye seek Jesus of Nazareth, which was crucified: he is risen; he is not here.” “Go your way, tell his disciples and Peter.” Jesus appears to Mary Magdalene and the eleven: “Go ye into all the world, and preach the gospel to every creature.”',
          'Why do you think the angel said “and Peter” specifically?'),
        play('mk16-game', 'versebuilder', 'Play: rebuild the verse'),
        summary('mk-cross-summary', 'Mark 14-16: The Big Picture',
          'A woman anoints Jesus with costly perfume, and Judas arranges to betray him. At the Last Supper Jesus shares the bread and cup. In Gethsemane he prays, “Abba, Father... not what I will, but what thou wilt.” He is arrested, condemned by the council, denied by Peter, and handed to Pilate, who frees Barabbas. Jesus is mocked, crucified, and cries out in forsakenness before he dies. A centurion confesses him as the Son of God. On the third day, the tomb is empty, and the risen Jesus sends his followers into all the world.',
          'Mark opened by calling Jesus the Son of God. At the cross, a Gentile soldier finally says it aloud. The servant who gave his life is the Son of God.',
          'Looking back on Mark, how has Jesus the servant changed the way you see God?'),
        play('mk-cross-finale', 'crossword', 'Finale: crossword — true', { crossword: CW.cw_mk_cross })
      ]
    }

  );
})();
