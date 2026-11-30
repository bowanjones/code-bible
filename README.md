# Code Bible

A daily Bible reading companion built around a guided **Story mode** — a campaign that
walks through the Bible's narrative arcs, alternating scripture readings with matching
games, quizzes, word puzzles, and (in progress) arcade-style games themed to each story.
Free-play browsing, notes, and settings live alongside it.

No build step, no dependencies — plain HTML/CSS/JS. Open `index.html` in a browser, or serve
the folder with any static file server.

## Navigation

Five bottom-nav tabs:

- **Bible** (📖) — browse all 66 books/1,189 chapters, read scripture, take notes, and play
  that chapter's matching/quiz game pack. This is also where reading progress is tracked.
- **Library** (📁) — free play: every game and puzzle (chapter games, word/puzzle games,
  arcade games), plus a list of all your saved notes.
- **Story** (⭐, the big center button) — the home screen. Shows the next thing to do in the
  campaign and lets you drill into any unlocked arc to see/play its beats in order.
- **Friends** (👥) — placeholder for now.
- **Settings** (⚙️) — Bible translation and other preferences.

## Project structure

```
index.html                entry point, all 5 tab views + chapter detail view
css/style.css              all styling
js/data.js                  the 66 books with chapter counts, their sections (Law, Gospels, ...),
                              and the empty BUILTIN_PACKS registry the pack files fill
js/storage.js               localStorage persistence layer (progress, notes, game
                              packs, and story-beat completion)
js/games.js                  matching-game + quiz rendering engine (per-chapter games)
js/games/registry.js          GameRegistry — every word/puzzle/arcade game registers here
js/games/arcade-engine.js     shared canvas/input/HUD toolkit for arcade games
js/games/wordgames.js         fill-in-the-blank, word search, unscramble, memory match
js/noteformat.js             the notes formatting rules (headings, quotes, page breaks) - pure, unit-tested
js/studyhelp.js               Study help: lookup links, search, and the optional AI question box
js/friends.js                 friends, the Private/Friends switch for notes, and friends' notes
supabase/functions/ask/       the server function behind the AI question box (off until set up)
js/arcs/01-genesis.js ...     Story arcs, one file per book, numbered like versions/KJV
  66-revelation.js             (01-genesis.js ... 66-revelation.js), each adding its arcs to STORY_ARCS
js/story-data.js               declares STORY_ARCS (the campaign spine, filled by js/arcs/) + StoryEngine
                                (unlock/progress logic)
js/story.js                    rendering for the Story tab and arc-detail view
js/app.js                       top-level tab navigation, chapter detail rendering,
                                  and the bridge that lets a Story beat open a game or
                                  chapter and mark itself complete when you're done
js/packs/01-genesis.js        built-in chapter game packs for Genesis 1-50 (matching + quiz per chapter),
                                numbered like the arc files; other books get their own file the same way
js/cloud.js                    optional account sign-in + cloud backup/sync (Supabase)
docs/GAME_PACK_FORMAT.md  spec for the per-chapter game-pack JSON, plus roadmap notes
docs/SUPABASE_SETUP.md    one-time database + sign-in setup
docs/TESTING.md           how to run and extend the tests, and how deploys work
docs/ADDING_A_GAME.md     the pattern for building an arcade game (Flappy Dove is the example)
docs/AI_SETUP.md           Study help, and how to switch on the AI question box (costs, privacy, steps)
docs/FRIENDS.md            friends and shared notes: how it works, privacy, and a two-account test
docs/GAME_IDEAS.md        running list of game ideas, built and planned
supabase/schema.sql       database tables and security rules
tests/unit, tests/e2e     unit tests (Node) and full-app browser tests (Playwright)
js/story-catalog.js       GENERATED list of every Story book's arcs and stops (npm run catalog)
js/habits.js              daily check-in streak and rest days, rewards (badges, titles, colours), the reading goal,
                          and the numbers behind the monthly recap
js/celebrate.js           confetti and other effects, the finished-a-book card, and the monthly recap
js/reminders.js           reading reminders as a repeating calendar event (.ics or Google Calendar)
js/plans.js               reading plans: ready-made, topical, your own; progress; reading one together by link
js/verse-counts.js        GENERATED verses per chapter, for "verses read" (scripts/build-verse-counts.js)
js/offline.js             service worker registration, the update bar, offline pill, "Download for offline"
scripts/build-site.js     builds the folder that gets published to GitHub Pages, versioning every file
scripts/build-catalog.js  rewrites js/story-catalog.js from js/arcs/ (the tests run it for you)
scripts/crossword-layout.js  authoring helper: lays out a finale crossword from words + clues
scripts/check-quotes.js   authoring helper: checks every quoted phrase in the devotionals against the KJV
scripts/make-icons.js     makes the PNG app icons from icons/icon.svg (npm run icons)
icons/                    icon.svg (the app icon's source) and the PNGs made from it
.github/workflows/        deploy.yml (test, then publish) and supabase-keepalive.yml
```

