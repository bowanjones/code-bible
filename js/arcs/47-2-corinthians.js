// js/arcs/47-2-corinthians.js
// Story arcs for the book of 2 Corinthians: Paul's most personal letter: comfort in trouble, treasure in jars of clay, a new creation,
// cheerful giving, and strength made perfect in weakness.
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
  const BOOK = '2 Corinthians';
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
    cw_2co_comfort: [
      { word: 'COMFORT', clue: 'The God of all ___', row: 5, col: 9, dir: 'down' },
      { word: 'AMEN', clue: 'In him Yea, and in him ___', row: 9, col: 1, dir: 'down' },
      { word: 'SAVOUR', clue: 'A sweet ___ of Christ', row: 3, col: 4, dir: 'down' },
      { word: 'LIBERTY', clue: 'Where the Spirit of the Lord is, there is ___', row: 0, col: 2, dir: 'down' },
      { word: 'TREASURE', clue: 'This ___ in earthen vessels', row: 3, col: 0, dir: 'across' },
      { word: 'PERPLEXED', clue: '___, but not in despair', row: 2, col: 7, dir: 'down' },
      { word: 'SIGHT', clue: 'We walk by faith, not by ___', row: 1, col: 1, dir: 'across' },
      { word: 'AMBASSADORS', clue: 'We are ___ for Christ', row: 10, col: 0, dir: 'across' }
    ],
    cw_2co_giving: [
      { word: 'ACCEPTED', clue: 'Now is the ___ time', row: 4, col: 5, dir: 'down' },
      { word: 'NOTHING', clue: 'As having ___, and yet possessing all things', row: 9, col: 3, dir: 'across' },
      { word: 'UNEQUALLY', clue: 'Be ye not ___ yoked', row: 4, col: 0, dir: 'down' },
      { word: 'GODLY', clue: '___ sorrow worketh repentance', row: 1, col: 9, dir: 'down' },
      { word: 'TITUS', clue: 'His coming comforted Paul', row: 0, col: 2, dir: 'down' },
      { word: 'POOR', clue: 'For your sakes he became ___', row: 2, col: 7, dir: 'across' },
      { word: 'CHEERFUL', clue: 'God loveth a ___ giver', row: 7, col: 3, dir: 'across' },
      { word: 'UNSPEAKABLE', clue: 'Thanks be unto God for his ___ gift', row: 4, col: 0, dir: 'across' }
    ],
    cw_2co_weak: [
      { word: 'STRONGHOLDS', clue: 'Mighty to the pulling down of ___ (one word)', row: 0, col: 0, dir: 'across' },
      { word: 'CAPTIVITY', clue: 'Bringing into ___ every thought', row: 5, col: 0, dir: 'across' },
      { word: 'SHIPWRECK', clue: 'Thrice I suffered ___', row: 0, col: 10, dir: 'down' },
      { word: 'BASKET', clue: 'Paul was let down in one', row: 8, col: 7, dir: 'across' },
      { word: 'THORN', clue: 'A ___ in the flesh', row: 9, col: 0, dir: 'across' },
      { word: 'SUFFICIENT', clue: 'My grace is ___ for thee', row: 0, col: 0, dir: 'down' },
      { word: 'WEAK', clue: 'When I am ___, then am I strong', row: 6, col: 9, dir: 'across' },
      { word: 'EXAMINE', clue: '___ yourselves', row: 7, col: 0, dir: 'across' }
    ]
  };

  STORY_ARCS.push(

    // ------------------------------------------------------------ 2 Corinthians 1-5
    {
      id: '2co-comfort',
      title: 'The God of All Comfort',
      range: '2 Corinthians 1–5',
      color: 'brass',
      beats: [
        read('2co1-read', 1, null, 'Read 2 Corinthians 1 — comfort to comfort others',
          '“Blessed be God... the Father of mercies, and the God of all comfort; Who comforteth us in all our tribulation, that we may be able to comfort them which are in any trouble.” Paul was pressed beyond strength, despairing of life, “that we should not trust in ourselves, but in God which raiseth the dead.” All God’s promises in Christ are “yea, and in him Amen.”',
          'How could the comfort God has given you help someone else in trouble?'),
        play('2co1-game', 'fillblank', 'Play: fill in the blank'),
        read('2co2-read', 2, null, 'Read 2 Corinthians 2 — forgive and comfort him',
          'Paul explains why he wrote a painful earlier letter “with many tears.” A man the church disciplined has repented, and now they must “forgive him, and comfort him, lest perhaps such a one should be swallowed up with overmuch sorrow.” Believers are “unto God a sweet savour of Christ.”',
          'Is there someone who has repented whom you need to forgive and comfort?'),
        read('2co3-read', 3, null, 'Read 2 Corinthians 3 — from glory to glory',
          'The Corinthians themselves are Paul’s letter of recommendation, “written not with ink, but with the Spirit of the living God.” The new covenant is more glorious than the old. “Now the Lord is that Spirit: and where the Spirit of the Lord is, there is liberty.” “We all, with open face beholding as in a glass the glory of the Lord, are changed into the same image from glory to glory.”',
          'How is the Spirit changing you “from glory to glory”?'),
        read('2co4-read', 4, null, 'Read 2 Corinthians 4 — treasure in earthen vessels',
          '“But we have this treasure in earthen vessels, that the excellency of the power may be of God, and not of us.” “We are troubled on every side, yet not distressed; we are perplexed, but not in despair; Persecuted, but not forsaken; cast down, but not destroyed.” “Our outward man perish, yet the inward man is renewed day by day.”',
          'How does God’s power show through your weakness?'),
        play('2co4-game', 'versebuilder', 'Play: rebuild the verse'),
        read('2co5-read', 5, null, 'Read 2 Corinthians 5 — a new creature',
          '“For we walk by faith, not by sight.” “The love of Christ constraineth us.” “Therefore if any man be in Christ, he is a new creature.” God “hath given to us the ministry of reconciliation.” “Now then we are ambassadors for Christ... be ye reconciled to God. For he hath made him to be sin for us, who knew no sin; that we might be made the righteousness of God in him.”',
          'What does it mean to you to be an ambassador for Christ?'),
        play('2co5-game', 'wordsearch', 'Play: word search', words('A new creature', ['FAITH', 'SIGHT', 'CONSTRAINETH', 'NEW', 'CREATURE', 'RECONCILED', 'AMBASSADORS', 'RIGHTEOUSNESS'])),
        summary('2co-comfort-summary', '2 Corinthians 1-5: The Big Picture',
          'Paul opens by praising the God of all comfort, who comforts us in trouble so we can comfort others. He explains his tearful earlier letter and urges the church to forgive a repentant member. The new covenant of the Spirit brings freedom and transforms believers from glory to glory. Paul’s ministry is like treasure in clay jars: pressed on every side but not crushed. Walking by faith, he says anyone in Christ is a new creation, and God has made us ambassadors with the message of reconciliation.',
          'Second Corinthians is Paul’s most personal letter. He does not hide his weakness; he shows how God’s comfort and power work through it.',
          'Where do you need God’s comfort right now, and who could you pass it on to?'),
        play('2co-comfort-finale', 'crossword', 'Finale: crossword — the god of all comfort', { crossword: CW.cw_2co_comfort })
      ]
    },

    // ------------------------------------------------------------ 2 Corinthians 6-9
    {
      id: '2co-giving',
      title: 'Ambassadors and Givers',
      range: '2 Corinthians 6–9',
      color: 'brass',
      beats: [
        read('2co6-read', 6, null, 'Read 2 Corinthians 6 — now is the day of salvation',
          '“Behold, now is the accepted time; behold, now is the day of salvation.” Paul describes his hardships “as sorrowful, yet alway rejoicing; as poor, yet making many rich; as having nothing, and yet possessing all things.” “Be ye not unequally yoked together with unbelievers.” “Ye are the temple of the living God.”',
          'What does “having nothing, and yet possessing all things” mean to you?'),
        read('2co7-read', 7, null, 'Read 2 Corinthians 7 — godly sorrow',
          'Paul rejoices that his letter brought them to repentance. “For godly sorrow worketh repentance to salvation not to be repented of: but the sorrow of the world worketh death.” Titus brought good news of their zeal, and Paul was comforted: “God, that comforteth those that are cast down.”',
          'What is the difference between godly sorrow and worldly sorrow?'),
        read('2co8-read', 8, null, 'Read 2 Corinthians 8 — though he was rich',
          'The poor Macedonian churches gave generously, beyond their means, because they “first gave their own selves to the Lord.” Paul urges the Corinthians to finish their gift: “For ye know the grace of our Lord Jesus Christ, that, though he was rich, yet for your sakes he became poor, that ye through his poverty might be rich.”',
          'How does Jesus’ generosity shape the way you give?'),
        play('2co8-game', 'unscramble', 'Play: unscramble', { scrambleWords: ['MACEDONIA', 'AFFLICTION', 'POVERTY', 'RICHES', 'LIBERALITY', 'GRACE', 'WILLING', 'TITUS'] }),
        read('2co9-read', 9, null, 'Read 2 Corinthians 9 — a cheerful giver',
          '“He which soweth sparingly shall reap also sparingly; and he which soweth bountifully shall reap also bountifully.” “Every man according as he purposeth in his heart, so let him give; not grudgingly, or of necessity: for God loveth a cheerful giver.” God is able to make all grace abound. “Thanks be unto God for his unspeakable gift.”',
          'How could you give more cheerfully this week?'),
        play('2co9-game', 'fillblank', 'Play: fill in the blank'),
        summary('2co-giving-summary', '2 Corinthians 6-9: The Big Picture',
          'Paul urges the Corinthians to receive God’s grace now, describing his ministry of endurance, as poor yet making many rich. He calls them to holiness as God’s temple. He rejoices that his painful letter produced godly sorrow leading to repentance. Then he turns to the collection for poor believers in Jerusalem, holding up the generous Macedonians and the example of Jesus, who became poor so we could become rich. God loves a cheerful giver and supplies everything we need to be generous.',
          'Christian giving is not about pressure or guilt. It flows from the unspeakable gift of Jesus, who gave everything for us.',
          'What would it look like to give in response to God’s unspeakable gift?'),
        play('2co-giving-finale', 'crossword', 'Finale: crossword — ambassadors and givers', { crossword: CW.cw_2co_giving })
      ]
    },

    // ------------------------------------------------------------ 2 Corinthians 10-13
    {
      id: '2co-weak',
      title: 'My Grace Is Sufficient',
      range: '2 Corinthians 10–13',
      color: 'brass',
      beats: [
        read('2co10-read', 10, null, 'Read 2 Corinthians 10 — every thought captive',
          'Some in Corinth say Paul is bold in letters but weak in person. Paul answers that his weapons are not worldly but “mighty through God to the pulling down of strong holds,” “bringing into captivity every thought to the obedience of Christ.” “But he that glorieth, let him glory in the Lord.”',
          'What thought do you need to bring captive to Christ?'),
        read('2co11-read', 11, null, 'Read 2 Corinthians 11 — a fool’s boast',
          'False apostles boast about themselves, so Paul reluctantly “boasts” too, but of his sufferings: beaten, stoned, shipwrecked three times, in danger everywhere, in hunger and cold, carrying “the care of all the churches.” He was let down in a basket from a wall in Damascus. “If I must needs glory, I will glory of the things which concern mine infirmities.”',
          'Why would Paul boast about his weaknesses instead of his strengths?'),
        play('2co11-game', 'memorymatch', 'Play: memory match — what goes together', { pairs: [['Stoned', 'Once'], ['Shipwreck', 'Thrice'], ['Forty stripes', 'Save one, five times'], ['Beaten with rods', 'Thrice'], ['A basket', 'Let down by the wall'], ['Damascus', 'The governor kept the city']] }),
        read('2co12-read', 12, null, 'Read 2 Corinthians 12 — strength made perfect in weakness',
          'Paul was caught up to the third heaven. To keep him humble, he was given “a thorn in the flesh.” He prayed three times for it to leave, but the Lord said, “My grace is sufficient for thee: for my strength is made perfect in weakness.” Paul answers, “Most gladly therefore will I rather glory in my infirmities... for when I am weak, then am I strong.”',
          'What weakness might God want to use to show his strength?'),
        play('2co12-game', 'versebuilder', 'Play: rebuild the verse'),
        read('2co13-read', 13, null, 'Read 2 Corinthians 13 — examine yourselves',
          'Paul warns he will come a third time. “Examine yourselves, whether ye be in the faith.” He prays for them to be made complete. “Finally, brethren, farewell. Be perfect, be of good comfort, be of one mind, live in peace.” He ends with a blessing: “The grace of the Lord Jesus Christ, and the love of God, and the communion of the Holy Ghost, be with you all.”',
          'What would it look like to “examine yourself” honestly before God?'),
        summary('2co-weak-summary', '2 Corinthians 10-13: The Big Picture',
          'Paul defends his ministry against critics who prefer impressive speakers. His spiritual weapons tear down strongholds and take every thought captive to Christ. Forced to answer boastful false apostles, he boasts in his sufferings and weakness. Though he had amazing revelations, he was given a thorn in the flesh, and when he asked God to remove it, God said his grace is sufficient and his power is made perfect in weakness. Paul closes by urging self-examination and blessing them with the grace, love, and fellowship of the Trinity.',
          'Second Corinthians 12:9 has comforted believers in every kind of struggle. God doesn’t always remove our weakness, but his grace is always enough.',
          'Looking back over 2 Corinthians, how has it changed the way you see weakness?'),
        play('2co-weak-finale', 'crossword', 'Finale: crossword — true', { crossword: CW.cw_2co_weak })
      ]
    }

  );
})();
