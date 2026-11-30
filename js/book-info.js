// book-info.js
// "About this book": who wrote it, who it was for, roughly when, and what it's about in a
// sentence, for each of the 66 books. Shown at the top of a book's chapter list (Bible tab)
// and its Story page. Kept short on purpose.
//
// Authors are given as the church has traditionally held them, and marked "traditionally"
// where that is the main view but not stated in the book itself. Dates are approximate, and
// scholars differ on some; the card says so.

const BOOK_INFO = {
  // ---- The Law
  'Genesis': { by: 'Moses, traditionally', to: 'Israel in the wilderness', when: 'c. 1445–1405 BC', about: 'Beginnings: creation, the fall, the flood, and God’s promises to Abraham, Isaac, Jacob and Joseph.' },
  'Exodus': { by: 'Moses, traditionally', to: 'Israel in the wilderness', when: 'c. 1445–1405 BC', about: 'God rescues Israel from slavery in Egypt, gives the law at Sinai, and comes to live among them in the tabernacle.' },
  'Leviticus': { by: 'Moses, traditionally', to: 'Israel, especially the priests', when: 'c. 1445–1405 BC', about: 'How a holy God can live among his people: sacrifices, priests, feasts, and holy everyday living.' },
  'Numbers': { by: 'Moses, traditionally', to: 'Israel in the wilderness', when: 'c. 1445–1405 BC', about: 'Forty years in the wilderness: Israel’s grumbling and unbelief, and God’s faithfulness to the edge of the promised land.' },
  'Deuteronomy': { by: 'Moses (his death recorded by another hand)', to: 'The new generation about to enter Canaan', when: 'c. 1405 BC', about: 'Moses’ farewell sermons: remember what God has done, love him with all your heart, and choose life.' },
  // ---- History
  'Joshua': { by: 'Joshua, traditionally, with later additions', to: 'Israel', when: 'c. 1400–1370 BC', about: 'Israel crosses the Jordan, takes the land, and finds that not one of God’s promises failed.' },
  'Judges': { by: 'Unknown (Jewish tradition says Samuel)', to: 'Israel', when: 'c. 1050–1000 BC', about: 'A cycle of turning away, oppression and rescue, in a time when “every man did that which was right in his own eyes.”' },
  'Ruth': { by: 'Unknown (Jewish tradition says Samuel)', to: 'Israel', when: 'c. 1000 BC or later', about: 'A Moabite widow’s loyal love, and the kinsman-redeemer whose family line leads to King David.' },
  '1 Samuel': { by: 'Unknown, drawing on records by Samuel, Nathan and Gad', to: 'Israel', when: 'After 930 BC', about: 'Israel asks for a king: the prophet Samuel, the rise and fall of Saul, and young David.' },
  '2 Samuel': { by: 'Unknown, drawing on records by Nathan and Gad', to: 'Israel', when: 'After 930 BC', about: 'David’s reign: victories, a terrible sin and its fallout, and God’s promise of a kingdom that lasts forever.' },
  '1 Kings': { by: 'Unknown (Jewish tradition says Jeremiah)', to: 'God’s people in exile', when: 'c. 560–540 BC', about: 'Solomon’s wisdom and temple, the kingdom split in two, and Elijah standing against Baal.' },
  '2 Kings': { by: 'Unknown (Jewish tradition says Jeremiah)', to: 'God’s people in exile', when: 'c. 560–540 BC', about: 'Elisha, and the long slide of Israel and Judah into exile in Assyria and Babylon.' },
  '1 Chronicles': { by: 'Unknown (Jewish tradition says Ezra)', to: 'Jews back from exile', when: 'c. 450–400 BC', about: 'Israel’s story retold for the returned exiles, centred on David and the worship of God.' },
  '2 Chronicles': { by: 'Unknown (Jewish tradition says Ezra)', to: 'Jews back from exile', when: 'c. 450–400 BC', about: 'Solomon’s temple and the kings of Judah, ending with the decree that lets the exiles go home.' },
  'Ezra': { by: 'Ezra, traditionally', to: 'Jews back from exile', when: 'c. 440 BC', about: 'The return from Babylon, the temple rebuilt, and Ezra calling the people back to God’s law.' },
  'Nehemiah': { by: 'Nehemiah', to: 'Jews back from exile', when: 'c. 430 BC', about: 'Jerusalem’s walls rebuilt in 52 days, and the people renewing their covenant with God.' },
  'Esther': { by: 'Unknown', to: 'Jews in Persia and beyond', when: 'c. 460–400 BC', about: 'God never named, but at work: a Jewish queen in Persia saves her people “for such a time as this.”' },
  // ---- Poetry & Wisdom
  'Job': { by: 'Unknown', to: 'Unknown', when: 'Unknown (set in the time of the patriarchs)', about: 'A righteous man loses everything, wrestles with why, and meets God in the whirlwind.' },
  'Psalms': { by: 'David and others (Asaph, the sons of Korah, Solomon, Moses)', to: 'God’s people at worship', when: 'Over about 1,000 years, c. 1400–400 BC', about: 'Israel’s prayer and song book: praise, lament, thanks and trust, for every season of life.' },
  'Proverbs': { by: 'Mostly Solomon, with Agur and Lemuel', to: 'Young people, and anyone who wants wisdom', when: 'c. 950–700 BC', about: 'Short sayings for wise, godly living. “The fear of the LORD is the beginning of knowledge.”' },
  'Ecclesiastes': { by: '“The Preacher”, traditionally Solomon', to: 'Anyone asking what life is for', when: 'c. 935 BC, traditionally', about: 'Everything “under the sun” is fleeting; so enjoy God’s gifts, fear God and keep his commandments.' },
  'Song of Solomon': { by: 'Solomon, traditionally', to: 'Israel', when: 'c. 950 BC, traditionally', about: 'A love poem celebrating the love between a bride and her groom.' },
  // ---- Major Prophets
  'Isaiah': { by: 'Isaiah', to: 'Judah and Jerusalem', when: 'c. 740–680 BC', about: 'Judgment and comfort: the Holy One of Israel, the suffering servant, and new heavens and a new earth.' },
  'Jeremiah': { by: 'Jeremiah, with Baruch as his scribe', to: 'Judah before and after Jerusalem fell', when: 'c. 627–580 BC', about: 'The weeping prophet warns Jerusalem for 40 years, and promises a new covenant written on the heart.' },
  'Lamentations': { by: 'Jeremiah, traditionally', to: 'Survivors of Jerusalem’s fall', when: 'c. 586 BC', about: 'Five poems of grief over Jerusalem, with hope at the centre: his mercies are new every morning.' },
  'Ezekiel': { by: 'Ezekiel', to: 'Jews in exile in Babylon', when: 'c. 593–570 BC', about: 'Visions of God’s glory leaving and returning, a valley of dry bones, and a new heart.' },
  'Daniel': { by: 'Daniel, traditionally (many scholars date it later)', to: 'God’s people in exile', when: 'c. 605–530 BC, traditionally', about: 'Staying faithful in Babylon, and visions of God’s kingdom outlasting every empire.' },
  // ---- Minor Prophets
  'Hosea': { by: 'Hosea', to: 'Israel, the northern kingdom', when: 'c. 755–715 BC', about: 'God’s faithful love for unfaithful Israel, pictured in Hosea’s own marriage.' },
  'Joel': { by: 'Joel', to: 'Judah', when: 'Uncertain (perhaps c. 835 or c. 500 BC)', about: 'A locust plague warns of the day of the LORD, and God promises to pour out his Spirit on all people.' },
  'Amos': { by: 'Amos, a shepherd from Tekoa', to: 'Israel, the northern kingdom', when: 'c. 760 BC', about: 'Let justice roll down: God rejects worship that ignores the poor.' },
  'Obadiah': { by: 'Obadiah', to: 'Judah, about Edom', when: 'c. 586 BC (possibly earlier)', about: 'Proud Edom will fall for gloating when Jerusalem was destroyed.' },
  'Jonah': { by: 'Unknown (traditionally Jonah)', to: 'Israel', when: 'Events c. 785–760 BC', about: 'A runaway prophet, a great fish, and God’s mercy to Israel’s enemies in Nineveh.' },
  'Micah': { by: 'Micah', to: 'Judah and Israel', when: 'c. 735–700 BC', about: 'Do justly, love mercy, walk humbly; and a ruler will come from little Bethlehem.' },
  'Nahum': { by: 'Nahum', to: 'Judah, about Nineveh', when: 'c. 660–612 BC', about: 'Nineveh will fall: the LORD is slow to anger, but he does not leave evil unpunished.' },
  'Habakkuk': { by: 'Habakkuk', to: 'Judah', when: 'c. 605 BC', about: 'A prophet brings his hard questions to God, and learns that the just shall live by faith.' },
  'Zephaniah': { by: 'Zephaniah', to: 'Judah', when: 'c. 630 BC', about: 'The day of the LORD is near, yet God will rejoice over his people with singing.' },
  'Haggai': { by: 'Haggai', to: 'Jews back from exile', when: '520 BC', about: 'Consider your ways: stop putting it off and rebuild God’s house.' },
  'Zechariah': { by: 'Zechariah', to: 'Jews back from exile', when: 'c. 520–480 BC', about: 'Night visions to encourage the rebuilders, and the King who comes riding on a donkey.' },
  'Malachi': { by: 'Malachi', to: 'Jews back from exile', when: 'c. 430 BC', about: 'The Old Testament’s last word: “I have loved you,” and a messenger is coming.' },
  // ---- The Gospels
  'Matthew': { by: 'Matthew (Levi), a tax collector', to: 'Mainly Jewish believers', when: 'c. AD 50–70', about: 'Jesus is the promised King, the Messiah who fulfils the Scriptures.' },
  'Mark': { by: 'John Mark, drawing on Peter', to: 'Mainly Gentile, likely Roman, believers', when: 'c. AD 55–65', about: 'The fast-moving story of Jesus, the servant who came to give his life as a ransom.' },
  'Luke': { by: 'Luke, a doctor and Paul’s companion', to: 'Theophilus', when: 'c. AD 60–62', about: 'A careful, orderly account of Jesus, the Saviour who came to seek and to save the lost.' },
  'John': { by: 'John, the beloved disciple', to: 'Believers and seekers', when: 'c. AD 85–95', about: 'Seven signs and seven “I am” sayings, written “that ye might believe.”' },
  // ---- The Early Church
  'Acts': { by: 'Luke', to: 'Theophilus', when: 'c. AD 62', about: 'The Holy Spirit comes, and the good news spreads from Jerusalem all the way to Rome.' },
  // ---- Paul's Letters
  'Romans': { by: 'Paul', to: 'The church in Rome', when: 'c. AD 57', about: 'The gospel explained: all have sinned, all can be made right with God by faith, and nothing can separate us from his love.' },
  '1 Corinthians': { by: 'Paul', to: 'The church in Corinth', when: 'c. AD 55', about: 'Correcting a gifted but divided church: the wisdom of the cross, love, and the resurrection.' },
  '2 Corinthians': { by: 'Paul', to: 'The church in Corinth', when: 'c. AD 56', about: 'Paul’s most personal letter: comfort in suffering, and God’s strength made perfect in weakness.' },
  'Galatians': { by: 'Paul', to: 'The churches in Galatia', when: 'c. AD 48–55', about: 'Freedom in Christ: we are made right with God by faith, not by keeping the law.' },
  'Ephesians': { by: 'Paul, in prison', to: 'The church in Ephesus', when: 'c. AD 60–62', about: 'Every spiritual blessing in Christ, one new family, and the whole armour of God.' },
  'Philippians': { by: 'Paul, in prison', to: 'The church in Philippi', when: 'c. AD 61', about: 'A letter of joy written in chains: to live is Christ.' },
  'Colossians': { by: 'Paul, in prison', to: 'The church in Colossae', when: 'c. AD 60–62', about: 'Christ is over all things, and in him you are complete.' },
  '1 Thessalonians': { by: 'Paul', to: 'The church in Thessalonica', when: 'c. AD 50–51', about: 'Encouragement for a young church, and hope for those who have died: the Lord will return.' },
  '2 Thessalonians': { by: 'Paul', to: 'The church in Thessalonica', when: 'c. AD 51', about: 'Stand firm, don’t be shaken, and keep doing good while you wait for the Lord.' },
  '1 Timothy': { by: 'Paul', to: 'Timothy, leading the church in Ephesus', when: 'c. AD 62–64', about: 'Guidance for church leaders, worship, and godliness with contentment.' },
  '2 Timothy': { by: 'Paul, near the end of his life', to: 'Timothy', when: 'c. AD 66–67', about: 'Paul’s last letter: hold on to the gospel, and finish the race.' },
  'Titus': { by: 'Paul', to: 'Titus, on the island of Crete', when: 'c. AD 63–65', about: 'The grace that saves us also teaches us how to live.' },
  'Philemon': { by: 'Paul, in prison', to: 'Philemon, a believer in Colossae', when: 'c. AD 60–62', about: 'A plea to welcome back a runaway slave as a brother in Christ.' },
  // ---- General Letters
  'Hebrews': { by: 'Unknown (Paul, Barnabas and Apollos have been suggested)', to: 'Jewish Christians tempted to turn back', when: 'c. AD 60–69', about: 'Jesus is better: the great high priest and the once-for-all sacrifice.' },
  'James': { by: 'James, the brother of Jesus', to: 'Jewish believers scattered abroad', when: 'c. AD 45–50', about: 'Faith that works: practical wisdom for everyday life.' },
  '1 Peter': { by: 'Peter', to: 'Believers scattered across Asia Minor', when: 'c. AD 62–64', about: 'A living hope for Christians who are suffering for their faith.' },
  '2 Peter': { by: 'Peter', to: 'The same believers as 1 Peter', when: 'c. AD 65–68', about: 'Grow in grace, watch out for false teachers, and trust God’s timing for the Lord’s return.' },
  '1 John': { by: 'John', to: 'Churches he cared for', when: 'c. AD 85–95', about: 'God is love: assurance for believers walking in the light.' },
  '2 John': { by: 'John, “the elder”', to: '“The elect lady and her children”, likely a church', when: 'c. AD 85–95', about: 'Walk in truth and love, and don’t welcome those who deny Jesus came in the flesh.' },
  '3 John': { by: 'John, “the elder”', to: 'Gaius, a friend', when: 'c. AD 85–95', about: 'Thanks for welcoming travelling teachers, and a warning about a proud church leader.' },
  'Jude': { by: 'Jude, brother of James and of Jesus', to: 'Believers', when: 'c. AD 65–80', about: 'Contend for the faith, and trust the God who is able to keep you from falling.' },
  // ---- Prophecy
  'Revelation': { by: 'John, exiled on the island of Patmos', to: 'Seven churches in Asia Minor', when: 'c. AD 95', about: 'Visions of the risen Jesus, the defeat of evil, and God making all things new.' }
};

// The card. Starts closed, with the one-line summary visible; tap to see the rest.
function bookInfoHtml(book) {
  const i = BOOK_INFO[book];
  if (!i) return '';
  const sec = typeof bookSection === 'function' ? bookSection(book) : null;
  const row = (label, value) => `<div><dt>${label}</dt><dd>${escapeText(value)}</dd></div>`;
  return `<details class="book-info">
    <summary><span class="book-info-label">About ${escapeText(book)}</span><span class="book-info-about">${escapeText(i.about)}</span></summary>
    <dl>${row('Written by', i.by)}${row('Written to', i.to)}${row('When', i.when)}${sec ? row('Part of', sec.name) : ''}</dl>
    <p class="book-info-note">Dates are approximate, and scholars differ on some.</p>
  </details>`;
}

if (typeof module !== 'undefined' && module.exports) module.exports = { BOOK_INFO };
