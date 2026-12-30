// The Reading tab: Scripture with the Church (see lectio.js), today's portions across the tracks, a timeline that
// moves when the reader does, a guide to each book and saved lines.
//
// meta/reading:       { books: { id: { pos, total, target, paused, done, … } }, order, pace, light, milestones: [{ name, month }] }
// meta/reading-log:   { log: [{ date, id, track, from, to }] }
// meta/reading-notes: { notes: [{ id, book, date, text }] }

import { $, esc, iso, parse, addDays, today, nice, niceShort, toast } from './util.js';
import { st, changed } from './state.js';
import { TRACKS, books, order, assign, project, label, unitName, minutes } from './books.js';
import { addDirectionItem } from './discern.js';
import { feast } from './feasts.js';
import { renderRhythm, rhythmDone, rhythmOn, RHYTHM } from './lectio.js';

const R = () => st.reading || {};
const LOG = () => st.readLog || [];
const NOTES = () => st.readNotes || [];
export const pace = () => ({ linear: false, study: 1, scripture: 1, epistles: 1, ot: 1, main: 8, devotional: 5, dante: 1, summa: 2, ...(R().pace || {}) });
let openId = null;
/* tracks in use: reading straight through is optional */
const TK = () => Object.keys(TRACKS).filter(t => !TRACKS[t].linear || pace().linear);
/* a date, with the year when it isn't this year */
const niceD = ds => parse(ds).toLocaleDateString(undefined, { month: 'short', day: 'numeric', ...(ds.slice(0, 4) !== today().slice(0, 4) ? { year: 'numeric' } : {}) });

async function save(path, key, next, wrap = x => x) {
  const prev = st[key];
  st[key] = next; changed();
  try { await st.db.doc(path).set(wrap(next)); return true; }
  catch (x) { st[key] = prev; changed(); toast("Couldn't save: " + (x?.message || x)); return false; }
}
const saveR = next => save('meta/reading', 'reading', next);
const saveLog = next => save('meta/reading-log', 'readLog', next, x => ({ log: x }));
const saveNotes = next => save('meta/reading-notes', 'readNotes', next, x => ({ notes: x }));
const patchBook = (id, patch) => { const r = R(); return { ...r, books: { ...(r.books || {}), [id]: { ...(r.books?.[id] || {}), ...patch } } }; };

const PACES = ['study', 'scripture', 'epistles', 'ot', 'main', 'devotional', 'dante', 'summa'];

/* ---------- today ---------- */
export function todayPlan(ds = today()) {
  const B = books(R()), O = order(R(), B), light = R().light === ds;
  return TK().map(t => {
    const done = LOG().filter(l => l.date === ds && l.track === t);
    return { t, done, a: assign(t, O[t], B, pace(), ds, light), B };
  }).filter(x => x.a || x.done.length);
}
export const readOn = ds => [...rhythmOn(ds), ...LOG().filter(l => l.date === ds && l.track !== 'rhythm').map(l => { const b = books(R())[l.id]; return b ? `${b.title}: ${label(b, l.from, l.to)}` : ''; }).filter(Boolean)];
export function headerReading() {
  const p = todayPlan(), n = p.filter(x => x.done.length).length + rhythmDone(today()).size, m = p.length + RHYTHM.length;
  return `Prayer and reading: ${n} of ${m} today`;
}

async function markRead(t, to) {
  if (!st.db) return toast("Saving isn't available in this view.");
  const B = books(R()), O = order(R(), B), td = today(), a = assign(t, O[t], B, pace(), td, R().light === td);
  if (!a) return;
  const b = B[a.id], end = Math.max(a.from + 1, Math.min(b.total, to ?? a.to));
  const prevR = R(), prevL = LOG();
  const fin = end >= b.total;
  if (!await saveR(patchBook(b.id, { pos: end, ...(fin ? { done: td } : {}), ...(b.pos === 0 && !b.started ? { started: td } : {}) }))) return;
  await saveLog([...prevL, { date: td, id: b.id, track: t, from: a.from, to: end }]);
  toast(fin ? `Finished ${b.title}` : `${label(b, a.from, end)} read`, async () => { await saveR(prevR); await saveLog(prevL); });
}

