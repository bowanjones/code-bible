// js/arcs/43-john.js
// Story arcs for the book of John: The Word made flesh: seven signs, the "I am" sayings, the upper room, the cross, and the
// risen Lord who restores Peter.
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
  const BOOK = 'John';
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
    cw_jn_word: [
      { word: 'WORD', clue: 'In the beginning was the ___', row: 5, col: 3, dir: 'down' },
      { word: 'FLESH', clue: 'The Word was made ___', row: 5, col: 7, dir: 'down' },
      { word: 'LAMB', clue: 'Behold the ___ of God', row: 6, col: 5, dir: 'down' },
      { word: 'NATHANAEL', clue: 'Can there any good thing come out of Nazareth?', row: 3, col: 0, dir: 'across' },
      { word: 'CANA', clue: 'Where water became wine', row: 1, col: 5, dir: 'down' },
      { word: 'WINE', clue: 'Thou hast kept the good ___ until now', row: 0, col: 7, dir: 'down' },
      { word: 'NICODEMUS', clue: 'He came to Jesus by night', row: 3, col: 0, dir: 'down' },
      { word: 'DECREASE', clue: 'He must increase, but I must ___', row: 7, col: 0, dir: 'across' }
    ],
    cw_jn_signs: [
      { word: 'WELL', clue: 'Jacob’s ___ in Samaria', row: 3, col: 0, dir: 'down' },
      { word: 'LIVING', clue: 'He would have given thee ___ water', row: 7, col: 4, dir: 'across' },
      { word: 'THIRST', clue: 'Shall never ___', row: 0, col: 6, dir: 'down' },
      { word: 'BETHESDA', clue: 'A pool with five porches', row: 1, col: 3, dir: 'across' },
      { word: 'WHOLE', clue: 'Wilt thou be made ___?', row: 3, col: 0, dir: 'across' },
      { word: 'BARLEY', clue: 'Five ___ loaves', row: 0, col: 10, dir: 'down' },
      { word: 'BREAD', clue: 'I am the ___ of life', row: 4, col: 8, dir: 'across' },
      { word: 'ETERNAL', clue: 'Thou hast the words of ___ life', row: 1, col: 4, dir: 'down' }
    ],
    cw_jn_light: [
      { word: 'TABERNACLES', clue: 'The feast in John 7', row: 7, col: 0, dir: 'across' },
      { word: 'RIVERS', clue: '___ of living water', row: 4, col: 9, dir: 'down' },
      { word: 'STONE', clue: 'Let him first cast a ___', row: 9, col: 9, dir: 'across' },
      { word: 'CONDEMN', clue: 'Neither do I ___ thee', row: 3, col: 3, dir: 'down' },
      { word: 'FREE', clue: 'The truth shall make you ___', row: 4, col: 8, dir: 'across' },
      { word: 'SILOAM', clue: 'Go, wash in the pool of ___', row: 3, col: 6, dir: 'down' },
      { word: 'DOOR', clue: 'I am the ___', row: 8, col: 11, dir: 'down' },
      { word: 'ABUNDANTLY', clue: 'Life, and that more ___', row: 0, col: 0, dir: 'down' }
    ],
    cw_jn_life: [
      { word: 'LAZARUS', clue: 'He had lain in the grave four days', row: 0, col: 2, dir: 'down' },
      { word: 'BETHANY', clue: 'Town of Mary and Martha', row: 1, col: 7, dir: 'down' },
      { word: 'MARTHA', clue: 'Lord, if thou hadst been here', row: 4, col: 9, dir: 'down' },
      { word: 'WEPT', clue: 'Jesus ___', row: 9, col: 6, dir: 'down' },
      { word: 'FORTH', clue: 'Lazarus, come ___', row: 4, col: 0, dir: 'across' },
      { word: 'SPIKENARD', clue: 'A pound of ointment, very costly', row: 6, col: 2, dir: 'across' },
      { word: 'GREEKS', clue: 'Sir, we would see Jesus', row: 2, col: 5, dir: 'across' },
      { word: 'WHEAT', clue: 'Except a corn of ___ fall into the ground', row: 9, col: 6, dir: 'across' }
    ],
    cw_jn_upper: [
      { word: 'TOWEL', clue: 'He girded himself with it', row: 1, col: 3, dir: 'across' },
      { word: 'FEET', clue: 'He washed the disciples’ ___', row: 3, col: 7, dir: 'across' },
      { word: 'MANSIONS', clue: 'In my Father’s house are many ___', row: 1, col: 1, dir: 'down' },
      { word: 'WAY', clue: 'I am the ___, the truth, and the life', row: 2, col: 0, dir: 'across' },
      { word: 'COMFORTER', clue: 'The Holy Ghost, whom the Father will send', row: 6, col: 0, dir: 'across' },
      { word: 'VINE', clue: 'I am the true ___', row: 0, col: 9, dir: 'down' },
      { word: 'FRIENDS', clue: 'Lay down his life for his ___', row: 3, col: 7, dir: 'down' },
      { word: 'OVERCOME', clue: 'I have ___ the world', row: 1, col: 4, dir: 'down' }
    ],
    cw_jn_believe: [
      { word: 'CEDRON', clue: 'The brook Jesus crossed to the garden', row: 4, col: 8, dir: 'down' },
      { word: 'MALCHUS', clue: 'The servant whose ear was cut off', row: 11, col: 1, dir: 'across' },
      { word: 'TRUTH', clue: 'Pilate asked, What is ___?', row: 2, col: 6, dir: 'down' },
      { word: 'FINISHED', clue: 'It is ___', row: 6, col: 1, dir: 'across' },
      { word: 'RABBONI', clue: 'Mary called him this', row: 0, col: 4, dir: 'down' },
      { word: 'THOMAS', clue: 'My Lord and my God', row: 1, col: 0, dir: 'across' },
      { word: 'TIBERIAS', clue: 'Jesus showed himself at the sea of ___', row: 5, col: 2, dir: 'down' },
      { word: 'SHEEP', clue: 'Feed my ___', row: 8, col: 0, dir: 'across' }
    ]
  };

  STORY_ARCS.push(

    // ------------------------------------------------------------ John 1-3
    {
      id: 'jn-word',
      title: 'The Word Became Flesh',
      range: 'John 1–3',
      color: 'brass',
      beats: [
        read('jn1-read', 1, null, 'Read John 1 — in the beginning was the Word',
          '“In the beginning was the Word, and the Word was with God, and the Word was God.” Through him all things were made; in him was life, “and the life was the light of men.” “And the Word was made flesh, and dwelt among us... full of grace and truth.” John the Baptist points to Jesus: “Behold the Lamb of God, which taketh away the sin of the world.” Andrew brings his brother Simon, and Philip finds Nathanael: “Come and see.”',
          'Who could you invite to “come and see” Jesus?'),
        play('jn1-game', 'fillblank', 'Play: fill in the blank'),
        read('jn2-read', 2, null, 'Read John 2 — water into wine',
          'At a wedding in Cana, the wine runs out. Mary tells the servants, “Whatsoever he saith unto you, do it.” Jesus turns six stone jars of water into the best wine, the first of his signs, and “his disciples believed on him.” Then in Jerusalem he drives the traders from the temple and says, “Destroy this temple, and in three days I will raise it up,” speaking of his body.',
          'What would it look like to do “whatsoever he saith” this week?'),
        read('jn3-read', 3, null, 'Read John 3 — ye must be born again',
          'Nicodemus, a Pharisee, comes to Jesus by night. Jesus tells him, “Except a man be born again, he cannot see the kingdom of God.” The Spirit is like the wind. As Moses lifted up the serpent, so the Son of man must be lifted up. “For God so loved the world, that he gave his only begotten Son.” John the Baptist says, “He must increase, but I must decrease.”',
          'What does being “born again” mean to you?'),
        play('jn3-game', 'wordsearch', 'Play: word search', words('Born again', ['NICODEMUS', 'NIGHT', 'BORN', 'AGAIN', 'WIND', 'SERPENT', 'LIFTED', 'INCREASE'])),
        summary('jn-word-summary', 'John 1-3: The Big Picture',
          'John begins before creation: the Word was with God and was God, and through him all things were made. That Word became flesh and lived among us, full of grace and truth. John the Baptist points to Jesus as the Lamb of God, and the first disciples come and see. At Cana Jesus turns water into wine, his first sign, and he clears the temple, speaking of his body. He tells Nicodemus that everyone must be born again of the Spirit, because God so loved the world that he gave his only Son.',
          'John wrote so that we might believe Jesus is the Christ, the Son of God, and have life in his name. Every sign in this book points to who Jesus is.',
          'What does it mean to you that the Word who made everything became flesh?'),
        play('jn-word-finale', 'crossword', 'Finale: crossword — the word became flesh', { crossword: CW.cw_jn_word })
      ]
    },

    // ------------------------------------------------------------ John 4-6
    {
      id: 'jn-signs',
      title: 'Signs That Ye Might Believe',
      range: 'John 4–6',
      color: 'brass',
      beats: [
        read('jn4-read', 4, null, 'Read John 4 — the woman at the well',
          'Tired at Jacob’s well in Samaria, Jesus asks a woman for a drink. He offers her “living water”: “whosoever drinketh of the water that I shall give him shall never thirst.” He knows her past, yet speaks to her of worship “in spirit and in truth,” and tells her, “I that speak unto thee am he.” She runs to tell her town. Then Jesus heals a nobleman’s son from a distance.',
          'What thirst in you can only Jesus’ living water satisfy?'),
        play('jn4-game', 'versebuilder', 'Play: rebuild the verse'),
        read('jn5-read', 5, null, 'Read John 5 — rise, take up thy bed',
          'At the pool of Bethesda lies a man who has been sick thirty-eight years. Jesus asks, “Wilt thou be made whole?” and says, “Rise, take up thy bed, and walk.” Because it is the sabbath, the leaders are angry. Jesus says, “My Father worketh hitherto, and I work,” and “Search the scriptures... they are they which testify of me.”',
          'If Jesus asked whether you want to be made whole, how would you answer him?'),
        read('jn6-read', 6, null, 'Read John 6 — the bread of life',
          'Jesus feeds five thousand with a boy’s five barley loaves and two small fishes, then walks on the sea. The crowd follows for more bread, and he says, “I am the bread of life: he that cometh to me shall never hunger.” Many disciples leave because his words are hard. Jesus asks the twelve, “Will ye also go away?” Peter answers, “Lord, to whom shall we go? thou hast the words of eternal life.”',
          'What keeps you with Jesus when his words are hard?'),
        play('jn6-game', 'memorymatch', 'Play: memory match — what goes together', { pairs: [['Bread of life', 'I am (John 6)'], ['Light of the world', 'I am (John 8)'], ['The door', 'I am (John 10)'], ['Good shepherd', 'Giveth his life for the sheep'], ['Resurrection', 'I am the ___ and the life'], ['The way', 'The truth, and the life'], ['True vine', 'Ye are the branches']] }),
        summary('jn-signs-summary', 'John 4-6: The Big Picture',
          'Jesus offers living water to a Samaritan woman with a messy past, revealing himself as the Messiah, and her whole town comes to believe. He heals a nobleman’s son with a word and a man who had been sick thirty-eight years, claiming to work as his Father works. After feeding five thousand from a boy’s lunch, he declares, “I am the bread of life.” Many leave because his teaching is hard, but Peter answers for the twelve: “Lord, to whom shall we go? thou hast the words of eternal life.”',
          'In John, Jesus says “I am” again and again: bread, light, door, shepherd, resurrection, way, vine. Each one reveals who he is and what he gives.',
          'Which “I am” saying of Jesus means the most to you right now?'),
        play('jn-signs-finale', 'crossword', 'Finale: crossword — signs that ye might believe', { crossword: CW.cw_jn_signs })
      ]
    },

    // ------------------------------------------------------------ John 7-10
    {
      id: 'jn-light',
      title: 'The Light of the World',
      range: 'John 7–10',
      color: 'brass',
      beats: [
        read('jn7-read', 7, null, 'Read John 7 — rivers of living water',
          'At the Feast of Tabernacles, people argue about Jesus. On the last day he stands and cries, “If any man thirst, let him come unto me, and drink.” Out of the believer “shall flow rivers of living water,” speaking of the Spirit. Officers sent to arrest him come back saying, “Never man spake like this man.”',
          'What would it look like for “rivers of living water” to flow from your life?'),
        read('jn8-read', 8, null, 'Read John 8 — the truth shall make you free',
          'Leaders bring a woman caught in adultery. Jesus says, “He that is without sin among you, let him first cast a stone at her.” They leave one by one. “Neither do I condemn thee: go, and sin no more.” He declares, “I am the light of the world.” “And ye shall know the truth, and the truth shall make you free.” “Before Abraham was, I am.”',
          'What does Jesus’ response to the woman show about his mercy and his call?'),
        play('jn8-game', 'fillblank', 'Play: fill in the blank'),
        read('jn9-read', 9, null, 'Read John 9 — once I was blind',
          'Jesus spits on the ground, makes clay, anoints a blind man’s eyes, and tells him to wash in Siloam. He comes back seeing. The Pharisees question him and his parents, and throw him out. He says, “one thing I know, that, whereas I was blind, now I see.” Jesus finds him, and he worships: “Lord, I believe.”',
          'What is the “one thing you know” about what Jesus has done for you?'),
        read('jn10-read', 10, null, 'Read John 10 — the good shepherd',
          '“I am the door: by me if any man enter in, he shall be saved.” The thief comes to steal and destroy, but “I am come that they might have life, and that they might have it more abundantly.” “I am the good shepherd: the good shepherd giveth his life for the sheep.” “My sheep hear my voice... and they follow me... neither shall any man pluck them out of my hand.”',
          'How do you recognize the Shepherd’s voice in your life?'),
        play('jn10-game', 'versebuilder', 'Play: rebuild the verse'),
        summary('jn-light-summary', 'John 7-10: The Big Picture',
          'At the Feast of Tabernacles, Jesus invites the thirsty to come and drink, promising rivers of living water. He refuses to condemn a woman caught in sin and tells her to sin no more. He declares himself the light of the world and the one who existed before Abraham. He gives sight to a man born blind, who boldly testifies even when thrown out. Jesus is the door to life and the good shepherd who lays down his life for his sheep, and no one can snatch them from his hand.',
          'The man born blind sees more and more clearly who Jesus is, while the leaders, who think they see, become blind. Humility opens our eyes.',
          'Where is Jesus opening your eyes to see him more clearly?'),
        play('jn-light-finale', 'crossword', 'Finale: crossword — the light of the world', { crossword: CW.cw_jn_light })
      ]
    },

    // ------------------------------------------------------------ John 11-12
    {
      id: 'jn-life',
      title: 'The Resurrection and the Life',
      range: 'John 11–12',
      color: 'brass',
      beats: [
        read('jn11-read', 11, null, 'Read John 11 — Lazarus, come forth',
          'Lazarus is sick, and his sisters send word. Jesus waits, and Lazarus dies. Martha meets him: “Lord, if thou hadst been here, my brother had not died.” Jesus says, “I am the resurrection, and the life: he that believeth in me, though he were dead, yet shall he live.” At the tomb, “Jesus wept.” Then he cries, “Lazarus, come forth,” and the dead man walks out.',
          'What does it mean to you that Jesus wept, even knowing he would raise Lazarus?'),
        play('jn11-game', 'fillblank', 'Play: fill in the blank'),
        read('jn12-read', 12, null, 'Read John 12 — we would see Jesus',
          'Mary anoints Jesus’ feet with costly spikenard and wipes them with her hair. Crowds welcome him into Jerusalem with palm branches. Some Greeks say, “Sir, we would see Jesus.” He says, “Except a corn of wheat fall into the ground and die, it abideth alone: but if it die, it bringeth forth much fruit.” “And I, if I be lifted up from the earth, will draw all men unto me.”',
          'What might God want to grow from something you lay down?'),
        play('jn12-game', 'unscramble', 'Play: unscramble', { scrambleWords: ['SPIKENARD', 'HAIR', 'PALM', 'HOSANNA', 'GREEKS', 'WHEAT', 'FRUIT', 'LIFTED'] }),
        summary('jn-life-summary', 'John 11-12: The Big Picture',
          'When his friend Lazarus dies, Jesus comes to Bethany, comforts Martha with the words “I am the resurrection, and the life,” and weeps with Mary. Then he calls Lazarus out of the tomb alive. This sign leads the leaders to plot his death. Mary anoints Jesus with costly perfume, and the crowds welcome him into Jerusalem with palm branches. When Greeks come to see him, Jesus says his hour has come: like a seed, he must die to bear much fruit, and when lifted up, he will draw all people to himself.',
          'The raising of Lazarus is the last and greatest sign before the cross. Jesus does not just give life; he is the life, and death cannot hold those who belong to him.',
          'How does Jesus being “the resurrection and the life” change how you face death?'),
        play('jn-life-finale', 'crossword', 'Finale: crossword — the resurrection and the life', { crossword: CW.cw_jn_life })
      ]
    },

    // ------------------------------------------------------------ John 13-17
    {
      id: 'jn-upper',
      title: 'Abide in Me',
      range: 'John 13–17',
      color: 'brass',
      beats: [
        read('jn13-read', 13, null, 'Read John 13 — he washed their feet',
          'Before the Passover, “having loved his own which were in the world, he loved them unto the end.” Jesus takes a towel and washes his disciples’ feet. Peter protests, then asks for more. “If I then, your Lord and Master, have washed your feet; ye also ought to wash one another’s feet.” Judas goes out, “and it was night.” “A new commandment I give unto you, That ye love one another; as I have loved you.”',
          'Whose feet could you “wash” in humble service this week?'),
        read('jn14-read', 14, null, 'Read John 14 — let not your heart be troubled',
          '“Let not your heart be troubled: ye believe in God, believe also in me. In my Father’s house are many mansions.” Thomas asks the way, and Jesus says, “I am the way, the truth, and the life.” “He that hath seen me hath seen the Father.” He promises the Comforter, the Holy Ghost. “Peace I leave with you, my peace I give unto you.”',
          'What trouble in your heart could you hand to Jesus today?'),
        play('jn14-game', 'fillblank', 'Play: fill in the blank'),
        read('jn15-read', 15, null, 'Read John 15 — the true vine',
          '“I am the true vine, and my Father is the husbandman.” Fruitful branches are pruned to bear more. “Abide in me, and I in you... for without me ye can do nothing.” “Greater love hath no man than this, that a man lay down his life for his friends. Ye are my friends.” “Ye have not chosen me, but I have chosen you.”',
          'What helps you “abide” in Jesus day to day?'),
        play('jn15-game', 'versebuilder', 'Play: rebuild the verse'),
        read('jn16-read', 16, null, 'Read John 16 — I have overcome the world',
          'Jesus warns of coming persecution but says it is good that he goes away, so the Comforter will come and guide them into all truth. Their sorrow will turn to joy, like a mother after giving birth. “Ask, and ye shall receive, that your joy may be full.” “In the world ye shall have tribulation: but be of good cheer; I have overcome the world.”',
          'How does Jesus having “overcome the world” encourage you in trouble?'),
        read('jn17-read', 17, null, 'Read John 17 — that they all may be one',
          'Jesus prays to the Father. “And this is life eternal, that they might know thee the only true God, and Jesus Christ, whom thou hast sent.” He prays for his disciples to be kept and sanctified: “thy word is truth.” Then he prays for all future believers, “That they all may be one; as thou, Father, art in me, and I in thee.”',
          'What does it mean to you that Jesus prayed for you in John 17?'),
        play('jn17-game', 'wordsearch', 'Play: word search', words('Jesus prays', ['GLORIFY', 'ETERNAL', 'KNOW', 'KEEP', 'SANCTIFY', 'TRUTH', 'ONE', 'LOVE'])),
        summary('jn-upper-summary', 'John 13-17: The Big Picture',
          'On his last night, Jesus loves his disciples to the end. He washes their feet and gives a new commandment: love one another as I have loved you. He comforts their troubled hearts, promises a place in his Father’s house, and declares, “I am the way, the truth, and the life.” He promises the Holy Spirit as Comforter and gives his peace. He is the true vine, and they are branches who must abide in him. He has overcome the world. Then he prays for them, and for all who will believe, that they may be one.',
          'John 13 to 17 is Jesus’ farewell to his friends. Every word is full of love, comfort, and the promise of the Spirit, spoken to friends about to be scattered.',
          'Which promise from the upper room do you most need to hold onto?'),
        play('jn-upper-finale', 'crossword', 'Finale: crossword — abide in me', { crossword: CW.cw_jn_upper })
      ]
    },

    // ------------------------------------------------------------ John 18-21
    {
      id: 'jn-believe',
      title: 'That Ye Might Believe',
      range: 'John 18–21',
      color: 'brass',
      beats: [
        read('jn18-read', 18, null, 'Read John 18 — what is truth?',
          'Jesus goes to a garden over the brook Cedron. When soldiers come, he says, “I am he,” and they fall back. Peter cuts off Malchus’s ear, but Jesus says to put away the sword. Peter denies him three times by a fire. Before Pilate, Jesus says, “My kingdom is not of this world.” Pilate asks, “What is truth?” and the crowd chooses Barabbas.',
          'What does Jesus’ calm control at his arrest tell you about him?'),
        read('jn19-read', 19, null, 'Read John 19 — it is finished',
          'Jesus is scourged, crowned with thorns, and presented: “Behold the man!” Bearing his cross, he goes to Golgotha, under a sign in three languages: “JESUS OF NAZARETH THE KING OF THE JEWS.” He entrusts his mother to John. Then he says, “It is finished: and he bowed his head, and gave up the ghost.” A soldier pierces his side. Joseph and Nicodemus bury him in a new tomb.',
          'What does “It is finished” mean for you?'),
        play('jn19-game', 'fillblank', 'Play: fill in the blank'),
        read('jn20-read', 20, null, 'Read John 20 — my Lord and my God',
          'Mary Magdalene finds the tomb empty and weeps. Jesus says, “Mary,” and she knows him: “Rabboni.” He appears to the disciples behind locked doors: “Peace be unto you... as my Father hath sent me, even so send I you.” Thomas doubts until he sees the wounds: “My Lord and my God.” “Blessed are they that have not seen, and yet have believed.” These are written “that ye might believe.”',
          'How does Jesus’ patience with Thomas encourage you in your doubts?'),
        play('jn20-game', 'versebuilder', 'Play: rebuild the verse'),
        read('jn21-read', 21, null, 'Read John 21 — feed my sheep',
          'By the Sea of Tiberias, the disciples fish all night for nothing. Jesus calls from the shore to cast on the right side, and the net fills with 153 fish. He cooks them breakfast. Three times he asks Peter, “lovest thou me?” and three times says, “Feed my sheep.” Then, “Follow thou me.”',
          'How does Jesus restoring Peter give you hope after failure?'),
        play('jn21-game', 'memorymatch', 'Play: memory match — what goes together', { pairs: [['Malchus', 'His ear was cut off'], ['Barabbas', 'Released instead of Jesus'], ['Rabboni', 'Mary’s word for Master'], ['Thomas', 'My Lord and my God'], ['Tiberias', 'The sea where they fished'], ['153', 'Number of great fish'], ['Feed my sheep', 'Jesus’ charge to Peter']] }),
        summary('jn-believe-summary', 'John 18-21: The Big Picture',
          'Jesus is arrested in a garden, fully in control, and goes willingly. Peter denies him. Before Pilate, Jesus says his kingdom is not of this world. He is crucified as King of the Jews, cares for his mother from the cross, and cries, “It is finished.” On the third day Mary Magdalene meets the risen Jesus, who calls her by name. He appears to the disciples, sends them as the Father sent him, and meets doubting Thomas, who worships. By the sea he restores Peter three times with the charge, “Feed my sheep.”',
          'John says he wrote his Gospel so that we might believe that Jesus is the Christ, the Son of God, and that believing we might have life through his name.',
          'Looking back over John, what has most helped you believe?'),
        play('jn-believe-finale', 'crossword', 'Finale: crossword — true', { crossword: CW.cw_jn_believe })
      ]
    }

  );
})();
