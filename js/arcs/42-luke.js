// js/arcs/42-luke.js
// Story arcs for the book of Luke: Luke's careful account: the births of John and Jesus, good news for the poor, the good
// Samaritan, the lost sheep and the prodigal son, Zacchaeus, the cross, and the road to Emmaus.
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
  const BOOK = 'Luke';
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
    cw_lk_birth: [
      { word: 'THEOPHILUS', clue: 'Luke wrote to him', row: 9, col: 0, dir: 'across' },
      { word: 'GABRIEL', clue: 'The angel sent to Mary', row: 0, col: 2, dir: 'down' },
      { word: 'ELISABETH', clue: 'Mother of John', row: 2, col: 0, dir: 'down' },
      { word: 'MAGNIFY', clue: 'My soul doth ___ the Lord', row: 0, col: 0, dir: 'across' },
      { word: 'MANGER', clue: 'Jesus was laid in one', row: 11, col: 4, dir: 'across' },
      { word: 'SHEPHERDS', clue: 'Abiding in the field by night', row: 5, col: 0, dir: 'across' },
      { word: 'SIMEON', clue: 'Lord, now lettest thou thy servant depart', row: 2, col: 5, dir: 'down' },
      { word: 'STATURE', clue: 'Jesus increased in wisdom and ___', row: 5, col: 8, dir: 'down' }
    ],
    cw_lk_anointed: [
      { word: 'DOVE', clue: 'The Spirit came in a bodily shape like one', row: 0, col: 9, dir: 'down' },
      { word: 'ADAM', clue: 'Which was the son of God', row: 5, col: 0, dir: 'down' },
      { word: 'POOR', clue: 'Preach the gospel to the ___', row: 1, col: 7, dir: 'across' },
      { word: 'FULFILLED', clue: 'This day is this scripture ___', row: 3, col: 2, dir: 'across' },
      { word: 'DEEP', clue: 'Launch out into the ___', row: 3, col: 10, dir: 'down' },
      { word: 'SINFUL', clue: 'Depart from me; for I am a ___ man', row: 0, col: 2, dir: 'down' },
      { word: 'LIKEWISE', clue: 'Do ye also to them ___', row: 3, col: 4, dir: 'down' },
      { word: 'MERCIFUL', clue: 'Be ye therefore ___', row: 8, col: 0, dir: 'across' }
    ],
    cw_lk_faith: [
      { word: 'NAIN', clue: 'Jesus raised a widow’s son there', row: 8, col: 9, dir: 'down' },
      { word: 'COMPASSION', clue: 'When the Lord saw her, he had ___', row: 8, col: 0, dir: 'across' },
      { word: 'TEARS', clue: 'She washed his feet with ___', row: 1, col: 1, dir: 'across' },
      { word: 'MUCH', clue: 'She loved ___', row: 6, col: 0, dir: 'down' },
      { word: 'JOANNA', clue: 'She ministered unto him of her substance', row: 3, col: 4, dir: 'down' },
      { word: 'DAILY', clue: 'Take up his cross ___', row: 6, col: 7, dir: 'down' },
      { word: 'JERUSALEM', clue: 'He stedfastly set his face to go there', row: 0, col: 2, dir: 'down' },
      { word: 'PLOUGH', clue: 'Having put his hand to the ___', row: 8, col: 3, dir: 'down' }
    ],
    cw_lk_neighbour: [
      { word: 'SEVENTY', clue: 'The Lord appointed ___ other also', row: 3, col: 0, dir: 'down' },
      { word: 'SAMARITAN', clue: 'He had compassion on the wounded man', row: 3, col: 0, dir: 'across' },
      { word: 'LEVITE', clue: 'He passed by on the other side', row: 0, col: 5, dir: 'down' },
      { word: 'MARTHA', clue: 'Careful and troubled about many things', row: 2, col: 7, dir: 'down' },
      { word: 'MIDNIGHT', clue: 'A friend came at ___ for loaves', row: 3, col: 2, dir: 'down' },
      { word: 'BARNS', clue: 'The rich fool would build greater ___', row: 4, col: 10, dir: 'down' },
      { word: 'RAVENS', clue: 'Consider the ___', row: 7, col: 6, dir: 'across' },
      { word: 'FLOCK', clue: 'Fear not, little ___', row: 0, col: 4, dir: 'across' }
    ],
    cw_lk_lost: [
      { word: 'LOOSED', clue: 'Thou art ___ from thine infirmity', row: 4, col: 1, dir: 'across' },
      { word: 'LOWEST', clue: 'Sit down in the ___ room', row: 8, col: 7, dir: 'down' },
      { word: 'HEDGES', clue: 'Go out into the highways and ___', row: 12, col: 2, dir: 'across' },
      { word: 'COIN', clue: 'The woman lost one piece of silver', row: 6, col: 4, dir: 'down' },
      { word: 'PRODIGAL', clue: 'He wasted his substance with riotous living', row: 8, col: 0, dir: 'across' },
      { word: 'RAN', clue: 'His father ___, and fell on his neck', row: 1, col: 2, dir: 'across' },
      { word: 'MAMMON', clue: 'Ye cannot serve God and ___', row: 0, col: 3, dir: 'down' },
      { word: 'LAZARUS', clue: 'The beggar laid at the rich man’s gate', row: 4, col: 1, dir: 'down' }
    ],
    cw_lk_zacchaeus: [
      { word: 'TEN', clue: 'Lepers that were cleansed', row: 11, col: 3, dir: 'across' },
      { word: 'SAMARITAN', clue: 'The only one who returned to give thanks', row: 6, col: 4, dir: 'across' },
      { word: 'FAINT', clue: 'Men ought always to pray, and not to ___', row: 7, col: 0, dir: 'across' },
      { word: 'PUBLICAN', clue: 'God be merciful to me a sinner', row: 0, col: 11, dir: 'down' },
      { word: 'JUSTIFIED', clue: 'He went down to his house ___', row: 4, col: 4, dir: 'down' },
      { word: 'SYCOMORE', clue: 'Zacchaeus climbed it (KJV spelling)', row: 2, col: 6, dir: 'down' },
      { word: 'FOURFOLD', clue: 'Zacchaeus would restore it', row: 3, col: 8, dir: 'down' },
      { word: 'LOST', clue: 'To seek and to save that which was ___', row: 2, col: 4, dir: 'across' }
    ],
    cw_lk_temple: [
      { word: 'AUTHORITY', clue: 'By what ___ doest thou these things?', row: 4, col: 1, dir: 'down' },
      { word: 'VINEYARD', clue: 'Let out to husbandmen', row: 6, col: 4, dir: 'down' },
      { word: 'CAESAR', clue: 'Render unto ___', row: 4, col: 0, dir: 'across' },
      { word: 'LIVING', clue: 'A God of the ___', row: 5, col: 10, dir: 'down' },
      { word: 'MITES', clue: 'The widow cast in two', row: 0, col: 3, dir: 'down' },
      { word: 'PATIENCE', clue: 'In your ___ possess ye your souls', row: 6, col: 8, dir: 'down' },
      { word: 'REDEMPTION', clue: 'Your ___ draweth nigh', row: 9, col: 1, dir: 'across' },
      { word: 'PRAY', clue: 'Watch ye therefore, and ___ always', row: 9, col: 6, dir: 'down' }
    ],
    cw_lk_emmaus: [
      { word: 'REMEMBRANCE', clue: 'This do in ___ of me', row: 4, col: 0, dir: 'across' },
      { word: 'SERVETH', clue: 'I am among you as he that ___', row: 3, col: 3, dir: 'down' },
      { word: 'BLOOD', clue: 'His sweat was as great drops of ___', row: 1, col: 7, dir: 'across' },
      { word: 'LOOKED', clue: 'The Lord turned, and ___ upon Peter', row: 0, col: 10, dir: 'down' },
      { word: 'FORGIVE', clue: 'Father, ___ them', row: 2, col: 6, dir: 'down' },
      { word: 'PARADISE', clue: 'To day shalt thou be with me in ___', row: 2, col: 0, dir: 'down' },
      { word: 'EMMAUS', clue: 'A village about threescore furlongs from Jerusalem', row: 8, col: 6, dir: 'across' },
      { word: 'BURN', clue: 'Did not our heart ___ within us?', row: 7, col: 10, dir: 'down' }
    ]
  };

  STORY_ARCS.push(

    // ------------------------------------------------------------ Luke 1-2
    {
      id: 'lk-birth',
      title: 'Good Tidings of Great Joy',
      range: 'Luke 1–2',
      color: 'brass',
      beats: [
        read('lk1-read', 1, null, 'Read Luke 1 — Gabriel and Mary',
          'Luke writes an orderly account so Theophilus may know the certainty of what he was taught. The angel Gabriel tells old Zacharias that his wife Elisabeth will bear John. Then Gabriel greets Mary in Nazareth: she will bear the Son of the Highest. “For with God nothing shall be impossible.” Mary answers, “Behold the handmaid of the Lord; be it unto me according to thy word,” and sings, “My soul doth magnify the Lord.”',
          'How could you answer God like Mary did in something he is asking of you?'),
        play('lk1-game', 'fillblank', 'Play: fill in the blank'),
        read('lk2-read', 2, null, 'Read Luke 2 — born in Bethlehem',
          'A decree from Caesar Augustus brings Joseph and Mary to Bethlehem, where Jesus is born and laid in a manger “because there was no room for them in the inn.” An angel tells shepherds, “I bring you good tidings of great joy... For unto you is born this day in the city of David a Saviour, which is Christ the Lord.” Simeon and Anna rejoice in the temple. At twelve, Jesus is found in his Father’s house.',
          'What does it mean to you that the first announcement went to ordinary shepherds?'),
        play('lk2-game', 'versebuilder', 'Play: rebuild the verse'),
        summary('lk-birth-summary', 'Luke 1-2: The Big Picture',
          'Luke carefully investigates and records the story of Jesus. Gabriel announces the birth of John to aged Zacharias and the birth of Jesus to Mary, who humbly accepts and sings praise. John is born and his father prophesies. Jesus is born in Bethlehem and laid in a manger, and angels bring good news of great joy to shepherds. Simeon and Anna recognize the child in the temple as God’s salvation. At twelve, Jesus amazes the teachers and says he must be about his Father’s business.',
          'Luke shows that the good news comes first to the humble: an elderly couple, a young woman, shepherds, and widows. God lifts up the lowly.',
          'How does Luke’s focus on humble people speak to you?'),
        play('lk-birth-finale', 'crossword', 'Finale: crossword — good tidings of great joy', { crossword: CW.cw_lk_birth })
      ]
    },

    // ------------------------------------------------------------ Luke 3-6
    {
      id: 'lk-anointed',
      title: 'The Spirit of the Lord Is Upon Me',
      range: 'Luke 3–6',
      color: 'brass',
      beats: [
        read('lk3-read', 3, null, 'Read Luke 3 — prepare ye the way',
          'John preaches repentance and tells people to share coats and food, collect fair taxes, and not extort. Jesus is baptized and the Spirit descends “in a bodily shape like a dove.” Luke gives his family tree, going all the way back to “Adam, which was the son of God.” Jesus belongs to all humanity.',
          'Why do you think Luke traces Jesus all the way back to Adam?'),
        read('lk4-read', 4, null, 'Read Luke 4 — good news to the poor',
          'After his temptation, Jesus reads in the Nazareth synagogue: “The Spirit of the Lord is upon me, because he hath anointed me to preach the gospel to the poor; he hath sent me to heal the brokenhearted, to preach deliverance to the captives.” “This day is this scripture fulfilled in your ears.” When he mentions God’s care for foreigners, the town tries to throw him off a cliff.',
          'Which part of Jesus’ mission statement do you most need?'),
        play('lk4-game', 'wordsearch', 'Play: word search', words('Jesus’ mission', ['SPIRIT', 'ANOINTED', 'POOR', 'BROKENHEARTED', 'CAPTIVES', 'BLIND', 'LIBERTY', 'NAZARETH'])),
        read('lk5-read', 5, null, 'Read Luke 5 — launch out into the deep',
          'Jesus tells Simon to “Launch out into the deep, and let down your nets.” After a fruitless night, they catch so many fish the nets break. Simon falls down: “Depart from me; for I am a sinful man, O Lord.” Jesus says, “Fear not; from henceforth thou shalt catch men.” He heals a leper and a paralyzed man, and calls Levi.',
          'Where might Jesus be asking you to “launch out into the deep”?'),
        read('lk6-read', 6, null, 'Read Luke 6 — the sermon on the plain',
          'Jesus prays all night, then chooses twelve. On a level place he teaches: “Blessed be ye poor... Blessed are ye that hunger now... Love your enemies, do good to them which hate you.” “And as ye would that men should do to you, do ye also to them likewise.” “Be ye therefore merciful, as your Father also is merciful.” Build on the rock.',
          'How could you show the Father’s mercy to someone this week?'),
        play('lk6-game', 'fillblank', 'Play: fill in the blank'),
        summary('lk-anointed-summary', 'Luke 3-6: The Big Picture',
          'John the Baptist calls for repentance that shows in sharing and honesty. Jesus is baptized, and his genealogy reaches back to Adam. After overcoming temptation, he announces his mission in Nazareth from Isaiah: good news to the poor, freedom for captives, sight for the blind. His hometown rejects him. Jesus calls Simon after a miraculous catch of fish, heals the sick, calls Levi, and prays all night before choosing the twelve. In the sermon on the plain he teaches love for enemies and mercy like the Father’s.',
          'Luke 4 is Jesus’ mission statement. Everything he does in Luke flows from it: good news for the poor, healing for the broken, and freedom for captives.',
          'How could you join Jesus’ mission in your own neighborhood?'),
        play('lk-anointed-finale', 'crossword', 'Finale: crossword — the spirit of the lord is upon me', { crossword: CW.cw_lk_anointed })
      ]
    },

    // ------------------------------------------------------------ Luke 7-9
    {
      id: 'lk-faith',
      title: 'Thy Faith Hath Saved Thee',
      range: 'Luke 7–9',
      color: 'brass',
      beats: [
        read('lk7-read', 7, null, 'Read Luke 7 — she loved much',
          'Jesus heals a centurion’s servant and raises a widow’s only son at Nain, because “he had compassion on her.” At a Pharisee’s dinner, a sinful woman washes Jesus’ feet with her tears and anoints them. Jesus says, “Her sins, which are many, are forgiven; for she loved much: but to whom little is forgiven, the same loveth little.” “Thy faith hath saved thee; go in peace.”',
          'How does knowing how much you’ve been forgiven affect how you love?'),
        read('lk8-read', 8, null, 'Read Luke 8 — the women who followed',
          'Women whom Jesus healed, including Mary Magdalene and Joanna, support his ministry from their own means. Jesus tells the parable of the sower and calms a storm. He frees the man with Legion, heals a woman who touches his garment, and raises Jairus’s daughter: “Fear not: believe only.”',
          'What does it tell you that Luke names the women who served with Jesus?'),
        play('lk8-game', 'memorymatch', 'Play: memory match — what goes together', { pairs: [['Mary Magdalene', 'Seven devils went out of her'], ['Joanna', 'Wife of Chuza'], ['Jairus', 'A ruler of the synagogue'], ['Legion', 'Many devils in one man'], ['Sower', 'Seed on four kinds of ground'], ['Twelve years', 'How long she had bled']] }),
        read('lk9-read', 9, null, 'Read Luke 9 — take up his cross daily',
          'Jesus sends the twelve, feeds five thousand, and hears Peter confess “The Christ of God.” “If any man will come after me, let him deny himself, and take up his cross daily, and follow me.” He is transfigured. Then “he stedfastly set his face to go to Jerusalem.” To would-be followers he says, “No man, having put his hand to the plough, and looking back, is fit for the kingdom of God.”',
          'What does following Jesus “daily” look like for you?'),
        play('lk9-game', 'versebuilder', 'Play: rebuild the verse'),
        summary('lk-faith-summary', 'Luke 7-9: The Big Picture',
          'Jesus heals a centurion’s servant, raises a widow’s son out of compassion, and welcomes a sinful woman who anoints his feet, teaching that those forgiven much love much. Women he healed travel with him and support his work. He teaches the parable of the sower, calms the sea, frees a tormented man, heals a woman, and raises a girl. Peter confesses Jesus as the Christ of God, Jesus is transfigured, and then he sets his face toward Jerusalem, calling his followers to take up their cross daily.',
          'From Luke 9:51 on, much of Luke’s Gospel is one long journey to Jerusalem. Following Jesus means walking that road with him.',
          'What is one step you could take on the road with Jesus this week?'),
        play('lk-faith-finale', 'crossword', 'Finale: crossword — thy faith hath saved thee', { crossword: CW.cw_lk_faith })
      ]
    },

    // ------------------------------------------------------------ Luke 10-12
    {
      id: 'lk-neighbour',
      title: 'Who Is My Neighbour?',
      range: 'Luke 10–12',
      color: 'brass',
      beats: [
        read('lk10-read', 10, null, 'Read Luke 10 — the good Samaritan',
          'Jesus sends out seventy. A lawyer asks, “who is my neighbour?” Jesus tells of a man beaten by thieves. A priest and a Levite pass by, but a Samaritan has compassion, bandages his wounds, and pays for his care. “Go, and do thou likewise.” At Martha’s house, Mary sits at Jesus’ feet: “Mary hath chosen that good part.”',
          'Are you more like Martha or Mary right now? What would it mean to choose the good part?'),
        play('lk10-game', 'fillblank', 'Play: fill in the blank'),
        read('lk11-read', 11, null, 'Read Luke 11 — Lord, teach us to pray',
          'A disciple asks, “Lord, teach us to pray.” Jesus gives the Lord’s Prayer and a story of a friend at midnight. “Ask, and it shall be given you.” “If ye then, being evil, know how to give good gifts unto your children: how much more shall your heavenly Father give the Holy Spirit to them that ask him?” He warns the Pharisees about outward religion.',
          'What would you ask your heavenly Father for today?'),
        play('lk11-game', 'wordsearch', 'Play: word search', words('Teach us to pray', ['FATHER', 'HALLOWED', 'KINGDOM', 'BREAD', 'FORGIVE', 'MIDNIGHT', 'LOAVES', 'KNOCK'])),
        read('lk12-read', 12, null, 'Read Luke 12 — rich toward God',
          'A rich fool builds bigger barns and says, “Soul... take thine ease,” but God says, “Thou fool, this night thy soul shall be required of thee.” Jesus says, “Consider the ravens,” and “the lilies.” “Fear not, little flock; for it is your Father’s good pleasure to give you the kingdom.” “For where your treasure is, there will your heart be also.”',
          'Where is your treasure, and what does that say about your heart?'),
        summary('lk-neighbour-summary', 'Luke 10-12: The Big Picture',
          'Jesus sends out seventy messengers. When a lawyer asks who his neighbor is, Jesus tells of the Good Samaritan, who showed mercy to a stranger in need. Martha is busy serving while Mary listens at Jesus’ feet. Jesus teaches his disciples to pray and assures them the Father gives the Holy Spirit to those who ask. He warns against hypocrisy and greed, tells the parable of the rich fool, and invites his little flock not to fear, because the Father delights to give them the kingdom.',
          'Jesus turns the lawyer’s question around: not who is my neighbor, but who will I be a neighbor to. Love crosses every boundary.',
          'Who is the person you’re tempted to pass by, whom God is calling you to help?'),
        play('lk-neighbour-finale', 'crossword', 'Finale: crossword — who is my neighbour?', { crossword: CW.cw_lk_neighbour })
      ]
    },

    // ------------------------------------------------------------ Luke 13-16
    {
      id: 'lk-lost',
      title: 'Lost and Found',
      range: 'Luke 13–16',
      color: 'brass',
      beats: [
        read('lk13-read', 13, null, 'Read Luke 13 — a woman set free',
          'Jesus calls people to repent. A fig tree gets one more year. On the sabbath he heals a woman bent over for eighteen years: “Woman, thou art loosed from thine infirmity.” The kingdom is like mustard seed and leaven. “Strive to enter in at the strait gate.” He weeps over Jerusalem like a hen longing to gather her chicks.',
          'What would it mean for you to be “loosed” from something that has bent you down?'),
        read('lk14-read', 14, null, 'Read Luke 14 — the great supper',
          'At a Pharisee’s house, Jesus heals a man and tells guests to take the lowest seat: “whosoever exalteth himself shall be abased.” Invite the poor, the maimed, the lame, the blind. In a parable, invited guests make excuses, so the master says, “Go out into the highways and hedges, and compel them to come in.” Count the cost of following him.',
          'Who could you invite to your table who can’t repay you?'),
        read('lk15-read', 15, null, 'Read Luke 15 — the prodigal son',
          'Tax collectors and sinners draw near, and the Pharisees grumble. Jesus tells of a shepherd who finds his lost sheep, a woman who finds her lost coin, and a father whose younger son wastes his inheritance. When the son comes home, “his father saw him, and had compassion, and ran, and fell on his neck, and kissed him.” “For this my son was dead, and is alive again; he was lost, and is found.”',
          'Are you more like the younger son, the older son, or the father today?'),
        play('lk15-game', 'versebuilder', 'Play: rebuild the verse'),
        read('lk16-read', 16, null, 'Read Luke 16 — the rich man and Lazarus',
          'A dishonest steward acts shrewdly. “He that is faithful in that which is least is faithful also in much.” “Ye cannot serve God and mammon.” A rich man ignores a beggar named Lazarus at his gate. After death, Lazarus is comforted and the rich man is in torment. “If they hear not Moses and the prophets, neither will they be persuaded, though one rose from the dead.”',
          'Who might be the “Lazarus at your gate” that you could help?'),
        play('lk16-game', 'unscramble', 'Play: unscramble', { scrambleWords: ['STEWARD', 'FAITHFUL', 'MAMMON', 'PURPLE', 'LAZARUS', 'GATE', 'ABRAHAM', 'GULF'] }),
        summary('lk-lost-summary', 'Luke 13-16: The Big Picture',
          'Jesus calls for repentance, heals a woman bent over for eighteen years, and weeps over Jerusalem. At a dinner he teaches humility and tells the parable of the great banquet, where the poor and outsiders are brought in. When religious leaders complain that he welcomes sinners, Jesus tells three stories of lost things found: a sheep, a coin, and a son, with a father who runs to welcome him home. He warns against loving money and tells of the rich man who ignored Lazarus.',
          'Luke 15 may be the clearest picture of God’s heart in the Bible: a Father who runs to welcome home his lost children and throws a party.',
          'What does the running father in Luke 15 tell you about how God sees you?'),
        play('lk-lost-finale', 'crossword', 'Finale: crossword — lost and found', { crossword: CW.cw_lk_lost })
      ]
    },

    // ------------------------------------------------------------ Luke 17-19
    {
      id: 'lk-zacchaeus',
      title: 'To Seek and to Save',
      range: 'Luke 17–19',
      color: 'brass',
      beats: [
        read('lk17-read', 17, null, 'Read Luke 17 — where are the nine?',
          'Jesus teaches forgiveness and faith like a mustard seed. Ten lepers cry, “Jesus, Master, have mercy on us.” All are healed, but only one, a Samaritan, returns to give thanks. “Were there not ten cleansed? but where are the nine?” “The kingdom of God is within you.”',
          'What healing or blessing have you not yet returned to thank God for?'),
        read('lk18-read', 18, null, 'Read Luke 18 — God be merciful to me a sinner',
          'A widow keeps asking an unjust judge until he helps her, so “men ought always to pray, and not to faint.” A Pharisee prays proudly, but a tax collector beats his breast: “God be merciful to me a sinner.” He goes home justified. Jesus blesses children, and a blind man near Jericho receives his sight.',
          'Which prayer in this chapter do you need to pray today?'),
        play('lk18-game', 'wordsearch', 'Play: word search', words('Prayers in Luke 18', ['WIDOW', 'JUDGE', 'FAINT', 'PHARISEE', 'PUBLICAN', 'MERCIFUL', 'SINNER', 'JUSTIFIED'])),
        read('lk19-read', 19, null, 'Read Luke 19 — Zacchaeus',
          'Zacchaeus, a rich chief tax collector and short in stature, climbs a sycamore tree to see Jesus. Jesus stops: “Zacchaeus, make haste, and come down; for to day I must abide at thy house.” Zacchaeus gives half his goods to the poor and repays fourfold. “For the Son of man is come to seek and to save that which was lost.” Then Jesus rides into Jerusalem and weeps over the city.',
          'What changed Zacchaeus’s heart so completely?'),
        play('lk19-game', 'fillblank', 'Play: fill in the blank'),
        summary('lk-zacchaeus-summary', 'Luke 17-19: The Big Picture',
          'Jesus heals ten lepers, but only a Samaritan returns to thank him. He teaches persistent prayer through a widow and an unjust judge, and humble prayer through a tax collector who goes home justified while a proud Pharisee does not. He welcomes children, and a rich ruler goes away sad. A blind man receives sight, and Zacchaeus, a despised tax collector, climbs a tree to see Jesus, is welcomed, and is transformed. Jesus sums up his mission: to seek and to save the lost.',
          'Luke 19:10 is the key verse of Luke’s Gospel. Jesus goes looking for people like Zacchaeus, whom everyone else had written off, and he still does.',
          'How has Jesus sought you out?'),
        play('lk-zacchaeus-finale', 'crossword', 'Finale: crossword — to seek and to save', { crossword: CW.cw_lk_zacchaeus })
      ]
    },

    // ------------------------------------------------------------ Luke 20-21
    {
      id: 'lk-temple',
      title: 'Teaching in the Temple',
      range: 'Luke 20–21',
      color: 'brass',
      beats: [
        read('lk20-read', 20, null, 'Read Luke 20 — God of the living',
          'Leaders question Jesus’ authority. He tells of tenants who kill the vineyard owner’s son. Asked about taxes: “Render therefore unto Caesar the things which be Caesar’s, and unto God the things which be God’s.” To the Sadducees he says God “is not a God of the dead, but of the living: for all live unto him.”',
          'What belongs to God in your life that you could “render” to him?'),
        read('lk21-read', 21, null, 'Read Luke 21 — your redemption draweth nigh',
          'A poor widow gives two mites, more than all the rich. Jesus foretells the temple’s destruction and the signs before his return. “In your patience possess ye your souls.” “And when these things begin to come to pass, then look up, and lift up your heads; for your redemption draweth nigh.” “Watch ye therefore, and pray always.”',
          'What would it look like for you to “look up” in a troubled time?'),
        summary('lk-temple-summary', 'Luke 20-21: The Big Picture',
          'In the temple courts, Jesus’ authority is challenged. He tells the parable of the wicked tenants, answers the question about taxes, and teaches the Sadducees that God is the God of the living. He warns against scribes who devour widows’ houses, then honors a poor widow who gives all she has. He foretells Jerusalem’s fall and his return, telling his followers to endure patiently, to lift up their heads, and to watch and pray, for their redemption is drawing near.',
          'Even when Jesus speaks of terrible days ahead, his message is hope: look up, for your redemption draws near, and God holds the future.',
          'How does the promise of Jesus’ return help you face hard news?'),
        play('lk-temple-finale', 'crossword', 'Finale: crossword — teaching in the temple', { crossword: CW.cw_lk_temple })
      ]
    },

    // ------------------------------------------------------------ Luke 22-24
    {
      id: 'lk-emmaus',
      title: 'The Road to Emmaus',
      range: 'Luke 22–24',
      color: 'brass',
      beats: [
        read('lk22-read', 22, null, 'Read Luke 22 — not my will',
          'Judas agrees to betray Jesus. At the Passover, Jesus gives the bread, “This is my body which is given for you: this do in remembrance of me.” The disciples argue about greatness, and he says, “I am among you as he that serveth.” On the Mount of Olives he prays, “not my will, but thine, be done,” sweating like drops of blood. Peter denies him three times, and “the Lord turned, and looked upon Peter.”',
          'How do you think Peter felt when Jesus looked at him?'),
        read('lk23-read', 23, null, 'Read Luke 23 — today in paradise',
          'Pilate finds no fault in Jesus but gives in to the crowd. Simon carries the cross. On the cross Jesus prays, “Father, forgive them; for they know not what they do.” One criminal asks, “Lord, remember me when thou comest into thy kingdom,” and Jesus answers, “To day shalt thou be with me in paradise.” He dies saying, “Father, into thy hands I commend my spirit.”',
          'What does Jesus’ prayer for his enemies teach you about forgiveness?'),
        play('lk23-game', 'fillblank', 'Play: fill in the blank'),
        read('lk24-read', 24, null, 'Read Luke 24 — did not our heart burn?',
          'The women find the tomb empty: “Why seek ye the living among the dead? He is not here, but is risen.” Two disciples walk to Emmaus, and Jesus joins them, explaining from Moses and the prophets “the things concerning himself.” They know him when he breaks bread. “Did not our heart burn within us?” Jesus appears to the eleven, opens their understanding, and ascends, blessing them.',
          'When has your heart “burned” as you understood Scripture?'),
        play('lk24-game', 'versebuilder', 'Play: rebuild the verse'),
        summary('lk-emmaus-summary', 'Luke 22-24: The Big Picture',
          'Judas betrays Jesus. At the Last Supper Jesus gives his body and blood for his disciples, and teaches that the greatest is the one who serves. On the Mount of Olives he prays, “not my will, but thine.” Peter denies him, and the Lord looks at him. Pilate finds no fault but hands him over. On the cross, Jesus forgives his executioners and promises paradise to a dying thief. On the third day he is risen. On the road to Emmaus he opens the Scriptures, and later blesses his disciples as he ascends.',
          'On the Emmaus road Jesus showed that all of Moses and the prophets point to him. That is what we have been discovering all through the Story.',
          'Looking back on Luke, what has most shown you the heart of Jesus?'),
        play('lk-emmaus-finale', 'crossword', 'Finale: crossword — true', { crossword: CW.cw_lk_emmaus })
      ]
    }

  );
})();
