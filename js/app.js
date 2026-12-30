// Rosary log: main page. Loads entries from the artifact database and
// renders the header, bead calendar, insights, entry list and log form.

import { $, esc, iso, parse, addDays, nice, niceShort, dur, t12, cap, avg, f1, ord, hm, md, pad,
  M, ORDER, FOUR, mcolor, season, suggest, toast, bindToast, daysBetween } from './util.js';
import { st, list, onChange, changed, cityOf, cityName, churchOf, defaultFor } from './state.js';
import { renderMap, bindMap, loadGeo } from './map.js';
import { initPray } from './pray.js';
import { renderClock, renderStress } from './charts.js';
import { initIO } from './io.js';
import { initTabs, goTab, onTab } from './tabs.js';
import { renderReading, bindReading, headerReading } from './reading.js';
import { bindRhythm } from './lectio.js';
import { feast } from './feasts.js';
import { initDay, openDay } from './day.js';
import { renderDiscern, bindDiscern, headerLine, keptOn, applyPrefs } from './discern.js';
import { renderDevotions, bindDevotions, activeOn, dayOf, fillSelect } from './devotions.js';

let showAll = false, editing = null, touchedM = false, flt = null, hl = null;

const decades = e => (e.mysteries?.length || 0) * 5 * (e.rounds || 1);
const fill = ms => {
  const c = (ms || []).map(mcolor);
  if (c.length < 2) return c[0] || 'var(--mut)';
  return `conic-gradient(${c.map((x, i) => `${x} ${i * 100 / c.length}% ${(i + 1) * 100 / c.length}%`).join(',')})`;
};
export const mname = e => {
  const m = e.mysteries || [];
  const s = FOUR.every(x => m.includes(x)) ? 'All four' : m.map(x => M[x]?.[0] || cap(x)).join(', ');
  return e.rounds > 1 ? `${s} ×${e.rounds}` : s;
};
const tod = e => { const h = +e.start.slice(0, 2); return h >= 4 && h < 12 ? 0 : h >= 12 && h < 17 ? 1 : h >= 17 && h < 22 ? 2 : 3; };
const TOD = ['Morning', 'Afternoon', 'Evening', 'Late night'];
const TODP = ['in the morning', 'in the afternoon', 'in the evening', 'late at night'];

