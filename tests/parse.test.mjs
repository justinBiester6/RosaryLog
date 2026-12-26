// Run: node --test tests/*.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { parseLine, parseRange } from '../js/io.js';

test('time ranges', () => {
  assert.deepEqual(parseRange('6:05-30 pm'), { start: '18:05', end: '18:30', warn: '' });
  assert.deepEqual(parseRange('5:50-6:10 pm'), { start: '17:50', end: '18:10', warn: '' });
  assert.deepEqual(parseRange('11:58 pm - 12:16 am'), { start: '23:58', end: '00:16', warn: '' });
  assert.deepEqual(parseRange('12:50-1:10 am'), { start: '00:50', end: '01:10', warn: '' });
  assert.deepEqual(parseRange('6-9 pm'), { start: '18:00', end: '21:00', warn: '' });
  assert.deepEqual(parseRange('12:53-1:08 pm'), { start: '12:53', end: '13:08', warn: '' });
  assert.equal(parseRange('2:50-3:57').start, '14:50');
  assert.match(parseRange('2:50-3:57').warn, /guessed pm/);
});

test('a full line', () => {
  const p = parseLine('10/8: luminous, 8:05-25 pm, parish shrine (adoration and in a group...led 1st and 3rd mysteries), focus 5/5, stress 1/5, mass 9 pm (cathedral)', 2026);
  assert.equal(p.entry.date, '2026-10-08');
  assert.deepEqual(p.entry.mysteries, ['luminous']);
  assert.equal(p.entry.place, 'parish shrine');
  assert.ok(p.entry.adoration && p.entry.group);
  assert.deepEqual(p.entry.led, [1, 3]);
  assert.equal(p.entry.mass, '21:00');
  assert.equal(p.entry.massPlace, 'cathedral');
});

test('after midnight, all mysteries twice, no Mass, confession', () => {
  const a = parseLine('9/4: sorrowful, 12:50-1:10 am (night leading into 9/5), home, focus 3/5, stress 1/5, mass 5:15 pm', 2026);
  assert.equal(a.entry.afterMidnight, true);
  const b = parseLine('11/2: all x2, 6-9 pm, chapel (adoration), focus 5/5, stress 1/5, mass n/a', 2026);
  assert.equal(b.entry.rounds, 2);
  assert.equal(b.entry.mysteries.length, 4);
  assert.equal(b.entry.mass, null);
  const c = parseLine('12/13: joyful, 8:33-48 pm, chapel, focus 5/5, stress 1/5, mass 9 pm, last confession 12/13 (Fr. Smith)', 2026);
  assert.deepEqual(c.entry.confession, { date: '2026-12-13', priest: 'Fr. Smith' });
});

test('skips headings, tolerates a colon after the mysteries, reads a year', () => {
  assert.equal(parseLine('Advent:', 2026), null);
  assert.equal(parseLine('', 2026), null);
  assert.equal(parseLine('10/20: sorrowful: 7:15-32 pm, chapel, focus 5/5, stress 1/5, mass n/a', 2026).entry.start, '19:15');
  assert.equal(parseLine('1/3/27: glorious, 9-9:20 am, home, focus 4/5, stress 2/5, mass n/a', 2026).entry.date, '2027-01-03');
});
