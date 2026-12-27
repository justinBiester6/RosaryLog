// Guided prayer: a drawn rosary you advance bead by bead, with the
// mysteries, Scripture and fruits, timed, then handed to the log form.

import { $, iso, addDays, hm, M, ORDER, mcolor, suggest } from './util.js';
import { feast } from './feasts.js';
import { PRAYERS, MYSTERIES, ORDINAL } from './prayers.js';
import { st } from './state.js';
import { savePrefs } from './discern.js';

const KEY = 'rosary-pray';
const VB = { w: 400, h: 560 };
let openLog = () => {};
let run = null;      // { sets, opts, intention, startedAt, step, led: {} }
let steps = [];
let layoutFor = null, beadEls = {}, tick = null;

/* ---------- geometry ---------- */
function groupsOf(set) { return set === 'seven sorrows' ? { g: 7, n: 7 } : { g: 5, n: 10 }; }
function layout(set) {
  const { g, n } = groupsOf(set), cx = 200, cy = 196, R = 162, beads = [];
  const seq = [];
  for (let d = 0; d < g; d++) {
    if (d) seq.push({ id: 'G' + d, k: 'large', w: 1.9 });
    for (let i = 0; i < n; i++) seq.push({ id: `S${d}_${i}`, k: 'small', w: 1 });
  }
  const gap = 2.6, T = seq.reduce((s, b) => s + b.w, 0) + gap * 2;
  let acc = gap;
  for (const b of seq) {
    const a = Math.PI / 2 + (acc + b.w / 2) / T * Math.PI * 2;
    beads.push({ ...b, x: cx + R * Math.cos(a), y: cy + R * Math.sin(a) });
    acc += b.w;
  }
  const my = cy + R;
  beads.push({ id: 'medal', k: 'medal', x: cx, y: my });
  beads.push({ id: 'L1', k: 'large', x: cx, y: my + 34 });
  beads.push({ id: 'p2', k: 'small', x: cx, y: my + 60 }, { id: 'p1', k: 'small', x: cx, y: my + 80 }, { id: 'p0', k: 'small', x: cx, y: my + 100 });
  beads.push({ id: 'L0', k: 'large', x: cx, y: my + 128 });
  beads.push({ id: 'cross', k: 'cross', x: cx, y: my + 174 });
  return { beads, cx, cy, R, my };
}

function drawRosary(set) {
  const L = layout(set), svg = $('p-svg');
  const r = { small: 7, large: 10.5 };
  let o = `<defs><radialGradient id="p-shine" cx="35%" cy="30%" r="70%"><stop offset="0" stop-color="#fff" stop-opacity=".75"/><stop offset=".45" stop-color="#fff" stop-opacity="0"/></radialGradient></defs>`;
  o += `<circle cx="${L.cx}" cy="${L.cy}" r="${L.R}" class="p-chain"/><line x1="${L.cx}" y1="${L.my}" x2="${L.cx}" y2="${L.my + 150}" class="p-chain"/>`;
  for (const b of L.beads) {
    if (b.k === 'medal') o += `<g class="p-b" data-b="medal"><ellipse cx="${b.x}" cy="${b.y}" rx="12" ry="15" class="p-fill"/><ellipse cx="${b.x}" cy="${b.y}" rx="7" ry="9" class="p-in"/></g>`;
    else if (b.k === 'cross') o += `<g class="p-b" data-b="cross"><path class="p-fill p-cross" d="M${b.x - 5},${b.y - 34}h10v16h14v10h-14v40h-10v-40h-14v-10h14z"/></g>`;
    else o += `<g class="p-b" data-b="${b.id}"><circle cx="${b.x.toFixed(1)}" cy="${b.y.toFixed(1)}" r="${r[b.k]}" class="p-fill"/><circle cx="${b.x.toFixed(1)}" cy="${b.y.toFixed(1)}" r="${r[b.k]}" fill="url(#p-shine)" pointer-events="none"/></g>`;
  }
  svg.innerHTML = o;
  beadEls = {};
  svg.querySelectorAll('[data-b]').forEach(e => beadEls[e.dataset.b] = e);
  layoutFor = set;
}

/* ---------- the sequence of prayers ---------- */
function build(sets, opts) {
  const S = [];
  const push = (p, bead, si, extra = {}) => S.push({ p, bead, si, ...extra });
  push('sign', 'cross', 0);
  sets.forEach((set, si) => {
    const sorrows = set === 'seven sorrows', { n } = groupsOf(set);
    if (si === 0 && !sorrows && opts.dominican) {
      push('domOpen', 'L0', 0);
      push('glory', 'L1', 0);
    } else if (si === 0 && !sorrows) {
      push('creed', 'cross', 0);
      push('our', 'L0', 0);
      ['faith', 'hope', 'charity'].forEach((v, i) => push('hail', 'p' + i, 0, { count: i + 1, of: 3, why: `For an increase of ${v}` }));
      push('glory', 'L1', 0);
    }
    MYSTERIES[set].forEach((m, d) => {
      const big = d === 0 ? 'L1' : 'G' + d;
      push('announce', big, si, { set, d });
      push('our', big, si, { set, d });
      for (let k = 0; k < n; k++) push('hail', `S${d}_${k}`, si, { set, d, count: k + 1, of: n });
      if (!sorrows) {
        push('glory', `S${d}_${n - 1}`, si, { set, d });
        if (opts.fatima) push('fatima', `S${d}_${n - 1}`, si, { set, d });
      }
    });
  });
  const last = sets.length - 1;
  if (sets[last] === 'seven sorrows') {
    ['p2', 'p1', 'p0'].forEach((b, i) => push('hail', b, last, { count: i + 1, of: 3, why: "In honour of Our Lady's tears" }));
    push('sorrowsClose', 'medal', last);
  } else if (opts.closing) {
    push('queen', 'medal', last);
    push('final', 'medal', last);
  }
  push('sign', 'cross', last, { end: true });
  return S;
}