/* ---------- render ---------- */
function render() {
  const L = list(), now = new Date(), td = iso(now), byDate = {};
  L.forEach(e => (byDate[e.date] ??= []).push(e));
  const sug = suggest(now);
  const fe = feast(td), dv = activeOn(td).map(d => `${d.name}, day ${dayOf(d, td)} of ${d.days}`), hdl = headerLine(), hrd = headerReading();
  $('today').innerHTML = `${esc(now.toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' }))} · ${esc(season(now))} · <b>${esc(M[sug][0])} mysteries</b> today`
    + [fe && [fe.name + (fe.kind ? ` · ${fe.kind}` : ''), `data-day="${td}"`], ...dv.map(x => [x, 'data-go="tab:calendar"']), hdl && [hdl, 'data-go="tab:discern"'], hrd && [hrd, 'data-go="tab:reading"']]
      .filter(Boolean).map(([x, a]) => `<button type="button" class="feast" ${a}>${esc(x)}</button>`).join('');
  $('add').textContent = byDate[td] ? 'Log another rosary' : "Log today's rosary";
  $('empty').hidden = !(st.ready && !L.length);
  for (const id of ['figs', 'cal', 'keys', 'bytime', 'byset', 'byplace', 'weeks', 'wl']) if (!L.length) $(id).innerHTML = '';
  renderMap();
  table();
  renderClock(L);
  renderStress(L);
  renderDevotions();
  renderDiscern();
  renderReading();
  if (!L.length) return;

  /* figures */
  const first = L[0].date, lastDay = byDate[td] ? now : addDays(now, -1);
  const span = daysBetween(first, iso(lastDay)) + 1, days = Object.keys(byDate).filter(d => d <= iso(lastDay)).length;
  const totalMin = L.reduce((s, e) => s + dur(e), 0), dec = L.reduce((s, e) => s + decades(e), 0), led = L.reduce((s, e) => s + (e.led?.length || 0), 0);
  const conf = L.filter(e => e.confession?.date).map(e => e.confession.date).sort().pop();
  const figs = [[days, `of ${span} days prayed since ${niceShort(first)}`, 'data-go="tab:calendar"'], [dec, 'decades', 'data-go="all"'], [`${Math.floor(totalMin / 60)}h ${totalMin % 60}m`, 'in prayer', 'data-go="tab:patterns"'], [f1(avg(L.map(e => e.focus))), 'average focus of 5', 'data-go="tab:patterns"']];
  if (led) figs.push([led, 'mysteries led in a group', 'data-go="led"']);
  if (conf) { const ago = daysBetween(conf, td); figs.push([niceShort(conf), `last confession · ${ago} day${ago === 1 ? '' : 's'} ago`, `data-day="${conf}"`]); }
  $('figs').innerHTML = figs.map(([b, s, a]) => `<button type="button" class="fig" ${a}><b>${esc(b)}</b><span>${esc(s)}</span></button>`).join('');

  /* bead strip: weeks as columns, Monday on top */
  const start = addDays(parse(first), -((parse(first).getDay() + 6) % 7));
  const endW = addDays(now, 6 - ((now.getDay() + 6) % 7));
  const W = Math.floor((endW - start) / 864e5 / 7) + 1;
  const cal = $('cal');
  cal.style.gridTemplateColumns = `2.2em repeat(${W},minmax(24px,1fr))`;
  let h = '';
  ['M', 'T', 'W', 'T', 'F', 'S', 'S'].forEach((d, i) => h += `<span class="dl" style="grid-column:1;grid-row:${i + 2}">${d}</span>`);
  let lastMonth = -1;
  for (let w = 0; w < W; w++) {
    const we = addDays(start, w * 7 + 6), lm = we.getDate() <= 7 || w === 0 ? we : null;
    if (lm && lm.getMonth() !== lastMonth) { lastMonth = lm.getMonth(); h += `<span class="ml" style="grid-column:${w + 2}/span 3;grid-row:1">${esc(lm.toLocaleDateString(undefined, { month: 'short' }))}</span>`; }
    for (let i = 0; i < 7; i++) {
      const d = addDays(start, w * 7 + i), ds = iso(d), es = byDate[ds], pos = `grid-column:${w + 2};grid-row:${i + 2}`;
      if (ds < first) { h += `<span class="bead pre" style="${pos}"></span>`; continue; }
      if (ds > td) { h += `<span class="bead fut" style="${pos}"></span>`; continue; }
      if (es) {
        const ms = [...new Set(es.flatMap(e => e.mysteries || []))], nov = es.some(e => e.devotion);
        const fe = feast(ds), ft = fe ? ` · ${fe.name}` : '';
        h += `<button class="bead${nov ? ' nov' : ''}" type="button" data-day="${ds}" data-ms="${esc(ms.join('|'))}" style="${pos};--c:${fill(ms)}" title="${esc(nice(ds) + ': ' + es.map(mname).join(' + ') + ft)}" aria-label="${esc(nice(ds) + ', ' + es.map(mname).join(' and ') + ft)}"></button>`;
      } else if (ds === td) h += `<button class="bead today" type="button" data-new="${ds}" style="${pos}" aria-label="Log today">+</button>`;
      else h += `<button class="bead none" type="button" data-day="${ds}" style="${pos}" title="${esc(nice(ds))}: no entry" aria-label="${esc(nice(ds))}, no entry"></button>`;
    }
  }
  cal.innerHTML = h;
  highlight();
  rove(cal.querySelector(`[data-day="${calFocus}"],[data-new="${calFocus}"]`) || [...cal.querySelectorAll('button')].pop());
  const cw = $('calwrap'); cw.scrollLeft = cw.scrollWidth;
  $('calh').textContent = days === span ? `Every day since ${niceShort(first)}` : `${days} of ${span} days since ${niceShort(first)}`;
  const cnt = {};
  L.forEach(e => (e.mysteries || []).forEach(m => cnt[m] = (cnt[m] || 0) + (e.rounds || 1)));
  $('keys').innerHTML = ORDER.filter(m => cnt[m]).map(m => `<button type="button" data-hl="${esc(m)}" aria-pressed="${hl === m}"><i style="--c:${M[m][1]}"></i>${esc(M[m][0])} <b>${cnt[m]}</b></button>`).join('')
    + (L.some(e => e.devotion) ? `<button type="button" data-hl="nov" aria-pressed="${hl === 'nov'}"><i class="ring"></i>Novena days</button>` : '')
    + (hl ? `<button type="button" class="lk" data-go="${hl === 'nov' ? 'nov' : 'm:' + esc(hl)}">See these entries</button>` : '');

  /* insights */
  const bars = (groups, el) => {
    const g = groups.filter(x => x.v.length), best = Math.max(...g.map(x => avg(x.v)));
    $(el).innerHTML = g.map(x => { const a = avg(x.v); return `<button type="button" class="row${a === best ? ' hi' : ''}" data-go="${esc(x.go)}" aria-label="${esc(`${x.k}: focus ${f1(a)} over ${x.v.length}. Show these entries`)}"><span>${esc(x.k)}</span><span class="tr"><i style="width:${a / 5 * 100}%"></i></span><span><b>${f1(a)}</b> <small>×${x.v.length}</small></span></button>`; }).join('');
  };
  const tg = TOD.map((k, i) => ({ k, i, go: 'tod:' + i, v: L.filter(e => tod(e) === i).map(e => e.focus) }));
  bars(tg, 'bytime');
  bars(Object.entries(SETS).map(([go, [k, f]]) => ({ k, go: 'set:' + go, v: L.filter(f).map(e => e.focus) })), 'byset');
  const pl = {};
  L.forEach(e => { if (e.place) (pl[e.place] ??= []).push(e.focus); });
  bars(Object.entries(pl).filter(([, v]) => v.length >= 3).sort((a, b) => avg(b[1]) - avg(a[1])).map(([k, v]) => ({ k: cap(k), go: 'place:' + k, v })), 'byplace');
  const tq = tg.filter(x => x.v.length >= 3).sort((a, b) => avg(b.v) - avg(a.v));
  $('insh').textContent = tq.length > 1 ? `Focus runs highest ${TODP[tq[0].i]} (${f1(avg(tq[0].v))}) and lowest ${TODP[tq.at(-1).i]} (${f1(avg(tq.at(-1).v))})` : 'Where and when you pray best';

  const wk = {};
  L.forEach(e => { const k = Math.floor((parse(e.date) - start) / 864e5 / 7); (wk[k] ??= []).push(e.focus); });
  let wh = '', wl = '', lm = -1;
  for (let w = 0; w < W; w++) {
    const a = avg(wk[w] || []), d = addDays(start, w * 7);
    wh += wk[w] ? `<button type="button" class="wk" data-go="week:${iso(d)}" title="Week of ${esc(nice(iso(d)))}: ${f1(a)}" aria-label="Week of ${esc(nice(iso(d)))}: focus ${f1(a)}. Show these entries"><b>${f1(a)}</b><i style="height:${a / 5 * 100}%"></i></button>` : `<div class="wk"></div>`;
    const m = addDays(d, 6).getMonth();
    wl += `<span>${m !== lm ? esc(addDays(d, 6).toLocaleDateString(undefined, { month: 'short' })) : ''}</span>`; lm = m;
  }
  $('weeks').innerHTML = wh; $('wl').innerHTML = wl;
}

