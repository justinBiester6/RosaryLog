// Solemnities, feasts and Marian days of the General Roman Calendar,
// following the calendar of the United States where days move
// (Epiphany and Corpus Christi on Sundays). Memorials other than
// Marian ones are left out. Rank: 3 solemnity, 2 feast, 1 memorial.

import { iso, addDays, easter } from './util.js';

const FIXED = {
  '01-01': ['Mary, Mother of God', 3, true],
  '01-25': ['Conversion of St. Paul', 2],
  '02-02': ['Presentation of the Lord', 2],
  '02-11': ['Our Lady of Lourdes', 1, true],
  '02-22': ['Chair of St. Peter', 2],
  '04-25': ['St. Mark', 2],
  '05-03': ['Sts. Philip and James', 2],
  '05-13': ['Our Lady of Fatima', 1, true],
  '05-14': ['St. Matthias', 2],
  '05-31': ['Visitation of Mary', 2, true],
  '06-24': ['Nativity of St. John the Baptist', 3],
  '06-29': ['Sts. Peter and Paul', 3],
  '07-03': ['St. Thomas', 2],
  '07-16': ['Our Lady of Mount Carmel', 1, true],
  '07-22': ['St. Mary Magdalene', 2],
  '07-25': ['St. James', 2],
  '07-26': ['Sts. Joachim and Anne', 1, true],
  '08-06': ['Transfiguration of the Lord', 2],
  '08-10': ['St. Lawrence', 2],
  '08-15': ['Assumption of Mary', 3, true],
  '08-22': ['Queenship of Mary', 1, true],
  '08-24': ['St. Bartholomew', 2],
  '09-08': ['Nativity of Mary', 2, true],
  '09-12': ['Most Holy Name of Mary', 1, true],
  '09-14': ['Exaltation of the Holy Cross', 2],
  '09-15': ['Our Lady of Sorrows', 1, true],
  '09-21': ['St. Matthew', 2],
  '09-29': ['Sts. Michael, Gabriel and Raphael', 2],
  '10-07': ['Our Lady of the Rosary', 1, true],
  '10-18': ['St. Luke', 2],
  '10-28': ['Sts. Simon and Jude', 2],
  '11-01': ['All Saints', 3],
  '11-02': ['All Souls', 3],
  '11-09': ['Dedication of the Lateran Basilica', 2],
  '11-21': ['Presentation of Mary', 1, true],
  '11-30': ['St. Andrew', 2],
  '12-12': ['Our Lady of Guadalupe', 2, true],
  '12-25': ['Nativity of the Lord', 3],
  '12-26': ['St. Stephen', 2],
  '12-27': ['St. John', 2],
  '12-28': ['Holy Innocents', 2],
};

const cache = new Map();
function yearTable(y) {
  if (cache.has(y)) return cache.get(y);
  const t = {}, put = (d, name, rank, marian = false, kind = rankName(rank)) => { const k = iso(d); if (!t[k] || t[k].rank <= rank) t[k] = { name, rank, marian, kind }; };
  for (const [md, [n, r, m]] of Object.entries(FIXED)) put(new Date(y, +md.slice(0, 2) - 1, +md.slice(3)), n, r, m);

  const E = easter(y), at = n => addDays(E, n);
  const holyWeek = d => d >= at(-7) && d <= at(7);
  const sunday = d => d.getDay() === 0;
  // St. Joseph and the Annunciation move off Sundays of Lent and out of Holy Week and the Easter octave
  const move = (d, n, m, hw) => {
    let x = d;
    if (holyWeek(x)) x = hw;
    else if (sunday(x) && x >= at(-46)) x = addDays(x, 1);
    delete t[iso(d)];
    put(x, n, 3, m);
  };
  move(new Date(y, 2, 19), 'St. Joseph', false, at(-8));
  move(new Date(y, 2, 25), 'Annunciation of the Lord', true, at(8));
  // Immaculate Conception moves to Monday when Dec 8 is a Sunday of Advent
  const ic = new Date(y, 11, 8);
  put(sunday(ic) ? addDays(ic, 1) : ic, 'Immaculate Conception', 3, true);

  // Christmas cycle (US): Epiphany is the Sunday from Jan 2 to 8
  let ep = new Date(y, 0, 2); while (!sunday(ep)) ep = addDays(ep, 1);
  put(ep, 'Epiphany of the Lord', 3);
  put(ep.getDate() >= 7 ? addDays(ep, 1) : addDays(ep, 7), 'Baptism of the Lord', 2);
  const xmas = new Date(y, 11, 25);
  let hf = addDays(xmas, 1); while (!sunday(hf) && hf.getDate() < 31) hf = addDays(hf, 1);
  put(sunday(hf) ? hf : new Date(y, 11, 30), 'Holy Family', 2);
  const adv = addDays(xmas, -(xmas.getDay() || 7) - 21);
  put(adv, 'First Sunday of Advent', 2, false, '');
  put(addDays(adv, -7), 'Christ the King', 3);

  // Easter cycle
  put(at(-46), 'Ash Wednesday', 3, false, '');
  put(at(-7), 'Palm Sunday', 3, false, '');
  put(at(-3), 'Holy Thursday', 3, false, '');
  put(at(-2), 'Good Friday', 3, false, '');
  put(at(-1), 'Holy Saturday', 3, false, '');
  put(E, 'Easter Sunday', 3, false, 'Solemnity of solemnities');
  put(at(7), 'Divine Mercy Sunday', 3, false, '');
  put(at(39), 'Ascension Thursday', 3, false, 'Kept on the following Sunday in most US dioceses');
  put(at(42), 'Ascension of the Lord', 3, false, 'Solemnity, where moved to Sunday');
  put(at(49), 'Pentecost', 3);
  put(at(50), 'Mary, Mother of the Church', 1, true);
  put(at(56), 'Most Holy Trinity', 3);
  put(at(63), 'Body and Blood of Christ', 3);
  put(at(68), 'Sacred Heart of Jesus', 3);
  put(at(69), 'Immaculate Heart of Mary', 1, true);
  cache.set(y, t);
  return t;
}

/* Proper days of the Order of Preachers, shown when that calendar is on.
   A universal day of equal or higher rank keeps its place. */
const ORDER_OP = {
  '01-28': ['St. Thomas Aquinas', 2],
  '04-05': ['St. Vincent Ferrer', 1],
  '04-29': ['St. Catherine of Siena', 2],
  '04-30': ['St. Pius V', 1],
  '08-08': ['St. Dominic', 3],
  '08-23': ['St. Rose of Lima', 1],
  '11-03': ['St. Martin de Porres', 1],
  '11-07': ['All Saints of the Order of Preachers', 2],
  '11-15': ['St. Albert the Great', 1],
};
let withOrder = false;
export const useOrderCalendar = on => { withOrder = !!on; };

/* The feast for a YYYY-MM-DD day, or null. */
export function feast(ds) {
  const u = yearTable(+ds.slice(0, 4))[ds] || null, o = withOrder && ORDER_OP[ds.slice(5)];
  if (o && (!u || u.rank < o[1])) return { name: o[0], rank: o[1], marian: false, kind: `${rankName(o[1])} · Order of Preachers`, order: true };
  return u;
}
export const rankName = r => ['', 'Memorial', 'Feast', 'Solemnity'][r] || '';
