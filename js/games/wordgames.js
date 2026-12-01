// wordgames.js
// Three data-driven word/puzzle games (fill-in-the-blank, word search, unscramble)
// plus a bonus memory-match game, all sharing small starter data pools below.
// Add more entries to WORD_GAME_VERSES / WORD_SEARCH_SETS any time — nothing else
// needs to change, each game just draws from the pool.

// KJV text is public domain, safe to ship verbatim.
// `book`/`chapter`/`verse` must match the exact names/numbers used in BOOKS
// (js/data.js) and in Story beats, since fillblank and unscramble both use
// StoryEngine.isVerseRead(book, chapter, verse) to only draw on verses the
// reader has actually reached — no spoiling what's still ahead.
const WORD_GAME_VERSES = [
  { ref: "Genesis 1:1", book: "Genesis", chapter: 1, verse: 1, text: "In the beginning God created the ___ and the earth.", answer: "heaven", options: ["heaven", "waters", "light", "garden"] },
  { ref: "Genesis 1:27", book: "Genesis", chapter: 1, verse: 27, text: "So God created man in his own image, in the image of God created he him; male and ___ created he them.", answer: "female", options: ["female", "spirit", "flesh", "likeness"] },
  { ref: "Genesis 2:24", book: "Genesis", chapter: 2, verse: 24, text: "Therefore shall a man leave his father and his mother, and shall cleave unto his wife: and they shall be one ___.", answer: "flesh", options: ["flesh", "spirit", "body", "house"] },
  { ref: "Genesis 3:15", book: "Genesis", chapter: 3, verse: 15, text: "And I will put enmity between thee and the woman, and between thy seed and her seed; it shall bruise thy head, and thou shalt bruise his ___.", answer: "heel", options: ["heel", "hand", "foot", "heart"] },
  { ref: "Genesis 4:7", book: "Genesis", chapter: 4, verse: 7, text: "If thou doest well, shalt thou not be accepted? and if thou doest not well, sin lieth at the ___.", answer: "door", options: ["door", "gate", "table", "window"] },
  { ref: "Genesis 4:9", book: "Genesis", chapter: 4, verse: 9, text: "And the LORD said unto Cain, Where is Abel thy brother? And he said, I know not: Am I my brother's ___?", answer: "keeper", options: ["keeper", "servant", "friend", "helper"] },
  { ref: "Genesis 5:24", book: "Genesis", chapter: 5, verse: 24, text: "And Enoch ___ with God: and he was not; for God took him.", answer: "walked", options: ["walked", "lived", "dwelt", "stayed"] },
  { ref: "Exodus 2:24", book: "Exodus", chapter: 2, verse: 24, text: "And God heard their groaning, and God ___ his covenant with Abraham, with Isaac, and with Jacob.", answer: "remembered", options: ["remembered", "forgot", "forgave", "blessed"] },
  { ref: "Exodus 3:5", book: "Exodus", chapter: 3, verse: 5, text: "And he said, Draw not nigh hither: put off thy shoes from off thy feet, for the place whereon thou standest is ___ ground.", answer: "holy", options: ["holy", "good", "safe", "high"] },
  { ref: "Exodus 4:12", book: "Exodus", chapter: 4, verse: 12, text: "Now therefore go, and I will be with thy ___, and teach thee what thou shalt say.", answer: "mouth", options: ["mouth", "hand", "heart", "tongue"] },
  { ref: "Exodus 14:14", book: "Exodus", chapter: 14, verse: 14, text: "The LORD shall ___ for you, and ye shall hold your peace.", answer: "fight", options: ["fight", "work", "speak", "return"] },
  { ref: "Exodus 15:2", book: "Exodus", chapter: 15, verse: 2, text: "The LORD is my strength and song, and he is become my ___: he is my God, and I will prepare him an habitation; my father’s God, and I will exalt him.", answer: "salvation", options: ["salvation", "deliverer", "fortress", "shepherd"] },
  { ref: "Exodus 15:21", book: "Exodus", chapter: 15, verse: 21, text: "And Miriam answered them, Sing ye to the LORD, for he hath ___ gloriously; the horse and his rider hath he thrown into the sea.", answer: "triumphed", options: ["triumphed", "rejoiced", "spoken", "fought"] },
  { ref: "Exodus 19:4", book: "Exodus", chapter: 19, verse: 4, text: "Ye have seen what I did unto the Egyptians, and how I bare you on eagles’ ___, and brought you unto myself.", answer: "wings", options: ["wings", "arms", "hands", "shoulders"] },
  { ref: "Exodus 20:2", book: "Exodus", chapter: 20, verse: 2, text: "I am the LORD thy God, which have brought thee out of the land of Egypt, out of the house of ___.", answer: "bondage", options: ["bondage", "slavery", "darkness", "captivity"] },
  { ref: "Exodus 20:3", book: "Exodus", chapter: 20, verse: 3, text: "Thou shalt have no ___ gods before me.", answer: "other", options: ["other", "false", "many", "new"] },
  { ref: "Exodus 20:8", book: "Exodus", chapter: 20, verse: 8, text: "Remember the sabbath day, to keep it ___.", answer: "holy", options: ["holy", "quiet", "free", "long"] },
  { ref: "Exodus 20:12", book: "Exodus", chapter: 20, verse: 12, text: "Honour thy father and thy ___: that thy days may be long upon the land which the LORD thy God giveth thee.", answer: "mother", options: ["mother", "brother", "sister", "master"] },
  { ref: "Exodus 22:21", book: "Exodus", chapter: 22, verse: 21, text: "Thou shalt neither vex a stranger, nor ___ him: for ye were strangers in the land of Egypt.", answer: "oppress", options: ["oppress", "hate", "cheat", "ignore"] },
  { ref: "Exodus 24:7", book: "Exodus", chapter: 24, verse: 7, text: "And he took the book of the covenant, and read in the audience of the people: and they said, All that the LORD hath said will we do, and be ___.", answer: "obedient", options: ["obedient", "faithful", "ready", "willing"] },
  { ref: "Exodus 25:8", book: "Exodus", chapter: 25, verse: 8, text: "And let them make me a sanctuary; that I may ___ among them.", answer: "dwell", options: ["dwell", "walk", "rest", "meet"] },
  { ref: "Leviticus 2:13", book: "Leviticus", chapter: 2, verse: 13, text: "With all thine offerings thou shalt offer ___.", answer: "salt", options: ["salt", "oil", "bread", "incense"] },
  { ref: "Leviticus 4:31", book: "Leviticus", chapter: 4, verse: 31, text: "And the priest shall make an atonement for him, and it shall be ___ him.", answer: "forgiven", options: ["forgiven", "given", "shown", "counted"] },
  { ref: "Leviticus 6:13", book: "Leviticus", chapter: 6, verse: 13, text: "The fire shall ever be ___ upon the altar; it shall never go out.", answer: "burning", options: ["burning", "kindled", "shining", "rising"] },
  { ref: "Leviticus 9:24", book: "Leviticus", chapter: 9, verse: 24, text: "Which when all the people saw, they ___, and fell on their faces.", answer: "shouted", options: ["shouted", "wept", "sang", "prayed"] },
  { ref: "Leviticus 11:44", book: "Leviticus", chapter: 11, verse: 44, text: "For I am the LORD your God: ye shall therefore sanctify yourselves, and ye shall be holy; for I am ___:", answer: "holy", options: ["holy", "clean", "pure", "good"] },
  { ref: "Leviticus 17:11", book: "Leviticus", chapter: 17, verse: 11, text: "For the life of the flesh is in the ___: and I have given it to you upon the altar to make an atonement for your souls.", answer: "blood", options: ["blood", "bone", "breath", "heart"] },
  { ref: "Leviticus 19:2", book: "Leviticus", chapter: 19, verse: 2, text: "Ye shall be holy: for I the LORD your God am ___.", answer: "holy", options: ["holy", "great", "near", "just"] },
  { ref: "Leviticus 19:18", book: "Leviticus", chapter: 19, verse: 18, text: "Thou shalt love thy ___ as thyself: I am the LORD.", answer: "neighbour", options: ["neighbour", "brother", "father", "friend"] },
  { ref: "Leviticus 25:10", book: "Leviticus", chapter: 25, verse: 10, text: "And ye shall hallow the fiftieth year, and proclaim ___ throughout all the land unto all the inhabitants thereof.", answer: "liberty", options: ["liberty", "peace", "justice", "mercy"] },
  { ref: "Leviticus 26:12", book: "Leviticus", chapter: 26, verse: 12, text: "And I will ___ among you, and will be your God, and ye shall be my people.", answer: "walk", options: ["walk", "dwell", "live", "rest"] },
  { ref: "Numbers 6:24", book: "Numbers", chapter: 6, verse: 24, text: "The LORD ___ thee, and keep thee:", answer: "bless", options: ["bless", "guide", "save", "hold"] },
  { ref: "Numbers 6:25", book: "Numbers", chapter: 6, verse: 25, text: "The LORD make his face ___ upon thee, and be gracious unto thee:", answer: "shine", options: ["shine", "turn", "smile", "look"] },
  { ref: "Numbers 9:18", book: "Numbers", chapter: 9, verse: 18, text: "At the commandment of the LORD the children of Israel journeyed, and at the commandment of the LORD they ___:", answer: "pitched", options: ["pitched", "rested", "waited", "stopped"] },
  { ref: "Numbers 12:3", book: "Numbers", chapter: 12, verse: 3, text: "(Now the man Moses was very ___, above all the men which were upon the face of the earth.)", answer: "meek", options: ["meek", "wise", "bold", "old"] },
  { ref: "Numbers 14:18", book: "Numbers", chapter: 14, verse: 18, text: "The LORD is longsuffering, and of great ___, forgiving iniquity and transgression,", answer: "mercy", options: ["mercy", "power", "glory", "patience"] },
  { ref: "Numbers 18:20", book: "Numbers", chapter: 18, verse: 20, text: "I am thy part and thine ___ among the children of Israel.", answer: "inheritance", options: ["inheritance", "portion", "reward", "strength"] },
  { ref: "Numbers 21:9", book: "Numbers", chapter: 21, verse: 9, text: "If a serpent had bitten any man, when he beheld the serpent of brass, he ___.", answer: "lived", options: ["lived", "died", "fled", "prayed"] },
  { ref: "Numbers 23:19", book: "Numbers", chapter: 23, verse: 19, text: "God is not a man, that he should ___; neither the son of man, that he should repent:", answer: "lie", options: ["lie", "fail", "sleep", "change"] },
  { ref: "Numbers 24:17", book: "Numbers", chapter: 24, verse: 17, text: "There shall come a ___ out of Jacob, and a Sceptre shall rise out of Israel,", answer: "Star", options: ["Star", "King", "Light", "Prophet"] },
  { ref: "Numbers 32:23", book: "Numbers", chapter: 32, verse: 23, text: "And be sure your ___ will find you out.", answer: "sin", options: ["sin", "past", "guilt", "shame"] },
  { ref: "Deuteronomy 4:29", book: "Deuteronomy", chapter: 4, verse: 29, text: "Thou shalt find him, if thou seek him with all thy ___ and with all thy soul.", answer: "heart", options: ["heart", "strength", "might", "mind"] },
  { ref: "Deuteronomy 6:4", book: "Deuteronomy", chapter: 6, verse: 4, text: "Hear, O Israel: The LORD our God is ___ LORD:", answer: "one", options: ["one", "the", "our", "holy"] },
  { ref: "Deuteronomy 6:5", book: "Deuteronomy", chapter: 6, verse: 5, text: "And thou shalt ___ the LORD thy God with all thine heart, and with all thy soul, and with all thy might.", answer: "love", options: ["love", "serve", "fear", "praise"] },
  { ref: "Deuteronomy 8:3", book: "Deuteronomy", chapter: 8, verse: 3, text: "Man doth not live by ___ only, but by every word that proceedeth out of the mouth of the LORD doth man live.", answer: "bread", options: ["bread", "water", "manna", "work"] },
  { ref: "Deuteronomy 10:12", book: "Deuteronomy", chapter: 10, verse: 12, text: "What doth the LORD thy God require of thee, but to fear the LORD thy God, to ___ in all his ways, and to love him,", answer: "walk", options: ["walk", "stand", "rest", "trust"] },
  { ref: "Deuteronomy 15:11", book: "Deuteronomy", chapter: 15, verse: 11, text: "Thou shalt open thine ___ wide unto thy brother, to thy poor, and to thy needy, in thy land.", answer: "hand", options: ["hand", "heart", "door", "house"] },
  { ref: "Deuteronomy 18:15", book: "Deuteronomy", chapter: 18, verse: 15, text: "The LORD thy God will raise up unto thee a ___ from the midst of thee, of thy brethren, like unto me; unto him ye shall hearken;", answer: "Prophet", options: ["Prophet", "King", "Priest", "Judge"] },
  { ref: "Deuteronomy 29:29", book: "Deuteronomy", chapter: 29, verse: 29, text: "The ___ things belong unto the LORD our God: but those things which are revealed belong unto us and to our children for ever,", answer: "secret", options: ["secret", "hidden", "holy", "great"] },
  { ref: "Deuteronomy 30:19", book: "Deuteronomy", chapter: 30, verse: 19, text: "I have set before you life and death, blessing and cursing: therefore choose ___,", answer: "life", options: ["life", "wisely", "now", "well"] },
  { ref: "Deuteronomy 31:6", book: "Deuteronomy", chapter: 31, verse: 6, text: "Be strong and of a good courage, fear not, nor be afraid of them: for the LORD thy God, he it is that doth go with thee; he will not fail thee, nor ___ thee.", answer: "forsake", options: ["forsake", "leave", "forget", "fear"] },
  { ref: "Deuteronomy 33:27", book: "Deuteronomy", chapter: 33, verse: 27, text: "The eternal God is thy refuge, and underneath are the everlasting ___:", answer: "arms", options: ["arms", "rocks", "hills", "wings"] },
  { ref: "Joshua 1:8", book: "Joshua", chapter: 1, verse: 8, text: "This book of the law shall not depart out of thy mouth; but thou shalt ___ therein day and night,", answer: "meditate", options: ["meditate", "rest", "walk", "dwell"] },
  { ref: "Joshua 4:24", book: "Joshua", chapter: 4, verse: 24, text: "That all the people of the earth might know the hand of the LORD, that it is ___:", answer: "mighty", options: ["mighty", "near", "holy", "good"] },
  { ref: "Joshua 6:20", book: "Joshua", chapter: 6, verse: 20, text: "When the people heard the sound of the trumpet, and the people shouted with a great shout, that the wall fell down ___,", answer: "flat", options: ["flat", "slowly", "apart", "outward"] },
  { ref: "Joshua 10:13", book: "Joshua", chapter: 10, verse: 13, text: "So the ___ stood still in the midst of heaven, and hasted not to go down about a whole day.", answer: "sun", options: ["sun", "moon", "cloud", "star"] },
  { ref: "Joshua 21:45", book: "Joshua", chapter: 21, verse: 45, text: "There failed not ought of any good thing which the LORD had spoken unto the house of Israel; all came to ___.", answer: "pass", options: ["pass", "nothing", "light", "rest"] },
  { ref: "Joshua 23:11", book: "Joshua", chapter: 23, verse: 11, text: "Take good heed therefore unto yourselves, that ye ___ the LORD your God.", answer: "love", options: ["love", "fear", "seek", "praise"] },
  { ref: "Joshua 24:15", book: "Joshua", chapter: 24, verse: 15, text: "But as for me and my ___, we will serve the LORD.", answer: "house", options: ["house", "people", "children", "city"] },
  { ref: "Judges 2:10", book: "Judges", chapter: 2, verse: 10, text: "There arose another generation after them, which knew not the LORD, nor yet the ___ which he had done for Israel.", answer: "works", options: ["works", "wonders", "laws", "battles"] },
  { ref: "Judges 5:31", book: "Judges", chapter: 5, verse: 31, text: "But let them that love him be as the ___ when he goeth forth in his might.", answer: "sun", options: ["sun", "morning", "lion", "river"] },
  { ref: "Judges 6:12", book: "Judges", chapter: 6, verse: 12, text: "The LORD is with thee, thou mighty man of ___.", answer: "valour", options: ["valour", "faith", "war", "God"] },
  { ref: "Judges 7:20", book: "Judges", chapter: 7, verse: 20, text: "The sword of the LORD, and of ___.", answer: "Gideon", options: ["Gideon", "Israel", "Barak", "Joshua"] },
  { ref: "Judges 8:23", book: "Judges", chapter: 8, verse: 23, text: "I will not rule over you, neither shall my son rule over you: the ___ shall rule over you.", answer: "LORD", options: ["LORD", "king", "judge", "law"] },
  { ref: "Judges 10:15", book: "Judges", chapter: 10, verse: 15, text: "We have sinned: do thou unto us whatsoever seemeth good unto thee; ___ us only, we pray thee, this day.", answer: "deliver", options: ["deliver", "forgive", "bless", "spare"] },
  { ref: "Judges 16:28", book: "Judges", chapter: 16, verse: 28, text: "O Lord GOD, remember me, I pray thee, and ___ me, I pray thee, only this once,", answer: "strengthen", options: ["strengthen", "forgive", "save", "help"] },
  { ref: "Judges 17:6", book: "Judges", chapter: 17, verse: 6, text: "In those days there was no king in Israel, but every man did that which was right in his own ___.", answer: "eyes", options: ["eyes", "heart", "house", "way"] },
  { ref: "Judges 21:25", book: "Judges", chapter: 21, verse: 25, text: "In those days there was no ___ in Israel: every man did that which was right in his own eyes.", answer: "king", options: ["king", "judge", "law", "priest"] },
  { ref: "Ruth 1:16", book: "Ruth", chapter: 1, verse: 16, text: "Whither thou goest, I will go; and where thou lodgest, I will lodge: thy people shall be my people, and thy God my ___:", answer: "God", options: ["God", "home", "land", "house"] },
  { ref: "Ruth 2:12", book: "Ruth", chapter: 2, verse: 12, text: "A full reward be given thee of the LORD God of Israel, under whose ___ thou art come to trust.", answer: "wings", options: ["wings", "hand", "roof", "name"] },
  { ref: "Ruth 3:11", book: "Ruth", chapter: 3, verse: 11, text: "All the city of my people doth know that thou art a ___ woman.", answer: "virtuous", options: ["virtuous", "kind", "faithful", "wise"] },
  { ref: "Ruth 4:14", book: "Ruth", chapter: 4, verse: 14, text: "Blessed be the LORD, which hath not left thee this day without a ___,", answer: "kinsman", options: ["kinsman", "friend", "son", "home"] },
  { ref: "Joshua 1:9", book: "Joshua", chapter: 1, verse: 9, text: "Be strong and of a good courage; be not afraid, neither be thou ___.", answer: "dismayed", options: ["dismayed", "silent", "weary", "hidden"] },
// --- 1 Samuel (generated) ---
  { ref: "1 Samuel 1:27", book: "1 Samuel", chapter: 1, verse: 27, text: "For this child I prayed; and the LORD hath given me my ___ which I asked of him:", answer: "petition", options: ["petition", "son", "blessing", "heart"] },
  { ref: "1 Samuel 2:2", book: "1 Samuel", chapter: 2, verse: 2, text: "There is none holy as the LORD: for there is none beside thee: neither is there any ___ like our God.", answer: "rock", options: ["rock", "king", "light", "shield"] },
  { ref: "1 Samuel 3:10", book: "1 Samuel", chapter: 3, verse: 10, text: "Then Samuel answered, Speak; for thy servant ___.", answer: "heareth", options: ["heareth", "waiteth", "prayeth", "resteth"] },
  { ref: "1 Samuel 7:12", book: "1 Samuel", chapter: 7, verse: 12, text: "Hitherto hath the LORD ___ us.", answer: "helped", options: ["helped", "led", "kept", "blessed"] },
  { ref: "1 Samuel 12:24", book: "1 Samuel", chapter: 12, verse: 24, text: "Only fear the LORD, and serve him in truth with all your heart: for consider how ___ things he hath done for you.", answer: "great", options: ["great", "many", "good", "mighty"] },
  { ref: "1 Samuel 15:22", book: "1 Samuel", chapter: 15, verse: 22, text: "Behold, to ___ is better than sacrifice, and to hearken than the fat of rams.", answer: "obey", options: ["obey", "pray", "give", "fast"] },
  { ref: "1 Samuel 16:7", book: "1 Samuel", chapter: 16, verse: 7, text: "For man looketh on the outward appearance, but the LORD looketh on the ___.", answer: "heart", options: ["heart", "soul", "hands", "face"] },
  { ref: "1 Samuel 17:47", book: "1 Samuel", chapter: 17, verse: 47, text: "For the battle is the LORD’s, and he will give you into our ___.", answer: "hands", options: ["hands", "camp", "land", "power"] },
  { ref: "1 Samuel 30:6", book: "1 Samuel", chapter: 30, verse: 6, text: "But David ___ himself in the LORD his God.", answer: "encouraged", options: ["encouraged", "hid", "humbled", "comforted"] },
// --- 2 Samuel (generated) ---
  { ref: "2 Samuel 1:19", book: "2 Samuel", chapter: 1, verse: 19, text: "The beauty of Israel is slain upon thy high places: how are the ___ fallen!", answer: "mighty", options: ["mighty", "proud", "great", "strong"] },
  { ref: "2 Samuel 6:14", book: "2 Samuel", chapter: 6, verse: 14, text: "And David ___ before the LORD with all his might;", answer: "danced", options: ["danced", "sang", "knelt", "prayed"] },
  { ref: "2 Samuel 7:22", book: "2 Samuel", chapter: 7, verse: 22, text: "Wherefore thou art great, O LORD God: for there is none ___ thee,", answer: "like", options: ["like", "before", "beside", "above"] },
  { ref: "2 Samuel 12:7", book: "2 Samuel", chapter: 12, verse: 7, text: "And Nathan said to David, Thou art the ___.", answer: "man", options: ["man", "king", "one", "servant"] },
  { ref: "2 Samuel 12:13", book: "2 Samuel", chapter: 12, verse: 13, text: "And David said unto Nathan, I have ___ against the LORD.", answer: "sinned", options: ["sinned", "spoken", "fought", "turned"] },
  { ref: "2 Samuel 18:33", book: "2 Samuel", chapter: 18, verse: 33, text: "O my son Absalom, my son, my son Absalom! would God I had ___ for thee,", answer: "died", options: ["died", "wept", "fought", "prayed"] },
  { ref: "2 Samuel 22:2", book: "2 Samuel", chapter: 22, verse: 2, text: "And he said, The LORD is my ___, and my fortress, and my deliverer;", answer: "rock", options: ["rock", "king", "light", "song"] },
  { ref: "2 Samuel 22:31", book: "2 Samuel", chapter: 22, verse: 31, text: "As for God, his way is ___;", answer: "perfect", options: ["perfect", "hidden", "holy", "high"] },
  { ref: "2 Samuel 24:24", book: "2 Samuel", chapter: 24, verse: 24, text: "Neither will I offer burnt offerings unto the LORD my God of that which doth cost me ___.", answer: "nothing", options: ["nothing", "little", "silver", "much"] },
// --- 1 Kings (generated) ---
  { ref: "1 Kings 3:9", book: "1 Kings", chapter: 3, verse: 9, text: "Give therefore thy servant an ___ heart to judge thy people,", answer: "understanding", options: ["understanding", "obedient", "humble", "honest"] },
  { ref: "1 Kings 8:27", book: "1 Kings", chapter: 8, verse: 27, text: "Behold, the heaven and heaven of heavens cannot ___ thee;", answer: "contain", options: ["contain", "praise", "hide", "reach"] },
  { ref: "1 Kings 8:56", book: "1 Kings", chapter: 8, verse: 56, text: "There hath not failed one ___ of all his good promise,", answer: "word", options: ["word", "day", "thing", "part"] },
  { ref: "1 Kings 10:7", book: "1 Kings", chapter: 10, verse: 7, text: "The ___ was not told me:", answer: "half", options: ["half", "truth", "story", "rest"] },
  { ref: "1 Kings 18:21", book: "1 Kings", chapter: 18, verse: 21, text: "How long halt ye between two ___?", answer: "opinions", options: ["opinions", "gods", "kings", "mountains"] },
  { ref: "1 Kings 18:39", book: "1 Kings", chapter: 18, verse: 39, text: "The LORD, he is the ___; the LORD, he is the God.", answer: "God", options: ["God", "King", "Lord", "One"] },
  { ref: "1 Kings 19:12", book: "1 Kings", chapter: 19, verse: 12, text: "And after the fire a still small ___.", answer: "voice", options: ["voice", "wind", "light", "cloud"] },
  { ref: "1 Kings 22:14", book: "1 Kings", chapter: 22, verse: 14, text: "What the LORD saith unto me, that will I ___.", answer: "speak", options: ["speak", "do", "write", "keep"] },
// --- 2 Kings (generated) ---
  { ref: "2 Kings 2:9", book: "2 Kings", chapter: 2, verse: 9, text: "I pray thee, let a ___ portion of thy spirit be upon me.", answer: "double", options: ["double", "small", "full", "first"] },
  { ref: "2 Kings 2:14", book: "2 Kings", chapter: 2, verse: 14, text: "Where is the LORD God of ___?", answer: "Elijah", options: ["Elijah", "Israel", "Moses", "Abraham"] },
  { ref: "2 Kings 5:14", book: "2 Kings", chapter: 5, verse: 14, text: "His flesh came again like unto the flesh of a little child, and he was ___.", answer: "clean", options: ["clean", "healed", "whole", "glad"] },
  { ref: "2 Kings 6:16", book: "2 Kings", chapter: 6, verse: 16, text: "Fear not: for they that be with us are ___ than they that be with them.", answer: "more", options: ["more", "stronger", "braver", "wiser"] },
  { ref: "2 Kings 6:17", book: "2 Kings", chapter: 6, verse: 17, text: "LORD, I pray thee, open his ___, that he may see.", answer: "eyes", options: ["eyes", "heart", "mind", "ears"] },
  { ref: "2 Kings 7:9", book: "2 Kings", chapter: 7, verse: 9, text: "We do not well: this day is a day of good ___,", answer: "tidings", options: ["tidings", "harvest", "fortune", "cheer"] },
  { ref: "2 Kings 19:15", book: "2 Kings", chapter: 19, verse: 15, text: "Thou art the God, even thou ___, of all the kingdoms of the earth;", answer: "alone", options: ["alone", "only", "above", "Lord"] },
  { ref: "2 Kings 23:25", book: "2 Kings", chapter: 23, verse: 25, text: "That turned to the LORD with all his heart, and with all his soul, and with all his ___,", answer: "might", options: ["might", "mind", "strength", "house"] },
// --- 1 Chronicles (generated) ---
  { ref: "1 Chronicles 4:10", book: "1 Chronicles", chapter: 4, verse: 10, text: "Oh that thou wouldest bless me indeed, and enlarge my ___,", answer: "coast", options: ["coast", "house", "heart", "land"] },
  { ref: "1 Chronicles 5:20", book: "1 Chronicles", chapter: 5, verse: 20, text: "They cried to God in the battle, and he was intreated of them; because they put their ___ in him.", answer: "trust", options: ["trust", "hope", "faith", "hearts"] },
  { ref: "1 Chronicles 12:32", book: "1 Chronicles", chapter: 12, verse: 32, text: "Men that had understanding of the ___, to know what Israel ought to do;", answer: "times", options: ["times", "law", "stars", "land"] },
  { ref: "1 Chronicles 16:11", book: "1 Chronicles", chapter: 16, verse: 11, text: "Seek the LORD and his strength, seek his ___ continually.", answer: "face", options: ["face", "word", "way", "house"] },
  { ref: "1 Chronicles 16:34", book: "1 Chronicles", chapter: 16, verse: 34, text: "O give thanks unto the LORD; for he is good; for his ___ endureth for ever.", answer: "mercy", options: ["mercy", "truth", "word", "kingdom"] },
  { ref: "1 Chronicles 28:9", book: "1 Chronicles", chapter: 28, verse: 9, text: "If thou seek him, he will be ___ of thee;", answer: "found", options: ["found", "heard", "known", "near"] },
  { ref: "1 Chronicles 29:11", book: "1 Chronicles", chapter: 29, verse: 11, text: "Thine, O LORD, is the greatness, and the power, and the ___, and the victory, and the majesty:", answer: "glory", options: ["glory", "kingdom", "honour", "strength"] },
  { ref: "1 Chronicles 29:14", book: "1 Chronicles", chapter: 29, verse: 14, text: "For all things come of thee, and of thine ___ have we given thee.", answer: "own", options: ["own", "hand", "house", "store"] },
// --- 2 Chronicles (generated) ---
  { ref: "2 Chronicles 5:13", book: "2 Chronicles", chapter: 5, verse: 13, text: "For he is good; for his ___ endureth for ever:", answer: "mercy", options: ["mercy", "love", "word", "glory"] },
  { ref: "2 Chronicles 7:14", book: "2 Chronicles", chapter: 7, verse: 14, text: "If my people, which are called by my name, shall ___ themselves, and pray, and seek my face, and turn from their wicked ways;", answer: "humble", options: ["humble", "gather", "cleanse", "prepare"] },
  { ref: "2 Chronicles 14:11", book: "2 Chronicles", chapter: 14, verse: 11, text: "Help us, O LORD our God; for we ___ on thee,", answer: "rest", options: ["rest", "wait", "call", "lean"] },
  { ref: "2 Chronicles 15:2", book: "2 Chronicles", chapter: 15, verse: 2, text: "The LORD is with you, while ye be with him; and if ye seek him, he will be ___ of you;", answer: "found", options: ["found", "heard", "near", "proud"] },
  { ref: "2 Chronicles 16:9", book: "2 Chronicles", chapter: 16, verse: 9, text: "For the eyes of the LORD run to and fro throughout the whole earth, to shew himself ___ in the behalf of them whose heart is perfect toward him.", answer: "strong", options: ["strong", "kind", "near", "faithful"] },
  { ref: "2 Chronicles 20:12", book: "2 Chronicles", chapter: 20, verse: 12, text: "Neither know we what to do: but our ___ are upon thee.", answer: "eyes", options: ["eyes", "hopes", "hearts", "hands"] },
  { ref: "2 Chronicles 20:15", book: "2 Chronicles", chapter: 20, verse: 15, text: "For the battle is not yours, but ___.", answer: "God’s", options: ["God’s", "mine", "Judah’s", "the king’s"] },
  { ref: "2 Chronicles 30:9", book: "2 Chronicles", chapter: 30, verse: 9, text: "For the LORD your God is gracious and ___, and will not turn away his face from you, if ye return unto him.", answer: "merciful", options: ["merciful", "mighty", "holy", "faithful"] },
  { ref: "2 Chronicles 32:8", book: "2 Chronicles", chapter: 32, verse: 8, text: "With him is an arm of flesh; but with us is the LORD our God to ___ us, and to fight our battles.", answer: "help", options: ["help", "lead", "save", "keep"] },
// --- Ezra (generated) ---
  { ref: "Ezra 3:11", book: "Ezra", chapter: 3, verse: 11, text: "Because he is good, for his ___ endureth for ever toward Israel.", answer: "mercy", options: ["mercy", "truth", "kingdom", "glory"] },
  { ref: "Ezra 7:10", book: "Ezra", chapter: 7, verse: 10, text: "For Ezra had prepared his heart to seek the law of the LORD, and to do it, and to ___ in Israel statutes and judgments.", answer: "teach", options: ["teach", "write", "judge", "sing"] },
  { ref: "Ezra 8:22", book: "Ezra", chapter: 8, verse: 22, text: "The hand of our God is upon all them for ___ that seek him;", answer: "good", options: ["good", "ever", "peace", "strength"] },
  { ref: "Ezra 9:6", book: "Ezra", chapter: 9, verse: 6, text: "O my God, I am ashamed and blush to lift up my ___ to thee,", answer: "face", options: ["face", "hands", "eyes", "voice"] },
// --- Nehemiah (generated) ---
  { ref: "Nehemiah 2:18", book: "Nehemiah", chapter: 2, verse: 18, text: "Let us rise up and ___.", answer: "build", options: ["build", "go", "fight", "pray"] },
  { ref: "Nehemiah 4:6", book: "Nehemiah", chapter: 4, verse: 6, text: "For the people had a mind to ___.", answer: "work", options: ["work", "pray", "fight", "rest"] },
  { ref: "Nehemiah 6:3", book: "Nehemiah", chapter: 6, verse: 3, text: "I am doing a great ___, so that I cannot come down:", answer: "work", options: ["work", "thing", "wall", "deed"] },
  { ref: "Nehemiah 8:10", book: "Nehemiah", chapter: 8, verse: 10, text: "For the joy of the LORD is your ___.", answer: "strength", options: ["strength", "song", "portion", "reward"] },
  { ref: "Nehemiah 9:17", book: "Nehemiah", chapter: 9, verse: 17, text: "But thou art a God ready to ___, gracious and merciful,", answer: "pardon", options: ["pardon", "help", "hear", "judge"] },
  { ref: "Nehemiah 13:31", book: "Nehemiah", chapter: 13, verse: 31, text: "Remember me, O my God, for ___.", answer: "good", options: ["good", "ever", "mercy", "peace"] },
// --- Esther (generated) ---
  { ref: "Esther 4:14", book: "Esther", chapter: 4, verse: 14, text: "And who knoweth whether thou art come to the kingdom for such a ___ as this?", answer: "time", options: ["time", "day", "cause", "people"] },
  { ref: "Esther 4:16", book: "Esther", chapter: 4, verse: 16, text: "And if I ___, I perish.", answer: "perish", options: ["perish", "fail", "fall", "die"] },
// --- Job (generated) ---
  { ref: "Job 1:21", book: "Job", chapter: 1, verse: 21, text: "The LORD gave, and the LORD hath taken away; blessed be the ___ of the LORD.", answer: "name", options: ["name", "hand", "word", "house"] },
  { ref: "Job 13:15", book: "Job", chapter: 13, verse: 15, text: "Though he slay me, yet will I ___ in him:", answer: "trust", options: ["trust", "hope", "rest", "wait"] },
  { ref: "Job 14:1", book: "Job", chapter: 14, verse: 1, text: "Man that is born of a woman is of few days, and full of ___.", answer: "trouble", options: ["trouble", "sorrow", "hope", "years"] },
  { ref: "Job 19:25", book: "Job", chapter: 19, verse: 25, text: "For I know that my ___ liveth, and that he shall stand at the latter day upon the earth:", answer: "redeemer", options: ["redeemer", "father", "saviour", "friend"] },
  { ref: "Job 23:10", book: "Job", chapter: 23, verse: 10, text: "When he hath tried me, I shall come forth as ___.", answer: "gold", options: ["gold", "silver", "light", "fire"] },
  { ref: "Job 28:28", book: "Job", chapter: 28, verse: 28, text: "Behold, the fear of the Lord, that is ___; and to depart from evil is understanding.", answer: "wisdom", options: ["wisdom", "life", "peace", "strength"] },
  { ref: "Job 38:4", book: "Job", chapter: 38, verse: 4, text: "Where wast thou when I laid the ___ of the earth?", answer: "foundations", options: ["foundations", "mountains", "pillars", "waters"] },
  { ref: "Job 42:5", book: "Job", chapter: 42, verse: 5, text: "I have heard of thee by the hearing of the ear: but now mine ___ seeth thee.", answer: "eye", options: ["eye", "heart", "soul", "spirit"] },
// --- Psalms (generated) ---
  { ref: "Psalms 1:3", book: "Psalms", chapter: 1, verse: 3, text: "And he shall be like a ___ planted by the rivers of water,", answer: "tree", options: ["tree", "vine", "flower", "seed"] },
  { ref: "Psalms 19:1", book: "Psalms", chapter: 19, verse: 1, text: "The heavens declare the ___ of God; and the firmament sheweth his handywork.", answer: "glory", options: ["glory", "power", "name", "love"] },
  { ref: "Psalms 23:1", book: "Psalms", chapter: 23, verse: 1, text: "The LORD is my ___; I shall not want.", answer: "shepherd", options: ["shepherd", "light", "rock", "king"] },
  { ref: "Psalms 27:1", book: "Psalms", chapter: 27, verse: 1, text: "The LORD is my light and my salvation; whom shall I ___?", answer: "fear", options: ["fear", "serve", "seek", "praise"] },
  { ref: "Psalms 30:5", book: "Psalms", chapter: 30, verse: 5, text: "Weeping may endure for a night, but ___ cometh in the morning.", answer: "joy", options: ["joy", "light", "peace", "help"] },
  { ref: "Psalms 34:8", book: "Psalms", chapter: 34, verse: 8, text: "O taste and see that the LORD is ___:", answer: "good", options: ["good", "near", "holy", "great"] },
  { ref: "Psalms 37:4", book: "Psalms", chapter: 37, verse: 4, text: "Delight thyself also in the LORD; and he shall give thee the ___ of thine heart.", answer: "desires", options: ["desires", "wishes", "secrets", "thoughts"] },
  { ref: "Psalms 42:1", book: "Psalms", chapter: 42, verse: 1, text: "As the hart panteth after the water brooks, so panteth my ___ after thee, O God.", answer: "soul", options: ["soul", "heart", "spirit", "mind"] },
  { ref: "Psalms 46:1", book: "Psalms", chapter: 46, verse: 1, text: "God is our refuge and strength, a very present ___ in trouble.", answer: "help", options: ["help", "friend", "light", "shield"] },
  { ref: "Psalms 46:10", book: "Psalms", chapter: 46, verse: 10, text: "Be ___, and know that I am God:", answer: "still", options: ["still", "strong", "glad", "calm"] },
  { ref: "Psalms 51:10", book: "Psalms", chapter: 51, verse: 10, text: "Create in me a clean ___, O God; and renew a right spirit within me.", answer: "heart", options: ["heart", "mind", "soul", "life"] },
  { ref: "Psalms 55:22", book: "Psalms", chapter: 55, verse: 22, text: "Cast thy ___ upon the LORD, and he shall sustain thee:", answer: "burden", options: ["burden", "care", "sorrow", "net"] },
  { ref: "Psalms 63:3", book: "Psalms", chapter: 63, verse: 3, text: "Because thy lovingkindness is better than ___, my lips shall praise thee.", answer: "life", options: ["life", "wine", "gold", "riches"] },
  { ref: "Psalms 67:1", book: "Psalms", chapter: 67, verse: 1, text: "God be merciful unto us, and bless us; and cause his face to ___ upon us;", answer: "shine", options: ["shine", "look", "smile", "rest"] },
  { ref: "Psalms 72:19", book: "Psalms", chapter: 72, verse: 19, text: "And let the whole earth be filled with his ___;", answer: "glory", options: ["glory", "praise", "light", "peace"] },
  { ref: "Psalms 73:26", book: "Psalms", chapter: 73, verse: 26, text: "God is the strength of my heart, and my ___ for ever.", answer: "portion", options: ["portion", "song", "shield", "king"] },
  { ref: "Psalms 78:4", book: "Psalms", chapter: 78, verse: 4, text: "Shewing to the generation to come the ___ of the LORD,", answer: "praises", options: ["praises", "stories", "laws", "wonders"] },
  { ref: "Psalms 84:10", book: "Psalms", chapter: 84, verse: 10, text: "For a day in thy courts is better than a ___.", answer: "thousand", options: ["thousand", "year", "lifetime", "hundred"] },
  { ref: "Psalms 89:1", book: "Psalms", chapter: 89, verse: 1, text: "I will sing of the ___ of the LORD for ever:", answer: "mercies", options: ["mercies", "works", "wonders", "praises"] },
  { ref: "Psalms 90:12", book: "Psalms", chapter: 90, verse: 12, text: "So teach us to number our days, that we may apply our hearts unto ___.", answer: "wisdom", options: ["wisdom", "joy", "truth", "peace"] },
  { ref: "Psalms 96:1", book: "Psalms", chapter: 96, verse: 1, text: "O sing unto the LORD a ___ song:", answer: "new", options: ["new", "glad", "loud", "holy"] },
  { ref: "Psalms 100:4", book: "Psalms", chapter: 100, verse: 4, text: "Enter into his gates with ___, and into his courts with praise:", answer: "thanksgiving", options: ["thanksgiving", "singing", "gladness", "rejoicing"] },
  { ref: "Psalms 103:12", book: "Psalms", chapter: 103, verse: 12, text: "As far as the east is from the west, so far hath he removed our ___ from us.", answer: "transgressions", options: ["transgressions", "sorrows", "burdens", "enemies"] },
  { ref: "Psalms 106:1", book: "Psalms", chapter: 106, verse: 1, text: "O give thanks unto the LORD; for he is good: for his ___ endureth for ever.", answer: "mercy", options: ["mercy", "truth", "word", "love"] },
  { ref: "Psalms 107:2", book: "Psalms", chapter: 107, verse: 2, text: "Let the redeemed of the LORD say ___,", answer: "so", options: ["so", "amen", "yes", "thanks"] },
  { ref: "Psalms 116:1", book: "Psalms", chapter: 116, verse: 1, text: "I love the LORD, because he hath heard my ___ and my supplications.", answer: "voice", options: ["voice", "prayer", "song", "cry"] },
  { ref: "Psalms 118:24", book: "Psalms", chapter: 118, verse: 24, text: "This is the day which the LORD hath made; we will ___ and be glad in it.", answer: "rejoice", options: ["rejoice", "sing", "rest", "pray"] },
  { ref: "Psalms 119:11", book: "Psalms", chapter: 119, verse: 11, text: "Thy word have I hid in mine ___, that I might not sin against thee.", answer: "heart", options: ["heart", "mind", "house", "mouth"] },
  { ref: "Psalms 119:105", book: "Psalms", chapter: 119, verse: 105, text: "Thy word is a ___ unto my feet, and a light unto my path.", answer: "lamp", options: ["lamp", "guide", "rock", "staff"] },
  { ref: "Psalms 121:2", book: "Psalms", chapter: 121, verse: 2, text: "My help cometh from the LORD, which made ___ and earth.", answer: "heaven", options: ["heaven", "sea", "light", "man"] },
  { ref: "Psalms 126:5", book: "Psalms", chapter: 126, verse: 5, text: "They that sow in tears shall reap in ___.", answer: "joy", options: ["joy", "peace", "plenty", "hope"] },
  { ref: "Psalms 130:1", book: "Psalms", chapter: 130, verse: 1, text: "Out of the ___ have I cried unto thee, O LORD.", answer: "depths", options: ["depths", "darkness", "night", "valley"] },
  { ref: "Psalms 133:1", book: "Psalms", chapter: 133, verse: 1, text: "Behold, how good and how pleasant it is for brethren to dwell together in ___!", answer: "unity", options: ["unity", "peace", "love", "Zion"] },
  { ref: "Psalms 136:1", book: "Psalms", chapter: 136, verse: 1, text: "O give thanks unto the LORD; for he is good: for his mercy ___ for ever.", answer: "endureth", options: ["endureth", "abideth", "shineth", "liveth"] },
  { ref: "Psalms 139:14", book: "Psalms", chapter: 139, verse: 14, text: "I will praise thee; for I am fearfully and ___ made:", answer: "wonderfully", options: ["wonderfully", "carefully", "perfectly", "lovingly"] },
  { ref: "Psalms 143:10", book: "Psalms", chapter: 143, verse: 10, text: "Teach me to do thy ___; for thou art my God:", answer: "will", options: ["will", "work", "word", "way"] },
  { ref: "Psalms 147:3", book: "Psalms", chapter: 147, verse: 3, text: "He healeth the broken in heart, and bindeth up their ___.", answer: "wounds", options: ["wounds", "hands", "sorrows", "hearts"] },
  { ref: "Psalms 150:6", book: "Psalms", chapter: 150, verse: 6, text: "Let every thing that hath ___ praise the LORD.", answer: "breath", options: ["breath", "life", "voice", "wings"] },
// --- Ecclesiastes (generated) ---
  { ref: "Ecclesiastes 1:2", book: "Ecclesiastes", chapter: 1, verse: 2, text: "Vanity of vanities, saith the Preacher, vanity of vanities; all is ___.", answer: "vanity", options: ["vanity", "well", "grace", "dust"] },
  { ref: "Ecclesiastes 3:1", book: "Ecclesiastes", chapter: 3, verse: 1, text: "To every thing there is a ___, and a time to every purpose under the heaven:", answer: "season", options: ["season", "reason", "place", "rhythm"] },
  { ref: "Ecclesiastes 4:9", book: "Ecclesiastes", chapter: 4, verse: 9, text: "Two are better than ___;", answer: "one", options: ["one", "three", "none", "many"] },
  { ref: "Ecclesiastes 9:10", book: "Ecclesiastes", chapter: 9, verse: 10, text: "Whatsoever thy hand findeth to do, do it with thy ___;", answer: "might", options: ["might", "heart", "friends", "hands"] },
  { ref: "Ecclesiastes 12:1", book: "Ecclesiastes", chapter: 12, verse: 1, text: "Remember now thy ___ in the days of thy youth,", answer: "Creator", options: ["Creator", "father", "mother", "teacher"] },
  { ref: "Ecclesiastes 12:13", book: "Ecclesiastes", chapter: 12, verse: 13, text: "Fear God, and keep his commandments: for this is the whole ___ of man.", answer: "duty", options: ["duty", "life", "joy", "hope"] },
// --- Proverbs (generated) ---
  { ref: "Proverbs 1:7", book: "Proverbs", chapter: 1, verse: 7, text: "The fear of the LORD is the beginning of ___:", answer: "knowledge", options: ["knowledge", "wisdom", "glory", "life"] },
  { ref: "Proverbs 3:5", book: "Proverbs", chapter: 3, verse: 5, text: "Trust in the LORD with all thine heart; and lean not unto thine own ___.", answer: "understanding", options: ["understanding", "strength", "wisdom", "way"] },
  { ref: "Proverbs 3:6", book: "Proverbs", chapter: 3, verse: 6, text: "In all thy ways acknowledge him, and he shall direct thy ___.", answer: "paths", options: ["paths", "steps", "heart", "days"] },
  { ref: "Proverbs 4:23", book: "Proverbs", chapter: 4, verse: 23, text: "Keep thy heart with all diligence; for out of it are the issues of ___.", answer: "life", options: ["life", "love", "sin", "joy"] },
  { ref: "Proverbs 15:1", book: "Proverbs", chapter: 15, verse: 1, text: "A soft answer turneth away ___: but grievous words stir up anger.", answer: "wrath", options: ["wrath", "fools", "sorrow", "strife"] },
  { ref: "Proverbs 16:18", book: "Proverbs", chapter: 16, verse: 18, text: "Pride goeth before destruction, and an haughty spirit before a ___.", answer: "fall", options: ["fall", "storm", "fool", "king"] },
  { ref: "Proverbs 17:17", book: "Proverbs", chapter: 17, verse: 17, text: "A friend loveth at all times, and a ___ is born for adversity.", answer: "brother", options: ["brother", "son", "servant", "king"] },
  { ref: "Proverbs 18:10", book: "Proverbs", chapter: 18, verse: 10, text: "The name of the LORD is a strong ___: the righteous runneth into it, and is safe.", answer: "tower", options: ["tower", "rock", "wall", "house"] },
  { ref: "Proverbs 22:6", book: "Proverbs", chapter: 22, verse: 6, text: "Train up a child in the way he should go: and when he is old, he will not ___ from it.", answer: "depart", options: ["depart", "turn", "run", "fall"] },
  { ref: "Proverbs 27:17", book: "Proverbs", chapter: 27, verse: 17, text: "Iron sharpeneth iron; so a man sharpeneth the countenance of his ___.", answer: "friend", options: ["friend", "brother", "son", "king"] },
  { ref: "Proverbs 31:30", book: "Proverbs", chapter: 31, verse: 30, text: "Favour is deceitful, and beauty is vain: but a woman that feareth the LORD, she shall be ___.", answer: "praised", options: ["praised", "blessed", "loved", "honoured"] },
// --- Song of Solomon (generated) ---
  { ref: "Song of Solomon 2:4", book: "Song of Solomon", chapter: 2, verse: 4, text: "He brought me to the banqueting house, and his banner over me was ___.", answer: "love", options: ["love", "peace", "joy", "gold"] },
  { ref: "Song of Solomon 2:16", book: "Song of Solomon", chapter: 2, verse: 16, text: "My beloved is mine, and I am ___:", answer: "his", options: ["his", "free", "glad", "blessed"] },
  { ref: "Song of Solomon 8:7", book: "Song of Solomon", chapter: 8, verse: 7, text: "Many waters cannot quench ___, neither can the floods drown it:", answer: "love", options: ["love", "fire", "hope", "faith"] },
// --- Isaiah (generated) ---
  { ref: "Isaiah 1:18", book: "Isaiah", chapter: 1, verse: 18, text: "Though your sins be as scarlet, they shall be as white as ___;", answer: "snow", options: ["snow", "wool", "light", "milk"] },
  { ref: "Isaiah 6:8", book: "Isaiah", chapter: 6, verse: 8, text: "Then said I, Here am I; ___ me.", answer: "send", options: ["send", "save", "help", "use"] },
  { ref: "Isaiah 7:14", book: "Isaiah", chapter: 7, verse: 14, text: "Behold, a virgin shall conceive, and bear a son, and shall call his name ___.", answer: "Immanuel", options: ["Immanuel", "David", "Isaiah", "Jesse"] },
  { ref: "Isaiah 9:6", book: "Isaiah", chapter: 9, verse: 6, text: "For unto us a child is born, unto us a son is given: and the ___ shall be upon his shoulder:", answer: "government", options: ["government", "kingdom", "crown", "glory"] },
  { ref: "Isaiah 11:6", book: "Isaiah", chapter: 11, verse: 6, text: "The wolf also shall dwell with the ___,", answer: "lamb", options: ["lamb", "lion", "ox", "child"] },
  { ref: "Isaiah 12:2", book: "Isaiah", chapter: 12, verse: 2, text: "Behold, God is my salvation; I will trust, and not be ___:", answer: "afraid", options: ["afraid", "moved", "ashamed", "weary"] },
  { ref: "Isaiah 26:3", book: "Isaiah", chapter: 26, verse: 3, text: "Thou wilt keep him in perfect ___, whose mind is stayed on thee:", answer: "peace", options: ["peace", "love", "joy", "rest"] },
  { ref: "Isaiah 30:21", book: "Isaiah", chapter: 30, verse: 21, text: "This is the way, ___ ye in it,", answer: "walk", options: ["walk", "run", "stand", "rest"] },
  { ref: "Isaiah 40:31", book: "Isaiah", chapter: 40, verse: 31, text: "But they that wait upon the LORD shall renew their ___;", answer: "strength", options: ["strength", "hope", "youth", "joy"] },
  { ref: "Isaiah 41:10", book: "Isaiah", chapter: 41, verse: 10, text: "Fear thou not; for I am with thee: be not ___; for I am thy God:", answer: "dismayed", options: ["dismayed", "troubled", "ashamed", "weary"] },
  { ref: "Isaiah 43:19", book: "Isaiah", chapter: 43, verse: 19, text: "Behold, I will do a ___ thing;", answer: "new", options: ["new", "great", "mighty", "good"] },
  { ref: "Isaiah 49:16", book: "Isaiah", chapter: 49, verse: 16, text: "Behold, I have graven thee upon the palms of my ___;", answer: "hands", options: ["hands", "heart", "walls", "book"] },
  { ref: "Isaiah 53:5", book: "Isaiah", chapter: 53, verse: 5, text: "But he was ___ for our transgressions, he was bruised for our iniquities:", answer: "wounded", options: ["wounded", "sent", "chosen", "given"] },
  { ref: "Isaiah 53:6", book: "Isaiah", chapter: 53, verse: 6, text: "All we like ___ have gone astray;", answer: "sheep", options: ["sheep", "children", "birds", "cattle"] },
  { ref: "Isaiah 55:8", book: "Isaiah", chapter: 55, verse: 8, text: "For my ___ are not your thoughts, neither are your ways my ways, saith the LORD.", answer: "thoughts", options: ["thoughts", "plans", "words", "dreams"] },
  { ref: "Isaiah 61:1", book: "Isaiah", chapter: 61, verse: 1, text: "The Spirit of the Lord GOD is upon me; because the LORD hath anointed me to preach good ___ unto the meek;", answer: "tidings", options: ["tidings", "news", "words", "things"] },
  { ref: "Isaiah 64:8", book: "Isaiah", chapter: 64, verse: 8, text: "We are the clay, and thou our ___;", answer: "potter", options: ["potter", "father", "maker", "king"] },
// --- Jeremiah (generated) ---
  { ref: "Jeremiah 1:5", book: "Jeremiah", chapter: 1, verse: 5, text: "Before I formed thee in the belly I ___ thee;", answer: "knew", options: ["knew", "loved", "called", "saw"] },
  { ref: "Jeremiah 2:13", book: "Jeremiah", chapter: 2, verse: 13, text: "they have forsaken me the fountain of living ___,", answer: "waters", options: ["waters", "bread", "light", "words"] },
  { ref: "Jeremiah 6:16", book: "Jeremiah", chapter: 6, verse: 16, text: "Stand ye in the ways, and see, and ask for the old paths, where is the good way, and walk therein, and ye shall find ___ for your souls.", answer: "rest", options: ["rest", "peace", "joy", "food"] },
  { ref: "Jeremiah 9:24", book: "Jeremiah", chapter: 9, verse: 24, text: "But let him that glorieth glory in this, that he understandeth and ___ me,", answer: "knoweth", options: ["knoweth", "loveth", "feareth", "serveth"] },
  { ref: "Jeremiah 17:7", book: "Jeremiah", chapter: 17, verse: 7, text: "Blessed is the man that ___ in the LORD, and whose hope the LORD is.", answer: "trusteth", options: ["trusteth", "walketh", "dwelleth", "resteth"] },
  { ref: "Jeremiah 17:9", book: "Jeremiah", chapter: 17, verse: 9, text: "The ___ is deceitful above all things, and desperately wicked: who can know it?", answer: "heart", options: ["heart", "tongue", "mind", "world"] },
  { ref: "Jeremiah 18:6", book: "Jeremiah", chapter: 18, verse: 6, text: "Behold, as the clay is in the ___ hand, so are ye in mine hand, O house of Israel.", answer: "potter's", options: ["potter's", "father's", "builder's", "king's"] },
  { ref: "Jeremiah 29:11", book: "Jeremiah", chapter: 29, verse: 11, text: "For I know the thoughts that I think toward you, saith the LORD, thoughts of ___, and not of evil,", answer: "peace", options: ["peace", "love", "good", "joy"] },
  { ref: "Jeremiah 29:13", book: "Jeremiah", chapter: 29, verse: 13, text: "And ye shall seek me, and find me, when ye shall search for me with all your ___.", answer: "heart", options: ["heart", "strength", "might", "soul"] },
  { ref: "Jeremiah 31:3", book: "Jeremiah", chapter: 31, verse: 3, text: "Yea, I have loved thee with an everlasting ___:", answer: "love", options: ["love", "kindness", "mercy", "covenant"] },
  { ref: "Jeremiah 31:33", book: "Jeremiah", chapter: 31, verse: 33, text: "I will put my law in their inward parts, and write it in their ___;", answer: "hearts", options: ["hearts", "minds", "books", "hands"] },
  { ref: "Jeremiah 32:17", book: "Jeremiah", chapter: 32, verse: 17, text: "Ah Lord GOD! behold, thou hast made the heaven and the earth by thy great power and stretched out arm, and there is nothing too ___ for thee:", answer: "hard", options: ["hard", "great", "small", "far"] },
  { ref: "Jeremiah 33:3", book: "Jeremiah", chapter: 33, verse: 3, text: "Call unto me, and I will ___ thee, and shew thee great and mighty things, which thou knowest not.", answer: "answer", options: ["answer", "help", "hear", "save"] },
// --- Lamentations (generated) ---
  { ref: "Lamentations 3:22", book: "Lamentations", chapter: 3, verse: 22, text: "It is of the LORD’S mercies that we are not consumed, because his ___ fail not.", answer: "compassions", options: ["compassions", "promises", "blessings", "words"] },
  { ref: "Lamentations 3:23", book: "Lamentations", chapter: 3, verse: 23, text: "They are new every ___: great is thy faithfulness.", answer: "morning", options: ["morning", "evening", "day", "season"] },
  { ref: "Lamentations 3:25", book: "Lamentations", chapter: 3, verse: 25, text: "The LORD is good unto them that ___ for him, to the soul that seeketh him.", answer: "wait", options: ["wait", "pray", "call", "look"] },
// --- Daniel (generated) ---
  { ref: "Daniel 1:8", book: "Daniel", chapter: 1, verse: 8, text: "But Daniel purposed in his heart that he would not ___ himself with the portion of the king’s meat,", answer: "defile", options: ["defile", "fill", "feed", "please"] },
  { ref: "Daniel 2:22", book: "Daniel", chapter: 2, verse: 22, text: "He revealeth the deep and secret things: he knoweth what is in the darkness, and the ___ dwelleth with him.", answer: "light", options: ["light", "truth", "wisdom", "glory"] },
  { ref: "Daniel 3:17", book: "Daniel", chapter: 3, verse: 17, text: "our God whom we serve is able to ___ us from the burning fiery furnace,", answer: "deliver", options: ["deliver", "save", "keep", "carry"] },
  { ref: "Daniel 6:22", book: "Daniel", chapter: 6, verse: 22, text: "My God hath sent his angel, and hath shut the ___ mouths, that they have not hurt me:", answer: "lions", options: ["lions", "kings", "beasts", "bears"] },
  { ref: "Daniel 7:14", book: "Daniel", chapter: 7, verse: 14, text: "And there was given him dominion, and glory, and a ___, that all people, nations, and languages, should serve him:", answer: "kingdom", options: ["kingdom", "crown", "throne", "name"] },
  { ref: "Daniel 12:3", book: "Daniel", chapter: 12, verse: 3, text: "And they that be wise shall shine as the brightness of the firmament; and they that turn many to righteousness as the ___ for ever and ever.", answer: "stars", options: ["stars", "sun", "moon", "angels"] },
// --- Ezekiel (generated) ---
  { ref: "Ezekiel 3:17", book: "Ezekiel", chapter: 3, verse: 17, text: "Son of man, I have made thee a ___ unto the house of Israel:", answer: "watchman", options: ["watchman", "prophet", "shepherd", "servant"] },
  { ref: "Ezekiel 18:32", book: "Ezekiel", chapter: 18, verse: 32, text: "For I have no pleasure in the ___ of him that dieth, saith the Lord GOD:", answer: "death", options: ["death", "sin", "pain", "fall"] },
  { ref: "Ezekiel 22:30", book: "Ezekiel", chapter: 22, verse: 30, text: "And I sought for a man among them, that should make up the hedge, and stand in the ___ before me for the land,", answer: "gap", options: ["gap", "gate", "way", "breach"] },
  { ref: "Ezekiel 34:16", book: "Ezekiel", chapter: 34, verse: 16, text: "I will seek that which was ___, and bring again that which was driven away,", answer: "lost", options: ["lost", "weak", "sick", "broken"] },
  { ref: "Ezekiel 36:26", book: "Ezekiel", chapter: 36, verse: 26, text: "A new heart also will I give you, and a new ___ will I put within you:", answer: "spirit", options: ["spirit", "mind", "song", "law"] },
  { ref: "Ezekiel 37:4", book: "Ezekiel", chapter: 37, verse: 4, text: "O ye dry bones, hear the word of the ___.", answer: "LORD", options: ["LORD", "prophet", "king", "wind"] },
  { ref: "Ezekiel 48:35", book: "Ezekiel", chapter: 48, verse: 35, text: "and the name of the city from that day shall be, The LORD is ___.", answer: "there", options: ["there", "here", "king", "holy"] },
// --- Hosea (generated) ---
  { ref: "Hosea 6:6", book: "Hosea", chapter: 6, verse: 6, text: "For I desired ___, and not sacrifice; and the knowledge of God more than burnt offerings.", answer: "mercy", options: ["mercy", "praise", "justice", "faith"] },
  { ref: "Hosea 11:1", book: "Hosea", chapter: 11, verse: 1, text: "When Israel was a child, then I ___ him, and called my son out of Egypt.", answer: "loved", options: ["loved", "chose", "saved", "taught"] },
  { ref: "Hosea 14:4", book: "Hosea", chapter: 14, verse: 4, text: "I will heal their backsliding, I will love them ___:", answer: "freely", options: ["freely", "always", "deeply", "again"] },
// --- Joel (generated) ---
  { ref: "Joel 2:13", book: "Joel", chapter: 2, verse: 13, text: "And rend your ___, and not your garments, and turn unto the LORD your God:", answer: "heart", options: ["heart", "robes", "tents", "bread"] },
  { ref: "Joel 2:25", book: "Joel", chapter: 2, verse: 25, text: "And I will ___ to you the years that the locust hath eaten,", answer: "restore", options: ["restore", "give", "return", "add"] },
  { ref: "Joel 2:28", book: "Joel", chapter: 2, verse: 28, text: "that I will pour out my ___ upon all flesh;", answer: "spirit", options: ["spirit", "blessing", "rain", "mercy"] },
// --- Amos (generated) ---
  { ref: "Amos 3:3", book: "Amos", chapter: 3, verse: 3, text: "Can two walk together, except they be ___?", answer: "agreed", options: ["agreed", "friends", "joined", "called"] },
  { ref: "Amos 5:24", book: "Amos", chapter: 5, verse: 24, text: "But let judgment run down as waters, and righteousness as a mighty ___.", answer: "stream", options: ["stream", "river", "flood", "wind"] },
// --- Obadiah (generated) ---
  { ref: "Obadiah 1:21", book: "Obadiah", chapter: 1, verse: 21, text: "And saviours shall come up on mount Zion to judge the mount of Esau; and the ___ shall be the LORD’S.", answer: "kingdom", options: ["kingdom", "glory", "victory", "land"] },
// --- Jonah (generated) ---
  { ref: "Jonah 2:9", book: "Jonah", chapter: 2, verse: 9, text: "But I will sacrifice unto thee with the voice of thanksgiving; I will pay that that I have vowed. ___ is of the LORD.", answer: "Salvation", options: ["Salvation", "Mercy", "Glory", "Strength"] },
  { ref: "Jonah 4:2", book: "Jonah", chapter: 4, verse: 2, text: "for I knew that thou art a gracious God, and merciful, slow to anger, and of great ___,", answer: "kindness", options: ["kindness", "power", "wisdom", "patience"] },
// --- Micah (generated) ---
  { ref: "Micah 5:2", book: "Micah", chapter: 5, verse: 2, text: "But thou, ___ Ephratah, though thou be little among the thousands of Judah,", answer: "Bethlehem", options: ["Bethlehem", "Jerusalem", "Hebron", "Nazareth"] },
  { ref: "Micah 6:8", book: "Micah", chapter: 6, verse: 8, text: "and what doth the LORD require of thee, but to do justly, and to love ___, and to walk humbly with thy God?", answer: "mercy", options: ["mercy", "peace", "truth", "kindness"] },
  { ref: "Micah 7:18", book: "Micah", chapter: 7, verse: 18, text: "he retaineth not his anger for ever, because he delighteth in ___.", answer: "mercy", options: ["mercy", "praise", "justice", "peace"] },
// --- Nahum (generated) ---
  { ref: "Nahum 1:7", book: "Nahum", chapter: 1, verse: 7, text: "The LORD is good, a strong ___ in the day of trouble; and he knoweth them that trust in him.", answer: "hold", options: ["hold", "tower", "rock", "arm"] },
// --- Habakkuk (generated) ---
  { ref: "Habakkuk 2:4", book: "Habakkuk", chapter: 2, verse: 4, text: "but the just shall live by his ___.", answer: "faith", options: ["faith", "works", "word", "strength"] },
  { ref: "Habakkuk 2:14", book: "Habakkuk", chapter: 2, verse: 14, text: "For the earth shall be filled with the knowledge of the glory of the LORD, as the waters cover the ___.", answer: "sea", options: ["sea", "land", "earth", "sky"] },
  { ref: "Habakkuk 3:18", book: "Habakkuk", chapter: 3, verse: 18, text: "Yet I will ___ in the LORD, I will joy in the God of my salvation.", answer: "rejoice", options: ["rejoice", "trust", "rest", "hope"] },
// --- Zephaniah (generated) ---
  { ref: "Zephaniah 2:3", book: "Zephaniah", chapter: 2, verse: 3, text: "Seek ye the LORD, all ye ___ of the earth,", answer: "meek", options: ["meek", "kings", "people", "nations"] },
  { ref: "Zephaniah 3:17", book: "Zephaniah", chapter: 3, verse: 17, text: "he will rejoice over thee with joy; he will rest in his love, he will joy over thee with ___.", answer: "singing", options: ["singing", "gladness", "dancing", "praise"] },
// --- Haggai (generated) ---
  { ref: "Haggai 1:5", book: "Haggai", chapter: 1, verse: 5, text: "Now therefore thus saith the LORD of hosts; ___ your ways.", answer: "Consider", options: ["Consider", "Change", "Remember", "Prepare"] },
  { ref: "Haggai 2:9", book: "Haggai", chapter: 2, verse: 9, text: "The glory of this latter house shall be greater than of the former, saith the LORD of hosts: and in this place will I give ___,", answer: "peace", options: ["peace", "rest", "glory", "bread"] },
// --- Zechariah (generated) ---
  { ref: "Zechariah 4:6", book: "Zechariah", chapter: 4, verse: 6, text: "Not by might, nor by power, but by my ___, saith the LORD of hosts.", answer: "spirit", options: ["spirit", "word", "hand", "name"] },
  { ref: "Zechariah 9:9", book: "Zechariah", chapter: 9, verse: 9, text: "behold, thy King cometh unto thee: he is just, and having salvation; lowly, and riding upon an ___,", answer: "ass", options: ["ass", "horse", "chariot", "cloud"] },
  { ref: "Zechariah 12:10", book: "Zechariah", chapter: 12, verse: 10, text: "and they shall look upon me whom they have ___,", answer: "pierced", options: ["pierced", "loved", "followed", "rejected"] },
// --- Malachi (generated) ---
  { ref: "Malachi 3:6", book: "Malachi", chapter: 3, verse: 6, text: "For I am the LORD, I ___ not;", answer: "change", options: ["change", "sleep", "fail", "lie"] },
  { ref: "Malachi 3:10", book: "Malachi", chapter: 3, verse: 10, text: "and prove me now herewith, saith the LORD of hosts, if I will not open you the windows of ___,", answer: "heaven", options: ["heaven", "blessing", "glory", "mercy"] },
  { ref: "Malachi 4:2", book: "Malachi", chapter: 4, verse: 2, text: "But unto you that fear my name shall the Sun of righteousness arise with ___ in his wings;", answer: "healing", options: ["healing", "glory", "power", "light"] },
// --- Matthew (generated) ---
  { ref: "Matthew 1:21", book: "Matthew", chapter: 1, verse: 21, text: "and thou shalt call his name JESUS: for he shall save his people from their ___.", answer: "sins", options: ["sins", "enemies", "fears", "troubles"] },
  { ref: "Matthew 4:4", book: "Matthew", chapter: 4, verse: 4, text: "It is written, Man shall not live by ___ alone, but by every word that proceedeth out of the mouth of God.", answer: "bread", options: ["bread", "water", "strength", "faith"] },
  { ref: "Matthew 5:9", book: "Matthew", chapter: 5, verse: 9, text: "Blessed are the ___: for they shall be called the children of God.", answer: "peacemakers", options: ["peacemakers", "meek", "merciful", "poor"] },
  { ref: "Matthew 5:14", book: "Matthew", chapter: 5, verse: 14, text: "Ye are the ___ of the world. A city that is set on an hill cannot be hid.", answer: "light", options: ["light", "salt", "hope", "joy"] },
  { ref: "Matthew 7:7", book: "Matthew", chapter: 7, verse: 7, text: "Ask, and it shall be given you; seek, and ye shall find; ___, and it shall be opened unto you:", answer: "knock", options: ["knock", "pray", "wait", "call"] },
  { ref: "Matthew 11:28", book: "Matthew", chapter: 11, verse: 28, text: "Come unto me, all ye that labour and are heavy laden, and I will give you ___.", answer: "rest", options: ["rest", "peace", "strength", "joy"] },
  { ref: "Matthew 16:16", book: "Matthew", chapter: 16, verse: 16, text: "And Simon Peter answered and said, Thou art the Christ, the Son of the living ___.", answer: "God", options: ["God", "LORD", "King", "Father"] },
  { ref: "Matthew 22:37", book: "Matthew", chapter: 22, verse: 37, text: "Jesus said unto him, Thou shalt love the Lord thy God with all thy heart, and with all thy soul, and with all thy ___.", answer: "mind", options: ["mind", "strength", "might", "life"] },
  { ref: "Matthew 28:19", book: "Matthew", chapter: 28, verse: 19, text: "Go ye therefore, and teach all ___, baptizing them in the name of the Father, and of the Son, and of the Holy Ghost:", answer: "nations", options: ["nations", "people", "tongues", "cities"] },
  { ref: "Matthew 28:20", book: "Matthew", chapter: 28, verse: 20, text: "and, lo, I am with you alway, even unto the end of the ___. Amen.", answer: "world", options: ["world", "age", "earth", "days"] },
// --- Mark (generated) ---
  { ref: "Mark 1:17", book: "Mark", chapter: 1, verse: 17, text: "And Jesus said unto them, Come ye after me, and I will make you to become ___ of men.", answer: "fishers", options: ["fishers", "leaders", "teachers", "friends"] },
  { ref: "Mark 4:39", book: "Mark", chapter: 4, verse: 39, text: "And he arose, and rebuked the wind, and said unto the sea, Peace, be ___.", answer: "still", options: ["still", "calm", "quiet", "gone"] },
  { ref: "Mark 9:24", book: "Mark", chapter: 9, verse: 24, text: "Lord, I believe; help thou mine ___.", answer: "unbelief", options: ["unbelief", "weakness", "fear", "doubt"] },
  { ref: "Mark 10:45", book: "Mark", chapter: 10, verse: 45, text: "For even the Son of man came not to be ministered unto, but to minister, and to give his life a ___ for many.", answer: "ransom", options: ["ransom", "gift", "light", "sacrifice"] },
  { ref: "Mark 16:15", book: "Mark", chapter: 16, verse: 15, text: "And he said unto them, Go ye into all the world, and preach the ___ to every creature.", answer: "gospel", options: ["gospel", "word", "kingdom", "truth"] },
// --- Luke (generated) ---
  { ref: "Luke 1:37", book: "Luke", chapter: 1, verse: 37, text: "For with God nothing shall be ___.", answer: "impossible", options: ["impossible", "hidden", "forgotten", "too hard"] },
  { ref: "Luke 2:10", book: "Luke", chapter: 2, verse: 10, text: "And the angel said unto them, Fear not: for, behold, I bring you good tidings of great ___, which shall be to all people.", answer: "joy", options: ["joy", "peace", "hope", "love"] },
  { ref: "Luke 2:52", book: "Luke", chapter: 2, verse: 52, text: "And Jesus increased in wisdom and ___, and in favour with God and man.", answer: "stature", options: ["stature", "strength", "grace", "knowledge"] },
  { ref: "Luke 6:31", book: "Luke", chapter: 6, verse: 31, text: "And as ye would that men should do to you, do ye also to them ___.", answer: "likewise", options: ["likewise", "always", "freely", "gladly"] },
  { ref: "Luke 15:24", book: "Luke", chapter: 15, verse: 24, text: "For this my son was dead, and is alive again; he was lost, and is ___.", answer: "found", options: ["found", "home", "saved", "healed"] },
  { ref: "Luke 19:10", book: "Luke", chapter: 19, verse: 10, text: "For the Son of man is come to seek and to save that which was ___.", answer: "lost", options: ["lost", "broken", "poor", "sick"] },
  { ref: "Luke 23:34", book: "Luke", chapter: 23, verse: 34, text: "Then said Jesus, Father, ___ them; for they know not what they do.", answer: "forgive", options: ["forgive", "help", "bless", "judge"] },
// --- John (generated) ---
  { ref: "John 1:1", book: "John", chapter: 1, verse: 1, text: "In the beginning was the Word, and the Word was with God, and the Word was ___.", answer: "God", options: ["God", "light", "life", "truth"] },
  { ref: "John 1:14", book: "John", chapter: 1, verse: 14, text: "And the Word was made ___, and dwelt among us,", answer: "flesh", options: ["flesh", "king", "light", "known"] },
  { ref: "John 8:12", book: "John", chapter: 8, verse: 12, text: "I am the ___ of the world: he that followeth me shall not walk in darkness,", answer: "light", options: ["light", "bread", "king", "hope"] },
  { ref: "John 10:11", book: "John", chapter: 10, verse: 11, text: "I am the good ___: the good shepherd giveth his life for the sheep.", answer: "shepherd", options: ["shepherd", "master", "teacher", "friend"] },
  { ref: "John 11:25", book: "John", chapter: 11, verse: 25, text: "Jesus said unto her, I am the resurrection, and the ___:", answer: "life", options: ["life", "light", "way", "truth"] },
  { ref: "John 14:6", book: "John", chapter: 14, verse: 6, text: "Jesus saith unto him, I am the way, the truth, and the life: no man cometh unto the Father, but by ___.", answer: "me", options: ["me", "faith", "grace", "love"] },
  { ref: "John 15:5", book: "John", chapter: 15, verse: 5, text: "I am the vine, ye are the ___:", answer: "branches", options: ["branches", "fruit", "leaves", "roots"] },
// --- Acts (generated) ---
  { ref: "Acts 1:8", book: "Acts", chapter: 1, verse: 8, text: "But ye shall receive ___, after that the Holy Ghost is come upon you:", answer: "power", options: ["power", "peace", "wisdom", "grace"] },
  { ref: "Acts 2:38", book: "Acts", chapter: 2, verse: 38, text: "Then Peter said unto them, Repent, and be ___ every one of you in the name of Jesus Christ for the remission of sins,", answer: "baptized", options: ["baptized", "healed", "blessed", "washed"] },
  { ref: "Acts 4:12", book: "Acts", chapter: 4, verse: 12, text: "for there is none other ___ under heaven given among men, whereby we must be saved.", answer: "name", options: ["name", "way", "law", "king"] },
  { ref: "Acts 16:31", book: "Acts", chapter: 16, verse: 31, text: "And they said, Believe on the Lord Jesus Christ, and thou shalt be ___, and thy house.", answer: "saved", options: ["saved", "healed", "blessed", "free"] },
  { ref: "Acts 17:28", book: "Acts", chapter: 17, verse: 28, text: "For in him we live, and ___, and have our being;", answer: "move", options: ["move", "breathe", "grow", "rest"] },
  { ref: "Acts 20:35", book: "Acts", chapter: 20, verse: 35, text: "It is more blessed to ___ than to receive.", answer: "give", options: ["give", "serve", "love", "pray"] },
// --- Romans (generated) ---
  { ref: "Romans 1:16", book: "Romans", chapter: 1, verse: 16, text: "For I am not ashamed of the ___ of Christ: for it is the power of God unto salvation to every one that believeth;", answer: "gospel", options: ["gospel", "church", "cross", "name"] },
  { ref: "Romans 3:23", book: "Romans", chapter: 3, verse: 23, text: "For all have sinned, and come short of the ___ of God;", answer: "glory", options: ["glory", "law", "grace", "love"] },
  { ref: "Romans 5:8", book: "Romans", chapter: 5, verse: 8, text: "But God commendeth his love toward us, in that, while we were yet ___, Christ died for us.", answer: "sinners", options: ["sinners", "children", "strangers", "weak"] },
  { ref: "Romans 6:23", book: "Romans", chapter: 6, verse: 23, text: "For the wages of sin is death; but the ___ of God is eternal life through Jesus Christ our Lord.", answer: "gift", options: ["gift", "love", "grace", "word"] },
  { ref: "Romans 8:1", book: "Romans", chapter: 8, verse: 1, text: "There is therefore now no ___ to them which are in Christ Jesus,", answer: "condemnation", options: ["condemnation", "separation", "fear", "sorrow"] },
  { ref: "Romans 12:2", book: "Romans", chapter: 12, verse: 2, text: "And be not conformed to this world: but be ye ___ by the renewing of your mind,", answer: "transformed", options: ["transformed", "renewed", "changed", "saved"] },
  { ref: "Romans 12:21", book: "Romans", chapter: 12, verse: 21, text: "Be not overcome of evil, but overcome evil with ___.", answer: "good", options: ["good", "love", "peace", "truth"] },
  { ref: "Romans 15:13", book: "Romans", chapter: 15, verse: 13, text: "Now the God of hope fill you with all joy and ___ in believing,", answer: "peace", options: ["peace", "love", "faith", "strength"] },
// --- 1 Corinthians (generated) ---
  { ref: "1 Corinthians 1:18", book: "1 Corinthians", chapter: 1, verse: 18, text: "For the preaching of the cross is to them that perish foolishness; but unto us which are saved it is the ___ of God.", answer: "power", options: ["power", "wisdom", "word", "glory"] },
  { ref: "1 Corinthians 6:19", book: "1 Corinthians", chapter: 6, verse: 19, text: "What? know ye not that your body is the ___ of the Holy Ghost which is in you,", answer: "temple", options: ["temple", "house", "gift", "home"] },
  { ref: "1 Corinthians 10:13", book: "1 Corinthians", chapter: 10, verse: 13, text: "but God is faithful, who will not suffer you to be ___ above that ye are able;", answer: "tempted", options: ["tempted", "troubled", "tried", "burdened"] },
  { ref: "1 Corinthians 13:13", book: "1 Corinthians", chapter: 13, verse: 13, text: "And now abideth faith, hope, charity, these three; but the greatest of these is ___.", answer: "charity", options: ["charity", "faith", "hope", "grace"] },
  { ref: "1 Corinthians 15:55", book: "1 Corinthians", chapter: 15, verse: 55, text: "O death, where is thy sting? O grave, where is thy ___?", answer: "victory", options: ["victory", "power", "glory", "sting"] },
// --- 2 Corinthians (generated) ---
  { ref: "2 Corinthians 1:3", book: "2 Corinthians", chapter: 1, verse: 3, text: "Blessed be God, even the Father of our Lord Jesus Christ, the Father of mercies, and the God of all ___;", answer: "comfort", options: ["comfort", "grace", "peace", "glory"] },
  { ref: "2 Corinthians 4:17", book: "2 Corinthians", chapter: 4, verse: 17, text: "For our light affliction, which is but for a moment, worketh for us a far more exceeding and eternal weight of ___;", answer: "glory", options: ["glory", "joy", "peace", "reward"] },
  { ref: "2 Corinthians 5:17", book: "2 Corinthians", chapter: 5, verse: 17, text: "Therefore if any man be in Christ, he is a new ___: old things are passed away; behold, all things are become new.", answer: "creature", options: ["creature", "man", "heart", "life"] },
  { ref: "2 Corinthians 9:7", book: "2 Corinthians", chapter: 9, verse: 7, text: "for God loveth a ___ giver.", answer: "cheerful", options: ["cheerful", "generous", "faithful", "humble"] },
  { ref: "2 Corinthians 12:9", book: "2 Corinthians", chapter: 12, verse: 9, text: "And he said unto me, My grace is ___ for thee: for my strength is made perfect in weakness.", answer: "sufficient", options: ["sufficient", "enough", "given", "waiting"] },
// --- Galatians (generated) ---
  { ref: "Galatians 2:20", book: "Galatians", chapter: 2, verse: 20, text: "I am crucified with Christ: nevertheless I live; yet not I, but Christ liveth in ___:", answer: "me", options: ["me", "us", "you", "all"] },
  { ref: "Galatians 3:28", book: "Galatians", chapter: 3, verse: 28, text: "for ye are all ___ in Christ Jesus.", answer: "one", options: ["one", "free", "saved", "loved"] },
  { ref: "Galatians 5:22", book: "Galatians", chapter: 5, verse: 22, text: "But the fruit of the Spirit is love, joy, peace, longsuffering, gentleness, goodness, ___,", answer: "faith", options: ["faith", "mercy", "grace", "hope"] },
  { ref: "Galatians 6:9", book: "Galatians", chapter: 6, verse: 9, text: "And let us not be weary in well doing: for in due season we shall ___, if we faint not.", answer: "reap", options: ["reap", "rest", "rise", "rejoice"] },
// --- Ephesians (generated) ---
  { ref: "Ephesians 2:8", book: "Ephesians", chapter: 2, verse: 8, text: "For by grace are ye saved through ___; and that not of yourselves: it is the gift of God:", answer: "faith", options: ["faith", "works", "love", "hope"] },
  { ref: "Ephesians 2:10", book: "Ephesians", chapter: 2, verse: 10, text: "For we are his ___, created in Christ Jesus unto good works,", answer: "workmanship", options: ["workmanship", "children", "servants", "people"] },
  { ref: "Ephesians 4:32", book: "Ephesians", chapter: 4, verse: 32, text: "And be ye kind one to another, tenderhearted, ___ one another,", answer: "forgiving", options: ["forgiving", "loving", "helping", "serving"] },
  { ref: "Ephesians 6:11", book: "Ephesians", chapter: 6, verse: 11, text: "Put on the whole ___ of God, that ye may be able to stand against the wiles of the devil.", answer: "armour", options: ["armour", "word", "strength", "shield"] },
// --- Philippians (generated) ---
  { ref: "Philippians 1:21", book: "Philippians", chapter: 1, verse: 21, text: "For to me to live is Christ, and to die is ___.", answer: "gain", options: ["gain", "loss", "rest", "peace"] },
  { ref: "Philippians 4:4", book: "Philippians", chapter: 4, verse: 4, text: "Rejoice in the Lord alway: and again I say, ___.", answer: "Rejoice", options: ["Rejoice", "Pray", "Believe", "Give thanks"] },
  { ref: "Philippians 4:6", book: "Philippians", chapter: 4, verse: 6, text: "Be careful for nothing; but in every thing by prayer and supplication with ___ let your requests be made known unto God.", answer: "thanksgiving", options: ["thanksgiving", "patience", "faith", "joy"] },
// --- Colossians (generated) ---
  { ref: "Colossians 1:17", book: "Colossians", chapter: 1, verse: 17, text: "And he is before all things, and by him all things ___.", answer: "consist", options: ["consist", "began", "live", "move"] },
  { ref: "Colossians 3:2", book: "Colossians", chapter: 3, verse: 2, text: "Set your affection on things ___, not on things on the earth.", answer: "above", options: ["above", "eternal", "holy", "good"] },
  { ref: "Colossians 3:23", book: "Colossians", chapter: 3, verse: 23, text: "And whatsoever ye do, do it ___, as to the Lord, and not unto men;", answer: "heartily", options: ["heartily", "quickly", "quietly", "gladly"] },
// --- 1 Thessalonians (generated) ---
  { ref: "1 Thessalonians 4:17", book: "1 Thessalonians", chapter: 4, verse: 17, text: "and so shall we ever be with the ___.", answer: "Lord", options: ["Lord", "saints", "angels", "church"] },
  { ref: "1 Thessalonians 5:17", book: "1 Thessalonians", chapter: 5, verse: 17, text: "Pray without ___.", answer: "ceasing", options: ["ceasing", "fear", "doubting", "wavering"] },
// --- 2 Thessalonians (generated) ---
  { ref: "2 Thessalonians 3:3", book: "2 Thessalonians", chapter: 3, verse: 3, text: "But the Lord is ___, who shall stablish you, and keep you from evil.", answer: "faithful", options: ["faithful", "mighty", "near", "good"] },
  { ref: "2 Thessalonians 3:13", book: "2 Thessalonians", chapter: 3, verse: 13, text: "But ye, brethren, be not weary in well ___.", answer: "doing", options: ["doing", "living", "praying", "giving"] },
// --- 1 Timothy (generated) ---
  { ref: "1 Timothy 1:15", book: "1 Timothy", chapter: 1, verse: 15, text: "that Christ Jesus came into the world to save ___; of whom I am chief.", answer: "sinners", options: ["sinners", "nations", "saints", "children"] },
  { ref: "1 Timothy 4:12", book: "1 Timothy", chapter: 4, verse: 12, text: "Let no man despise thy ___; but be thou an example of the believers,", answer: "youth", options: ["youth", "words", "faith", "gifts"] },
  { ref: "1 Timothy 6:6", book: "1 Timothy", chapter: 6, verse: 6, text: "But godliness with ___ is great gain.", answer: "contentment", options: ["contentment", "wisdom", "patience", "riches"] },
// --- 2 Timothy (generated) ---
  { ref: "2 Timothy 1:7", book: "2 Timothy", chapter: 1, verse: 7, text: "For God hath not given us the spirit of ___; but of power, and of love, and of a sound mind.", answer: "fear", options: ["fear", "pride", "doubt", "weakness"] },
  { ref: "2 Timothy 3:16", book: "2 Timothy", chapter: 3, verse: 16, text: "All scripture is given by ___ of God,", answer: "inspiration", options: ["inspiration", "command", "grace", "wisdom"] },
  { ref: "2 Timothy 4:7", book: "2 Timothy", chapter: 4, verse: 7, text: "I have fought a good fight, I have finished my ___, I have kept the faith:", answer: "course", options: ["course", "work", "race", "task"] },
// --- Titus (generated) ---
  { ref: "Titus 2:11", book: "Titus", chapter: 2, verse: 11, text: "For the grace of God that bringeth ___ hath appeared to all men,", answer: "salvation", options: ["salvation", "peace", "healing", "blessing"] },
  { ref: "Titus 3:5", book: "Titus", chapter: 3, verse: 5, text: "Not by works of righteousness which we have done, but according to his ___ he saved us,", answer: "mercy", options: ["mercy", "word", "will", "power"] },
// --- Philemon (generated) ---
  { ref: "Philemon 1:16", book: "Philemon", chapter: 1, verse: 16, text: "Not now as a servant, but above a servant, a brother ___,", answer: "beloved", options: ["beloved", "chosen", "faithful", "forgiven"] },
// --- Hebrews (generated) ---
  { ref: "Hebrews 4:12", book: "Hebrews", chapter: 4, verse: 12, text: "For the word of God is quick, and powerful, and sharper than any twoedged ___,", answer: "sword", options: ["sword", "knife", "blade", "spear"] },
  { ref: "Hebrews 4:16", book: "Hebrews", chapter: 4, verse: 16, text: "Let us therefore come boldly unto the throne of ___,", answer: "grace", options: ["grace", "glory", "judgment", "heaven"] },
  { ref: "Hebrews 11:1", book: "Hebrews", chapter: 11, verse: 1, text: "Now faith is the ___ of things hoped for, the evidence of things not seen.", answer: "substance", options: ["substance", "promise", "beginning", "proof"] },
  { ref: "Hebrews 12:2", book: "Hebrews", chapter: 12, verse: 2, text: "Looking unto Jesus the author and ___ of our faith;", answer: "finisher", options: ["finisher", "keeper", "giver", "teacher"] },
  { ref: "Hebrews 13:8", book: "Hebrews", chapter: 13, verse: 8, text: "Jesus Christ the same yesterday, and to day, and for ___.", answer: "ever", options: ["ever", "always", "eternity", "tomorrow"] },
// --- James (generated) ---
  { ref: "James 1:5", book: "James", chapter: 1, verse: 5, text: "If any of you lack ___, let him ask of God, that giveth to all men liberally,", answer: "wisdom", options: ["wisdom", "strength", "faith", "patience"] },
  { ref: "James 1:22", book: "James", chapter: 1, verse: 22, text: "But be ye ___ of the word, and not hearers only, deceiving your own selves.", answer: "doers", options: ["doers", "lovers", "teachers", "keepers"] },
  { ref: "James 4:8", book: "James", chapter: 4, verse: 8, text: "Draw nigh to God, and he will draw nigh to ___.", answer: "you", options: ["you", "all", "them", "his own"] },
// --- 1 Peter (generated) ---
  { ref: "1 Peter 1:3", book: "1 Peter", chapter: 1, verse: 3, text: "hath begotten us again unto a lively ___ by the resurrection of Jesus Christ from the dead,", answer: "hope", options: ["hope", "faith", "joy", "life"] },
  { ref: "1 Peter 2:9", book: "1 Peter", chapter: 2, verse: 9, text: "But ye are a chosen generation, a royal ___, an holy nation, a peculiar people;", answer: "priesthood", options: ["priesthood", "family", "kingdom", "army"] },
  { ref: "1 Peter 5:7", book: "1 Peter", chapter: 5, verse: 7, text: "Casting all your ___ upon him; for he careth for you.", answer: "care", options: ["care", "sin", "hope", "trust"] },
// --- 2 Peter (generated) ---
  { ref: "2 Peter 1:3", book: "2 Peter", chapter: 1, verse: 3, text: "According as his divine power hath given unto us all things that pertain unto life and ___,", answer: "godliness", options: ["godliness", "peace", "wisdom", "joy"] },
  { ref: "2 Peter 3:9", book: "2 Peter", chapter: 3, verse: 9, text: "but is longsuffering to us-ward, not willing that any should ___,", answer: "perish", options: ["perish", "suffer", "fall", "wander"] },
// --- 1 John (generated) ---
  { ref: "1 John 1:9", book: "1 John", chapter: 1, verse: 9, text: "If we confess our sins, he is faithful and just to ___ us our sins, and to cleanse us from all unrighteousness.", answer: "forgive", options: ["forgive", "show", "remove", "remember"] },
  { ref: "1 John 4:8", book: "1 John", chapter: 4, verse: 8, text: "He that loveth not knoweth not God; for God is ___.", answer: "love", options: ["love", "light", "holy", "good"] },
  { ref: "1 John 4:19", book: "1 John", chapter: 4, verse: 19, text: "We love him, because he first ___ us.", answer: "loved", options: ["loved", "saved", "called", "chose"] },
// --- 2 John (generated) ---
  { ref: "2 John 1:6", book: "2 John", chapter: 1, verse: 6, text: "And this is love, that we walk after his ___.", answer: "commandments", options: ["commandments", "ways", "words", "Spirit"] },
// --- 3 John (generated) ---
  { ref: "3 John 1:4", book: "3 John", chapter: 1, verse: 4, text: "I have no greater joy than to hear that my children walk in ___.", answer: "truth", options: ["truth", "love", "peace", "faith"] },
// --- Jude (generated) ---
  { ref: "Jude 1:24", book: "Jude", chapter: 1, verse: 24, text: "Now unto him that is able to keep you from ___,", answer: "falling", options: ["falling", "evil", "fear", "harm"] },
// --- Revelation (generated) ---
  { ref: "Revelation 1:8", book: "Revelation", chapter: 1, verse: 8, text: "I am Alpha and ___, the beginning and the ending, saith the Lord,", answer: "Omega", options: ["Omega", "Beta", "Zion", "Amen"] },
  { ref: "Revelation 3:20", book: "Revelation", chapter: 3, verse: 20, text: "Behold, I stand at the ___, and knock:", answer: "door", options: ["door", "gate", "window", "wall"] },
  { ref: "Revelation 4:8", book: "Revelation", chapter: 4, verse: 8, text: "Holy, holy, holy, Lord God ___, which was, and is, and is to come.", answer: "Almighty", options: ["Almighty", "of hosts", "most high", "eternal"] },
  { ref: "Revelation 5:12", book: "Revelation", chapter: 5, verse: 12, text: "Worthy is the ___ that was slain to receive power,", answer: "Lamb", options: ["Lamb", "Lion", "King", "Son"] },
  { ref: "Revelation 21:4", book: "Revelation", chapter: 21, verse: 4, text: "And God shall wipe away all ___ from their eyes; and there shall be no more death,", answer: "tears", options: ["tears", "pain", "sorrow", "sin"] },
  { ref: "Revelation 22:20", book: "Revelation", chapter: 22, verse: 20, text: "He which testifieth these things saith, Surely I come ___.", answer: "quickly", options: ["quickly", "again", "soon", "today"] },
];

