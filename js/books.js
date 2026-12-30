// A catalogue of classic Catholic reading and the plan engine for it.
// Page counts vary by edition: each is a starting estimate the reader
// corrects in the app. Nothing personal lives here.

/* ---------- units with named parts ---------- */
const parts = list => { const out = []; for (const [name, n] of list) for (let i = 1; i <= n; i++) out.push(`${name} ${i}`); return out; };
const GOSPELS = parts([['Matthew', 28], ['Mark', 16], ['Luke', 24], ['John', 21], ['Acts', 28]]);
const IMITATION = parts([['Book I, ch.', 25], ['Book II, ch.', 12], ['Book III, ch.', 59], ['Book IV, ch.', 18]]);
const DANTE = parts([['Inferno', 34], ['Purgatorio', 33], ['Paradiso', 33]]);
const SUMMA = parts([['I, q.', 119], ['I-II, q.', 114], ['II-II, q.', 189], ['III, q.', 90]]);
const PAUL = parts([['Romans', 16], ['1 Corinthians', 16], ['2 Corinthians', 13], ['Galatians', 6], ['Ephesians', 6], ['Philippians', 4], ['Colossians', 4], ['1 Thessalonians', 5], ['2 Thessalonians', 3], ['1 Timothy', 6], ['2 Timothy', 4], ['Titus', 3], ['Philemon', 1]]);
const LETTERS = parts([['Hebrews', 13], ['James', 5], ['1 Peter', 5], ['2 Peter', 3], ['1 John', 5], ['2 John', 1], ['3 John', 1], ['Jude', 1]]);
const one = (name, n) => parts([[name, n]]);
const NAMED = {
  aqjohn: one('John', 21), aqromans: one('Romans', 16), aqmatthew: one('Matthew', 28),
  gospels: GOSPELS, paul: PAUL, letters: LETTERS, revelation: one('Revelation', 22),
  genesis: one('Genesis', 50), exodus: one('Exodus', 40), samuel1: one('1 Samuel', 31), jonah: one('Jonah', 4),
  wisdom: one('Wisdom', 19), isaiah: one('Isaiah', 66), jeremiah: one('Jeremiah', 52), psalms: one('Psalm', 150),
  leviticus: parts([['Leviticus', 27]]),
  numbers: parts([['Numbers', 36]]),
  deuteronomy: parts([['Deuteronomy', 34]]),
  joshua: parts([['Joshua', 24]]),
  judges: parts([['Judges', 21]]),
  ruth: parts([['Ruth', 4]]),
  samuel2: parts([['2 Samuel', 24]]),
  kings: parts([['1 Kings', 22], ['2 Kings', 25]]),
  tobit: parts([['Tobit', 14]]),
  judith: parts([['Judith', 16]]),
  esther: parts([['Esther', 10]]),
  ezraneh: parts([['Ezra', 10], ['Nehemiah', 13]]),
  chronicles: parts([['1 Chronicles', 29], ['2 Chronicles', 36]]),
  maccabees: parts([['1 Maccabees', 16], ['2 Maccabees', 15]]),
  job: parts([['Job', 42]]),
  proverbs: parts([['Proverbs', 31]]),
  ecclesiastes: parts([['Ecclesiastes', 12]]),
  song: parts([['Song of Songs', 8]]),
  sirach: parts([['Sirach', 51]]),
  lamentations: parts([['Lamentations', 5]]),
  baruch: parts([['Baruch', 6]]),
  ezekiel: parts([['Ezekiel', 48]]),
  daniel: parts([['Daniel', 14]]),
  minor: parts([['Hosea', 14], ['Joel', 4], ['Amos', 9], ['Obadiah', 1], ['Micah', 7], ['Nahum', 3], ['Habakkuk', 3], ['Zephaniah', 3], ['Haggai', 2], ['Zechariah', 14], ['Malachi', 3]]),
  imitation: IMITATION, dante: DANTE, summa: SUMMA,
};

/* tracks run side by side; each reads one book at a time, in order */
export const TRACKS = {
  study: { name: 'Thomistic study', days: [2, 4], note: 'Tuesdays and Thursdays: a book of Scripture with St. Thomas\u2019s commentary' },
  scripture: { name: 'Gospels', days: [0, 1, 2, 3, 4, 5, 6], note: 'A chapter a day', linear: true },
  epistles: { name: 'Letters', days: [0, 1, 2, 3, 4, 5, 6], note: 'A chapter a day, alongside the Gospels', linear: true },
  ot: { name: 'Old Testament', days: [0, 1, 2, 3, 4, 5, 6], note: 'A chapter a day, beginning with the great callings', linear: true },
  devotional: { name: 'Devotional', days: [0, 1, 2, 3, 4, 5, 6], note: 'A short, slow portion a day' },
  main: { name: 'Main book', days: [0, 1, 2, 3, 4, 5, 6], note: 'Pages a day, one book at a time' },
  dante: { name: 'Poetry', days: [0, 3], note: 'A canto on Sundays and Wednesdays' },
  summa: { name: 'Summa', days: [6], note: 'Questions on Saturdays' },
};
/* minutes per unit, for the day's estimate */
const MIN = { chapter: 5, ichapter: 4, page: 1.5, canto: 12, question: 15, study: 40 };