function table() {
  const q = $('q').value.trim().toLowerCase(), fm = $('fm').value;
  let L = list().reverse().filter(e => (!flt || flt.test(e)) && (!fm || (e.mysteries || []).includes(fm)) && (!q || [e.place, e.massPlace, e.mass && churchOf(e).n, cityName(cityOf(e.place)), e.note, e.devotion, e.confession?.priest, mname(e), nice(e.date)].join(' ').toLowerCase().includes(q)));
  const n = L.length;
  if (!showAll && !q && !fm && !flt) L = L.slice(0, 30);
  $('fchip').hidden = !flt;
  if (flt) $('fchip-t').textContent = `${flt.label} · ${n === 1 ? '1 entry' : n + ' entries'}`;
  $('more').hidden = L.length === n; $('more').textContent = `Show all ${n}`;
  $('rows').innerHTML = L.map(e => {
    const tags = [e.forDirection && 'for direction', e.adoration && 'adoration', e.group && 'group', e.led?.length && `led ${e.led.join(', ')}`, e.devotion, e.confession && 'confession', e.note].filter(Boolean);
    const ch = e.mass ? churchOf(e) : null;
    return `<tr data-day="${esc(e.date)}" title="Open ${esc(nice(e.date))}"><td>${esc(nice(e.date))}</td><td>${(e.mysteries || []).map(m => `<i class="dot" style="--c:${mcolor(m)}"></i>`).join('')}${esc(mname(e))}</td><td>${esc(t12(e.start))}–${esc(t12(e.end))}<br><span class="tag">${dur(e)} min${e.afterMidnight ? ' · after midnight' : ''}</span></td><td>${esc(cap(e.place))}${tags.length ? `<br>${tags.map(t => `<span class="tag">${esc(t)}</span>`).join('')}` : ''}</td><td>${esc(e.focus)}</td><td>${esc(e.stress)}</td><td>${ch ? `${esc(t12(e.mass))}<br><span class="tag">${esc(ch.n)}${ch.extra ? esc(' · ' + ch.extra) : ''}</span>` : '—'}</td><td><button class="ed" type="button" data-id="${esc(e.id)}">Edit</button></td></tr>`;
  }).join('') || `<tr><td colspan="8">${st.ready && !list().length ? 'No entries yet.' : 'No entries match.'}</td></tr>`;
}