/* ---------- render ---------- */
export function renderReading() {
  if (!$('rd-today')) return;
  renderRhythm();
  const td = today(), P = todayPlan(), light = R().light === td;
  const B = books(R()), O = order(R(), B);
  let mins = 0;
  $('rd-today').innerHTML = P.map(({ t, done, a }) => {
    const b = a ? B[a.id] : B[done[0].id];
    const doneHtml = done.map(l => `<span class="rd-did">✓ ${esc(label(B[l.id], l.from, l.to))}</span>`).join('');
    if (!done.length && a) mins += minutes(b, a.n);
    const page = b.unit === 'page';
    return `<li class="rd-item${done.length ? ' is-done' : ''}" style="--tc:var(--t-${t})">
      <div class="rd-k">${esc(TRACKS[t].name)}</div>
      <div class="rd-main">
        <button type="button" class="rd-title" data-bk="${esc(b.id)}">${esc(b.title)}</button>
        ${done.length ? `<div>${doneHtml}</div>` : `<div class="rd-what"><b>${esc(label(b, a.from, a.to))}</b> <span class="mut">· about ${minutes(b, a.n)} min</span></div>`}
      </div>
      <div class="rd-act">
        ${done.length
          ? (a ? `<button type="button" class="lk" data-more="${t}">Read the next portion</button>` : '<span class="mut">Finished this track</span>')
          : `<button type="button" class="btn sm" data-read="${t}" aria-label="Mark ${esc(label(b, a.from, a.to))} as read">Done</button>${page ? `<label class="rd-stop">or stopped at p.<input type="number" min="${a.from + 1}" max="${b.total}" data-stop="${t}" aria-label="Page you stopped at in ${esc(b.title)}"></label>` : ''}`}
      </div></li>`;
  }).join('') || '<li class="mut">Nothing set for today.</li>';
  const left = P.filter(x => !x.done.length && x.a).length;
  $('rd-sum').textContent = left ? `${left} to read today · about ${mins} minutes${light ? ' (a light day)' : ''}` : P.length ? 'All of today\u2019s reading is done.' : '';
  $('rd-light').setAttribute('aria-pressed', String(light));

  /* the last fourteen days */
  let wk = '';
  for (let i = 13; i >= 0; i--) {
    const ds = iso(addDays(new Date(), -i)), n = LOG().filter(l => l.date === ds).length;
    wk += `<button type="button" class="rd-dd${n ? ' on' : ''}${ds === td ? ' td' : ''}" data-day="${ds}" title="${esc(nice(ds))}: ${n ? n + ' read' : 'nothing logged'}" aria-label="${esc(nice(ds))}, ${n} read"><i style="--n:${Math.min(n, 4)}"></i><span>${esc(parse(ds).toLocaleDateString(undefined, { weekday: 'narrow' }))}</span></button>`;
  }
  $('rd-week').innerHTML = wk;

  renderTimeline(B, O);
  renderLibrary(B, O);
  renderNotes(B);
  const pc = pace();
  for (const k of PACES) if (document.activeElement !== $('pc-' + k)) $('pc-' + k).value = pc[k];
  $('pc-linear').checked = !!pc.linear;
  for (const k of ['scripture', 'epistles', 'ot']) $('pc-' + k).closest('label').hidden = !pc.linear;
  renderMilestones();
  if (openId && $('bk').open) fillBook(openId);
}

