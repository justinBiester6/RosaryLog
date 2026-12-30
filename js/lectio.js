// Scripture with the Church: the Hours, the day's Mass readings and
// Dominican lectio divina, with a Preacher's Notebook for what comes of it
// (contemplata aliis tradere: to hand on what has been contemplated).
//
// The day's practices are logged in meta/reading-log with track 'rhythm'.
// meta/notebook: { entries: [{ id, date, kind, passage, word, insight, tradere }] }
// meta/reading.paul: how far lectio has gone through St. Paul (a chapter index).

import { $, esc, pad, today, nice, niceShort, toast } from './util.js';
import { st, changed } from './state.js';
import { label, books } from './books.js';
import { addDirectionItem } from './discern.js';

const LOG = () => st.readLog || [];
const NB = () => st.notebook || [];
const R = () => st.reading || {};
const PAUL = books({}).paul;

const usccb = ds => `https://bible.usccb.org/bible/readings/${ds.slice(5, 7)}${ds.slice(8, 10)}${ds.slice(2, 4)}.cfm`;
export const RHYTHM = [
  { id: 'lauds', name: 'Morning Prayer (Lauds)', note: 'The Psalms of the morning, with the whole Church', link: () => 'https://universalis.com/lauds.htm', linkText: 'Open Lauds', act: 'Prayed' },
  { id: 'mass', name: 'The day\u2019s Mass readings', note: 'Read the first reading and the Gospel slowly, before or after Mass. How is the Church joining the Old and New Testaments today?', link: usccb, linkText: 'Open today\u2019s readings', act: 'Read' },
  { id: 'lectio', name: 'Lectio divina', note: 'Fifteen to twenty minutes with a short passage: read, reflect, respond, rest', act: 'Begin', guided: true },
  { id: 'vespers', name: 'Evening Prayer (Vespers)', note: 'The Psalms of the evening and the Magnificat', link: () => 'https://universalis.com/vespers.htm', linkText: 'Open Vespers', act: 'Prayed' },
];
export const rhythmDone = ds => new Set(LOG().filter(l => l.date === ds && l.track === 'rhythm').map(l => l.id));
export const rhythmOn = ds => RHYTHM.filter(r => rhythmDone(ds).has(r.id)).map(r => r.name);

async function save(path, key, next, wrap) {
  const prev = st[key];
  st[key] = next; changed();
  try { await st.db.doc(path).set(wrap(next)); return true; }
  catch (x) { st[key] = prev; changed(); toast("Couldn't save: " + (x?.message || x)); return false; }
}
const saveLog = next => save('meta/reading-log', 'readLog', next, x => ({ log: x }));
const saveNB = next => save('meta/notebook', 'notebook', next, x => ({ entries: x }));
const saveR = next => save('meta/reading', 'reading', next, x => x);

async function mark(id, extra = {}) {
  if (!st.db) { toast("Saving isn't available in this view."); return false; }
  const td = today(), prev = LOG();
  if (rhythmDone(td).has(id)) {
    await saveLog(prev.filter(l => !(l.date === td && l.track === 'rhythm' && l.id === id)));
    toast(`${RHYTHM.find(r => r.id === id).name}: unmarked`, () => saveLog(prev));
    return true;
  }
  return saveLog([...prev, { date: td, id, track: 'rhythm', ...extra }]);
}

/* ---------- render ---------- */
export function renderRhythm() {
  const td = today(), done = rhythmDone(td);
  $('rh-list').innerHTML = RHYTHM.map(r => {
    const d = done.has(r.id), lx = r.id === 'lectio' && LOG().find(l => l.date === td && l.id === 'lectio');
    return `<li class="rh${d ? ' is-done' : ''}">
      <button type="button" class="rh-c" data-rh="${r.id}" aria-pressed="${d}" aria-label="${esc(r.name)}: ${d ? 'done; tap to unmark' : 'mark as done'}"><i aria-hidden="true">${d ? '✓' : ''}</i></button>
      <div class="rh-b"><b>${esc(r.name)}</b><small>${esc(d && lx?.passage ? 'Prayed with ' + lx.passage : r.note)}</small></div>
      <div class="rh-a">${r.link ? `<a href="${esc(r.link(td))}" target="_blank" rel="noopener">${esc(r.linkText)}</a>` : ''}${r.guided ? `<button type="button" class="btn sm${d ? ' ghost' : ''}" id="lx-open">${d ? 'Again' : 'Begin'}</button>` : ''}</div>
    </li>`;
  }).join('');
  const n = done.size;
  $('rh-sum').textContent = n === RHYTHM.length ? 'All four today. Thanks be to God.' : `${n} of ${RHYTHM.length} today`;
  renderNotebook();
}