/* ---------- text export in the original log's style ---------- */
function range(e) {
  const [a, b] = [e.start, e.end].map(t => { const [h, m] = t.split(':').map(Number); return { h: h % 12 || 12, m, ap: h < 12 ? 'am' : 'pm' }; });
  const p = x => x.m ? `${x.h}:${pad(x.m)}` : `${x.h}`;
  if (a.ap !== b.ap) return `${p(a)} ${a.ap} - ${p(b)} ${b.ap}`;
  if (a.h === b.h) return `${a.h}:${pad(a.m)}-${pad(b.m)} ${b.ap}`;
  return `${p(a)}-${p(b)} ${b.ap}`;
}
export function line(e) {
  const m = e.mysteries || [];
  let ms = FOUR.every(x => m.includes(x)) ? 'all' : m.join(' ');
  if (e.rounds > 1) ms += ` x${e.rounds}`;
  let t = range(e);
  if (e.afterMidnight) t += ` (leading into ${md(iso(addDays(parse(e.date), 1)))})`;
  const pa = [e.adoration && 'adoration', e.group && 'in a group', e.note].filter(Boolean).join(' and ');
  const ledS = e.led?.length ? `...led ${e.led.map(ord).join(e.led.length > 2 ? ', ' : ' and ').replace(/, (\d+\w+)$/, ', and $1')} myster${e.led.length > 1 ? 'ies' : 'y'}` : '';
  const paren = pa || ledS ? ` (${pa}${ledS})` : '';
  let s = `${md(e.date)}: ${ms}, ${t}, ${e.place || ''}${paren}, focus ${e.focus}/5, stress ${e.stress}/5, mass ${e.mass ? t12(e.mass) : 'n/a'}${e.massPlace ? ` (${e.massPlace})` : ''}`;
  if (e.confession) s += `, last confession ${md(e.confession.date)}${e.confession.priest ? ` (${e.confession.priest})` : ''}`;
  return s;
}