// Whether a verse is fair game right now. When launched from a specific
// Story beat (activeStoryBeat set — see app.js), this is anchored to THAT
// beat's own position in the campaign, so replaying an earlier game always
// shows only what had been read by that point, no matter how much has been
// read since. Outside Story mode (free play from the Library) there's no
// specific spot to anchor to, so it falls back to "read at all, anywhere."
function isVersePlayable(v) {
  if (typeof StoryEngine === 'undefined') return true;
  if (typeof activeStoryBeat !== 'undefined' && activeStoryBeat) {
    return StoryEngine.isVerseAvailableForBeat(v.book, v.chapter, v.verse, activeStoryBeat.id);
  }
  return StoryEngine.isVerseRead(v.book, v.chapter, v.verse);
}

// Free-play word searches (when no finished Story stop has one). Five themed words each.
const WORD_SEARCH_SETS = [
  { name: "Fruit of the Spirit", words: ["LOVE", "JOY", "PEACE", "FAITH", "MEEKNESS"] },
  { name: "Creation Week", words: ["LIGHT", "SEAS", "MOON", "STARS", "ADAM"] },
  { name: "Names for Jesus", words: ["SAVIOUR", "SHEPHERD", "LAMB", "MESSIAH", "VINE"] },
  { name: "Noah and the Ark", words: ["NOAH", "ARK", "DOVE", "RAINBOW", "FLOOD"] },
  { name: "The Christmas Story", words: ["MARY", "JOSEPH", "MANGER", "STAR", "ANGEL"] },
  { name: "The Twelve", words: ["PETER", "JOHN", "JAMES", "ANDREW", "THOMAS"] }
];