export const CATALOG = [
  { id: 'aq-john', title: 'The Gospel of John, with St. Thomas\u2019s Commentary', author: 'St. Thomas Aquinas', track: 'study', unit: 'study', total: 21, named: 'aqjohn', per: 1,
    why: 'St. Thomas was first a Master of the Sacred Page: lecturing on Scripture was his daily work, and the Summa served it. His lectures on John are among his best loved, and John is the Gospel of the Word made flesh.',
    how: 'Read the chapter of John slowly first, then St. Thomas\u2019s lectures on it. Keep the Catena Aurea nearby for the Fathers on the same verses. Write one insight in the Preacher\u2019s Notebook.',
    watch: 'How he moves from the letter of the text to its meaning for faith, and how often he quotes the Fathers.',
    ask: 'What has studying this Gospel with St. Thomas taught me about how to pray it?' },
  { id: 'aq-romans', title: 'Romans, with St. Thomas\u2019s Commentary', author: 'St. Thomas Aquinas', track: 'study', unit: 'study', total: 16, named: 'aqromans', per: 1,
    why: 'St. Paul is central to Dominican preaching, and Romans is his fullest letter on grace and faith. St. Thomas commented on every letter of Paul.',
    how: 'A chapter of Romans, then the commentary on it. Note where St. Thomas draws a distinction you could use in preaching.',
    watch: 'Grace, faith and the law, and how carefully he reads each phrase.',
    ask: 'What does Romans teach me about grace in my own discernment?' },
  { id: 'aq-matthew', title: 'The Gospel of Matthew, with St. Thomas\u2019s Commentary and the Catena Aurea', author: 'St. Thomas Aquinas', track: 'study', unit: 'study', total: 28, named: 'aqmatthew', per: 1,
    why: 'Tradition says St. Dominic carried the Gospel of Matthew and the letters of St. Paul wherever he walked. Here St. Thomas\u2019s commentary and the Fathers gathered in his Catena Aurea read Matthew with you.',
    how: 'A chapter of Matthew, the Catena on it, then the commentary. The Sermon on the Mount (chapters 5\u20137) deserves extra sessions.',
    watch: 'How the Fathers disagree, and how St. Thomas gathers their readings.',
    ask: 'Which word of Matthew would I want to carry with me, as Dominic did?' },
  { id: 'gospels', title: 'The Gospels and Acts', author: 'Scripture', track: 'scripture', unit: 'chapter', total: 117, named: 'gospels', per: 1,
    why: 'The Order of Preachers exists to preach the Word; the Gospels and Acts come first. Acts shows the first preachers at work.',
    how: 'One chapter, slowly. Read it once straight through, then again looking for one line to carry through the day (lectio divina).',
    watch: 'How Jesus calls people: what they leave, what he asks, how they answer.',
    ask: 'Which call in the Gospels do I hear most clearly as addressed to me, and why?' },
  { id: 'paul', title: 'The Letters of St. Paul', author: 'Scripture', track: 'epistles', unit: 'chapter', total: 87, named: 'paul', per: 1,
    why: 'The first great Christian preacher, writing to the churches he founded. St. Thomas Aquinas wrote commentaries on every one of these letters.',
    how: 'A chapter a day. Before each letter, read a short introduction: who it was written to and why.',
    watch: 'How Paul speaks of his own calling, and of grace working through weakness (2 Corinthians 12).',
    ask: 'What does Paul\u2019s zeal for preaching stir in me?' },
  { id: 'letters', title: 'Hebrews and the Catholic Letters', author: 'Scripture', track: 'epistles', unit: 'chapter', total: 34, named: 'letters', per: 1,
    why: 'Hebrews presents Christ as the great high priest; James, Peter, John and Jude write about faith lived out.',
    how: 'A chapter a day. Read Hebrews slowly; it is dense with the Old Testament.',
    watch: 'What Hebrews says about priesthood and sacrifice.',
    ask: 'What does it mean to share in Christ\u2019s priesthood?' },
  { id: 'revelation', title: 'Revelation', author: 'Scripture', track: 'epistles', unit: 'chapter', total: 22, named: 'revelation', per: 1,
    why: 'The book of the Lamb and of heaven\u2019s worship; the Church reads it at Mass in the last weeks of the year and in the Easter season.',
    how: 'Read it as worship and hope more than as a code. A good study Bible\u2019s notes help.',
    watch: 'The heavenly liturgy in chapters 4\u20135 and its echoes in the Mass.',
    ask: 'How does the Mass change when I see it as joining heaven\u2019s worship?' },
  { id: 'genesis', title: 'Genesis', author: 'Scripture', track: 'ot', unit: 'chapter', total: 50, named: 'genesis', per: 1,
    why: 'Creation, the fall and the patriarchs. Abraham\u2019s call to leave his homeland (chapter 12) is the first great vocation story.',
    how: 'A chapter a day, as story. Note each time God calls and someone answers.',
    watch: 'Promise and covenant, from Abraham to Joseph.',
    ask: 'What has God asked me to leave, and what has he promised?' },
  { id: 'exodus', title: 'Exodus', author: 'Scripture', track: 'ot', unit: 'chapter', total: 40, named: 'exodus', per: 1,
    why: 'Moses\u2019 call at the burning bush (chapter 3), the Passover and the covenant at Sinai: the pattern behind the Eucharist.',
    how: 'A chapter a day. The building instructions near the end can be read more lightly.',
    watch: 'Moses\u2019 objections to his call, and God\u2019s answers.',
    ask: 'Which of Moses\u2019 objections sound like mine?' },
  { id: 'samuel1', title: '1 Samuel', author: 'Scripture', track: 'ot', unit: 'chapter', total: 31, named: 'samuel1', per: 1,
    why: 'The boy Samuel hears his name in the night and answers \u201cSpeak, for your servant is listening\u201d (chapter 3), with Eli\u2019s help in recognizing the voice.',
    how: 'A chapter a day; it reads like a novel, through Saul and the young David.',
    watch: 'The role of a mentor in hearing God\u2019s call.',
    ask: 'Who are the people helping me recognize God\u2019s voice?' },
  { id: 'jonah', title: 'Jonah', author: 'Scripture', track: 'ot', unit: 'chapter', total: 4, named: 'jonah', per: 1,
    why: 'The reluctant preacher: sent to Nineveh, he runs the other way. A short book for an Order of Preachers.',
    how: 'Four short chapters; you could read it in one sitting, but a chapter a day lets it sink in.',
    watch: 'God\u2019s mercy toward everyone, including the preacher.',
    ask: 'Where am I tempted to run from what God asks?' },
  { id: 'wisdom', title: 'Wisdom', author: 'Scripture', track: 'ot', unit: 'chapter', total: 19, named: 'wisdom', per: 1,
    why: 'Praise of wisdom as God\u2019s gift, with Solomon\u2019s prayer for wisdom (chapter 9). A deuterocanonical book.',
    how: 'A chapter a day; read chapter 9 as your own prayer before study.',
    watch: 'Wisdom as something received in prayer, not only learned.',
    ask: 'Do I ask for wisdom before I study?' },
  { id: 'isaiah', title: 'Isaiah', author: 'Scripture', track: 'ot', unit: 'chapter', total: 66, named: 'isaiah', per: 1,
    why: 'The prophet of the Messiah. In chapter 6 he sees the Lord and answers \u201cHere I am; send me.\u201d The servant songs point to the Passion.',
    how: 'A chapter a day. It is long and varied; mark the passages you know from Advent and Holy Week.',
    watch: 'The suffering servant (chapters 52\u201353).',
    ask: 'Could I say \u201cHere I am; send me\u201d today?' },
  { id: 'jeremiah', title: 'Jeremiah', author: 'Scripture', track: 'ot', unit: 'chapter', total: 52, named: 'jeremiah', per: 1,
    why: 'Called before he was born (chapter 1), he protests that he is too young. A prophet who suffered for preaching.',
    how: 'A chapter a day. His personal laments are some of the most honest prayers in Scripture.',
    watch: 'The new covenant written on the heart (chapter 31).',
    ask: 'Do I think I am too young, or not ready, for what God might ask?' },
  { id: 'psalms', title: 'The Psalms', author: 'Scripture', track: 'ot', unit: 'chapter', total: 150, named: 'psalms', per: 1,
    why: 'The prayer book of Israel and of the Church: the heart of the Liturgy of the Hours that Dominicans pray in choir.',
    how: 'One psalm a day, prayed aloud if you can. Note which ones you return to.',
    watch: 'Every human emotion brought honestly before God.',
    ask: 'Which psalm is my prayer right now?' },
  { id: 'leviticus', title: "Leviticus", author: 'Scripture', track: 'ot', unit: 'chapter', total: 27, named: 'leviticus', per: 1,
    why: "The sacrifices, the priesthood of Aaron and the Day of Atonement (chapter 16): the background to Hebrews and to Christ as priest and victim.",
    how: "A chapter a day; the ritual laws can be read lightly, looking for what they say about holiness.",
    watch: "“Be holy, for I am holy” and “love your neighbor as yourself” (chapter 19).",
    ask: "What would it mean for my ordinary days to be set apart for God?" },
  { id: 'numbers', title: "Numbers", author: 'Scripture', track: 'ot', unit: 'chapter', total: 36, named: 'numbers', per: 1,
    why: "Israel’s forty years in the wilderness, with complaints, rebellions and God’s faithfulness. Jesus points to the bronze serpent (chapter 21) in John 3.",
    how: "A chapter a day; the census lists can be skimmed.",
    watch: "Grumbling, and how God answers it.",
    ask: "Where am I grumbling in my own wilderness?" },
  { id: 'deuteronomy', title: "Deuteronomy", author: 'Scripture', track: 'ot', unit: 'chapter', total: 34, named: 'deuteronomy', per: 1,
    why: "Moses’ farewell speeches before Israel enters the land, including the Shema (6:4–5). Jesus answers the tempter in the desert with words from this book.",
    how: "A chapter a day; read it as a sermon.",
    watch: "The call to remember and to choose life (chapter 30).",
    ask: "What has God done for me that I need to remember?" },
  { id: 'joshua', title: "Joshua", author: 'Scripture', track: 'ot', unit: 'chapter', total: 24, named: 'joshua', per: 1,
    why: "Israel enters the promised land. It ends with “As for me and my house, we will serve the Lord” (24:15).",
    how: "A chapter a day; the boundary lists can be skimmed.",
    watch: "Courage commanded again and again (chapter 1).",
    ask: "What would courage look like in my discernment?" },
  { id: 'judges', title: "Judges", author: 'Scripture', track: 'ot', unit: 'chapter', total: 21, named: 'judges', per: 1,
    why: "A repeating cycle of sin, oppression, crying out and rescue. Gideon’s hesitant call, with his request for signs (chapter 6), is worth slow reading.",
    how: "A chapter a day; some stories are violent and are told as warnings.",
    watch: "How quickly the people forget.",
    ask: "Am I asking God for signs he has already given?" },
  { id: 'ruth', title: "Ruth", author: 'Scripture', track: 'ot', unit: 'chapter', total: 4, named: 'ruth', per: 1,
    why: "A Moabite widow’s loyalty: “Wherever you go I will go” (1:16). She becomes the great-grandmother of David.",
    how: "Four short chapters.",
    watch: "Faithfulness in ordinary life, and God working through it.",
    ask: "To whom is God asking me to be faithful right now?" },
  { id: 'samuel2', title: "2 Samuel", author: 'Scripture', track: 'ot', unit: 'chapter', total: 24, named: 'samuel2', per: 1,
    why: "David’s reign: God’s promise of an everlasting house (chapter 7), David’s sin with Bathsheba, and Nathan’s rebuke (chapters 11–12).",
    how: "A chapter a day after 1 Samuel.",
    watch: "David’s repentance, the root of Psalm 51.",
    ask: "Do I let anyone tell me the truth about myself, as Nathan did for David?" },
  { id: 'kings', title: "1 and 2 Kings", author: 'Scripture', track: 'ot', unit: 'chapter', total: 47, named: 'kings', per: 1,
    why: "Solomon and the Temple, the divided kingdom, and the prophets Elijah and Elisha, down to the exile. Elijah hears God in a still, small voice (1 Kings 19), and Elisha leaves his plough to follow him.",
    how: "A chapter a day; follow the Elijah and Elisha stories closely.",
    watch: "Elisha’s call: he burns his plough and follows (1 Kings 19:19–21).",
    ask: "What would it mean for me to leave the plough?" },
  { id: 'tobit', title: "Tobit", author: 'Scripture', track: 'ot', unit: 'chapter', total: 14, named: 'tobit', per: 1,
    why: "Young Tobias travels with the angel Raphael; a book about prayer, almsgiving, marriage and providence. A deuterocanonical book.",
    how: "A chapter a day; it reads like a short novel.",
    watch: "Raphael’s guidance, unseen until the end.",
    ask: "Where has God guided me without my noticing?" },
  { id: 'judith', title: "Judith", author: 'Scripture', track: 'ot', unit: 'chapter', total: 16, named: 'judith', per: 1,
    why: "A widow of prayer and courage who saves her people from the general Holofernes. A deuterocanonical book.",
    how: "A chapter a day.",
    watch: "Her prayer before she acts (chapter 9).",
    ask: "Do I pray before I act, or only after?" },
  { id: 'esther', title: "Esther", author: 'Scripture', track: 'ot', unit: 'chapter', total: 10, named: 'esther', per: 1,
    why: "A Jewish queen who risks her life to save her people, perhaps “for such a time as this” (4:14). Catholic Bibles include the Greek additions; some number them as extra chapters.",
    how: "A chapter a day; correct the length for your Bible if it numbers the additions separately.",
    watch: "Esther’s prayer in the Greek additions.",
    ask: "What might God have placed me here for?" },
  { id: 'ezraneh', title: "Ezra and Nehemiah", author: 'Scripture', track: 'ot', unit: 'chapter', total: 23, named: 'ezraneh', per: 1,
    why: "The return from exile and the rebuilding of the Temple and the walls of Jerusalem. Ezra reads the Law aloud to the whole people (Nehemiah 8).",
    how: "A chapter a day; the lists of returning families can be skimmed.",
    watch: "Rebuilding with prayer in one hand and work in the other.",
    ask: "What in my life needs rebuilding?" },
  { id: 'chronicles', title: "1 and 2 Chronicles", author: 'Scripture', track: 'ot', unit: 'chapter', total: 65, named: 'chronicles', per: 1,
    why: "The history from Adam to the exile retold, with David, the Temple and worship at the centre.",
    how: "A chapter a day; the genealogies in 1 Chronicles 1–9 can be read quickly.",
    watch: "How worship holds a people together.",
    ask: "What place does worship hold in my week?" },
  { id: 'maccabees', title: "1 and 2 Maccabees", author: 'Scripture', track: 'ot', unit: 'chapter', total: 31, named: 'maccabees', per: 1,
    why: "Faithful Jews resist a king who outlaws their worship. In 2 Maccabees a mother and her seven sons die rather than deny God (chapter 7), and Judas prays for the dead (chapter 12). Deuterocanonical books.",
    how: "A chapter a day.",
    watch: "Fidelity under pressure from the culture.",
    ask: "Where am I tempted to blend in rather than be faithful?" },
  { id: 'job', title: "Job", author: 'Scripture', track: 'ot', unit: 'chapter', total: 42, named: 'job', per: 1,
    why: "A righteous man suffers, his friends explain it badly, and God answers him out of the whirlwind (chapter 38).",
    how: "A chapter a day; most of it is poetry, so read slowly and aloud.",
    watch: "Where the friends go wrong in their counsel.",
    ask: "How do I want to stay with someone who is suffering?" },
  { id: 'proverbs', title: "Proverbs", author: 'Scripture', track: 'ot', unit: 'chapter', total: 31, named: 'proverbs', per: 1,
    why: "Practical wisdom: “The fear of the Lord is the beginning of wisdom” (9:10). Thirty-one chapters, so some read one for each day of a month.",
    how: "A chapter a day; pick one saying to live by that day.",
    watch: "What it says about speech: a good companion to Training the Tongue.",
    ask: "Which proverb names a habit I need to change?" },
  { id: 'ecclesiastes', title: "Ecclesiastes", author: 'Scripture', track: 'ot', unit: 'chapter', total: 12, named: 'ecclesiastes', per: 1,
    why: "“Vanity of vanities”: everything under the sun passes. Chapter 3 holds “a time for everything.”",
    how: "A chapter a day; let it be as sober as it is.",
    watch: "What remains when ambition is weighed.",
    ask: "Which of my ambitions will matter in eternity?" },
  { id: 'song', title: "Song of Songs", author: 'Scripture', track: 'ot', unit: 'chapter', total: 8, named: 'song', per: 1,
    why: "Love poetry that the Church has long read as the love between God and the soul. St. Bernard preached dozens of sermons on it.",
    how: "A chapter a day, slowly and prayerfully.",
    watch: "The language of longing and of seeking the beloved.",
    ask: "How do I long for God?" },
  { id: 'sirach', title: "Sirach", author: 'Scripture', track: 'ot', unit: 'chapter', total: 51, named: 'sirach', per: 1,
    why: "Ben Sira’s wisdom on friendship, speech, work and prayer. “My son, when you come to serve the Lord, prepare yourself for trials” (2:1). A deuterocanonical book.",
    how: "A chapter a day.",
    watch: "The chapters on friendship (6) and on the scribe who studies (38–39).",
    ask: "Am I ready for the trials that come with serving the Lord?" },
  { id: 'lamentations', title: "Lamentations", author: 'Scripture', track: 'ot', unit: 'chapter', total: 5, named: 'lamentations', per: 1,
    why: "Laments over fallen Jerusalem, sung in Holy Week. In the middle comes “The steadfast love of the Lord never ceases” (chapter 3).",
    how: "Five chapters; good in Lent.",
    watch: "Hope spoken from inside grief.",
    ask: "Can I bring my griefs to God as honestly as this?" },
  { id: 'baruch', title: "Baruch", author: 'Scripture', track: 'ot', unit: 'chapter', total: 6, named: 'baruch', per: 1,
    why: "Attributed to Jeremiah’s scribe: confession, wisdom and hope for return. Chapter 6 is the Letter of Jeremiah. A deuterocanonical book.",
    how: "A chapter a day.",
    watch: "Wisdom found in the Law (chapters 3–4).",
    ask: "Where do I look for wisdom first?" },
  { id: 'ezekiel', title: "Ezekiel", author: 'Scripture', track: 'ot', unit: 'chapter', total: 48, named: 'ezekiel', per: 1,
    why: "A priest-prophet in exile. His book holds visions of God’s glory (chapter 1), the shepherds who fail and the Good Shepherd (chapter 34), a new heart (36:26) and the dry bones (chapter 37).",
    how: "A chapter a day; the Temple plans at the end can be read lightly.",
    watch: "Chapter 34, on shepherds, read as a priest would read it.",
    ask: "What kind of shepherd would I want to be?" },
  { id: 'daniel', title: "Daniel", author: 'Scripture', track: 'ot', unit: 'chapter', total: 14, named: 'daniel', per: 1,
    why: "Faithfulness in a foreign court: the fiery furnace, the lions’ den and the vision of one like a Son of Man (7:13). Catholic Bibles include Susanna and Bel and the Dragon (chapters 13–14).",
    how: "A chapter a day.",
    watch: "Daniel’s steady habit of prayer (chapter 6).",
    ask: "What prayer habit would I keep even if it cost me?" },
  { id: 'minor', title: "The Minor Prophets", author: 'Scripture', track: 'ot', unit: 'chapter', total: 63, named: 'minor', per: 1,
    why: "Eleven short books (Jonah has its own place earlier): Hosea’s faithful love, Amos on justice, Micah’s “do justice, love goodness, walk humbly” (6:8), Habakkuk’s “the just shall live by faith,” and Malachi’s messenger.",
    how: "A chapter a day; read a short introduction before each prophet.",
    watch: "How often justice and worship are joined.",
    ask: "Which prophet’s word is aimed at me?" },
  { id: 'imitation', title: 'The Imitation of Christ', author: 'Thomas à Kempis', track: 'devotional', unit: 'ichapter', total: 114, named: 'imitation', per: 1,
    why: 'Short chapters on humility, interior life and the Eucharist; a classic first book of the spiritual life for religious and laity alike.',
    how: 'One chapter a day as a meditation, not as information. Book IV is on Holy Communion: good reading near your Confirmation.',
    watch: 'The difference between knowing about God and loving him (Book I, ch. 1–3 sets the theme).',
    ask: 'Where does the Imitation unsettle me, and is that conviction or scruple?' },
  { id: 'devout', title: 'An Introduction to the Devout Life', author: 'St. Francis de Sales', track: 'devotional', unit: 'page', total: 300, per: 5,
    why: 'Written for people living in the world. It teaches a rule of life that holds up in a dorm, an office or a priory.',
    how: 'A few pages a day. Part I includes meditations that are meant to be prayed, not skimmed.',
    watch: 'His advice on friendships and on resolutions: practical, gentle and specific.',
    ask: 'What rule of life am I actually living now, and what would a realistic one look like?' },
  { id: 'dumbox', title: 'Saint Thomas Aquinas: The Dumb Ox', author: 'G. K. Chesterton', track: 'main', unit: 'page', total: 200,
    why: "A lively portrait of your Confirmation saint, set beside St. Francis. It explains why Thomas matters more than what he taught: a good doorway before more of the Summa.",
    how: "Read it for the man. Don't worry about every philosophical aside; Chesterton is painting, not lecturing.",
    watch: 'Thomas\u2019s humility and his trust that reason and faith do not compete.',
    ask: 'What in Thomas\u2019s way of thinking do I want to grow into, as a student now and perhaps a friar later?' },
  { id: 'whycath', title: "Why We're Catholic", author: 'Trent Horn', track: 'main', unit: 'page', total: 250,
    why: 'Clear reasons for God, Christ and the Church, written for readers who were not raised in the faith or have questions.',
    how: 'Read it to understand, not to win arguments. Note one point per chapter you could explain simply and kindly.',
    watch: 'Which questions people actually ask, and the tone of the answers.',
    ask: 'With the people I love who do not share the faith, what would warmth look like before any argument?' },
  { id: 'treasure', title: 'Treasure in Clay', author: 'Fulton J. Sheen', track: 'main', unit: 'page', total: 350,
    why: 'Sheen\u2019s autobiography: a priest\u2019s life seen from the inside, from his own vocation to decades of preaching.',
    how: 'A chapter at a time. Mark passages on his daily Holy Hour, a practice he kept throughout his priesthood.',
    watch: 'How he speaks about the priesthood, failure and prayer.',
    ask: 'What does Sheen\u2019s Holy Hour say about my own time in adoration?' },
  { id: 'lifedominic', title: 'The Life of St. Dominic', author: '', track: 'main', unit: 'page', total: 200,
    why: 'The founder of the Order you are discerning: his preaching in southern France, the founding of the Order (confirmed in 1216) and his death at Bologna in 1221.',
    how: 'Read it before his feast on August 8. Keep a map handy for Spain, France and Italy.',
    watch: 'The mixed life: contemplation handed on in preaching (contemplare et contemplata aliis tradere).',
    ask: 'What in Dominic\u2019s life draws me, and what frightens me?' },
  { id: 'spiritdominic', title: 'The Spirit of St. Dominic', author: '', track: 'main', unit: 'page', total: 150,
    why: 'Follows the Life: what the Dominican charism is, beyond the story.',
    how: 'Slowly, after the Life. Tradition also records nine ways in which Dominic prayed; look for how prayer and preaching meet.',
    watch: 'Study as a form of prayer, and common life.',
    ask: 'Does the Dominican way of life fit how God has made me, or only how I imagine myself?' },
  { id: 'tongue', title: 'Training the Tongue', author: 'Fr. Gregory Pine, O.P.', track: 'main', unit: 'page', total: 200,
    why: 'A Dominican on speech: how words can serve truth and charity. Fitting for an Order of Preachers, and for conversations at home.',
    how: 'Read with one habit of speech in mind to work on for the month.',
    watch: 'The link between silence, truthfulness and preaching.',
    ask: 'Which habit of speech is the next one to train?' },
  { id: 'mere', title: 'Mere Christianity', author: 'C. S. Lewis', group: 'C. S. Lewis Signature Classics', track: 'main', unit: 'page', total: 230,
    why: 'Began as wartime radio talks; the common core of Christian belief, argued plainly.', how: 'A chapter at a sitting.', watch: 'The moral argument at the start and the chapters on pride and charity.', ask: 'Which of Lewis\u2019s images would I use to explain the faith to a friend?' },
  { id: 'screwtape', title: 'The Screwtape Letters', author: 'C. S. Lewis', group: 'C. S. Lewis Signature Classics', track: 'main', unit: 'page', total: 210,
    why: 'Letters from a senior devil to his nephew Wormwood: temptation seen from the wrong side.', how: 'One letter a day; they are short.', watch: 'Small distractions in prayer: Screwtape knows them well.', ask: 'Which letter describes me most uncomfortably?' },
  { id: 'divorce', title: 'The Great Divorce', author: 'C. S. Lewis', group: 'C. S. Lewis Signature Classics', track: 'main', unit: 'page', total: 150,
    why: 'A bus ride from a grey town to the edge of heaven, and the reasons people give for not staying.', how: 'Read it in a week or two; it is a single dream.', watch: 'What each ghost refuses to give up.', ask: 'What would I have to let go of to stay?' },
  { id: 'loves', title: 'The Four Loves', author: 'C. S. Lewis', group: 'C. S. Lewis Signature Classics', track: 'main', unit: 'page', total: 190,
    why: 'Affection, friendship, eros and charity: the four loves, and how the first three need the last. Helpful for anyone weighing celibacy, friendship and common life.', how: 'A chapter at a sitting; the chapter on friendship rewards a second reading.', watch: 'How each natural love goes wrong when it tries to be a god.', ask: 'Which of my friendships help me love God more freely?' },
  { id: 'pain', title: 'The Problem of Pain', author: 'C. S. Lewis', group: 'C. S. Lewis Signature Classics', track: 'main', unit: 'page', total: 170,
    why: 'Lewis\u2019s reasoned account of suffering, written years before his own grief.', how: 'Read beside A Grief Observed.', watch: 'Where argument helps and where it stops.', ask: 'How do I want to be with people who suffer?' },
  { id: 'miracles', title: 'Miracles', author: 'C. S. Lewis', group: 'C. S. Lewis Signature Classics', track: 'main', unit: 'page', total: 300,
    why: 'A careful case that nature is not all there is. A data scientist\u2019s kind of book.', how: 'The densest of the set; take your time.', watch: 'His argument from reason.', ask: 'What do I take for granted about what can be measured?' },
  { id: 'grief', title: 'A Grief Observed', author: 'C. S. Lewis', group: 'C. S. Lewis Signature Classics', track: 'main', unit: 'page', total: 80,
    why: 'Notebooks written after the death of his wife: faith under real loss.', how: 'Short; read it in a few sittings, maybe near All Souls.', watch: 'Honesty with God.', ask: 'Can I be this honest in prayer?' },
  { id: 'abolition', title: 'The Abolition of Man', author: 'C. S. Lewis', group: 'C. S. Lewis Signature Classics', track: 'main', unit: 'page', total: 110,
    why: 'On objective value and what happens when technique replaces wisdom. Worth reading as someone who builds models and tools.', how: 'Three lectures; read each twice.', watch: '\u201cMen without chests.\u201d', ask: 'What is my work in data science for, and whom does it serve?' },
  { id: 'lifeofchrist', title: 'Life of Christ', author: 'Fulton J. Sheen', track: 'main', unit: 'page', total: 650,
    why: 'Sheen reads the whole life of Christ in the light of the Cross. Good through a Lent and Easter.', how: 'A chapter a day; read the Gospel passage it covers first.', watch: 'Why Christ is the one who came to die.', ask: 'How do I meet the Cross in ordinary weeks?' },
  { id: 'priest', title: 'The Priest Is Not His Own', author: 'Fulton J. Sheen', track: 'main', unit: 'page', total: 280,
    why: 'Sheen on the priest as both priest and victim, offered with Christ. Direct, demanding reading for anyone discerning.', how: 'Slowly, and talk about it in spiritual direction.', watch: 'What it means that a priest belongs to Christ and to his people.', ask: 'Which part of this book do I resist, and why?' },
  { id: 'city', title: 'The City of God', author: 'St. Augustine', track: 'main', unit: 'page', total: 1100,
    why: 'Written after the sack of Rome in 410: two cities formed by two loves, love of God and love of self. Twenty-two books; a long companion.', how: 'Books I–X answer pagan critics; XI–XXII tell the story of the two cities. Many readers start at Book XI and return to the first ten later.', watch: 'How Augustine reads history and politics in the light of eternity.', ask: 'Which city is my ambition building?' },
  { id: 'dante', title: 'The Divine Comedy', author: 'Dante Alighieri', track: 'dante', unit: 'canto', total: 100, named: 'dante', per: 1,
    why: 'A pilgrim led by Virgil and then Beatrice from the dark wood to the vision of God. In Paradiso 10–12 St. Thomas Aquinas praises St. Francis, and St. Bonaventure praises St. Dominic.', how: 'One canto a sitting, with a good translation\u2019s notes. Read aloud if you can.', watch: 'How each punishment and purgation fits its sin.', ask: 'Where am I in the dark wood, and who are my guides?' },
  { id: 'summa', title: 'The Summa Theologica', author: 'St. Thomas Aquinas', track: 'summa', unit: 'question', total: 512, named: 'summa', per: 2,
    why: 'Thomas\u2019s great synthesis. The Dominican House of Studies will teach it formally; reading it now is friendship with your Confirmation saint, not homework.', how: 'Each article runs objections, \u201con the contrary,\u201d \u201cI answer that,\u201d replies. Read the answer first if the objections lose you. Set your place to where you already are.', watch: 'How he states the other side fairly before answering.', ask: 'Which question has changed how I pray?' },
];