/* ---------- render ---------- */
const setName = s => M[s][0] + (s === 'seven sorrows' ? '' : ' mysteries');
function show() {
  const done = run.step >= steps.length;
  $('p-setup').hidden = true;
  $('p-run').hidden = done;
  $('p-end').hidden = !done;
  if (done) return finish();
  const s = steps[run.step], set = run.sets[s.si];
  if (layoutFor !== set) drawRosary(set);
  // bead states
  const visited = new Set();
  for (let j = 0; j < run.step; j++) if (steps[j].si === s.si || /^(cross|L0|p\d|L1)$/.test(steps[j].bead)) visited.add(steps[j].bead);
  for (const [id, el] of Object.entries(beadEls)) {
    el.classList.toggle('done', visited.has(id) && id !== s.bead);
    el.classList.toggle('cur', id === s.bead);
  }
  $('p-svg').style.setProperty('--pc', mcolor(set));

  const m = s.set != null ? MYSTERIES[s.set][s.d] : null;
  const where = m ? `${ORDINAL[s.d]} ${set === 'seven sorrows' ? 'sorrow' : M[set][0] + ' mystery'}` : run.sets.length > 1 ? run.sets.map(x => M[x][0]).join(', ') : setName(set);
  $('p-where').textContent = where;
  const pr = PRAYERS[s.p];
  if (s.p === 'announce') {
    $('p-title').textContent = m[0];
    $('p-sub').textContent = [m[1], m[2] && `Fruit: ${m[2].toLowerCase()}`].filter(Boolean).join(' · ');
    $('p-text').textContent = run.intention ? `Your intention: ${run.intention}` : 'Pause to picture the mystery before you begin.';
    $('p-text').hidden = false;
    $('p-lead').hidden = false;
    $('p-led').checked = !!run.led[`${s.si}:${s.d}`];
  } else {
    $('p-title').textContent = pr.name + (s.count ? ` · ${s.count} of ${s.of}` : '');
    $('p-sub').textContent = s.why || (m ? m[0] : s.end ? 'Amen.' : '');
    $('p-text').textContent = pr.text;
    $('p-text').hidden = !run.opts.words;
    $('p-lead').hidden = true;
  }
  $('p-next').textContent = run.step === steps.length - 1 ? 'Amen' : 'Next';
  $('p-back').disabled = run.step === 0;
  $('p-bar').style.width = `${run.step / steps.length * 100}%`;
  $('p-count').textContent = `${run.step + 1} of ${steps.length}`;
  save();
}
function clock() {
  if (!run) return;
  const s = Math.max(0, Math.round((Date.now() - run.startedAt) / 1000));
  $('p-time').textContent = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}
function finish() {
  clearInterval(tick); tick = null;
  const min = Math.max(1, Math.round(((run.endedAt ??= Date.now()) - run.startedAt) / 6e4));
  $('p-endtxt').textContent = `${run.sets.map(setName).join(', ')} · ${min} minute${min === 1 ? '' : 's'}`;
  save();
}

/* ---------- state ---------- */
function save() { try { sessionStorage.setItem(KEY, JSON.stringify(run)); } catch { /* not kept */ } }
function saved() {
  try {
    const r = JSON.parse(sessionStorage.getItem(KEY) || 'null');
    return r && Date.now() - r.startedAt < 3 * 3600e3 ? r : null;
  } catch { return null; }
}
function clearSaved() { try { sessionStorage.removeItem(KEY); } catch { /* fine */ } }

function setup() {
  run = null; layoutFor = null; clearInterval(tick); tick = null;
  $('p-setup').hidden = false; $('p-run').hidden = true; $('p-end').hidden = true;
  const sug = suggest(new Date()), fe = feast(iso(new Date()));
  $('p-feast').hidden = !fe;
  $('p-dom').checked = !!st.prefs?.dominicanOpening;
  if (fe) $('p-feast').textContent = `Today: ${fe.name}${fe.kind ? ` · ${fe.kind}` : ''}`;
  $('p-sets').innerHTML = ORDER.map(s => `<label><input type="checkbox" id="ps-${s.replace(' ', '')}" value="${s}"${s === sug ? ' checked' : ''}><span><i style="--c:${M[s][1]}"></i>${M[s][0]}</span></label>`).join('');
  const r = saved();
  $('p-resume').hidden = !(r && r.step < build(r.sets, r.opts).length);
  if (r) $('p-resume').textContent = `Resume ${r.sets.map(x => M[x][0]).join(', ')}, started ${Math.round((Date.now() - r.startedAt) / 6e4)} min ago`;
  drawRosary(sug);
  for (const el of Object.values(beadEls)) el.classList.remove('done', 'cur');
  $('p-svg').style.setProperty('--pc', mcolor(sug));
}
function begin(r) {
  run = r; steps = build(r.sets, r.opts); layoutFor = null;
  clearInterval(tick); tick = setInterval(clock, 1000); clock();
  show();
  $('p-next').focus();
}

