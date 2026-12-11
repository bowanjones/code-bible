// timeline.js
// The Bible in the order things happened, in sections by date (Bible tab > Timeline), down to single
// chapters. Every one of the 1,189 chapters appears exactly once (tests/unit/timeline.test.js checks).
//
// About the dates. They follow the traditional chronology (an exodus around 1446 BC, counted from
// 1 Kings 6:1), and are approximate. Scholars differ, above all before David; some put the exodus in
// the 1200s BC, which moves the earlier dates too. A few books can't be dated with confidence: those
// say so. A chapter that spans many years sits where most of it belongs.
//
// Each stop: [when, title, passages], where passages is like "Genesis 12-25; Job 1-42".

const TIMELINE = [
  { id: 'beginnings', name: 'Beginnings', when: 'Before 2100 BC', stops: [
    ['No date given', 'Creation, and the fall', 'Genesis 1-5'],
    ['No date given', 'Noah and the flood', 'Genesis 6-9'],
    ['No date given', 'The nations, and the tower of Babel', 'Genesis 10-11']
  ] },
  { id: 'bc2000s', name: 'Abraham', when: '2100–2000 BC', stops: [
    ['c. 2091 BC', 'Abram is called, and God makes a covenant', 'Genesis 12-17'],
    ['c. 2067 BC', 'Sodom, and the birth of Isaac', 'Genesis 18-21'],
    ['c. 2050–1990 BC', 'Mount Moriah, a bride for Isaac, and Abraham’s death', 'Genesis 22-25'],
    ['Date unknown; set in the patriarchs’ time', 'Job’s suffering', 'Job 1-42']
  ] },
  { id: 'bc1900s', name: 'Isaac and Jacob', when: '1900s BC', stops: [
    ['1900s BC', 'Isaac at Gerar, and the stolen blessing', 'Genesis 26-27'],
    ['c. 1929–1909 BC', 'Jacob’s ladder, his wives and his children', 'Genesis 28-31'],
    ['c. 1909–1900 BC', 'Jacob meets Esau and returns to Bethel', 'Genesis 32-36']
  ] },
  { id: 'bc1800s', name: 'Joseph in Egypt', when: '1800s BC', stops: [
    ['c. 1898 BC', 'Joseph sold; Judah and Tamar; Joseph in prison', 'Genesis 37-40'],
    ['c. 1885 BC', 'Joseph rules Egypt and meets his brothers', 'Genesis 41-45'],
    ['c. 1876–1805 BC', 'Jacob’s family moves to Egypt; Jacob and Joseph die', 'Genesis 46-50']
  ] },
  { id: 'bc1500s', name: 'Slaves in Egypt', when: '1500s BC', stops: [
    ['c. 1526 BC', 'Israel enslaved; Moses born, and later flees to Midian', 'Exodus 1-2']
  ] },
  { id: 'bc1400s', name: 'The exodus and the wilderness', when: '1400s BC', stops: [
    ['c. 1446 BC', 'The burning bush, the plagues, and the Red Sea', 'Exodus 3-18'],
    ['c. 1446–1445 BC', 'The law and the tabernacle at Sinai', 'Exodus 19-40; Leviticus 1-27'],
    ['c. 1445 BC', 'Israel counted, and leaving Sinai', 'Numbers 1-12'],
    ['c. 1445–1407 BC', 'The spies, and forty years in the wilderness', 'Numbers 13-19'],
    ['Moses’ lifetime', 'The prayer of Moses', 'Psalms 90'],
    ['c. 1407–1406 BC', 'To the edge of the promised land', 'Numbers 20-36'],
    ['c. 1406 BC', 'Moses’ last sermons, and his death', 'Deuteronomy 1-34'],
    ['c. 1406–1400 BC', 'Into the land: Jericho and the conquest', 'Joshua 1-12']
  ] },
  { id: 'bc1300s', name: 'Settling the land', when: '1300s BC', stops: [
    ['c. 1400–1380 BC', 'The land divided, and Joshua’s farewell', 'Joshua 13-24'],
    ['1300s BC', 'A job half done, and the first judges', 'Judges 1-3'],
    ['Early in the judges’ time', 'Micah’s idols, and war with Benjamin (told at the end of Judges)', 'Judges 17-21']
  ] },
  { id: 'bc1200s', name: 'The judges', when: '1200s–1100s BC', stops: [
    ['c. 1230 BC', 'Deborah and Barak', 'Judges 4-5'],
    ['c. 1190 BC', 'Gideon, and his son Abimelech', 'Judges 6-9'],
    ['c. 1120–1100 BC', 'Tola, Jair and Jephthah', 'Judges 10-12'],
    ['In the days of the judges', 'Ruth and Boaz', 'Ruth 1-4'],
    ['c. 1105 BC', 'Hannah’s prayer, and the boy Samuel', '1 Samuel 1-3']
  ] },
  { id: 'bc1000s', name: 'Samson, Saul and David', when: '1000s BC', stops: [
    ['c. 1075 BC', 'Samson', 'Judges 13-16'],
    ['c. 1075–1050 BC', 'The ark lost and returned; Israel asks for a king', '1 Samuel 4-8'],
    ['c. 1050 BC', 'Saul becomes king', '1 Samuel 9-15'],
    ['c. 1025 BC', 'David anointed; Goliath; Saul’s jealousy', '1 Samuel 16-20'],
    ['c. 1015 BC', 'David on the run', '1 Samuel 21-30; Psalms 34, 52, 54, 56-57, 59, 63, 142'],
    ['c. 1010 BC', 'The death of Saul', '1 Samuel 31; 1 Chronicles 10'],
    ['c. 1010–1003 BC', 'David king in Hebron', '2 Samuel 1-4'],
    ['c. 1003–995 BC', 'David king in Jerusalem; the ark; God’s promise', '2 Samuel 5-10; 1 Chronicles 11-19; Psalms 60'],
    ['c. 990 BC', 'David and Bathsheba', '2 Samuel 11-12; 1 Chronicles 20; Psalms 51'],
    ['c. 980 BC', 'Absalom’s revolt', '2 Samuel 13-20; Psalms 3'],
    ['c. 975–970 BC', 'David’s last years', '2 Samuel 21-24; 1 Chronicles 21-29; Psalms 18'],
    ['David’s lifetime', 'More psalms of David', 'Psalms 2, 4-9, 11-17, 19-32, 35-41, 53, 55, 58, 61-62, 64-65, 68-70, 86, 95, 101, 103, 108-110, 122, 124, 131, 133, 138-141, 143-145'],
    ['No date given', 'Psalms that can’t be dated, kept here with David’s', 'Psalms 1, 10, 33, 42-50, 66-67, 71, 73, 75-78, 80-84, 87-89, 91-94, 96-100, 102, 104-106, 111-121, 123, 125, 128-130, 132, 134-136, 146-150']
  ] },
  { id: 'bc900s', name: 'Solomon, and the kingdom divided', when: '900s BC', stops: [
    ['c. 970–966 BC', 'Solomon becomes king and asks for wisdom', '1 Kings 1-4; 2 Chronicles 1; Psalms 72'],
    ['c. 966–946 BC', 'The temple built', '1 Kings 5-9; 2 Chronicles 2-8; Psalms 127'],
    ['Solomon’s reign', 'Wisdom and love songs (Proverbs 25-29 was copied out in Hezekiah’s time)', 'Proverbs 1-31; Ecclesiastes 1-12; Song of Solomon 1-8'],
    ['c. 946–931 BC', 'The queen of Sheba, and Solomon’s fall', '1 Kings 10-11; 2 Chronicles 9'],
    ['c. 931–870 BC', 'The kingdom splits into Israel and Judah', '1 Kings 12-16; 2 Chronicles 10-16']
  ] },
  { id: 'bc800s', name: 'Elijah and Elisha', when: '800s BC', stops: [
    ['c. 870–853 BC', 'Elijah and King Ahab; Jehoshaphat of Judah', '1 Kings 17-22; 2 Chronicles 17-20'],
    ['c. 853–841 BC', 'Elisha', '2 Kings 1-8; 2 Chronicles 21'],
    ['c. 841–796 BC', 'Jehu, Athaliah and the boy king Joash', '2 Kings 9-13; 2 Chronicles 22-24'],
    ['Date uncertain (c. 835 BC, or after the exile)', 'Joel and the locusts', 'Joel 1-3']
  ] },
  { id: 'bc700s', name: 'Prophets to two kingdoms', when: '700s BC', stops: [
    ['c. 796–740 BC', 'Amaziah, Uzziah and Jeroboam II', '2 Kings 14-15; 2 Chronicles 25-27'],
    ['c. 785–760 BC', 'Jonah goes to Nineveh', 'Jonah 1-4'],
    ['c. 760 BC', 'Amos calls for justice', 'Amos 1-9'],
    ['c. 755–715 BC', 'Hosea and his unfaithful wife', 'Hosea 1-14'],
    ['c. 740–730 BC', 'Isaiah’s call and early messages', 'Isaiah 1-12'],
    ['c. 735–700 BC', 'Micah speaks to Judah', 'Micah 1-7'],
    ['c. 735–722 BC', 'Ahaz of Judah; Israel falls to Assyria', '2 Kings 16-17; 2 Chronicles 28'],
    ['c. 715–705 BC', 'Hezekiah’s reforms, and Isaiah to the nations', '2 Chronicles 29-31; Isaiah 13-35'],
    ['c. 701 BC', 'Assyria at Jerusalem’s gates', '2 Kings 18-20; 2 Chronicles 32; Isaiah 36-39'],
    ['Isaiah’s later years', 'Comfort, the suffering servant, and a new creation', 'Isaiah 40-66']
  ] },
  { id: 'bc600s', name: 'Judah’s last century', when: '600s BC', stops: [
    ['c. 697–640 BC', 'Manasseh and Amon', '2 Kings 21; 2 Chronicles 33'],
    ['c. 650 BC', 'Nahum on Nineveh’s fall', 'Nahum 1-3'],
    ['c. 640–609 BC', 'Josiah finds the book of the law', '2 Kings 22-23; 2 Chronicles 34-35'],
    ['c. 630 BC', 'Zephaniah and the day of the LORD', 'Zephaniah 1-3'],
    ['From c. 627 BC', 'Jeremiah’s call and first messages', 'Jeremiah 1-20'],
    ['c. 609–605 BC', 'Habakkuk’s questions', 'Habakkuk 1-3'],
    ['c. 609–604 BC', 'Jeremiah in Jehoiakim’s reign: the scroll is burned', 'Jeremiah 25-26, 35-36, 45-49'],
    ['c. 605–602 BC', 'Daniel taken to Babylon; the king’s dream', 'Daniel 1-2']
  ] },
  { id: 'bc500s', name: 'Exile and return', when: '500s BC', stops: [
    ['c. 598–588 BC', 'Judah’s last kings', '2 Kings 24; Jeremiah 22-24, 27-33, 50-51'],
    ['c. 593–587 BC', 'Ezekiel sees God’s glory, and warns Jerusalem', 'Ezekiel 1-24'],
    ['c. 588–586 BC', 'Jerusalem falls and the temple burns', '2 Kings 25; 2 Chronicles 36; Jeremiah 21, 34, 37-39, 52'],
    ['c. 586 BC', 'Grief over Jerusalem', 'Lamentations 1-5; Psalms 74, 79'],
    ['c. 586 BC (possibly earlier)', 'Obadiah against Edom', 'Obadiah 1'],
    ['After 586 BC', 'Jeremiah taken to Egypt', 'Jeremiah 40-44'],
    ['During the exile', 'The fiery furnace, and the king humbled', 'Daniel 3-4'],
    ['c. 587–571 BC', 'Ezekiel to the nations, and hope for Israel', 'Ezekiel 25-48; Psalms 137'],
    ['c. 553–536 BC', 'Daniel’s visions, the writing on the wall, and the lions’ den', 'Daniel 5-12'],
    ['c. 538–530 BC', 'The first return, and the temple begun', 'Ezra 1-4; Psalms 85, 107, 126'],
    ['c. 520–515 BC', 'Haggai and Zechariah; the temple finished', 'Haggai 1-2; Zechariah 1-8; Ezra 5-6']
  ] },
  { id: 'bc400s', name: 'Esther, Ezra and Nehemiah', when: '400s BC', stops: [
    ['c. 483–473 BC', 'Esther saves her people', 'Esther 1-10'],
    ['No date given; Zechariah’s later messages', 'The king who comes on a donkey', 'Zechariah 9-14'],
    ['c. 458 BC', 'Ezra comes to Jerusalem', 'Ezra 7-10'],
    ['Compiled c. 450–400 BC', 'Family lines from Adam to those who returned', '1 Chronicles 1-9'],
    ['c. 445–430 BC', 'Nehemiah rebuilds the walls', 'Nehemiah 1-13'],
    ['c. 430 BC', 'Malachi, the last of the prophets', 'Malachi 1-4']
  ] },
  { id: 'birth', name: 'Jesus is born', when: 'c. 6–4 BC', stops: [
    ['c. 6–4 BC', 'John and Jesus are born', 'Luke 1-2; Matthew 1-2']
  ] },
  { id: 'ministry', name: 'Jesus’ ministry', when: 'c. AD 26–30', stops: [
    ['c. AD 26–27', 'John the Baptist, Jesus’ baptism, and the first disciples', 'Matthew 3-4; Mark 1; Luke 3-4; John 1-4'],
    ['c. AD 28', 'Teaching and healing in Galilee', 'Matthew 5-13; Mark 2-5; Luke 5-8; John 5'],
    ['c. AD 29', 'Five thousand fed, Peter’s confession, and the transfiguration', 'Matthew 14-18; Mark 6-9; Luke 9; John 6'],
    ['c. AD 29–30', 'On the way to Jerusalem', 'Luke 10-18; John 7-11; Matthew 19-20; Mark 10'],
    ['Spring, c. AD 30', 'The last week: from the entry to the Mount of Olives', 'Matthew 21-25; Mark 11-13; Luke 19-21; John 12'],
    ['Spring, c. AD 30', 'The Last Supper, the cross and the empty tomb', 'Matthew 26-28; Mark 14-16; Luke 22-24; John 13-21']
  ] },
  { id: 'church', name: 'The church begins', when: 'c. AD 30–47', stops: [
    ['c. AD 30–35', 'Pentecost, and the church in Jerusalem', 'Acts 1-7'],
    ['c. AD 35–46', 'The gospel spreads; Saul believes', 'Acts 8-12'],
    ['c. AD 45–50', 'James writes to scattered believers', 'James 1-5']
  ] },
  { id: 'journeys', name: 'Paul’s journeys', when: 'c. AD 47–57', stops: [
    ['c. AD 47–48', 'Paul’s first journey', 'Acts 13-14'],
    ['c. AD 48–55', 'Paul writes to the Galatians', 'Galatians 1-6'],
    ['c. AD 49–52', 'The Jerusalem council, and the second journey', 'Acts 15-18'],
    ['c. AD 51', 'Letters to Thessalonica', '1 Thessalonians 1-5; 2 Thessalonians 1-3'],
    ['c. AD 52–57', 'The third journey', 'Acts 19-20'],
    ['c. AD 55–57', 'Letters to Corinth and Rome', '1 Corinthians 1-16; 2 Corinthians 1-13; Romans 1-16']
  ] },
  { id: 'prison', name: 'Paul the prisoner', when: 'c. AD 57–62', stops: [
    ['c. AD 57–62', 'Arrested in Jerusalem, shipwrecked, and held in Rome', 'Acts 21-28'],
    ['c. AD 60–62', 'Letters from prison', 'Ephesians 1-6; Philippians 1-4; Colossians 1-4; Philemon 1']
  ] },
  { id: 'letters', name: 'Last letters of the apostles', when: 'c. AD 62–70', stops: [
    ['c. AD 62–66', 'Paul to Timothy and Titus', '1 Timothy 1-6; Titus 1-3'],
    ['c. AD 62–68', 'Peter’s letters', '1 Peter 1-5; 2 Peter 1-3'],
    ['c. AD 66–67', 'Paul’s last letter', '2 Timothy 1-4'],
    ['c. AD 60–80', 'Hebrews and Jude', 'Hebrews 1-13; Jude 1']
  ] },
  { id: 'john', name: 'John’s last years', when: 'c. AD 85–95', stops: [
    ['c. AD 85–95', 'John’s letters', '1 John 1-5; 2 John 1; 3 John 1'],
    ['c. AD 95', 'John’s vision on Patmos', 'Revelation 1-22']
  ] }
];

