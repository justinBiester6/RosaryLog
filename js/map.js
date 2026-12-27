// "Where you've prayed": a drawn map of towns, the place → town editor,
// the church list and the usual-church periods.

import { $, esc, cap, avg, f1, iso, nice, toast } from './util.js';
import { st, list, cities, routes, cityOf, cityName, churches, periods, churchOf, defaultFor, changed } from './state.js';

let GEO = null, mode = 'r', selC = null, picking = false;

export async function loadGeo() {
  try { GEO = await (await fetch('data/states.json')).json(); renderMap(); } catch { /* map still shows towns */ }
}

async function saveDoc(path, data, what) {
  if (!st.db) { toast("Saving isn't available in this view"); return false; }
  try { await st.db.doc(path).set(data); return true; }
  catch (x) { toast(`Couldn't save ${what}: ${x?.message || x}`); return false; }
}
const saveP = () => saveDoc('meta/places', st.places, 'place');
const saveS = () => saveDoc('meta/settings', st.settings, 'setting');

/* ---------- map ---------- */
export function renderMap() {
  const L = list(), C = cities(), R = routes(), svg = $('map'), g = {};
  let none = 0;
  for (const e of L) {
    let c, k, go, f = e.focus;
    if (mode === 'r') { c = cityOf(e.place); k = e.place ? cap(e.place) : ''; go = 'place:' + (e.place || ''); }
    else { if (!e.mass) continue; const ch = churchOf(e); c = ch.c; k = ch.full; go = 'church:' + ch.full; f = null; }
    if (!c || !(c in C || (c.startsWith('route:') && R[c.slice(6)]))) { none++; continue; }
    const x = g[c] ??= { n: 0, items: {} }; x.n++;
    const it = x.items[k] ??= { n: 0, f: [], go }; it.n++; if (f) it.f.push(f);
  }
  const pts = Object.keys(g).filter(c => !c.startsWith('route:')).map(c => ({ c, ...C[c], n: g[c].n }));
  const rts = Object.keys(g).filter(c => c.startsWith('route:')).map(c => ({ c, ...R[c.slice(6)], n: g[c].n }));
  const xs = pts.map(p => p.x), ys = pts.map(p => p.y);
  for (const r of rts) { xs.push(r.from[0], r.to[0]); ys.push(r.from[1], r.to[1]); }
  let vb;
  if (!xs.length) vb = [20, 20, 935, 570];
  else {
    const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
    let w = Math.max(x1 - x0, 120) * 1.5 + 80, h = Math.max(y1 - y0, 80) * 1.3 + 60;
    if (w / h < 1.4) w = h * 1.4; else h = Math.max(h, w / 1.9);
    vb = [(x0 + x1) / 2 - w / 2, (y0 + y1) / 2 - h / 2, w, h];
  }
  svg.setAttribute('viewBox', vb.join(' '));
  const w = vb[2], u = w / 100, fs = Math.max(u * 2.2, w / (svg.clientWidth || 700) * 13);
  let o = GEO ? GEO.states.map(s => `<path class="st" stroke-width="${u * .12}" d="${s.d}"><title>${esc(s.n)}</title></path>`).join('') : '';
  for (const r of rts) {
    const [a, b] = [r.from, r.to], mx = (a[0] + b[0]) / 2, my = Math.min(a[1], b[1]) - u * 14;
    o += `<path class="fl" stroke-width="${u * .45}" stroke-dasharray="${u * 1.4} ${u * 1.2}" d="M${a} Q${mx},${my} ${b}"><title>${esc(r.name)}: ${r.n}</title></path><text x="${mx}" y="${my + u * 5}" font-size="${fs * .85}" stroke-width="${fs * .28}" text-anchor="middle">${esc(r.label || 'Travel')} ×${r.n}</text>`;
  }
  o += pts.sort((a, b) => b.n - a.n).map(p => {
    const r = u * (.9 + Math.sqrt(p.n) * .24), dx = p.a === 'end' ? -(r + u * 1.2) : r + u * 1.2;
    return `<circle class="pt${selC === p.c ? ' on' : ''}" data-c="${esc(p.c)}" cx="${p.x}" cy="${p.y}" r="${r}" stroke-width="${u * .25}" tabindex="0" role="button" aria-label="${esc(p.name)}: ${p.n}"><title>${esc(p.name)}: ${p.n}</title></circle><text x="${p.x + dx}" y="${p.y + fs * .35}" font-size="${fs}" stroke-width="${fs * .28}" text-anchor="${p.a === 'end' ? 'end' : 'start'}">${esc(p.name.replace(/,.*/, ''))} ${p.n}</text>`;
  }).join('');
  if (picking) o += `<rect x="${vb[0]}" y="${vb[1]}" width="${vb[2]}" height="${vb[3]}" fill="transparent"/>`;
  svg.innerHTML = o;

  const rows = Object.entries(g).sort((a, b) => b[1].n - a[1].n);
  $('mlist').innerHTML = rows.map(([c, x]) => `<div class="city${selC === c ? ' on' : ''}"><button type="button" data-city="${esc(c)}" aria-expanded="${selC === c || rows.length <= 4 || c === rows[0][0]}"><span>${esc(cityName(c))}</span><b>${x.n}</b></button>${selC === c || rows.length <= 4 || c === rows[0][0] ? `<ul>${Object.entries(x.items).sort((a, b) => b[1].n - a[1].n).map(([k, it]) => `<li><button type="button" class="pl" data-go="${esc(it.go)}"><span>${esc(k || 'No place recorded')}</span><span>${it.n}×${it.f.length ? ` · focus ${f1(avg(it.f))}` : ''}</span></button></li>`).join('')}<li><button type="button" class="lk" data-go="${mode === 'r' ? 'town' : 'mtown'}:${esc(c)}">All ${x.n}${mode === 'r' ? '' : ' Masses'} in ${esc(cityName(c))}</button></li></ul>` : ''}</div>`).join('')
    + (none ? `<p class="mut" style="margin-top:10px">${none} ${mode === 'r' ? 'not on the map yet. Set their towns under Place locations.' : 'at a church not on the map. Add it under Churches.'}</p>` : '')
    + (!rows.length && !none ? `<p class="mut">Nothing logged yet.</p>` : '');
  const nc = pts.length, np = new Set(L.map(e => e.place).filter(Boolean)).size, masses = L.filter(e => e.mass);
  $('mapsub').textContent = mode === 'r'
    ? `${L.length} rosaries in ${nc} town${nc === 1 ? '' : 's'} and ${np} place${np === 1 ? '' : 's'}${rts.length ? ', plus some while travelling' : ''}. Tap a town to see its places.`
    : `${masses.length} Masses at ${new Set(masses.map(e => churchOf(e).n)).size} churches. Mass with no church noted counts as your usual church on that date.`;
  renderPlaceRows();
  renderChurches();
}

