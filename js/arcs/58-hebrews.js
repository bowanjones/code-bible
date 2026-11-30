// js/arcs/58-hebrews.js
// Story arcs for the book of Hebrews: Jesus is better: better than angels and Moses, our great high priest, a better covenant and
// sacrifice, the hall of faith, and running the race looking unto Jesus.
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
  const BOOK = 'Hebrews';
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
    cw_heb_better: [
      { word: 'SON', clue: 'God hath spoken unto us by his ___', row: 4, col: 1, dir: 'across' },
      { word: 'BRIGHTNESS', clue: 'The ___ of his glory', row: 6, col: 1, dir: 'across' },
      { word: 'ANGELS', clue: 'Made a little lower than the ___', row: 1, col: 9, dir: 'down' },
      { word: 'SUCCOUR', clue: 'He is able to ___ them that are tempted', row: 0, col: 2, dir: 'down' },
      { word: 'HARDEN', clue: '___ not your hearts', row: 1, col: 7, dir: 'down' },
      { word: 'REST', clue: 'There remaineth therefore a ___', row: 0, col: 0, dir: 'across' },
      { word: 'SWORD', clue: 'Sharper than any twoedged ___', row: 6, col: 10, dir: 'down' },
      { word: 'BOLDLY', clue: 'Come ___ unto the throne of grace', row: 6, col: 1, dir: 'down' }
    ],
    cw_heb_priest: [
      { word: 'MELCHISEDEC', clue: 'A priest for ever after his order', row: 4, col: 2, dir: 'across' },
      { word: 'OBEDIENCE', clue: 'He learned ___ by the things he suffered', row: 0, col: 7, dir: 'down' },
      { word: 'MILK', clue: 'Ye have need of ___, not strong meat', row: 6, col: 0, dir: 'across' },
      { word: 'ANCHOR', clue: 'Hope as an ___ of the soul', row: 2, col: 5, dir: 'down' },
      { word: 'UTTERMOST', clue: 'Able to save them to the ___', row: 1, col: 9, dir: 'down' },
      { word: 'COVENANT', clue: 'Mediator of a better ___', row: 1, col: 11, dir: 'down' },
      { word: 'BLOOD', clue: 'By his own ___ he entered in once', row: 0, col: 4, dir: 'across' },
      { word: 'ASSEMBLING', clue: 'Not forsaking the ___ of ourselves', row: 0, col: 2, dir: 'down' }
    ],
    cw_heb_faith: [
      { word: 'SUBSTANCE', clue: 'Faith is the ___ of things hoped for', row: 7, col: 0, dir: 'across' },
      { word: 'ENOCH', clue: 'By faith he was translated', row: 0, col: 11, dir: 'down' },
      { word: 'RAHAB', clue: 'She received the spies with peace', row: 8, col: 8, dir: 'across' },
      { word: 'WITNESSES', clue: 'So great a cloud of ___', row: 2, col: 0, dir: 'down' },
      { word: 'WEIGHT', clue: 'Lay aside every ___', row: 4, col: 7, dir: 'across' },
      { word: 'FINISHER', clue: 'The author and ___ of our faith', row: 3, col: 3, dir: 'down' },
      { word: 'ANGELS', clue: 'Some have entertained ___ unawares', row: 6, col: 6, dir: 'down' },
      { word: 'YESTERDAY', clue: 'The same ___, and to day, and for ever', row: 3, col: 8, dir: 'down' }
    ]
  };

  STORY_ARCS.push(

    // ------------------------------------------------------------ Hebrews 1-4
    {
      id: 'heb-better',
      title: 'Better Than the Angels',
      range: 'Hebrews 1–4',
      color: 'brass',
      beats: [
        read('heb1-read', 1, null, 'Read Hebrews 1 — God hath spoken by his Son',
          '“God, who at sundry times and in divers manners spake in time past unto the fathers by the prophets, Hath in these last days spoken unto us by his Son.” The Son is “the brightness of his glory, and the express image of his person,” upholding all things by his word. Having purged our sins, he sat down at God’s right hand, far above the angels.',
          'What does it mean that God has spoken most fully through his Son?'),
        read('heb2-read', 2, null, 'Read Hebrews 2 — so great salvation',
          '“How shall we escape, if we neglect so great salvation?” Jesus was made “a little lower than the angels” and tasted death for everyone. He is not ashamed to call us brothers. He became like us “that through death he might destroy him that had the power of death.” “For in that he himself hath suffered being tempted, he is able to succour them that are tempted.”',
          'How does it help to know Jesus was tempted and understands you?'),
        read('heb3-read', 3, null, 'Read Hebrews 3 — to day if ye will hear his voice',
          'Jesus is worthy of more glory than Moses: Moses was a faithful servant in God’s house, but Christ is the Son over it. Remember Israel in the wilderness: “To day if ye will hear his voice, Harden not your hearts.” “Exhort one another daily, while it is called To day.”',
          'Who could you encourage “daily” so their heart stays soft toward God?'),
        play('heb3-game', 'unscramble', 'Play: unscramble', { scrambleWords: ['APOSTLE', 'PRIEST', 'MOSES', 'HOUSE', 'TODAY', 'VOICE', 'HARDEN', 'EXHORT'] }),
        read('heb4-read', 4, null, 'Read Hebrews 4 — the throne of grace',
          '“There remaineth therefore a rest to the people of God.” “For the word of God is quick, and powerful, and sharper than any twoedged sword.” We have a great high priest who “was in all points tempted like as we are, yet without sin. Let us therefore come boldly unto the throne of grace, that we may obtain mercy, and find grace to help in time of need.”',
          'What do you need to bring “boldly” to the throne of grace today?'),
        play('heb4-game', 'fillblank', 'Play: fill in the blank'),
        summary('heb-better-summary', 'Hebrews 1-4: The Big Picture',
          'Hebrews was written to believers tempted to drift back from Jesus under pressure. It opens with a stunning picture of the Son: God’s final word, the radiance of his glory, creator and sustainer, who made purification for sins. He is greater than the angels, yet became fully human to destroy death and help us in temptation. He is greater than Moses. So readers must not harden their hearts like Israel in the wilderness, but enter God’s rest, knowing a sympathetic high priest invites them boldly to the throne of grace.',
          'The word “better” runs all through Hebrews. Whatever we might be tempted to turn back to, whether old rituals, comfort, or safety, Jesus is better.',
          'Where are you tempted to drift, and how does seeing Jesus as better help?'),
        play('heb-better-finale', 'crossword', 'Finale: crossword — better than the angels', { crossword: CW.cw_heb_better })
      ]
    },

    // ------------------------------------------------------------ Hebrews 5-10
    {
      id: 'heb-priest',
      title: 'A Great High Priest',
      range: 'Hebrews 5–10',
      color: 'brass',
      beats: [
        read('heb5-read', 5, null, 'Read Hebrews 5 — learned obedience',
          'Every high priest is taken from among people and can sympathize with weakness. Christ was named a priest “after the order of Melchisedec.” “Though he were a Son, yet learned he obedience by the things which he suffered.” The readers should be teachers by now, but still need milk instead of solid food.',
          'Where might God be calling you from milk to solid food?'),
        read('heb6-read', 6, null, 'Read Hebrews 6 — an anchor of the soul',
          'The writer urges them to grow up and not fall away. “For God is not unrighteous to forget your work and labour of love.” God backed his promise to Abraham with an oath, so we may have strong encouragement. “Which hope we have as an anchor of the soul, both sure and stedfast.”',
          'What storms is your soul anchored through by hope in Jesus?'),
        read('heb7-read', 7, null, 'Read Hebrews 7 — Melchisedec',
          'Melchisedec, king of Salem and priest of God, blessed Abraham, and Abraham gave him a tenth. He is “without father, without mother... made like unto the Son of God.” Jesus is a priest forever like him, from Judah, not Levi. “Wherefore he is able also to save them to the uttermost that come unto God by him, seeing he ever liveth to make intercession for them.”',
          'What does it mean to you that Jesus always lives to pray for you?'),
        play('heb7-game', 'wordsearch', 'Play: word search', words('A priest for ever', ['MELCHISEDEC', 'SALEM', 'TENTH', 'ABRAHAM', 'JUDAH', 'UTTERMOST', 'INTERCESSION', 'FOREVER'])),
        read('heb8-read', 8, null, 'Read Hebrews 8 — a better covenant',
          'Jesus serves in the true tabernacle in heaven, of which the earthly one was a copy and shadow. He is mediator of a better covenant, as Jeremiah promised: “I will put my laws into their mind, and write them in their hearts... and their sins and their iniquities will I remember no more.”',
          'What does it mean to you that God remembers your sins no more?'),
        read('heb9-read', 9, null, 'Read Hebrews 9 — by his own blood',
          'The earthly tabernacle had a holy place and a most holy place, entered once a year by the high priest with blood. But Christ entered heaven itself “by his own blood... having obtained eternal redemption for us.” “Without shedding of blood is no remission.” “Christ was once offered to bear the sins of many; and unto them that look for him shall he appear the second time.”',
          'How does Christ’s once-for-all sacrifice change the way you approach God?'),
        read('heb10-read', 10, null, 'Read Hebrews 10 — let us draw near',
          'Animal sacrifices were repeated every year, but Jesus offered “one sacrifice for sins for ever.” So “Having therefore, brethren, boldness to enter into the holiest by the blood of Jesus... Let us draw near with a true heart.” “Let us hold fast the profession of our faith without wavering; (for he is faithful that promised;)” “Not forsaking the assembling of ourselves together.”',
          'Which of the three “let us” invitations do you most need today?'),
        play('heb10-game', 'memorymatch', 'Play: memory match — what goes together', { pairs: [['Melchisedec', 'King of Salem, priest of God'], ['Tabernacle', 'A copy and shadow'], ['Mercy seat', 'Overshadowed by cherubims'], ['Veil', 'That is to say, his flesh'], ['Once', 'Christ was ___ offered'], ['Anchor', 'Hope, sure and stedfast'], ['New covenant', 'Laws written in their hearts']] }),
        summary('heb-priest-summary', 'Hebrews 5-10: The Big Picture',
          'Jesus is a great high priest who understands our weakness and learned obedience through suffering. He is a priest forever in the order of Melchizedek, the mysterious king who blessed Abraham. Our hope in him is an anchor for the soul. He serves in the true heavenly tabernacle as mediator of the new covenant Jeremiah promised. Unlike priests who offered animal blood again and again, Christ offered his own blood once for all, securing eternal redemption. So we can draw near to God with confidence, hold fast, and meet together.',
          'The whole Old Testament system of priests, tabernacle, and sacrifices was a shadow. Hebrews shows Jesus as the reality it pointed to.',
          'How do these chapters help you understand Leviticus and the tabernacle now?'),
        play('heb-priest-finale', 'crossword', 'Finale: crossword — a great high priest', { crossword: CW.cw_heb_priest })
      ]
    },

    // ------------------------------------------------------------ Hebrews 11-13
    {
      id: 'heb-faith',
      title: 'Looking unto Jesus',
      range: 'Hebrews 11–13',
      color: 'brass',
      beats: [
        read('heb11-read', 11, null, 'Read Hebrews 11 — by faith',
          '“Now faith is the substance of things hoped for, the evidence of things not seen.” “But without faith it is impossible to please him.” By faith Abel offered, Enoch walked with God, Noah built the ark, Abraham went out not knowing where, Sarah received strength, Moses chose to suffer with God’s people, Israel crossed the Red Sea, Jericho’s walls fell, and Rahab was spared. They all looked for “a better country, that is, an heavenly.”',
          'Which person in the hall of faith encourages you most, and why?'),
        play('heb11-game', 'versebuilder', 'Play: rebuild the verse'),
        read('heb12-read', 12, null, 'Read Hebrews 12 — run with patience',
          '“Wherefore seeing we also are compassed about with so great a cloud of witnesses, let us lay aside every weight... and let us run with patience the race that is set before us, Looking unto Jesus the author and finisher of our faith.” God disciplines his children because he loves them. “Lift up the hands which hang down.” “Our God is a consuming fire.”',
          'What “weight” could you lay aside to run your race better?'),
        play('heb12-game', 'fillblank', 'Play: fill in the blank'),
        read('heb13-read', 13, null, 'Read Hebrews 13 — the same yesterday, to day, and for ever',
          '“Let brotherly love continue. Be not forgetful to entertain strangers: for thereby some have entertained angels unawares.” Remember prisoners. Be content, “for he hath said, I will never leave thee, nor forsake thee.” “Jesus Christ the same yesterday, and to day, and for ever.” Offer “the sacrifice of praise to God continually.” A closing blessing from “the God of peace.”',
          'What does it mean to you that Jesus never changes?'),
        play('heb13-game', 'wordsearch', 'Play: word search', words('Closing words', ['BROTHERLY', 'STRANGERS', 'ANGELS', 'CONTENT', 'FORSAKE', 'YESTERDAY', 'PRAISE', 'SHEPHERD'])),
        summary('heb-faith-summary', 'Hebrews 11-13: The Big Picture',
          'Hebrews 11 defines faith as confidence in what we hope for and lists heroes of faith: Abel, Enoch, Noah, Abraham, Sarah, Moses, Rahab, and many more, who trusted God’s promises and looked for a heavenly city. Surrounded by this cloud of witnesses, we throw off every weight and run with endurance, fixing our eyes on Jesus, who endured the cross. God disciplines us as loving children. The letter ends with practical love, contentment, and the assurance that Jesus Christ is the same yesterday, today, and forever.',
          'The heroes of Hebrews 11 were ordinary, flawed people who trusted God. Their stories, which we read through the Old Testament, now cheer us on.',
          'Looking back over Hebrews, how has Jesus become “better” in your eyes?'),
        play('heb-faith-finale', 'crossword', 'Finale: crossword — true', { crossword: CW.cw_heb_faith })
      ]
    }

  );
})();
