// Run: node --test tests/*.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { feast } from '../js/feasts.js';
import { easter, iso } from '../js/util.js';

const name = d => feast(d)?.name;

test('Easter dates', () => {
  for (const [y, d] of [[2008, '2008-03-23'], [2019, '2019-04-21'], [2025, '2025-04-20'], [2026, '2026-04-05'], [2027, '2027-03-28'], [2038, '2038-04-25']])
    assert.equal(iso(easter(y)), d);
});

test('fixed solemnities and feasts', () => {
  assert.equal(name('2026-12-25'), 'Nativity of the Lord');
  assert.equal(name('2026-08-15'), 'Assumption of Mary');
  assert.equal(name('2026-10-07'), 'Our Lady of the Rosary');
  assert.equal(feast('2026-10-07').kind, 'Memorial');
  assert.equal(feast('2026-10-08'), null);
});

test('moveable days', () => {
  assert.equal(name('2026-02-18'), 'Ash Wednesday');
  assert.equal(name('2026-05-24'), 'Pentecost');
  assert.equal(name('2026-05-25'), 'Mary, Mother of the Church');
  assert.equal(name('2026-11-29'), 'First Sunday of Advent');
  assert.equal(name('2026-11-22'), 'Christ the King');
  assert.equal(name('2026-01-04'), 'Epiphany of the Lord');
});

test('transfers', () => {
  // 2008: St. Joseph fell in Holy Week, the Annunciation in the Easter octave
  assert.equal(name('2008-03-15'), 'St. Joseph');
  assert.equal(name('2008-03-31'), 'Annunciation of the Lord');
  // 2024: Dec 8 was a Sunday of Advent
  assert.equal(name('2024-12-09'), 'Immaculate Conception');
  // Holy Family is Dec 30 when no Sunday falls in the octave
  assert.equal(name('2022-12-30'), 'Holy Family');
  assert.equal(name('2027-12-26'), 'Holy Family');
  // a Sunday solemnity outranks a memorial: Christ the King over the Presentation of Mary
  assert.equal(name('2027-11-21'), 'Christ the King');
});

test('Order of Preachers calendar', async () => {
  const { useOrderCalendar } = await import('../js/feasts.js');
  assert.equal(feast('2027-08-08'), null);
  useOrderCalendar(true);
  assert.equal(name('2027-08-08'), 'St. Dominic');
  assert.equal(name('2027-01-28'), 'St. Thomas Aquinas');
  assert.equal(name('2026-04-05'), 'Easter Sunday'); // the universal day keeps its place
  useOrderCalendar(false);
  assert.equal(feast('2027-01-28'), null);
});
