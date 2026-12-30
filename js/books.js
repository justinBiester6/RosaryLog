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
  gospels: GOSPELS, paul: PAUL, letters: LETTERS, revelation: one('Revelation', 22),
  genesis: one('Genesis', 50), exodus: one('Exodus', 40), samuel1: one('1 Samuel', 31), jonah: one('Jonah', 4),
  wisdom: one('Wisdom', 19), isaiah: one('Isaiah', 66), jeremiah: one('Jeremiah', 52), psalms: one('Psalm', 150),
  imitation: IMITATION, dante: DANTE, summa: SUMMA,
};

/* tracks run side by side; each reads one book at a time, in order */
export const TRACKS = {
  scripture: { name: 'Gospels', days: [0, 1, 2, 3, 4, 5, 6], note: 'A chapter a day' },
  epistles: { name: 'Letters', days: [0, 1, 2, 3, 4, 5, 6], note: 'A chapter a day, alongside the Gospels' },
  ot: { name: 'Old Testament', days: [0, 1, 2, 3, 4, 5, 6], note: 'A chapter a day, beginning with the great callings' },
  devotional: { name: 'Devotional', days: [0, 1, 2, 3, 4, 5, 6], note: 'A short, slow portion a day' },
  main: { name: 'Main book', days: [0, 1, 2, 3, 4, 5, 6], note: 'Pages a day, one book at a time' },
  dante: { name: 'Poetry', days: [0, 3], note: 'A canto on Sundays and Wednesdays' },
  summa: { name: 'Summa', days: [6], note: 'Questions on Saturdays' },
};
/* minutes per unit, for the day's estimate */
const MIN = { chapter: 5, ichapter: 4, page: 1.5, canto: 12, question: 15 };

export const CATALOG = [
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
  scripture: ['gospels'],
  epistles: ['paul', 'letters', 'revelation'],
  ot: ['genesis', 'exodus', 'samuel1', 'jonah', 'wisdom', 'isaiah', 'jeremiah', 'psalms'],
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
export const unitName = (b, n) => ({ page: 'page', chapter: 'chapter', ichapter: 'chapter', canto: 'canto', question: 'question' }[b.unit] || 'part') + (n === 1 ? '' : 's');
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
export const perDay = (b, pace) => b.per ?? (b.track === 'main' ? pace.main : b.track === 'devotional' ? pace.devotional : 1);

/* What to read on day ds for one track, given where each book stands. light halves the main book and rests the slow tracks. */
export function assign(t, ids, B, pace, ds, light = false) {
  if (!TRACKS[t].days.includes(dayOf(ds))) return null;
  if (light && (t === 'dante' || t === 'summa')) return null;
  const b = ids.map(id => B[id]).find(x => !x.paused && x.pos < x.total);
  if (!b) return null;
  let n = t === 'summa' ? pace.summa : t === 'dante' ? pace.dante : perDay(b, pace);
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