function renderNotebook() {
  const q = $('nb-q').value.trim().toLowerCase();
  const E = [...NB()].reverse().filter(e => !q || [e.passage, e.word, e.insight, e.tradere].join(' ').toLowerCase().includes(q));
  const K = { lectio: 'Lectio', study: 'Study', mass: 'Mass', note: 'Note' };
  $('nb-list').innerHTML = E.map(e => `<li class="nb-e">
      <div class="nb-h"><b>${esc(e.passage || 'A note')}</b><span class="tag">${esc(K[e.kind] || 'Note')}</span><small class="mut">${esc(niceShort(e.date))}</small></div>
      ${e.word ? `<blockquote>${esc(e.word)}</blockquote>` : ''}
      ${e.insight ? `<p>${esc(e.insight)}</p>` : ''}
      ${e.tradere ? `<p class="nb-t"><span>To hand on:</span> ${esc(e.tradere)}</p>` : ''}
      <div class="nb-a"><button type="button" class="lk" data-nbd="${esc(e.id)}">Bring to spiritual direction</button><button type="button" class="lk" data-nbx="${esc(e.id)}">Remove</button></div>
    </li>`).join('') || `<li class="mut">${q ? 'Nothing matches.' : 'What comes of lectio and study collects here: a word that stood out, what it showed you of God, and how you would hand it on.'}</li>`;
  $('nb-count').textContent = NB().length ? `${NB().length} ${NB().length === 1 ? 'entry' : 'entries'}` : '';
}

/* ---------- guided lectio ---------- */
const STEPS = [
  { k: 'Choose a passage', p: 'Take a short text: the day\u2019s Gospel, or a few verses of St. Paul. A few verses are enough.' },
  { k: 'Lectio · Read', p: 'Read the passage slowly, two or three times, aloud if you can. Notice a word or phrase that stands out.', field: 'word', ph: 'A word or phrase that stood out' },
  { k: 'Meditatio · Reflect', p: 'Turn it over with your mind. What is God revealing about himself here? Where else in Scripture does this echo? What would St. Thomas or the Fathers notice?', field: 'insight', ph: 'What you see in it' },
  { k: 'Oratio · Respond', p: 'Now speak to God about it, in your own words: thanks, a request for grace, or your discernment. This part is between you and him; nothing to write.' },
  { k: 'Contemplatio · Rest', p: 'Let go of thinking and simply rest in his presence. When the mind wanders, return gently to the word you were given.', timer: true },
  { k: 'Contemplata aliis tradere', p: 'If you had to explain the beauty and truth of this passage to someone who does not know Christ, how would you say it?', field: 'tradere', ph: 'In a sentence or two' },
];
let lx = null, tick = null;

function lxShow() {
  const s = STEPS[lx.step];
  $('lx-k').textContent = s.k;
  $('lx-n').textContent = `${lx.step + 1} of ${STEPS.length}`;
  $('lx-p').textContent = s.p;
  $('lx-pick').hidden = lx.step !== 0;
  $('lx-f').hidden = !s.field;
  if (s.field) { $('lx-in').value = lx[s.field] || ''; $('lx-in').placeholder = s.ph; $('lx-in').setAttribute('aria-label', s.ph); }
  $('lx-rest').hidden = !s.timer;
  $('lx-psg').hidden = lx.step === 0 || !lx.passage;
  $('lx-psg').textContent = lx.passage + (lx.step >= 2 && lx.word ? ` \u00b7 \u201c${lx.word}\u201d` : '');
  $('lx-dir').closest('label').hidden = lx.step !== STEPS.length - 1;
  $('lx-back').disabled = lx.step === 0;
  $('lx-next').textContent = lx.step === STEPS.length - 1 ? 'Save to the notebook' : 'Next';
  $('lx-bar').style.width = `${lx.step / (STEPS.length - 1) * 100}%`;
  if (!s.timer) stopRest();
  (s.field ? $('lx-in') : $('lx-next')).focus();
}
function keep() { const f = STEPS[lx.step].field; if (f) lx[f] = $('lx-in').value.trim(); }

function stopRest() { clearInterval(tick); tick = null; $('lx-go').textContent = 'Begin the silence'; $('lx-ring').style.setProperty('--p', 0); $('lx-left').textContent = ''; }
function startRest() {
  if (tick) return stopRest();
  const total = +$('lx-min').value * 60, t0 = Date.now();
  $('lx-go').textContent = 'End the silence';
  const step = () => {
    const left = Math.max(0, total - Math.round((Date.now() - t0) / 1000));
    $('lx-left').textContent = `${Math.floor(left / 60)}:${pad(left % 60)}`;
    $('lx-ring').style.setProperty('--p', 1 - left / total);
    if (!left) { clearInterval(tick); tick = null; $('lx-go').textContent = 'Silence ended'; $('lx-left').textContent = 'Amen'; }
  };
  step(); tick = setInterval(step, 1000);
}