// The same dates as headings over the Story's chronological list, which goes book by book:
// the heading goes above the first book named.
const STORY_DATE_HEADINGS = {
  'Genesis': 'Beginnings to 1800 BC', 'Exodus': '1500s–1400s BC', 'Joshua': '1400s–1300s BC', 'Judges': '1300s–1000s BC',
  '1 Samuel': '1000s BC', '1 Kings': '900s–800s BC', '2 Kings': '800s–500s BC', 'Jonah': '700s BC', 'Nahum': '600s BC',
  'Lamentations': '500s BC', 'Esther': '400s BC', 'Matthew': 'c. 6 BC – AD 30', 'Acts': 'c. AD 30–62', '1 Timothy': 'c. AD 62–80', '1 John': 'c. AD 85–95'
};

const Timeline = {
  // "Genesis 12-13; Psalms 2, 4-5" -> [{ book, label, chapters: [...] }]
  passages(text) {
    return text.split(';').map(p => {
      const m = p.trim().match(/^(.*?) ([\d, -]+)$/);
      const chapters = [];
      m[2].split(',').forEach(r => {
        const [a, b] = r.trim().split('-').map(Number);
        for (let c = a; c <= (b || a); c++) chapters.push(c);
      });
      return { book: m[1], label: p.trim().replace(/(\d)-(\d)/g, '$1–$2'), chapters };
    });
  },

  // Where a chapter sits: { era, stop index }, or null.
  find(book, chapter) {
    for (const era of TIMELINE) {
      const i = era.stops.findIndex(s => this.passages(s[2]).some(p => p.book === book && p.chapters.includes(chapter)));
      if (i >= 0) return { era, stop: i };
    }
    return null;
  },

  openEras: null,      // which sections are open (kept while the app is open)

  render(el) {
    if (!this.openEras) {
      const last = Storage.state.lastOpened, at = last && this.find(last.book, last.chapter);
      this.openEras = new Set([at ? at.era.id : 'beginnings']);
    }
    const esc = escapeText, done = Storage.state.progress || {};
    const isRead = (b, c) => !!done[Storage.key(b, c)];
    el.innerHTML = `<p class="hint tl-intro">The Bible in the order it happened, chapter by chapter. Dates are approximate, and scholars differ on some, above all before King David.</p>
      ${TIMELINE.map(era => {
        const all = era.stops.flatMap(s => this.passages(s[2]).flatMap(p => p.chapters.map(c => [p.book, c])));
        const open = this.openEras.has(era.id);
        return `<section class="tl-era" data-era="${era.id}">
          <button type="button" class="tl-head" aria-expanded="${open}"><span class="tl-when">${esc(era.when)}</span><span class="tl-name">${esc(era.name)}</span>
            <span class="tl-count">${all.filter(([b, c]) => isRead(b, c)).length}/${all.length}</span><span class="fold-chev" aria-hidden="true">&#9662;</span></button>
          <div class="tl-body"${open ? '' : ' hidden'}>${open ? this.eraHtml(era, isRead) : ''}</div></section>`;
      }).join('')}`;
    el.querySelectorAll('.tl-era').forEach(sec => {
      const era = TIMELINE.find(e => e.id === sec.dataset.era), body = sec.querySelector('.tl-body'), head = sec.querySelector('.tl-head');
      head.onclick = () => {
        const open = !this.openEras.has(era.id);
        if (open) this.openEras.add(era.id); else this.openEras.delete(era.id);
        head.setAttribute('aria-expanded', String(open));
        body.hidden = !open;
        if (open) { body.innerHTML = this.eraHtml(era, isRead); this.bind(body, era); }
      };
      if (this.openEras.has(era.id)) this.bind(body, era);
    });
  },

  eraHtml(era, isRead) {
    return era.stops.map((s, i) => {
      const ps = this.passages(s[2]);
      return `<div class="tl-stop"><p class="tl-date">${escapeText(s[0])}</p><p class="tl-title">${escapeText(s[1])}</p>
        ${ps.map(p => `<div class="tl-passage"><span class="tl-book">${escapeText(p.book)}</span><span class="tl-chips">${p.chapters.map(c =>
          `<button type="button" class="tl-ch${isRead(p.book, c) ? ' read' : ''}" data-book="${escapeText(p.book)}" data-ch="${c}" title="${escapeText(chapterInfo(p.book, c))}" aria-label="${escapeText(`${p.book} ${c}${isRead(p.book, c) ? ', read' : ''}`)}">${c}</button>`).join('')}</span></div>`).join('')}
        ${ps.length > 1 ? `<button type="button" class="link-btn tl-compare" data-stop="${i}">Compare these side by side</button>` : ''}</div>`;
    }).join('');
  },

  bind(body, era) {
    body.querySelectorAll('.tl-ch').forEach(b => { b.onclick = () => goToChapterTab(b.dataset.book, Number(b.dataset.ch), 'scripture'); });
    body.querySelectorAll('.tl-compare').forEach(b => {
      b.onclick = () => {
        const s = era.stops[Number(b.dataset.stop)];
        Compare.open(this.passages(s[2]).slice(0, Compare.MAX).map(p => `${p.book} ${p.chapters[0]}`), s[1]);
      };
    });
  }
};

if (typeof module !== 'undefined' && module.exports) module.exports = { TIMELINE, STORY_DATE_HEADINGS, Timeline };