const MEMORY_MATCH_ICONS = ["\u2721", "\u{1F54A}", "\u2693", "\u{1F41F}", "\u{1F3FA}", "\u{1F31F}", "\u{1F41A}", "\u{1F338}"];

function wgShuffle(arr) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// ---------- what each game draws on ----------
// Played from a Story stop: the book that stop belongs to (everything read in it so far),
// so the games after Genesis cover Genesis and the games in Exodus cover Exodus. If that
// book has nothing usable yet, everything read so far.
// Played from the Library (free play): anything the reader has read anywhere.
function storyBeatNow() {
  return (typeof activeStoryBeat !== 'undefined' && activeStoryBeat) ? activeStoryBeat : null;
}

function versePool() {
  const all = WORD_GAME_VERSES.filter(isVersePlayable);
  const beat = storyBeatNow();
  if (beat && typeof StoryEngine !== 'undefined') {
    const book = StoryEngine.bookOfBeat(beat.id);
    const mine = all.filter(v => v.book === book);
    if (mine.length) return mine;
  }
  return all;
}

// Data from Story game stops the reader has finished (e.g. 'wordSet'), for free play.
function finishedStoryData(prop) {
  if (typeof StoryEngine === 'undefined' || !StoryEngine.completedGameBeats) return [];
  return StoryEngine.completedGameBeats(b => b[prop] && (!Array.isArray(b[prop]) || b[prop].length)).map(b => b[prop]);
}

