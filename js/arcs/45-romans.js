// js/arcs/45-romans.js
// Story arcs for the book of Romans: Paul's great letter on the gospel: all have sinned, justified by faith, no condemnation
// in Christ, God's plan for Israel and the nations, and living sacrifices.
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
  const BOOK = 'Romans';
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
    cw_ro_gospel: [
      { word: 'ROME', clue: 'Paul wrote to the saints there', row: 2, col: 1, dir: 'across' },
      { word: 'ASHAMED', clue: 'I am not ___ of the gospel', row: 7, col: 5, dir: 'across' },
      { word: 'POWER', clue: 'The ___ of God unto salvation', row: 0, col: 10, dir: 'down' },
      { word: 'GOODNESS', clue: 'The ___ of God leadeth thee to repentance', row: 1, col: 6, dir: 'down' },
      { word: 'HEART', clue: 'Circumcision is that of the ___', row: 5, col: 8, dir: 'down' },
      { word: 'RIGHTEOUS', clue: 'There is none ___, no, not one', row: 1, col: 4, dir: 'across' },
      { word: 'GLORY', clue: 'Come short of the ___ of God', row: 5, col: 0, dir: 'across' },
      { word: 'FREELY', clue: 'Justified ___ by his grace', row: 0, col: 4, dir: 'down' }
    ],
    cw_ro_faith: [
      { word: 'ABRAHAM', clue: 'He believed God, and it was counted for righteousness', row: 0, col: 8, dir: 'down' },
      { word: 'STAGGERED', clue: 'He ___ not at the promise', row: 2, col: 2, dir: 'across' },
      { word: 'PEACE', clue: 'We have ___ with God', row: 7, col: 2, dir: 'across' },
      { word: 'PATIENCE', clue: 'Tribulation worketh ___', row: 0, col: 3, dir: 'down' },
      { word: 'SINNERS', clue: 'While we were yet ___', row: 5, col: 0, dir: 'across' },
      { word: 'ADAM', clue: 'By one man sin entered the world', row: 5, col: 8, dir: 'across' },
      { word: 'NEWNESS', clue: 'Walk in ___ of life', row: 0, col: 0, dir: 'down' },
      { word: 'WAGES', clue: 'The ___ of sin is death', row: 0, col: 7, dir: 'across' }
    ],
    cw_ro_spirit: [
      { word: 'WRETCHED', clue: 'O ___ man that I am', row: 0, col: 0, dir: 'down' },
      { word: 'DELIVER', clue: 'Who shall ___ me?', row: 10, col: 0, dir: 'across' },
      { word: 'ABBA', clue: 'Whereby we cry, ___, Father', row: 8, col: 5, dir: 'across' },
      { word: 'GROANETH', clue: 'The whole creation ___', row: 0, col: 2, dir: 'down' },
      { word: 'CONQUERORS', clue: 'More than ___', row: 4, col: 0, dir: 'across' },
      { word: 'SEPARATE', clue: 'Nothing shall be able to ___ us', row: 3, col: 5, dir: 'down' },
      { word: 'SPIRIT', clue: 'The ___ itself beareth witness', row: 1, col: 8, dir: 'down' }
    ],
    cw_ro_israel: [
      { word: 'HEAVINESS', clue: 'I have great ___ and continual sorrow', row: 2, col: 3, dir: 'across' },
      { word: 'MERCY', clue: 'Of God that sheweth ___', row: 4, col: 7, dir: 'across' },
      { word: 'CONFESS', clue: '___ with thy mouth the Lord Jesus', row: 0, col: 8, dir: 'down' },
      { word: 'WHOSOEVER', clue: '___ shall call upon the name of the Lord', row: 1, col: 3, dir: 'down' },
      { word: 'HEARING', clue: 'Faith cometh by ___', row: 0, col: 5, dir: 'down' },
      { word: 'GRAFFED', clue: 'Thou wert ___ in among them (KJV)', row: 9, col: 2, dir: 'across' },
      { word: 'OLIVE', clue: 'A wild ___ tree', row: 7, col: 0, dir: 'across' },
      { word: 'DEPTH', clue: 'O the ___ of the riches', row: 8, col: 7, dir: 'down' }
    ],
    cw_ro_living: [
      { word: 'SACRIFICE', clue: 'A living ___', row: 3, col: 0, dir: 'across' },
      { word: 'CONFORMED', clue: 'Be not ___ to this world', row: 3, col: 2, dir: 'down' },
      { word: 'WEEP', clue: '___ with them that weep', row: 1, col: 1, dir: 'across' },
      { word: 'LOVE', clue: '___ is the fulfilling of the law', row: 5, col: 5, dir: 'across' },
      { word: 'STUMBLING', clue: 'Put not a ___ block in his way', row: 3, col: 0, dir: 'down' },
      { word: 'HOPE', clue: 'The God of ___ fill you with all joy', row: 1, col: 6, dir: 'across' },
      { word: 'PHEBE', clue: 'A servant of the church at Cenchrea', row: 1, col: 8, dir: 'down' },
      { word: 'SPAIN', clue: 'Paul hoped to journey there', row: 0, col: 4, dir: 'down' }
    ]
  };

  STORY_ARCS.push(

    // ------------------------------------------------------------ Romans 1-3
    {
      id: 'ro-gospel',
      title: 'Not Ashamed of the Gospel',
      range: 'Romans 1–3',
      color: 'brass',
      beats: [
        read('ro1-read', 1, null, 'Read Romans 1 — the power of God unto salvation',
          'Paul writes to believers in Rome, a church he has not yet visited. “For I am not ashamed of the gospel of Christ: for it is the power of God unto salvation to every one that believeth.” Then he shows the world’s problem: people knew God through creation but “glorified him not as God,” exchanging the truth of God for a lie and worshipping created things.',
          'Where are you tempted to be ashamed of the gospel, and why?'),
        play('ro1-game', 'fillblank', 'Play: fill in the blank'),
        read('ro2-read', 2, null, 'Read Romans 2 — the goodness of God leadeth thee to repentance',
          'Paul turns to those who judge others while doing the same things. God’s kindness is meant to lead us to change: “the goodness of God leadeth thee to repentance.” God shows no partiality. Having the law is not enough; what matters is the heart: “circumcision is that of the heart, in the spirit.”',
          'How has God’s kindness, not just his warnings, led you to change?'),
        read('ro3-read', 3, null, 'Read Romans 3 — all have sinned',
          'Paul concludes: “There is none righteous, no, not one.” Jews and Gentiles alike are under sin. “For all have sinned, and come short of the glory of God.” But now God’s righteousness is revealed apart from the law, through faith in Jesus: we are “justified freely by his grace through the redemption that is in Christ Jesus.”',
          'What does “justified freely by his grace” mean to you?'),
        play('ro3-game', 'versebuilder', 'Play: rebuild the verse'),
        summary('ro-gospel-summary', 'Romans 1-3: The Big Picture',
          'Paul introduces himself to the church in Rome and declares he is not ashamed of the gospel, God’s power to save everyone who believes. Then he lays out the bad news first. Gentiles turned from God to idols and fell into every kind of sin. Religious people who judge others are no better, and God’s kindness is meant to lead them to repent. The conclusion is that all have sinned, Jew and Gentile alike. But now God’s righteousness comes as a free gift through faith in Jesus.',
          'Romans 3 is the heart of the gospel: everyone has fallen short, and anyone can be made right with God freely, by grace, through faith in Jesus.',
          'How does knowing that “all have sinned” change how you see yourself and others?'),
        play('ro-gospel-finale', 'crossword', 'Finale: crossword — not ashamed of the gospel', { crossword: CW.cw_ro_gospel })
      ]
    },

    // ------------------------------------------------------------ Romans 4-6
    {
      id: 'ro-faith',
      title: 'Justified by Faith',
      range: 'Romans 4–6',
      color: 'brass',
      beats: [
        read('ro4-read', 4, null, 'Read Romans 4 — Abraham believed God',
          '“Abraham believed God, and it was counted unto him for righteousness.” He was declared righteous before he was circumcised, so he is the father of all who believe. Though he and Sarah were old, “He staggered not at the promise of God through unbelief; but was strong in faith, giving glory to God.”',
          'What promise of God do you need to hold onto without staggering?'),
        read('ro5-read', 5, null, 'Read Romans 5 — peace with God',
          '“Therefore being justified by faith, we have peace with God through our Lord Jesus Christ.” Tribulation works patience, then experience, then hope, “because the love of God is shed abroad in our hearts by the Holy Ghost.” “But God commendeth his love toward us, in that, while we were yet sinners, Christ died for us.” Where sin abounded, grace did much more abound.',
          'What does it mean to you that Christ died for you while you were still a sinner?'),
        play('ro5-game', 'fillblank', 'Play: fill in the blank'),
        read('ro6-read', 6, null, 'Read Romans 6 — dead to sin, alive to God',
          'Shall we sin so grace can abound? “God forbid.” In baptism we were buried with Christ and raised to walk in newness of life. “Reckon ye also yourselves to be dead indeed unto sin, but alive unto God.” “For the wages of sin is death; but the gift of God is eternal life through Jesus Christ our Lord.”',
          'What would it look like to “reckon” yourself alive to God today?'),
        play('ro6-game', 'versebuilder', 'Play: rebuild the verse'),
        summary('ro-faith-summary', 'Romans 4-6: The Big Picture',
          'Paul shows that Abraham was declared righteous by believing God, not by works or circumcision, so he is father of all who believe. Being justified by faith, we have peace with God, and even suffering produces hope through God’s love poured out by the Spirit. Christ died for us while we were still sinners. Where Adam brought sin and death, Christ brings grace and life. United with Christ in baptism, believers are dead to sin and alive to God, receiving eternal life as a free gift.',
          'Romans 5 to 6 shows that grace is not a license to sin but a new life. We obey not to earn God’s love but because we already have it.',
          'How does knowing you already have peace with God change the way you fight sin?'),
        play('ro-faith-finale', 'crossword', 'Finale: crossword — justified by faith', { crossword: CW.cw_ro_faith })
      ]
    },

    // ------------------------------------------------------------ Romans 7-8
    {
      id: 'ro-spirit',
      title: 'No Condemnation',
      range: 'Romans 7–8',
      color: 'brass',
      beats: [
        read('ro7-read', 7, null, 'Read Romans 7 — O wretched man that I am',
          'The law is holy, but it can’t give life; it reveals sin. Paul describes the struggle: “For the good that I would I do not: but the evil which I would not, that I do.” “O wretched man that I am! who shall deliver me from the body of this death? I thank God through Jesus Christ our Lord.”',
          'Where do you feel the struggle Paul describes, and where do you find hope?'),
        read('ro8-read', 8, null, 'Read Romans 8 — more than conquerors',
          '“There is therefore now no condemnation to them which are in Christ Jesus.” The Spirit gives life, and we cry, “Abba, Father.” Creation groans, and the Spirit helps our weakness, praying for us. “If God be for us, who can be against us?” “Nay, in all these things we are more than conquerors through him that loved us.” Nothing “shall be able to separate us from the love of God, which is in Christ Jesus our Lord.”',
          'Which line of Romans 8 do you most need to hear today?'),
        play('ro8-game', 'fillblank', 'Play: fill in the blank'),
        summary('ro-spirit-summary', 'Romans 7-8: The Big Picture',
          'Paul explains that the law is good and holy, but it cannot give the power to obey; it only shows sin more clearly. He describes the inner war of wanting to do good but failing, and cries out, “who shall deliver me?” The answer is Jesus. Romans 8 then soars: there is no condemnation for those in Christ. The Spirit gives life, makes us God’s children, helps us pray, and guarantees future glory. If God is for us, nothing can separate us from his love in Christ Jesus.',
          'Many believers call Romans 8 the greatest chapter in the Bible. It begins with no condemnation and ends with no separation.',
          'How would your day change if you truly believed nothing could separate you from God’s love?'),
        play('ro-spirit-finale', 'crossword', 'Finale: crossword — no condemnation', { crossword: CW.cw_ro_spirit })
      ]
    },

    // ------------------------------------------------------------ Romans 9-11
    {
      id: 'ro-israel',
      title: 'The Depth of the Riches',
      range: 'Romans 9–11',
      color: 'brass',
      beats: [
        read('ro9-read', 9, null, 'Read Romans 9 — great heaviness for Israel',
          'Paul has “great heaviness and continual sorrow” for his own people, Israel. Has God’s word failed? No: God’s promises always worked by his choice and mercy, as with Isaac and Jacob. “So then it is not of him that willeth, nor of him that runneth, but of God that sheweth mercy.” Gentiles have found righteousness by faith, while Israel stumbled over the stone in Zion.',
          'Who do you carry “great heaviness” for, longing for them to know God?'),
        read('ro10-read', 10, null, 'Read Romans 10 — how beautiful are the feet',
          '“If thou shalt confess with thy mouth the Lord Jesus, and shalt believe in thine heart that God hath raised him from the dead, thou shalt be saved.” “For whosoever shall call upon the name of the Lord shall be saved.” But how will they call without hearing, or hear without a preacher? “How beautiful are the feet of them that preach the gospel of peace.” “So then faith cometh by hearing.”',
          'Who brought you the message of Jesus, and who could you bring it to?'),
        play('ro10-game', 'wordsearch', 'Play: word search', words('Whosoever shall call', ['CONFESS', 'MOUTH', 'BELIEVE', 'HEART', 'CALL', 'PREACHER', 'FEET', 'HEARING'])),
        read('ro11-read', 11, null, 'Read Romans 11 — the olive tree',
          'God has not cast away his people. Gentiles are like wild olive branches grafted into Israel’s tree, so they should not be proud. One day “all Israel shall be saved.” “For the gifts and calling of God are without repentance.” Paul bursts into praise: “O the depth of the riches both of the wisdom and knowledge of God! how unsearchable are his judgments.” “For of him, and through him, and to him, are all things.”',
          'What in God’s plan leads you to say, “O the depth of the riches”?'),
        summary('ro-israel-summary', 'Romans 9-11: The Big Picture',
          'Paul grieves deeply for his fellow Israelites who have not believed in Jesus. He explains that God’s promises have not failed, for they always rested on his mercy and choice. Righteousness comes by faith, and anyone who confesses Jesus as Lord and believes God raised him will be saved, so messengers must go and preach. God has not rejected Israel. Gentile believers are grafted into the olive tree, and God has a future for Israel. Paul ends in awe at the depth of God’s wisdom.',
          'Romans 9 to 11 shows that God is faithful to his promises, merciful to everyone, and wiser than we can understand. His plans for the nations and for Israel are not finished.',
          'How do these chapters make you want to worship God?'),
        play('ro-israel-finale', 'crossword', 'Finale: crossword — the depth of the riches', { crossword: CW.cw_ro_israel })
      ]
    },

    // ------------------------------------------------------------ Romans 12-16
    {
      id: 'ro-living',
      title: 'A Living Sacrifice',
      range: 'Romans 12–16',
      color: 'brass',
      beats: [
        read('ro12-read', 12, null, 'Read Romans 12 — be ye transformed',
          '“I beseech you therefore, brethren, by the mercies of God, that ye present your bodies a living sacrifice.” “Be not conformed to this world: but be ye transformed by the renewing of your mind.” We are one body with many gifts. “Let love be without dissimulation.” “Rejoice with them that do rejoice, and weep with them that weep.” “Be not overcome of evil, but overcome evil with good.”',
          'What would it look like to offer your body as a living sacrifice this week?'),
        play('ro12-game', 'fillblank', 'Play: fill in the blank'),
        read('ro13-read', 13, null, 'Read Romans 13 — love is the fulfilling of the law',
          'Christians should respect governing authorities and pay what is owed. “Owe no man any thing, but to love one another.” “Love worketh no ill to his neighbour: therefore love is the fulfilling of the law.” The night is almost over: “put ye on the Lord Jesus Christ.”',
          'How is love the fulfillment of every command?'),
        read('ro14-read', 14, null, 'Read Romans 14 — receive the weak',
          'Believers disagree about food and holy days. Paul says not to judge or despise one another, “For none of us liveth to himself.” “For the kingdom of God is not meat and drink; but righteousness, and peace, and joy in the Holy Ghost.” Don’t put a stumbling block in a brother’s way.',
          'Where might you need to give up your freedom for the sake of someone else?'),
        read('ro15-read', 15, null, 'Read Romans 15 — the God of hope',
          'The strong should bear the weak, as Christ “pleased not himself.” “Wherefore receive ye one another, as Christ also received us.” Paul prays, “Now the God of hope fill you with all joy and peace in believing, that ye may abound in hope.” He shares his plans to visit Rome on the way to Spain.',
          'What would it look like to “receive one another” as Christ received you?'),
        play('ro15-game', 'versebuilder', 'Play: rebuild the verse'),
        read('ro16-read', 16, null, 'Read Romans 16 — greet one another',
          'Paul commends Phebe, who likely carried this letter, and greets many friends by name, including Priscilla and Aquila, men and women who worked hard in the Lord. He warns against those who cause divisions. “And the God of peace shall bruise Satan under your feet shortly.” He ends with praise “To God only wise, be glory through Jesus Christ for ever.”',
          'Who could you thank by name for serving alongside you?'),
        play('ro16-game', 'memorymatch', 'Play: memory match — what goes together', { pairs: [['Phebe', 'Servant of the church, Cenchrea'], ['Priscilla', 'Laid down her neck for Paul'], ['Aquila', 'Priscilla’s husband'], ['Rufus', 'Chosen in the Lord'], ['Tertius', 'I who wrote this epistle'], ['Gaius', 'Mine host'], ['Erastus', 'The chamberlain of the city']] }),
        summary('ro-living-summary', 'Romans 12-16: The Big Picture',
          'Because of God’s mercies, Paul urges believers to offer themselves as living sacrifices and be transformed by renewed minds. They are one body with many gifts, called to sincere love, hospitality, and overcoming evil with good. They should respect authorities and fulfill the law by loving their neighbors. Strong and weak believers must not judge each other over food or days, but welcome one another as Christ welcomed them. Paul prays for joy, peace, and hope, and greets many coworkers by name.',
          'Romans moves from what God has done (chapters 1 to 11) to how we live in response (chapters 12 to 16). Grace comes first, and a transformed life follows.',
          'Looking back over Romans, what truth about the gospel has meant the most to you?'),
        play('ro-living-finale', 'crossword', 'Finale: crossword — true', { crossword: CW.cw_ro_living })
      ]
    }

  );
})();
