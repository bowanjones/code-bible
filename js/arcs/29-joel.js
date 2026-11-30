// js/arcs/29-joel.js
// Story arcs for the book of Joel: Locusts, the day of the LORD, the call to return, and the outpouring of the Spirit.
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
  const BOOK = 'Joel';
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
    cw_jl_locusts: [
      { word: 'LOCUST', clue: 'What the palmerworm left, it ate', row: 2, col: 5, dir: 'down' },
      { word: 'FAST', clue: 'Sanctify ye a ___', row: 0, col: 9, dir: 'down' },
      { word: 'REND', clue: '___ your heart, and not your garments', row: 8, col: 1, dir: 'across' },
      { word: 'GRACIOUS', clue: 'For he is ___ and merciful', row: 3, col: 0, dir: 'across' },
      { word: 'RESTORE', clue: 'I will ___ the years', row: 1, col: 7, dir: 'down' },
      { word: 'SPIRIT', clue: 'I will pour out my ___ upon all flesh', row: 0, col: 1, dir: 'down' },
      { word: 'DREAMS', clue: 'Your old men shall dream ___', row: 1, col: 6, dir: 'across' },
      { word: 'DECISION', clue: 'Multitudes in the valley of ___', row: 1, col: 3, dir: 'down' }
    ]
  };

  STORY_ARCS.push(

    // ------------------------------------------------------------ Joel 1-3
    {
      id: 'jl-locusts',
      title: 'I Will Restore the Years',
      range: 'Joel 1–3',
      color: 'brass',
      beats: [
        read('jl1-read', 1, null, 'Read Joel 1 — the locust plague',
          '“Hear this, ye old men... Hath this been in your days?” A plague of locusts has swept the land in waves, stripping vines and fig trees bare. The offerings stop because there is no grain or wine. Joel calls the priests to put on sackcloth, proclaim a fast, and “cry unto the LORD.” “Alas for the day! for the day of the LORD is at hand.”',
          'What disasters have made you stop and cry out to God?'),
        play('jl1-game', 'wordsearch', 'Play: word search', words('The locusts', ['PALMERWORM', 'LOCUST', 'CANKERWORM', 'CATERPILLER', 'VINE', 'FIG', 'SACKCLOTH', 'FAST'])),
        read('jl2-read', 2, null, 'Read Joel 2 — rend your heart',
          'The locusts become a picture of a coming army on the day of the LORD. “Therefore also now, saith the LORD, turn ye even to me with all your heart.” “And rend your heart, and not your garments.” God promises to restore “the years that the locust hath eaten.” Then: “I will pour out my spirit upon all flesh; and your sons and your daughters shall prophesy.” Peter quotes this at Pentecost.',
          'What would it look like to rend your heart, not just your garments?'),
        play('jl2-game', 'fillblank', 'Play: fill in the blank'),
        read('jl3-read', 3, null, 'Read Joel 3 — the valley of decision',
          'God gathers the nations to the valley of Jehoshaphat to judge them for scattering his people. “Beat your plowshares into swords,” he dares them. “Multitudes, multitudes in the valley of decision.” But “the LORD will be the hope of his people.” Mountains will drip with sweet wine, and a fountain will flow from God’s house. “The LORD dwelleth in Zion.”',
          'What decision about God is in front of you right now?'),
        play('jl3-game', 'versebuilder', 'Play: rebuild the verse'),
        summary('jl-locusts-summary', 'Joel 1-3: The Big Picture',
          'A devastating locust plague strips Judah bare, and Joel calls everyone, from elders to priests, to fast and cry out to God. He sees in the locusts a warning of the great day of the LORD. Even now, God says, return with all your heart; rend your heart, not your clothes, for God is gracious. He promises to restore the years the locusts have eaten and pour out his Spirit on all people. Finally, the nations gather in the valley of decision, but the LORD will be his people’s refuge.',
          'On the day of Pentecost, Peter stood up and said, this is what Joel spoke about. The Spirit Joel promised is now given to all who call on the Lord.',
          'What “years the locust has eaten” would you ask God to restore?'),
        play('jl-locusts-finale', 'crossword', 'Finale: crossword — true', { crossword: CW.cw_jl_locusts })
      ]
    }

  );
})();