function pickOne(list) { return list.length ? list[Math.floor(Math.random() * list.length)] : null; }

// ---------- Fill in the blank ----------
GameRegistry.register({
  id: 'fillblank',
  title: 'Fill in the Blank',
  sub: 'Complete the verse — tap the missing word',
  mount(container) {
    // Only draw from verses that are fair game right now — anchored to this
    // beat's own position in the story if launched from one, so replaying
    // an earlier stop never leaks in verses read since. Same rule as
    // Scripture Unscramble. A round is ten verses.
    const ROUND = 10;
    const readPool = versePool();
    let order = [], i = 0, score = 0, streak = 0, timer = 0;
    const wrap = document.createElement('div');
    container.appendChild(wrap);
    const unkeys = PuzzleKit.numberKeys(wrap, '.quiz-opt');

    function newRound() {
      order = wgShuffle(readPool).slice(0, Math.min(ROUND, readPool.length));
      i = 0; score = 0; streak = 0;
      render();
    }

    function render() {
      if (readPool.length === 0) {
        wrap.innerHTML = `<div class="quiz-box quiz-result">
          <div style="font-size:12px;color:var(--ink-soft);text-transform:uppercase;letter-spacing:.05em;">Nothing to fill in yet</div>
          <p class="hint">Read a bit more first — this game only pulls verses from what you've already read.</p>
        </div>`;
        return;
      }
      if (i >= order.length) {
        wrap.innerHTML = '';
        wrap.appendChild(PuzzleKit.endCard({ id: 'fillblank', score, total: order.length, label: 'Verses completed', onAgain: newRound, againLabel: readPool.length > ROUND ? `Next ${Math.min(ROUND, readPool.length)} verses` : 'Play again' }));
        return;
      }
      const v = order[i];
      const head = PuzzleKit.header();
      head.set(i, order.length, 'Verse ');
      head.score(score + ' correct');
      head.streak(streak);
      const parts = String(v.text).split('___');
      wrap.innerHTML = `<div class="quiz-box pk-card">
        <div class="fb-ref">${escapeText(v.ref)}</div>
        <p class="quiz-q fb-verse">${escapeText(parts[0])}<span class="fb-blank" aria-label="missing word">?</span>${escapeText(parts.slice(1).join('___'))}</p>
        <div class="fb-opts">${wgShuffle(v.options).map((opt, k) => `<button class="quiz-opt" data-opt="${escapeText(opt)}"><span class="pk-key" aria-hidden="true">${k + 1}</span><span>${escapeText(opt)}</span></button>`).join('')}</div>
        <p class="pk-say" aria-live="polite"></p>
      </div>`;
      const box = wrap.firstElementChild;
      box.prepend(head.el);
      const blank = box.querySelector('.fb-blank'), say = box.querySelector('.pk-say');
      box.querySelectorAll('.quiz-opt').forEach(btn => {
        btn.onclick = () => {
          const correct = btn.dataset.opt === v.answer;
          box.querySelectorAll('.quiz-opt').forEach(b => {
            b.disabled = true;
            if (b.dataset.opt === v.answer) b.classList.add('correct');
            else if (b === btn) b.classList.add('incorrect');
          });
          blank.textContent = v.answer;
          blank.classList.add(correct ? 'good' : 'bad', 'filled');
          if (correct) { score++; streak++; PuzzleKit.say(say, streak >= 3 ? `Correct! ${streak} in a row` : 'Correct!', 'good'); }
          else { streak = 0; PuzzleKit.say(say, `It’s “${v.answer}”`, 'bad'); }
          head.set(i + 1, order.length, 'Verse ');
          head.score(score + ' correct');
          head.streak(streak);
          timer = setTimeout(() => { i++; render(); }, correct ? 950 : 1700);
        };
      });
    }
    newRound();
    return { unmount() { clearTimeout(timer); unkeys(); } };
  }
});