## Extending Story mode

Story arcs live in `js/arcs/`, **one file per book, numbered and named like `versions/KJV/`**, so the
folder lists in Bible order: `01-genesis.js` (15 arcs) through `66-revelation.js` (6). The arc count for
each book is listed under Current state below. Names are lowercase with hyphens, for example
`09-1-samuel.js` and `22-song-of-solomon.js`; `bookFile()` in `scripts/lib/arcs.js` is the one rule. `js/story-data.js` declares the empty `STORY_ARCS` array and holds the engine.

**Books load one at a time.** The page doesn't load the arc files. `js/story-catalog.js` (generated by
`npm run catalog`, and by the tests and the build automatically) lists each book's arcs and stop ids, which
is all the Story screen needs to show progress and work out what's unlocked. A book's full file downloads
the first time it's opened (`StoryEngine.ensureBook('Exodus')`), and is then kept for offline use.

**How the Story unlocks.** The reader picks a reading order (`STORY_PATHS` in `js/story-data.js`): Bible
order, chronological, or **by section**, starting from any of the ten groupings in `BOOK_SECTIONS`
(`js/data.js`: The Law, History, Poetry & Wisdom, Major Prophets, Minor Prophets, The Gospels, The Early
Church, Paul's Letters, General Letters, Prophecy) and carrying on through the rest of the Bible from there.
The Bible tab and the Story list show the same groupings as headings, and the book search matches them. Arcs inside a book always go in order. A book opens when the book before it on the
path is finished, or as soon as the reader reads any chapter of it in the Bible tab, so they can start it
early (it shows under "Also reading" while the main path carries on). The "Games in Story" setting (every
reading / end of each arc / reading only) decides which stops count; anything already started stays open.

### Adding a book to Story mode

1. Copy `js/arcs/02-exodus.js` to `js/arcs/NN-<book>.js`, numbered like `versions/KJV` and lowercase with
   spaces as hyphens (`03-leviticus.js`, `09-1-samuel.js`, `22-song-of-solomon.js`). Change `const BOOK`, then replace the arcs and
   crossword layouts. Give the arc ids and beat ids a short book prefix (`ex-...`, `ex1-...`) so they
   never collide with another book. Every chapter of the book needs a reading stop, because the tests
   don't allow skipped chapters (a law or genealogy chapter can be a single whole-chapter stop).
2. Run `npm run catalog`. That's all the wiring there is: don't add the file to `index.html` or `sw.js`
   (books load on demand). The catalog puts the books in Bible order for you.
3. Make sure `versions/KJV/` has the text for every chapter the book reads, or
   `tests/unit/data.test.js` fails (it fails on any Story stop with no text behind it).
4. Optional, but worth it: add a few short verses from the book to `WORD_GAME_VERSES` in
   `js/games/wordgames.js`. The fill-in-the-blank and verse-builder games draw only from that list, limited
   to verses the reader has reached in that book, so without them those stops fall back on earlier books'
   verses. Use a memory match at most once or twice per book, with `pairs` of things that go together
   (`[['Moses', 'The burning bush'], ...]`, each side 32 characters or fewer).
5. For each finale crossword, write just the words and clues in a JSON file and run
   `node scripts/crossword-layout.js my-crosswords.json`. It prints the `CW` entries with every row,
   column and direction worked out, ready to paste. Then run `node scripts/check-quotes.js <Book>` to
   make sure every phrase you put in “curly quotes” really is KJV wording from that chapter.
6. Run `npm run test:unit` (and `npm run test:e2e`). `tests/unit/arcs.test.js` checks the file is numbered and named for
   its book, only covers that book, loads in Bible order, and is well-formed;
   `tests/e2e/arcs.spec.js` opens every stop in a browser and solves every finale.

## Versions and caching are automatic

Source files carry no `?v=` numbers. When the site is built for publishing (`npm run build`, which the
deploy workflow runs), every script, stylesheet and Story book gets `?v=<fingerprint of its contents>`, and
the service worker cache gets a new name whenever anything changed. Returning visitors get exactly the files
that changed and see a small "new version is ready, Refresh" bar. There is nothing to bump by hand.

## Offline

The app is saved on the device by its service worker. Bible chapters and Story books are saved as they're
opened, and Settings > Offline > "Download for offline" saves the whole Bible (current version) and every
Story book. Progress, notes, goals and rewards are always saved on the device first; with an account they
sync when the connection comes back, even if the app was opened offline.

Add or edit arcs/beats in those files. Each arc is a title + chapter range + an
ordered list of beats. A beat is either:

- `{ type: 'read', chapters: [[book, chapter]], label }` — completes automatically the
  moment that chapter is marked read from the Bible tab (or via "Mark read" from Story).
- `{ type: 'game', gameId, label, chapters? }` — completes when the player finishes that
  game and taps "Mark complete & return to Story". `gameId` of `'matching'` or `'quiz'`
  opens that chapter's game pack (needs `chapters` set); any other `gameId` opens the
  matching entry in `GameRegistry`.

Arcs unlock in order; beats within an arc unlock in order. Nothing else needs to change —
the Story tab and arc-detail view read `STORY_ARCS` directly.

## Extending the games

Add a new word/puzzle or arcade game by registering it with `GameRegistry.register({...})`
in a new file under `js/games/`, then add a `<script>` tag for it in `index.html` (before
`app.js`) and a `<button class="game-card" data-game="yourId">` to the Library tab's games
grid. `js/games/arcade-engine.js` (`ArcadeUtil`) has canvas setup, a delta-time game loop,
pointer/keyboard input, a D-pad, and a HUD bar so canvas games don't have to build those
from scratch.

## Running it locally

Just open `index.html` in a browser. For a closer-to-production feel (some browsers restrict
things like localStorage on `file://` URLs), serve it instead:

```bash
# Python
python -m http.server 8000

# Node
npx serve .
```

Then visit `http://localhost:8000`.

## Current state

- All 66 books / 1,189 chapters are structured and trackable.
- Genesis 1-50 each have a built-in chapter game pack (matching + quiz) in `js/packs/01-genesis.js`; other
  books can get their own numbered pack file the same way.
- New per-chapter game packs are added chapter by chapter: ask Claude to build one in the
  format described in `docs/GAME_PACK_FORMAT.md`, paste the JSON into the Import box on
  that chapter's Game tab.
- Word/puzzle games (fill-in-the-blank, word search, unscramble, memory match) are fully
  built, along with the arcade games Garden Trail, Tend the Ground, and Flappy Dove. The other
  arcade games (David's Slingshot, Exodus Escape, Jordan Crossing, Manna Maze, Armor of God,
  Jericho Defense, Sudoku) are registered as "coming soon". Ideas live in `docs/GAME_IDEAS.md`;
  `docs/ADDING_A_GAME.md` shows how to build the next one, using Flappy Dove as the pattern.
- Story mode covers the whole Bible: all 66 books, 294 arcs, and every one of the 1,189 chapters.
  Old Testament (215 arcs): Genesis (15), Exodus (13), Leviticus (8), Numbers (10), Deuteronomy (9),
  Joshua (7), Judges (6), Ruth (1), 1 Samuel (9), 2 Samuel (7), 1 Kings (7), 2 Kings (9), 1 Chronicles (7),
  2 Chronicles (8), Ezra (3), Nehemiah (4), Esther (2), Job (10), Psalms (15), Proverbs (8), Ecclesiastes (3),
  Song of Solomon (1), Isaiah (14), Jeremiah (11), Lamentations (1), Ezekiel (9), Daniel (3), Hosea (2),
  Joel (1), Amos (2), Obadiah (1), Jonah (1), Micah (1), Nahum (1), Habakkuk (1), Zephaniah (1), Haggai (1),
  Zechariah (2), Malachi (1). New Testament (79 arcs): Matthew (9), Mark (6), Luke (8), John (6), Acts (9),
  Romans (5), 1 Corinthians (5), 2 Corinthians (3), Galatians (2), Ephesians (2), and one each for
  Philippians through Jude, except Hebrews (3); Revelation (6).
- Keeping people reading (see `js/habits.js`, `js/celebrate.js`, `js/reminders.js`):
  - **Progress rings** fill as chapters are read: one per book in the Bible tab, and one for the whole
    Bible on the Story home.
  - **Gentle streaks:** every 7 days in a row earns a **rest day** (hold up to 2). Miss a day with one
    saved and it's used automatically, so the streak carries on.
  - **Quick goals:** 5, 10, 15, 30, 45 minutes or an hour a day, in one tap.
  - **Finishing a book** is celebrated with the book's numbers (chapters, verses, days, notes) and a verse.
  - **Monthly recap:** tap-through cards about the month (time, chapters, verses, books, notes, streaks),
    with a different colour, effect (confetti, fireworks, snow, hearts, petals, leaves, stars) and verse
    for each month.
  - **Reading reminders** added to the reader's own calendar: how often, what time, how long
    (`docs/REMINDERS.md`).
- **Reading plans** (Library > Plans, `js/plans.js`): ready-made plans (the Bible in a year, the Gospels in
  30 days, ...), topical studies (Peace when you're anxious, Who is Jesus?, Learning to pray, Forgiveness,
  Courage, Love, Hope in hard times), or your own, made by picking books and a number of days or day by day.
  "Today in your plan" shows on the Story home. **Read a plan with others:** sharing makes an invite link;
  members see each other's progress and can comment on each day (`docs/FRIENDS.md`).
- Progress, notes, game packs, and story-beat completion are always saved in
  `localStorage` on the device. Signing in (Settings > Account) also backs them up to a
  private account and keeps your devices in sync.

## Roadmap

See the bottom of `docs/GAME_PACK_FORMAT.md`. Short version: build out the remaining
arcade games, move game packs into committed JSON files instead of paste-to-import, pull
real scripture text via API for in-app reading, and build real Friends features on top of the
new accounts (shared progress, linked friends).

## Taking notes

Every chapter has a notes document next to the verses. In the reading screens (Bible chapters and Story
readings) there is a **Side by side** switch that shows up on a wide window or a phone turned sideways: the
reading is on the left and your notes on the right, each scrolling on its own.

- Select verses, then **Add to notes** to quote them into your notes at the cursor. Neighbouring verses become one quote.
- The toolbar adds a heading, a bullet, a divider line, a **page break**, or today's date.
- **Preview** shows the formatted notes; **Print** prints them or saves a PDF, and each page break starts a new page.
- Notes are plain text with a few simple marks (`## heading`, `- bullet`, `> quote`, `---`, `===page===`), so they sync, merge and export like before.

## Friends and shared notes

Notes are private. Connect with friends by username (Friends tab), and for any chapter you can switch its note to
**Friends** so they can read it (never edit it), or back to **Private**. The notes area has a **Friends' notes** tab,
also beside the reading in the side-by-side layout. See `docs/FRIENDS.md`, and test it with two accounts once.

## Study help

In any Scripture screen, **Study help** (or **Look up** after selecting verses) opens links to Google, Bible Hub,
Blue Letter Bible, Bible Gateway, Wikipedia and video searches for that passage, and a box to search the web for
anything. This works for everyone with no setup. An AI **Ask a question** box can be added for signed-in readers;
it stays hidden until you set it up, because it has a cost: see `docs/AI_SETUP.md`.


**See also (cross-references):** select a verse and tap Look up to see related verses. The data is free (OpenBible.info, CC-BY) and needs adding once: see [docs/CROSS_REFERENCES.md](docs/CROSS_REFERENCES.md).

**Search:** the Bible tab's search box finds books, sections and every verse (`love one another`, or `"love one another"` for the exact phrase), and goes straight to a reference like `John 3:16`.

## Tests and deploying

```
npm install                  once, then:   npx playwright install chromium
npm test                     everything (unit + browser tests)
npm run test:unit            fast checks, no browser (a few seconds)
npm run test:fast            unit checks plus the quick browser smoke tests
npm run test:e2e             the whole app in a real browser (a few minutes)
npm run test:book -- Matthew every Story stop and crossword in one book
npm run icons                remakes the PNG app icons after you change icons/icon.svg
npm run build                builds the publishable site into _site/
```

The Story's browser tests run one test per book, so they spread across your CPU cores.

Pushing to GitHub runs all of this automatically; a push to `main` is published to
GitHub Pages only if every test passes. Details in `docs/TESTING.md`.