/* ---------- timeline ---------- */
function renderTimeline(B, O) {
  const td = today(), P = project(B, O, pace(), td), spans = {};
  for (const b of Object.values(B)) {
    const logs = LOG().filter(l => l.id === b.id).map(l => l.date).sort();
    const start = b.started || logs[0] || P[b.id]?.start, end = b.done || (b.pos >= b.total ? logs.at(-1) : P[b.id]?.end);
    if (start) spans[b.id] = { start, end: end || start, open: !end, done: b.pos >= b.total };
  }
  const all = Object.values(spans);
  if (!all.length) { $('tl').innerHTML = ''; return; }
  const first = [td, ...all.map(s => s.start)].sort()[0], last = [...all.map(s => s.end), ...(R().milestones || []).map(m => m.month + '-28')].sort().at(-1);
  const m0 = parse(first.slice(0, 7) + '-01'), months = (parse(last).getFullYear() - m0.getFullYear()) * 12 + parse(last).getMonth() - m0.getMonth() + 2;
  const MW = 46, ROW = 44, TOP = 46, W = months * MW, H = TOP + TK().length * ROW + 8;
  const x = ds => { const d = parse(ds); const mi = (d.getFullYear() - m0.getFullYear()) * 12 + d.getMonth() - m0.getMonth(); const dim = new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate(); return (mi + (d.getDate() - 1) / dim) * MW; };
  let o = '';
  for (let i = 0; i < months; i++) {
    const d = new Date(m0.getFullYear(), m0.getMonth() + i, 1);
    o += `<line x1="${i * MW}" y1="${TOP - 8}" x2="${i * MW}" y2="${H}" class="tl-grid${d.getMonth() === 0 ? ' yr' : ''}"/>`;
    o += `<text x="${i * MW + 4}" y="${TOP - 14}" class="tl-m">${esc(d.toLocaleDateString(undefined, { month: 'short' }))}</text>`;
    if (d.getMonth() === 0 || i === 0) o += `<text x="${i * MW + 4}" y="14" class="tl-y">${d.getFullYear()}</text>`;
  }
  /* milestones: one-time kept days, the Order's great feasts, and the plan's own */
  const ms = [];
  for (const k of st.days || []) if (!k.yearly && k.date >= first) ms.push([k.date, k.name]);
  for (const m of R().milestones || []) ms.push([m.month + '-01', m.name]);
  if (st.prefs?.orderCalendar) for (let y = m0.getFullYear(); y <= parse(last).getFullYear(); y++) for (const md of ['01-28', '08-08']) { const ds = `${y}-${md}`; if (ds >= first && ds <= last) ms.push([ds, feast(ds)?.name || '']); }
  ms.sort().forEach(([ds, n], i) => {
    const X = x(ds);
    o += `<g class="tl-ms"><line x1="${X}" y1="${TOP - 4}" x2="${X}" y2="${H}"/><circle cx="${X}" cy="${TOP - 4}" r="4"/><title>${esc(n)} · ${esc(nice(ds))}</title></g>`;
  });
  TK().forEach((t, r) => {
    const y = TOP + r * ROW + 8;
    for (const id of O[t]) {
      const s = spans[id]; if (!s) continue;
      const b = B[id], x0 = x(s.start), x1 = Math.max(x0 + 6, x(s.end) + MW / 30);
      const w = x1 - x0, short = b.title.replace(/^The /, '').replace(/^Saint Thomas Aquinas: /, '').replace(/^The Bible: /, '');
      o += `<g class="tl-b${s.done ? ' done' : ''}${s.open && s.start <= td ? ' now' : ''}" data-bk="${esc(id)}" tabindex="0" role="button" aria-label="${esc(`${b.title}: ${s.done ? 'finished' : s.start > td ? 'starts about ' + niceD(s.start) : 'reading'}${s.end && !s.done ? ', finishing about ' + niceD(s.end) : ''}`)}" style="--tc:var(--t-${t})">
        <rect x="${x0}" y="${y}" width="${w}" height="${ROW - 14}" rx="7"/>${w > 46 ? `<text x="${x0 + 7}" y="${y + 20}" class="tl-t">${esc(short.length * 6.4 > w - 12 ? short.slice(0, Math.max(3, Math.floor((w - 16) / 6.4))) + '…' : short)}</text>` : ''}
        <title>${esc(b.title)} · ${esc(niceD(s.start))} – ${esc(niceD(s.end))}${s.done ? ' (finished)' : s.open ? ' (projected)' : ''}</title></g>`;
    }
  });
  const T = x(td);
  o += `<line x1="${T}" y1="${TOP - 10}" x2="${T}" y2="${H}" class="tl-today"/><text x="${T + 4}" y="${H - 2}" class="tl-tt">today</text>`;
  $('tl').setAttribute('viewBox', `0 0 ${W} ${H}`); $('tl').setAttribute('width', W); $('tl').setAttribute('height', H);
  $('tl').innerHTML = o;
  $('tl-rows').innerHTML = `<span style="height:${TOP}px"></span>` + TK().map(t => [t, TRACKS[t]]).map(([t, v]) => `<span style="height:${ROW}px;--tc:var(--t-${t})"><i></i>${esc(v.name)}</span>`).join('');
  const P0 = Object.values(spans).map(s => s.end).sort().at(-1);
  $('tl-sub').textContent = `At this pace the list runs to about ${parse(P0).toLocaleDateString(undefined, { month: 'long', year: 'numeric' })}. Change a pace or a book's place and the timeline moves. Tap a bar for the book.`;
  if (!$('tlwrap').dataset.scrolled) { $('tlwrap').scrollLeft = Math.max(0, T - 40); $('tlwrap').dataset.scrolled = '1'; }
}

