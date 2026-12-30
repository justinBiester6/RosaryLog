// Discernment: a notebook for spiritual direction and the days you keep.
// It gathers what to bring to a director; it does not score a vocation.
//
// meta/direction: { meetings: [{ date, note, next }], items: [{ id, text, added, done }] }
// meta/days:      { list: [{ name, date, yearly }] }
// meta/prefs:     { orderCalendar, dominicanOpening }
// Entries flagged in the log form carry forDirection: true.

import { $, esc, iso, parse, addDays, nice, niceShort, today, daysBetween, avg, f1, plural, toast } from './util.js';
import { st, list, changed } from './state.js';
import { useOrderCalendar } from './feasts.js';

const D = () => st.direction || { meetings: [], items: [] };
const meetings = () => [...(D().meetings || [])].sort((a, b) => a.date < b.date ? -1 : 1);
const lastMeeting = () => meetings().filter(m => m.date <= today()).pop() || null;

async function saveDoc(path, next, key, prev) {
  st[key] = next; changed();
  try { await st.db.doc(path).set(key === 'days' ? { list: next } : next); return true; }
  catch (x) { st[key] = prev; changed(); toast("Couldn't save: " + (x?.message || x)); return false; }
}
const saveDir = next => saveDoc('meta/direction', next, 'direction', D());
const saveDays = next => saveDoc('meta/days', next, 'days', st.days || []);
/* Add a line to the list of things to bring to direction (used by the reading guide). */
export async function addDirectionItem(text) {
  const d = D();
  return saveDir({ ...d, items: [...(d.items || []), { id: Date.now().toString(36), text, added: today(), done: null }] });
}
export const savePrefs = patch => saveDoc('meta/prefs', { ...(st.prefs || {}), ...patch }, 'prefs', st.prefs || {});
export function applyPrefs() { useOrderCalendar(st.prefs?.orderCalendar); }

/* ---------- days to keep ---------- */
/* The next date (today or later) a kept day falls on, or null once a one-time day has passed. */
export function nextOf(d, from = today()) {
  if (!d.yearly) return d.date >= from ? d.date : null;
  const y = +from.slice(0, 4), md = d.date.slice(4);
  const a = `${y}${md}`;
  return a >= from ? a : `${y + 1}${md}`;
}
export const keptOn = ds => (st.days || []).filter(d => d.yearly ? d.date.slice(5) === ds.slice(5) && d.date <= ds : d.date === ds);
export function upcoming(within = 120) {
  const td = today();
  return (st.days || []).map(d => ({ ...d, next: nextOf(d) })).filter(d => d.next && daysBetween(td, d.next) <= within)
    .sort((a, b) => a.next < b.next ? -1 : 1);
}
const when = n => n === 0 ? 'today' : n === 1 ? 'tomorrow' : `in ${n} days`;
export const headerLine = () => {
  const u = upcoming()[0];
  return u ? `${u.name} ${when(daysBetween(today(), u.next))}` : '';
};

/* ---------- render ---------- */
export function renderDiscern() {
  const td = today(), last = lastMeeting(), next = meetings().find(m => m.next && m.next >= td)?.next
    || [...meetings()].reverse().find(m => m.next)?.next;
  $('sd-next').innerHTML = [
    last ? `Last met ${esc(nice(last.date))}` : 'No meetings recorded yet',
    next && next >= td ? `<b>next ${esc(nice(next))}</b> (${esc(when(daysBetween(td, next)))})` : '',
  ].filter(Boolean).join(' · ');

  /* what has happened in prayer since the last meeting: facts only */
  const from = last ? last.date : iso(addDays(new Date(), -30));
  const L = list().filter(e => e.date > from && e.date <= td), days = new Set(L.map(e => e.date)).size;
  const span = Math.max(1, daysBetween(from, td));
  const massDays = new Set(L.filter(e => e.mass).map(e => e.date)).size;
  const facts = L.length ? [
    `${L.length} ${L.length === 1 ? 'rosary' : 'rosaries'} on ${days} of ${span} days`,
    `focus ${f1(avg(L.map(e => e.focus)))}, stress ${f1(avg(L.map(e => e.stress)))} on average`,
    massDays && `Mass on ${plural(massDays, 'day')}`,
    L.some(e => e.adoration) && `adoration ${plural(L.filter(e => e.adoration).length, 'time')}`,
    L.some(e => e.confession) && `confession ${L.filter(e => e.confession).map(e => niceShort(e.date)).join(', ')}`,
  ].filter(Boolean) : ['No rosaries logged in this time.'];
  $('sd-since').innerHTML = `<h4>${last ? `Since ${esc(niceShort(last.date))}` : 'The last 30 days'}</h4><p>${esc(facts.join(' · '))}</p>${L.length ? `<button type="button" class="lk" data-go="since:${from}">See these rosaries</button>` : ''}`;

  /* things to bring up */
  const items = (D().items || []).filter(i => !i.done);
  const flagged = list().filter(e => e.forDirection && (!last || e.date > last.date));
  $('sd-items').innerHTML = items.map(i => `<li><span>${esc(i.text)}<small>added ${esc(niceShort(i.added))}</small></span><button class="lk" type="button" data-sdd="${esc(i.id)}" aria-label="Mark as talked about: ${esc(i.text)}">Talked about</button></li>`).join('')
    + flagged.map(e => `<li><span>${esc(e.note || 'A rosary to talk about')}<small>from ${esc(nice(e.date))}</small></span><button class="lk" type="button" data-day="${esc(e.date)}">Open day</button></li>`).join('')
    || '<li class="mut">Nothing yet. Add a thought here, or tick “Bring to spiritual direction” when you log a rosary.</li>';

  const past = [...meetings()].reverse();
  $('sd-past').hidden = !past.length;
  $('sd-list').innerHTML = past.map((m, i) => `<li><b>${esc(nice(m.date))}</b>${m.note ? `<span>${esc(m.note)}</span>` : ''}<button class="lk" type="button" data-sdm="${i}" aria-label="Remove the meeting on ${esc(nice(m.date))}">Remove</button></li>`).join('');
  $('sd-date').value ||= td;

  /* days to keep */
  const ds = (st.days || []).map((d, i) => ({ ...d, i, next: nextOf(d) })).sort((a, b) => (a.next || '9') < (b.next || '9') ? -1 : 1);
  $('pd-list').innerHTML = ds.map(d => {
    const n = d.next ? daysBetween(td, d.next) : null;
    const date = d.yearly ? parse(d.date).toLocaleDateString(undefined, { month: 'long', day: 'numeric' }) + ', every year' : nice(d.date) + ', ' + d.date.slice(0, 4);
    return `<li><span>${d.next ? `<button type="button" class="pdb" data-day="${d.next}"><b>${esc(d.name)}</b></button>` : `<b>${esc(d.name)}</b>`}<small>${esc(date)}</small></span><span class="pd-n${n == null ? ' mut' : ''}">${n == null ? 'passed' : esc(when(n))}</span><button class="lk" type="button" data-pdx="${d.i}" aria-label="Remove ${esc(d.name)}">Remove</button></li>`;
  }).join('') || '<li class="mut">Patron saints, sacrament anniversaries, retreats or dates ahead.</li>';

  $('op-cal').checked = !!st.prefs?.orderCalendar;
}