/* ---------- log form ---------- */
$('mchips').innerHTML = ORDER.map(m => `<label><input type="checkbox" id="m-${m.replace(' ', '')}" value="${m}"><span><i style="--c:${M[m][1]}"></i>${M[m][0]}</span></label>`).join('');
$('lchips').innerHTML = [1, 2, 3, 4, 5].map(n => `<label><input type="checkbox" id="led-${n}" value="${n}"><span>${ord(n)}</span></label>`).join('');
for (const k of ['fo', 'st']) $(k === 'fo' ? 'fochips' : 'stchips').innerHTML = [1, 2, 3, 4, 5].map(n => `<label><input type="radio" name="${k}" id="${k}-${n}" value="${n}"><span>${n}</span></label>`).join('');
const mbox = () => [...$('mchips').querySelectorAll('input')];
const setM = ms => mbox().forEach(b => b.checked = ms.includes(b.value));
function setMpl() {
  const c = defaultFor($('f-date').value || iso(new Date()));
  $('mpl').textContent = c ? `Mass church, if not ${c}` : 'Mass church';
  $('f-mplace').placeholder = c || '';
}

/* open(id) edits; open(null, date, preset) logs a new one, optionally prefilled */
export function open(id, date, preset) {
  editing = id || null; touchedM = !!id || !!preset?.mysteries; $('err').textContent = '';
  const e = id ? st.E[id] : null;
  $('fh').textContent = e ? `Edit ${nice(e.date)}` : 'Log a rosary';
  $('del').hidden = !e;
  if (e) {
    $('f-date').value = e.date; $('f-start').value = e.start || ''; $('f-end').value = e.end || ''; $('f-am').checked = !!e.afterMidnight;
    setM(e.mysteries || []); $('f-rounds').value = e.rounds || 1; $('f-place').value = e.place || ''; $('f-ado').checked = !!e.adoration; $('f-grp').checked = !!e.group;
    for (let n = 1; n < 6; n++) $('led-' + n).checked = (e.led || []).includes(n);
    if ($('fo-' + e.focus)) $('fo-' + e.focus).checked = true;
    if ($('st-' + e.stress)) $('st-' + e.stress).checked = true;
    $('f-mass').value = e.mass || ''; $('f-mplace').value = e.massPlace || ''; $('f-conf').checked = !!e.confession; $('f-sd').checked = !!e.forDirection; $('f-priest').value = e.confession?.priest || ''; $('f-note').value = e.note || '';
  } else {
    const now = new Date(), late = now.getHours() < 4, d = date ? parse(date) : late ? addDays(now, -1) : now;
    $('frm').reset();
    $('f-date').value = iso(d); $('f-end').value = hm(now); $('f-start').value = hm(new Date(now - 15 * 6e4));
    $('f-am').checked = !date && late; $('f-rounds').value = 1;
    setM([suggest(d)]);
    if (preset) {
      if (preset.date) $('f-date').value = preset.date;
      if (preset.start) $('f-start').value = preset.start;
      if (preset.end) $('f-end').value = preset.end;
      if (preset.afterMidnight != null) $('f-am').checked = preset.afterMidnight;
      if (preset.mysteries) setM(preset.mysteries);
      if (preset.rounds) $('f-rounds').value = preset.rounds;
      if (preset.note) $('f-note').value = preset.note;
      for (const n of preset.led || []) if ($('led-' + n)) $('led-' + n).checked = true;
    }
  }
  setMpl();
  fillSelect($('f-dev'), $('f-date').value, e ? e.devotion || '' : null, !e);
  $('dlg').showModal();
}
$('f-date').addEventListener('change', () => {
  if (!editing && !touchedM && $('f-date').value) setM([suggest(parse($('f-date').value))]);
  setMpl();
  if ($('f-date').value) fillSelect($('f-dev'), $('f-date').value, editing ? $('f-dev').value : null, !editing);
});
$('mchips').addEventListener('change', () => touchedM = true);
$('f-start').addEventListener('change', () => {
  if (editing) return;
  const h = +$('f-start').value.slice(0, 2);
  if (h < 4 && !$('f-am').checked && $('f-date').value === iso(new Date())) { $('f-am').checked = true; $('f-date').value = iso(addDays(new Date(), -1)); }
});