/* ---------- library ---------- */
function renderLibrary(B, O) {
  const td = today(), P = project(B, O, pace(), td);
  $('rd-lib').innerHTML = TK().map(t => [t, TRACKS[t]]).map(([t, v]) => {
    const rows = O[t].map((id, i) => {
      const b = B[id], pct = Math.round(b.pos / b.total * 100), fin = b.pos >= b.total, cur = !fin && !b.paused && O[t].find(x => !B[x].paused && B[x].pos < B[x].total) === id;
      const st8 = fin ? `Finished${b.done ? ' ' + niceD(b.done) : ''}` : b.paused ? 'Paused' : cur ? `${b.pos ? label(b, b.pos - 1, b.pos) + ' of ' + b.total + ' · ' : ''}finishing about ${P[id]?.end ? niceD(P[id].end) : '—'}` : P[id] ? `Starts about ${niceD(P[id].start)}` : '';
      return `<li><button type="button" class="lib-b${cur ? ' cur' : ''}${fin ? ' fin' : ''}" data-bk="${esc(id)}" style="--tc:var(--t-${t})"><span class="lib-t"><b>${esc(b.title)}</b><small>${esc([b.author, b.group].filter(Boolean).join(' · '))}</small></span><span class="lib-s">${esc(st8)}</span><span class="lib-p" role="img" aria-label="${pct}% read"><i style="width:${pct}%"></i></span></button></li>`;
    }).join('');
    return `<section class="lib-g"><h4 style="--tc:var(--t-${t})"><i></i>${esc(v.name)} <small>${esc(v.note)}</small></h4><ol>${rows}</ol></section>`;
  }).join('');
}

/* ---------- saved lines ---------- */
function renderNotes(B) {
  const N = [...NOTES()].reverse();
  $('rd-notes').innerHTML = N.map(n => `<li><blockquote>${esc(n.text)}</blockquote><button type="button" class="lk" data-bk="${esc(n.book)}">${esc(B[n.book]?.title || 'A book')}</button> <small class="mut">${esc(niceShort(n.date))}</small></li>`).join('')
    || '<li class="mut">Lines you save from a book collect here. Open a book to save one.</li>';
}
function renderMilestones() {
  $('ms-list').innerHTML = (R().milestones || []).map((m, i) => `<li><span><b>${esc(m.name)}</b><small>${esc(parse(m.month + '-01').toLocaleDateString(undefined, { month: 'long', year: 'numeric' }))}</small></span><button type="button" class="lk" data-msx="${i}" aria-label="Remove ${esc(m.name)}">Remove</button></li>`).join('')
    || '<li class="mut">Add dates ahead, such as graduation.</li>';
}

