// "When you pray": a 24-hour clock of every rosary, Mass times around it,
// and a focus-by-stress grid.

import { $, esc, mins, nice, t12, avg, f1, mcolor, M } from './util.js';

const TAU = Math.PI * 2;
const ang = m => m / 1440 * TAU - Math.PI / 2; // midnight at the top
const pt = (r, a) => [+(r * Math.cos(a)).toFixed(2), +(r * Math.sin(a)).toFixed(2)];
function arc(r, m0, m1) {
  if (m1 <= m0) m1 += 1440;
  const [x0, y0] = pt(r, ang(m0)), [x1, y1] = pt(r, ang(m1));
  return `M${x0},${y0}A${r},${r} 0 ${m1 - m0 > 720 ? 1 : 0} 1 ${x1},${y1}`;
}
const hourName = h => h === 0 ? 'midnight' : h === 12 ? 'noon' : h < 12 ? `${h} am` : `${h - 12} pm`;

export function renderClock(L) {
  const svg = $('clock'), N = L.length;
  if (!N) { svg.innerHTML = ''; $('clockh').textContent = 'When you pray'; $('clockp').textContent = ''; return; }
  const r0 = 46, r1 = 168, sw = Math.max(3, Math.min(7, (r1 - r0) / N * 1.6));
  let o = `<circle r="${r1 + 6}" class="ck-face"/>`;
  // shade each hour by how many rosaries began in it
  const hc0 = Array(24).fill(0);
  L.forEach(e => e.start && hc0[+e.start.slice(0, 2)]++);
  const hm0 = Math.max(1, ...hc0);
  hc0.forEach((n, h) => {
    if (!n) return;
    const [x0, y0] = pt(r1 + 6, ang(h * 60)), [x1, y1] = pt(r1 + 6, ang(h * 60 + 60));
    o += `<path d="M0,0L${x0},${y0}A${r1 + 6},${r1 + 6} 0 0 1 ${x1},${y1}Z" class="ck-sec" data-go="hour:${h}" tabindex="0" role="button" aria-label="${n} began ${hourName(h)} to ${hourName((h + 1) % 24)}. Show them" fill-opacity="${(.08 + n / hm0 * .32).toFixed(2)}"><title>${n} began ${hourName(h)}–${hourName((h + 1) % 24)} · tap to list them</title></path>`;
  });
  for (let h = 0; h < 24; h++) {
    const a = ang(h * 60), [x0, y0] = pt(r1 + 4, a), [x1, y1] = pt(r1 + (h % 3 ? 9 : 14), a);
    o += `<line x1="${x0}" y1="${y0}" x2="${x1}" y2="${y1}" class="ck-tick"/>`;
  }
  for (const h of [0, 3, 6, 9, 12, 15, 18, 21]) {
    const [x, y] = pt(r1 + 32, ang(h * 60));
    o += `<text x="${x}" y="${y + 5}" text-anchor="middle" class="ck-lab">${h === 0 ? '12 am' : h === 12 ? 'noon' : h < 12 ? h + ' am' : h - 12 + ' pm'}</text>`;
  }
  L.forEach((e, i) => {
    if (!e.start || !e.end) return;
    const r = N === 1 ? (r0 + r1) / 2 : r0 + i / (N - 1) * (r1 - r0);
    const c = mcolor((e.mysteries || [])[0]);
    o += `<path d="${arc(r, mins(e.start), mins(e.end))}" stroke="${c}" stroke-width="${sw}" class="ck-arc" data-day="${esc(e.date)}"><title>${esc(nice(e.date))}: ${esc((e.mysteries || []).map(m => M[m]?.[0] || m).join(', '))}, ${esc(t12(e.start))}–${esc(t12(e.end))}</title></path>`;
  });
  // Mass times as a ring of ticks just outside the clock face
  const mt = {};
  L.forEach(e => { if (e.mass) mt[e.mass] = (mt[e.mass] || 0) + 1; });
  const mx = Math.max(1, ...Object.values(mt));
  for (const [t, n] of Object.entries(mt)) {
    const a = ang(mins(t)), [x0, y0] = pt(r1 + 16, a), [x1, y1] = pt(r1 + 16 + 4 + n / mx * 14, a);
    o += `<line x1="${x0}" y1="${y0}" x2="${x1}" y2="${y1}" class="ck-mass" data-go="mass:${esc(t)}"><title>Mass at ${esc(t12(t))}: ${n} · tap to list</title></line>`;
  }
  // most common starting hour
  const hc = Array(24).fill(0);
  L.forEach(e => e.start && hc[+e.start.slice(0, 2)]++);
  const top = hc.indexOf(Math.max(...hc));
  o += `<circle r="42" class="ck-face"/><text y="-4" text-anchor="middle" class="ck-big" font-size="28">${esc(hourName(top))}</text><text y="18" text-anchor="middle" class="ck-small">most common start</text>`;
  svg.innerHTML = o;

  // finding: rosaries that followed Mass closely
  const after = L.filter(e => e.mass && e.start && !e.afterMidnight && (() => { const d = mins(e.start) - mins(e.mass); return d >= 0 && d <= 90; })()).length;
  const eve = L.filter(e => e.start && +e.start.slice(0, 2) >= 17 && +e.start.slice(0, 2) < 22).length;
  const late = L.filter(e => e.start && (+e.start.slice(0, 2) >= 22 || +e.start.slice(0, 2) < 4)).length;
  $('clockh').textContent = after >= 3 ? `${after} of ${N} rosaries began within 90 minutes after Mass` : 'When you pray';
  $('clockp').textContent = `Each arc is one rosary, from start to finish, oldest at the centre. ${eve} began in the evening and ${late} late at night. The ticks outside mark Mass times. Tap an hour, an arc or a tick to see those rosaries.`;
}

export function renderStress(L) {
  const g = $('sgrid'), c = {};
  L.forEach(e => { if (e.focus && e.stress) { const k = `${e.focus}:${e.stress}`; c[k] = (c[k] || 0) + 1; } });
  const mx = Math.max(1, ...Object.values(c));
  let h = '';
  for (let f = 5; f >= 1; f--) {
    h += `<span class="sg-y">${f}</span>`;
    for (let s = 1; s <= 5; s++) {
      const n = c[`${f}:${s}`] || 0, d = n ? 18 + Math.sqrt(n / mx) * 82 : 0;
      h += n ? `<button type="button" class="sg-c" data-go="fs:${f},${s}" title="Focus ${f}, stress ${s}: ${n}" aria-label="Focus ${f}, stress ${s}: ${n}. Show them"><i style="width:${d}%;height:${d}%"></i><b>${n}</b></button>` : `<span class="sg-c"></span>`;
    }
  }
  h += '<span></span>' + [1, 2, 3, 4, 5].map(s => `<span class="sg-x">${s}</span>`).join('');
  g.innerHTML = h;
  const lo = L.filter(e => e.stress <= 2).map(e => e.focus), hi = L.filter(e => e.stress >= 3).map(e => e.focus);
  $('stressh').textContent = lo.length && hi.length >= 3
    ? `Focus averages ${f1(avg(lo))} when stress is low and ${f1(avg(hi))} when it's 3 or more`
    : 'Focus and stress';
}