$('frm').addEventListener('submit', async ev => {
  ev.preventDefault();
  const ms = mbox().filter(b => b.checked).map(b => b.value), fo = document.querySelector('input[name=fo]:checked'), sr = document.querySelector('input[name=st]:checked');
  const err = !$('f-date').value ? 'Choose a date.' : !$('f-start').value || !$('f-end').value ? 'Add start and finish times.' : !ms.length ? 'Choose the mysteries.' : !fo || !sr ? 'Rate focus and stress.' : '';
  if (err) { $('err').textContent = err; return; }
  if (!st.db) { $('err').textContent = "Saving isn't available in this view."; return; }
  const old = editing ? st.E[editing] : null, date = $('f-date').value;
  const d = {
    date, mysteries: ms, rounds: Math.max(1, +$('f-rounds').value || 1), start: $('f-start').value, end: $('f-end').value, afterMidnight: $('f-am').checked,
    place: $('f-place').value.trim(), adoration: $('f-ado').checked, group: $('f-grp').checked, led: [1, 2, 3, 4, 5].filter(n => $('led-' + n).checked),
    focus: +fo.value, stress: +sr.value, mass: $('f-mass').value || null, massPlace: $('f-mplace').value.trim(), note: $('f-note').value.trim(),
    confession: $('f-conf').checked ? { date, priest: $('f-priest').value.trim() } : null, created: old?.created || new Date().toISOString(),
  };
  if ($('f-dev').value) d.devotion = $('f-dev').value;
  if ($('f-sd').checked) d.forDirection = true;
  const id = editing || `${date}-${Date.now().toString(36)}`;
  try {
    await st.db.doc('entries/' + id).set(d);
    st.E[id] = d; $('dlg').close(); changed();
    if (old) toast('Entry updated', async () => { await st.db.doc('entries/' + id).set(old); st.E[id] = old; changed(); });
    else toast('Rosary logged');
  } catch (x) { $('err').textContent = "Couldn't save: " + (x?.message || x); }
});
$('cancel').addEventListener('click', () => $('dlg').close());
$('del').addEventListener('click', async () => {
  if (!editing || !st.db) return;
  const id = editing, d = st.E[id];
  try {
    await st.db.doc('entries/' + id).delete(); delete st.E[id]; $('dlg').close(); changed();
    toast(`Deleted ${nice(d.date)}`, async () => { await st.db.doc('entries/' + id).set(d); st.E[id] = d; changed(); });
  } catch (x) { $('err').textContent = "Couldn't delete: " + (x?.message || x); }
});

/* ---------- calendar keyboard: one tab stop, arrows move by day (up/down) and week (left/right) ---------- */
let calFocus = null;
const dayOfBead = b => b.dataset.day || b.dataset.new;
function rove(b) {
  if (!b) return;
  $('cal').querySelectorAll('button').forEach(x => x.tabIndex = x === b ? 0 : -1);
  calFocus = dayOfBead(b);
}
$('cal').addEventListener('keydown', ev => {
  const step = { ArrowUp: -1, ArrowDown: 1, ArrowLeft: -7, ArrowRight: 7 }[ev.key];
  const bs = [...$('cal').querySelectorAll('button')];
  let t;
  if (ev.key === 'Home') t = bs[0];
  else if (ev.key === 'End') t = bs.at(-1);
  else if (step && ev.target.matches('button')) {
    const want = iso(addDays(parse(dayOfBead(ev.target)), step));
    t = bs.find(b => dayOfBead(b) === want);
  }
  if (!t && !step && ev.key !== 'Home' && ev.key !== 'End') return;
  ev.preventDefault();
  if (t) { rove(t); t.focus(); }
});
$('cal').addEventListener('focusin', ev => { if (ev.target.matches('button')) rove(ev.target); });

