// js/arcs/21-ecclesiastes.js
// Story arcs for the book of Ecclesiastes: the Preacher's search for meaning "under the sun": vanity of vanities, a time for every
// thing, two are better than one, the limits of wealth and wisdom, and his conclusion:
// remember thy Creator, fear God and keep his commandments.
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
  const BOOK = 'Ecclesiastes';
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
    cw_ec_vanity: [
      { word: 'VANITY', clue: '___ of vanities; all is ___', row: 0, col: 10, dir: 'down' },
      { word: 'PREACHER', clue: 'The son of David, king in Jerusalem', row: 1, col: 1, dir: 'across' },
      { word: 'SUN', clue: 'There is no new thing under the ___', row: 2, col: 12, dir: 'down' },
      { word: 'VEXATION', clue: 'All is vanity and ___ of spirit', row: 6, col: 0, dir: 'across' },
      { word: 'SEASON', clue: 'To every thing there is a ___', row: 4, col: 3, dir: 'down' },
      { word: 'BEAUTIFUL', clue: 'He hath made every thing ___ in his time', row: 3, col: 5, dir: 'across' },
      { word: 'TWO', clue: '___ are better than one', row: 8, col: 1, dir: 'across' },
      { word: 'THREEFOLD', clue: 'A ___ cord is not quickly broken', row: 0, col: 6, dir: 'down' }
    ],
    cw_ec_fear: [
      { word: 'FOOT', clue: 'Keep thy ___ when thou goest to the house of God', row: 0, col: 5, dir: 'down' },
      { word: 'FEW', clue: 'Let thy words be ___', row: 6, col: 2, dir: 'across' },
      { word: 'VOW', clue: 'When thou vowest a ___, defer not to pay it', row: 1, col: 4, dir: 'across' },
      { word: 'SILVER', clue: 'He that loveth ___ shall not be satisfied', row: 3, col: 9, dir: 'down' },
      { word: 'OINTMENT', clue: 'A good name is better than precious ___', row: 2, col: 0, dir: 'down' },
      { word: 'MOURNING', clue: 'Better to go to the house of ___', row: 2, col: 7, dir: 'down' },
      { word: 'INVENTIONS', clue: 'They have sought out many ___', row: 3, col: 0, dir: 'across' },
      { word: 'SENTENCE', clue: 'Because ___ is not executed speedily', row: 2, col: 3, dir: 'down' }
    ],
    cw_ec_remember: [
      { word: 'MIGHT', clue: 'Do it with thy ___', row: 3, col: 4, dir: 'down' },
      { word: 'SWIFT', clue: 'The race is not to the ___', row: 4, col: 2, dir: 'across' },
      { word: 'FLIES', clue: 'Dead ___ cause the ointment to stink', row: 0, col: 2, dir: 'down' },
      { word: 'BREAD', clue: 'Cast thy ___ upon the waters', row: 6, col: 1, dir: 'down' },
      { word: 'CREATOR', clue: 'Remember now thy ___', row: 7, col: 0, dir: 'across' },
      { word: 'YOUTH', clue: 'In the days of thy ___', row: 1, col: 6, dir: 'down' },
      { word: 'CORD', clue: 'Or ever the silver ___ be loosed', row: 2, col: 5, dir: 'across' },
      { word: 'DUTY', clue: 'This is the whole ___ of man', row: 10, col: 1, dir: 'across' }
    ]
  };

  STORY_ARCS.push(

    // ------------------------------------------------------------ Ecclesiastes 1-4
    {
      id: 'ec-vanity',
      title: 'Vanity of Vanities',
      range: 'Ecclesiastes 1–4',
      color: 'brass',
      beats: [
        read('ec1-read', 1, null, 'Read Ecclesiastes 1 — nothing new under the sun',
          '“Vanity of vanities, saith the Preacher... all is vanity.” The word means vapor or breath: fleeting, hard to grasp. Generations come and go, the sun rises and sets, rivers run to the sea, “and there is no new thing under the sun.” The Preacher set out to understand it all with wisdom, and found it “vexation of spirit.”',
          'What in your life feels like “chasing the wind” right now?'),
        play('ec1-game', 'fillblank', 'Play: fill in the blank'),
        read('ec2-read', 2, null, 'Read Ecclesiastes 2 — the experiment with pleasure',
          'The Preacher tries everything: laughter, wine, great building projects, gardens, servants, gold, music, and “whatsoever mine eyes desired I kept not from them.” Then he looks at it all: “all was vanity and vexation of spirit.” Wisdom is better than folly, yet both die. But eating, drinking, and enjoying work can be good, as “from the hand of God.”',
          'What have you pursued expecting it to satisfy, that didn’t?'),
        play('ec2-game', 'wordsearch', 'Play: word search', words('The great experiment', ['LAUGHTER', 'WINE', 'HOUSES', 'VINEYARDS', 'GARDENS', 'POOLS', 'SINGERS', 'VEXATION'])),
        read('ec3-read', 3, null, 'Read Ecclesiastes 3 — a time for every thing',
          '“To every thing there is a season, and a time to every purpose under the heaven.” A time to be born and to die, to weep and to laugh, to mourn and to dance, to keep silence and to speak. Then: “He hath made every thing beautiful in his time: also he hath set the world in their heart,” a longing for eternity that time alone can’t fill.',
          'What season are you in right now, and what is it time for?'),
        play('ec3-game', 'versebuilder', 'Play: rebuild the verse'),
        read('ec4-read', 4, null, 'Read Ecclesiastes 4 — two are better than one',
          'The Preacher sees the tears of the oppressed with no comforter, and the loneliness of the man who works endlessly with no one to share it. Then he writes: “Two are better than one; because they have a good reward for their labour. For if they fall, the one will lift up his fellow.” And “a threefold cord is not quickly broken.”',
          'Who is your “two are better than one” friend, and how can you strengthen that bond?'),
        play('ec4-game', 'unscramble', 'Play: unscramble', { scrambleWords: ['OPPRESSED', 'COMFORTER', 'ENVY', 'ALONE', 'FELLOW', 'WARM', 'THREEFOLD', 'CORD'] }),
        summary('ec-vanity-summary', 'Ecclesiastes 1-4: The Big Picture',
          'The Preacher, a king in Jerusalem, sets out to find meaning in life “under the sun.” He sees the endless cycles of nature and history and calls it all vanity, a fleeting breath. He tries pleasure, possessions, great projects, and wisdom, and finds none of them lasting. Yet he notices that God has made everything beautiful in its time and has set eternity in human hearts. He observes oppression and loneliness and concludes that two are better than one.',
          'Ecclesiastes asks honest questions about meaning. Its “vanity” is not despair but realism: nothing under the sun can satisfy a heart made for eternity.',
          'What longing for eternity have you noticed in your own heart?'),
        play('ec-vanity-finale', 'crossword', 'Finale: crossword — vanity of vanities', { crossword: CW.cw_ec_vanity })
      ]
    },

    // ------------------------------------------------------------ Ecclesiastes 5-8
    {
      id: 'ec-fear',
      title: 'Let Thy Words Be Few',
      range: 'Ecclesiastes 5–8',
      color: 'brass',
      beats: [
        read('ec5-read', 5, null, 'Read Ecclesiastes 5 — let thy words be few',
          '“Keep thy foot when thou goest to the house of God.” Listen more than you speak, “for God is in heaven, and thou upon earth: therefore let thy words be few.” Keep your vows. Then the Preacher warns about money: “He that loveth silver shall not be satisfied with silver.” The ability to enjoy what you have is itself “the gift of God.”',
          'How could you come to God with more listening and fewer words?'),
        read('ec6-read', 6, null, 'Read Ecclesiastes 6 — never satisfied',
          'A man may have wealth, honor, a hundred children, and long life, yet not be able to enjoy any of it. “All the labour of man is for his mouth, and yet the appetite is not filled.” The Preacher asks, “who knoweth what is good for man in this life?” Without God, even a full life feels empty.',
          'What would it take for you to truly enjoy what God has already given you?'),
        play('ec6-game', 'wordsearch', 'Play: word search', words('Never satisfied', ['RICHES', 'WEALTH', 'HONOUR', 'CHILDREN', 'YEARS', 'LABOUR', 'APPETITE', 'SHADOW'])),
        read('ec7-read', 7, null, 'Read Ecclesiastes 7 — better things',
          '“A good name is better than precious ointment.” It is better to go to a house of mourning than a feast, because it reminds us life is short. Don’t ask why former days were better. “Be not righteous over much.” “There is not a just man upon earth, that doeth good, and sinneth not.” God made man upright, “but they have sought out many inventions.”',
          'What has a time of mourning taught you that a feast never could?'),
        play('ec7-game', 'fillblank', 'Play: fill in the blank'),
        read('ec8-read', 8, null, 'Read Ecclesiastes 8 — who knoweth?',
          'Wisdom makes a person’s face shine. Respect the king’s command. But no one can control the day of death, and often justice is delayed. “Because sentence against an evil work is not executed speedily, therefore the heart of the sons of men is fully set in them to do evil.” Yet “it shall be well with them that fear God.”',
          'How do you keep trusting God when justice seems slow?'),
        summary('ec-fear-summary', 'Ecclesiastes 5-8: The Big Picture',
          'The Preacher counsels reverence before God: listen more than you speak and keep your vows. He warns that loving money never satisfies and that even people with everything may be unable to enjoy it. He offers a series of “better than” sayings: a good name is better than perfume, mourning teaches more than feasting. He admits no one is without sin and that justice is often delayed, yet he holds that it will be well with those who fear God.',
          'Ecclesiastes keeps pointing us to humility before God. We can’t control life, understand everything, or find satisfaction in things. But we can fear God.',
          'What would reverence for God look like in how you handle money and words this week?'),
        play('ec-fear-finale', 'crossword', 'Finale: crossword — let thy words be few', { crossword: CW.cw_ec_fear })
      ]
    },

    // ------------------------------------------------------------ Ecclesiastes 9-12
    {
      id: 'ec-remember',
      title: 'Remember Thy Creator',
      range: 'Ecclesiastes 9–12',
      color: 'game',
      beats: [
        read('ec9-read', 9, null, 'Read Ecclesiastes 9 — whatsoever thy hand findeth to do',
          'Everyone faces death, the righteous and the wicked alike. So, the Preacher says, enjoy your food, love your spouse, and work hard: “Whatsoever thy hand findeth to do, do it with thy might.” Life doesn’t always reward the strong: “the race is not to the swift, nor the battle to the strong.” He tells of a poor wise man who saved a city and was forgotten.',
          'What has God put in your hands to do that you could do with all your might?'),
        play('ec9-game', 'versebuilder', 'Play: rebuild the verse'),
        read('ec10-read', 10, null, 'Read Ecclesiastes 10 — dead flies in the ointment',
          '“Dead flies cause the ointment of the apothecary to send forth a stinking savour: so doth a little folly him that is in reputation.” A little foolishness can spoil a lot of good. The Preacher gives practical advice: sharpen your axe, guard your words, don’t be lazy, and be careful what you say about the king, “for a bird of the air shall carry the voice.”',
          'What “little folly” could spoil something good in your life?'),
        play('ec10-game', 'unscramble', 'Play: unscramble', { scrambleWords: ['FLIES', 'OINTMENT', 'APOTHECARY', 'FOLLY', 'IRON', 'BLUNT', 'SLOTHFULNESS', 'BIRD'] }),
        read('ec11-read', 11, null, 'Read Ecclesiastes 11 — cast thy bread upon the waters',
          '“Cast thy bread upon the waters: for thou shalt find it after many days.” Be generous and diligent even when you can’t see the outcome; you don’t know which seed will prosper. “Rejoice, O young man, in thy youth,” but remember that God will bring everything into judgment.',
          'Where could you “cast your bread on the waters” and trust God with the outcome?'),
        read('ec12-read', 12, null, 'Read Ecclesiastes 12 — the whole duty of man',
          '“Remember now thy Creator in the days of thy youth, while the evil days come not.” The Preacher describes old age in poetry: the keepers of the house trembling, the grinders few, the silver cord loosed, and the dust returning to the earth. His conclusion: “Fear God, and keep his commandments: for this is the whole duty of man.”',
          'What would it look like to “remember your Creator” in this season of your life?'),
        play('ec12-game', 'fillblank', 'Play: fill in the blank'),
        summary('ec-remember-summary', 'Ecclesiastes 9-12: The Big Picture',
          'Since death comes to everyone, the Preacher urges us to enjoy God’s gifts and work wholeheartedly while we can, knowing life isn’t always fair: the race isn’t always to the swift. He warns how a little folly spoils much wisdom. He encourages generosity and diligence even when the outcome is uncertain, and joy in youth with an eye to God’s judgment. He ends with a poem on aging and death, calling us to remember our Creator while young, and concludes: fear God and keep his commandments.',
          'After all its searching, Ecclesiastes lands where Proverbs began: the fear of God. Meaning isn’t found under the sun, but in the God who made it.',
          'Looking back over Ecclesiastes, what has it helped you see about what really matters?'),
        play('ec-remember-finale', 'crossword', 'Finale: crossword — remember thy creator', { crossword: CW.cw_ec_remember })
      ]
    }

  );
})();