/* ---------- place → town editor, with rename ---------- */
function townOptions(v) {
  return `<option value="">Not on the map</option>`
    + Object.entries(cities()).sort((a, b) => a[1].name.localeCompare(b[1].name)).map(([id, c]) => `<option value="${esc(id)}"${v === id ? ' selected' : ''}>${esc(c.name)}</option>`).join('')
    + Object.entries(routes()).map(([id, r]) => `<option value="route:${esc(id)}"${v === 'route:' + id ? ' selected' : ''}>${esc(r.name)}</option>`).join('');
}
function renderPlaceRows() {
  if ($('pedit').contains(document.activeElement)) return;
  const n = {};
  list().forEach(e => { if (e.place) n[e.place] = (n[e.place] || 0) + 1; });
  $('prows').innerHTML = Object.keys(n).sort((a, b) => a.localeCompare(b)).map(pl => `<div class="prow">
    <input value="${esc(pl)}" data-old="${esc(pl)}" aria-label="Rename ${esc(pl)}" title="Edit to rename this place in every entry">
    <span class="mut">${n[pl]}×</span>
    <select data-pl="${esc(pl)}" aria-label="Town for ${esc(pl)}">${townOptions(cityOf(pl) || '')}</select></div>`).join('')
    || '<p class="mut">Places appear here once you log them.</p>';
}