// ---------- Word search ----------
// A small, themed puzzle: five words from one theme on a grid just big enough for them.
// Find a word by dragging across it (finger or mouse), or by tapping its first and last
// letter. Every word appears exactly once on the grid (forwards, backwards or along any
// line), so whatever you trace is the word that gets crossed off.
const WS_WORD_COUNT = 5;
const WS_COLORS = ['ws-c0', 'ws-c1', 'ws-c2', 'ws-c3', 'ws-c4', 'ws-c5'];
const WS_ALL_DIRS = [[1, 0], [0, 1], [1, 1], [1, -1], [-1, 0], [0, -1], [-1, -1], [-1, 1]];

// Choose up to `count` words from a set: no repeats, and no word hiding inside another
// (SEAS inside SEASONS would let one find light up the other). Shorter words are preferred
// so the grid stays small; the words keep their order from the set.
function pickWordSearchWords(words, count) {
  const clean = [...new Set((words || []).map(w => String(w).toUpperCase().replace(/[^A-Z]/g, '')).filter(w => w.length >= 3))];
  const order = wgShuffle(clean).sort((a, b) => (a.length > 9) - (b.length > 9));
  const chosen = [];
  const rev = w => w.split('').reverse().join('');
  order.forEach(w => {
    if (chosen.length >= count) return;
    const clash = chosen.some(c => c.includes(w) || w.includes(c) || c.includes(rev(w)) || w.includes(rev(c)));
    if (!clash) chosen.push(w);
  });
  return clean.filter(w => chosen.includes(w));
}