function openLectio() {
  const td = today(), pi = Math.min(R().paul || 0, PAUL.total - 1);
  lx = { step: 0, passage: '', word: '', insight: '', tradere: '', t0: Date.now(), usedPaul: false };
  $('lx-paul').textContent = `St. Paul: ${label(PAUL, pi, pi + 1)}`;
  $('lx-paul').dataset.passage = label(PAUL, pi, pi + 1);
  $('lx-gospel').href = usccb(td); $('lx-first').href = usccb(td);
  $('lx-text').value = '';
  $('lx-dir').checked = false;
  stopRest();
  lxShow();
  $('lx').showModal();
}

async function finishLectio() {
  keep();
  if (!st.db) { toast("Saving isn't available in this view."); return; }
  const td = today(), id = Date.now().toString(36);
  const entry = { id, date: td, kind: 'lectio', passage: lx.passage || 'Lectio divina', word: lx.word, insight: lx.insight, tradere: lx.tradere };
  const minutes = Math.round((Date.now() - lx.t0) / 6e4);
  const wrote = entry.word || entry.insight || entry.tradere;
  if (wrote) await saveNB([...NB(), entry]);
  if (!rhythmDone(td).has('lectio')) await saveLog([...LOG(), { date: td, id: 'lectio', track: 'rhythm', passage: entry.passage, minutes }]);
  if (lx.usedPaul) await saveR({ ...R(), paul: Math.min(PAUL.total, (R().paul || 0) + 1) });
  if ($('lx-dir').checked) await addDirectionItem(`From lectio on ${entry.passage}: ${entry.tradere || entry.insight || entry.word}`);
  $('lx').close();
  toast(wrote ? `Lectio saved to the Preacher's Notebook (${minutes} min)` : `Lectio marked as prayed (${minutes} min)`);
}

/* ---------- events ---------- */
export function bindRhythm() {
  $('rh-list').addEventListener('click', ev => {
    if (ev.target.closest('#lx-open')) return openLectio();
    const c = ev.target.closest('[data-rh]');
    if (!c) return;
    if (c.dataset.rh === 'lectio' && !rhythmDone(today()).has('lectio')) return openLectio();
    mark(c.dataset.rh);
  });
  /* choosing the passage */
  $('lx-pick').addEventListener('click', ev => {
    const b = ev.target.closest('[data-psg]');
    if (!b) return;
    const v = b.dataset.psg === 'paul' ? b.dataset.passage : b.dataset.psg;
    $('lx-text').value = v; lx.usedPaul = b.dataset.psg === 'paul';
  });
  $('lx-text').addEventListener('input', () => { lx.usedPaul = $('lx-text').value === $('lx-paul').dataset.passage; });
  $('lx-next').addEventListener('click', () => {
    if (lx.step === 0) {
      lx.passage = $('lx-text').value.trim();
      if (!lx.passage) { $('lx-text').focus(); $('lx-text').placeholder = 'Name the passage first, e.g. John 15:1–11'; return; }
    }
    keep();
    if (lx.step === STEPS.length - 1) return finishLectio();
    lx.step++; lxShow();
  });
  $('lx-back').addEventListener('click', () => { keep(); if (lx.step) { lx.step--; lxShow(); } });
  $('lx-go').addEventListener('click', startRest);
  $('lx-close').addEventListener('click', () => $('lx').close());
  $('lx').addEventListener('close', stopRest);

  /* the notebook */
  $('nb-q').addEventListener('input', renderNotebook);
  $('nb-add').addEventListener('click', async () => {
    const passage = $('nb-passage').value.trim(), insight = $('nb-insight').value.trim(), tradere = $('nb-tradere').value.trim();
    $('nb-err').textContent = !(insight || tradere) ? 'Write the insight or how you would hand it on.' : !st.db ? "Saving isn't available in this view." : '';
    if ($('nb-err').textContent) return;
    if (await saveNB([...NB(), { id: Date.now().toString(36), date: today(), kind: $('nb-kind').value, passage, word: '', insight, tradere }])) {
      $('nb-passage').value = ''; $('nb-insight').value = ''; $('nb-tradere').value = ''; toast('Added to the notebook');
    }
  });
  $('nb-list').addEventListener('click', async ev => {
    const d = ev.target.closest('[data-nbd]'), x = ev.target.closest('[data-nbx]');
    const e = NB().find(n => n.id === (d || x)?.dataset[d ? 'nbd' : 'nbx']);
    if (!e || !st.db) return;
    if (d && await addDirectionItem(`${e.passage || 'From my notebook'}: ${e.tradere || e.insight || e.word}`)) toast('Added to the things to bring to spiritual direction');
    if (x) { const prev = NB(); await saveNB(prev.filter(n => n.id !== e.id)); toast('Entry removed', () => saveNB(prev)); }
  });
}
