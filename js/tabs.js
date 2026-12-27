// Tabs for the page's sections. Each tab has a hash (#calendar, #map…) so
// it can be linked and the back button works; arrow keys move between tabs.

const KEY = 'rosary-tab';
const tabs = () => [...document.querySelectorAll('#tabs [role=tab]')];
const names = () => tabs().map(t => t.dataset.tab);
const shown = new Set();
let cur = null;
const hooks = [];
export const onTab = f => hooks.push(f);
export const current = () => cur;

export function selectTab(name, { focus = false, hash = true } = {}) {
  if (!names().includes(name)) return;
  const changed = name !== cur;
  cur = name;
  for (const t of tabs()) {
    const on = t.dataset.tab === name;
    t.setAttribute('aria-selected', String(on));
    t.tabIndex = on ? 0 : -1;
    if (on && focus) t.focus();
    if (on) t.scrollIntoView?.({ block: 'nearest', inline: 'nearest' });
  }
  for (const p of document.querySelectorAll('[data-panel]')) p.hidden = p.dataset.panel !== name;
  try { sessionStorage.setItem(KEY, name); } catch { /* fine */ }
  if (hash && location.hash !== '#' + name) history.replaceState(null, '', '#' + name);
  if (changed) {
    hooks.forEach(f => f(name, !shown.has(name)));
    shown.add(name);
  }
}

/* Bring the tab bar into view, so a jump from a chart lands on the new tab's top. */
export function goTab(name) {
  selectTab(name);
  const nav = document.querySelector('.tabs');
  if (nav.getBoundingClientRect().top < 0 || scrollY > nav.offsetTop) scrollTo({ top: nav.offsetTop, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
}

export function initTabs() {
  const bar = document.getElementById('tabs');
  bar.addEventListener('click', ev => { const t = ev.target.closest('[role=tab]'); if (t) selectTab(t.dataset.tab); });
  bar.addEventListener('keydown', ev => {
    const ts = tabs(), f = ts.indexOf(document.activeElement), i = f >= 0 ? f : ts.findIndex(t => t.dataset.tab === cur);
    const j = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: ts.length - 1 }[ev.key];
    if (j == null) return;
    ev.preventDefault();
    selectTab(ts[(j + ts.length) % ts.length].dataset.tab, { focus: true });
  });
  const fromHash = () => { const h = location.hash.slice(1); if (names().includes(h)) selectTab(h, { hash: false }); };
  addEventListener('hashchange', fromHash);
  let start = location.hash.slice(1);
  if (!names().includes(start)) { try { start = sessionStorage.getItem(KEY); } catch { start = null; } }
  selectTab(names().includes(start) ? start : 'calendar', { hash: names().includes(location.hash.slice(1)) });
}