/* ---------- going somewhere from a chart, figure or list ---------- */
const SETS = {
  ado: ['Adoration', e => e.adoration], grp: ['With a group', e => e.group],
  led: ['Led a mystery', e => e.led?.length], own: ['On my own', e => !e.adoration && !e.group],
};
const hourLabel = h => `${t12(pad(h) + ':00')}–${t12(pad((h + 1) % 24) + ':00')}`;
function filterFor(key) {
  const [k, ...rest] = key.split(':'), a = rest.join(':');
  switch (k) {
    case 'all': return null;
    case 'led': return ['Mysteries you led', e => e.led?.length];
    case 'nov': return ['Novena days', e => e.devotion];
    case 'm': return [`${M[a]?.[0] || cap(a)} mysteries`, e => (e.mysteries || []).includes(a)];
    case 'tod': return [`${TOD[+a]} rosaries`, e => e.start && tod(e) === +a];
    case 'set': return [SETS[a][0], SETS[a][1]];
    case 'place': return [`At ${cap(a)}`, e => e.place === a];
    case 'town': return [`In ${cityName(a)}`, e => cityOf(e.place) === a];
    case 'mtown': return [`Mass in ${cityName(a)}`, e => e.mass && churchOf(e).c === a];
    case 'church': return [`Mass at ${a}`, e => e.mass && churchOf(e).full === a];
    case 'hour': return [`Begun ${hourLabel(+a)}`, e => e.start && +e.start.slice(0, 2) === +a];
    case 'mass': return [`Mass at ${t12(a)}`, e => e.mass === a];
    case 'fs': { const [f, s] = a.split(',').map(Number); return [`Focus ${f}, stress ${s}`, e => e.focus === f && e.stress === s]; }
    case 'week': { const end = iso(addDays(parse(a), 6)); return [`Week of ${niceShort(a)}`, e => e.date >= a && e.date <= end]; }
    case 'since': return [`Since ${niceShort(a)}`, e => e.date > a];
    case 'dir': return ['To bring to direction', e => e.forDirection];
    default: return undefined;
  }
}
export function go(key) {
  if (key.startsWith('tab:')) return goTab(key.slice(4));
  const f = filterFor(key);
  if (f === undefined) return;
  flt = f && { label: f[0], test: f[1] };
  $('q').value = ''; $('fm').value = '';
  goTab('entries');
  table();
}
function highlight() {
  for (const b of $('cal').querySelectorAll('.bead')) {
    const on = !hl || (hl === 'nov' ? b.classList.contains('nov') : (b.dataset.ms || '').split('|').includes(hl));
    b.classList.toggle('dim', !on);
  }
}
$('fchip-x').addEventListener('click', () => { flt = null; table(); $('q').focus(); });
/* chart marks that are focusable act on Enter and Space */
document.addEventListener('keydown', ev => {
  if ((ev.key === 'Enter' || ev.key === ' ') && ev.target.matches?.('svg [data-go],svg [data-day]')) { ev.preventDefault(); ev.target.dispatchEvent(new MouseEvent('click', { bubbles: true })); }
});

/* ---------- page events ---------- */
document.addEventListener('click', ev => {
  const b = ev.target.closest('[data-id],[data-new],[data-day],[data-go],[data-hl]');
  if (!b || b.closest('dialog')) return;
  if (b.dataset.hl) { hl = hl === b.dataset.hl ? null : b.dataset.hl; render(); return; }
  if (b.dataset.go) return go(b.dataset.go);
  if (b.dataset.day) openDay(b.dataset.day);
  else if (b.dataset.id) open(b.dataset.id); else open(null, b.dataset.new);
});
$('add').addEventListener('click', () => open());
$('q').addEventListener('input', table);
$('fm').addEventListener('change', table);
$('more').addEventListener('click', () => { showAll = true; table(); });
$('copy').addEventListener('click', async () => {
  const txt = list().map(line).join('\n');
  try { await navigator.clipboard.writeText(txt); toast('Log copied'); $('out').hidden = true; }
  catch { $('out').value = txt; $('out').hidden = false; $('out').focus(); $('out').select(); toast('Copy was blocked: select the text below'); }
});