// How many times `word` can be read in the grid, in any of the 8 directions.
function countWordInGrid(grid, word) {
  const size = grid.length;
  let n = 0;
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    if (grid[y][x] !== word[0]) continue;
    WS_ALL_DIRS.forEach(([dx, dy]) => {
      for (let k = 1; k < word.length; k++) {
        const xx = x + dx * k, yy = y + dy * k;
        if (xx < 0 || yy < 0 || xx >= size || yy >= size || grid[yy][xx] !== word[k]) return;
      }
      n++;
    });
  }
  // A palindrome reads the same both ways from its own cells: count that once.
  return word === word.split('').reverse().join('') ? n / 2 : n;
}

function placeWordSearch(words, size) {
  const grid = Array.from({ length: size }, () => Array(size).fill(null));
  const dirs = [[1, 0], [0, 1], [1, 1], [1, -1]];
  const placed = [];
  // Longest first, so the hard ones get room. Words never share cells.
  words.slice().sort((a, b) => b.length - a.length).forEach(word => {
    for (let attempt = 0; attempt < 300; attempt++) {
      const [dx, dy] = dirs[Math.floor(Math.random() * dirs.length)];
      const x0 = dx === 1 ? Math.floor(Math.random() * (size - word.length + 1)) : Math.floor(Math.random() * size);
      const y0 = dy === 1 ? Math.floor(Math.random() * (size - word.length + 1))
        : dy === -1 ? Math.floor(Math.random() * (size - word.length + 1)) + word.length - 1
        : Math.floor(Math.random() * size);
      const cells = [];
      let ok = true;
      for (let k = 0; k < word.length; k++) {
        const x = x0 + dx * k, y = y0 + dy * k;
        if (x < 0 || x >= size || y < 0 || y >= size || grid[y][x]) { ok = false; break; }
        cells.push({ x, y });
      }
      if (ok) {
        cells.forEach((c, k) => { grid[c.y][c.x] = word[k]; });
        placed.push({ word, cells });
        break;
      }
    }
  });
  // Filler letters are drawn from the puzzle's own letters (so nothing stands out), and
  // re-drawn wherever they'd spell a second copy of a word.
  const pool = words.join('') || 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  const blanks = [];
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) if (!grid[y][x]) blanks.push({ x, y });
  const fill = letters => blanks.forEach(c => { grid[c.y][c.x] = letters[Math.floor(Math.random() * letters.length)]; });
  const unique = () => placed.every(p => countWordInGrid(grid, p.word) === 1);
  fill(pool);
  for (let tries = 0; tries < 60 && !unique(); tries++) fill(pool);
  for (let tries = 0; tries < 200 && !unique(); tries++) fill('ABCDEFGHIJKLMNOPQRSTUVWXYZ');
  return { grid, placed, unique: unique() };
}

