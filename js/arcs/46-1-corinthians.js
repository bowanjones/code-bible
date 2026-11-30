// js/arcs/46-1-corinthians.js
// Story arcs for the book of 1 Corinthians: Paul writes to a gifted but divided church: the wisdom of the cross, holiness, freedom,
// worship, the body of Christ, love, and the resurrection.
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
  const BOOK = '1 Corinthians';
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
    cw_1co_cross: [
      { word: 'APOLLOS', clue: 'I of ___, said some', row: 5, col: 0, dir: 'down' },
      { word: 'DIVIDED', clue: 'Is Christ ___?', row: 0, col: 12, dir: 'down' },
      { word: 'CROSS', clue: 'The preaching of the ___ is foolishness to them that perish', row: 7, col: 2, dir: 'across' },
      { word: 'CRUCIFIED', clue: 'Jesus Christ, and him ___', row: 4, col: 2, dir: 'down' },
      { word: 'TREMBLING', clue: 'In weakness, and in fear, and in much ___', row: 3, col: 9, dir: 'down' },
      { word: 'INCREASE', clue: 'God gave the ___', row: 5, col: 5, dir: 'across' },
      { word: 'FOUNDATION', clue: 'Other ___ can no man lay', row: 9, col: 2, dir: 'across' },
      { word: 'STEWARDS', clue: 'Required in ___, that a man be found faithful', row: 11, col: 0, dir: 'across' }
    ],
    cw_1co_body: [
      { word: 'LEAVEN', clue: 'A little ___ leaveneth the whole lump', row: 7, col: 8, dir: 'across' },
      { word: 'PASSOVER', clue: 'Christ our ___ is sacrificed for us', row: 2, col: 3, dir: 'across' },
      { word: 'WASHED', clue: 'But ye are ___', row: 3, col: 12, dir: 'down' },
      { word: 'TEMPLE', clue: 'Your body is the ___ of the Holy Ghost', row: 4, col: 0, dir: 'across' },
      { word: 'PRICE', clue: 'Ye are bought with a ___', row: 0, col: 1, dir: 'down' },
      { word: 'CALLING', clue: 'Abide in the same ___', row: 1, col: 4, dir: 'down' },
      { word: 'PUFFETH', clue: 'Knowledge ___ up', row: 9, col: 3, dir: 'across' },
      { word: 'EDIFIETH', clue: 'Charity ___', row: 2, col: 9, dir: 'down' }
    ],
    cw_1co_worship: [
      { word: 'RIGHT', clue: 'Paul did not use this ___ (to be paid)', row: 5, col: 6, dir: 'down' },
      { word: 'ALL', clue: 'I am made ___ things to all men', row: 1, col: 7, dir: 'down' },
      { word: 'RUN', clue: 'So ___, that ye may obtain', row: 7, col: 9, dir: 'down' },
      { word: 'STANDETH', clue: 'Let him that thinketh he ___ take heed', row: 0, col: 1, dir: 'down' },
      { word: 'ESCAPE', clue: 'A way to ___', row: 0, col: 10, dir: 'down' },
      { word: 'FAITHFUL', clue: 'God is ___', row: 2, col: 0, dir: 'across' },
      { word: 'GLORY', clue: 'Do all to the ___ of God', row: 7, col: 6, dir: 'across' },
      { word: 'REMEMBRANCE', clue: 'This do in ___ of me', row: 5, col: 0, dir: 'across' }
    ],
    cw_1co_love: [
      { word: 'GIFTS', clue: 'Diversities of ___, but the same Spirit', row: 8, col: 2, dir: 'across' },
      { word: 'BODY', clue: 'Ye are the ___ of Christ', row: 3, col: 0, dir: 'across' },
      { word: 'MEMBERS', clue: 'The body hath many ___', row: 6, col: 0, dir: 'across' },
      { word: 'CHARITY', clue: 'The greatest of these is ___', row: 3, col: 5, dir: 'down' },
      { word: 'KIND', clue: 'Charity suffereth long, and is ___', row: 0, col: 2, dir: 'down' },
      { word: 'FAILETH', clue: 'Charity never ___', row: 1, col: 0, dir: 'across' },
      { word: 'GLASS', clue: 'We see through a ___, darkly', row: 8, col: 2, dir: 'down' },
      { word: 'ORDER', clue: 'Decently and in ___', row: 3, col: 1, dir: 'down' }
    ],
    cw_1co_rise: [
      { word: 'SCRIPTURES', clue: 'Christ died for our sins according to the ___', row: 2, col: 1, dir: 'down' },
      { word: 'HUNDRED', clue: 'Seen of above five ___ brethren', row: 8, col: 0, dir: 'across' },
      { word: 'VAIN', clue: 'If Christ be not raised, your faith is ___', row: 0, col: 3, dir: 'down' },
      { word: 'FIRSTFRUITS', clue: 'Christ the ___ of them that slept', row: 5, col: 0, dir: 'across' },
      { word: 'TWINKLING', clue: 'In the ___ of an eye', row: 3, col: 8, dir: 'down' },
      { word: 'TRUMPET', clue: 'The ___ shall sound', row: 7, col: 4, dir: 'down' },
      { word: 'STING', clue: 'O death, where is thy ___?', row: 2, col: 1, dir: 'across' },
      { word: 'VICTORY', clue: 'O grave, where is thy ___?', row: 13, col: 1, dir: 'across' }
    ]
  };

  STORY_ARCS.push(

    // ------------------------------------------------------------ 1 Corinthians 1-4
    {
      id: '1co-cross',
      title: 'The Wisdom of the Cross',
      range: '1 Corinthians 1–4',
      color: 'brass',
      beats: [
        read('1co1-read', 1, null, 'Read 1 Corinthians 1 — Christ crucified',
          'The church in Corinth is divided: “I am of Paul; and I of Apollos; and I of Cephas; and I of Christ.” Paul asks, “Is Christ divided?” “For the preaching of the cross is to them that perish foolishness; but unto us which are saved it is the power of God.” God chose the foolish and weak things of the world, so that no one could boast. “He that glorieth, let him glory in the Lord.”',
          'What does it mean that God chooses the weak and foolish things of the world?'),
        play('1co1-game', 'fillblank', 'Play: fill in the blank'),
        read('1co2-read', 2, null, 'Read 1 Corinthians 2 — eye hath not seen',
          'Paul came to Corinth “in weakness, and in fear, and in much trembling,” determined “not to know any thing among you, save Jesus Christ, and him crucified.” Their faith rests on God’s power, not human wisdom. “Eye hath not seen, nor ear heard... the things which God hath prepared for them that love him.” The Spirit reveals them.',
          'How does knowing God prepares things beyond imagination give you hope?'),
        read('1co3-read', 3, null, 'Read 1 Corinthians 3 — God gave the increase',
          'The Corinthians are still spiritual babies, fed with milk, because of their jealousy and quarrels. “I have planted, Apollos watered; but God gave the increase.” The only foundation is Jesus Christ, and each person’s work will be tested by fire. “Know ye not that ye are the temple of God, and that the Spirit of God dwelleth in you?”',
          'What are you building on the foundation of Christ?'),
        play('1co3-game', 'wordsearch', 'Play: word search', words('God’s field and building', ['MILK', 'PLANTED', 'WATERED', 'INCREASE', 'FOUNDATION', 'GOLD', 'STUBBLE', 'TEMPLE'])),
        read('1co4-read', 4, null, 'Read 1 Corinthians 4 — stewards of the mysteries',
          'Paul and Apollos are “ministers of Christ, and stewards of the mysteries of God,” and “it is required in stewards, that a man be found faithful.” The Corinthians act like kings, but the apostles are treated as “the filth of the world.” Paul writes as a father, not to shame them: “be ye followers of me.” “For the kingdom of God is not in word, but in power.”',
          'Where is God asking you to be found faithful?'),
        summary('1co-cross-summary', '1 Corinthians 1-4: The Big Picture',
          'Paul writes to the church he founded in Corinth, a gifted church torn by divisions as people line up behind favorite leaders. He reminds them that the message of the cross looks foolish to the world but is God’s power and wisdom. God chose the weak and lowly so no one can boast except in the Lord. Paul preached only Christ crucified. Leaders are just servants: one plants, another waters, but God gives the growth. Christ is the only foundation, and the church is God’s temple.',
          'The cross turns the world’s values upside down. In God’s kingdom, the way up is down, and the greatest power is shown through weakness.',
          'Where do you see the world’s idea of strength differ from God’s?'),
        play('1co-cross-finale', 'crossword', 'Finale: crossword — the wisdom of the cross', { crossword: CW.cw_1co_cross })
      ]
    },

    // ------------------------------------------------------------ 1 Corinthians 5-8
    {
      id: '1co-body',
      title: 'Bought with a Price',
      range: '1 Corinthians 5–8',
      color: 'brass',
      beats: [
        read('1co5-read', 5, null, 'Read 1 Corinthians 5 — a little leaven',
          'The church is proud while tolerating serious sexual sin among its members. Paul says, “Know ye not that a little leaven leaveneth the whole lump?” “Purge out therefore the old leaven... For even Christ our passover is sacrificed for us.” The church must deal with sin inside, not judge the outside world.',
          'Why does even a little sin affect a whole community?'),
        read('1co6-read', 6, null, 'Read 1 Corinthians 6 — ye are bought with a price',
          'Believers are suing each other in pagan courts. Paul lists sins that keep people out of God’s kingdom, then says, “And such were some of you: but ye are washed, but ye are sanctified, but ye are justified.” “Know ye not that your body is the temple of the Holy Ghost...? For ye are bought with a price: therefore glorify God in your body.”',
          'What does “ye are bought with a price” mean for how you treat your body?'),
        play('1co6-game', 'versebuilder', 'Play: rebuild the verse'),
        read('1co7-read', 7, null, 'Read 1 Corinthians 7 — marriage and singleness',
          'Paul answers questions about marriage. Husbands and wives belong to each other and should not deprive one another. Singleness is also a gift: the unmarried can care “for the things of the Lord.” “Let every man abide in the same calling wherein he was called.” “For the fashion of this world passeth away.”',
          'How can you serve the Lord in whatever season of life you are in right now?'),
        read('1co8-read', 8, null, 'Read 1 Corinthians 8 — knowledge puffeth up',
          'Some believers eat meat offered to idols, knowing idols are nothing. But “Knowledge puffeth up, but charity edifieth.” If eating causes a weaker believer to stumble, love chooses differently: “if meat make my brother to offend, I will eat no flesh while the world standeth.”',
          'When might love ask you to set aside something you are free to do?'),
        play('1co8-game', 'unscramble', 'Play: unscramble', { scrambleWords: ['IDOLS', 'KNOWLEDGE', 'PUFFETH', 'CHARITY', 'EDIFIETH', 'WEAK', 'CONSCIENCE', 'STUMBLING'] }),
        summary('1co-body-summary', '1 Corinthians 5-8: The Big Picture',
          'Paul confronts the Corinthian church for tolerating sexual sin, warning that a little leaven affects the whole lump, and for suing each other before unbelievers. He reminds them that they have been washed, sanctified, and justified, and that their bodies are temples of the Holy Spirit, bought at a price. He answers questions about marriage and singleness, encouraging each to serve the Lord in their calling. On food offered to idols, he teaches that knowledge puffs up, but love builds up and protects weaker believers.',
          'Paul’s guidance always comes back to belonging: you are not your own, you were bought with a price. Holiness and love flow from that identity.',
          'How does belonging to Jesus shape the choices you make this week?'),
        play('1co-body-finale', 'crossword', 'Finale: crossword — bought with a price', { crossword: CW.cw_1co_body })
      ]
    },

    // ------------------------------------------------------------ 1 Corinthians 9-11
    {
      id: '1co-worship',
      title: 'All to the Glory of God',
      range: '1 Corinthians 9–11',
      color: 'brass',
      beats: [
        read('1co9-read', 9, null, 'Read 1 Corinthians 9 — all things to all men',
          'Paul has the right to be paid but gives it up so nothing hinders the gospel. “I am made all things to all men, that I might by all means save some.” Like a runner, “So run, that ye may obtain.” He keeps his body under control, so that after preaching to others he himself will not be disqualified.',
          'What could you give up so nothing hinders others from hearing about Jesus?'),
        read('1co10-read', 10, null, 'Read 1 Corinthians 10 — a way to escape',
          'Israel in the wilderness had God’s blessings yet fell into idolatry. “Wherefore let him that thinketh he standeth take heed lest he fall.” “But God is faithful, who will not suffer you to be tempted above that ye are able; but will with the temptation also make a way to escape.” “Whether therefore ye eat, or drink, or whatsoever ye do, do all to the glory of God.”',
          'What “way of escape” has God given you in a temptation you face?'),
        play('1co10-game', 'fillblank', 'Play: fill in the blank'),
        read('1co11-read', 11, null, 'Read 1 Corinthians 11 — this do in remembrance of me',
          'Paul addresses worship: head coverings and the Lord’s Supper. Some are eating greedily while others go hungry. Paul repeats what he received: “The Lord Jesus the same night in which he was betrayed took bread... this do in remembrance of me.” “For as often as ye eat this bread, and drink this cup, ye do shew the Lord’s death till he come.” Let each one examine himself.',
          'How could you come to the Lord’s Supper more thoughtfully?'),
        play('1co11-game', 'wordsearch', 'Play: word search', words('The Lord’s Supper', ['BETRAYED', 'BREAD', 'BROKEN', 'CUP', 'TESTAMENT', 'REMEMBRANCE', 'SHEW', 'EXAMINE'])),
        summary('1co-worship-summary', '1 Corinthians 9-11: The Big Picture',
          'Paul explains that he gave up his rights so nothing would hinder the gospel, becoming all things to all people, and running the race with discipline. He warns that Israel fell in the wilderness despite God’s blessings, and promises that God is faithful and always provides a way out of temptation. Whatever believers eat or drink, they should do all to God’s glory. In worship, Paul corrects disorder at the Lord’s Supper, reminding them that the bread and cup proclaim the Lord’s death until he comes.',
          'First Corinthians 10:13 has helped countless believers: no temptation is unique, God is faithful, and he always makes a way of escape.',
          'How does doing “all to the glory of God” change ordinary things like eating?'),
        play('1co-worship-finale', 'crossword', 'Finale: crossword — all to the glory of god', { crossword: CW.cw_1co_worship })
      ]
    },

    // ------------------------------------------------------------ 1 Corinthians 12-14
    {
      id: '1co-love',
      title: 'The More Excellent Way',
      range: '1 Corinthians 12–14',
      color: 'brass',
      beats: [
        read('1co12-read', 12, null, 'Read 1 Corinthians 12 — one body, many members',
          '“Now there are diversities of gifts, but the same Spirit.” Wisdom, knowledge, faith, healing, miracles, prophecy, tongues: all are given by one Spirit for the good of all. “For as the body is one, and hath many members... so also is Christ.” The foot can’t leave because it isn’t a hand, and the eye can’t say to the hand, “I have no need of thee.” “Now ye are the body of Christ.”',
          'What gift has God given you to serve the body of Christ?'),
        read('1co13-read', 13, null, 'Read 1 Corinthians 13 — the greatest of these',
          'Without love, even the greatest gifts are nothing: “though I have all faith, so that I could remove mountains, and have not charity, I am nothing.” “Charity suffereth long, and is kind; charity envieth not; charity vaunteth not itself.” “Charity never faileth.” “For now we see through a glass, darkly; but then face to face.” “But the greatest of these is charity.”',
          'Which description of love in 1 Corinthians 13 do you most need to grow in?'),
        play('1co13-game', 'fillblank', 'Play: fill in the blank'),
        read('1co14-read', 14, null, 'Read 1 Corinthians 14 — decently and in order',
          'Paul compares prophecy and tongues. Seek gifts that build up the church. “I had rather speak five words with my understanding... than ten thousand words in an unknown tongue.” Worship should be understandable so visitors can say, “God is in you of a truth.” “For God is not the author of confusion, but of peace.” “Let all things be done decently and in order.”',
          'How can your words build others up when you gather to worship?'),
        play('1co14-game', 'memorymatch', 'Play: memory match — what goes together', { pairs: [['Hand', 'Hath no need of the foot?'], ['Eye', 'The light of the body'], ['Charity', 'Suffereth long, and is kind'], ['Tongues', 'Speaking unknown languages'], ['Prophecy', 'Edifieth the church'], ['Glass', 'We see through it darkly'], ['Trumpet', 'An uncertain sound']] }),
        summary('1co-love-summary', '1 Corinthians 12-14: The Big Picture',
          'Paul teaches about spiritual gifts. There are many different gifts, but one Spirit gives them for the good of all. The church is one body with many members, each needed and honored. Then he shows a more excellent way: love. Without love, even faith that moves mountains is nothing. Love is patient, kind, not proud or selfish, and never fails. Faith, hope, and love remain, but the greatest is love. In worship, gifts should build up the church, done in an orderly way for everyone’s good.',
          'First Corinthians 13 is often read at weddings, but Paul first wrote it to a church fighting over gifts. Love is the goal of every gift.',
          'Who could you show patient, kind love to this week?'),
        play('1co-love-finale', 'crossword', 'Finale: crossword — the more excellent way', { crossword: CW.cw_1co_love })
      ]
    },

    // ------------------------------------------------------------ 1 Corinthians 15-16
    {
      id: '1co-rise',
      title: 'Death Is Swallowed Up',
      range: '1 Corinthians 15–16',
      color: 'brass',
      beats: [
        read('1co15-read', 15, null, 'Read 1 Corinthians 15 — the resurrection',
          'Paul reminds them of the gospel: “Christ died for our sins according to the scriptures... he was buried, and... he rose again the third day.” He appeared to Peter, the twelve, over five hundred, James, and Paul. “If Christ be not raised, your faith is vain.” “But now is Christ risen from the dead.” We shall be changed “in the twinkling of an eye.” “O death, where is thy sting? O grave, where is thy victory?”',
          'How does the resurrection change how you face death and loss?'),
        play('1co15-game', 'versebuilder', 'Play: rebuild the verse'),
        read('1co16-read', 16, null, 'Read 1 Corinthians 16 — let all be done with charity',
          'Paul gives instructions about a collection for poor believers in Jerusalem, set aside on the first day of the week. He shares travel plans and mentions Timothy and Apollos. “Watch ye, stand fast in the faith, quit you like men, be strong. Let all your things be done with charity.” He signs off with his own hand: “My love be with you all in Christ Jesus.”',
          'Which of Paul’s five closing commands do you most need today?'),
        play('1co16-game', 'wordsearch', 'Play: word search', words('Final charge', ['WATCH', 'STAND', 'FAST', 'FAITH', 'STRONG', 'CHARITY', 'MARANATHA', 'COLLECTION'])),
        summary('1co-rise-summary', '1 Corinthians 15-16: The Big Picture',
          'Paul ends with the heart of the gospel: Christ died for our sins, was buried, rose on the third day, and appeared to many witnesses. Some in Corinth denied the resurrection of the dead, but Paul says that if Christ is not raised, our faith is useless. But Christ has been raised, the firstfruits of all who will rise. Our bodies will be changed in a moment, and death will be swallowed up in victory. Paul closes with a collection for the poor and a call to stand firm and do everything in love.',
          'First Corinthians 15 is the Bible’s longest teaching on the resurrection. Because Jesus rose, our labor in the Lord is never in vain.',
          'Looking back over 1 Corinthians, what does it teach you about life together in the church?'),
        play('1co-rise-finale', 'crossword', 'Finale: crossword — true', { crossword: CW.cw_1co_rise })
      ]
    }

  );
})();
