// js/arcs/49-ephesians.js
// Story arcs for the book of Ephesians: Every spiritual blessing in Christ, saved by grace through faith, one new body, walking in
// love, and the whole armour of God.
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
  const BOOK = 'Ephesians';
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
    cw_ep_grace: [
      { word: 'BLESSINGS', clue: 'All spiritual ___ in heavenly places', row: 3, col: 1, dir: 'across' },
      { word: 'ADOPTION', clue: 'Predestinated us unto the ___ of children', row: 6, col: 0, dir: 'across' },
      { word: 'SEALED', clue: 'Ye were ___ with that holy Spirit', row: 3, col: 9, dir: 'down' },
      { word: 'MERCY', clue: 'God, who is rich in ___', row: 9, col: 3, dir: 'across' },
      { word: 'GRACE', clue: 'By ___ are ye saved', row: 4, col: 0, dir: 'down' },
      { word: 'WORKMANSHIP', clue: 'We are his ___', row: 0, col: 2, dir: 'across' },
      { word: 'WALL', clue: 'The middle ___ of partition', row: 0, col: 2, dir: 'down' },
      { word: 'ABUNDANTLY', clue: 'Exceeding ___ above all that we ask', row: 0, col: 7, dir: 'down' }
    ],
    cw_ep_walk: [
      { word: 'WORTHY', clue: 'Walk ___ of the vocation', row: 7, col: 2, dir: 'across' },
      { word: 'ONE', clue: '___ Lord, ___ faith, ___ baptism', row: 2, col: 5, dir: 'down' },
      { word: 'TRUTH', clue: 'Speaking the ___ in love', row: 0, col: 3, dir: 'down' },
      { word: 'ANGRY', clue: 'Be ye ___, and sin not', row: 1, col: 0, dir: 'across' },
      { word: 'LIGHT', clue: 'Walk as children of ___', row: 4, col: 6, dir: 'down' },
      { word: 'ARMOUR', clue: 'Put on the whole ___ of God', row: 1, col: 0, dir: 'down' },
      { word: 'SHIELD', clue: 'The ___ of faith', row: 4, col: 2, dir: 'across' },
      { word: 'SWORD', clue: 'The ___ of the Spirit, which is the word of God', row: 0, col: 7, dir: 'down' }
    ]
  };

  STORY_ARCS.push(

    // ------------------------------------------------------------ Ephesians 1-3
    {
      id: 'ep-grace',
      title: 'Rich in Mercy',
      range: 'Ephesians 1–3',
      color: 'brass',
      beats: [
        read('ep1-read', 1, null, 'Read Ephesians 1 — every spiritual blessing',
          '“Blessed be the God and Father of our Lord Jesus Christ, who hath blessed us with all spiritual blessings in heavenly places in Christ.” He chose us, adopted us, redeemed us “through his blood, the forgiveness of sins, according to the riches of his grace,” and sealed us with the Holy Spirit. Paul prays that “the eyes of your understanding being enlightened,” they may know the hope of his calling.',
          'Which spiritual blessing in Ephesians 1 means the most to you?'),
        read('ep2-read', 2, null, 'Read Ephesians 2 — by grace are ye saved',
          '“And you hath he quickened, who were dead in trespasses and sins.” “But God, who is rich in mercy, for his great love wherewith he loved us... hath quickened us together with Christ.” “For by grace are ye saved through faith; and that not of yourselves: it is the gift of God: Not of works.” Christ “is our peace,” breaking down the wall between Jew and Gentile.',
          'What does it mean to you that salvation is a gift you can’t earn?'),
        play('ep2-game', 'fillblank', 'Play: fill in the blank'),
        read('ep3-read', 3, null, 'Read Ephesians 3 — exceeding abundantly',
          'Paul explains the mystery now revealed: Gentiles are fellow heirs in Christ. He kneels and prays that they may be strengthened by the Spirit, “That Christ may dwell in your hearts by faith,” and know “the breadth, and length, and depth, and height” of Christ’s love. “Now unto him that is able to do exceeding abundantly above all that we ask or think.”',
          'What could you ask God for, knowing he can do “exceeding abundantly” more?'),
        play('ep3-game', 'wordsearch', 'Play: word search', words('The love of Christ', ['MYSTERY', 'GENTILES', 'HEIRS', 'KNEES', 'BREADTH', 'LENGTH', 'DEPTH', 'HEIGHT'])),
        summary('ep-grace-summary', 'Ephesians 1-3: The Big Picture',
          'Paul praises God for every spiritual blessing in Christ: chosen, adopted, redeemed, forgiven, and sealed with the Spirit. He prays they would grasp their hope and God’s power. Once dead in sin, they have been made alive by a God rich in mercy, saved by grace through faith, and created for good works. Christ has broken down the wall between Jews and Gentiles, making one new people. Paul prays they would know the vast love of Christ, and praises God who can do far more than we ask.',
          'Ephesians 1 to 3 never tells us to do anything. It simply describes who we are in Christ, because all our doing flows from his doing.',
          'Which description of who you are in Christ do you need to believe more deeply?'),
        play('ep-grace-finale', 'crossword', 'Finale: crossword — rich in mercy', { crossword: CW.cw_ep_grace })
      ]
    },

    // ------------------------------------------------------------ Ephesians 4-6
    {
      id: 'ep-walk',
      title: 'The Whole Armour of God',
      range: 'Ephesians 4–6',
      color: 'brass',
      beats: [
        read('ep4-read', 4, null, 'Read Ephesians 4 — walk worthy',
          '“Walk worthy of the vocation wherewith ye are called, With all lowliness and meekness.” “There is one body, and one Spirit... One Lord, one faith, one baptism.” Christ gives leaders to equip believers, “speaking the truth in love.” Put off the old self, put on the new. “Be ye angry, and sin not.” “Be ye kind one to another, tenderhearted, forgiving one another, even as God for Christ’s sake hath forgiven you.”',
          'Who could you forgive “even as God hath forgiven you”?'),
        play('ep4-game', 'versebuilder', 'Play: rebuild the verse'),
        read('ep5-read', 5, null, 'Read Ephesians 5 — walk in love and light',
          '“Be ye therefore followers of God, as dear children; And walk in love, as Christ also hath loved us.” “Walk as children of light.” Redeem the time. “Be filled with the Spirit; Speaking to yourselves in psalms and hymns.” In marriage, wives respect and husbands love “even as Christ also loved the church, and gave himself for it.”',
          'What would “walk in love” look like in your home this week?'),
        read('ep6-read', 6, null, 'Read Ephesians 6 — the whole armour of God',
          'Paul speaks to children, parents, servants, and masters. Then: “be strong in the Lord, and in the power of his might. Put on the whole armour of God.” “For we wrestle not against flesh and blood.” The belt of truth, breastplate of righteousness, gospel shoes, shield of faith, helmet of salvation, and “the sword of the Spirit, which is the word of God.” “Praying always.”',
          'Which piece of God’s armour do you most need today?'),
        play('ep6-game', 'fillblank', 'Play: fill in the blank'),
        summary('ep-walk-summary', 'Ephesians 4-6: The Big Picture',
          'Because of all God has done, Paul urges believers to walk worthy of their calling with humility and unity, for there is one body, one Spirit, one Lord, one faith. Christ gives gifts to build up his church to maturity. Believers put off the old self and put on the new: honest, kind, and forgiving. They walk in love and light, filled with the Spirit. Families and workplaces are reshaped by Christ’s love. Finally, they stand strong in the Lord, wearing the whole armor of God and praying always.',
          'Ephesians moves from riches in Christ to walking in Christ to standing in Christ. Our battle is spiritual, and our strength is the Lord’s.',
          'Looking back over Ephesians, how does knowing who you are in Christ help you stand firm?'),
        play('ep-walk-finale', 'crossword', 'Finale: crossword — true', { crossword: CW.cw_ep_walk })
      ]
    }

  );
})();
