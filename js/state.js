// App state loaded from the artifact database, plus lookups built on it.
// Nothing personal lives in this file: towns, churches and place mappings
// are all stored per user in the database (meta/places, meta/settings).

import { reEsc, cap } from './util.js';

export const st = {
  E: {},            // entries by id
  db: null,
  ready: false,
  places: { map: {}, cities: {}, routes: {} }, // meta/places
  settings: { defaults: [], churches: [] },     // meta/settings
  devotions: [],                                // meta/devotions
  direction: { meetings: [], items: [] },       // meta/direction
  days: [],                                     // meta/days
  prefs: {},                                    // meta/prefs
  reading: {}, readLog: [], readNotes: [], notebook: [], // + meta/notebook      // meta/reading, meta/reading-log, meta/reading-notes
};

const hooks = new Set();
export const onChange = f => hooks.add(f);
export const changed = () => hooks.forEach(f => f());

export const list = () => Object.entries(st.E).map(([id, e]) => ({ id, ...e }))
  .sort((a, b) => a.date < b.date ? -1 : a.date > b.date ? 1 : (a.start || '') < (b.start || '') ? -1 : 1);

/* Places → towns or travel routes */
export const cities = () => st.places.cities || {};
export const routes = () => st.places.routes || {};
export const cityOf = pl => pl ? st.places.map?.[pl] || null : null; // 'cityId' | 'route:id' | null
export function cityName(c) {
  if (!c) return '';
  if (c.startsWith('route:')) return routes()[c.slice(6)]?.name || '';
  return cities()[c]?.name || '';
}

/* Churches and the usual church over time */
export const churches = () => st.settings.churches || [];
export const periods = () => [...(st.settings.defaults || [])].sort((a, b) => a.from < b.from ? -1 : 1);
export function defaultFor(d) {
  let c = '';
  for (const x of periods()) if (!x.from || x.from <= d) c = x.church;
  return c;
}
const matchers = new WeakMap();
function matcher(ch) {
  let r = matchers.get(ch);
  if (!r) {
    const words = [ch.n, ...(ch.aliases || [])].filter(Boolean).map(a => reEsc(a.toLowerCase().trim()));
    r = new RegExp(`(^|[^a-z])(${words.join('|')})(?=$|[^a-z])`);
    matchers.set(ch, r);
  }
  return r;
}
/* Resolve a typed church name. extra = what was typed beyond the church name. */
export function resolveChurch(name) {
  const raw = (name || '').trim(), s = raw.toLowerCase();
  if (!s) return { n: 'Church not noted', full: 'Church not noted', c: null, extra: '' };
  for (const ch of churches()) {
    const m = s.match(matcher(ch));
    if (m) {
      const extra = (raw.slice(0, m.index + m[1].length) + raw.slice(m.index + m[0].length)).replace(/^[\s,·-]+|[\s,·-]+$/g, '').replace(/^in\s+/i, '');
      return { n: ch.n, full: ch.full || ch.n, c: ch.c || null, extra, known: true };
    }
  }
  return { n: cap(raw), full: cap(raw), c: null, extra: '', known: false };
}
export const churchOf = e => resolveChurch((e.massPlace || '').trim() || defaultFor(e.date));
