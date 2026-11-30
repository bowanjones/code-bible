// js/arcs/28-hosea.js
// Story arcs for the book of Hosea: Hosea marries Gomer as a living parable of God’s faithful love for unfaithful Israel.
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
  const BOOK = 'Hosea';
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
    cw_ho_gomer: [
      { word: 'GOMER', clue: 'Hosea’s wife', row: 3, col: 0, dir: 'across' },
      { word: 'LOAMMI', clue: 'Not my people', row: 6, col: 5, dir: 'down' },
      { word: 'ACHOR', clue: 'A valley made a door of hope', row: 0, col: 1, dir: 'down' },
      { word: 'BETROTH', clue: 'I will ___ thee unto me for ever', row: 2, col: 3, dir: 'down' },
      { word: 'SILVER', clue: 'Hosea paid fifteen pieces of it', row: 2, col: 9, dir: 'down' },
      { word: 'KNOWLEDGE', clue: 'Destroyed for lack of ___', row: 6, col: 1, dir: 'across' },
      { word: 'DEW', clue: 'Your goodness is as the early ___', row: 6, col: 7, dir: 'down' },
      { word: 'CAKE', clue: 'Ephraim is a ___ not turned', row: 3, col: 6, dir: 'down' }
    ],
    cw_ho_love: [
      { word: 'WHIRLWIND', clue: 'They sow the wind and reap the ___', row: 4, col: 4, dir: 'across' },
      { word: 'GRAPES', clue: 'I found Israel like ___ in the wilderness', row: 2, col: 1, dir: 'across' },
      { word: 'FALLOW', clue: 'Break up your ___ ground', row: 2, col: 8, dir: 'down' },
      { word: 'CORDS', clue: 'I drew them with ___ of a man', row: 0, col: 2, dir: 'down' },
      { word: 'EPHRAIM', clue: 'How shall I give thee up, ___?', row: 2, col: 5, dir: 'down' },
      { word: 'JACOB', clue: 'He wept and made supplication unto the angel', row: 0, col: 0, dir: 'across' },
      { word: 'DEATH', clue: 'O ___, I will be thy plagues', row: 4, col: 12, dir: 'down' },
      { word: 'LILY', clue: 'He shall grow as the ___', row: 3, col: 10, dir: 'down' }
    ]
  };

  STORY_ARCS.push(

    // ------------------------------------------------------------ Hosea 1-7
    {
      id: 'ho-gomer',
      title: 'Love an Unfaithful Bride',
      range: 'Hosea 1–7',
      color: 'brass',
      beats: [
        read('ho1-read', 1, null, 'Read Hosea 1 — Hosea marries Gomer',
          'God tells Hosea to marry Gomer, a woman who will be unfaithful, as a picture of Israel’s unfaithfulness to God. Their children receive sad names: Jezreel, Lo-ruhamah (meaning not pitied), and Lo-ammi (meaning not my people). Yet God promises, “in the place where it was said unto them, Ye are not my people, there it shall be said unto them, Ye are the sons of the living God.”',
          'What does it mean to you that God turns “not my people” into “my people”?'),
        read('ho2-read', 2, null, 'Read Hosea 2 — a door of hope',
          'Israel chased lovers, thinking they gave her grain and wine, not knowing that God gave them. God will block her path, but then: “I will allure her, and bring her into the wilderness, and speak comfortably unto her.” He will make “the valley of Achor for a door of hope.” “I will betroth thee unto me for ever... in lovingkindness, and in mercies.”',
          'Where might God be turning a “valley of trouble” into a door of hope for you?'),
        play('ho2-game', 'wordsearch', 'Play: word search', words('Door of hope', ['ALLURE', 'WILDERNESS', 'ACHOR', 'DOOR', 'HOPE', 'BETROTH', 'ISHI', 'MERCIES'])),
        read('ho3-read', 3, null, 'Read Hosea 3 — buying her back',
          'God tells Hosea, “Go yet, love a woman beloved of her friend, yet an adulteress, according to the love of the LORD toward the children of Israel.” Hosea buys Gomer back for fifteen pieces of silver and some barley. So Israel will one day “return, and seek the LORD their God, and David their king.”',
          'How does Hosea buying Gomer back picture what God has done for you?'),
        read('ho4-read', 4, null, 'Read Hosea 4 — lack of knowledge',
          '“There is no truth, nor mercy, nor knowledge of God in the land.” Swearing, lying, killing, stealing, and adultery spread. “My people are destroyed for lack of knowledge.” The priests have rejected knowledge, so God rejects them. The people ask advice from pieces of wood.',
          'What does it mean to be “destroyed for lack of knowledge”?'),
        read('ho5-read', 5, null, 'Read Hosea 5 — till they acknowledge their offence',
          'Priests, people, and king are all caught in a snare. When Ephraim sees its sickness, it runs to Assyria for help instead of God. God says, “I will go and return to my place, till they acknowledge their offence, and seek my face: in their affliction they will seek me early.”',
          'Why do people often seek God only in affliction?'),
        read('ho6-read', 6, null, 'Read Hosea 6 — mercy, not sacrifice',
          '“Come, and let us return unto the LORD: for he hath torn, and he will heal us.” But Israel’s goodness is “as a morning cloud, and as the early dew it goeth away.” God says: “For I desired mercy, and not sacrifice; and the knowledge of God more than burnt offerings.” Jesus quoted this twice.',
          'Is your love for God steady, or more like the morning dew?'),
        play('ho6-game', 'fillblank', 'Play: fill in the blank'),
        read('ho7-read', 7, null, 'Read Hosea 7 — a cake not turned',
          'Israel is like a hot oven of passion and intrigue. “Ephraim is a cake not turned,” burned on one side, raw on the other. Like a “silly dove without heart,” they fly to Egypt and Assyria. “They return, but not to the most High.”',
          'Where is your faith half-baked, like a cake not turned?'),
        play('ho7-game', 'unscramble', 'Play: unscramble', { scrambleWords: ['OVEN', 'BAKER', 'CAKE', 'TURNED', 'DOVE', 'EGYPT', 'ASSYRIA', 'BOW'] }),
        summary('ho-gomer-summary', 'Hosea 1-7: The Big Picture',
          'God tells the prophet Hosea to marry Gomer, knowing she will be unfaithful, so his marriage becomes a living picture of God’s relationship with Israel. Their children’s names announce judgment, but God promises to reverse them. He will lead his wandering bride into the wilderness, speak tenderly, and make the valley of trouble a door of hope. Hosea buys Gomer back. Yet Israel lacks knowledge of God, runs to Assyria and Egypt, and its love vanishes like morning dew. God desires mercy, not empty sacrifice.',
          'Hosea shows that God’s love is not just a feeling but a faithful commitment that pursues and buys back an unfaithful people. That is the heart of the gospel.',
          'How have you experienced God pursuing you when you wandered?'),
        play('ho-gomer-finale', 'crossword', 'Finale: crossword — love an unfaithful bride', { crossword: CW.cw_ho_gomer })
      ]
    },

    // ------------------------------------------------------------ Hosea 8-14
    {
      id: 'ho-love',
      title: 'I Will Love Them Freely',
      range: 'Hosea 8–14',
      color: 'brass',
      beats: [
        read('ho8-read', 8, null, 'Read Hosea 8 — sow the wind',
          'Israel has set up kings and idols without God. “For they have sown the wind, and they shall reap the whirlwind.” They made a calf in Samaria, hired lovers among the nations, and built many altars. “I have written to him the great things of my law, but they were counted as a strange thing.”',
          'What does it mean to “sow the wind and reap the whirlwind”?'),
        read('ho9-read', 9, null, 'Read Hosea 9 — the days of punishment',
          'Israel will not stay in the LORD’s land; they will go back to “Egypt” and eat unclean food in Assyria. Their joy at harvest festivals will end. “The prophet is a fool, the spiritual man is mad,” they say. God once found Israel “like grapes in the wilderness,” but now they have become wanderers among the nations.',
          'How can past closeness with God turn into wandering?'),
        read('ho10-read', 10, null, 'Read Hosea 10 — break up your fallow ground',
          'Israel was a luxuriant vine, but the more fruit it had, the more altars it built. “Sow to yourselves in righteousness, reap in mercy; break up your fallow ground: for it is time to seek the LORD, till he come and rain righteousness upon you.”',
          'What would it look like to sow righteousness this week?'),
        play('ho10-game', 'wordsearch', 'Play: word search', words('Sow in righteousness', ['VINE', 'ALTARS', 'CALF', 'HEIFER', 'SOW', 'REAP', 'FALLOW', 'RIGHTEOUSNESS'])),
        read('ho11-read', 11, null, 'Read Hosea 11 — how shall I give thee up?',
          '“When Israel was a child, then I loved him, and called my son out of Egypt.” “I taught Ephraim also to go, taking them by their arms... I drew them with cords of a man, with bands of love.” Then God’s heart breaks: “How shall I give thee up, Ephraim?... mine heart is turned within me, my repentings are kindled together.”',
          'What does this chapter reveal about the tenderness of God’s heart?'),
        play('ho11-game', 'versebuilder', 'Play: rebuild the verse'),
        read('ho12-read', 12, null, 'Read Hosea 12 — turn thou to thy God',
          'Ephraim feeds on wind and makes deals with Assyria and Egypt. Hosea recalls Jacob, who wrestled with the angel, wept, and sought favor. “Therefore turn thou to thy God: keep mercy and judgment, and wait on thy God continually.” But Ephraim says, “I am become rich.”',
          'How does being comfortable make it harder to turn to God?'),
        read('ho13-read', 13, null, 'Read Hosea 13 — O death, I will be thy plagues',
          'Ephraim once spoke with trembling, but fell into Baal worship. Their idols will vanish like morning cloud, chaff, and smoke. Yet God promises: “I will ransom them from the power of the grave; I will redeem them from death: O death, I will be thy plagues; O grave, I will be thy destruction.” Paul echoes this in 1 Corinthians 15.',
          'How does God’s promise to defeat death bring you hope?'),
        read('ho14-read', 14, null, 'Read Hosea 14 — I will heal their backsliding',
          '“O Israel, return unto the LORD thy God.” “Take with you words, and turn to the LORD.” God answers: “I will heal their backsliding, I will love them freely: for mine anger is turned away from him. I will be as the dew unto Israel: he shall grow as the lily.” “The ways of the LORD are right, and the just shall walk in them.”',
          'What words would you take with you to return to the Lord today?'),
        play('ho14-game', 'fillblank', 'Play: fill in the blank'),
        summary('ho-love-summary', 'Hosea 8-14: The Big Picture',
          'Israel sows the wind and will reap the whirlwind, having made kings and idols without God. Their joy will end in exile. Hosea calls them to break up fallow ground and seek the LORD. Then God opens his heart: he loved Israel like a child, taught him to walk, drew him with bands of love, and cannot give him up. He promises to ransom his people from death itself. The book ends with God’s invitation to return and his promise to heal their backsliding and love them freely.',
          'Hosea 11 and 14 are among the most tender words God speaks in all of Scripture. Behind every warning is a Father who cannot let his child go.',
          'Looking back over Hosea, what has most moved you about God’s love?'),
        play('ho-love-finale', 'crossword', 'Finale: crossword — true', { crossword: CW.cw_ho_love })
      ]
    }

  );
})();
