// The day card: what was prayed on one day, the day's feast and any
// devotion, with buttons to edit or add. Arrow keys step between days.

import { $, esc, iso, parse, addDays, dur, t12, cap, today, mcolor } from './util.js';
import { st, list, churchOf, onChange } from './state.js';
import { feast } from './feasts.js';
import { activeOn, dayOf } from './devotions.js';
import { keptOn } from './discern.js';
import { readOn } from './reading.js';

let cur = null, openForm, mnameF;

function show(ds) {
  cur = ds;
  const es = list().filter(e => e.date === ds), f = feast(ds), td = today();
  $('dc-h').textContent = parse(ds).toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' });
  const sub = [f && `${f.name}${f.kind ? ` · ${f.kind}` : ''}`, ...activeOn(ds).map(d => `${d.name}, day ${dayOf(d, ds)} of ${d.days}`), ...keptOn(ds).map(d => d.name)].filter(Boolean);
  $('dc-sub').innerHTML = sub.map(s => `<span>${esc(s)}</span>`).join('');
  $('dc-body').innerHTML = es.length ? es.map(e => {
    const ch = e.mass ? churchOf(e) : null;
    const rows = [
      ['When', `${t12(e.start)}–${t12(e.end)} · ${dur(e)} min${e.afterMidnight ? ' · after midnight' : ''}`],
      e.place && ['Where', cap(e.place)],
      ['Focus', `${e.focus} of 5`], ['Stress', `${e.stress} of 5`],
      ch && ['Mass', `${t12(e.mass)} · ${ch.n}${ch.extra ? ' · ' + ch.extra : ''}`],
      (e.adoration || e.group || e.led?.length) && ['With', [e.adoration && 'Adoration', e.group && 'a group', e.led?.length && `led ${e.led.join(', ')}`].filter(Boolean).join(', ')],
      e.devotion && ['Devotion', e.devotion],
      e.forDirection && ['Direction', 'To bring up'],
      e.confession && ['Confession', e.confession.priest || 'Yes'],
      e.note && ['Notes', e.note],
    ].filter(Boolean);
    return `<article class="dc-e"><h3><span class="dots">${(e.mysteries || []).map(m => `<i class="dot" style="--c:${mcolor(m)}"></i>`).join('')}</span>${esc(mnameF(e))}</h3><dl>${rows.map(([k, v]) => `<dt>${esc(k)}</dt><dd>${esc(v)}</dd>`).join('')}</dl><button class="btn ghost sm" type="button" data-dce="${esc(e.id)}">Edit</button></article>`;
  }).join('') : `<p class="mut">${ds > td ? 'This day is still ahead.' : 'No rosary logged for this day.'}</p>`;
  const rd = readOn(ds);
  if (rd.length) $('dc-body').innerHTML += `<article class="dc-e"><h3>Reading</h3><ul class="dc-rd">${rd.map(x => `<li>${esc(x)}</li>`).join('')}</ul></article>`;
  $('dc-add').hidden = ds > td;
  $('dc-add').textContent = es.length ? 'Log another for this day' : 'Log a rosary for this day';
  $('dc-next').disabled = ds >= td;
  const first = list()[0]?.date;
  $('dc-prev').disabled = !!first && ds <= first;
}

export function openDay(ds) {
  show(ds);
  if (!$('day').open) $('day').showModal();
}

export function initDay(open, mname) {
  openForm = open; mnameF = mname;
  const step = n => { const d = iso(addDays(parse(cur), n)); if (n > 0 ? d <= today() : !$('dc-prev').disabled) show(d); };
  $('dc-prev').addEventListener('click', () => step(-1));
  $('dc-next').addEventListener('click', () => step(1));
  $('dc-close').addEventListener('click', () => $('day').close());
  $('dc-add').addEventListener('click', () => { $('day').close(); openForm(null, cur); });
  $('dc-body').addEventListener('click', ev => {
    const b = ev.target.closest('[data-dce]');
    if (b) { $('day').close(); openForm(b.dataset.dce); }
  });
  $('day').addEventListener('keydown', ev => {
    if (ev.key === 'ArrowLeft') { ev.preventDefault(); step(-1); }
    if (ev.key === 'ArrowRight') { ev.preventDefault(); step(1); }
  });
  $('day').addEventListener('click', ev => { if (ev.target === $('day')) $('day').close(); });
  onChange(() => { if ($('day').open && cur) show(cur); });
}