/* theme: auto follows the system; the choice is kept on this device only */
function setTheme(t) {
  if (t) document.documentElement.dataset.theme = t; else delete document.documentElement.dataset.theme;
  document.querySelectorAll('[data-theme-set]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.themeSet === t)));
  try { t ? localStorage.setItem('rosary-theme', t) : localStorage.removeItem('rosary-theme'); } catch { /* storage blocked: applies for this visit */ }
}
setTheme(document.documentElement.dataset.theme || '');
document.querySelector('.foot .seg').addEventListener('click', ev => { const b = ev.target.closest('[data-theme-set]'); if (b) setTheme(b.dataset.themeSet); });

bindToast();
bindMap();
initPray(open);
initIO();
initDay(open, mname);
initTabs();
onTab(name => { if (name === 'calendar') { const cw = $('calwrap'); cw.scrollLeft = cw.scrollWidth; } });
bindDevotions();
bindDiscern();
bindReading();
bindRhythm();
onChange(render);
render();
loadGeo();

/* ---------- database ---------- */
(async () => {
  const s = $('status'), timer = setTimeout(() => s.textContent = 'Still reaching your saved log…', 10000);
  try { st.db = await window.claude?.use?.('db'); } catch { st.db = null; }
  if (!st.db) { clearTimeout(timer); s.textContent = "Your saved log can't be reached in this view. Open it on claude.ai while signed in."; return; }
  st.db.doc('meta/settings').onSnapshot(x => {
    if (!x.exists) return;
    const d = x.data();
    st.settings = { defaults: (d.defaults || []).map(p => ({ ...p })), churches: (d.churches || []).map(c => ({ ...c, aliases: [...(c.aliases || [])] })) };
    changed();
  }, () => {});
  const meta = (path, set) => st.db.doc(path).onSnapshot(x => { set(x.exists ? x.data() : null); changed(); }, () => {});
  meta('meta/reading', d => { st.reading = d ? { ...d } : {}; });
  meta('meta/reading-log', d => { st.readLog = [...(d?.log || [])]; });
  meta('meta/notebook', d => { st.notebook = [...(d?.entries || [])]; });
  meta('meta/reading-notes', d => { st.readNotes = [...(d?.notes || [])]; });
  meta('meta/prefs', d => { st.prefs = { ...(d || {}) }; applyPrefs(); });
  meta('meta/days', d => { st.days = (d?.list || []).map(x => ({ ...x })); });
  meta('meta/direction', d => { st.direction = { meetings: (d?.meetings || []).map(x => ({ ...x })), items: (d?.items || []).map(x => ({ ...x })) }; });
  st.db.doc('meta/devotions').onSnapshot(x => {
    st.devotions = x.exists ? (x.data().list || []).map(d => ({ ...d })) : [];
    changed();
  }, () => {});
  st.db.doc('meta/places').onSnapshot(x => {
    if (!x.exists) return;
    const d = x.data();
    st.places = { map: { ...(d.map || {}) }, cities: { ...(d.cities || {}) }, routes: { ...(d.routes || {}) } };
    changed();
  }, () => {});
  st.db.collection('entries').onSnapshot(snap => {
    clearTimeout(timer); s.textContent = '';
    st.E = {}; snap.docs.forEach(d => st.E[d.id] = d.data()); st.ready = true;
    const pl = [...new Set(Object.values(st.E).map(e => e.place).filter(Boolean))].sort();
    $('places').innerHTML = pl.map(p => `<option value="${esc(p)}">`).join('');
    changed();
  }, x => { clearTimeout(timer); s.textContent = "Couldn't load your log: " + (x?.message || x); });
})();