async function renamePlace(from, to) {
  const hits = list().filter(e => e.place === from);
  if (!st.db || !hits.length || from === to) return;
  const merge = list().some(e => e.place === to);
  try {
    for (const e of hits) { const { id, ...d } = e; d.place = to; await st.db.doc('entries/' + id).set(d); st.E[id] = d; }
    if (!(to in st.places.map) && from in st.places.map) st.places.map[to] = st.places.map[from];
    delete st.places.map[from];
    await saveP();
    changed();
    toast(`${merge ? 'Merged into' : 'Renamed to'} “${to}” in ${hits.length} entr${hits.length === 1 ? 'y' : 'ies'}`, () => renameBack(hits, from));
  } catch (x) { toast("Couldn't rename: " + (x?.message || x)); }
}
async function renameBack(hits, from) {
  try {
    for (const e of hits) { const { id, ...d } = e; await st.db.doc('entries/' + id).set(d); st.E[id] = d; }
    changed(); toast('Rename undone');
  } catch { toast("Couldn't undo"); }
}

/* ---------- churches ---------- */
function renderChurches() {
  if ($('chedit').contains(document.activeElement)) return;
  const used = {};
  list().forEach(e => { if (e.mass) { const c = churchOf(e); used[c.n] = (used[c.n] || 0) + 1; } });
  const known = new Set(churches().map(c => c.n));
  const unknown = Object.keys(used).filter(n => !known.has(n) && n !== 'Church not noted');
  $('chlist').innerHTML = churches().map((c, i) => `<div class="prow">
      <span><b>${esc(c.n)}</b>${c.full && c.full !== c.n ? `<br><small class="mut">${esc(c.full)}</small>` : ''}</span>
      <span class="mut">${used[c.n] || 0}×</span>
      <span class="pair"><select data-ch="${i}" aria-label="Town for ${esc(c.n)}">${townOptions(c.c || '')}</select><button class="ed" type="button" data-chdel="${i}" aria-label="Remove ${esc(c.n)}">Remove</button></span></div>`).join('')
    + unknown.map(n => `<div class="prow"><span>${esc(n)} <small class="mut">not in your list</small></span><span class="mut">${used[n]}×</span><button class="ed" type="button" data-chadd="${esc(n)}">Add to list</button></div>`).join('')
    || '<p class="mut">No churches yet.</p>';
  const names = [...new Set([...churches().map(c => c.n), ...periods().map(x => x.church)])];
  $('churches').innerHTML = names.map(n => `<option value="${esc(n)}">`).join('');
  renderPeriods();
}
function addChurch(name, town) {
  name = name.trim(); if (!name) return;
  if (churches().some(c => c.n.toLowerCase() === name.toLowerCase())) { toast('That church is already listed'); return; }
  st.settings = { ...st.settings, churches: [...churches(), { n: name, full: name, c: town || null, aliases: [name.toLowerCase()] }] };
  saveS(); changed();
}

/* ---------- usual church over time ---------- */
function renderPeriods() {
  const ps = periods();
  $('cdlist').innerHTML = ps.map((x, i) => `<div class="per"><span>${x.from ? `From ${esc(nice(x.from))}` : 'From the start'}: <b>${esc(x.church)}</b></span>${ps.length > 1 ? `<button class="ed" type="button" data-rmfrom="${esc(x.from)}">Remove</button>` : ''}</div>`).join('')
    || '<p class="mut">No usual church set: a Mass logged without a church is counted as “church not noted”.</p>';
  if (!$('cd-from').value) $('cd-from').value = iso(new Date());
}
export function usualChurchFor(d) { return defaultFor(d); }

