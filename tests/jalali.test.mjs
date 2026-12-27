import assert from 'node:assert/strict';
import test from 'node:test';
import {
  addJalaliDays,
  countWeekdayOccurrences,
  getJalaliWeekday,
  gregorianToJalali,
  jalaliMonthLength,
  jalaliToGregorian,
} from '../src/utils/jalali.ts';

test('known Nowruz and current calendar dates convert correctly', () => {
  assert.deepEqual(gregorianToJalali(2025, 3, 21), { jy: 1404, jm: 1, jd: 1 });
  assert.deepEqual(gregorianToJalali(2026, 3, 21), { jy: 1405, jm: 1, jd: 1 });
  assert.deepEqual(gregorianToJalali(2026, 12, 27), { jy: 1405, jm: 10, jd: 6 });
});

test('Jalali leap-year month lengths are correct for known years', () => {
  assert.equal(jalaliMonthLength(1403, 12), 30);
  assert.equal(jalaliMonthLength(1404, 12), 29);
  assert.equal(jalaliMonthLength(1405, 12), 29);
});

test('Jalali to Gregorian conversion round-trips every day for 1400–1410', () => {
  for (let year = 1400; year <= 1410; year += 1) {
    for (let month = 1; month <= 12; month += 1) {
      for (let day = 1; day <= jalaliMonthLength(year, month); day += 1) {
        const gregorian = jalaliToGregorian(year, month, day);
        assert.deepEqual(gregorianToJalali(gregorian.gy, gregorian.gm, gregorian.gd), {
          jy: year, jm: month, jd: day,
        });
      }
    }
  }
});

test('weekday counting is exact for short, long, and zero-length ranges', () => {
  const starts = [
    { jy: 1405, jm: 1, jd: 1 },
    { jy: 1405, jm: 10, jd: 6 },
    { jy: 1403, jm: 12, jd: 25 },
  ];
  for (const start of starts) {
    for (const count of [0, 1, 6, 7, 8, 31, 366, 3660, 50000]) {
      for (let weekday = 0; weekday < 7; weekday += 1) {
        let expected = 0;
        for (let offset = 0; offset < count; offset += 1) {
          const date = addJalaliDays(start, offset);
          if (getJalaliWeekday(date.jy, date.jm, date.jd) === weekday) expected += 1;
        }
        assert.equal(countWeekdayOccurrences(start, weekday, count), expected);
      }
    }
  }
});