function buildWordSearchGrid(words, size) {
  let best = null;
  for (let i = 0; i < 12; i++) {
    const r = placeWordSearch(words, size);
    if (!best || r.placed.length > best.placed.length || (r.placed.length === best.placed.length && r.unique && !best.unique)) best = r;
    if (r.unique && r.placed.length === words.length) break;
  }
  return best;
}

GameRegistry.register({
  id: 'wordsearch',
  title: 'Word Search',
  sub: 'Drag across each hidden word, or tap its first and last letter',
  mount(container) {
    // If this was launched from a Story beat that specifies its own word set (words drawn
    // only from the passage just read), use that; in free play, a set from any Story stop
    // the reader has finished, or one of the general sets.
    const fromBeat = (typeof activeStoryBeat !== 'undefined' && activeStoryBeat && activeStoryBeat.wordSet)
      ? activeStoryBeat.wordSet
      : null;
    const set = fromBeat || pickOne(finishedStoryData('wordSet')) || pickOne(WORD_SEARCH_SETS);
    const words = pickWordSearchWords(set.words, WS_WORD_COUNT);
    const longest = Math.max(5, ...words.map(w => w.length));
    const size = Math.max(8, longest + 1);
    const { grid, placed } = buildWordSearchGrid(words, size);
    // Only words that made it onto the grid count, listed in the set's order.
    const wordList = words.filter(w => placed.some(p => p.word === w));
    const found = new Map();   // word -> colour class
    let firstPick = null;      // tap mode: the first letter tapped
    let drag = null;           // drag mode: { start, cells, moved, id }

    const wrap = document.createElement('div');
    wrap.className = 'ws-wrap';
    wrap.innerHTML = `
      <div class="ws-findbox">
        <div class="ws-head">
          <p class="ws-findlabel">Find these ${wordList.length} words</p>
          <p class="ws-count" aria-live="polite"></p>
        </div>
        <p class="ws-theme">${escapeText(set.name)}</p>
        <div class="ws-words"></div>
      </div>
      <div class="wordsearch-grid" aria-label="Letter grid"></div>
      <p class="hint ws-howto">Drag across a word, or tap its first letter and then its last.</p>`;
    container.appendChild(wrap);
    const listEl = wrap.querySelector('.ws-words');
    const countEl = wrap.querySelector('.ws-count');
    const table = wrap.querySelector('.wordsearch-grid');
    table.style.gridTemplateColumns = `repeat(${size}, 1fr)`;
    table.style.setProperty('--ws-size', size);

    const cellEl = (x, y) => table.children[y * size + x];

    function cellsBetween(a, b) {
      const ddx = b.x - a.x, ddy = b.y - a.y;
      if (ddx !== 0 && ddy !== 0 && Math.abs(ddx) !== Math.abs(ddy)) return null;   // must be a straight line
      const dx = Math.sign(ddx), dy = Math.sign(ddy);
      const len = Math.max(Math.abs(ddx), Math.abs(ddy)) + 1;
      const cells = [];
      for (let k = 0; k < len; k++) cells.push({ x: a.x + dx * k, y: a.y + dy * k });
      return cells;
    }

    // While dragging, bend the line to the nearest straight direction so a slightly wobbly
    // finger still selects a clean row, column or diagonal.
    function snappedLine(a, b) {
      let ddx = b.x - a.x, ddy = b.y - a.y;
      const ax = Math.abs(ddx), ay = Math.abs(ddy);
      if (ax > ay * 2) ddy = 0;
      else if (ay > ax * 2) ddx = 0;
      else { const m = Math.max(ax, ay); ddx = Math.sign(ddx) * m; ddy = Math.sign(ddy) * m; }
      let end = { x: a.x + ddx, y: a.y + ddy };
      while (end.x < 0 || end.y < 0 || end.x >= size || end.y >= size) {
        end = { x: end.x - Math.sign(ddx), y: end.y - Math.sign(ddy) };
      }
      return cellsBetween(a, end);
    }

    function renderWordList() {
      listEl.innerHTML = wordList.map(w => {
        const c = found.get(w);
        return `<span class="ws-word${c ? ' found ' + c : ''}" data-word="${w}">${c ? '<span class="ws-tick" aria-hidden="true">&#10003;</span>' : ''}<span class="ws-word-text">${w}</span></span>`;
      }).join('');
      countEl.textContent = `${found.size} of ${wordList.length} found`;
    }

    function renderGrid() {
      table.innerHTML = '';
      for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'ws-cell';
        btn.textContent = grid[y][x];
        btn.dataset.x = x; btn.dataset.y = y;
        table.appendChild(btn);
      }
    }

    function showPreview(cells) {
      table.querySelectorAll('.ws-cell.selecting').forEach(c => c.classList.remove('selecting'));
      (cells || []).forEach(c => cellEl(c.x, c.y).classList.add('selecting'));
    }

    // Check a traced line of cells against the words still to find.
    function tryCells(cells) {
      if (!cells || cells.length < 2) return false;
      const fwd = cells.map(c => grid[c.y][c.x]).join('');
      const back = fwd.split('').reverse().join('');
      const word = wordList.find(w => !found.has(w) && (w === fwd || w === back));
      if (!word) {
        cells.forEach(c => {
          const el = cellEl(c.x, c.y);
          el.classList.add('ws-miss');
          setTimeout(() => el.classList.remove('ws-miss'), 380);
        });
        return false;
      }
      const color = WS_COLORS[found.size % WS_COLORS.length];
      found.set(word, color);
      // Colour the letters actually traced (they are the word's only copy on the grid).
      cells.forEach(c => cellEl(c.x, c.y).classList.add('found', color));
      renderWordList();
      const chip = listEl.querySelector(`[data-word="${word}"]`);
      if (chip) chip.classList.add('just-found');
      if (navigator.vibrate) { try { navigator.vibrate(25); } catch (e) { /* not allowed */ } }
      if (found.size === wordList.length) setTimeout(finish, 450);
      return true;
    }

    function finish() {
      if (typeof Celebrate !== 'undefined' && Celebrate.effect) Celebrate.effect('confetti');
      const done = document.createElement('div');
      done.className = 'ws-done';
      done.innerHTML = `<p class="ws-done-title">&#127881; All ${wordList.length} found!</p><p class="hint" style="margin:4px 0 0;">${escapeText(set.name)}: ${wordList.join(', ')}</p>`;
      done.appendChild(ArcadeUtil.makeOverlayButton('Play again', () => {
        container.innerHTML = '';
        GameRegistry.get('wordsearch').mount(container);
      }));
      wrap.querySelector('.ws-howto').replaceWith(done);
    }

    const cellFromPoint = (x, y) => {
      const el = document.elementFromPoint(x, y);
      const cell = el && el.closest ? el.closest('.ws-cell') : null;
      return cell && table.contains(cell) ? { x: Number(cell.dataset.x), y: Number(cell.dataset.y) } : null;
    };

    table.addEventListener('pointerdown', e => {
      if (e.button > 0) return;
      const start = cellFromPoint(e.clientX, e.clientY);
      if (!start) return;
      e.preventDefault();
      try { table.setPointerCapture(e.pointerId); } catch (err) { /* older browsers */ }
      drag = { start, cells: [start], moved: false, id: e.pointerId };
      showPreview(drag.cells);
    });
    table.addEventListener('pointermove', e => {
      if (!drag || e.pointerId !== drag.id) return;
      const at = cellFromPoint(e.clientX, e.clientY);
      if (!at) return;
      if (at.x !== drag.start.x || at.y !== drag.start.y) drag.moved = true;
      drag.cells = snappedLine(drag.start, at) || drag.cells;
      showPreview(drag.cells);
    });
    table.addEventListener('pointerup', e => {
      if (!drag || e.pointerId !== drag.id) return;
      const d = drag;
      drag = null;
      showPreview([]);
      if (d.moved && d.cells.length > 1) {
        // A drag: check what was traced.
        if (firstPick) { cellEl(firstPick.x, firstPick.y).classList.remove('selected'); firstPick = null; }
        tryCells(d.cells);
        return;
      }
      // A tap: the first tap marks the start, the second the end.
      const at = d.start;
      if (!firstPick) {
        firstPick = at;
        cellEl(at.x, at.y).classList.add('selected');
        return;
      }
      cellEl(firstPick.x, firstPick.y).classList.remove('selected');
      const same = firstPick.x === at.x && firstPick.y === at.y;
      if (!same) tryCells(cellsBetween(firstPick, at));
      firstPick = null;
    });
    const dropDrag = e => { if (drag && e.pointerId === drag.id) { drag = null; showPreview([]); } };
    table.addEventListener('pointercancel', dropDrag);
    table.addEventListener('lostpointercapture', e => setTimeout(() => dropDrag(e), 0));   // never leave a line hanging
    table.addEventListener('pointermove', e => { if (drag && e.pointerType === 'mouse' && e.buttons === 0) dropDrag(e); });

    renderWordList();
    renderGrid();
    return { unmount() {} };
  }
});

