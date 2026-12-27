// Novenas and other devotions kept over a run of days. Each is stored in
// meta/devotions as { name, start, days }. Entries carry the devotion's
// name in `devotion`. Devotions found only on entries (from an import)
// are shown too, starting on their first tagged day.

import { $, esc, iso, parse, addDays, niceShort, nice, daysBetween, toast } from './util.js';
import { st, list, changed } from './state.js';

export const stored = () => st.devotions || [];

export function all() {
  const out = stored().map(d => ({ ...d }));
  const tagged = {};
  for (const e of list()) if (e.devotion) (tagged[e.devotion] ??= []).push(e.date);
  for (const [name, ds] of Object.entries(tagged)) {
    if (out.some(d => d.name === name)) continue;
    const start = ds.sort()[0], span = daysBetween(start, ds.at(-1)) + 1;
    out.push({ name, start, days: /novena/i.test(name) ? Math.max(9, span) : span, inferred: true });
  }
  return out.sort((a, b) => a.start < b.start ? 1 : -1);
}
export const endOf = d => iso(addDays(parse(d.start), d.days - 1));
export const activeOn = ds => all().filter(d => d.start <= ds && ds <= endOf(d));
export const dayOf = (d, ds) => daysBetween(d.start, ds) + 1;

async function save(next) {
  const prev = stored();
  st.devotions = next; changed();
  try { await st.db.doc('meta/devotions').set({ list: next }); }
  catch (x) { st.devotions = prev; changed(); toast("Couldn't save: " + (x?.message || x)); throw x; }
}

export function renderDevotions() {
  const L = all(), td = iso(new Date());
  const days = {};
  for (const e of list()) if (e.devotion) (days[e.devotion] ??= new Set()).add(e.date);
  $('devlist').innerHTML = L.map((d, i) => {
    const end = endOf(d), done = days[d.name] || new Set(), kept = [...done].filter(x => x >= d.start && x <= end).length;
    const state = td < d.start ? `Begins ${nice(d.start)}` : td > end ? `${kept} of ${d.days} days kept · ended ${niceShort(end)}` : `Day ${dayOf(d, td)} of ${d.days}`;
    let dots = '';
    for (let k = 0; k < d.days; k++) {
      const ds = iso(addDays(parse(d.start), k)), on = done.has(ds), cls = on ? 'on' : ds > td ? 'fut' : ds === td ? 'now' : 'miss';
      dots += ds > td ? `<i class="dv-d ${cls}" title="${esc(nice(ds))}"></i>` : `<button type="button" class="dv-d ${cls}" data-day="${ds}" title="${esc(nice(ds))}${on ? ': kept' : ''}" aria-label="Day ${k + 1}, ${esc(nice(ds))}${on ? ', kept' : ''}"></button>`;
    }
    return `<li class="dv"><div class="dv-h"><b>${esc(d.name)}</b><span class="mut">${esc(state)}</span>${d.inferred ? '' : `<button class="lk" type="button" data-dvx="${i}" aria-label="Remove ${esc(d.name)}">Remove</button>`}</div><div class="dv-dots" role="group" aria-label="${esc(`${kept} of ${d.days} days kept`)}">${dots}</div></li>`;
  }).join('') || '<li class="mut">None yet. Start one below and the log form will offer to tag each day.</li>';
  $('dev-start').value ||= td;
}

export function bindDevotions() {
  $('devlist').addEventListener('click', async ev => {
    const b = ev.target.closest('[data-dvx]');
    if (!b || !st.db) return;
    const d = all()[+b.dataset.dvx], prev = stored();
    await save(prev.filter(x => !(x.name === d.name && x.start === d.start)));
    const tagged = list().some(e => e.devotion === d.name);
    toast(tagged ? `Removed ${d.name}; days already tagged keep their tag` : `Removed ${d.name}`, () => save(prev));
  });
  $('dev-add').addEventListener('click', async () => {
    const name = $('dev-name').value.trim(), start = $('dev-start').value, n = Math.round(+$('dev-days').value);
    const err = !name ? 'Name it first.' : !start ? 'Choose a start date.' : !(n >= 1 && n <= 366) ? 'Length is 1 to 366 days.' : !st.db ? "Saving isn't available in this view." : stored().some(d => d.name === name) ? 'One already has that name.' : '';
    $('dev-err').textContent = err;
    if (err) return;
    try {
      await save([...stored(), { name, start, days: n }]);
      $('dev-name').value = ''; toast(`Started ${name}`);
    } catch { /* toast shown */ }
  });
}

/* Fill the form's devotion select for a date, keeping the current value. */
export function fillSelect(sel, ds, current, isNew) {
  const act = activeOn(ds).map(d => d.name);
  if (current && !act.includes(current)) act.push(current);
  sel.innerHTML = `<option value="">None</option>` + act.map(n => `<option>${esc(n)}</option>`).join('');
  sel.value = current ?? (isNew && act.length === 1 ? act[0] : '');
  sel.closest('label').hidden = act.length === 0;
}