export const DEFAULT_ORDER = {
  study: ['aq-john', 'aq-romans', 'aq-matthew'],
  scripture: ['gospels'],
  epistles: ['paul', 'letters', 'revelation'],
  ot: ['genesis', 'exodus', 'samuel1', 'jonah', 'wisdom', 'isaiah', 'jeremiah', 'psalms',
    'leviticus', 'numbers', 'deuteronomy', 'joshua', 'judges', 'ruth', 'samuel2', 'kings', 'tobit', 'judith', 'esther', 'ezraneh', 'chronicles', 'maccabees',
    'job', 'proverbs', 'ecclesiastes', 'song', 'sirach', 'lamentations', 'baruch', 'ezekiel', 'daniel', 'minor'],
  devotional: ['imitation', 'devout'],
  main: ['dumbox', 'whycath', 'treasure', 'lifedominic', 'spiritdominic', 'tongue', 'mere', 'screwtape', 'divorce', 'loves', 'pain', 'grief', 'miracles', 'abolition', 'lifeofchrist', 'priest', 'city'],
  dante: ['dante'],
  summa: ['summa'],
};

/* ---------- the reader's books: catalogue defaults with their own changes ---------- */
export function books(R) {
  const out = {};
  for (const b of CATALOG) out[b.id] = { ...b, pos: 0, target: '', paused: false };
  for (const [id, o] of Object.entries(R?.books || {})) out[id] = { ...(out[id] || { unit: 'page', track: 'main', custom: true }), ...o, id };
  return out;
}
export function order(R, B) {
  const o = {};
  for (const t of Object.keys(TRACKS)) {
    const ids = (R?.order?.[t] || DEFAULT_ORDER[t] || []).filter(id => B[id] && B[id].track === t);
    for (const b of Object.values(B)) if (b.track === t && !ids.includes(b.id)) ids.push(b.id);
    o[t] = ids;
  }
  return o;
}