// ---------- Rebuild the Verse (word order) ----------
// Shared by Rebuild the Verse (words) and Unscramble (letters): a bank of tiles, an answer row,
// Clear and Hint. Tap a tile to move it across, or drag it (enableDragDrop in js/games.js) to
// any spot in the answer row. The answer checks itself once every tile is placed.
//   opts: { pieces: [...] (in the right order), bank: [...] (shuffled), kind: 'word'|'letter',
//           onSolved(hintsUsed), say: element, slots: true to show empty boxes }
function buildTilePuzzle(box, opts) {
  const target = opts.pieces;
  box.insertAdjacentHTML('beforeend', `
    <div class="unscramble-answer ${opts.kind === 'letter' ? 'us-letters' : 'vb-words'}" aria-label="Your answer"></div>
    <div class="unscramble-bank ${opts.kind === 'letter' ? 'us-letters' : 'vb-words'}" aria-label="Tiles to place"></div>
    <div class="unscramble-actions">
      <button class="secondary-btn" data-act="clear" type="button">↺ Clear</button>
      <button class="secondary-btn" data-act="hint" type="button">\u{1F4A1} Hint</button>
    </div>`);
  const answerEl = box.querySelector('.unscramble-answer'), bankEl = box.querySelector('.unscramble-bank');
  let hintsUsed = 0, solved = false;

  const placed = () => Array.from(answerEl.querySelectorAll('.word-chip'));
  const current = () => placed().map(el => el.dataset.piece);

  function syncSlots() {
    if (!opts.slots) {
      answerEl.classList.toggle('empty', !placed().length);
      return;
    }
    answerEl.querySelectorAll('.us-slot').forEach(s => s.remove());
    for (let k = placed().length; k < target.length; k++) {
      const s = document.createElement('span');
      s.className = 'us-slot';
      s.setAttribute('aria-hidden', 'true');
      answerEl.appendChild(s);
    }
  }

  function refresh() {
    const cur = current();
    placed().forEach((el, idx) => {
      el.classList.remove('correct-pos', 'wrong-pos');
      if (cur.length === target.length || opts.kind === 'word') el.classList.add(cur[idx] === target[idx] ? 'correct-pos' : 'wrong-pos');
    });
    syncSlots();
    if (cur.length === target.length && !solved) {
      if (cur.every((w, k) => w === target[k])) {
        solved = true;
        answerEl.classList.add('solved');
        bankEl.querySelectorAll('.word-chip').forEach(c => { c.disabled = true; });
        box.querySelectorAll('[data-act]').forEach(b => { b.disabled = true; });
        opts.onSolved(hintsUsed);
      } else {
        PuzzleKit.say(opts.say, opts.kind === 'letter' ? 'Not quite — tap a letter to send it back.' : 'Not quite — the red words are out of place.', 'bad');
        answerEl.classList.remove('shake'); void answerEl.offsetWidth; answerEl.classList.add('shake');
      }
    }
  }

  function moveTo(chip, toAnswer, before) {
    if (solved) return;
    if (toAnswer) {
      if (before && before.parentNode === answerEl) answerEl.insertBefore(chip, before);
      else { const firstSlot = answerEl.querySelector('.us-slot'); answerEl.insertBefore(chip, firstSlot); }
    } else bankEl.appendChild(chip);
    chip.classList.remove('hinted');
    chip.classList.add('just-moved');
    setTimeout(() => chip.classList.remove('just-moved'), 200);
    if (opts.say.classList.contains('bad')) PuzzleKit.say(opts.say, '', '');
    refresh();
  }

  function makeChip(piece) {
    const c = document.createElement('button');
    c.type = 'button';
    c.className = 'word-chip' + (opts.kind === 'letter' ? ' letter-tile' : '');
    c.textContent = piece;
    c.dataset.piece = piece;
    c.onclick = () => moveTo(c, c.parentNode === bankEl);
    if (typeof enableDragDrop === 'function') {
      enableDragDrop(c, {
        canDrag: () => !solved,
        targets: () => [answerEl, bankEl].concat(placed()),
        onDrop: t => {
          if (t === bankEl) moveTo(c, false);
          else if (t === answerEl) moveTo(c, true);
          else if (t !== c) moveTo(c, true, t);
        }
      });
    }
    return c;
  }
  opts.bank.forEach(p => bankEl.appendChild(makeChip(p)));
  syncSlots();

  box.querySelector('[data-act="clear"]').onclick = () => { placed().forEach(c => bankEl.appendChild(c)); PuzzleKit.say(opts.say, '', ''); refresh(); };

  // Hint: keeps what's right from the start, sends the rest back, and places the next piece.
  box.querySelector('[data-act="hint"]').onclick = () => {
    const cur = current();
    let idx = 0;
    while (idx < cur.length && cur[idx] === target[idx]) idx++;
    if (idx >= target.length) return;
    placed().slice(idx).forEach(c => bankEl.appendChild(c));
    const chip = Array.from(bankEl.querySelectorAll('.word-chip')).find(c => c.dataset.piece === target[idx]);
    hintsUsed++;
    PuzzleKit.say(opts.say, `Hint ${hintsUsed}: ${opts.kind === 'letter' ? 'letter' : 'word'} ${idx + 1} is “${target[idx]}”.`, 'info');
    if (chip) { answerEl.insertBefore(chip, answerEl.querySelector('.us-slot')); chip.classList.add('hinted'); }
    refresh();
  };

  return {
    // Keyboard play for letters: type to place, Backspace to take back.
    typeKey(key) {
      if (solved) return false;
      if (key === 'Backspace') { const last = placed().pop(); if (last) moveTo(last, false); return !!last; }
      const up = key.length === 1 ? key.toUpperCase() : '';
      if (!up) return false;
      const chip = Array.from(bankEl.querySelectorAll('.word-chip')).find(c => c.dataset.piece.toUpperCase() === up);
      if (chip) { moveTo(chip, true); return true; }
      return false;
    }
  };
}

GameRegistry.register({
  id: 'versebuilder',
  title: 'Rebuild the Verse',
  sub: 'Tap or drag the words into the right order to rebuild the verse',
  mount(container) {
    // Only draw from verses that are fair game right now — anchored to this
    // beat's own position in the story if launched from one, so replaying
    // an earlier stop never leaks in verses read since. Same rule as
    // Fill in the Blank. A round is five verses.
    const ROUND = 5;
    const readPool = versePool().map(v => ({ ref: v.ref, text: v.text.replace('___', v.answer) }));
    let order = [], vi = 0, score = 0, points = 0, timer = 0;
    const wrap = document.createElement('div');
    container.appendChild(wrap);

    function newRound() {
      // Shorter verses first in a round: they're friendlier on a phone.
      order = wgShuffle(readPool).slice(0, Math.min(ROUND, readPool.length));
      vi = 0; score = 0; points = 0;
      render();
    }

    function render() {
      if (readPool.length === 0) {
        wrap.innerHTML = `<div class="quiz-box quiz-result">
          <div style="font-size:12px;color:var(--ink-soft);text-transform:uppercase;letter-spacing:.05em;">Nothing to rebuild yet</div>
          <p class="hint">Read a chapter or two first — this game only pulls verses from what you've already read.</p>
        </div>`;
        return;
      }
      if (vi >= order.length) {
        wrap.innerHTML = '';
        wrap.appendChild(PuzzleKit.endCard({ id: 'versebuilder', score, total: order.length, points, label: 'Verses rebuilt', onAgain: newRound, againLabel: 'Next verses' }));
        return;
      }
      const v = order[vi];
      const words = v.text.replace(/\./g, '').split(' ').filter(Boolean);
      const head = PuzzleKit.header();
      head.set(vi, order.length, 'Verse ');
      head.score(points + ' pts');
      wrap.innerHTML = `<div class="quiz-box pk-card"><div class="fb-ref">${escapeText(v.ref)}</div><p class="hint vb-help">Tap the words in order, or drag them into place.</p></div>`;
      const box = wrap.firstElementChild;
      box.prepend(head.el);
      const say = document.createElement('p');
      say.className = 'pk-say';
      say.setAttribute('aria-live', 'polite');
      buildTilePuzzle(box, {
        pieces: words, bank: wgShuffle(words), kind: 'word', say,
        onSolved: hints => {
          score++;
          const got = Math.max(2, 10 - hints * 2);
          points += got;
          head.set(vi + 1, order.length, 'Verse ');
          head.score(points + ' pts');
          PuzzleKit.say(say, hints ? `Rebuilt! +${got} (with ${hints} hint${hints === 1 ? '' : 's'})` : `Perfect! +${got}`, 'good');
          timer = setTimeout(() => { vi++; render(); }, 1300);
        }
      });
      box.appendChild(say);
    }
    newRound();
    return { unmount() { clearTimeout(timer); } };
  }
});

// ---------- Unscramble (letters) ----------
// A classic word-scramble: the letters of one key word get shuffled, tap
// them in order to spell it correctly. Pulls from the current Story beat's
// own `scrambleWords` list when launched from one — so it only ever tests
// vocabulary from the passage just read — falling back to a small built-in
// set for free play from the Library.
const DEFAULT_SCRAMBLE_WORDS = ['CREATION', 'GARDEN', 'SERPENT', 'PROMISE', 'COVENANT'];

GameRegistry.register({
  id: 'unscramble',
  title: 'Unscramble',
  sub: 'Tap or type the letters in order to spell the word',
  mount(container) {
    // Free play: a mix of words from every unscramble the reader has finished in the Story.
    const finished = [...new Set(finishedStoryData('scrambleWords').flat())];
    const words = (typeof activeStoryBeat !== 'undefined' && activeStoryBeat && activeStoryBeat.scrambleWords && activeStoryBeat.scrambleWords.length)
      ? activeStoryBeat.scrambleWords
      : (finished.length >= 5 ? wgShuffle(finished).slice(0, 8) : DEFAULT_SCRAMBLE_WORDS);
    let order = [], wi = 0, score = 0, points = 0, timer = 0, puzzle = null;
    const wrap = document.createElement('div');
    container.appendChild(wrap);

    function scrambledLetters(word) {
      let letters, tries = 0;
      do {
        letters = wgShuffle(word.split(''));
        tries++;
      } while (letters.join('') === word && word.length > 1 && tries < 20);
      return letters;
    }

    function newRound() { order = wgShuffle(words.slice()); wi = 0; score = 0; points = 0; render(); }

    function render() {
      puzzle = null;
      if (wi >= order.length) {
        wrap.innerHTML = '';
        wrap.appendChild(PuzzleKit.endCard({ id: 'unscramble', score, total: order.length, points, label: 'Words unscrambled', onAgain: newRound }));
        return;
      }
      const word = order[wi];
      const head = PuzzleKit.header();
      head.set(wi, order.length, 'Word ');
      head.score(points + ' pts');
      wrap.innerHTML = `<div class="quiz-box pk-card"><div class="fb-ref us-len">${word.length} letters</div></div>`;
      const box = wrap.firstElementChild;
      box.prepend(head.el);
      const say = document.createElement('p');
      say.className = 'pk-say';
      say.setAttribute('aria-live', 'polite');
      puzzle = buildTilePuzzle(box, {
        pieces: word.split(''), bank: scrambledLetters(word), kind: 'letter', slots: true, say,
        onSolved: hints => {
          score++;
          const got = Math.max(2, 10 - hints * 3);
          points += got;
          head.set(wi + 1, order.length, 'Word ');
          head.score(points + ' pts');
          PuzzleKit.say(say, hints ? `${word}! +${got}` : `${word}! Perfect, +${got}`, 'good');
          timer = setTimeout(() => { wi++; render(); }, 1100);
        }
      });
      box.appendChild(say);
      const tip = document.createElement('p');
      tip.className = 'hint us-help';
      tip.textContent = 'Tap the letters in order, drag them into place, or type on a keyboard.';
      box.appendChild(tip);
    }

    function onKey(e) {
      if (!puzzle || !wrap.isConnected || e.ctrlKey || e.metaKey || e.altKey) return;
      const t = e.target;
      if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return;
      if (e.key === 'Backspace' || /^[a-zA-Z]$/.test(e.key)) { if (puzzle.typeKey(e.key)) e.preventDefault(); }
    }
    window.addEventListener('keydown', onKey);
    newRound();
    return { unmount() { clearTimeout(timer); window.removeEventListener('keydown', onKey); } };
  }
});
// Memory Match pairs things that go together: a person and what they're known for, a
// place and what happened there. A Story stop sets its own `pairs` ([left, right], short
// enough for a card). Free play mixes pairs from every memory match the reader has
// finished; with none yet, it falls back to words from finished word games (each word
// matched with itself), and finally to the picture cards.
function memoryPairs() {
  const beat = storyBeatNow();
  if (beat && Array.isArray(beat.pairs) && beat.pairs.length) return wgShuffle(beat.pairs.slice()).slice(0, 6);
  const pairs = finishedStoryData('pairs').flat();
  if (pairs.length >= 3) return wgShuffle(pairs).slice(0, 6);
  const words = [...new Set(finishedStoryData('wordSet').flatMap(w => w.words).concat(finishedStoryData('scrambleWords').flat()))];
  if (words.length >= 3) return wgShuffle(words).slice(0, 6).map(w => [w, w]);
  return null;
}

GameRegistry.register({
  id: 'memorymatch',
  title: 'Memory Match',
  sub: 'Flip two cards at a time to find the pairs that go together',
  mount(container) {
    let tick = 0, hideTimer = 0, dealt = null;

    function start() {
      clearInterval(tick); clearTimeout(hideTimer);
      container.innerHTML = '';
      const pairs = memoryPairs();
      // Each card: what it shows, and which pair it belongs to.
      const deck = wgShuffle(pairs
        ? pairs.flatMap((p, i) => [{ text: p[0], pair: i }, { text: p[1], pair: i }])
        : MEMORY_MATCH_ICONS.concat(MEMORY_MATCH_ICONS).map(icon => ({ text: icon, pair: icon })));
      dealt = deck;
      const total = deck.length / 2;
      let firstIdx = null, lock = false, foundCount = 0, moves = 0, seconds = 0, startedAt = 0;

      const hud = ArcadeUtil.makeHud();
      container.appendChild(hud.el);
      const head = PuzzleKit.header();
      container.appendChild(head.el);
      const showHud = () => {
        hud.setScore(`Pairs ${foundCount} / ${total}`);
        hud.setStatus(`Moves: ${moves}   ⏱ ${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`);
        head.set(foundCount, total, 'Pair ');
        head.el.querySelector('.pk-row').hidden = true;
      };
      if (pairs) {
        const tip = document.createElement('p');
        tip.className = 'hint';
        tip.style.margin = '0 0 8px';
        tip.textContent = 'Match each name or word with what goes with it.';
        container.appendChild(tip);
      }
      const grid = document.createElement('div');
      grid.className = 'memory-grid' + (pairs ? ' memory-words' : '');
      container.appendChild(grid);

      const faceDown = c => { c.textContent = '?'; c.classList.remove('flipped'); c.classList.add('face-down'); c.setAttribute('aria-label', 'Hidden card'); };
      const turn = c => { c.classList.remove('turning'); void c.offsetWidth; c.classList.add('turning'); };
      const cards = deck.map((card, idx) => {
        const c = document.createElement('button');
        c.type = 'button';
        c.className = 'memory-card' + (pairs ? ' word-card' : '');
        faceDown(c);
        c.onclick = () => flip(idx);
        grid.appendChild(c);
        return c;
      });
      showHud();

      function finish() {
        clearInterval(tick);
        const extra = Math.max(0, moves - total);
        const pts = Math.max(10, 100 - extra * 6 - Math.floor(seconds / 10));
        const stars = moves <= total * 1.5 ? 3 : moves <= total * 2.2 ? 2 : 1;
        hud.setStatus(`Solved in ${moves} moves!`);
        grid.classList.add('all-matched');
        const end = PuzzleKit.endCard({ id: 'memorymatch', score: pts, total: 100, points: pts, stars, scoreText: `${moves} moves`, label: 'All pairs found', note: `Time: ${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`, onAgain: start });
        end.classList.add('mm-end');
        container.appendChild(end);
        setTimeout(() => end.scrollIntoView({ behavior: 'smooth', block: 'nearest' }), 250);
      }

      function flip(idx) {
        const c = cards[idx];
        if (lock || c.classList.contains('flipped') || c.classList.contains('matched')) return;
        if (!startedAt) { startedAt = Date.now(); tick = setInterval(() => { seconds = Math.floor((Date.now() - startedAt) / 1000); showHud(); }, 1000); }
        c.textContent = deck[idx].text;
        c.classList.remove('face-down');
        c.classList.add('flipped');
        c.setAttribute('aria-label', deck[idx].text);
        turn(c);
        if (firstIdx === null) { firstIdx = idx; return; }
        moves++;
        if (deck[firstIdx].pair === deck[idx].pair && firstIdx !== idx) {
          cards[firstIdx].classList.add('matched');
          c.classList.add('matched');
          firstIdx = null;
          foundCount++;
          showHud();
          if (foundCount === total) finish();
        } else {
          lock = true;
          const a = firstIdx, b = idx;
          cards[a].classList.add('nope'); c.classList.add('nope');
          showHud();
          hideTimer = setTimeout(() => {
            cards[a].classList.remove('nope'); cards[b].classList.remove('nope');
            faceDown(cards[a]); faceDown(cards[b]); turn(cards[a]); turn(cards[b]);
            firstIdx = null; lock = false;
          }, pairs ? 1100 : 750);
        }
      }
    }
    start();
    return { unmount() { clearInterval(tick); clearTimeout(hideTimer); }, _deck: () => dealt };
  }
});
