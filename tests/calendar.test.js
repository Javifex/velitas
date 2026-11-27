import test from 'node:test';
import assert from 'node:assert/strict';
import { calendarMonth, dateKey, moveMonth } from '../dist/calendar.js';

test('local date keys and month navigation preserve calendar dates across years', () => {
  assert.equal(dateKey(new Date(2026, 0, 5, 23, 45)), '2026-01-05');
  assert.equal(moveMonth('2026-12', 1), '2027-01');
  assert.equal(moveMonth('2027-01', -1), '2026-12');
  assert.equal(moveMonth('0099-12', 1), '0100-01');
});

test('month grids start on Monday and include leap day', () => {
  const mondayStart = calendarMonth([], '2021-02');
  assert.equal(mondayStart.length, 28);
  assert.equal(mondayStart[0].date, '2021-02-01');
  assert.equal(mondayStart.at(-1).date, '2021-02-28');

  const leapMonth = calendarMonth([], '2028-02');
  assert.equal(leapMonth.length, 35);
  assert.equal(leapMonth[0], null);
  assert.equal(leapMonth[1].date, '2028-02-01');
  assert.equal(leapMonth[29].date, '2028-02-29');
  assert.equal(leapMonth[30], null);
  assert.equal(calendarMonth([], '2026-11').length, 42);
});

test('a day groups the original orders in input order and ignores undated and other-month orders', () => {
  const first = Object.freeze({ id: 'first', dueDate: '2026-12-31' });
  const second = Object.freeze({ id: 'second', dueDate: '2026-12-31' });
  const orders = Object.freeze([first, { id: 'other', dueDate: '2027-01-01' }, { id: 'undated', dueDate: '' }, second]);
  const days = calendarMonth(orders, '2026-12').filter(Boolean);

  assert.equal(days.length, 31);
  assert.deepEqual(days[0], { date: '2026-12-01', orders: [] });
  assert.deepEqual(days.flatMap(day => day.orders), [first, second]);
  assert.strictEqual(days.at(-1).orders[0], first);
  assert.strictEqual(days.at(-1).orders[1], second);
});
