// js/arcs/40-matthew.js
// Story arcs for the book of Matthew: Jesus the promised King: his birth, the Sermon on the Mount, healings and parables,
// Peter's confession, the journey to Jerusalem, the cross, and the Great Commission.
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
  const BOOK = 'Matthew';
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
    cw_mt_born: [
      { word: 'DAVID', clue: 'Jesus Christ, the son of ___', row: 3, col: 4, dir: 'down' },
      { word: 'JESUS', clue: 'He shall save his people from their sins', row: 4, col: 9, dir: 'down' },
      { word: 'STAR', clue: 'The wise men followed it', row: 10, col: 6, dir: 'across' },
      { word: 'MYRRH', clue: 'Gold, frankincense, and ___', row: 2, col: 6, dir: 'down' },
      { word: 'EGYPT', clue: 'Joseph fled there with the child', row: 6, col: 7, dir: 'down' },
      { word: 'DOVE', clue: 'The Spirit descended like one', row: 0, col: 2, dir: 'down' },
      { word: 'BREAD', clue: 'Man shall not live by ___ alone', row: 3, col: 0, dir: 'across' },
      { word: 'FISHERS', clue: 'I will make you ___ of men', row: 6, col: 3, dir: 'across' }
    ],
    cw_mt_mount: [
      { word: 'BLESSED', clue: '___ are the poor in spirit', row: 7, col: 2, dir: 'across' },
      { word: 'MEEK', clue: 'They shall inherit the earth', row: 6, col: 7, dir: 'down' },
      { word: 'SALT', clue: 'Ye are the ___ of the earth', row: 10, col: 3, dir: 'across' },
      { word: 'ENEMIES', clue: 'Love your ___', row: 1, col: 5, dir: 'down' },
      { word: 'LILIES', clue: 'Consider the ___ of the field', row: 5, col: 3, dir: 'down' },
      { word: 'KNOCK', clue: '___, and it shall be opened', row: 2, col: 4, dir: 'across' },
      { word: 'GATE', clue: 'Enter ye in at the strait ___', row: 9, col: 0, dir: 'across' },
      { word: 'ROCK', clue: 'The wise man built his house upon a ___', row: 0, col: 7, dir: 'down' }
    ],
    cw_mt_authority: [
      { word: 'LEPER', clue: 'Lord, if thou wilt, thou canst make me clean', row: 0, col: 2, dir: 'down' },
      { word: 'CENTURION', clue: 'So great faith, not in Israel', row: 6, col: 5, dir: 'across' },
      { word: 'CALM', clue: 'There was a great ___', row: 0, col: 0, dir: 'across' },
      { word: 'MATTHEW', clue: 'Called from the receipt of custom', row: 3, col: 8, dir: 'down' },
      { word: 'PHYSICIAN', clue: 'The whole need not a ___', row: 1, col: 5, dir: 'down' },
      { word: 'HEM', clue: 'She touched the ___ of his garment', row: 2, col: 5, dir: 'across' },
      { word: 'FREELY', clue: '___ ye have received', row: 3, col: 0, dir: 'across' },
      { word: 'SPARROW', clue: 'Not one falls without your Father', row: 3, col: 10, dir: 'down' }
    ],
    cw_mt_parables: [
      { word: 'JOHN', clue: 'He sent from prison to ask about Jesus', row: 7, col: 1, dir: 'down' },
      { word: 'YOKE', clue: 'My ___ is easy', row: 8, col: 0, dir: 'across' },
      { word: 'REST', clue: 'I will give you ___', row: 0, col: 5, dir: 'down' },
      { word: 'SABBATH', clue: 'The Son of man is Lord of it', row: 5, col: 3, dir: 'across' },
      { word: 'FRUIT', clue: 'The tree is known by his ___', row: 1, col: 8, dir: 'down' },
      { word: 'SOWER', clue: 'Behold, a ___ went forth to sow', row: 5, col: 3, dir: 'down' },
      { word: 'MUSTARD', clue: 'The least of all seeds', row: 2, col: 3, dir: 'across' },
      { word: 'PEARL', clue: 'One of great price', row: 0, col: 2, dir: 'across' }
    ],
    cw_mt_confess: [
      { word: 'LOAVES', clue: 'Five of them fed five thousand', row: 5, col: 4, dir: 'across' },
      { word: 'WATER', clue: 'Peter walked on it', row: 4, col: 6, dir: 'down' },
      { word: 'CHEER', clue: 'Be of good ___; it is I', row: 7, col: 4, dir: 'across' },
      { word: 'CRUMBS', clue: 'The dogs eat of the ___', row: 0, col: 9, dir: 'down' },
      { word: 'CHRIST', clue: 'Thou art the ___', row: 1, col: 7, dir: 'across' },
      { word: 'ROCK', clue: 'Upon this ___ I will build my church', row: 7, col: 8, dir: 'down' },
      { word: 'CROSS', clue: 'Take up his ___ and follow me', row: 7, col: 4, dir: 'down' },
      { word: 'ELIAS', clue: 'He appeared with Moses (KJV name)', row: 10, col: 0, dir: 'across' }
    ],
    cw_mt_road: [
      { word: 'CHILDREN', clue: 'Become as little ___', row: 4, col: 3, dir: 'across' },
      { word: 'NINETY', clue: '___ and nine sheep left behind', row: 7, col: 3, dir: 'down' },
      { word: 'SEVENTY', clue: 'Until ___ times seven', row: 1, col: 9, dir: 'down' },
      { word: 'ASUNDER', clue: 'Let not man put ___', row: 7, col: 0, dir: 'across' },
      { word: 'CAMEL', clue: 'Easier to go through the eye of a needle', row: 6, col: 0, dir: 'down' },
      { word: 'POSSIBLE', clue: 'With God all things are ___', row: 0, col: 5, dir: 'down' },
      { word: 'PENNY', clue: 'Every labourer received one', row: 10, col: 2, dir: 'across' },
      { word: 'RANSOM', clue: 'To give his life a ___ for many', row: 1, col: 1, dir: 'across' }
    ],
    cw_mt_temple: [
      { word: 'DONKEY', clue: 'The King rode in on one (modern word)', row: 3, col: 5, dir: 'down' },
      { word: 'HOSANNA', clue: '___ to the son of David', row: 2, col: 11, dir: 'down' },
      { word: 'THIEVES', clue: 'Ye have made it a den of ___', row: 2, col: 8, dir: 'down' },
      { word: 'FIG', clue: 'It withered away', row: 3, col: 0, dir: 'across' },
      { word: 'CAESAR', clue: 'Render unto him his things', row: 1, col: 0, dir: 'across' },
      { word: 'NEIGHBOUR', clue: 'Love thy ___ as thyself', row: 0, col: 2, dir: 'down' },
      { word: 'HYPOCRITES', clue: 'Woe unto you, scribes and Pharisees', row: 4, col: 2, dir: 'across' },
      { word: 'HEN', clue: 'As a ___ gathereth her chickens', row: 7, col: 7, dir: 'across' }
    ],
    cw_mt_watch: [
      { word: 'STONE', clue: 'Not one shall be left upon another', row: 3, col: 4, dir: 'down' },
      { word: 'CLOUDS', clue: 'The Son of man coming in the ___', row: 3, col: 6, dir: 'down' },
      { word: 'WORDS', clue: 'My ___ shall not pass away', row: 3, col: 0, dir: 'across' },
      { word: 'WATCH', clue: '___ therefore', row: 3, col: 0, dir: 'down' },
      { word: 'OIL', clue: 'The foolish virgins took none', row: 0, col: 8, dir: 'down' },
      { word: 'TALENTS', clue: 'One servant was given five', row: 4, col: 4, dir: 'across' },
      { word: 'GOATS', clue: 'Set on the left hand', row: 0, col: 10, dir: 'down' },
      { word: 'LEAST', clue: 'One of the ___ of these', row: 2, col: 8, dir: 'across' }
    ],
    cw_mt_cross: [
      { word: 'SILVER', clue: 'Thirty pieces of it', row: 3, col: 3, dir: 'down' },
      { word: 'BODY', clue: 'Take, eat; this is my ___', row: 1, col: 8, dir: 'across' },
      { word: 'GETHSEMANE', clue: 'Where Jesus prayed, not as I will', row: 7, col: 2, dir: 'across' },
      { word: 'KISS', clue: 'Judas betrayed him with one', row: 3, col: 1, dir: 'across' },
      { word: 'BARABBAS', clue: 'The prisoner released instead', row: 0, col: 6, dir: 'down' },
      { word: 'GOLGOTHA', clue: 'The place of a skull', row: 0, col: 9, dir: 'down' },
      { word: 'VEIL', clue: 'It was rent from top to bottom', row: 5, col: 0, dir: 'across' },
      { word: 'RISEN', clue: 'He is not here: for he is ___', row: 4, col: 11, dir: 'down' }
    ]
  };

  STORY_ARCS.push(

    // ------------------------------------------------------------ Matthew 1-4
    {
      id: 'mt-born',
      title: 'The King Is Born',
      range: 'Matthew 1–4',
      color: 'brass',
      beats: [
        read('mt1-read', 1, null, 'Read Matthew 1 — Jesus Christ, the son of David',
          'Matthew opens with a family tree: “The book of the generation of Jesus Christ, the son of David, the son of Abraham.” It runs through kings, foreigners, and even women with complicated stories. Then an angel tells Joseph that Mary’s child is from the Holy Ghost: “thou shalt call his name JESUS: for he shall save his people from their sins.” This fulfills Isaiah’s promise of Emmanuel, God with us.',
          'What does it mean to you that Jesus came to save his people from their sins?'),
        play('mt1-game', 'fillblank', 'Play: fill in the blank'),
        read('mt2-read', 2, null, 'Read Matthew 2 — the wise men',
          'Wise men from the east follow a star to Jerusalem asking, “Where is he that is born King of the Jews?” The scribes point them to Bethlehem, as Micah foretold. They worship the child with gold, frankincense, and myrrh. Herod tries to kill him, but Joseph, warned in a dream, flees with Mary and Jesus to Egypt, and later settles in Nazareth.',
          'What gifts could you bring to Jesus today?'),
        play('mt2-game', 'memorymatch', 'Play: memory match — what goes together', { pairs: [['Bethlehem', 'Where Jesus was born'], ['Egypt', 'Where the family fled'], ['Nazareth', 'Where Jesus grew up'], ['Herod', 'Tried to kill the child'], ['Wise men', 'Followed the star'], ['Gold, frankincense', 'Two of the gifts'], ['Joseph', 'Warned in a dream']] }),
        read('mt3-read', 3, null, 'Read Matthew 3 — John the Baptist',
          'John preaches in the wilderness of Judea: “Repent ye: for the kingdom of heaven is at hand.” He wears camel’s hair and eats locusts and wild honey. Jesus comes to be baptized, and as he rises from the water, the heavens open, the Spirit descends like a dove, and a voice says, “This is my beloved Son, in whom I am well pleased.”',
          'How might hearing the Father’s words over Jesus encourage you as God’s child?'),
        read('mt4-read', 4, null, 'Read Matthew 4 — tempted in the wilderness',
          'The Spirit leads Jesus into the wilderness, where he fasts forty days. The devil tempts him to turn stones to bread, to throw himself from the temple, and to bow for the kingdoms of the world. Jesus answers each with Scripture: “It is written, Man shall not live by bread alone.” Then he begins preaching and calls fishermen: “Follow me, and I will make you fishers of men.”',
          'Which Scripture could you hold ready for the temptations you face?'),
        play('mt4-game', 'versebuilder', 'Play: rebuild the verse'),
        summary('mt-born-summary', 'Matthew 1-4: The Big Picture',
          'Matthew presents Jesus as the promised King. His family tree goes back through David to Abraham, and an angel tells Joseph that the child will save his people from their sins. Wise men follow a star to worship him, while Herod tries to destroy him. John the Baptist calls Israel to repent, and at Jesus’ baptism the Father declares him his beloved Son. In the wilderness Jesus overcomes the devil’s temptations with Scripture, then begins his ministry and calls his first disciples to follow him.',
          'Again and again Matthew writes, “that it might be fulfilled.” Jesus is the answer to the promises we have been reading all through the Old Testament.',
          'Which Old Testament promise are you most glad to see Jesus fulfill?'),
        play('mt-born-finale', 'crossword', 'Finale: crossword — the king is born', { crossword: CW.cw_mt_born })
      ]
    },

    // ------------------------------------------------------------ Matthew 5-7
    {
      id: 'mt-mount',
      title: 'The Sermon on the Mount',
      range: 'Matthew 5–7',
      color: 'brass',
      beats: [
        read('mt5a-read', 5, [1, 16], 'Read Matthew 5:1-16 — the beatitudes',
          'Jesus sits on a mountain and teaches. “Blessed are the poor in spirit: for theirs is the kingdom of heaven. Blessed are they that mourn: for they shall be comforted. Blessed are the meek.” Those who hunger for righteousness, the merciful, the pure in heart, the peacemakers, and the persecuted are blessed. “Ye are the salt of the earth... Ye are the light of the world.”',
          'Which beatitude surprises you most about who God calls blessed?'),
        play('mt5a-game', 'fillblank', 'Play: fill in the blank'),
        read('mt5b-read', 5, [17, 48, true], 'Read Matthew 5:17-48 — but I say unto you',
          'Jesus did not come to destroy the law but to fulfill it. Again and again he says, “Ye have heard that it was said... But I say unto you.” Anger is like murder, lust like adultery. “Love your enemies, bless them that curse you... and pray for them which despitefully use you.” “Be ye therefore perfect, even as your Father which is in heaven is perfect.”',
          'Who is someone difficult you could pray for this week?'),
        read('mt6-read', 6, null, 'Read Matthew 6 — the Lord’s prayer',
          'Give, pray, and fast in secret, “and thy Father which seeth in secret himself shall reward thee openly.” Jesus teaches, “After this manner therefore pray ye: Our Father which art in heaven, Hallowed be thy name.” “Lay up for yourselves treasures in heaven.” “Take no thought for your life.” Consider the lilies and the birds. “But seek ye first the kingdom of God.”',
          'What worry could you hand to your Father today?'),
        play('mt6-game', 'wordsearch', 'Play: word search', words('The Lord’s prayer', ['FATHER', 'HEAVEN', 'HALLOWED', 'KINGDOM', 'BREAD', 'DEBTS', 'TEMPTATION', 'TREASURE'])),
        read('mt7-read', 7, null, 'Read Matthew 7 — the wise and foolish builders',
          '“Judge not, that ye be not judged.” First remove the beam from your own eye. “Ask, and it shall be given you; seek, and ye shall find; knock, and it shall be opened unto you.” Do to others what you would want them to do to you. Enter at the strait gate. A wise man builds his house on the rock, and when the storm comes, it stands.',
          'What would it look like to build your life on the rock of Jesus’ words?'),
        play('mt7-game', 'versebuilder', 'Play: rebuild the verse'),
        summary('mt-mount-summary', 'Matthew 5-7: The Big Picture',
          'In the Sermon on the Mount, Jesus describes life in God’s kingdom. He blesses the poor in spirit, the mourners, the meek, and the peacemakers, and calls his followers salt and light. He goes deeper than the law, to the heart: no hatred, no lust, love for enemies. He teaches secret giving and prayer, the Lord’s Prayer, treasure in heaven, and trust instead of worry. He warns against judging, invites us to ask, seek, and knock, and ends with the wise man who builds on the rock.',
          'The Sermon on the Mount is not a ladder to climb to earn God’s favor. It is a picture of the life Jesus forms in those who follow him.',
          'Which teaching from the Sermon on the Mount do you most want to live out?'),
        play('mt-mount-finale', 'crossword', 'Finale: crossword — the sermon on the mount', { crossword: CW.cw_mt_mount })
      ]
    },

    // ------------------------------------------------------------ Matthew 8-10
    {
      id: 'mt-authority',
      title: 'Authority to Heal',
      range: 'Matthew 8–10',
      color: 'brass',
      beats: [
        read('mt8-read', 8, null, 'Read Matthew 8 — a leper, a centurion, and a storm',
          'A leper says, “Lord, if thou wilt, thou canst make me clean,” and Jesus touches him. A Roman centurion asks Jesus only to speak the word, and Jesus marvels: “I have not found so great faith, no, not in Israel.” In a storm, the disciples wake him: “Lord, save us: we perish.” He rebukes the winds and sea, “and there was a great calm.”',
          'Where do you need Jesus to speak calm into a storm?'),
        read('mt9-read', 9, null, 'Read Matthew 9 — thy sins be forgiven',
          'Jesus tells a paralyzed man, “thy sins be forgiven thee,” then heals him to prove he has power to forgive. He calls Matthew the tax collector and eats with sinners: “They that be whole need not a physician, but they that are sick.” He heals a bleeding woman, raises a girl, and gives sight to the blind. “The harvest truly is plenteous, but the labourers are few.”',
          'Why do you think Jesus chose to eat with sinners?'),
        play('mt9-game', 'unscramble', 'Play: unscramble', { scrambleWords: ['PALSY', 'FORGIVEN', 'MATTHEW', 'PUBLICANS', 'PHYSICIAN', 'GARMENT', 'HARVEST', 'LABOURERS'] }),
        read('mt10-read', 10, null, 'Read Matthew 10 — the twelve sent out',
          'Jesus gives his twelve disciples power over unclean spirits and sickness and sends them out: “freely ye have received, freely give.” He warns of persecution, “as sheep in the midst of wolves.” “Fear not them which kill the body.” Not one sparrow falls without the Father, “But the very hairs of your head are all numbered.”',
          'What does it mean to you that the hairs of your head are numbered?'),
        summary('mt-authority-summary', 'Matthew 8-10: The Big Picture',
          'After his teaching, Jesus shows his authority in action. He touches a leper, heals a centurion’s servant from a distance, calms a storm, and casts out demons. He forgives a paralyzed man’s sins and heals him, calls Matthew the tax collector, eats with sinners, heals a woman who touched his garment, and raises a dead girl. Seeing the crowds like sheep without a shepherd, he sends out the twelve apostles with his power, warning them of persecution but assuring them of the Father’s care.',
          'Jesus’ authority covers sickness, nature, demons, death, and sin itself. There is nothing in our lives beyond his reach.',
          'Which of Jesus’ miracles in these chapters gives you the most hope?'),
        play('mt-authority-finale', 'crossword', 'Finale: crossword — authority to heal', { crossword: CW.cw_mt_authority })
      ]
    },

    // ------------------------------------------------------------ Matthew 11-13
    {
      id: 'mt-parables',
      title: 'Who Is Jesus? Doubts, Opposition & Parables',
      range: 'Matthew 11–13',
      color: 'brass',
      beats: [
        read('mt11-read', 11, null, 'Read Matthew 11 — come unto me',
          'From prison, John the Baptist asks if Jesus is the one. Jesus points to the blind seeing and the lame walking. He rebukes cities that saw miracles yet did not repent. Then he thanks the Father for revealing truth to babes, and invites: “Come unto me, all ye that labour and are heavy laden, and I will give you rest. Take my yoke upon you... For my yoke is easy, and my burden is light.”',
          'What heavy burden could you bring to Jesus and trade for his easy yoke?'),
        play('mt11-game', 'fillblank', 'Play: fill in the blank'),
        read('mt12-read', 12, null, 'Read Matthew 12 — Lord of the sabbath',
          'The Pharisees accuse the disciples of breaking the sabbath, and Jesus says, “the Son of man is Lord even of the sabbath day.” He heals a withered hand on the sabbath. They accuse him of casting out demons by Beelzebub. Jesus says a tree is known by its fruit, and that “whosoever shall do the will of my Father... the same is my brother, and sister, and mother.”',
          'What fruit does your life show about what is in your heart?'),
        read('mt13-read', 13, null, 'Read Matthew 13 — the sower and the seed',
          'Jesus teaches in parables. A sower’s seed falls on the path, rocky ground, thorns, and good soil, which bears much fruit. The kingdom is like wheat and tares growing together, a tiny mustard seed, leaven in dough, a treasure hidden in a field, a pearl of great price, and a net of fish. “Who hath ears to hear, let him hear.”',
          'What kind of soil is your heart for God’s word right now?'),
        play('mt13-game', 'wordsearch', 'Play: word search', words('Parables', ['SOWER', 'SEED', 'THORNS', 'TARES', 'MUSTARD', 'LEAVEN', 'TREASURE', 'PEARL'])),
        summary('mt-parables-summary', 'Matthew 11-13: The Big Picture',
          'John the Baptist wonders from prison if Jesus is the Messiah, and Jesus points to his works. Jesus warns cities that refused to repent, then offers rest to all who are weary. The Pharisees oppose him over the sabbath and accuse him of working with Satan, but Jesus says the Son of Man is Lord of the sabbath. In a series of parables he explains the kingdom: seed on different soils, wheat and weeds, a mustard seed, yeast, hidden treasure, and a priceless pearl.',
          'The parables show a kingdom that starts small and hidden but grows into something worth giving up everything for. Its power works quietly, like seed and yeast.',
          'What would you give up for the “pearl of great price”?'),
        play('mt-parables-finale', 'crossword', 'Finale: crossword — parables of the kingdom', { crossword: CW.cw_mt_parables })
      ]
    },

    // ------------------------------------------------------------ Matthew 14-17
    {
      id: 'mt-confess',
      title: 'Thou Art the Christ',
      range: 'Matthew 14–17',
      color: 'brass',
      beats: [
        read('mt14-read', 14, null, 'Read Matthew 14 — walking on the water',
          'Herod beheads John the Baptist. Jesus withdraws, but feeds five thousand with five loaves and two fishes. That night he walks on the sea to the disciples’ boat: “Be of good cheer; it is I; be not afraid.” Peter walks toward him, sees the wind, and sinks: “Lord, save me.” Jesus catches him: “O thou of little faith, wherefore didst thou doubt?”',
          'When have you taken your eyes off Jesus and started to sink?'),
        read('mt15-read', 15, null, 'Read Matthew 15 — great is thy faith',
          'Jesus says what defiles a person comes from the heart, not unwashed hands. A Canaanite woman begs him to heal her daughter. When he tests her, she says, “yet the dogs eat of the crumbs which fall from their masters’ table.” Jesus says, “O woman, great is thy faith.” He feeds four thousand with seven loaves.',
          'What can you learn from the Canaanite woman’s persistent faith?'),
        read('mt16-read', 16, null, 'Read Matthew 16 — who do you say I am?',
          'Jesus asks, “But whom say ye that I am?” Peter answers, “Thou art the Christ, the Son of the living God.” Jesus says, “upon this rock I will build my church; and the gates of hell shall not prevail against it.” Then he tells them he must suffer and die and rise again. “If any man will come after me, let him deny himself, and take up his cross, and follow me.”',
          'If Jesus asked you who you say he is, how would you answer him?'),
        play('mt16-game', 'fillblank', 'Play: fill in the blank'),
        read('mt17-read', 17, null, 'Read Matthew 17 — the transfiguration',
          'On a high mountain, Jesus is transfigured before Peter, James, and John: “his face did shine as the sun.” Moses and Elijah talk with him. A bright cloud covers them, and a voice says, “This is my beloved Son, in whom I am well pleased; hear ye him.” Coming down, Jesus heals a boy and says that faith as small as a mustard seed can move mountains.',
          'What would it mean for you to “hear him” this week?'),
        play('mt17-game', 'unscramble', 'Play: unscramble', { scrambleWords: ['MOUNTAIN', 'SHINE', 'MOSES', 'ELIAS', 'CLOUD', 'BELOVED', 'MUSTARD', 'TRIBUTE'] }),
        summary('mt-confess-summary', 'Matthew 14-17: The Big Picture',
          'After John the Baptist is killed, Jesus feeds five thousand people and walks on water, catching Peter when he sinks. He teaches that defilement comes from the heart, praises a Canaanite woman’s great faith, and feeds four thousand. Then comes the turning point: Peter confesses that Jesus is the Christ, the Son of the living God, and Jesus begins to teach that he must die and rise. On the mountain, Jesus is transfigured in glory, and the Father says, “hear ye him.”',
          'Peter’s confession is the hinge of Matthew. From here on, Jesus turns toward Jerusalem and the cross, and teaches that following him means taking up a cross too.',
          'How has your own answer to “Who is Jesus?” changed over time?'),
        play('mt-confess-finale', 'crossword', 'Finale: crossword — thou art the christ', { crossword: CW.cw_mt_confess })
      ]
    },

    // ------------------------------------------------------------ Matthew 18-20
    {
      id: 'mt-road',
      title: 'The Road to Jerusalem',
      range: 'Matthew 18–20',
      color: 'brass',
      beats: [
        read('mt18-read', 18, null, 'Read Matthew 18 — seventy times seven',
          'The disciples ask who is greatest, and Jesus sets a child in their midst: “except ye be converted, and become as little children, ye shall not enter into the kingdom of heaven.” A shepherd leaves ninety-nine sheep to find one. Peter asks how often to forgive, and Jesus says, “Until seventy times seven,” then tells of a servant forgiven a huge debt who wouldn’t forgive a small one.',
          'Who might you need to forgive again?'),
        play('mt18-game', 'wordsearch', 'Play: word search', words('Forgiveness', ['CHILD', 'HUMBLE', 'SHEEP', 'NINETY', 'ASTRAY', 'SEVENTY', 'DEBT', 'FORGIVE'])),
        read('mt19-read', 19, null, 'Read Matthew 19 — the rich young ruler',
          'Jesus teaches about marriage: “What therefore God hath joined together, let not man put asunder.” He blesses little children. A rich young man asks what good thing to do for eternal life. Jesus tells him to sell what he has and follow him, and he leaves sorrowful. “With men this is impossible; but with God all things are possible.”',
          'What might be holding you back from following Jesus fully?'),
        read('mt20-read', 20, null, 'Read Matthew 20 — the last shall be first',
          'In a parable, workers hired late get the same wage as those hired early: “So the last shall be first, and the first last.” The mother of James and John asks for places of honor. Jesus says, “whosoever will be great among you, let him be your minister... Even as the Son of man came not to be ministered unto, but to minister, and to give his life a ransom for many.”',
          'Where could you serve someone this week instead of seeking honor?'),
        play('mt20-game', 'versebuilder', 'Play: rebuild the verse'),
        summary('mt-road-summary', 'Matthew 18-20: The Big Picture',
          'On the way to Jerusalem, Jesus teaches about his upside-down kingdom. The greatest are those who become humble like children. God seeks every lost sheep, and his people must forgive seventy times seven. Jesus honors marriage and children. A rich young man walks away from Jesus because he loves his wealth, yet with God all things are possible. Workers hired late receive the same generous pay, and Jesus says greatness means serving, for he came to give his life as a ransom for many.',
          'In Jesus’ kingdom, the last are first, the servants are great, and grace is never earned. He leads the way by giving his life.',
          'What part of Jesus’ upside-down kingdom challenges you most?'),
        play('mt-road-finale', 'crossword', 'Finale: crossword — the road to jerusalem', { crossword: CW.cw_mt_road })
      ]
    },

    // ------------------------------------------------------------ Matthew 21-23
    {
      id: 'mt-temple',
      title: 'The King Comes to Jerusalem',
      range: 'Matthew 21–23',
      color: 'brass',
      beats: [
        read('mt21-read', 21, null, 'Read Matthew 21 — Hosanna to the son of David',
          'Jesus rides into Jerusalem on a donkey, fulfilling Zechariah. Crowds spread garments and branches, crying, “Hosanna to the son of David: Blessed is he that cometh in the name of the Lord.” He drives the money changers from the temple: “My house shall be called the house of prayer; but ye have made it a den of thieves.” Parables warn the leaders who reject him.',
          'What would it look like to welcome Jesus as King in your life today?'),
        play('mt21-game', 'memorymatch', 'Play: memory match — what goes together', { pairs: [['Donkey', 'Jesus rode into Jerusalem'], ['Hosanna', 'What the crowds cried'], ['Money changers', 'Driven from the temple'], ['Fig tree', 'Withered at his word'], ['Two sons', 'One said no but went'], ['Vineyard', 'The husbandmen killed the heir'], ['Corner stone', 'The stone the builders rejected']] }),
        read('mt22-read', 22, null, 'Read Matthew 22 — the greatest commandment',
          'Leaders try to trap Jesus. On taxes: “Render therefore unto Caesar the things which are Caesar’s; and unto God the things that are God’s.” On the resurrection, he silences the Sadducees. Asked the greatest commandment, he answers: love God with all your heart, soul, and mind, and “Thou shalt love thy neighbour as thyself.”',
          'How could you love God with all your mind this week?'),
        play('mt22-game', 'fillblank', 'Play: fill in the blank'),
        read('mt23-read', 23, null, 'Read Matthew 23 — woe unto you, hypocrites',
          'Jesus warns against religious leaders who “say, and do not,” who love honor and tie heavy burdens on others. “Woe unto you, scribes and Pharisees, hypocrites!” They clean the outside of the cup but leave the inside full of greed. Then Jesus laments: “O Jerusalem, Jerusalem... how often would I have gathered thy children together, even as a hen gathereth her chickens under her wings, and ye would not!”',
          'Where might your outside look clean while the inside needs attention?'),
        summary('mt-temple-summary', 'Matthew 21-23: The Big Picture',
          'Jesus enters Jerusalem as King, humble on a donkey, and the crowds shout Hosanna. He clears the temple, curses a fruitless fig tree, and tells parables about sons, a vineyard, and a wedding feast that expose the leaders’ rejection. They try to trap him with questions about taxes, the resurrection, and the law, but he answers that the greatest commands are to love God and neighbor. Then he pronounces woes on hypocritical leaders and weeps over Jerusalem, who would not be gathered.',
          'Jesus’ lament over Jerusalem shows his heart: even his sternest warnings come from a love that longs to gather people in.',
          'How do you respond to the picture of Jesus longing to gather you like a hen?'),
        play('mt-temple-finale', 'crossword', 'Finale: crossword — the king comes to jerusalem', { crossword: CW.cw_mt_temple })
      ]
    },

    // ------------------------------------------------------------ Matthew 24-25
    {
      id: 'mt-watch',
      title: 'Watch and Be Ready',
      range: 'Matthew 24–25',
      color: 'brass',
      beats: [
        read('mt24-read', 24, null, 'Read Matthew 24 — the Son of man coming',
          'Jesus foretells the temple’s destruction: not one stone will be left on another. He speaks of wars, famines, false Christs, and great tribulation. Then “they shall see the Son of man coming in the clouds of heaven with power and great glory.” “Heaven and earth shall pass away, but my words shall not pass away.” No one knows the day or hour, so “Watch therefore.”',
          'What does it look like for you to live ready for Jesus’ return?'),
        read('mt25-read', 25, null, 'Read Matthew 25 — the least of these',
          'Three parables about readiness: ten virgins, five wise with oil, five foolish without; servants given talents, two who invest and one who buries his; and the sheep and goats. The King says, “Inasmuch as ye have done it unto one of the least of these my brethren, ye have done it unto me.” He was hungry, thirsty, a stranger, naked, sick, and in prison.',
          'Who are “the least of these” you could serve this week?'),
        play('mt25-game', 'wordsearch', 'Play: word search', words('Be ready', ['VIRGINS', 'LAMPS', 'OIL', 'BRIDEGROOM', 'TALENTS', 'SHEEP', 'GOATS', 'LEAST'])),
        summary('mt-watch-summary', 'Matthew 24-25: The Big Picture',
          'On the Mount of Olives, Jesus tells his disciples that the temple will be destroyed and describes troubles, false messiahs, and persecution before he returns in glory on the clouds. No one knows the day or hour, so his followers must watch. Then he tells three parables: wise and foolish virgins waiting with lamps, servants entrusted with talents, and the final judgment, where the King separates sheep from goats based on how they treated the least of his brothers and sisters.',
          'Being ready for Jesus is not about predicting dates. It is about faithfulness, using our gifts, and loving people in need as if they were Jesus himself.',
          'Which of these three parables speaks most to you right now?'),
        play('mt-watch-finale', 'crossword', 'Finale: crossword — watch and be ready', { crossword: CW.cw_mt_watch })
      ]
    },

    // ------------------------------------------------------------ Matthew 26-28
    {
      id: 'mt-cross',
      title: 'The Cross and the Empty Tomb',
      range: 'Matthew 26–28',
      color: 'game',
      beats: [
        read('mt26-read', 26, null, 'Read Matthew 26 — Gethsemane',
          'A woman pours costly ointment on Jesus. Judas agrees to betray him for thirty pieces of silver. At the Passover, Jesus breaks bread: “Take, eat; this is my body,” and gives the cup: “this is my blood of the new testament, which is shed for many for the remission of sins.” In Gethsemane he prays, “not as I will, but as thou wilt.” Judas betrays him with a kiss, and Peter denies him three times.',
          'What does Jesus’ prayer in Gethsemane teach you about trusting the Father?'),
        read('mt27-read', 27, null, 'Read Matthew 27 — the crucifixion',
          'Pilate washes his hands, and the crowd chooses Barabbas. Soldiers mock Jesus with a crown of thorns. At Golgotha he is crucified between two thieves. Darkness covers the land, and Jesus cries, “My God, my God, why hast thou forsaken me?” He yields up the ghost, the temple veil tears from top to bottom, and the centurion says, “Truly this was the Son of God.”',
          'What does the torn veil mean for how you can come to God?'),
        play('mt27-game', 'fillblank', 'Play: fill in the blank'),
        read('mt28-read', 28, null, 'Read Matthew 28 — he is risen',
          'At dawn the women come to the tomb. An angel rolls back the stone: “He is not here: for he is risen, as he said.” Jesus meets them, and later the eleven on a mountain in Galilee: “All power is given unto me in heaven and in earth. Go ye therefore, and teach all nations... and, lo, I am with you alway, even unto the end of the world.”',
          'What does it mean to you that Jesus is with you always?'),
        play('mt28-game', 'versebuilder', 'Play: rebuild the verse'),
        summary('mt-cross-summary', 'Matthew 26-28: The Big Picture',
          'Jesus is anointed for burial, betrayed by Judas for thirty pieces of silver, and shares the Last Supper, giving bread and cup as his body and blood of the new covenant. In Gethsemane he submits to his Father’s will. He is arrested, denied by Peter, tried before the council and Pilate, mocked, and crucified. Darkness falls, the temple veil is torn, and even a centurion confesses he is the Son of God. On the third day, the tomb is empty: he is risen. The risen Lord sends his disciples to make disciples of all nations.',
          'Matthew began with Emmanuel, God with us, and ends with Jesus’ promise: I am with you always. The King who died and rose is with his people to the end.',
          'Looking back over Matthew, how has your picture of Jesus as King grown?'),
        play('mt-cross-finale', 'crossword', 'Finale: crossword — true', { crossword: CW.cw_mt_cross })
      ]
    }

  );
})();