/* ---------- events ---------- */
export function bindMap() {
  const setMode = m => { mode = m; selC = null; $('mv-r').setAttribute('aria-pressed', m === 'r'); $('mv-m').setAttribute('aria-pressed', m === 'm'); renderMap(); };
  $('mv-r').addEventListener('click', () => setMode('r'));
  $('mv-m').addEventListener('click', () => setMode('m'));
  $('mlist').addEventListener('click', ev => { const b = ev.target.closest('[data-city]'); if (b) { selC = selC === b.dataset.city ? null : b.dataset.city; renderMap(); } });
  const pickTown = ev => { const c = ev.target.closest('[data-c]'); if (c) { selC = selC === c.dataset.c ? null : c.dataset.c; renderMap(); } };
  $('map').addEventListener('keydown', ev => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); pickTown(ev); } });
  $('map').addEventListener('click', ev => {
    const svg = $('map');
    if (picking) {
      const pt = svg.createSVGPoint(); pt.x = ev.clientX; pt.y = ev.clientY;
      const q = pt.matrixTransform(svg.getScreenCTM().inverse());
      const id = 'c' + Date.now().toString(36);
      st.places = { ...st.places, cities: { ...cities(), [id]: { name: $('c-name').value.trim(), x: +q.x.toFixed(1), y: +q.y.toFixed(1), a: 'start' } } };
      picking = false; $('pick').hidden = true; svg.classList.remove('picking'); $('c-name').value = '';
      saveP(); changed(); toast('Town added. Choose it for a place below.');
      return;
    }
    pickTown(ev);
  });
  $('c-add').addEventListener('click', () => {
    if (!$('c-name').value.trim()) { toast('Type the town name first'); $('c-name').focus(); return; }
    picking = true; $('pick').hidden = false; $('map').classList.add('picking'); renderMap();
    $('map').scrollIntoView({ block: 'center' });
  });
  $('prows').addEventListener('change', ev => {
    const s = ev.target.closest('select[data-pl]');
    if (s) { st.places = { ...st.places, map: { ...st.places.map, [s.dataset.pl]: s.value } }; saveP(); changed(); return; }
    const i = ev.target.closest('input[data-old]');
    if (i) { const to = i.value.trim(); if (to && to !== i.dataset.old) renamePlace(i.dataset.old, to); else i.value = i.dataset.old; }
  });
  $('chlist').addEventListener('change', ev => {
    const s = ev.target.closest('select[data-ch]'); if (!s) return;
    const cs = churches().map((c, i) => i === +s.dataset.ch ? { ...c, c: s.value || null } : c);
    st.settings = { ...st.settings, churches: cs }; saveS(); changed();
  });
  $('chlist').addEventListener('click', ev => {
    const d = ev.target.closest('[data-chdel]');
    if (d) {
      const old = st.settings, c = churches()[+d.dataset.chdel];
      st.settings = { ...old, churches: churches().filter((_, i) => i !== +d.dataset.chdel) }; saveS(); changed();
      toast(`Removed ${c.n}`, () => { st.settings = old; saveS(); changed(); });
    }
    const a = ev.target.closest('[data-chadd]'); if (a) addChurch(a.dataset.chadd, '');
  });
  $('ch-add').addEventListener('click', () => {
    if (!$('ch-name').value.trim()) { toast('Type the church name'); $('ch-name').focus(); return; }
    addChurch($('ch-name').value, $('ch-town').value); $('ch-name').value = '';
  });
  $('cd-save').addEventListener('click', () => {
    const name = $('cd-name').value.trim(), from = $('cd-from').value;
    if (!name) { toast('Type or choose a church'); $('cd-name').focus(); return; }
    const old = st.settings;
    let defaults;
    if ($('cd-all').checked) defaults = [{ from: '', church: name }];
    else { if (!from) { toast('Pick a starting date'); return; } defaults = [...(old.defaults || []).filter(x => x.from !== from), { from: periods().length ? from : '', church: name }]; }
    st.settings = { ...old, defaults };
    $('cd-name').value = ''; $('cd-all').checked = false;
    saveS(); changed();
    toast(`Usual church: ${name}`, () => { st.settings = old; saveS(); changed(); });
  });
  $('cdlist').addEventListener('click', ev => {
    const b = ev.target.closest('[data-rmfrom]'); if (!b) return;
    const old = st.settings;
    st.settings = { ...old, defaults: (old.defaults || []).filter(x => x.from !== b.dataset.rmfrom) };
    saveS(); changed();
    toast('Removed', () => { st.settings = old; saveS(); changed(); });
  });
  // town list for the "add church" form
  $('chedit').addEventListener('toggle', () => { $('ch-town').innerHTML = townOptions(''); });
}
