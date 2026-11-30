// data.js
// Static reference data: the 66-book canon with chapter counts, and the empty registry
// that each book's game-pack file (js/packs/) adds to.

const BOOKS = [
  ["Genesis", 50], ["Exodus", 40], ["Leviticus", 27], ["Numbers", 36], ["Deuteronomy", 34],
  ["Joshua", 24], ["Judges", 21], ["Ruth", 4], ["1 Samuel", 31], ["2 Samuel", 24],
  ["1 Kings", 22], ["2 Kings", 25], ["1 Chronicles", 29], ["2 Chronicles", 36], ["Ezra", 10],
  ["Nehemiah", 13], ["Esther", 10], ["Job", 42], ["Psalms", 150], ["Proverbs", 31],
  ["Ecclesiastes", 12], ["Song of Solomon", 8], ["Isaiah", 66], ["Jeremiah", 52], ["Lamentations", 5],
  ["Ezekiel", 48], ["Daniel", 12], ["Hosea", 14], ["Joel", 3], ["Amos", 9],
  ["Obadiah", 1], ["Jonah", 4], ["Micah", 7], ["Nahum", 3], ["Habakkuk", 3],
  ["Zephaniah", 3], ["Haggai", 2], ["Zechariah", 14], ["Malachi", 4],
  ["Matthew", 28], ["Mark", 16], ["Luke", 24], ["John", 21], ["Acts", 28],
  ["Romans", 16], ["1 Corinthians", 16], ["2 Corinthians", 13], ["Galatians", 6], ["Ephesians", 6],
  ["Philippians", 4], ["Colossians", 4], ["1 Thessalonians", 5], ["2 Thessalonians", 3], ["1 Timothy", 6],
  ["2 Timothy", 4], ["Titus", 3], ["Philemon", 1], ["Hebrews", 13], ["James", 5],
  ["1 Peter", 5], ["2 Peter", 3], ["1 John", 5], ["2 John", 1], ["3 John", 1],
  ["Jude", 1], ["Revelation", 22]
];

const TOTAL_CHAPTERS = BOOKS.reduce((sum, b) => sum + b[1], 0);

// The traditional groupings of the books, in Bible order. The Bible tab and the Story list
// show them as headings, the book search matches them ("gospels", "minor prophets"), and the
// Story can start from any of them (see STORY_PATHS in js/story-data.js).
const BOOK_SECTIONS = [
  { id: 'law',      name: 'The Law',            from: 'Genesis',  to: 'Deuteronomy' },
  { id: 'history',  name: 'History',            from: 'Joshua',   to: 'Esther' },
  { id: 'wisdom',   name: 'Poetry & Wisdom',    from: 'Job',      to: 'Song of Solomon' },
  { id: 'major',    name: 'Major Prophets',     from: 'Isaiah',   to: 'Daniel' },
  { id: 'minor',    name: 'Minor Prophets',     from: 'Hosea',    to: 'Malachi' },
  { id: 'gospels',  name: 'The Gospels',        from: 'Matthew',  to: 'John' },
  { id: 'acts',     name: 'The Early Church',   from: 'Acts',     to: 'Acts' },
  { id: 'paul',     name: 'Paul’s Letters',     from: 'Romans',   to: 'Philemon' },
  { id: 'general',  name: 'General Letters',    from: 'Hebrews',  to: 'Jude' },
  { id: 'prophecy', name: 'Prophecy',           from: 'Revelation', to: 'Revelation' }
].map(s => {
  const i = BOOKS.findIndex(b => b[0] === s.from), j = BOOKS.findIndex(b => b[0] === s.to);
  return Object.assign(s, { books: BOOKS.slice(i, j + 1).map(b => b[0]) });
});
const bookSection = book => BOOK_SECTIONS.find(s => s.books.includes(book)) || null;

// Every game pack that ships with the app, keyed "Book-Chapter". Each book's packs live in
// their own file, numbered like versions/KJV/ (js/packs/01-genesis.js), which adds to this.
// A pack the reader imports for the same chapter wins (see Storage.getPack).
const BUILTIN_PACKS = {};
