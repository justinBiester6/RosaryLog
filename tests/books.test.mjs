// Run: node --test tests/*.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { books, order, assign, project, label, TRACKS } from '../js/books.js';

const pace = { main: 8, devotional: 5, dante: 1, summa: 2, linear: true };

test('labels for named units', () => {
  const B = books({});
  assert.equal(label(B.paul, 16, 17), '1 Corinthians 1');
  assert.equal(label(B.psalms, 22, 23), 'Psalm 23');
  assert.equal(label(B.letters, 33, 34), 'Jude 1');
  assert.equal(label(B.gospels, 28, 29), 'Mark 1');
  assert.equal(label(B.imitation, 96, 97), 'Book IV, ch. 1');
  assert.equal(label(B.dante, 34, 35), 'Purgatorio 1');
  assert.equal(label(B.summa, 119, 121), 'I-II, q. 1 – I-II, q. 2');
  assert.equal(label(B.dumbox, 40, 48), 'pp. 41–48');
});

test('a day assigns one book per track, in order', () => {
  const B = books({}), O = order({}, B);
  const a = assign('main', O.main, B, pace, '2027-01-05');
  assert.equal(a.id, 'dumbox'); assert.equal(a.n, 8);
  assert.equal(assign('summa', O.summa, B, pace, '2027-01-05'), null); // a Tuesday
  assert.equal(assign('summa', O.summa, B, pace, '2027-01-09').n, 2);  // a Saturday
  B.dumbox.pos = B.dumbox.total;
  assert.equal(assign('main', O.main, B, pace, '2027-01-05').id, 'whycath');
});

test('a target raises the pace but never lowers it', () => {
  const B = books({ books: { dumbox: { target: '2027-01-11', pos: 0 } } }), O = order({}, B);
  assert.equal(assign('main', O.main, B, pace, '2027-01-02').n, 20); // 200 pages over 10 days
  const C = books({ books: { dumbox: { target: '2027-12-31' } } });
  assert.equal(assign('main', O.main, C, pace, '2027-01-02').n, 8);
});

test('a saved order cannot put a book in another track', () => {
  const B = books({}), O = order({ order: { scripture: ['paul', 'gospels'] } }, B);
  assert.deepEqual(O.scripture, ['gospels']);
  assert.deepEqual(O.epistles, ['paul', 'letters', 'revelation']);
});

test('the Old Testament has all its books, and its pace can change', () => {
  const B = books({}), O = order({}, B);
  assert.equal(O.ot.reduce((n, id) => n + B[id].total, 0), 1068);
  assert.equal(label(B.minor, 13, 14), 'Hosea 14');
  assert.equal(label(B.minor, 14, 15), 'Joel 1');
  assert.equal(assign('ot', O.ot, B, { ...pace, ot: 3 }, '2027-01-05').n, 3);
});

test('reading straight through is off unless chosen; study runs Tuesdays and Thursdays', () => {
  const B = books({}), O = order({}, B), p = { ...pace, linear: false };
  assert.equal(assign('scripture', O.scripture, B, p, '2027-01-05'), null);
  assert.equal(assign('study', O.study, B, p, '2027-01-05').id, 'aq-john'); // a Tuesday
  assert.equal(assign('study', O.study, B, p, '2027-01-06'), null);
  assert.equal(label(B['aq-john'], 0, 1), 'John 1');
});

test('a light day halves the main book and rests the slow tracks', () => {
  const B = books({}), O = order({}, B);
  assert.equal(assign('main', O.main, B, pace, '2027-01-05', true).n, 4);
  assert.equal(assign('summa', O.summa, B, pace, '2027-01-09', true), null);
});

test('projection finishes books in order', () => {
  const B = books({}), O = order({}, B), P = project(B, O, pace, '2027-01-01');
  assert.equal(P.dumbox.start, '2027-01-01');
  assert.equal(P.dumbox.end, '2027-01-25'); // 200 pages at 8 a day
  assert.equal(P.whycath.start, '2027-01-26');
  assert.equal(P.gospels.end, '2027-04-27'); // 117 chapters
  assert.ok(P.summa.end > '2031-01-01');
  assert.ok(Object.keys(TRACKS).length === 8);
  assert.equal(P.paul.start, '2027-01-01'); // the letters run alongside the Gospels
  assert.equal(P.revelation.end, '2027-05-23'); // 87 + 34 + 22 chapters
  assert.equal(P.genesis.start, '2027-01-01');
});
