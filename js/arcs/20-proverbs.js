// js/arcs/20-proverbs.js
// Story arcs for the book of Proverbs: a father's call to get wisdom, "trust in the LORD with all thine heart", warnings
// against folly, Lady Wisdom, Solomon's sayings on words, work, friends and money, the
// words of the wise, Hezekiah's collection, Agur, and the virtuous woman.
// Same shape as js/arcs/02-exodus.js (see the comment at the top of js/story-data.js for every
// field). After editing, run `npm run catalog`.
//
// Proverbs chapters 10 onward are collections of short sayings, so each devotional picks out
// one or two that stand out in that chapter.
//
// Shortcuts used below (they produce ordinary beat objects):
//   read(id, chapter, verses, label, reflection, question)
//       verses: null for the whole chapter, [from, to], or [from, to, true] for the
//       last stop of a split chapter (the one that marks the chapter read).
//   play(id, gameId, label, extra)         a game stop; extra holds wordSet etc.
//   summary(id, label, recap, reflection, question)
// Crossword layouts below were generated with scripts/crossword-layout.js.
(function () {
  const BOOK = 'Proverbs';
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
    cw_pr_hear: [
      { word: 'FEAR', clue: 'The ___ of the LORD is the beginning of knowledge', row: 7, col: 5, dir: 'across' },
      { word: 'FOOLS', clue: 'They despise wisdom and instruction', row: 0, col: 6, dir: 'across' },
      { word: 'SILVER', clue: 'Seek her as ___', row: 0, col: 10, dir: 'down' },
      { word: 'TREASURES', clue: 'Search for her as for hid ___', row: 1, col: 0, dir: 'down' },
      { word: 'TRUST', clue: '___ in the LORD with all thine heart', row: 1, col: 0, dir: 'across' },
      { word: 'ACKNOWLEDGE', clue: 'In all thy ways ___ him', row: 4, col: 0, dir: 'across' },
      { word: 'DILIGENCE', clue: 'Keep thy heart with all ___', row: 2, col: 6, dir: 'down' },
      { word: 'SHINING', clue: 'The path of the just is as the ___ light', row: 1, col: 3, dir: 'down' }
    ],
    cw_pr_warnings: [
      { word: 'WORMWOOD', clue: 'Her end is bitter as ___', row: 6, col: 1, dir: 'across' },
      { word: 'CISTERN', clue: 'Drink waters out of thine own ___', row: 0, col: 1, dir: 'across' },
      { word: 'SURETY', clue: 'Being one for a stranger’s debt', row: 4, col: 6, dir: 'across' },
      { word: 'ANT', clue: 'Go to the ___, thou sluggard', row: 8, col: 0, dir: 'across' },
      { word: 'SLUGGARD', clue: 'A lazy person', row: 0, col: 3, dir: 'down' },
      { word: 'SEVEN', clue: 'Six things the LORD hates, yea ___', row: 1, col: 9, dir: 'down' },
      { word: 'DISCORD', clue: 'He that soweth ___ among brethren', row: 2, col: 6, dir: 'down' },
      { word: 'WINDOW', clue: 'The father looked through the casement of his house', row: 6, col: 1, dir: 'down' }
    ],
    cw_pr_wisdom: [
      { word: 'GATES', clue: 'Wisdom crieth at the ___', row: 5, col: 10, dir: 'down' },
      { word: 'RUBIES', clue: 'Wisdom is better than ___', row: 1, col: 2, dir: 'down' },
      { word: 'EVERLASTING', clue: 'I was set up from ___', row: 5, col: 0, dir: 'across' },
      { word: 'FINDETH', clue: 'Whoso ___ me findeth life', row: 1, col: 0, dir: 'down' },
      { word: 'PILLARS', clue: 'Wisdom hath hewn out her seven ___', row: 1, col: 5, dir: 'down' },
      { word: 'BREAD', clue: 'Come, eat of my ___', row: 8, col: 8, dir: 'across' },
      { word: 'STOLEN', clue: '___ waters are sweet', row: 0, col: 9, dir: 'down' },
      { word: 'FOLLY', clue: 'A foolish woman is clamorous', row: 2, col: 8, dir: 'across' }
    ],
    cw_pr_solomon1: [
      { word: 'COVERETH', clue: 'Love ___ all sins', row: 2, col: 3, dir: 'down' },
      { word: 'REFRAINETH', clue: 'He that ___ his lips is wise', row: 6, col: 3, dir: 'across' },
      { word: 'LIBERAL', clue: 'The ___ soul shall be made fat', row: 3, col: 10, dir: 'down' },
      { word: 'GLAD', clue: 'A good word maketh it ___', row: 9, col: 9, dir: 'across' },
      { word: 'DEFERRED', clue: 'Hope ___ maketh the heart sick', row: 4, col: 5, dir: 'down' },
      { word: 'COMPANION', clue: 'A ___ of fools shall be destroyed', row: 2, col: 7, dir: 'down' },
      { word: 'SEEMETH', clue: 'There is a way which ___ right unto a man', row: 0, col: 12, dir: 'down' },
      { word: 'SOFT', clue: 'A ___ answer turneth away wrath', row: 8, col: 0, dir: 'across' }
    ],
    cw_pr_solomon2: [
      { word: 'COMMIT', clue: '___ thy works unto the LORD', row: 0, col: 7, dir: 'down' },
      { word: 'DIRECTETH', clue: 'The LORD ___ his steps', row: 5, col: 0, dir: 'across' },
      { word: 'HAUGHTY', clue: 'An ___ spirit before a fall', row: 5, col: 8, dir: 'down' },
      { word: 'MEDICINE', clue: 'A merry heart doeth good like a ___', row: 3, col: 0, dir: 'down' },
      { word: 'TOWER', clue: 'The name of the LORD is a strong ___', row: 1, col: 2, dir: 'down' },
      { word: 'STICKETH', clue: 'A friend that ___ closer than a brother', row: 2, col: 4, dir: 'down' },
      { word: 'CANDLE', clue: 'The spirit of man is the ___ of the LORD', row: 0, col: 7, dir: 'across' },
      { word: 'TRAIN', clue: '___ up a child in the way he should go', row: 10, col: 8, dir: 'across' }
    ],
    cw_pr_wise: [
      { word: 'LABOUR', clue: '___ not to be rich', row: 1, col: 5, dir: 'across' },
      { word: 'EAGLE', clue: 'Riches fly away as one', row: 3, col: 9, dir: 'down' },
      { word: 'THINKETH', clue: 'As he ___ in his heart, so is he', row: 5, col: 0, dir: 'across' },
      { word: 'MOCKER', clue: 'Wine is a ___', row: 3, col: 5, dir: 'across' },
      { word: 'FAINT', clue: 'If thou ___ in the day of adversity', row: 1, col: 0, dir: 'down' },
      { word: 'SEVEN', clue: 'A just man falleth ___ times', row: 7, col: 6, dir: 'across' },
      { word: 'THORNS', clue: 'They covered the field of the slothful', row: 1, col: 3, dir: 'down' },
      { word: 'SLUMBER', clue: 'A little sleep, a little ___', row: 0, col: 5, dir: 'down' }
    ],
    cw_pr_hezekiah: [
      { word: 'HEZEKIAH', clue: 'His men copied out these proverbs', row: 1, col: 1, dir: 'down' },
      { word: 'APPLES', clue: 'A word fitly spoken is like ___ of gold', row: 3, col: 3, dir: 'down' },
      { word: 'TALEBEARER', clue: 'Where there is none, strife ceaseth', row: 7, col: 0, dir: 'across' },
      { word: 'MORROW', clue: 'Boast not thyself of to ___', row: 4, col: 7, dir: 'down' },
      { word: 'WOUNDS', clue: 'Faithful are the ___ of a friend', row: 5, col: 6, dir: 'across' },
      { word: 'IRON', clue: '___ sharpeneth iron', row: 1, col: 9, dir: 'across' },
      { word: 'LION', clue: 'The righteous are bold as a ___', row: 3, col: 8, dir: 'across' },
      { word: 'VISION', clue: 'Where there is no ___, the people perish', row: 0, col: 9, dir: 'down' }
    ],
    cw_pr_virtuous: [
      { word: 'AGUR', clue: 'The son of Jakeh', row: 2, col: 2, dir: 'across' },
      { word: 'PURE', clue: 'Every word of God is ___', row: 5, col: 0, dir: 'down' },
      { word: 'CONVENIENT', clue: 'Feed me with food ___ for me', row: 5, col: 4, dir: 'across' },
      { word: 'CONIES', clue: 'A feeble folk, yet they make their houses in rocks', row: 1, col: 8, dir: 'down' },
      { word: 'LEMUEL', clue: 'The king whose mother taught him', row: 1, col: 11, dir: 'down' },
      { word: 'DUMB', clue: 'Open thy mouth for the ___', row: 4, col: 2, dir: 'down' },
      { word: 'RUBIES', clue: 'Her price is far above ___', row: 7, col: 0, dir: 'across' },
      { word: 'VIRTUOUS', clue: 'Who can find a ___ woman?', row: 0, col: 5, dir: 'down' }
    ]
  };

  STORY_ARCS.push(

    // ------------------------------------------------------------ Proverbs 1-4
    {
      id: 'pr-hear',
      title: 'Hear, My Son',
      range: 'Proverbs 1–4',
      color: 'brass',
      beats: [
        read('pr1-read', 1, null, 'Read Proverbs 1 — the fear of the LORD',
          'Proverbs explains its purpose: to give wisdom and understanding to the simple and the young. Its foundation: “The fear of the LORD is the beginning of knowledge: but fools despise wisdom and instruction.” A father warns his son not to join people who get rich by violence. Then Wisdom herself cries out in the streets, calling the simple to turn.',
          'What does “the fear of the LORD” mean to you in everyday life?'),
        play('pr1-game', 'fillblank', 'Play: fill in the blank'),
        read('pr2-read', 2, null, 'Read Proverbs 2 — search for her as for silver',
          'Wisdom has to be sought: “If thou seekest her as silver, and searchest for her as for hid treasures; Then shalt thou understand the fear of the LORD.” God gives wisdom, and wisdom guards you from the twisted ways of evil men and the seductive words of the adulteress. It keeps you on the path of good people.',
          'What would it look like to search for wisdom the way people search for treasure?'),
        read('pr3-read', 3, null, 'Read Proverbs 3 — trust in the LORD with all thine heart',
          '“Trust in the LORD with all thine heart; and lean not unto thine own understanding. In all thy ways acknowledge him, and he shall direct thy paths.” Honor God with your wealth. Don’t resent his correction, “For whom the LORD loveth he correcteth.” Don’t withhold good when it is in your power to do it.',
          'Where are you leaning on your own understanding instead of trusting God?'),
        play('pr3-game', 'versebuilder', 'Play: rebuild the verse'),
        read('pr4-read', 4, null, 'Read Proverbs 4 — keep thy heart',
          'The father passes on what his own father taught him: get wisdom, and whatever else you get, get understanding. “The path of the just is as the shining light, that shineth more and more unto the perfect day.” Above all, “Keep thy heart with all diligence; for out of it are the issues of life.” Watch your mouth, your eyes, and your feet.',
          'What does it look like for you to guard your heart this week?'),
        play('pr4-game', 'wordsearch', 'Play: word search', words('Keep thy heart', ['WISDOM', 'GET', 'PATH', 'SHINING', 'HEART', 'DILIGENCE', 'ISSUES', 'FEET'])),
        summary('pr-hear-summary', 'Proverbs 1-4: The Big Picture',
          'Proverbs begins by explaining its purpose: to make the simple wise and to anchor that wisdom in the fear of the LORD. A father pleads with his son to listen, to avoid violent companions, and to seek wisdom like hidden treasure. Wisdom is pictured as a woman crying out in the streets. The son is urged to trust the LORD with all his heart rather than his own understanding, to honor God, to accept discipline, and above all to guard his heart.',
          'Proverbs is written like a parent talking to a child. It is personal, practical, and deeply rooted in a relationship with God.',
          'Which of these opening lessons do you most need to take to heart?'),
        play('pr-hear-finale', 'crossword', 'Finale: crossword — hear, my son', { crossword: CW.cw_pr_hear })
      ]
    },

    // ------------------------------------------------------------ Proverbs 5-7
    {
      id: 'pr-warnings',
      title: 'The Ant & the Strange Woman',
      range: 'Proverbs 5–7',
      color: 'brass',
      beats: [
        read('pr5-read', 5, null, 'Read Proverbs 5 — drink from your own cistern',
          'The father warns about the adulteress, whose words drip like honey but end bitter as wormwood. Faithfulness in marriage is pictured as drinking water from your own well: “rejoice with the wife of thy youth.” God sees every path, and a person can be caught in the cords of his own sins.',
          'What helps you stay faithful in your commitments when temptation looks sweet?'),
        read('pr6-read', 6, null, 'Read Proverbs 6 — go to the ant, thou sluggard',
          'Practical warnings: don’t sign as security for a stranger’s debt. “Go to the ant, thou sluggard; consider her ways, and be wise.” With no boss, she prepares in summer. Then a list: “These six things doth the LORD hate: yea, seven are an abomination,” including a proud look, a lying tongue, and one who sows discord among brethren.',
          'Which of the seven things the LORD hates do you need to guard against most?'),
        play('pr6-game', 'unscramble', 'Play: unscramble', { scrambleWords: ['SURETY', 'ANT', 'SLUGGARD', 'SUMMER', 'HARVEST', 'SLEEP', 'POVERTY', 'DISCORD'] }),
        read('pr7-read', 7, null, 'Read Proverbs 7 — the young man void of understanding',
          'The father describes watching from his window as a naive young man wanders near an adulteress’s house at twilight. She flatters him, and “he goeth after her straightway, as an ox goeth to the slaughter.” It is a vivid warning that temptation is easier to avoid than to resist. “Let not thine heart decline to her ways.”',
          'What paths do you need to avoid altogether so you are not led astray?'),
        summary('pr-warnings-summary', 'Proverbs 5-7: The Big Picture',
          'The father continues with urgent warnings. Sexual temptation is sweet at first but ends in bitterness, while faithfulness in marriage is pictured as drinking from your own well. He warns against reckless debts, laziness, and the seven things the LORD hates, pointing to the hardworking ant as a teacher. Chapter 7 tells the story of a naive young man led to destruction by an adulteress, urging the son to stay far from her road.',
          'These warnings are frank because the stakes are high. Wisdom is not just knowing what is right but choosing paths that keep you from harm.',
          'Where do you need to make a wise decision now so you won’t have to resist temptation later?'),
        play('pr-warnings-finale', 'crossword', 'Finale: crossword — the ant & the strange woman', { crossword: CW.cw_pr_warnings })
      ]
    },

    // ------------------------------------------------------------ Proverbs 8-9
    {
      id: 'pr-wisdom',
      title: 'Wisdom Calls',
      range: 'Proverbs 8–9',
      color: 'brass',
      beats: [
        read('pr8-read', 8, null, 'Read Proverbs 8 — wisdom was there at creation',
          '“Doth not wisdom cry?” She stands at the crossroads and city gates calling everyone. Her words are worth more than rubies. Then wisdom says something remarkable: “I was set up from everlasting, from the beginning,” present when God made the heavens and the sea, “rejoicing always before him.” “For whoso findeth me findeth life.” Many have seen in this a picture of Christ.',
          'How does knowing wisdom was there at creation change how you value it?'),
        play('pr8-game', 'wordsearch', 'Play: word search', words('Wisdom calls', ['WISDOM', 'CRY', 'GATES', 'RUBIES', 'EVERLASTING', 'DEPTHS', 'REJOICING', 'LIFE'])),
        read('pr9-read', 9, null, 'Read Proverbs 9 — two invitations',
          'Two women invite the simple to dinner. Wisdom has built her house with seven pillars and prepared a feast: “Come, eat of my bread.” Folly, loud and simple, calls from her doorway too: “Stolen waters are sweet.” But her guests “are in the depths of hell.” The deciding line: “The fear of the LORD is the beginning of wisdom.”',
          'Which invitation are the voices in your life inviting you to accept?'),
        play('pr9-game', 'fillblank', 'Play: fill in the blank'),
        summary('pr-wisdom-summary', 'Proverbs 8-9: The Big Picture',
          'Wisdom is personified as a woman calling out in public places, offering knowledge more valuable than silver or rubies. She describes being with God before creation, rejoicing as he made the world, and promises that whoever finds her finds life and favor from the LORD. In chapter 9, Wisdom and Folly both prepare feasts and call to the simple. Wisdom offers life; Folly offers stolen pleasures that lead to death.',
          'The New Testament calls Christ the wisdom of God (1 Corinthians 1:24). Proverbs 8 helps us see that wisdom is not just information but a person to love and follow.',
          'Whose invitation are you answering in the choices you make each day?'),
        play('pr-wisdom-finale', 'crossword', 'Finale: crossword — wisdom calls', { crossword: CW.cw_pr_wisdom })
      ]
    },

    // ------------------------------------------------------------ Proverbs 10-15
    {
      id: 'pr-solomon1',
      title: 'Proverbs of Solomon',
      range: 'Proverbs 10–15',
      color: 'brass',
      beats: [
        read('pr10-read', 10, null, 'Read Proverbs 10 — love covereth all sins',
          'The collection of Solomon’s short proverbs begins, mostly contrasting the wise and the foolish, the righteous and the wicked. “Hatred stirreth up strifes: but love covereth all sins.” “In the multitude of words there wanteth not sin: but he that refraineth his lips is wise.” “The blessing of the LORD, it maketh rich, and he addeth no sorrow with it.”',
          'Where could love “cover” an offense in one of your relationships?'),
        read('pr11-read', 11, null, 'Read Proverbs 11 — the liberal soul',
          '“A false balance is abomination to the LORD: but a just weight is his delight.” “When pride cometh, then cometh shame: but with the lowly is wisdom.” And on generosity: “The liberal soul shall be made fat: and he that watereth shall be watered also himself.” Giving doesn’t empty you; it waters you.',
          'Where could you be more generous this week, trusting God to water you in return?'),
        play('pr11-game', 'unscramble', 'Play: unscramble', { scrambleWords: ['BALANCE', 'WEIGHT', 'PRIDE', 'SHAME', 'LOWLY', 'LIBERAL', 'WATERETH', 'WATERED'] }),
        read('pr12-read', 12, null, 'Read Proverbs 12 — a good word',
          '“Whoso loveth instruction loveth knowledge: but he that hateth reproof is brutish.” “A righteous man regardeth the life of his beast.” And a gentle insight about words: “Heaviness in the heart of man maketh it stoop: but a good word maketh it glad.” A kind word can lift a heavy heart.',
          'Who could you give “a good word” to today?'),
        read('pr13-read', 13, null, 'Read Proverbs 13 — walk with wise men',
          '“He that walketh with wise men shall be wise: but a companion of fools shall be destroyed.” “Hope deferred maketh the heart sick: but when the desire cometh, it is a tree of life.” “He that spareth his rod hateth his son.” Who we spend time with shapes who we become.',
          'Who are the “wise men” you walk with, and how are they shaping you?'),
        play('pr13-game', 'fillblank', 'Play: fill in the blank'),
        read('pr14-read', 14, null, 'Read Proverbs 14 — a way which seemeth right',
          '“Every wise woman buildeth her house: but the foolish plucketh it down with her hands.” “There is a way which seemeth right unto a man, but the end thereof are the ways of death.” “The heart knoweth his own bitterness.” “He that oppresseth the poor reproacheth his Maker.”',
          'Is there a path that “seems right” to you but needs to be checked against God’s wisdom?'),
        play('pr14-game', 'wordsearch', 'Play: word search', words('A way that seems right', ['WISE', 'WOMAN', 'BUILDETH', 'HOUSE', 'SEEMETH', 'BITTERNESS', 'OPPRESSETH', 'MAKER'])),
        read('pr15-read', 15, null, 'Read Proverbs 15 — a soft answer',
          '“A soft answer turneth away wrath: but grievous words stir up anger.” “The eyes of the LORD are in every place, beholding the evil and the good.” “Better is little with the fear of the LORD than great treasure and trouble therewith.” “A word spoken in due season, how good is it!”',
          'Where could a soft answer turn away anger in a situation you are facing?'),
        play('pr15-game', 'versebuilder', 'Play: rebuild the verse'),
        summary('pr-solomon1-summary', 'Proverbs 10-15: The Big Picture',
          'Chapters 10 to 15 begin Solomon’s collection of short sayings, most built on contrasts between the wise and foolish, the righteous and wicked, the diligent and lazy. Themes return again and again: words that heal or wound, honesty in business, generosity, humility, choosing wise companions, caring for the poor, and the security of fearing the LORD. Gems include “love covereth all sins” and “a soft answer turneth away wrath.”',
          'Proverbs don’t promise that life always works out neatly. They describe how God’s world usually works and call us to live wisely within it.',
          'Which proverb from these chapters do you most want to remember this week?'),
        play('pr-solomon1-finale', 'crossword', 'Finale: crossword — proverbs of solomon', { crossword: CW.cw_pr_solomon1 })
      ]
    },

    // ------------------------------------------------------------ Proverbs 16-22
    {
      id: 'pr-solomon2',
      title: 'A Strong Tower',
      range: 'Proverbs 16–22',
      color: 'brass',
      beats: [
        read('pr16-read', 16, null, 'Read Proverbs 16 — the LORD directeth his steps',
          '“Commit thy works unto the LORD, and thy thoughts shall be established.” “A man’s heart deviseth his way: but the LORD directeth his steps.” “Pride goeth before destruction, and an haughty spirit before a fall.” “He that ruleth his spirit” is better than “he that taketh a city.”',
          'How do you hold your plans loosely, trusting God to direct your steps?'),
        play('pr16-game', 'fillblank', 'Play: fill in the blank'),
        read('pr17-read', 17, null, 'Read Proverbs 17 — a friend loveth at all times',
          '“Better is a dry morsel, and quietness therewith, than an house full of sacrifices with strife.” “A friend loveth at all times, and a brother is born for adversity.” “A merry heart doeth good like a medicine: but a broken spirit drieth the bones.” Even a fool is counted wise when he keeps quiet.',
          'Who is a friend who has loved you at all times, and how could you thank them?'),
        play('pr17-game', 'unscramble', 'Play: unscramble', { scrambleWords: ['MORSEL', 'QUIETNESS', 'STRIFE', 'FRIEND', 'ADVERSITY', 'MERRY', 'MEDICINE', 'BONES'] }),
        read('pr18-read', 18, null, 'Read Proverbs 18 — a strong tower',
          '“The name of the LORD is a strong tower: the righteous runneth into it, and is safe.” “Death and life are in the power of the tongue.” “He that answereth a matter before he heareth it, it is folly and shame unto him.” “There is a friend that sticketh closer than a brother.”',
          'When you are afraid, do you run into the strong tower of God’s name, or somewhere else?'),
        play('pr18-game', 'versebuilder', 'Play: rebuild the verse'),
        read('pr19-read', 19, null, 'Read Proverbs 19 — lending to the LORD',
          '“He that hath pity upon the poor lendeth unto the LORD; and that which he hath given will he pay him again.” “There are many devices in a man’s heart; nevertheless the counsel of the LORD, that shall stand.” “The discretion of a man deferreth his anger; and it is his glory to pass over a transgression.”',
          'How does seeing kindness to the poor as “lending to the LORD” change how you give?'),
        read('pr20-read', 20, null, 'Read Proverbs 20 — the candle of the LORD',
          '“Wine is a mocker, strong drink is raging.” “Even a child is known by his doings.” “The spirit of man is the candle of the LORD, searching all the inward parts.” “Man’s goings are of the LORD; how can a man then understand his own way?” God sees into us more deeply than we see ourselves.',
          'What might God’s “candle” reveal if it searched your inward parts today?'),
        play('pr20-game', 'wordsearch', 'Play: word search', words('The candle of the LORD', ['WINE', 'MOCKER', 'CHILD', 'DOINGS', 'SPIRIT', 'CANDLE', 'INWARD', 'GOINGS'])),
        read('pr21-read', 21, null, 'Read Proverbs 21 — the king’s heart',
          '“The king’s heart is in the hand of the LORD, as the rivers of water: he turneth it whithersoever he will.” “To do justice and judgment is more acceptable to the LORD than sacrifice.” “It is better to dwell in a corner of the housetop, than with a brawling woman in a wide house.” “The horse is prepared against the day of battle: but safety is of the LORD.”',
          'How does knowing the most powerful hearts are in God’s hand comfort you?'),
        read('pr22-read', 22, null, 'Read Proverbs 22 — a good name, and train up a child',
          '“A good name is rather to be chosen than great riches.” “The rich and poor meet together: the LORD is the maker of them all.” “Train up a child in the way he should go: and when he is old, he will not depart from it.” At verse 17 a new section begins: “Bow down thine ear, and hear the words of the wise.”',
          'What would it take to choose a good name over great riches in your current situation?'),
        play('pr22-game', 'fillblank', 'Play: fill in the blank'),
        summary('pr-solomon2-summary', 'Proverbs 16-22: The Big Picture',
          'Solomon’s proverbs continue with some of the best-known sayings in the Bible. People make plans, but God directs their steps. Pride goes before a fall. A true friend loves at all times. A merry heart is good medicine. The name of the LORD is a strong tower, and life and death are in the power of the tongue. Kindness to the poor is a loan to God. The king’s heart is in God’s hand. A good name is better than riches, and children should be trained in the way they should go.',
          'Many of these sayings remind us that God is involved in the details of life: our plans, our words, our friendships, and even the decisions of kings.',
          'Which of these proverbs do you want to memorize and carry with you?'),
        play('pr-solomon2-finale', 'crossword', 'Finale: crossword — a strong tower', { crossword: CW.cw_pr_solomon2 })
      ]
    },

    // ------------------------------------------------------------ Proverbs 23-24
    {
      id: 'pr-wise',
      title: 'Words of the Wise',
      range: 'Proverbs 23–24',
      color: 'brass',
      beats: [
        read('pr23-read', 23, null, 'Read Proverbs 23 — as he thinketh in his heart',
          'The words of the wise continue. Don’t eat greedily at a ruler’s table. “Labour not to be rich”; riches “make themselves wings; they fly away as an eagle.” Of a stingy host, “as he thinketh in his heart, so is he.” “My son, give me thine heart.” A long warning about too much wine ends with someone saying, “I will seek it yet again.”',
          'Where are you tempted to labor for riches that can fly away?'),
        play('pr23-game', 'unscramble', 'Play: unscramble', { scrambleWords: ['RULER', 'RICHES', 'WINGS', 'EAGLE', 'THINKETH', 'HEART', 'REDNESS', 'SERPENT'] }),
        read('pr24-read', 24, null, 'Read Proverbs 24 — a just man falleth seven times',
          '“Through wisdom is an house builded; and by understanding it is established.” “If thou faint in the day of adversity, thy strength is small.” “For a just man falleth seven times, and riseth up again.” Rescue those being led to death. Don’t rejoice when your enemy falls. The chapter ends with a field full of thorns: the result of “a little sleep, a little slumber.”',
          'When you fall, what helps you rise up again?'),
        play('pr24-game', 'wordsearch', 'Play: word search', words('Rising again', ['WISDOM', 'BUILDED', 'FAINT', 'ADVERSITY', 'SEVEN', 'RISETH', 'THORNS', 'SLUMBER'])),
        summary('pr-wise-summary', 'Proverbs 23-24: The Big Picture',
          'The words of the wise, introduced back in 22:17, are a collection of sayings that warn against greed, gluttony, drunkenness, and laziness. They urge respect for parents, care for the vulnerable, and patience with enemies. Riches can fly away like an eagle. A righteous person may fall seven times but rises again. Rescue those being led to death. And a lazy person’s overgrown field shows how a little sleep and slumber lead to poverty.',
          'These sayings are realistic about failure. The righteous fall too; what makes them righteous is that they keep getting back up.',
          'What do you need to get back up from right now?'),
        play('pr-wise-finale', 'crossword', 'Finale: crossword — words of the wise', { crossword: CW.cw_pr_wise })
      ]
    },

    // ------------------------------------------------------------ Proverbs 25-29
    {
      id: 'pr-hezekiah',
      title: 'Iron Sharpeneth Iron',
      range: 'Proverbs 25–29',
      color: 'brass',
      beats: [
        read('pr25-read', 25, null, 'Read Proverbs 25 — apples of gold',
          'These proverbs were “copied out” by King Hezekiah’s men. “It is the glory of God to conceal a thing: but the honour of kings is to search out a matter.” “A word fitly spoken is like apples of gold in pictures of silver.” “If thine enemy be hungry, give him bread to eat,” which Paul quotes in Romans 12.',
          'What word, spoken at the right time, could you give someone this week?'),
        play('pr25-game', 'fillblank', 'Play: fill in the blank'),
        read('pr26-read', 26, null, 'Read Proverbs 26 — answering a fool',
          'A chapter about fools, sluggards, and gossips. “Answer not a fool according to his folly, lest thou also be like unto him. Answer a fool according to his folly, lest he be wise in his own conceit.” Wisdom knows which one fits the moment. “Where no wood is, there the fire goeth out: so where there is no talebearer, the strife ceaseth.”',
          'How could you starve a conflict of fuel by refusing to repeat gossip?'),
        read('pr27-read', 27, null, 'Read Proverbs 27 — iron sharpeneth iron',
          '“Boast not thyself of to morrow; for thou knowest not what a day may bring forth.” “Faithful are the wounds of a friend.” “Iron sharpeneth iron; so a man sharpeneth the countenance of his friend.” And practical advice: know the state of your flocks, because riches are not forever.',
          'Who sharpens you, and whom are you sharpening?'),
        play('pr27-game', 'versebuilder', 'Play: rebuild the verse'),
        read('pr28-read', 28, null, 'Read Proverbs 28 — bold as a lion',
          '“The wicked flee when no man pursueth: but the righteous are bold as a lion.” “Better is the poor that walketh in his uprightness, than he that is perverse in his ways, though he be rich.” “He that covereth his sins shall not prosper: but whoso confesseth and forsaketh them shall have mercy.”',
          'Is there anything you are covering that you need to confess and forsake?'),
        play('pr28-game', 'unscramble', 'Play: unscramble', { scrambleWords: ['WICKED', 'FLEE', 'BOLD', 'LION', 'UPRIGHTNESS', 'COVERETH', 'CONFESSETH', 'MERCY'] }),
        read('pr29-read', 29, null, 'Read Proverbs 29 — where there is no vision',
          '“Where there is no vision, the people perish: but he that keepeth the law, happy is he.” “A man’s pride shall bring him low: but honour shall uphold the humble in spirit.” “The fear of man bringeth a snare: but whoso putteth his trust in the LORD shall be safe.”',
          'Where does the fear of what people think trap you, and how could trust in God set you free?'),
        summary('pr-hezekiah-summary', 'Proverbs 25-29: The Big Picture',
          'Hezekiah’s scribes copied another collection of Solomon’s proverbs. They praise well-timed words, kindness to enemies, and patience with rulers. They describe fools, sluggards, and gossips with sharp humor, and warn against boasting about tomorrow. Friends who wound faithfully and sharpen one another are treasured. The righteous are bold as lions, confession brings mercy, and the fear of man is a trap, but trusting the LORD keeps us safe.',
          'These proverbs put a high value on honest friendship and honest confession: being sharpened by others and being open before God.',
          'What would it look like to be a friend who sharpens others in love?'),
        play('pr-hezekiah-finale', 'crossword', 'Finale: crossword — iron sharpeneth iron', { crossword: CW.cw_pr_hezekiah })
      ]
    },

    // ------------------------------------------------------------ Proverbs 30-31
    {
      id: 'pr-virtuous',
      title: 'Agur, Lemuel & the Virtuous Woman',
      range: 'Proverbs 30–31',
      color: 'game',
      beats: [
        read('pr30-read', 30, null, 'Read Proverbs 30 — give me neither poverty nor riches',
          'Agur begins humbly, admitting he lacks understanding. “Every word of God is pure: he is a shield unto them that put their trust in him.” He prays, “give me neither poverty nor riches; feed me with food convenient for me,” so he won’t forget God or steal. He ends with lists of wonders: an eagle in the air, a serpent on a rock, a ship at sea, and four small but wise creatures.',
          'What would it look like to ask God for “enough” instead of more?'),
        play('pr30-game', 'wordsearch', 'Play: word search', words('Small but wise', ['AGUR', 'PURE', 'SHIELD', 'POVERTY', 'RICHES', 'ANTS', 'CONIES', 'LOCUSTS'])),
        read('pr31-read', 31, null, 'Read Proverbs 31 — a virtuous woman',
          'King Lemuel’s mother teaches him: “Open thy mouth for the dumb,” and “plead the cause of the poor and needy.” Then comes an alphabet poem: “Who can find a virtuous woman? for her price is far above rubies.” She works, trades, plants, cares for the poor, and speaks with wisdom and kindness. “Strength and honour are her clothing.” “A woman that feareth the LORD, she shall be praised.”',
          'Which quality of the virtuous woman do you most admire, and why?'),
        play('pr31-game', 'versebuilder', 'Play: rebuild the verse'),
        summary('pr-virtuous-summary', 'Proverbs 30-31: The Big Picture',
          'Proverbs closes with two smaller collections. Agur humbly confesses his limits, declares every word of God pure, and asks for neither poverty nor riches. He marvels at the wonders of creation and the wisdom of tiny creatures. Lemuel’s mother teaches him to avoid excess and to speak up for the poor and voiceless. The book ends with a poem honoring a capable, generous, wise woman whose strength comes from fearing the LORD.',
          'Proverbs began with the fear of the LORD as the beginning of wisdom, and it ends with a woman who fears the LORD as wisdom lived out in everyday life.',
          'Looking back over Proverbs, which piece of wisdom has challenged you the most?'),
        play('pr-virtuous-finale', 'crossword', 'Finale: crossword — agur, lemuel & the virtuous woman', { crossword: CW.cw_pr_virtuous })
      ]
    }

  );
})();