/* ---------- events ---------- */
export function bindDiscern() {
  const need = el => { if (st.db) return true; $(el).textContent = "Saving isn't available in this view."; return false; };
  $('sd-add').addEventListener('click', async () => {
    const text = $('sd-text').value.trim();
    if (!text || !need('sd-err')) return;
    const d = D(), item = { id: Date.now().toString(36), text, added: today(), done: null };
    if (await saveDir({ ...d, items: [...(d.items || []), item] })) $('sd-text').value = '';
  });
  $('sd-text').addEventListener('keydown', ev => { if (ev.key === 'Enter') { ev.preventDefault(); $('sd-add').click(); } });
  $('sd-items').addEventListener('click', async ev => {
    const b = ev.target.closest('[data-sdd]');
    if (!b || !st.db) return;
    const d = D(), prev = d;
    await saveDir({ ...d, items: d.items.map(i => i.id === b.dataset.sdd ? { ...i, done: today() } : i) });
    toast('Marked as talked about', () => saveDir(prev));
  });
  $('sd-save').addEventListener('click', async () => {
    const date = $('sd-date').value, next = $('sd-nextd').value, note = $('sd-note').value.trim();
    $('sd-err').textContent = !date ? 'Choose the date you met.' : next && next <= date ? 'The next meeting should come after this one.' : '';
    if ($('sd-err').textContent || !need('sd-err')) return;
    const d = D(), prev = d;
    const meetingsN = [...(d.meetings || []).filter(m => m.date !== date), { date, note, next: next || '' }];
    // items added on or before the meeting count as talked about
    const items = (d.items || []).map(i => !i.done && i.added <= date ? { ...i, done: date } : i);
    if (await saveDir({ meetings: meetingsN, items })) {
      $('sd-note').value = ''; $('sd-nextd').value = ''; $('sd-meet').open = false;
      toast(`Meeting on ${niceShort(date)} saved`, () => saveDir(prev));
    }
  });
  $('sd-list').addEventListener('click', async ev => {
    const b = ev.target.closest('[data-sdm]');
    if (!b || !st.db) return;
    const d = D(), m = [...meetings()].reverse()[+b.dataset.sdm];
    await saveDir({ ...d, meetings: d.meetings.filter(x => x.date !== m.date) });
    toast(`Removed the meeting on ${niceShort(m.date)}`, () => saveDir(d));
  });

  $('pd-add').addEventListener('click', async () => {
    const name = $('pd-name').value.trim(), date = $('pd-date').value;
    $('pd-err').textContent = !name ? 'Name the day.' : !date ? 'Choose a date.' : '';
    if ($('pd-err').textContent || !need('pd-err')) return;
    if (await saveDays([...(st.days || []), { name, date, yearly: $('pd-yearly').checked }])) { $('pd-name').value = ''; $('pd-date').value = ''; $('pd-yearly').checked = true; }
  });
  $('pd-list').addEventListener('click', async ev => {
    const b = ev.target.closest('[data-pdx]');
    if (!b || !st.db) return;
    const prev = st.days || [], d = prev[+b.dataset.pdx];
    await saveDays(prev.filter((_, i) => i !== +b.dataset.pdx));
    toast(`Removed ${d.name}`, () => saveDays(prev));
  });
  $('op-cal').addEventListener('change', async () => {
    if (!st.db) return;
    await savePrefs({ orderCalendar: $('op-cal').checked });
    applyPrefs(); changed();
  });
}