/* ---------- labels ---------- */
export function label(b, from, to) {
  const n = NAMED[b.named];
  if (n) { const a = n[from], z = n[Math.min(to, b.total) - 1]; return to - from <= 1 ? a : `${a} – ${z}`; }
  const u = b.unit === 'page' ? 'pp.' : b.unit + 's';
  return to - from <= 1 ? `${b.unit === 'page' ? 'p.' : b.unit} ${from + 1}` : `${u} ${from + 1}–${Math.min(to, b.total)}`;
}
export const unitName = (b, n) => ({ page: 'page', chapter: 'chapter', ichapter: 'chapter', study: 'chapter', canto: 'canto', question: 'question' }[b.unit] || 'part') + (n === 1 ? '' : 's');
export const minutes = (b, n) => Math.round((MIN[b.unit] || 1.5) * n);

/* ---------- the plan ---------- */
const DAY = 864e5;
const isoD = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const parseD = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
const dayOf = s => parseD(s).getDay();
function scheduledBetween(t, from, to) { // count of the track's days in [from, to]
  let n = 0;
  for (let d = parseD(from); isoD(d) <= to; d = new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1)) if (TRACKS[t].days.includes(d.getDay())) n++;
  return n;
}
const SCRIPTURE = ['scripture', 'epistles', 'ot'];
export const perDay = (b, pace) => b.per ?? (b.track === 'main' ? pace.main : b.track === 'devotional' ? pace.devotional : 1);