/* ---------- open / close ---------- */
export function openPray() {
  if (location.hash !== '#pray') { location.hash = 'pray'; return; }
  const el = $('pray');
  if (!el.hidden) return;
  el.hidden = false; document.body.classList.add('praying');
  setup();
  $('p-close').focus();
}
function closePray() {
  $('pray').hidden = true; document.body.classList.remove('praying');
  clearInterval(tick); tick = null;
  if (location.hash === '#pray') history.replaceState(null, '', location.pathname + location.search);
}
const next = () => { if (!run || run.step >= steps.length) return; run.step++; if (run.step >= steps.length) run.endedAt = Date.now(); show(); };
const back = () => { if (!run || run.step === 0) return; run.step--; run.endedAt = null; if (!tick) tick = setInterval(clock, 1000); show(); };

export function initPray(logFn) {
  openLog = logFn;
  $('pray-btn').addEventListener('click', openPray);
  $('p-close').addEventListener('click', closePray);
  $('p-next').addEventListener('click', next);
  $('p-back').addEventListener('click', back);
  $('p-sets').addEventListener('change', () => {
    const first = [...$('p-sets').querySelectorAll('input:checked')][0];
    if (first) { drawRosary(first.value); $('p-svg').style.setProperty('--pc', mcolor(first.value)); }
  });
  $('p-begin').addEventListener('click', () => {
    const sets = [...$('p-sets').querySelectorAll('input:checked')].map(i => i.value);
    if (!sets.length) { $('p-err').textContent = 'Choose at least one set of mysteries.'; return; }
    $('p-err').textContent = '';
    if (st.db && $('p-dom').checked !== !!st.prefs?.dominicanOpening) savePrefs({ dominicanOpening: $('p-dom').checked }).catch(() => {});
    begin({ sets, opts: { words: $('p-words').checked, fatima: $('p-fatima').checked, dominican: $('p-dom').checked, closing: $('p-closing').checked }, intention: $('p-intent').value.trim(), startedAt: Date.now(), step: 0, led: {} });
  });
  $('p-resume').addEventListener('click', () => { const r = saved(); if (r) begin(r); });
  $('p-led').addEventListener('change', () => { const s = steps[run.step]; run.led[`${s.si}:${s.d}`] = $('p-led').checked; save(); });
  // tapping the rosary: a bead jumps there, anywhere else moves on
  $('p-svg').addEventListener('click', ev => {
    if (!run || run.step >= steps.length) return;
    const b = ev.target.closest('[data-b]'), cur = steps[run.step];
    if (b) {
      const j = steps.findIndex(x => x.bead === b.dataset.b && x.si === cur.si);
      if (j >= 0 && j !== run.step) { run.step = j; show(); return; }
    }
    next();
  });
  $('p-log').addEventListener('click', () => {
    const st = new Date(run.startedAt), en = new Date(run.endedAt || Date.now()), late = st.getHours() < 4;
    const led = [...new Set(Object.entries(run.led).filter(([, v]) => v).map(([k]) => +k.split(':')[1] + 1))].sort();
    const preset = { date: iso(late ? addDays(st, -1) : st), start: hm(st), end: hm(en), afterMidnight: late, mysteries: [...new Set(run.sets)], rounds: 1, led, note: run.intention ? `Intention: ${run.intention}` : '' };
    clearSaved(); closePray(); openLog(null, null, preset);
  });
  $('p-again').addEventListener('click', () => { clearSaved(); setup(); });
  document.addEventListener('keydown', ev => {
    if ($('pray').hidden || ev.target.closest('textarea,select,input:not([type=checkbox])')) return;
    if (ev.target.type === 'checkbox' && (ev.key === ' ' || ev.key === 'Enter')) return; // let it tick
    if (ev.key === 'Escape') { ev.preventDefault(); closePray(); return; }
    if (!run || $('p-run').hidden) return;
    if (ev.target.closest('button') && (ev.key === ' ' || ev.key === 'Enter')) return; // the button's own click handles it
    if ([' ', 'Enter', 'ArrowRight', 'ArrowDown', 'PageDown'].includes(ev.key)) { ev.preventDefault(); next(); }
    else if (['ArrowLeft', 'ArrowUp', 'PageUp', 'Backspace'].includes(ev.key)) { ev.preventDefault(); back(); }
  });
  const route = () => { if (location.hash === '#pray') openPray(); else if (!$('pray').hidden) closePray(); };
  addEventListener('hashchange', route);
  route();
}
export const _test = { build, layout };
