// Backup (JSON or CSV download), restore from a JSON backup, and
// import of pasted lines written in the log's one-line format, e.g.
//   9/1: sorrowful, 11:30-45 pm, dorm bedroom, focus 3/5, stress 1/5, mass 8 am

import { $, esc, pad, iso, today, nice, t12, dur, cap, toast } from './util.js';
import { st, list, changed, cityOf, cityName, churchOf } from './state.js';

let downloads = null, preview = [];

/* ---------- parsing one line ---------- */
const AP = s => s && s.toLowerCase().replace(/\./g, '');
function to24(h, m, ap) { h = +h % 12; if (ap === 'pm') h += 12; return `${pad(h)}:${pad(+m || 0)}`; }
/* "6:05-30 pm", "5:50-6:10 pm", "11:58 pm - 12:16 am", "6-9 pm", "2:50-3:57" */
export function parseRange(s) {
  const m = s.match(/(\d{1,2})(?::(\d{2}))?\s*([ap]\.?m\.?)?\s*[-–]\s*(\d{1,2})(?::(\d{2}))?\s*([ap]\.?m\.?)?/i);
  if (!m) return null;
  let [, h1, m1, a1, h2, m2, a2] = m, warn = '';
  a1 = AP(a1); a2 = AP(a2);
  if (m1 != null && m2 == null) {           // "6:05-30": the second number is minutes
    if (+h2 >= +m1) { m2 = h2; h2 = h1; } else { m2 = h2; h2 = String(+h1 + 1); }
  }
  if (!a1 && !a2) { a1 = a2 = +h1 >= 1 && +h1 <= 7 ? 'pm' : 'am'; warn = 'No am or pm: guessed ' + a2; }
  a2 ||= a1;
  if (!a1) a1 = +h1 > +h2 && +h1 !== 12 && a2 === 'pm' ? 'am' : a2;
  if (!a1) a1 = a2;
  if (+h1 === 11 && +h2 === 12 && !m[3]) a1 = a2 === 'am' ? 'pm' : 'am'; // 11:58-12:16 am crosses midnight
  return { start: to24(h1, m1, a1), end: to24(h2, m2, a2), warn };
}
function parseMass(s) {
  if (!s || /^n\/?a$/i.test(s.trim())) return { mass: null, massPlace: '' };
  const m = s.match(/^(\d{1,2})(?::(\d{2}))?\s*([ap]\.?m\.?)\s*(?:\((.*)\))?/i);
  if (!m) return { mass: null, massPlace: '', warn: `Couldn't read Mass “${s}”` };
  return { mass: to24(m[1], m[2], AP(m[3])), massPlace: (m[4] || '').trim() };
}
const splitTop = s => { const out = []; let d = 0, cur = ''; for (const c of s) { if (c === '(') d++; if (c === ')') d--; if (c === ',' && d === 0) { out.push(cur.trim()); cur = ''; } else cur += c; } out.push(cur.trim()); return out; };

export function parseLine(raw, year) {
  const line = raw.trim();
  const head = line.match(/^(\d{1,2})\/(\d{1,2})(?:\/(\d{2,4}))?\s*(?:\(\d+\))?\s*:\s*(.*)$/);
  if (!head) return null; // section headers and blank lines are skipped
  const [, mo, da, yy, rest] = head;
  let y = yy ? (+yy < 100 ? 2000 + +yy : +yy) : year;
  const date = `${y}-${pad(mo)}-${pad(da)}`;
  const warns = [];
  const mm = rest.match(/^([a-z][a-z0-9 ]*?)\s*[,:]\s*(.*)$/i);
  if (!mm) return { date, error: "Couldn't find the mysteries", raw: line };
  const mr = mm[1].toLowerCase().trim();
  let mysteries, rounds = 1;
  if (/^all\b/.test(mr)) { mysteries = ['joyful', 'sorrowful', 'glorious', 'luminous']; const x = mr.match(/x\s*(\d)/); if (x) rounds = +x[1]; }
  else if (mr.includes('seven sorrows')) mysteries = ['seven sorrows'];
  else mysteries = mr.split(/\s+/).filter(w => ['joyful', 'sorrowful', 'glorious', 'luminous'].includes(w));
  const x2 = rest.match(/^all\s*x\s*(\d)/i); if (x2) rounds = +x2[1];
  if (!mysteries.length) return { date, error: `Unknown mysteries “${mm[1]}”`, raw: line };
  const parts = splitTop(mm[2]);
  const r = parseRange(parts[0] || '');
  if (!r) return { date, error: "Couldn't read the time", raw: line };
  if (r.warn) warns.push(r.warn);
  const afterMidnight = /leading into|after midnight/i.test(parts[0]);
  const pl = (parts[1] || '').match(/^([^(]*)(?:\((.*)\))?/);
  const place = pl[1].trim(), paren = (pl[2] || '').toLowerCase();
  const adoration = /adoration/.test(paren), group = /group/.test(paren);
  const led = /led/.test(paren) ? [...paren.split('led')[1].matchAll(/(\d)(?:st|nd|rd|th)/g)].map(x => +x[1]) : [];
  const note = paren && !adoration && !group && !led.length ? (pl[2] || '').trim() : '';
  const focus = +(rest.match(/focus\s*(\d)/i)?.[1] || 0), stress = +(rest.match(/stress\s*(\d)/i)?.[1] || 0);
  if (!focus || !stress) warns.push('Focus or stress missing');
  const ms = parts.find(p => /^mass\b/i.test(p));
  const mass = parseMass(ms ? ms.replace(/^mass\s*/i, '') : 'n/a');
  if (mass.warn) warns.push(mass.warn);
  const cm = rest.match(/last confession\s*(\d{1,2})\/(\d{1,2})(?:\s*\(([^)]*)\))?/i);
  const confession = cm ? { date: `${y}-${pad(cm[1])}-${pad(cm[2])}`, priest: (cm[3] || '').trim() } : null;
  return {
    date, raw: line, warns,
    entry: { date, mysteries, rounds, start: r.start, end: r.end, afterMidnight, place, adoration, group, led, focus: focus || 3, stress: stress || 1,
      mass: mass.mass, massPlace: mass.massPlace, note, confession: confession && confession.date === date ? confession : null, created: new Date().toISOString() },
  };
}