/* ---------- a book ---------- */
function fillBook(id) {
  const B = books(R()), b = B[id], O = order(R(), B), t = b.track, P = project(B, O, pace(), today());
  if (!b) return;
  $('bk-h').textContent = b.title;
  $('bk-by').textContent = [b.author, b.group, TRACKS[t]?.name].filter(Boolean).join(' · ');
  const pct = Math.round(b.pos / b.total * 100);
  $('bk-prog').innerHTML = `<span class="lib-p big" style="--tc:var(--t-${t})"><i style="width:${pct}%"></i></span><span>${b.pos >= b.total ? 'Finished' : `${b.pos} of ${b.total} ${unitName(b, b.total)} · ${pct}%`}${P[id]?.end && b.pos < b.total ? ` · finishing about ${niceD(P[id].end)}` : ''}</span>`;
  const g = [['Why this book', b.why], ['How to read it', b.how], ['Watch for', b.watch], ['A question to pray with', b.ask]].filter(([, v]) => v);
  $('bk-guide').innerHTML = g.map(([k, v]) => `<dt>${esc(k)}</dt><dd>${esc(v)}</dd>`).join('');
  $('bk-ask').hidden = !b.ask;
  $('bk-total').value = b.total; $('bk-pos').value = b.pos; $('bk-target').value = b.target || ''; $('bk-paused').checked = !!b.paused;
  $('bk-unit').textContent = unitName(b, 2);
  $('bk-up').disabled = O[t].indexOf(id) === 0; $('bk-down').disabled = O[t].indexOf(id) === O[t].length - 1;
  $('bk-remove').hidden = !b.custom;
  const N = NOTES().filter(n => n.book === id).reverse();
  $('bk-notes').innerHTML = N.map(n => `<li><blockquote>${esc(n.text)}</blockquote><small class="mut">${esc(niceShort(n.date))}</small> <button type="button" class="lk" data-nx="${esc(n.id)}">Remove</button></li>`).join('');
}
export function openBook(id) {
  openId = id; $('bk-err').textContent = ''; $('bk-line').value = '';
  fillBook(id);
  if (!$('bk').open) $('bk').showModal();
}

