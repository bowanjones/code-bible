// js/arcs/61-2-peter.js
// Story arcs for the book of 2 Peter: Grow in grace, the sure word of prophecy, warnings about false teachers, and the promise of
// the Lord's coming.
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
  const BOOK = '2 Peter';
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
    cw_2pe_grow: [
      { word: 'DIVINE', clue: 'His ___ power hath given us all things', row: 5, col: 12, dir: 'down' },
      { word: 'VIRTUE', clue: 'Add to your faith ___', row: 10, col: 7, dir: 'across' },
      { word: 'CHARITY', clue: 'To brotherly kindness ___', row: 0, col: 5, dir: 'down' },
      { word: 'MAJESTY', clue: 'We were eyewitnesses of his ___', row: 1, col: 9, dir: 'down' },
      { word: 'MOVED', clue: 'Holy men spake as they were ___ by the Holy Ghost', row: 4, col: 7, dir: 'down' },
      { word: 'THOUSAND', clue: 'One day is as a ___ years', row: 5, col: 5, dir: 'across' },
      { word: 'PERISH', clue: 'Not willing that any should ___', row: 1, col: 0, dir: 'across' },
      { word: 'GROW', clue: '___ in grace', row: 0, col: 2, dir: 'down' }
    ]
  };

  STORY_ARCS.push(

    // ------------------------------------------------------------ 2 Peter 1-3
    {
      id: '2pe-grow',
      title: 'Grow in Grace',
      range: '2 Peter 1–3',
      color: 'brass',
      beats: [
        read('2pe1-read', 1, null, 'Read 2 Peter 1 — add to your faith',
          'God’s divine power “hath given unto us all things that pertain unto life and godliness.” So “add to your faith virtue; and to virtue knowledge,” then self-control, patience, godliness, brotherly kindness, and charity. Peter knows he will soon die. He was an eyewitness of Jesus’ majesty on the mountain, and “holy men of God spake as they were moved by the Holy Ghost.”',
          'Which quality from Peter’s list do you most want to add to your faith?'),
        play('2pe1-game', 'fillblank', 'Play: fill in the blank'),
        read('2pe2-read', 2, null, 'Read 2 Peter 2 — false teachers',
          'Just as false prophets arose in Israel, false teachers will come with “damnable heresies,” greed, and deceptive words, promising freedom while they are slaves of corruption. But God knows how to rescue the godly, as he did Noah and Lot. “The Lord knoweth how to deliver the godly out of temptations.”',
          'How can you recognize teaching that leads people away from Jesus?'),
        read('2pe3-read', 3, null, 'Read 2 Peter 3 — not willing that any should perish',
          'Scoffers ask, “Where is the promise of his coming?” But “one day is with the Lord as a thousand years.” “The Lord is not slack concerning his promise... but is longsuffering to us-ward, not willing that any should perish, but that all should come to repentance.” We look for “new heavens and a new earth.” “But grow in grace, and in the knowledge of our Lord and Saviour Jesus Christ.”',
          'How does God’s patience change how you see the waiting?'),
        play('2pe3-game', 'versebuilder', 'Play: rebuild the verse'),
        summary('2pe-grow-summary', '2 Peter 1-3: The Big Picture',
          'Peter writes his final letter knowing his death is near. God has given us everything we need for godliness, so we should add virtue, knowledge, self-control, endurance, godliness, kindness, and love to our faith. Peter was an eyewitness of Jesus’ glory, and Scripture came from God through the Spirit. He warns of false teachers who are greedy and immoral, but God knows how to rescue the godly. When scoffers mock the promise of Jesus’ return, Peter answers that God is patient, wanting all to repent.',
          'God’s timing is not slowness but patience. Every day the Lord waits is another day of mercy for someone to come home to him.',
          'Looking back over 2 Peter, how can you grow in grace while you wait for Jesus?'),
        play('2pe-grow-finale', 'crossword', 'Finale: crossword — true', { crossword: CW.cw_2pe_grow })
      ]
    }

  );
})();