/* ---------- backup ---------- */
const csvCell = v => { const s = v == null ? '' : String(v); return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s; };
function csv() {
  const cols = ['date', 'mysteries', 'rounds', 'start', 'end', 'minutes', 'after midnight', 'place', 'town', 'adoration', 'group', 'led', 'focus', 'stress', 'mass', 'mass church', 'mass place as typed', 'confession', 'confessor', 'note'];
  const rows = list().map(e => [e.date, (e.mysteries || []).join(' '), e.rounds || 1, e.start, e.end, dur(e), e.afterMidnight ? 'yes' : '', e.place, cityName(cityOf(e.place)), e.adoration ? 'yes' : '', e.group ? 'yes' : '', (e.led || []).join(' '), e.focus, e.stress, e.mass || '', e.mass ? churchOf(e).n : '', e.massPlace, e.confession ? 'yes' : '', e.confession?.priest || '', e.note]);
  return [cols, ...rows].map(r => r.map(csvCell).join(',')).join('\n') + '\n';
}
function backup() {
  const entries = {};
  for (const e of list()) { const { id, ...d } = e; entries[id] = d; }
  return JSON.stringify({ app: 'rosary-log', version: 1, exported: new Date().toISOString(), entries, places: st.places, settings: st.settings, devotions: st.devotions, direction: st.direction, days: st.days, prefs: st.prefs, reading: st.reading, readLog: st.readLog, readNotes: st.readNotes, notebook: st.notebook }, null, 1);
}
async function save(filename, data) {
  if (!downloads) { toast('Downloads aren’t available in this view'); return; }
  try { await downloads.save({ filename, data }); toast('Saved ' + filename); }
  catch (x) {
    const c = x?.code;
    if (c === 'declined') return;
    if (c === 'host_unavailable') toast('This app can’t save files: open the log in a browser to download it');
    else if (c === 'rate_limited') toast('A save is already waiting for you');
    else toast('Couldn’t save the file');
  }
}