/* ---------- events ---------- */
export function bindReading() {
  document.addEventListener('click', ev => {
    const b = ev.target.closest('[data-bk]');
    if (b && !b.closest('#bk')) { ev.stopPropagation(); openBook(b.dataset.bk); }
  }, true);
  document.addEventListener('keydown', ev => {
    if ((ev.key === 'Enter' || ev.key === ' ') && ev.target.matches?.('svg [data-bk]')) { ev.preventDefault(); openBook(ev.target.dataset.bk); }
  });
  $('rd-today').addEventListener('click', ev => {
    const r = ev.target.closest('[data-read]'), m = ev.target.closest('[data-more]');
    if (r) markRead(r.dataset.read);
    if (m) markReadMore(m.dataset.more);
  });
  $('rd-today').addEventListener('change', ev => {
    const s = ev.target.closest('[data-stop]');
    if (s && +s.value) markRead(s.dataset.stop, +s.value);
  });
  $('rd-light').addEventListener('click', async () => {
    if (!st.db) return;
    const on = R().light !== today();
    await saveR({ ...R(), light: on ? today() : '' });
    toast(on ? 'A lighter day: half the main book, and the slow tracks rest' : 'Back to the usual plan');
  });
  $('pc-linear').addEventListener('change', async () => {
    if (!st.db) return;
    await saveR({ ...R(), pace: { ...pace(), linear: $('pc-linear').checked } });
  });
  for (const k of PACES) $('pc-' + k).addEventListener('change', async () => {
    const v = Math.round(+$('pc-' + k).value);
    if (!(v >= 1 && v <= 200) || !st.db) return;
    await saveR({ ...R(), pace: { ...pace(), [k]: v } });
  });
  /* book dialog */
  $('bk-close').addEventListener('click', () => $('bk').close());
  $('bk').addEventListener('click', ev => { if (ev.target === $('bk')) $('bk').close(); });
  $('bk-save').addEventListener('click', async () => {
    const B = books(R()), b = B[openId], total = Math.round(+$('bk-total').value), pos = Math.round(+$('bk-pos').value);
    $('bk-err').textContent = !(total >= 1) ? 'The length must be at least 1.' : !(pos >= 0 && pos <= total) ? `Your place must be between 0 and ${total}.` : '';
    if ($('bk-err').textContent || !st.db) return;
    const prev = R();
    if (await saveR(patchBook(openId, { total, pos, target: $('bk-target').value, paused: $('bk-paused').checked, ...(pos >= total && b.pos < total ? { done: today() } : {}), ...(pos < total ? { done: '' } : {}) })))
      toast(`${b.title} updated`, () => saveR(prev));
  });
  const move = async dir => {
    const B = books(R()), O = order(R(), B), t = B[openId].track, ids = [...O[t]], i = ids.indexOf(openId), j = i + dir;
    if (j < 0 || j >= ids.length || !st.db) return;
    [ids[i], ids[j]] = [ids[j], ids[i]];
    await saveR({ ...R(), order: { ...O, [t]: ids } });
  };
  $('bk-up').addEventListener('click', () => move(-1));
  $('bk-down').addEventListener('click', () => move(1));
  $('bk-ask').addEventListener('click', async () => {
    const b = books(R())[openId];
    if (!st.db) return;
    if (await addDirectionItem(`${b.title}: ${b.ask}`)) toast('Added to the things to bring to spiritual direction');
  });
  $('bk-keep').addEventListener('click', async () => {
    const text = $('bk-line').value.trim();
    if (!text || !st.db) return;
    if (await saveNotes([...NOTES(), { id: Date.now().toString(36), book: openId, date: today(), text }])) { $('bk-line').value = ''; toast('Line saved'); }
  });
  $('bk-notes').addEventListener('click', async ev => {
    const x = ev.target.closest('[data-nx]');
    if (!x || !st.db) return;
    const prev = NOTES();
    await saveNotes(prev.filter(n => n.id !== x.dataset.nx));
    toast('Line removed', () => saveNotes(prev));
  });
  $('bk-remove').addEventListener('click', async () => {
    const r = R(), prev = r, { [openId]: _, ...rest } = r.books || {};
    const order2 = Object.fromEntries(Object.entries(r.order || {}).map(([t, ids]) => [t, ids.filter(i => i !== openId)]));
    $('bk').close();
    await saveR({ ...r, books: rest, order: order2 });
    toast('Book removed', () => saveR(prev));
  });
  /* add a book */
  $('ab-add').addEventListener('click', async () => {
    const title = $('ab-title').value.trim(), total = Math.round(+$('ab-pages').value), track = $('ab-track').value;
    $('ab-err').textContent = !title ? 'Give the title.' : !(total >= 1) ? 'How many pages?' : !st.db ? "Saving isn't available in this view." : '';
    if ($('ab-err').textContent) return;
    const id = 'c' + Date.now().toString(36), B = books(R()), O = order(R(), B);
    if (await saveR({ ...patchBook(id, { title, author: $('ab-author').value.trim(), total, pos: 0, unit: 'page', track, custom: true }), order: { ...O, [track]: [...O[track], id] } })) {
      $('ab-title').value = ''; $('ab-author').value = ''; $('ab-pages').value = '';
      toast(`Added ${title} at the end of ${TRACKS[track].name}`);
    }
  });
  /* milestones */
  $('ms-add').addEventListener('click', async () => {
    const name = $('ms-name').value.trim(), month = $('ms-month').value;
    if (!name || !month || !st.db) return;
    if (await saveR({ ...R(), milestones: [...(R().milestones || []), { name, month }].sort((a, b) => a.month < b.month ? -1 : 1) })) { $('ms-name').value = ''; $('ms-month').value = ''; }
  });
  $('ms-list').addEventListener('click', async ev => {
    const x = ev.target.closest('[data-msx]');
    if (!x || !st.db) return;
    const prev = R();
    await saveR({ ...prev, milestones: (prev.milestones || []).filter((_, i) => i !== +x.dataset.msx) });
    toast('Milestone removed', () => saveR(prev));
  });
}
async function markReadMore(t) {
  // a second portion today: same as Done, logged again
  await markRead(t);
}
