// js/arcs/17-esther.js
// Story arcs for the book of Esther: Vashti deposed and Esther crowned, Haman's plot, "for such a time as this", the king's
// sleepless night, Haman's fall, and the feast of Purim. God is never named in Esther, but his
// hand is everywhere.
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
  const BOOK = 'Esther';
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
    cw_est_queen: [
      { word: 'AHASUERUS', clue: 'The king of Persia', row: 2, col: 0, dir: 'across' },
      { word: 'VASHTI', clue: 'The queen who refused to come', row: 6, col: 5, dir: 'across' },
      { word: 'HADASSAH', clue: 'Esther’s Hebrew name', row: 1, col: 2, dir: 'down' },
      { word: 'MORDECAI', clue: 'Esther’s cousin who raised her', row: 0, col: 6, dir: 'down' },
      { word: 'HAMAN', clue: 'He plotted to destroy the Jews', row: 6, col: 8, dir: 'down' },
      { word: 'PUR', clue: 'The lot Haman cast', row: 1, col: 4, dir: 'down' },
      { word: 'SACKCLOTH', clue: 'Mordecai put it on with ashes', row: 1, col: 0, dir: 'down' },
      { word: 'PERISH', clue: 'If I ___, I ___', row: 4, col: 5, dir: 'across' }
    ],
    cw_est_reversal: [
      { word: 'SCEPTRE', clue: 'The king held out the golden one to Esther', row: 4, col: 5, dir: 'down' },
      { word: 'BANQUET', clue: 'Esther invited the king and Haman to one', row: 10, col: 0, dir: 'across' },
      { word: 'GALLOWS', clue: 'Haman built them fifty cubits high', row: 0, col: 7, dir: 'down' },
      { word: 'SLEEP', clue: 'On that night could not the king ___', row: 2, col: 6, dir: 'across' },
      { word: 'HONOUR', clue: 'The man whom the king delighteth to ___', row: 8, col: 2, dir: 'down' },
      { word: 'RING', clue: 'The king gave it to Mordecai', row: 3, col: 0, dir: 'down' },
      { word: 'PURIM', clue: 'The feast that remembers the reversal', row: 12, col: 1, dir: 'across' },
      { word: 'GLADNESS', clue: 'The Jews had light, and ___, and joy', row: 6, col: 0, dir: 'across' }
    ]
  };

  STORY_ARCS.push(

    // ------------------------------------------------------------ Esther 1-4
    {
      id: 'est-queen',
      title: 'For Such a Time as This',
      range: 'Esther 1–4',
      color: 'brass',
      beats: [
        read('est1-read', 1, null, 'Read Esther 1 — Vashti refuses the king',
          'King Ahasuerus of Persia throws a half-year display of wealth and then a week-long feast. On the seventh day, merry with wine, he orders Queen Vashti to appear so the guests can see her beauty. She refuses. His advisers fear that every wife in the empire will follow her example, so Vashti is removed. It is a story of a powerful man’s pride, and it sets the stage.',
          'Esther never mentions God, yet he is at work. Where might God be working in a situation that looks only human?'),
        play('est1-game', 'wordsearch', 'Play: word search', words('The king’s feast', ['AHASUERUS', 'SHUSHAN', 'FEAST', 'WINE', 'VASHTI', 'CROWN', 'MEMUCAN', 'DECREE'])),
        read('est2-read', 2, null, 'Read Esther 2 — Esther becomes queen',
          'Young women are gathered for the king, among them Hadassah, also called Esther, an orphan raised by her cousin Mordecai. She keeps her Jewish identity secret, wins favor with everyone, and the king makes her queen. Meanwhile Mordecai overhears two officials plotting to kill the king, tells Esther, and the plot is stopped. It is written in the royal records, and then forgotten.',
          'What good deed of yours has gone unnoticed? How does Mordecai’s story encourage you?'),
        play('est2-game', 'unscramble', 'Play: unscramble', { scrambleWords: ['ESTHER', 'HADASSAH', 'MORDECAI', 'ORPHAN', 'FAVOUR', 'QUEEN', 'BIGTHAN', 'CHRONICLES'] }),
        read('est3-read', 3, null, 'Read Esther 3 — Haman’s plot',
          'The king promotes Haman, and everyone bows to him, except Mordecai. Furious, Haman decides to destroy not just Mordecai but all his people. He casts lots, called Pur, to choose the date, and convinces the king to sign a decree to wipe out the Jews in every province. Then “the king and Haman sat down to drink; but the city Shushan was perplexed.”',
          'What does Haman’s rage show about how wounded pride can grow into hatred?'),
        read('est4-read', 4, null, 'Read Esther 4 — for such a time as this',
          'Mordecai puts on sackcloth and asks Esther to plead with the king. But approaching him uninvited could mean death. Mordecai replies that deliverance will come from somewhere, “and who knoweth whether thou art come to the kingdom for such a time as this?” Esther asks all the Jews to fast for three days and decides: “so will I go in unto the king... and if I perish, I perish.”',
          'Where has God placed you “for such a time as this”?'),
        play('est4-game', 'fillblank', 'Play: fill in the blank'),
        summary('est-queen-summary', 'Esther 1-4: The Big Picture',
          'In the Persian court, King Ahasuerus deposes Queen Vashti for refusing to be displayed at his feast. Esther, a Jewish orphan raised by her cousin Mordecai, is chosen as the new queen, keeping her identity secret. Mordecai saves the king’s life by exposing a plot, but goes unrewarded. When Mordecai refuses to bow to the proud Haman, Haman arranges a royal decree to annihilate all the Jews. Mordecai urges Esther to intercede, and after three days of fasting she resolves to risk her life.',
          'God’s name never appears in Esther, yet the timing of every event shows his hidden care. Esther had to decide whether to risk everything for her people.',
          'What would courage look like for you in the place where God has put you?'),
        play('est-queen-finale', 'crossword', 'Finale: crossword — for such a time as this', { crossword: CW.cw_est_queen })
      ]
    },

    // ------------------------------------------------------------ Esther 5-10
    {
      id: 'est-reversal',
      title: 'The Great Reversal',
      range: 'Esther 5–10',
      color: 'game',
      beats: [
        read('est5-read', 5, null, 'Read Esther 5 — Esther’s banquet, and Haman’s gallows',
          'Esther goes to the king in her royal robes, and he holds out his golden sceptre to her. Instead of asking immediately, she invites the king and Haman to a banquet, and then to a second one. Haman goes home proud, but seeing Mordecai still won’t bow ruins it all for him. His wife suggests building a gallows fifty cubits high for Mordecai, and he likes the idea.',
          'Why do you think Esther waited instead of asking right away?'),
        read('est6-read', 6, null, 'Read Esther 6 — the king’s sleepless night',
          'That night “could not the king sleep,” so he has the royal records read to him and learns Mordecai was never rewarded for saving his life. Just then Haman arrives to ask to hang Mordecai. The king asks Haman, “What shall be done unto the man whom the king delighteth to honour?” Haman, thinking it is himself, describes a royal parade, and must then lead Mordecai through the city himself.',
          'Where have you seen God’s timing turn a situation completely around?'),
        play('est6-game', 'wordsearch', 'Play: word search', words('A sleepless night', ['SLEEP', 'RECORDS', 'MORDECAI', 'HONOUR', 'APPAREL', 'HORSE', 'CROWN', 'PROCLAIMED'])),
        read('est7-read', 7, null, 'Read Esther 7 — Haman exposed',
          'At the second banquet the king again asks Esther her request. She reveals she is Jewish and pleads for her life and her people’s: “we are sold, I and my people, to be destroyed.” The king demands who would do this. “The adversary and enemy is this wicked Haman.” Haman is hanged on the very gallows he built for Mordecai.',
          'What does Esther’s courage to speak up teach you about using your voice for others?'),
        play('est7-game', 'versebuilder', 'Play: rebuild the verse'),
        read('est8-read', 8, null, 'Read Esther 8 — a new decree',
          'The king gives Haman’s house to Esther, and Mordecai receives the king’s ring. But a Persian law cannot be revoked, so Esther pleads again with tears. A new decree is written allowing the Jews to defend themselves, sent by swift horses to every province. Mordecai goes out in royal clothing, and “the Jews had light, and gladness, and joy, and honour.”',
          'Where do you need to keep pleading for others even after a first victory?'),
        read('est9-read', 9, null, 'Read Esther 9 — the feast of Purim',
          'On the day their enemies hoped to destroy them, the Jews defend themselves and prevail: “the contrary,” the reversal, happened. They rest the next day with feasting and gladness, sending gifts to one another and to the poor. Mordecai and Esther establish the feast of Purim, named after Haman’s lots, to remember how sorrow was turned to joy and mourning into a good day.',
          'How do you remember and celebrate the times God has turned your sorrow into joy?'),
        play('est9-game', 'unscramble', 'Play: unscramble', { scrambleWords: ['PURIM', 'PUR', 'LOTS', 'REVERSAL', 'GLADNESS', 'FEASTING', 'PORTIONS', 'POOR'] }),
        read('est10-read', 10, null, 'Read Esther 10 — Mordecai the great',
          'The book closes with Mordecai, now second only to the king, “great among the Jews, and accepted of the multitude of his brethren, seeking the wealth of his people, and speaking peace to all his seed.” The once-forgotten cousin who refused to bow now uses his power for the good of his people.',
          'How could you use whatever influence you have to seek the good of others and speak peace?'),
        summary('est-reversal-summary', 'Esther 5-10: The Big Picture',
          'Esther approaches the king uninvited and finds favor, then invites him and Haman to two banquets. Between them, the king cannot sleep, reads the royal records, and discovers Mordecai was never rewarded; Haman is forced to honor the man he planned to hang. At the second banquet Esther reveals Haman’s plot, and Haman is hanged on his own gallows. A new decree lets the Jews defend themselves, and they prevail. Sorrow becomes joy, and the feast of Purim is established. Mordecai rises to greatness.',
          'Esther is full of reversals: the proud brought low and the humble lifted up. God’s name is hidden, but his hand is unmistakable.',
          'Looking at Esther, where can you trust God is working behind the scenes in your life right now?'),
        play('est-reversal-finale', 'crossword', 'Finale: crossword — the great reversal', { crossword: CW.cw_est_reversal })
      ]
    }

  );
})();