/* ---------- import dialog ---------- */
function openImport() {
  preview = []; $('imp-txt').value = ''; $('imp-year').value = new Date().getFullYear(); $('imp-file').value = '';
  $('imp-prev').innerHTML = ''; $('imp-go').disabled = true; $('imp-go').textContent = 'Add entries';
  $('imp').showModal();
}
function existsLike(e) { return list().some(x => x.date === e.date && x.start === e.start); }
function showPreview() {
  const ok = preview.filter(p => p.entry && !p.dup);
  $('imp-prev').innerHTML = preview.length ? `<p class="mut">${ok.length} to add${preview.some(p => p.dup) ? `, ${preview.filter(p => p.dup).length} already logged` : ''}${preview.some(p => p.error) ? `, ${preview.filter(p => p.error).length} couldn't be read` : ''}.</p>
    <div class="scroll"><table class="imp-t"><thead><tr><th>Date</th><th>Mysteries</th><th>Time</th><th>Place</th><th>F/S</th><th>Mass</th><th></th></tr></thead><tbody>${preview.map(p => p.error
      ? `<tr class="bad"><td>${esc(p.date || '')}</td><td colspan="6">${esc(p.error)}: <span class="mut">${esc(p.raw)}</span></td></tr>`
      : `<tr class="${p.dup ? 'dup' : ''}"><td>${esc(nice(p.entry.date))}</td><td>${esc(p.entry.mysteries.map(cap).join(', '))}${p.entry.rounds > 1 ? ' ×' + p.entry.rounds : ''}</td><td>${esc(t12(p.entry.start))}–${esc(t12(p.entry.end))}</td><td>${esc(cap(p.entry.place))}</td><td>${p.entry.focus}/${p.entry.stress}</td><td>${p.entry.mass ? esc(t12(p.entry.mass)) : '—'}</td><td>${p.dup ? 'already logged' : esc((p.warns || []).join('; '))}</td></tr>`).join('')}</tbody></table></div>` : '';
  $('imp-go').disabled = !ok.length;
  $('imp-go').textContent = ok.length ? `Add ${ok.length} entr${ok.length === 1 ? 'y' : 'ies'}` : 'Add entries';
}
function parseText() {
  const y = +$('imp-year').value || new Date().getFullYear();
  preview = $('imp-txt').value.split(/\r?\n/).map(l => parseLine(l, y)).filter(Boolean).map(p => ({ ...p, dup: p.entry ? existsLike(p.entry) : false }));
  showPreview();
}
async function readFile(f) {
  try {
    const j = JSON.parse(await f.text());
    if (j.app !== 'rosary-log' || typeof j.entries !== 'object') throw new Error('not a backup');
    preview = Object.entries(j.entries).map(([id, e]) => ({ id, entry: e, dup: !!st.E[id] || existsLike(e), warns: [] }));
    preview.meta = { places: j.places, settings: j.settings, devotions: j.devotions, direction: j.direction, days: j.days, prefs: j.prefs, reading: j.reading, readLog: j.readLog, readNotes: j.readNotes, notebook: j.notebook };
    showPreview();
  } catch { $('imp-prev').innerHTML = '<p class="bad">That file isn’t a Rosary log backup.</p>'; preview = []; $('imp-go').disabled = true; }
}
async function commit() {
  if (!st.db) { toast("Saving isn't available in this view"); return; }
  const add = preview.filter(p => p.entry && !p.dup), ids = [];
  $('imp-go').disabled = true;
  try {
    for (const [i, p] of add.entries()) {
      const id = p.id || `${p.entry.date}-${Date.now().toString(36)}${i}`;
      await st.db.doc('entries/' + id).set(p.entry); st.E[id] = p.entry; ids.push(id);
      $('imp-go').textContent = `Adding ${i + 1} of ${add.length}…`;
    }
    // a backup restores places and churches only when there are none yet
    const m = preview.meta;
    if (m?.places && !Object.keys(st.places.cities || {}).length) { st.places = m.places; await st.db.doc('meta/places').set(m.places); }
    if (m?.settings && !(st.settings.churches || []).length) { st.settings = m.settings; await st.db.doc('meta/settings').set(m.settings); }
    if (m?.direction && !(st.direction?.meetings?.length || st.direction?.items?.length)) { st.direction = m.direction; await st.db.doc('meta/direction').set(m.direction); }
    if (m?.days?.length && !(st.days || []).length) { st.days = m.days; await st.db.doc('meta/days').set({ list: m.days }); }
    if (m?.prefs && !Object.keys(st.prefs || {}).length) { st.prefs = m.prefs; await st.db.doc('meta/prefs').set(m.prefs); }
    if (m?.reading && !Object.keys(st.reading || {}).length) { st.reading = m.reading; await st.db.doc('meta/reading').set(m.reading); }
    if (m?.readLog?.length && !(st.readLog || []).length) { st.readLog = m.readLog; await st.db.doc('meta/reading-log').set({ log: m.readLog }); }
    if (m?.readNotes?.length && !(st.readNotes || []).length) { st.readNotes = m.readNotes; await st.db.doc('meta/reading-notes').set({ notes: m.readNotes }); }
    if (m?.notebook?.length && !(st.notebook || []).length) { st.notebook = m.notebook; await st.db.doc('meta/notebook').set({ entries: m.notebook }); }
    if (m?.devotions?.length && !(st.devotions || []).length) { st.devotions = m.devotions; await st.db.doc('meta/devotions').set({ list: m.devotions }); }
    $('imp').close(); changed();
    toast(`Added ${ids.length} entr${ids.length === 1 ? 'y' : 'ies'}`, async () => {
      for (const id of ids) { await st.db.doc('entries/' + id).delete(); delete st.E[id]; }
      changed(); toast('Import undone');
    });
  } catch (x) { toast(`Stopped after ${ids.length}: ${x?.message || x}`); changed(); showPreview(); }
}

export function initIO() {
  (async () => {
    try { downloads = await window.claude?.use?.('downloads'); } catch { downloads = null; }
    $('dl-json').hidden = $('dl-csv').hidden = !downloads;
  })();
  $('dl-json').addEventListener('click', () => save(`rosary-log-${today()}.json`, backup()));
  $('dl-csv').addEventListener('click', () => save(`rosary-log-${today()}.csv`, csv()));
  $('imp-open').addEventListener('click', openImport);
  $('imp-txt').addEventListener('input', parseText);
  $('imp-year').addEventListener('input', parseText);
  $('imp-file').addEventListener('change', () => { const f = $('imp-file').files[0]; if (f) readFile(f); });
  $('imp-go').addEventListener('click', commit);
  $('imp-cancel').addEventListener('click', () => $('imp').close());
}
