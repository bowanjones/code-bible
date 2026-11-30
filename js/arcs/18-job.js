// js/arcs/18-job.js
// Story arcs for the book of Job: Job's losses and his three friends, the long debate over why the righteous suffer, "I
// know that my redeemer liveth", the poem on wisdom, Elihu, God speaking from the whirlwind, and
// Job's restoration.
// Same shape as js/arcs/02-exodus.js (see the comment at the top of js/story-data.js for every
// field). After editing, run `npm run catalog`.
//
// Most of Job is poetry spoken by Job and his friends. The friends say many true-sounding
// things that God later says were wrong about Job, so the devotionals read them in that light.
//
// Shortcuts used below (they produce ordinary beat objects):
//   read(id, chapter, verses, label, reflection, question)
//       verses: null for the whole chapter, [from, to], or [from, to, true] for the
//       last stop of a split chapter (the one that marks the chapter read).
//   play(id, gameId, label, extra)         a game stop; extra holds wordSet etc.
//   summary(id, label, recap, reflection, question)
// Crossword layouts below were generated with scripts/crossword-layout.js.
(function () {
  const BOOK = 'Job';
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
    cw_job_test: [
      { word: 'UPRIGHT', clue: 'Job was perfect and ___', row: 3, col: 0, dir: 'down' },
      { word: 'SATAN', clue: 'He said Job served God only for gain', row: 10, col: 3, dir: 'across' },
      { word: 'SABEANS', clue: 'They took Job’s oxen and asses', row: 4, col: 3, dir: 'down' },
      { word: 'NAKED', clue: '___ came I out of my mother’s womb', row: 0, col: 7, dir: 'down' },
      { word: 'POTSHERD', clue: 'Job scraped himself with one', row: 4, col: 0, dir: 'across' },
      { word: 'ASHES', clue: 'Job sat down among them', row: 8, col: 3, dir: 'across' },
      { word: 'SEVEN', clue: 'Days the friends sat in silence', row: 0, col: 3, dir: 'across' },
      { word: 'PERISH', clue: 'Let the day ___ wherein I was born', row: 3, col: 5, dir: 'down' }
    ],
    cw_job_eliphaz: [
      { word: 'ELIPHAZ', clue: 'The Temanite, first to speak', row: 5, col: 13, dir: 'down' },
      { word: 'INNOCENT', clue: 'Who ever perished, being ___?', row: 5, col: 4, dir: 'down' },
      { word: 'VISION', clue: 'Eliphaz said a spirit passed before him in one', row: 0, col: 3, dir: 'down' },
      { word: 'CORRECTETH', clue: 'Happy is the man whom God ___', row: 9, col: 4, dir: 'across' },
      { word: 'BROOK', clue: 'Job said his friends dealt deceitfully as one', row: 8, col: 6, dir: 'down' },
      { word: 'TONGUE', clue: 'Teach me, and I will hold my ___', row: 4, col: 8, dir: 'down' },
      { word: 'SHUTTLE', clue: 'Job’s days were swifter than a weaver’s ___', row: 6, col: 10, dir: 'down' },
      { word: 'MAGNIFY', clue: 'What is man, that thou shouldest ___ him?', row: 5, col: 0, dir: 'across' }
    ],
    cw_job_bildad: [
      { word: 'BILDAD', clue: 'The Shuhite, second to speak', row: 0, col: 8, dir: 'down' },
      { word: 'PERVERT', clue: 'Doth God ___ judgment?', row: 0, col: 11, dir: 'down' },
      { word: 'RUSH', clue: 'Can it grow up without mire?', row: 10, col: 2, dir: 'across' },
      { word: 'SPIDER', clue: 'The hypocrite’s trust is like its web', row: 5, col: 2, dir: 'down' },
      { word: 'JUST', clue: 'How should man be ___ with God?', row: 5, col: 0, dir: 'across' },
      { word: 'DAYSMAN', clue: 'An umpire who could lay his hand on both', row: 8, col: 2, dir: 'across' },
      { word: 'ARCTURUS', clue: 'One of the stars God made, with Orion', row: 1, col: 5, dir: 'down' },
      { word: 'FASHIONED', clue: 'Thine hands have made me and ___ me', row: 1, col: 4, dir: 'across' }
    ],
    cw_job_zophar: [
      { word: 'ZOPHAR', clue: 'The Naamathite, third to speak', row: 3, col: 1, dir: 'down' },
      { word: 'SEARCHING', clue: 'Canst thou by ___ find out God?', row: 0, col: 4, dir: 'down' },
      { word: 'WISDOM', clue: 'Ye are the people, and ___ shall die with you', row: 0, col: 2, dir: 'across' },
      { word: 'PHYSICIANS', clue: 'Job called his friends ___ of no value', row: 6, col: 0, dir: 'across' },
      { word: 'SLAY', clue: 'Though he ___ me, yet will I trust in him', row: 6, col: 9, dir: 'down' },
      { word: 'TROUBLE', clue: 'Man is of few days, and full of ___', row: 3, col: 3, dir: 'across' },
      { word: 'TREE', clue: 'There is hope of it, if it be cut down', row: 1, col: 9, dir: 'down' },
      { word: 'LIVE', clue: 'If a man die, shall he ___ again?', row: 5, col: 6, dir: 'down' }
    ],
    cw_job_comforters: [
      { word: 'ELIPHAZ', clue: 'He spoke again, saying Job’s mouth condemned him', row: 2, col: 1, dir: 'down' },
      { word: 'WIND', clue: 'Eliphaz said Job’s knowledge was vain ___', row: 8, col: 5, dir: 'across' },
      { word: 'MISERABLE', clue: '___ comforters are ye all', row: 4, col: 0, dir: 'across' },
      { word: 'WITNESS', clue: 'My ___ is in heaven', row: 0, col: 3, dir: 'down' },
      { word: 'RECORD', clue: 'My ___ is on high', row: 3, col: 8, dir: 'down' },
      { word: 'BYWORD', clue: 'Job said he was made a ___ of the people', row: 0, col: 1, dir: 'across' },
      { word: 'GRAVE', clue: 'Job said it was ready for him', row: 2, col: 5, dir: 'down' },
      { word: 'HOLD', clue: 'The righteous shall ___ on his way', row: 6, col: 7, dir: 'across' }
    ],
    cw_job_redeemer: [
      { word: 'BILDAD', clue: 'He spoke of the light of the wicked put out', row: 2, col: 3, dir: 'down' },
      { word: 'TEETH', clue: 'Job escaped with the skin of his ___', row: 9, col: 5, dir: 'down' },
      { word: 'PITY', clue: 'Have ___ upon me, O ye my friends', row: 12, col: 3, dir: 'across' },
      { word: 'REDEEMER', clue: 'I know that my ___ liveth', row: 5, col: 1, dir: 'across' },
      { word: 'LATTER', clue: 'He shall stand at the ___ day upon the earth', row: 1, col: 5, dir: 'down' },
      { word: 'ZOPHAR', clue: 'He said the triumph of the wicked is short', row: 0, col: 8, dir: 'down' },
      { word: 'PROSPER', clue: 'Job said the wicked often do this', row: 4, col: 1, dir: 'down' },
      { word: 'DEPART', clue: 'The wicked say to God, ___ from us', row: 9, col: 0, dir: 'across' }
    ],
    cw_job_gold: [
      { word: 'ACQUAINT', clue: '___ now thyself with him, and be at peace', row: 1, col: 5, dir: 'down' },
      { word: 'FIND', clue: 'Oh that I knew where I might ___ him', row: 3, col: 0, dir: 'across' },
      { word: 'GOLD', clue: 'When he hath tried me, I shall come forth as ___', row: 0, col: 1, dir: 'across' },
      { word: 'NECESSARY', clue: 'I have esteemed his words more than my ___ food', row: 2, col: 3, dir: 'across' },
      { word: 'LANDMARKS', clue: 'Some remove them', row: 0, col: 3, dir: 'down' },
      { word: 'WORM', clue: 'Bildad said man is one', row: 10, col: 8, dir: 'across' },
      { word: 'NOTHING', clue: 'God hangeth the earth upon ___', row: 7, col: 5, dir: 'across' },
      { word: 'THUNDER', clue: 'The ___ of his power who can understand?', row: 4, col: 10, dir: 'down' }
    ],
    cw_job_wisdom: [
      { word: 'INTEGRITY', clue: 'Till I die I will not remove mine ___', row: 2, col: 1, dir: 'down' },
      { word: 'MINE', clue: 'There is a vein for silver, and gold to refine', row: 1, col: 11, dir: 'down' },
      { word: 'WISDOM', clue: 'Where shall ___ be found?', row: 1, col: 5, dir: 'down' },
      { word: 'UNDERSTANDING', clue: 'To depart from evil is ___', row: 3, col: 0, dir: 'across' },
      { word: 'EYES', clue: 'I was ___ to the blind', row: 10, col: 0, dir: 'across' },
      { word: 'LAME', clue: 'And feet was I to the ___', row: 1, col: 9, dir: 'across' },
      { word: 'HARP', clue: 'My ___ also is turned to mourning', row: 2, col: 7, dir: 'down' },
      { word: 'COVENANT', clue: 'I made a ___ with mine eyes', row: 0, col: 3, dir: 'down' }
    ],
    cw_job_elihu: [
      { word: 'ELIHU', clue: 'The young man who spoke last', row: 6, col: 0, dir: 'across' },
      { word: 'INSPIRATION', clue: 'The ___ of the Almighty giveth understanding', row: 4, col: 1, dir: 'across' },
      { word: 'DREAM', clue: 'God speaks in one, a vision of the night', row: 10, col: 1, dir: 'across' },
      { word: 'RANSOM', clue: 'I have found a ___', row: 4, col: 6, dir: 'down' },
      { word: 'SONGS', clue: 'God my maker, who giveth ___ in the night', row: 0, col: 3, dir: 'down' },
      { word: 'GREAT', clue: 'Behold, God is ___, and we know him not', row: 0, col: 8, dir: 'down' },
      { word: 'CONSIDER', clue: 'Stand still, and ___ the wondrous works of God', row: 3, col: 10, dir: 'down' },
      { word: 'WHIRLWIND', clue: 'Out of it, the LORD answered Job', row: 2, col: 1, dir: 'down' }
    ],
    cw_job_whirlwind: [
      { word: 'FOUNDATIONS', clue: 'Where wast thou when I laid the ___ of the earth?', row: 9, col: 0, dir: 'across' },
      { word: 'STARS', clue: 'The morning ___ sang together', row: 1, col: 8, dir: 'down' },
      { word: 'OSTRICH', clue: 'She leaveth her eggs in the earth', row: 6, col: 1, dir: 'across' },
      { word: 'BEHEMOTH', clue: 'He eateth grass as an ox', row: 2, col: 2, dir: 'across' },
      { word: 'LEVIATHAN', clue: 'Canst thou draw him out with an hook?', row: 1, col: 3, dir: 'down' },
      { word: 'MOUTH', clue: 'I will lay mine hand upon my ___', row: 8, col: 1, dir: 'down' },
      { word: 'SEETH', clue: 'But now mine eye ___ thee', row: 0, col: 5, dir: 'down' },
      { word: 'FRIENDS', clue: 'The LORD turned Job’s captivity when he prayed for them', row: 3, col: 10, dir: 'down' }
    ]
  };

  STORY_ARCS.push(

    // ------------------------------------------------------------ Job 1-3
    {
      id: 'job-test',
      title: 'The LORD Gave, and the LORD Hath Taken Away',
      range: 'Job 1–3',
      color: 'brass',
      beats: [
        read('job1-read', 1, null, 'Read Job 1 — Job loses everything',
          'Job is “perfect and upright, and one that feared God, and eschewed evil,” and very wealthy. In heaven Satan claims Job only serves God because God protects him. God allows Satan to test him. In one day Job loses his animals, servants, and all ten children. He tears his robe, falls to the ground, and worships: “the LORD gave, and the LORD hath taken away; blessed be the name of the LORD.”',
          'Could you worship God if you lost what Job lost? What does that question reveal about your faith?'),
        play('job1-game', 'fillblank', 'Play: fill in the blank'),
        read('job2-read', 2, null, 'Read Job 2 — boils, his wife, and three friends',
          'Satan is allowed to strike Job’s body with painful sores from head to foot. Job sits in ashes, scraping himself with broken pottery. His wife says, “Curse God, and die.” Job answers, “shall we receive good at the hand of God, and shall we not receive evil?” Three friends come and sit with him silently for seven days, “for they saw that his grief was very great.”',
          'The friends’ best moment was their silent presence. Who needs you simply to sit with them?'),
        play('job2-game', 'wordsearch', 'Play: word search', words('Job’s suffering', ['JOB', 'BOILS', 'POTSHERD', 'ASHES', 'ELIPHAZ', 'BILDAD', 'ZOPHAR', 'SILENCE'])),
        read('job3-read', 3, null, 'Read Job 3 — Job curses the day he was born',
          'After seven days Job finally speaks, and his words are raw: “Let the day perish wherein I was born.” He wishes he had never lived, and asks why light is given to those in misery. He doesn’t curse God, but he pours out his anguish without holding back. The Bible gives room for honest lament.',
          'Do you feel free to bring your rawest feelings to God? Why or why not?'),
        summary('job-test-summary', 'Job 1-3: The Big Picture',
          'Job is a righteous and wealthy man. When Satan accuses him of serving God only for blessings, God allows Job to be tested. In a single day Job loses his wealth and all ten children, yet he worships. Then he is struck with painful sores, and his wife urges him to curse God, but he refuses. Three friends come and sit silently with him for a week. Finally Job breaks his silence and curses the day he was born, pouring out his anguish.',
          'Job asks the hardest question in the Bible: why do good people suffer? The book does not give a simple answer, but it shows a God who can handle honest pain.',
          'What questions about suffering are you bringing into the book of Job?'),
        play('job-test-finale', 'crossword', 'Finale: crossword — the lord gave, and the lord hath taken away', { crossword: CW.cw_job_test })
      ]
    },

    // ------------------------------------------------------------ Job 4-7
    {
      id: 'job-eliphaz',
      title: 'Eliphaz Speaks, Job Answers',
      range: 'Job 4–7',
      color: 'brass',
      beats: [
        read('job4-read', 4, null, 'Read Job 4 — Eliphaz: who ever perished, being innocent?',
          'Eliphaz begins kindly, reminding Job how he strengthened others. Then he asks, “who ever perished, being innocent?” He implies Job must have done something wrong. He tells of a frightening night vision: “Shall mortal man be more just than God?” He says true things in the wrong way at the wrong time.',
          'When someone is suffering, how can you avoid explaining their pain instead of sharing it?'),
        play('job4-game', 'unscramble', 'Play: unscramble', { scrambleWords: ['ELIPHAZ', 'TEMANITE', 'INNOCENT', 'VISION', 'SPIRIT', 'HAIR', 'MORTAL', 'JUST'] }),
        read('job5-read', 5, null, 'Read Job 5 — Eliphaz: happy is the man whom God correcteth',
          'Eliphaz urges Job to seek God and commit his cause to him, and he praises God’s great works. He says, “happy is the man whom God correcteth: therefore despise not thou the chastening of the Almighty.” It sounds wise, and sometimes it is true, but Job’s suffering is not punishment, and Eliphaz has no idea what happened in heaven.',
          'Have you ever been given good advice that didn’t fit your situation? How did it feel?'),
        read('job6-read', 6, null, 'Read Job 6 — Job: teach me, and I will hold my tongue',
          'Job says his grief is heavier than the sand of the sea. He longs for God to end his life. He says his friends “have dealt deceitfully as a brook,” like streams that dry up just when thirsty travelers need them. “Teach me, and I will hold my tongue: and cause me to understand wherein I have erred.” He is willing to learn, but they haven’t shown him anything true.',
          'Who has been a “brook that dried up” for you, and who has been faithful?'),
        play('job6-game', 'wordsearch', 'Play: word search', words('Job’s answer', ['GRIEF', 'SAND', 'ARROWS', 'BROOK', 'DECEITFULLY', 'TEACH', 'TONGUE', 'ERRED'])),
        read('job7-read', 7, null, 'Read Job 7 — Job: what is man?',
          'Job turns from his friends to God. Life feels like hard labor, nights of tossing, “my days are swifter than a weaver’s shuttle, and are spent without hope.” He asks, “What is man, that thou shouldest magnify him?” and why God won’t leave him alone. Psalm 8 asks the same question in wonder; Job asks it in pain.',
          'Do you ever feel God is too close when you want him to leave you alone, or too far when you need him?'),
        summary('job-eliphaz-summary', 'Job 4-7: The Big Picture',
          'Eliphaz, the first friend to speak, gently but firmly suggests Job must have sinned, since the innocent don’t perish. He tells of a spirit in a vision and urges Job to accept God’s correction. Job replies that his grief is beyond measure and his friends have failed him like dried-up streams. He asks them to show him where he has gone wrong. Then he speaks directly to God, describing life as a hard, hopeless labor and asking why God watches him so closely.',
          'Job’s friends begin a long argument built on one assumption: suffering always means sin. The book will show that assumption is wrong.',
          'What assumptions do you make about why people suffer, and are they always true?'),
        play('job-eliphaz-finale', 'crossword', 'Finale: crossword — eliphaz speaks, job answers', { crossword: CW.cw_job_eliphaz })
      ]
    },

    // ------------------------------------------------------------ Job 8-10
    {
      id: 'job-bildad',
      title: 'Bildad, and No Daysman Between Us',
      range: 'Job 8–10',
      color: 'brass',
      beats: [
        read('job8-read', 8, null, 'Read Job 8 — Bildad: does God pervert judgment?',
          'Bildad is blunter: “Doth God pervert judgment?” He suggests Job’s children died for their sins, and that if Job were pure, God would restore him. He appeals to tradition: ask the former generations. His theology is tidy, but it is cruel to a grieving father.',
          'When does a correct-sounding idea about God become unkind in practice?'),
        play('job8-game', 'unscramble', 'Play: unscramble', { scrambleWords: ['BILDAD', 'SHUHITE', 'PERVERT', 'JUDGMENT', 'FATHERS', 'RUSH', 'FLAG', 'SPIDER'] }),
        read('job9-read', 9, null, 'Read Job 9 — Job: how should man be just with God?',
          'Job agrees God is just, but asks, “how should man be just with God?” God is so great, he made the stars and shakes the earth; how could anyone argue with him? Job wishes there were someone to stand between them: “Neither is there any daysman betwixt us, that might lay his hand upon us both.” Christians hear in this a longing for Jesus, the mediator.',
          'How does Job’s longing for a “daysman,” a go-between, point to Jesus?'),
        play('job9-game', 'fillblank', 'Play: fill in the blank'),
        read('job10-read', 10, null, 'Read Job 10 — Job: thine hands have made me',
          'Job speaks his complaint to God directly. He reminds God, “Thine hands have made me and fashioned me together round about; yet thou dost destroy me.” He recalls how God knit him together in the womb and showed him favor. Why would God make him so carefully and then crush him? He asks for a little relief before he dies.',
          'How can remembering that God made you help you trust him when life makes no sense?'),
        play('job10-game', 'wordsearch', 'Play: word search', words('Thine hands have made me', ['HANDS', 'FASHIONED', 'CLAY', 'DUST', 'SKIN', 'FLESH', 'BONES', 'SINEWS'])),
        summary('job-bildad-summary', 'Job 8-10: The Big Picture',
          'Bildad insists God never perverts justice and implies Job’s children died for their own sins. If Job is pure, God will restore him, Bildad says, appealing to the wisdom of past generations. Job agrees God is just, but asks how anyone could ever win a case against such a powerful God. He longs for a mediator to stand between them. Then he pleads with God directly: you made me so carefully, why destroy me now?',
          'Job longs for someone who can lay a hand on both God and man. The New Testament says that mediator has come: Jesus Christ.',
          'What does it mean to you that you have a mediator between you and God?'),
        play('job-bildad-finale', 'crossword', 'Finale: crossword — bildad, and no daysman between us', { crossword: CW.cw_job_bildad })
      ]
    },

    // ------------------------------------------------------------ Job 11-14
    {
      id: 'job-zophar',
      title: 'Though He Slay Me',
      range: 'Job 11–14',
      color: 'brass',
      beats: [
        read('job11-read', 11, null, 'Read Job 11 — Zophar: canst thou find out God?',
          'Zophar, the third friend, is the harshest: God is giving Job less than he deserves! He asks, “Canst thou by searching find out God?” and says God’s wisdom is higher than heaven. That is true. But he uses it to silence Job rather than comfort him, and urges Job to put away his iniquity.',
          'When have you used a true statement about God to avoid someone’s real pain?'),
        read('job12-read', 12, null, 'Read Job 12 — Job: with him is wisdom and strength',
          'Job answers sarcastically: “No doubt but ye are the people, and wisdom shall die with you.” He knows God is wise too. Even the animals know God’s hand made everything. “With him is wisdom and strength, he hath counsel and understanding.” God can raise up and pull down kings. Job’s problem isn’t ignorance of God’s power; it’s how to understand it in his pain.',
          'Do you sometimes know true things about God but struggle to feel them in hard times?'),
        play('job12-game', 'unscramble', 'Play: unscramble', { scrambleWords: ['ZOPHAR', 'WISDOM', 'STRENGTH', 'COUNSEL', 'BEASTS', 'FOWLS', 'FISHES', 'KINGS'] }),
        read('job13-read', 13, null, 'Read Job 13 — Job: though he slay me, yet will I trust in him',
          'Job tells his friends they are “forgers of lies” and “physicians of no value,” and that silence would be their wisdom. He wants to argue his case with God directly. Then comes an astonishing statement of faith: “Though he slay me, yet will I trust in him.” Even in confusion and protest, Job refuses to let go of God.',
          'What would it look like for you to say, “Though he slay me, yet will I trust in him”?'),
        play('job13-game', 'versebuilder', 'Play: rebuild the verse'),
        read('job14-read', 14, null, 'Read Job 14 — Job: if a man die, shall he live again?',
          '“Man that is born of a woman is of few days, and full of trouble.” A tree cut down may sprout again, but man dies and lies down. Then Job asks a question that hangs in the air: “If a man die, shall he live again?” He longs for God to hide him in the grave until his anger passes and then call him. Job is reaching for resurrection hope.',
          'How does the hope of resurrection change the way you think about life’s troubles?'),
        play('job14-game', 'wordsearch', 'Play: word search', words('If a man die', ['BORN', 'WOMAN', 'FEW', 'TROUBLE', 'FLOWER', 'SHADOW', 'TREE', 'SPROUT'])),
        summary('job-zophar-summary', 'Job 11-14: The Big Picture',
          'Zophar rebukes Job sharply, saying God has punished him less than he deserves and that no one can search out God. Job replies with sarcasm about his friends’ wisdom, then affirms that God’s wisdom and power rule over all creation and all rulers. He calls his friends worthless physicians and insists on bringing his case to God himself, declaring, “Though he slay me, yet will I trust in him.” He reflects on the brevity of human life and asks whether the dead will live again.',
          'In the middle of his complaints, Job keeps speaking to God, not just about him. Honest lament is still a real form of faith.',
          'Are you still talking to God in your hardest seasons, even if it’s only to complain?'),
        play('job-zophar-finale', 'crossword', 'Finale: crossword — though he slay me', { crossword: CW.cw_job_zophar })
      ]
    },

    // ------------------------------------------------------------ Job 15-17
    {
      id: 'job-comforters',
      title: 'Miserable Comforters',
      range: 'Job 15–17',
      color: 'brass',
      beats: [
        read('job15-read', 15, null, 'Read Job 15 — Eliphaz again: your own mouth condemns you',
          'Eliphaz returns, irritated. He says Job’s words are empty wind and his own mouth condemns him. “What is man, that he should be clean?” He describes the restless fear of the wicked, implying Job is one of them. The friends are now less kind and more accusing as the debate goes on.',
          'How can you keep a disagreement from turning into accusation?'),
        read('job16-read', 16, null, 'Read Job 16 — Job: miserable comforters are ye all',
          '“Miserable comforters are ye all,” Job says. If they were in his place, he could talk like them too, but he would strengthen them instead. He feels God has torn him and his friends mock him. Yet he says, “behold, my witness is in heaven, and my record is on high.” Job believes someone in heaven will speak for him.',
          'Who is your “witness in heaven,” and how does that comfort you?'),
        play('job16-game', 'fillblank', 'Play: fill in the blank'),
        read('job17-read', 17, null, 'Read Job 17 — Job: my days are past',
          'Job feels his spirit is broken and the grave is ready for him. He is a byword, mocked by people. He says, “my days are past, my purposes are broken off.” Yet even here he holds on: “The righteous also shall hold on his way.” His hope seems to have gone down to the dust, but he hasn’t given up on God.',
          'What helps you “hold on your way” when hope feels very small?'),
        play('job17-game', 'unscramble', 'Play: unscramble', { scrambleWords: ['SPIRIT', 'GRAVE', 'BYWORD', 'TABRET', 'DAYS', 'PURPOSES', 'HOLD', 'DUST'] }),
        summary('job-comforters-summary', 'Job 15-17: The Big Picture',
          'Eliphaz speaks again, more sharply: Job’s own words prove his guilt, and the wicked live in fear and misery. Job calls his friends miserable comforters and says he would encourage them if their places were reversed. He feels attacked by God and mocked by men, yet he believes he has a witness in heaven who will plead his case. In chapter 17 his spirit seems broken and the grave seems near, but he still holds on to his way.',
          'Job’s belief in a heavenly witness grows through the book, reaching for the hope of someone who will stand up for him before God.',
          'How can you be a better comforter than Job’s friends to someone who is hurting?'),
        play('job-comforters-finale', 'crossword', 'Finale: crossword — miserable comforters', { crossword: CW.cw_job_comforters })
      ]
    },

    // ------------------------------------------------------------ Job 18-21
    {
      id: 'job-redeemer',
      title: 'I Know That My Redeemer Liveth',
      range: 'Job 18–21',
      color: 'brass',
      beats: [
        read('job18-read', 18, null, 'Read Job 18 — Bildad: the light of the wicked put out',
          'Bildad paints a dark picture of the wicked man: his light goes out, traps catch him, terrors chase him, and his memory perishes. Every image seems aimed at Job’s losses. It is a speech with no comfort, only warning, delivered to a man who has already lost everything.',
          'Why do you think Bildad never asks Job how he is feeling?'),
        read('job19-read', 19, null, 'Read Job 19 — Job: I know that my redeemer liveth',
          'Job says his friends have reproached him ten times, his family and servants have turned away, and he has escaped “with the skin of my teeth.” He begs, “Have pity upon me, O ye my friends.” Then he cries out with astonishing hope: “For I know that my redeemer liveth, and that he shall stand at the latter day upon the earth,” and that he will see God with his own eyes.',
          'How does Job’s hope in a living Redeemer speak to your own situation?'),
        play('job19-game', 'versebuilder', 'Play: rebuild the verse'),
        read('job20-read', 20, null, 'Read Job 20 — Zophar: the triumph of the wicked is short',
          'Zophar insists the joy of the wicked is brief and their gains will be vomited out. His speech is vivid and harsh, describing the wicked man’s downfall in detail. He is sure he understands how God works. He is partly right; but he is wrong that Job is wicked.',
          'How do you hold firmly to truth while staying humble about what you don’t know?'),
        play('job20-game', 'wordsearch', 'Play: word search', words('Zophar’s warning', ['TRIUMPH', 'SHORT', 'HYPOCRITE', 'MOMENT', 'DREAM', 'VIPER', 'RICHES', 'HERITAGE'])),
        read('job21-read', 21, null, 'Read Job 21 — Job: the wicked often prosper',
          'Job challenges the friends’ whole theory. Look around: the wicked often live long, grow rich, have happy children, and die peacefully. They say to God, “Depart from us.” Meanwhile some righteous people suffer. Life doesn’t neatly sort people into reward and punishment. “How then comfort ye me in vain?”',
          'How do you deal with the fact that life often doesn’t seem fair?'),
        summary('job-redeemer-summary', 'Job 18-21: The Big Picture',
          'Bildad describes the dreadful fate of the wicked in images that echo Job’s own losses. Job responds that he has been abandoned by family, friends, and servants, and he begs for pity. Then, in the depth of his suffering, he declares that his Redeemer lives and that he will see God for himself. Zophar insists the wicked always fall quickly. Job answers by pointing out that in real life the wicked often prosper and die in peace, so his friends’ comfort is empty.',
          'Job 19 is one of the high points of hope in the Old Testament. Handel set “I know that my redeemer liveth” to music in Messiah.',
          'What does it mean to you, personally, that your Redeemer lives?'),
        play('job-redeemer-finale', 'crossword', 'Finale: crossword — i know that my redeemer liveth', { crossword: CW.cw_job_redeemer })
      ]
    },

    // ------------------------------------------------------------ Job 22-26
    {
      id: 'job-gold',
      title: 'I Shall Come Forth as Gold',
      range: 'Job 22–26',
      color: 'brass',
      beats: [
        read('job22-read', 22, null, 'Read Job 22 — Eliphaz: acquaint thyself with him',
          'Eliphaz now openly accuses Job of specific sins he has no evidence for: taking from the poor and refusing water to the weary. Then he invites Job: “Acquaint now thyself with him, and be at peace.” The invitation is beautiful, but it rests on false accusations. Good words can be misused.',
          'How can you offer people an invitation to God without assuming the worst about them?'),
        play('job22-game', 'unscramble', 'Play: unscramble', { scrambleWords: ['ELIPHAZ', 'ACCUSE', 'WIDOWS', 'ACQUAINT', 'PEACE', 'GOLD', 'OPHIR', 'DEFENCE'] }),
        read('job23-read', 23, null, 'Read Job 23 — Job: oh that I knew where I might find him',
          'Job longs to find God: “Oh that I knew where I might find him!” He looks forward and backward, left and right, and cannot see him. Yet he trusts: “he knoweth the way that I take: when he hath tried me, I shall come forth as gold.” He has treasured God’s words “more than my necessary food.”',
          'When you can’t see God, what helps you trust that he sees you?'),
        play('job23-game', 'fillblank', 'Play: fill in the blank'),
        read('job24-read', 24, null, 'Read Job 24 — Job: why are the poor oppressed?',
          'Job describes the suffering of the poor in vivid detail: those who move boundary stones, steal orphans’ donkeys, and push the needy off the road. The poor go naked, hungry, and cold, while the wicked seem to escape. “Yet God layeth not folly to them.” Job’s questions are not only about himself; he cares about injustice everywhere.',
          'Whose suffering in the world troubles you, and how might God want you to respond?'),
        read('job25-read', 25, null, 'Read Job 25 — Bildad: how can man be justified?',
          'Bildad gives a very short final speech. Dominion and fear belong to God, and how can a person be justified before him? Even the moon and stars aren’t pure in his sight, “How much less man, that is a worm?” It is true that no one is righteous before God on their own, but Bildad leaves no room for grace.',
          'How does the gospel answer Bildad’s question about how a person can be justified before God?'),
        play('job25-game', 'wordsearch', 'Play: word search', words('Bildad’s last word', ['DOMINION', 'FEAR', 'ARMIES', 'JUSTIFIED', 'CLEAN', 'MOON', 'STARS', 'WORM'])),
        read('job26-read', 26, null, 'Read Job 26 — Job: the thunder of his power',
          'Job answers with his own hymn to God’s greatness. God “hangeth the earth upon nothing,” binds up water in clouds, sets the horizon, and stills the sea. And these are only the edges: “how little a portion is heard of him? but the thunder of his power who can understand?” Job knows God is great; he just doesn’t understand what God is doing.',
          'What part of God’s creation makes you most aware of his greatness?'),
        summary('job-gold-summary', 'Job 22-26: The Big Picture',
          'Eliphaz now falsely accuses Job of cruelty to the poor and urges him to make peace with God. Job longs to find God and plead his case, and even though he can’t see God anywhere, he trusts that God knows his way and will bring him out like gold. Job then describes the injustice suffered by the poor and asks why God allows it. Bildad gives a brief final speech about human unworthiness, and Job responds with a hymn to God’s vast power.',
          'Job holds two things together: deep confusion about what God is doing, and deep confidence that God is good, great, and knows his path.',
          'Where are you holding confusion and confidence together right now?'),
        play('job-gold-finale', 'crossword', 'Finale: crossword — i shall come forth as gold', { crossword: CW.cw_job_gold })
      ]
    },

    // ------------------------------------------------------------ Job 27-31
    {
      id: 'job-wisdom',
      title: 'Where Shall Wisdom Be Found?',
      range: 'Job 27–31',
      color: 'brass',
      beats: [
        read('job27-read', 27, null, 'Read Job 27 — Job holds on to his integrity',
          'Job swears by God that he will not lie: “till I die I will not remove mine integrity from me.” He won’t confess to sins he didn’t commit just to make his friends happy. He then describes the end of the wicked, agreeing that God does judge evil in the end. He just refuses to put himself in that category.',
          'Why is it important not to confess something false, even to make peace?'),
        play('job27-game', 'unscramble', 'Play: unscramble', { scrambleWords: ['INTEGRITY', 'RIGHTEOUSNESS', 'HOLD', 'HEART', 'HYPOCRITE', 'PORTION', 'MOTH', 'EAST'] }),
        read('job28-read', 28, null, 'Read Job 28 — a poem on wisdom',
          'This chapter is a quiet poem. People mine silver, gold, and gems from deep in the earth, going where no bird has flown. “But where shall wisdom be found?” It can’t be dug up or bought with gold. Only God knows where it is. And he tells us: “Behold, the fear of the Lord, that is wisdom; and to depart from evil is understanding.”',
          'What do you spend the most effort searching for, and how does it compare to wisdom?'),
        play('job28-game', 'versebuilder', 'Play: rebuild the verse'),
        read('job29-read', 29, null, 'Read Job 29 — Job remembers the good days',
          'Job longs for the old days “when the Almighty was yet with me, when my children were about me.” He was respected at the city gate. “I was eyes to the blind, and feet was I to the lame. I was a father to the poor.” He describes a life of real kindness and justice, which makes his present suffering even harder to understand.',
          'How could you be “eyes to the blind and feet to the lame” for someone this week?'),
        play('job29-game', 'wordsearch', 'Play: word search', words('The good old days', ['CANDLE', 'CHILDREN', 'GATE', 'EYES', 'BLIND', 'FEET', 'LAME', 'FATHER'])),
        read('job30-read', 30, null, 'Read Job 30 — Job’s present misery',
          'Now young men mock him, people whose fathers he wouldn’t have hired to guard his dogs. He is in pain day and night, and he cries out to God who seems not to answer. “My harp also is turned to mourning, and my organ into the voice of them that weep.” The contrast with chapter 29 is painful.',
          'Have you had a season when your song turned to mourning? What helped you through it?'),
        read('job31-read', 31, null, 'Read Job 31 — Job’s oath of innocence',
          'Job makes his final defense, swearing he has not sinned in a long list of ways: “I made a covenant with mine eyes.” He has not cheated, ignored his servants, refused the poor, trusted in gold, or gloated over an enemy’s fall. He signs his statement and waits for God to answer. “The words of Job are ended.”',
          'Which line of Job’s oath challenges your own life the most?'),
        play('job31-game', 'fillblank', 'Play: fill in the blank'),
        summary('job-wisdom-summary', 'Job 27-31: The Big Picture',
          'Job refuses to give up his integrity by confessing to sins he hasn’t committed. A beautiful poem asks where wisdom can be found, since it cannot be mined or bought, and concludes that the fear of the Lord is wisdom. Job then looks back on the days when God’s friendship rested on his home and he was a father to the poor, contrasts them with his present humiliation and pain, and closes with a solemn oath declaring his innocence in every area of life.',
          'Job’s oath in chapter 31 describes a life of remarkable integrity, inside and out. It shows the kind of person God was pleased with.',
          'Which part of Job’s description of a godly life do you most want to grow in?'),
        play('job-wisdom-finale', 'crossword', 'Finale: crossword — where shall wisdom be found?', { crossword: CW.cw_job_wisdom })
      ]
    },

    // ------------------------------------------------------------ Job 32-37
    {
      id: 'job-elihu',
      title: 'Elihu Speaks',
      range: 'Job 32–37',
      color: 'brass',
      beats: [
        read('job32-read', 32, null, 'Read Job 32 — Elihu, angry and young',
          'A younger man named Elihu has been listening. He is angry with Job for justifying himself rather than God, and with the friends for condemning Job without an answer. He waited because they were older, but “there is a spirit in man: and the inspiration of the Almighty giveth them understanding.” Age alone doesn’t make anyone wise.',
          'Whose wisdom might you be overlooking because of their age or position?'),
        play('job32-game', 'wordsearch', 'Play: word search', words('Elihu', ['ELIHU', 'BARACHEL', 'BUZITE', 'ANGER', 'YOUNG', 'AGED', 'SPIRIT', 'INSPIRATION'])),
        read('job33-read', 33, null, 'Read Job 33 — Elihu: God speaks in many ways',
          'Elihu tells Job God is greater than man and does speak, “in a dream, in a vision of the night,” and through pain, to turn people from pride and keep them from the pit. He describes a messenger who pleads, “Deliver him from going down to the pit: I have found a ransom.” Suffering can be God’s way of drawing someone back.',
          'Has God ever used something painful to draw you closer to him?'),
        read('job34-read', 34, null, 'Read Job 34 — Elihu: God will not do wickedly',
          'Elihu insists, “far be it from God, that he should do wickedness.” God sees every step people take, and he judges kings and the poor alike. Elihu thinks Job has spoken “without knowledge.” He defends God’s justice strongly, but he still assumes Job must be in the wrong.',
          'How do you respond when you can’t reconcile what you see with God’s justice?'),
        play('job34-game', 'unscramble', 'Play: unscramble', { scrambleWords: ['ELIHU', 'WICKEDNESS', 'ALMIGHTY', 'PERVERT', 'STEPS', 'KINGS', 'POOR', 'KNOWLEDGE'] }),
        read('job35-read', 35, null, 'Read Job 35 — Elihu: songs in the night',
          'Elihu says people cry out under oppression, but often no one says, “Where is God my maker, who giveth songs in the night.” They want relief more than they want God. Our righteousness doesn’t benefit God, and our sin doesn’t harm him; he is above it all. Yet he gives songs in the night to those who seek him.',
          'What “song in the night” has God given you during a dark time?'),
        play('job35-game', 'versebuilder', 'Play: rebuild the verse'),
        read('job36-read', 36, null, 'Read Job 36 — Elihu: God is great',
          'Elihu speaks on God’s behalf: God is mighty but despises no one. He opens people’s ears to discipline and delivers the afflicted through their affliction. Then Elihu turns to God’s greatness: “Behold, God is great, and we know him not.” He describes rain, clouds, and lightning as signs of God’s power.',
          'What does it mean that God can deliver people through their affliction, not just from it?'),
        read('job37-read', 37, null, 'Read Job 37 — Elihu: stand still and consider',
          'Elihu describes a great storm: thunder, lightning, snow, and whirlwind are all under God’s command. He tells Job, “Hearken unto this, O Job: stand still, and consider the wondrous works of God.” With awe he ends, “Touching the Almighty, we cannot find him out.” And then, out of a storm, God himself begins to speak.',
          'When did you last stop and simply consider the wondrous works of God?'),
        play('job37-game', 'wordsearch', 'Play: word search', words('The storm', ['THUNDER', 'LIGHTNING', 'SNOW', 'RAIN', 'WHIRLWIND', 'FROST', 'CLOUDS', 'WONDROUS'])),
        summary('job-elihu-summary', 'Job 32-37: The Big Picture',
          'Elihu, a young bystander, finally speaks, angry at Job for justifying himself and at the friends for failing to answer him. He argues that God speaks through dreams and suffering to turn people back, that a ransom can be found to rescue someone from the pit, and that God never acts unjustly. He says people often cry for relief without seeking God, who gives songs in the night. Finally he describes God’s majesty in the storm and urges Job to stand still and consider God’s works.',
          'Elihu gets closer to the truth than the other friends, especially in seeing suffering as something God can use. His storm speech prepares the way for God to speak.',
          'What has God been teaching you through difficulty, rather than just in spite of it?'),
        play('job-elihu-finale', 'crossword', 'Finale: crossword — elihu speaks', { crossword: CW.cw_job_elihu })
      ]
    },

    // ------------------------------------------------------------ Job 38-42
    {
      id: 'job-whirlwind',
      title: 'The LORD Answers Out of the Whirlwind',
      range: 'Job 38–42',
      color: 'game',
      beats: [
        read('job38-read', 38, null, 'Read Job 38 — where wast thou?',
          'At last God speaks, out of the whirlwind. He doesn’t explain Job’s suffering. Instead he asks, “Where wast thou when I laid the foundations of the earth?” when “the morning stars sang together.” Question after question: who shut in the sea, commands the morning, sends the snow and rain, guides the stars? Job is invited to see the world from God’s point of view.',
          'How does seeing God’s greatness put your own questions in a different light?'),
        play('job38-game', 'fillblank', 'Play: fill in the blank'),
        read('job39-read', 39, null, 'Read Job 39 — the wild animals',
          'God continues with a tour of the wild: the mountain goats giving birth, the wild donkey roaming free, the ostrich that forgets her eggs yet outruns a horse, the warhorse that laughs at fear, and the hawk and eagle that soar. God knows and cares for creatures no human manages. The world is wilder and more wonderful than Job imagined.',
          'What creature or part of nature reminds you that God cares for far more than humans see?'),
        play('job39-game', 'wordsearch', 'Play: word search', words('God’s wild creatures', ['GOATS', 'HINDS', 'OSTRICH', 'UNICORN', 'HORSE', 'HAWK', 'EAGLE', 'LION'])),
        read('job40-read', 40, null, 'Read Job 40 — Job puts his hand over his mouth',
          'God asks if Job will still argue with him. Job answers, “Behold, I am vile; what shall I answer thee? I will lay mine hand upon my mouth.” God continues: “Wilt thou condemn me, that thou mayest be righteous?” Then he describes behemoth, a mighty creature only God can tame. Job is learning to trust God’s justice without needing to understand everything.',
          'Is there a question you need to stop demanding an answer to, and simply trust God with?'),
        read('job41-read', 41, null, 'Read Job 41 — leviathan',
          'God describes leviathan, a fearsome sea creature that no human can catch with a hook or tame as a pet. Its scales are like shields, fire comes from its mouth, and it fears nothing. “Who then is able to stand before me?” If people can’t stand before leviathan, how could they stand before its Maker?',
          'What does leviathan teach you about God’s power over what frightens you?'),
        play('job41-game', 'unscramble', 'Play: unscramble', { scrambleWords: ['LEVIATHAN', 'HOOK', 'SCALES', 'SHIELDS', 'SPARKS', 'SMOKE', 'DEEP', 'PRIDE'] }),
        read('job42-read', 42, null, 'Read Job 42 — now mine eye seeth thee',
          'Job answers humbly: “I have heard of thee by the hearing of the ear: but now mine eye seeth thee.” He repents. God then rebukes the three friends: they did not speak what was right about him, “as my servant Job hath.” Job prays for them, and “the LORD turned the captivity of Job, when he prayed for his friends.” God gives him twice as much as before, and new children.',
          'What would it mean to move from hearing about God to seeing him for yourself?'),
        play('job42-game', 'versebuilder', 'Play: rebuild the verse'),
        summary('job-whirlwind-summary', 'Job 38-42: The Big Picture',
          'God finally answers Job out of a whirlwind, not with an explanation but with questions. Where was Job when God made the world? Can Job command the sea, the stars, or the wild animals? God describes creation’s wonders, including behemoth and leviathan, showing his wisdom and power far beyond human understanding. Job humbles himself and confesses that now he truly sees God. God rebukes the friends, accepts Job’s prayer for them, and restores Job with double blessing and a new family.',
          'Job never learns about the conversation in heaven. What he receives is better than an explanation: an encounter with God himself.',
          'Looking back over Job, what has changed in how you think about suffering and about God?'),
        play('job-whirlwind-finale', 'crossword', 'Finale: crossword — the lord answers out of the whirlwind', { crossword: CW.cw_job_whirlwind })
      ]
    }

  );
})();