/* What to read on day ds for one track, given where each book stands. light halves the main book and rests the slow tracks. */
export function assign(t, ids, B, pace, ds, light = false) {
  if (!TRACKS[t].days.includes(dayOf(ds))) return null;
  if (TRACKS[t].linear && !pace.linear) return null; // reading straight through is optional
  if (light && (t === 'dante' || t === 'summa' || t === 'study')) return null;
  const b = ids.map(id => B[id]).find(x => !x.paused && x.pos < x.total);
  if (!b) return null;
  let n = t === 'summa' ? pace.summa : t === 'dante' ? pace.dante : SCRIPTURE.includes(t) ? (pace[t] ?? 1) : t === 'study' ? (pace.study ?? 1) : perDay(b, pace);
  // a target is a "finish by": it can raise the day's portion, never lower it
  if (b.target && b.target >= ds) n = Math.max(n, Math.ceil((b.total - b.pos) / Math.max(1, scheduledBetween(t, ds, b.target))));
  if (light && t === 'main') n = Math.max(1, Math.round(n / 2));
  n = Math.min(n, b.total - b.pos);
  return { track: t, id: b.id, from: b.pos, to: b.pos + n, n };
}

/* Day by day from `from`, when each book would start and finish at this pace. */
export function project(B, O, pace, from, years = 6) {
  const pos = Object.fromEntries(Object.values(B).map(b => [b.id, b.pos]));
  const span = {}, start = parseD(from), end = new Date(start.getFullYear() + years, start.getMonth(), start.getDate());
  for (let d = start; d < end; d = new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1)) {
    const ds = isoD(d);
    let left = false;
    for (const t of Object.keys(TRACKS)) {
      const live = Object.fromEntries(O[t].map(id => [id, { ...B[id], pos: pos[id] }]));
      const a = assign(t, O[t], live, pace, ds);
      if (!a) { if (O[t].some(id => !B[id].paused && pos[id] < B[id].total)) left = true; continue; }
      left = true;
      const s = span[a.id] ??= { start: ds, end: null };
      pos[a.id] = a.to;
      if (pos[a.id] >= B[a.id].total) s.end = ds;
    }
    if (!left) break;
  }
  return span;
}
export { isoD, parseD, DAY };
