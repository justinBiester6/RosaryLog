// Small shared helpers: DOM, escaping, dates, times, liturgical season.

export const $ = id => document.getElementById(id);
export const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const pad = n => String(n).padStart(2, '0');

/* Dates are local calendar days written as YYYY-MM-DD. */
export const iso = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const parse = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
export const addDays = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
export const today = () => iso(new Date());
export const md = s => { const d = parse(s); return `${d.getMonth() + 1}/${d.getDate()}`; };
export const nice = s => parse(s).toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' });
export const niceShort = s => parse(s).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
export const daysBetween = (a, b) => Math.round((parse(b) - parse(a)) / 864e5);

/* Times are "HH:MM", 24-hour. */
export const mins = t => { const [h, m] = t.split(':').map(Number); return h * 60 + m; };
export const hm = d => `${pad(d.getHours())}:${pad(d.getMinutes())}`;
export const dur = e => { if (!e.start || !e.end) return 0; let d = mins(e.end) - mins(e.start); if (d <= 0) d += 1440; return d; };
export const t12 = t => { if (!t) return ''; let [h, m] = t.split(':').map(Number); const ap = h < 12 ? 'am' : 'pm'; h = h % 12 || 12; return m ? `${h}:${pad(m)} ${ap}` : `${h} ${ap}`; };

export const cap = s => s ? s[0].toUpperCase() + s.slice(1) : '';
export const avg = a => a.length ? a.reduce((x, y) => x + y, 0) / a.length : 0;
export const f1 = x => x.toFixed(1);
export const ord = n => n + (['th', 'st', 'nd', 'rd'][n] || 'th');
export const plural = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;
export const reEsc = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/* Mystery sets: name and colour variable. */
export const M = {
  joyful: ['Joyful', 'var(--j)'],
  luminous: ['Luminous', 'var(--l)'],
  sorrowful: ['Sorrowful', 'var(--s)'],
  glorious: ['Glorious', 'var(--g)'],
  'seven sorrows': ['Seven Sorrows', 'var(--x)'],
};
export const ORDER = Object.keys(M);
export const FOUR = ['joyful', 'sorrowful', 'glorious', 'luminous'];
export const mcolor = m => M[m]?.[1] || 'var(--mut)';

/* Liturgical season, used for the suggested mysteries of a day. */
export function easter(y) {
  const a = y % 19, b = Math.floor(y / 100), c = y % 100, d = Math.floor(b / 4), e = b % 4, f = Math.floor((b + 8) / 25),
    g = Math.floor((b - f + 1) / 3), h = (19 * a + b - d - g + 15) % 30, i = Math.floor(c / 4), k = c % 4,
    l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451), n = h + l - 7 * m + 114;
  return new Date(y, Math.floor(n / 31) - 1, n % 31 + 1);
}
export function season(d) {
  const y = d.getFullYear(), xmas = new Date(y, 11, 25), adv = addDays(xmas, -(xmas.getDay() || 7) - 21);
  if (d >= xmas) return 'Christmas season';
  if (d >= adv) return 'Advent';
  const j6 = new Date(y, 0, 6);
  if (d <= addDays(j6, 7 - j6.getDay())) return 'Christmas season';
  const e = easter(y);
  if (d >= addDays(e, -46) && d < addDays(e, -3)) return 'Lent';
  if (d >= addDays(e, -3) && d < e) return 'Triduum';
  if (d >= e && d <= addDays(e, 49)) return 'Easter season';
  return 'Ordinary Time';
}
/* Traditional weekday scheme; Sundays follow the season. */
export function suggest(d) {
  const w = d.getDay(), s = season(d);
  if (w) return [null, 'joyful', 'sorrowful', 'glorious', 'luminous', 'sorrowful', 'joyful'][w];
  return /Advent|Christmas/.test(s) ? 'joyful' : /Lent|Triduum/.test(s) ? 'sorrowful' : 'glorious';
}

/* Toast with optional undo action. */
let tt, undoFn = null;
export function toast(msg, onUndo) {
  $('tmsg').textContent = msg;
  undoFn = onUndo || null;
  $('undo').hidden = !onUndo;
  $('toast').hidden = false;
  clearTimeout(tt);
  tt = setTimeout(() => { $('toast').hidden = true; undoFn = null; }, onUndo ? 8000 : 3000);
}
export function bindToast() {
  $('undo').addEventListener('click', () => { const f = undoFn; undoFn = null; $('toast').hidden = true; f?.(); });
}
