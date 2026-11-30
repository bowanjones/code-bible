// js/arcs/44-acts.js
// Story arcs for the book of Acts: The Spirit comes at Pentecost and the good news spreads from Jerusalem to Judea, Samaria,
// and the ends of the earth: Peter, Stephen, Philip, Saul's conversion, Paul's journeys, and Rome.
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
  const BOOK = 'Acts';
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
    cw_ac_spirit: [
      { word: 'THEOPHILUS', clue: 'The former treatise was written to him', row: 4, col: 0, dir: 'across' },
      { word: 'POWER', clue: 'Ye shall receive ___', row: 2, col: 8, dir: 'across' },
      { word: 'WITNESSES', clue: 'Ye shall be ___ unto me', row: 2, col: 0, dir: 'down' },
      { word: 'MATTHIAS', clue: 'He was numbered with the eleven', row: 0, col: 5, dir: 'down' },
      { word: 'PENTECOST', clue: 'When the day of ___ was fully come', row: 3, col: 2, dir: 'down' },
      { word: 'WIND', clue: 'A sound as of a rushing mighty ___', row: 6, col: 7, dir: 'across' },
      { word: 'FIRE', clue: 'Cloven tongues like as of ___', row: 0, col: 12, dir: 'down' },
      { word: 'THOUSAND', clue: 'About three ___ souls were added', row: 0, col: 9, dir: 'down' }
    ],
    cw_ac_church: [
      { word: 'BEAUTIFUL', clue: 'The gate where the lame man sat', row: 3, col: 0, dir: 'across' },
      { word: 'SILVER', clue: '___ and gold have I none', row: 2, col: 5, dir: 'down' },
      { word: 'WALK', clue: 'Rise up and ___', row: 1, col: 8, dir: 'down' },
      { word: 'NAME', clue: 'None other ___ under heaven', row: 1, col: 1, dir: 'across' },
      { word: 'BOLDNESS', clue: 'They spake the word of God with ___', row: 3, col: 0, dir: 'down' },
      { word: 'SAPPHIRA', clue: 'Wife of Ananias', row: 9, col: 0, dir: 'across' },
      { word: 'SHADOW', clue: 'Peter’s ___ might overshadow them', row: 7, col: 7, dir: 'down' },
      { word: 'GAMALIEL', clue: 'A doctor of the law, had in reputation', row: 0, col: 2, dir: 'down' }
    ],
    cw_ac_stephen: [
      { word: 'WIDOWS', clue: 'They were neglected in the daily ministration', row: 1, col: 1, dir: 'across' },
      { word: 'SEVEN', clue: 'Men of honest report chosen', row: 0, col: 9, dir: 'down' },
      { word: 'STEPHEN', clue: 'Full of faith and power', row: 1, col: 6, dir: 'down' },
      { word: 'ANGEL', clue: 'His face as it had been the face of an ___', row: 4, col: 8, dir: 'down' },
      { word: 'STANDING', clue: 'The Son of man ___ on the right hand of God', row: 3, col: 2, dir: 'down' },
      { word: 'SAUL', clue: 'The witnesses laid their clothes at his feet', row: 0, col: 9, dir: 'across' },
      { word: 'PHILIP', clue: 'He preached Christ in Samaria', row: 8, col: 0, dir: 'across' },
      { word: 'ETHIOPIAN', clue: 'A eunuch reading Isaiah in his chariot', row: 4, col: 1, dir: 'across' }
    ],
    cw_ac_saul: [
      { word: 'DAMASCUS', clue: 'Saul was going there to bind believers', row: 0, col: 4, dir: 'down' },
      { word: 'PERSECUTEST', clue: 'Saul, Saul, why ___ thou me?', row: 4, col: 1, dir: 'across' },
      { word: 'VESSEL', clue: 'He is a chosen ___ unto me', row: 2, col: 10, dir: 'down' },
      { word: 'SCALES', clue: 'There fell from his eyes as it had been ___', row: 7, col: 7, dir: 'across' },
      { word: 'CORNELIUS', clue: 'A centurion of the Italian band', row: 0, col: 2, dir: 'down' },
      { word: 'SHEET', clue: 'Peter saw it let down from heaven', row: 7, col: 12, dir: 'down' },
      { word: 'ANTIOCH', clue: 'Disciples were called Christians first there', row: 2, col: 8, dir: 'down' },
      { word: 'RHODA', clue: 'She opened not the gate for gladness', row: 1, col: 0, dir: 'across' }
    ],
    cw_ac_journey1: [
      { word: 'BARNABAS', clue: 'Separated with Saul for the work', row: 3, col: 1, dir: 'down' },
      { word: 'CYPRUS', clue: 'First stop of the journey', row: 10, col: 5, dir: 'across' },
      { word: 'PAUL', clue: 'Saul, who also is called ___', row: 9, col: 0, dir: 'across' },
      { word: 'GENTILES', clue: 'I have set thee to be a light of the ___', row: 3, col: 10, dir: 'down' },
      { word: 'LYSTRA', clue: 'Paul was stoned there', row: 0, col: 6, dir: 'down' },
      { word: 'JUPITER', clue: 'They called Barnabas this', row: 2, col: 8, dir: 'down' },
      { word: 'TRIBULATION', clue: 'Through much ___ enter the kingdom', row: 5, col: 0, dir: 'across' },
      { word: 'GRACE', clue: 'Through the ___ of the Lord Jesus we shall be saved', row: 7, col: 4, dir: 'across' }
    ],
    cw_ac_journey2: [
      { word: 'TIMOTHY', clue: 'His mother was a believing Jewess', row: 10, col: 3, dir: 'across' },
      { word: 'MACEDONIA', clue: 'Come over into ___, and help us', row: 3, col: 3, dir: 'across' },
      { word: 'LYDIA', clue: 'A seller of purple', row: 5, col: 1, dir: 'across' },
      { word: 'MIDNIGHT', clue: 'At ___ Paul and Silas prayed', row: 3, col: 3, dir: 'down' },
      { word: 'JAILER', clue: 'What must I do to be saved?', row: 2, col: 11, dir: 'down' },
      { word: 'BEREA', clue: 'They searched the scriptures daily', row: 0, col: 6, dir: 'down' },
      { word: 'UNKNOWN', clue: 'To the ___ god', row: 2, col: 9, dir: 'down' },
      { word: 'AQUILA', clue: 'A tentmaker, husband of Priscilla', row: 7, col: 0, dir: 'across' }
    ],
    cw_ac_journey3: [
      { word: 'EPHESUS', clue: 'Paul taught there two years', row: 5, col: 4, dir: 'down' },
      { word: 'BOOKS', clue: 'Magicians burned them', row: 3, col: 9, dir: 'across' },
      { word: 'DIANA', clue: 'Great is ___ of the Ephesians', row: 4, col: 7, dir: 'down' },
      { word: 'DEMETRIUS', clue: 'A silversmith who made shrines', row: 5, col: 1, dir: 'across' },
      { word: 'EUTYCHUS', clue: 'He fell from the third loft', row: 5, col: 2, dir: 'down' },
      { word: 'COURSE', clue: 'That I might finish my ___ with joy', row: 11, col: 0, dir: 'across' },
      { word: 'GIVE', clue: 'More blessed to ___ than to receive', row: 1, col: 9, dir: 'across' },
      { word: 'AGABUS', clue: 'He bound his own hands with Paul’s girdle', row: 0, col: 9, dir: 'down' }
    ],
    cw_ac_trials: [
      { word: 'STAIRS', clue: 'Paul spoke to the people from them', row: 0, col: 4, dir: 'down' },
      { word: 'ROMAN', clue: 'Paul was a ___ citizen', row: 2, col: 6, dir: 'down' },
      { word: 'CHEER', clue: 'Be of good ___, Paul', row: 4, col: 0, dir: 'across' },
      { word: 'FORTY', clue: 'Men who bound themselves to kill Paul', row: 6, col: 8, dir: 'across' },
      { word: 'FELIX', clue: 'He trembled at Paul’s words', row: 3, col: 2, dir: 'down' },
      { word: 'CAESAR', clue: 'I appeal unto ___', row: 1, col: 10, dir: 'down' },
      { word: 'AGRIPPA', clue: 'Almost thou persuadest me', row: 2, col: 4, dir: 'across' },
      { word: 'ALMOST', clue: '___ thou persuadest me to be a Christian', row: 0, col: 0, dir: 'across' }
    ],
    cw_ac_rome: [
      { word: 'EUROCLYDON', clue: 'A tempestuous wind', row: 6, col: 4, dir: 'across' },
      { word: 'ANCHORS', clue: 'They cast four out of the stern', row: 1, col: 6, dir: 'down' },
      { word: 'BELIEVE', clue: 'I ___ God, that it shall be even as it was told me', row: 9, col: 0, dir: 'across' },
      { word: 'MELITA', clue: 'The island where they landed (KJV name)', row: 7, col: 2, dir: 'down' },
      { word: 'VIPER', clue: 'It fastened on Paul’s hand', row: 9, col: 5, dir: 'down' },
      { word: 'PUBLIUS', clue: 'Chief man of the island', row: 3, col: 9, dir: 'down' },
      { word: 'ROME', clue: 'Paul preached there two years', row: 5, col: 12, dir: 'down' },
      { word: 'CONFIDENCE', clue: 'With all ___, no man forbidding him', row: 0, col: 4, dir: 'down' }
    ]
  };

  STORY_ARCS.push(

    // ------------------------------------------------------------ Acts 1-2
    {
      id: 'ac-spirit',
      title: 'Ye Shall Receive Power',
      range: 'Acts 1–2',
      color: 'brass',
      beats: [
        read('ac1-read', 1, null, 'Read Acts 1 — witnesses to the ends of the earth',
          'Luke continues his account to Theophilus. For forty days the risen Jesus teaches about the kingdom. He tells his disciples to wait for the Holy Ghost: “ye shall receive power... and ye shall be witnesses unto me both in Jerusalem, and in all Judaea, and in Samaria, and unto the uttermost part of the earth.” Then he is taken up into a cloud. Angels say he will come again the same way. Matthias replaces Judas.',
          'Where is your “Jerusalem,” the place God has put you to be his witness?'),
        play('ac1-game', 'fillblank', 'Play: fill in the blank'),
        read('ac2-read', 2, null, 'Read Acts 2 — Pentecost',
          'On the day of Pentecost, a sound like a mighty wind fills the house, and tongues like fire rest on each disciple. They speak in other languages, and Jews from every nation hear the wonderful works of God in their own tongue. Peter preaches that Jesus, whom they crucified, is Lord and Christ. “Repent, and be baptized.” About three thousand believe. They devote themselves to teaching, fellowship, breaking bread, and prayer.',
          'Which of the early church’s four practices do you most want to grow in?'),
        play('ac2-game', 'versebuilder', 'Play: rebuild the verse'),
        summary('ac-spirit-summary', 'Acts 1-2: The Big Picture',
          'Acts is Luke’s second volume, telling what Jesus continued to do through his Spirit and his church. After forty days with the risen Jesus, the disciples are promised power to be his witnesses from Jerusalem to the ends of the earth, and they watch him ascend. At Pentecost the Holy Spirit comes with wind and fire, the disciples speak in many languages, and Peter boldly preaches Christ crucified and risen. Three thousand repent and are baptized, and the first church is born, sharing life together.',
          'Acts 1:8 is the map of the whole book: Jerusalem, Judea, Samaria, and the ends of the earth. Watch the good news spread outward chapter by chapter.',
          'How has the good news reached you, and where might it go through you?'),
        play('ac-spirit-finale', 'crossword', 'Finale: crossword — ye shall receive power', { crossword: CW.cw_ac_spirit })
      ]
    },

    // ------------------------------------------------------------ Acts 3-5
    {
      id: 'ac-church',
      title: 'Such as I Have Give I Thee',
      range: 'Acts 3–5',
      color: 'brass',
      beats: [
        read('ac3-read', 3, null, 'Read Acts 3 — silver and gold have I none',
          'At the temple gate called Beautiful, a man lame from birth asks Peter and John for money. Peter says, “Silver and gold have I none; but such as I have give I thee: In the name of Jesus Christ of Nazareth rise up and walk.” The man leaps and praises God. Peter tells the crowd it was faith in Jesus’ name that healed him, and calls them to repent “that your sins may be blotted out.”',
          'What do you have that you could give someone in Jesus’ name?'),
        read('ac4-read', 4, null, 'Read Acts 4 — we cannot but speak',
          'Peter and John are arrested. Filled with the Spirit, Peter declares, “Neither is there salvation in any other: for there is none other name under heaven given among men, whereby we must be saved.” The leaders marvel that these unlearned men “had been with Jesus.” Ordered to stop, they answer, “we cannot but speak the things which we have seen and heard.” The believers pray for boldness and share everything.',
          'What gives people boldness to speak about Jesus?'),
        play('ac4-game', 'fillblank', 'Play: fill in the blank'),
        read('ac5-read', 5, null, 'Read Acts 5 — we ought to obey God',
          'Ananias and Sapphira lie about their gift and fall dead, and great fear comes on the church. The apostles heal many, even in Peter’s shadow. Arrested again, an angel frees them. “We ought to obey God rather than men.” Gamaliel advises caution: if this is of God, “ye cannot overthrow it.” Beaten, they leave “rejoicing that they were counted worthy to suffer shame for his name.”',
          'When is it right to obey God rather than people?'),
        play('ac5-game', 'wordsearch', 'Play: word search', words('The early church', ['BEAUTIFUL', 'LAME', 'SILVER', 'GOLD', 'BOLDNESS', 'ANANIAS', 'SAPPHIRA', 'GAMALIEL'])),
        summary('ac-church-summary', 'Acts 3-5: The Big Picture',
          'Peter and John heal a man lame from birth at the temple gate, giving him not money but healing in Jesus’ name. Peter preaches, and they are arrested, but boldly declare that salvation is found in no other name. Ordered to be silent, they say they cannot stop speaking of what they have seen. The believers pray for boldness and share their possessions. Ananias and Sapphira lie to the Spirit and die. The apostles are jailed, freed by an angel, beaten, and rejoice to suffer for Jesus’ name.',
          'The leaders noticed that Peter and John “had been with Jesus.” Time with Jesus turned ordinary fishermen into bold witnesses.',
          'What would people notice about you after time with Jesus?'),
        play('ac-church-finale', 'crossword', 'Finale: crossword — such as i have give i thee', { crossword: CW.cw_ac_church })
      ]
    },

    // ------------------------------------------------------------ Acts 6-8
    {
      id: 'ac-stephen',
      title: 'Scattered Abroad',
      range: 'Acts 6–8',
      color: 'brass',
      beats: [
        read('ac6-read', 6, null, 'Read Acts 6 — seven chosen to serve',
          'Greek-speaking widows are being overlooked in the daily food. The apostles ask the church to choose seven men “of honest report, full of the Holy Ghost and wisdom” to serve, so the apostles can give themselves to prayer and the word. Stephen, “full of faith and power,” does great wonders, and false witnesses accuse him of blasphemy. His face shines “as it had been the face of an angel.”',
          'Why does it matter that the church cared for overlooked widows?'),
        read('ac7-read', 7, null, 'Read Acts 7 — Stephen’s speech and death',
          'Stephen retells Israel’s story from Abraham through Moses to the temple, showing how Israel often resisted God’s messengers: “ye do always resist the Holy Ghost.” Furious, they stone him. Stephen sees “the Son of man standing on the right hand of God.” He prays, “Lord, lay not this sin to their charge,” and falls asleep. The witnesses lay their clothes at the feet of a young man named Saul.',
          'How does Stephen’s prayer for his killers echo Jesus?'),
        play('ac7-game', 'versebuilder', 'Play: rebuild the verse'),
        read('ac8-read', 8, null, 'Read Acts 8 — Philip and the Ethiopian',
          'Persecution scatters the believers, “Therefore they that were scattered abroad went every where preaching the word.” Philip preaches Christ in Samaria with great joy. Then an angel sends him to a desert road, where an Ethiopian official is reading Isaiah 53. Philip asks, “Understandest thou what thou readest?” and preaches Jesus to him. The Ethiopian is baptized and goes on his way rejoicing.',
          'How did God use scattering and hardship to spread the good news?'),
        play('ac8-game', 'unscramble', 'Play: unscramble', { scrambleWords: ['SCATTERED', 'SAMARIA', 'PHILIP', 'SIMON', 'DESERT', 'ETHIOPIAN', 'ESAIAS', 'BAPTIZED'] }),
        summary('ac-stephen-summary', 'Acts 6-8: The Big Picture',
          'As the church grows, seven Spirit-filled men are chosen to care for neglected widows, including Stephen and Philip. Stephen performs wonders and is falsely accused. He retells Israel’s history, showing how they resisted God’s messengers, and is stoned to death while seeing Jesus standing at God’s right hand and praying for his killers. A young man named Saul approves. Persecution scatters the believers, but they preach everywhere. Philip brings the gospel to Samaria and to an Ethiopian official reading Isaiah.',
          'The persecution meant to stop the church instead spread it beyond Jerusalem, just as Jesus said in Acts 1:8. God turns scattering into sowing.',
          'What hard thing in your life might God be using to spread his good news?'),
        play('ac-stephen-finale', 'crossword', 'Finale: crossword — scattered abroad', { crossword: CW.cw_ac_stephen })
      ]
    },

    // ------------------------------------------------------------ Acts 9-12
    {
      id: 'ac-saul',
      title: 'The Gospel for Every Nation',
      range: 'Acts 9–12',
      color: 'brass',
      beats: [
        read('ac9-read', 9, null, 'Read Acts 9 — the road to Damascus',
          'Saul, “breathing out threatenings and slaughter,” travels to Damascus to arrest believers. A light from heaven flashes, and a voice says, “Saul, Saul, why persecutest thou me?... I am Jesus.” Blinded, Saul is led into the city. God sends Ananias, who is afraid, but God says, “he is a chosen vessel unto me.” Scales fall from Saul’s eyes, and he immediately preaches that Jesus is the Son of God. Barnabas vouches for him.',
          'What does Saul’s conversion tell you about who God can change?'),
        play('ac9-game', 'fillblank', 'Play: fill in the blank'),
        read('ac10-read', 10, null, 'Read Acts 10 — Peter and Cornelius',
          'Cornelius, a Roman centurion who fears God, is told by an angel to send for Peter. Meanwhile Peter sees a sheet of unclean animals and hears, “What God hath cleansed, that call not thou common.” Peter goes to Cornelius’s house and says, “God is no respecter of persons.” While he preaches, the Holy Ghost falls on the Gentiles, and they are baptized.',
          'Who might you be tempted to call “common” that God has made clean?'),
        play('ac10-game', 'memorymatch', 'Play: memory match — what goes together', { pairs: [['Saul', 'Blinded near Damascus'], ['Ananias', 'Sent to lay hands on Saul'], ['Barnabas', 'Son of consolation'], ['Cornelius', 'A centurion who feared God'], ['Joppa', 'Where Peter saw the sheet'], ['Dorcas', 'Full of good works, raised'], ['Rhoda', 'Opened not the gate for gladness']] }),
        read('ac11-read', 11, null, 'Read Acts 11 — called Christians first in Antioch',
          'Peter explains to the Jerusalem church how the Spirit came on the Gentiles, and they glorify God: “Then hath God also to the Gentiles granted repentance unto life.” In Antioch, many Greeks believe. Barnabas, “a good man, and full of the Holy Ghost,” brings Saul to teach there, “And the disciples were called Christians first in Antioch.”',
          'What would it mean for people to call you a Christian because of what they see?'),
        read('ac12-read', 12, null, 'Read Acts 12 — Peter freed from prison',
          'Herod kills James and jails Peter, “but prayer was made without ceasing of the church unto God for him.” An angel wakes Peter, his chains fall off, and he walks out through the iron gate. He knocks at Mary’s house where the church is praying, and Rhoda is so glad she forgets to open the door. Proud Herod is struck down, “But the word of God grew and multiplied.”',
          'Why do you think the praying church was surprised when their prayer was answered?'),
        summary('ac-saul-summary', 'Acts 9-12: The Big Picture',
          'Saul, the persecutor, meets the risen Jesus on the road to Damascus and is blinded. Through Ananias he receives his sight and is baptized, and he begins preaching Jesus. Peter, through a vision and a visit to the Roman centurion Cornelius, learns that God shows no favoritism, and the Holy Spirit is poured out on Gentiles. The church in Antioch grows, and believers are first called Christians. When Herod kills James and imprisons Peter, the church prays, and an angel sets Peter free.',
          'In these chapters the church’s biggest enemy becomes its greatest missionary, and the door opens wide to the Gentiles. No one is beyond God’s reach.',
          'Who seems far from God that you could start praying for?'),
        play('ac-saul-finale', 'crossword', 'Finale: crossword — the gospel for every nation', { crossword: CW.cw_ac_saul })
      ]
    },

    // ------------------------------------------------------------ Acts 13-15
    {
      id: 'ac-journey1',
      title: 'A Light to the Gentiles',
      range: 'Acts 13–15',
      color: 'brass',
      beats: [
        read('ac13-read', 13, null, 'Read Acts 13 — separate me Barnabas and Saul',
          'While the church in Antioch worships and fasts, the Spirit says, “Separate me Barnabas and Saul for the work whereunto I have called them.” On Cyprus a sorcerer opposes them and is struck blind. Saul, now called Paul, preaches in Pisidian Antioch that through Jesus “is preached unto you the forgiveness of sins.” When Jews reject them, they turn to the Gentiles: “I have set thee to be a light of the Gentiles.”',
          'How do worship and prayer prepare us to hear God’s direction?'),
        read('ac14-read', 14, null, 'Read Acts 14 — through much tribulation',
          'In Iconium they face plots. In Lystra Paul heals a lame man, and the crowd thinks Paul and Barnabas are gods, Mercurius and Jupiter. They tear their clothes: “We also are men of like passions with you.” Then Paul is stoned and left for dead, but gets up and goes on. They strengthen the disciples: “we must through much tribulation enter into the kingdom of God.”',
          'What helps you keep going after you’ve been knocked down?'),
        play('ac14-game', 'wordsearch', 'Play: word search', words('First journey', ['CYPRUS', 'ELYMAS', 'PAPHOS', 'ICONIUM', 'LYSTRA', 'JUPITER', 'MERCURIUS', 'DERBE'])),
        read('ac15-read', 15, null, 'Read Acts 15 — the Jerusalem council',
          'Some teach that Gentiles must be circumcised to be saved. The apostles and elders meet in Jerusalem. Peter says, “we believe that through the grace of the Lord Jesus Christ we shall be saved, even as they.” James agrees, and they send a letter: “it seemed good to the Holy Ghost, and to us, to lay upon you no greater burden.” Paul and Barnabas disagree about Mark and part ways.',
          'Why was it so important that salvation comes by grace for everyone?'),
        play('ac15-game', 'versebuilder', 'Play: rebuild the verse'),
        summary('ac-journey1-summary', 'Acts 13-15: The Big Picture',
          'The Spirit sends Barnabas and Saul from Antioch on the first missionary journey. On Cyprus a sorcerer is struck blind and the governor believes. In Pisidian Antioch Paul preaches forgiveness through Jesus, and when many Jews reject the message, he turns to the Gentiles. In Lystra the crowds try to worship them, then stone Paul, but he rises and continues, encouraging believers that tribulation is part of the journey. The Jerusalem council confirms that Gentiles are saved by grace, not by keeping the law of Moses.',
          'The Jerusalem council settled one of the biggest questions in church history: Gentiles become part of God’s people by grace through faith, just like everyone else.',
          'How does salvation by grace alone free you from trying to earn God’s love?'),
        play('ac-journey1-finale', 'crossword', 'Finale: crossword — a light to the gentiles', { crossword: CW.cw_ac_journey1 })
      ]
    },

    // ------------------------------------------------------------ Acts 16-18
    {
      id: 'ac-journey2',
      title: 'Come Over into Macedonia',
      range: 'Acts 16–18',
      color: 'brass',
      beats: [
        read('ac16-read', 16, null, 'Read Acts 16 — songs at midnight',
          'Timothy joins Paul and Silas. In a vision a man pleads, “Come over into Macedonia, and help us.” In Philippi, Lydia, a seller of purple, believes. Paul frees a slave girl from a spirit, and her owners have Paul and Silas beaten and jailed. “At midnight Paul and Silas prayed, and sang praises unto God.” An earthquake opens the doors, and the jailer asks, “Sirs, what must I do to be saved?” “Believe on the Lord Jesus Christ.”',
          'What would it look like to sing praises at your own “midnight”?'),
        play('ac16-game', 'fillblank', 'Play: fill in the blank'),
        read('ac17-read', 17, null, 'Read Acts 17 — the unknown god',
          'In Thessalonica, believers are accused of having “turned the world upside down.” The Bereans receive the word gladly and search the scriptures daily. In Athens, Paul is troubled by idols and preaches at the Areopagus about the altar “TO THE UNKNOWN GOD.” God “dwelleth not in temples made with hands... For in him we live, and move, and have our being.” Some mock, some believe.',
          'How could you be like the Bereans in how you read Scripture?'),
        play('ac17-game', 'versebuilder', 'Play: rebuild the verse'),
        read('ac18-read', 18, null, 'Read Acts 18 — Corinth',
          'In Corinth Paul works making tents with Aquila and Priscilla. When opposed, the Lord tells him in a vision, “Be not afraid, but speak, and hold not thy peace: For I am with thee... for I have much people in this city.” He stays a year and a half. Apollos, an eloquent teacher, is taught “the way of God more perfectly” by Priscilla and Aquila.',
          'What does it tell you that God said, “I have much people in this city”?'),
        play('ac18-game', 'unscramble', 'Play: unscramble', { scrambleWords: ['TENTMAKERS', 'AQUILA', 'PRISCILLA', 'CORINTH', 'CRISPUS', 'GALLIO', 'APOLLOS', 'EPHESUS'] }),
        summary('ac-journey2-summary', 'Acts 16-18: The Big Picture',
          'On his second journey, Paul is joined by Silas and Timothy, and a vision calls them to Macedonia. In Philippi, Lydia believes, a slave girl is freed, and Paul and Silas sing in prison at midnight until an earthquake opens the doors and the jailer and his household are saved. In Thessalonica believers are said to turn the world upside down, and the Bereans examine the Scriptures daily. In Athens Paul preaches about the unknown God, and in Corinth the Lord encourages him to keep speaking.',
          'Paul adapts how he speaks for every audience: synagogue, marketplace, and philosophers. But the message stays the same: Jesus crucified and risen.',
          'How could you share the same good news in a way your friends would understand?'),
        play('ac-journey2-finale', 'crossword', 'Finale: crossword — come over into macedonia', { crossword: CW.cw_ac_journey2 })
      ]
    },

    // ------------------------------------------------------------ Acts 19-21
    {
      id: 'ac-journey3',
      title: 'Finishing the Course',
      range: 'Acts 19–21',
      color: 'brass',
      beats: [
        read('ac19-read', 19, null, 'Read Acts 19 — Ephesus',
          'In Ephesus Paul baptizes disciples who had not heard of the Holy Ghost. He teaches daily for two years, “so that all they which dwelt in Asia heard the word.” Former magicians burn their books. Demetrius the silversmith, whose idol business suffers, stirs up a riot: “Great is Diana of the Ephesians,” they shout for two hours. The town clerk calms the crowd.',
          'What would it cost you to burn your “books” and follow Jesus fully?'),
        read('ac20-read', 20, null, 'Read Acts 20 — more blessed to give',
          'In Troas, a young man named Eutychus falls asleep during Paul’s long sermon and falls from a window; Paul raises him. Paul says goodbye to the Ephesian elders: “none of these things move me... so that I might finish my course with joy.” He tells them to shepherd the flock, and to remember Jesus’ words, “It is more blessed to give than to receive.” They weep and pray together.',
          'What would it mean for you to “finish your course with joy”?'),
        play('ac20-game', 'fillblank', 'Play: fill in the blank'),
        read('ac21-read', 21, null, 'Read Acts 21 — ready to die for the name',
          'On the way to Jerusalem, believers and the prophet Agabus warn Paul he will be bound. Paul answers, “I am ready not to be bound only, but also to die at Jerusalem for the name of the Lord Jesus.” In the temple, a mob seizes Paul and tries to kill him. Roman soldiers rescue him, and he asks permission to speak to the crowd.',
          'What gave Paul such courage to face suffering?'),
        play('ac21-game', 'wordsearch', 'Play: word search', words('Third journey', ['EPHESUS', 'TYRANNUS', 'DIANA', 'DEMETRIUS', 'EUTYCHUS', 'TROAS', 'MILETUS', 'AGABUS'])),
        summary('ac-journey3-summary', 'Acts 19-21: The Big Picture',
          'On his third journey Paul spends over two years in Ephesus, and the word spreads through Asia. Magicians burn their books, and a riot breaks out when the gospel hurts the idol trade. In Troas, Paul raises Eutychus. He gives a tearful farewell to the Ephesian elders, saying he only wants to finish his course with joy, and reminds them it is more blessed to give than to receive. Though warned he will be bound in Jerusalem, Paul goes anyway, ready to die for Jesus, and is seized in the temple.',
          'Paul’s farewell in Acts 20 shows a leader who poured out his life with tears, humility, and generosity. It is a model for anyone who serves others.',
          'Who has poured into your life like Paul did for the Ephesian elders?'),
        play('ac-journey3-finale', 'crossword', 'Finale: crossword — finishing the course', { crossword: CW.cw_ac_journey3 })
      ]
    },

    // ------------------------------------------------------------ Acts 22-26
    {
      id: 'ac-trials',
      title: 'Paul on Trial',
      range: 'Acts 22–26',
      color: 'brass',
      beats: [
        read('ac22-read', 22, null, 'Read Acts 22 — Paul’s testimony',
          'Speaking in Hebrew from the stairs, Paul tells the crowd his story: raised a strict Pharisee, persecuting believers, meeting Jesus on the Damascus road, and being sent to the Gentiles. At the word “Gentiles,” the crowd erupts. As the Romans prepare to scourge him, Paul reveals he is a Roman citizen, freeborn.',
          'What is your own story of meeting Jesus?'),
        read('ac23-read', 23, null, 'Read Acts 23 — be of good cheer, Paul',
          'Before the council, Paul divides Pharisees and Sadducees over the resurrection. That night, “the Lord stood by him, and said, Be of good cheer, Paul: for as thou hast testified of me in Jerusalem, so must thou bear witness also at Rome.” Paul’s nephew uncovers a plot by forty men to kill him, and Paul is sent by night to Felix in Caesarea.',
          'How does God’s word “be of good cheer” come to you in hard nights?'),
        read('ac24-read', 24, null, 'Read Acts 24 — before Felix',
          'Before Governor Felix, Paul defends himself: “herein do I exercise myself, to have always a conscience void of offence toward God, and toward men.” When Paul speaks of righteousness, self-control, and judgment to come, “Felix trembled, and answered, Go thy way for this time; when I have a convenient season, I will call for thee.” Paul waits two years.',
          'Why do you think Felix kept waiting for a “convenient season”?'),
        play('ac24-game', 'memorymatch', 'Play: memory match — what goes together', { pairs: [['Felix', 'Trembled at judgment to come'], ['Festus', 'Thou art beside thyself'], ['Agrippa', 'Almost thou persuadest me'], ['Caesar', 'I appeal unto ___'], ['Tertullus', 'The orator who accused Paul'], ['Caesarea', 'Paul was kept there two years']] }),
        read('ac25-read', 25, null, 'Read Acts 25 — I appeal unto Caesar',
          'The new governor Festus considers sending Paul to Jerusalem for trial. Paul says, “I appeal unto Caesar.” Festus answers, “unto Caesar shalt thou go.” King Agrippa and Bernice come to Caesarea, and Festus lays out the case: a dispute about “one Jesus, which was dead, whom Paul affirmed to be alive.”',
          'How did God use Paul’s legal troubles to bring him to Rome?'),
        read('ac26-read', 26, null, 'Read Acts 26 — almost persuaded',
          'Before King Agrippa, Paul tells of his conversion and calling “to open their eyes, and to turn them from darkness to light.” Festus shouts, “Paul, thou art beside thyself.” Paul turns to Agrippa: “believest thou the prophets? I know that thou believest.” Agrippa says, “Almost thou persuadest me to be a Christian.” Paul replies he wishes all were as he is, “except these bonds.”',
          'What is the difference between being almost persuaded and fully following Jesus?'),
        play('ac26-game', 'versebuilder', 'Play: rebuild the verse'),
        summary('ac-trials-summary', 'Acts 22-26: The Big Picture',
          'Arrested in Jerusalem, Paul tells his story to the crowd, which riots when he mentions the Gentiles. He uses his Roman citizenship to avoid scourging. The Lord stands by him at night and promises he will testify in Rome. Paul is moved to Caesarea after a murder plot. Before Felix he speaks of righteousness and judgment, and Felix trembles but delays. Before Festus he appeals to Caesar. Before King Agrippa, Paul tells his conversion story so powerfully that Agrippa says he is almost persuaded.',
          'Through every courtroom, Paul turns his defense into a chance to tell about Jesus. Even chains became a pulpit, and governors and kings heard the gospel.',
          'How might God use a difficult situation in your life as a chance to speak of him?'),
        play('ac-trials-finale', 'crossword', 'Finale: crossword — paul on trial', { crossword: CW.cw_ac_trials })
      ]
    },

    // ------------------------------------------------------------ Acts 27-28
    {
      id: 'ac-rome',
      title: 'Shipwreck and Rome',
      range: 'Acts 27–28',
      color: 'brass',
      beats: [
        read('ac27-read', 27, null, 'Read Acts 27 — shipwreck',
          'Paul sails for Rome as a prisoner. He warns of danger, but they sail on, and a fierce storm called Euroclydon batters them for many days until all hope is lost. An angel tells Paul everyone will live: “Fear not, Paul.” Paul tells the crew, “be of good cheer: for I believe God.” He urges them to eat. The ship runs aground, breaks apart, and all 276 people reach shore safely.',
          'What does Paul’s calm faith in the storm teach you?'),
        play('ac27-game', 'fillblank', 'Play: fill in the blank'),
        read('ac28-read', 28, null, 'Read Acts 28 — preaching in Rome',
          'On Malta a viper bites Paul, but he shakes it off unharmed, and he heals the sick on the island. At last Paul reaches Rome. Under house arrest, he invites the Jewish leaders and explains the kingdom of God from Moses and the prophets. For two years he lives in his own rented house, “Preaching the kingdom of God, and teaching those things which concern the Lord Jesus Christ, with all confidence, no man forbidding him.”',
          'Why do you think Acts ends without telling what happened to Paul?'),
        play('ac28-game', 'wordsearch', 'Play: word search', words('Malta and Rome', ['MELITA', 'VIPER', 'FIRE', 'PUBLIUS', 'FEVER', 'ROME', 'KINGDOM', 'CONFIDENCE'])),
        summary('ac-rome-summary', 'Acts 27-28: The Big Picture',
          'Paul sails toward Rome as a prisoner. Ignoring his warning, the crew sails into a terrible storm that lasts for days. An angel promises Paul that everyone will survive, and he encourages all on board to take heart because he believes God. The ship is wrecked, but all 276 reach land. On the island of Malta, Paul survives a viper’s bite and heals many. At last he arrives in Rome, where for two years under guard he welcomes all who come and boldly preaches the kingdom of God.',
          'Acts ends with the gospel in the capital of the world, preached with no one forbidding it. The story is unfinished because it continues through the church today.',
          'How are you part of the continuing story that Acts began?'),
        play('ac-rome-finale', 'crossword', 'Finale: crossword — true', { crossword: CW.cw_ac_rome })
      ]
    }

  );
})();
