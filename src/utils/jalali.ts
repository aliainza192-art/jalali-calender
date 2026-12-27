import type { GregorianDate, HijriDate, JalaliDate } from '../types/calendar';

export const JALALI_MONTHS = [
  'فروردین',
  'اردیبهشت',
  'خرداد',
  'تیر',
  'مرداد',
  'شهریور',
  'مهر',
  'آبان',
  'آذر',
  'دی',
  'بهمن',
  'اسفند',
] as const;

export const GREGORIAN_MONTHS_FA = [
  'ژانویه',
  'فوریه',
  'مارس',
  'آوریل',
  'مه',
  'ژوئن',
  'ژوئیه',
  'اوت',
  'سپتامبر',
  'اکتبر',
  'نوامبر',
  'دسامبر',
] as const;

export const GREGORIAN_MONTHS_EN = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
] as const;

export const HIJRI_MONTHS_FA = [
  'محرم',
  'صفر',
  'ربیع‌الاول',
  'ربیع‌الثانی',
  'جمادی‌الاول',
  'جمادی‌الثانی',
  'رجب',
  'شعبان',
  'رمضان',
  'شوال',
  'ذی‌القعده',
  'ذی‌الحجه',
] as const;

export const WEEKDAYS_FA = [
  'شنبه',
  'یکشنبه',
  'دوشنبه',
  'سه‌شنبه',
  'چهارشنبه',
  'پنج‌شنبه',
  'جمعه',
] as const;

export const WEEKDAYS_SHORT_FA = ['ش', 'ی', 'د', 'س', 'چ', 'پ', 'ج'] as const;

// Borkowski breaks for accurate Jalali leap years (-61 to 3177)
const BREAKS = [
  -61, 9, 38, 199, 426, 686, 756, 818, 1111, 1181, 1210,
  1635, 2060, 2097, 2192, 2262, 2324, 2394, 2456, 3178,
];

function div(a: number, b: number): number {
  return Math.trunc(a / b);
}

function mod(a: number, b: number): number {
  return a - Math.trunc(a / b) * b;
}

function jalCal(jy: number): { leap: number; gy: number; march: number } {
  const bl = BREAKS.length;
  const gy = jy + 621;
  let leapJ = -14;
  let jp = BREAKS[0];
  let jump = 0;

  if (jy < jp || jy >= BREAKS[bl - 1]) {
    throw new Error(`Invalid Jalali year: ${jy}`);
  }

  for (let i = 1; i < bl; i += 1) {
    const jm = BREAKS[i];
    jump = jm - jp;
    if (jy < jm) break;
    leapJ = leapJ + div(jump, 33) * 8 + div(mod(jump, 33), 4);
    jp = jm;
  }

  let n = jy - jp;
  leapJ = leapJ + div(n, 33) * 8 + div(mod(n, 33) + 3, 4);
  if (mod(jump, 33) === 4 && jump - n === 4) {
    leapJ += 1;
  }

  const leapG = div(gy, 4) - div((div(gy, 100) + 1) * 3, 4) - 150;
  const march = 20 + leapJ - leapG;

  if (jump - n < 6) {
    n = n - jump + div(jump + 4, 33) * 33;
  }

  let leap = mod(mod(n + 1, 33) - 1, 4);
  if (leap === -1) leap = 4;

  return { leap, gy, march };
}

function g2d(gy: number, gm: number, gd: number): number {
  let d =
    div((gy + div(gm - 8, 6) + 100100) * 1461, 4) +
    div(153 * mod(gm + 9, 12) + 2, 5) +
    gd -
    34840408;
  d = d - div(div(gy + 100100 + div(gm - 8, 6), 100) * 3, 4) + 752;
  return d;
}

function d2g(jdn: number): GregorianDate {
  let j = 4 * jdn + 139361631;
  j = j + div(div(4 * jdn + 183187720, 146097) * 3, 4) * 4 - 3908;
  const i = div(mod(j, 1461), 4) * 5 + 308;
  const gd = div(mod(i, 153), 5) + 1;
  const gm = mod(div(i, 153), 12) + 1;
  const gy = div(j, 1461) - 100100 + div(8 - gm, 6);
  return { gy, gm, gd };
}

function j2d(jy: number, jm: number, jd: number): number {
  const r = jalCal(jy);
  return g2d(r.gy, 3, r.march) + (jm - 1) * 31 - div(jm, 7) * (jm - 7) + jd - 1;
}

function d2j(jdn: number): JalaliDate {
  const gy = d2g(jdn).gy;
  let jy = gy - 621;
  const r = jalCal(jy);
  const jdn1f = g2d(gy, 3, r.march);
  let k = jdn - jdn1f;

  if (k >= 0) {
    if (k <= 185) {
      const jm = 1 + div(k, 31);
      const jd = mod(k, 31) + 1;
      return { jy, jm, jd };
    }
    k -= 186;
  } else {
    jy -= 1;
    k += 179;
    if (r.leap === 1) k += 1;
  }
  const jm = 7 + div(k, 30);
  const jd = mod(k, 30) + 1;
  return { jy, jm, jd };
}

export function gregorianToJalali(gy: number, gm: number, gd: number): JalaliDate {
  return d2j(g2d(gy, gm, gd));
}

export function jalaliToGregorian(jy: number, jm: number, jd: number): GregorianDate {
  return d2g(j2d(jy, jm, jd));
}

export function isJalaliLeapYear(jy: number): boolean {
  try {
    return jalCal(jy).leap === 0;
  } catch {
    return false;
  }
}

export function isGregorianLeapYear(gy: number): boolean {
  return (gy % 4 === 0 && gy % 100 !== 0) || gy % 400 === 0;
}

export function jalaliMonthLength(jy: number, jm: number): number {
  if (jm <= 6) return 31;
  if (jm <= 11) return 30;
  return isJalaliLeapYear(jy) ? 30 : 29;
}

export function gregorianMonthLength(gy: number, gm: number): number {
  return new Date(gy, gm, 0).getDate();
}

// 0 = شنبه (Saturday), 1 = یکشنبه (Sunday) ... 6 = جمعه (Friday)
export function getPersianWeekday(gy: number, gm: number, gd: number): number {
  const jsDay = new Date(Date.UTC(gy, gm - 1, gd)).getUTCDay(); // 0 = Sun, 6 = Sat
  return (jsDay + 1) % 7;
}

export function getJalaliWeekday(jy: number, jm: number, jd: number): number {
  const g = jalaliToGregorian(jy, jm, jd);
  return getPersianWeekday(g.gy, g.gm, g.gd);
}

/** Counts a weekday in the half-open range [start, start + dayCount) in O(1). */
export function countWeekdayOccurrences(
  start: JalaliDate,
  weekdayIndex: number,
  dayCount: number
): number {
  if (!Number.isFinite(dayCount) || dayCount <= 0) return 0;
  const target = ((Math.trunc(weekdayIndex) % 7) + 7) % 7;
  const wholeWeeks = Math.floor(dayCount / 7);
  const remainingDays = Math.floor(dayCount) % 7;
  const firstWeekday = getJalaliWeekday(start.jy, start.jm, start.jd);
  let count = wholeWeeks;
  for (let offset = 0; offset < remainingDays; offset += 1) {
    if ((firstWeekday + offset) % 7 === target) count += 1;
  }
  return count;
}

// Exact official Iranian lunar month starts (مرکز تقویم مؤسسه ژئوفیزیک دانشگاه تهران / time.ir / bahesab.ir)
// Entries are [Gregorian YYYY-MM-DD, Hijri Year, Hijri Month] sorted ascending.
const IRAN_HIJRI_STARTS_RAW: [string, number, number][] = [
  // 1446 AH (end of 1403 / early 1404)
  ['2025-03-02', 1446, 9], // 1403/12/12 -> 1404/01/02 شهادت امام علی (21 رمضان)
  ['2025-03-31', 1446, 10], // 1404/01/11 عید فطر
  ['2025-04-29', 1446, 11],
  ['2025-05-28', 1446, 12], // 1404/03/07 -> 1404/03/16 عید قربان
  // 1447 AH (1404)
  ['2025-06-27', 1447, 1],  // 1404/04/06 -> 14-15 تیر تاسوعا/عاشورا
  ['2025-07-26', 1447, 2],  // 1404/05/04 -> 23 مرداد اربعین، 31 مرداد رحلت
  ['2025-08-25', 1447, 3],  // 1404/06/03 -> 10 شهریور عسکری، 19 شهریور میلاد پیامبر
  ['2025-09-23', 1447, 4],
  ['2025-10-23', 1447, 5],
  ['2025-11-22', 1447, 6],  // 1404/09/01 -> 3 آذر فاطمیه
  ['2025-12-22', 1447, 7],  // 1404/10/01 -> 13 دی روز پدر، 27 دی مبعث
  ['2026-01-21', 1447, 8],  // 1404/11/01 -> 15 بهمن نیمه شعبان
  ['2026-02-19', 1447, 9],  // 1404/11/30 -> 20 اسفند شهادت امام علی
  ['2026-03-21', 1447, 10], // 1405/01/01 عید فطر ۱۴۰۵
  ['2026-04-19', 1447, 11], // 1405/01/30 ولادت حضرت معصومه
  ['2026-05-18', 1447, 12], // 1405/02/28 -> 6 خرداد قربان، 14 خرداد غدیر
  // 1448 AH (1405)
  ['2026-06-16', 1448, 1],  // 1405/03/26 -> 3-4 تیر تاسوعا و عاشورا
  ['2026-07-16', 1448, 2],  // 1405/04/25 -> 13 مرداد اربعین، 21 رحلت، 22 شهادت امام رضا (29 صفر)
  ['2026-08-14', 1448, 3],  // 1405/05/23 -> 30 مرداد عسکری، 8 شهریور میلاد پیامبر
  ['2026-09-13', 1448, 4],  // 1405/06/22
  ['2026-10-12', 1448, 5],  // 1405/07/20 -> 24 مهر روز پرستار (5 جمادی‌الاول)
  ['2026-11-11', 1448, 6],  // 1405/08/20 -> 22 آبان فاطمیه، 9 آذر روز مادر
  ['2026-12-11', 1448, 7],  // 1405/09/20 -> 2 دی روز پدر، 16 دی مبعث
  ['2027-01-10', 1448, 8],  // 1405/10/20 -> 22 دی امام حسین، 4 بهمن نیمه شعبان
  ['2027-02-08', 1448, 9],  // 1405/11/19 -> 9 اسفند شهادت امام علی
  ['2027-03-10', 1448, 10], // 1405/12/19 عید فطر ۱۴۰۵
  // 1448 AH end / 1449 AH (1406)
  ['2027-04-08', 1448, 11], // 1406/01/19
  ['2027-05-08', 1448, 12], // 1406/02/18 -> 27 اردیبهشت قربان، 4 خرداد غدیر
  ['2027-06-06', 1449, 1],  // 1406/03/16 -> 24-25 خرداد تاسوعا و عاشورا
  ['2027-07-06', 1449, 2],  // 1406/04/15 -> 2 مرداد اربعین، 11 رحلت، 12 شهادت امام رضا (29 صفر)
  ['2027-08-04', 1449, 3],  // 1406/05/13 -> 20 مرداد عسکری، 29 مرداد میلاد پیامبر
  ['2027-09-03', 1449, 4],  // 1406/06/12 (29 days)
  ['2027-10-02', 1449, 5],  // 1406/07/10 (29 days)
  ['2027-10-31', 1449, 6],  // 1406/08/09 -> 11 آبان فاطمیه (3 جمادی‌الثانی)
  ['2027-11-30', 1449, 7],  // 1406/09/09 -> 21 آذر روز پدر (13 رجب)، 5 دی مبعث (27 رجب)
  ['2027-12-30', 1449, 8],  // 1406/10/09 -> 23 دی نیمه شعبان (15 شعبان)
  ['2028-01-28', 1449, 9],  // 1406/11/08 -> 28 بهمن شهادت امام علی (21 رمضان)
  ['2028-02-27', 1449, 10], // 1406/12/08 عید فطر ۱۴۰۶
  ['2028-03-28', 1449, 11], // 1407/01/09 (boundary sentinel for Ramadan 1449 length)
];

const IRAN_HIJRI_TABLE = IRAN_HIJRI_STARTS_RAW.map(([iso, hy, hm]) => {
  const [y, m, d] = iso.split('-').map(Number);
  return { jdn: g2d(y, m, d), hy, hm };
});

function lookupOfficialIranHijri(jdn: number): HijriDate | null {
  const first = IRAN_HIJRI_TABLE[0];
  const last = IRAN_HIJRI_TABLE[IRAN_HIJRI_TABLE.length - 1];
  if (jdn < first.jdn || jdn >= last.jdn) return null;

  for (let i = IRAN_HIJRI_TABLE.length - 2; i >= 0; i -= 1) {
    if (jdn >= IRAN_HIJRI_TABLE[i].jdn) {
      return {
        hy: IRAN_HIJRI_TABLE[i].hy,
        hm: IRAN_HIJRI_TABLE[i].hm,
        hd: jdn - IRAN_HIJRI_TABLE[i].jdn + 1,
      };
    }
  }
  return null;
}

export function isLastDayOfHijriMonth(gy: number, gm: number, gd: number, offsetDays = 0): boolean {
  const todayH = gregorianToHijri(gy, gm, gd, offsetDays);
  const tomorrowH = gregorianToHijri(gy, gm, gd + 1, offsetDays);
  return todayH.hm !== tomorrowH.hm;
}

// Hijri conversion using verified official Iranian crescent table for 1404-1406,
// falling back to Intl islamic-umalqura for distant years
const hijriFormatter = (() => {
  try {
    return new Intl.DateTimeFormat('en-US-u-ca-islamic-umalqura-nu-latn', {
      year: 'numeric',
      month: 'numeric',
      day: 'numeric',
      timeZone: 'UTC',
    });
  } catch {
    return null;
  }
})();

function fallbackGregorianToHijri(gy: number, gm: number, gd: number): HijriDate {
  const jdn = g2d(gy, gm, gd);
  let l = jdn - 1948440 + 10632;
  const n = Math.floor((l - 1) / 10631);
  l = l - 10631 * n + 354;
  const j =
    Math.floor((10985 - l) / 5316) * Math.floor((50 * l) / 17719) +
    Math.floor(l / 5670) * Math.floor((43 * l) / 15238);
  l =
    l -
    Math.floor((30 - j) / 15) * Math.floor((17719 * j) / 50) -
    Math.floor(j / 16) * Math.floor((15238 * j) / 43) +
    29;
  const hm = Math.floor((24 * l) / 709);
  const hd = l - Math.floor((709 * hm) / 24);
  const hy = 30 * n + j - 30;
  return { hy, hm, hd };
}

export function gregorianToHijri(gy: number, gm: number, gd: number, offsetDays = 0): HijriDate {
  const targetJdn = g2d(gy, gm, gd) + offsetDays;
  const official = lookupOfficialIranHijri(targetJdn);
  if (official) return official;

  const dt = new Date(Date.UTC(gy, gm - 1, gd + offsetDays, 12, 0, 0));
  if (hijriFormatter) {
    try {
      const parts = hijriFormatter.formatToParts(dt);
      const hy = Number(parts.find((p) => p.type === 'year')?.value);
      const hm = Number(parts.find((p) => p.type === 'month')?.value);
      const hd = Number(parts.find((p) => p.type === 'day')?.value);
      if (hy && hm && hd) {
        return { hy, hm, hd };
      }
    } catch {
      // Fallback below
    }
  }
  return fallbackGregorianToHijri(dt.getUTCFullYear(), dt.getUTCMonth() + 1, dt.getUTCDate());
}

// Convert Hijri to approximate Gregorian by searching around estimated JDN
export function hijriToGregorian(hy: number, hm: number, hd: number, offsetDays = 0): GregorianDate {
  const approxJdn =
    Math.floor((11 * hy + 3) / 30) +
    354 * hy +
    30 * hm -
    Math.floor((hm - 1) / 2) +
    hd +
    1948440 -
    385;
  for (let delta = -4; delta <= 4; delta += 1) {
    const g = d2g(approxJdn + delta);
    const h = gregorianToHijri(g.gy, g.gm, g.gd, offsetDays);
    if (h.hy === hy && h.hm === hm && h.hd === hd) {
      return g;
    }
  }
  return d2g(approxJdn);
}

export function getTodayJalali(): JalaliDate {
  const now = new Date();
  return gregorianToJalali(now.getFullYear(), now.getMonth() + 1, now.getDate());
}

export function makeDateKey(jy: number, jm: number, jd: number): string {
  return `${jy}-${String(jm).padStart(2, '0')}-${String(jd).padStart(2, '0')}`;
}

export function isSameJalali(a: JalaliDate, b: JalaliDate): boolean {
  return a.jy === b.jy && a.jm === b.jm && a.jd === b.jd;
}

export function compareJalali(a: JalaliDate, b: JalaliDate): number {
  if (a.jy !== b.jy) return a.jy - b.jy;
  if (a.jm !== b.jm) return a.jm - b.jm;
  return a.jd - b.jd;
}

export function addJalaliDays(j: JalaliDate, delta: number): JalaliDate {
  const jdn = j2d(j.jy, j.jm, j.jd) + delta;
  return d2j(jdn);
}

export function diffJalaliDays(a: JalaliDate, b: JalaliDate): number {
  return j2d(b.jy, b.jm, b.jd) - j2d(a.jy, a.jm, a.jd);
}

export function getDayOfYear(j: JalaliDate): number {
  let sum = j.jd;
  for (let m = 1; m < j.jm; m += 1) {
    sum += jalaliMonthLength(j.jy, m);
  }
  return sum;
}

export function getDaysInJalaliYear(jy: number): number {
  return isJalaliLeapYear(jy) ? 366 : 365;
}

export function getSeasonInfo(jm: number): { name: string; colorClass: string } {
  if (jm <= 3) return { name: 'بهار', colorClass: 'text-emerald-300' };
  if (jm <= 6) return { name: 'تابستان', colorClass: 'text-amber-300' };
  if (jm <= 9) return { name: 'پاییز', colorClass: 'text-orange-300' };
  return { name: 'زمستان', colorClass: 'text-sky-300' };
}

export function calculateAgeDetails(birth: JalaliDate, ref: JalaliDate): {
  years: number;
  months: number;
  days: number;
  totalDays: number;
  daysUntilNextBirthday: number;
  birthWeekday: string;
} {
  let years = ref.jy - birth.jy;
  let months = ref.jm - birth.jm;
  let days = ref.jd - birth.jd;

  if (days < 0) {
    months -= 1;
    const prevMonth = ref.jm === 1 ? 12 : ref.jm - 1;
    const prevYear = ref.jm === 1 ? ref.jy - 1 : ref.jy;
    days += jalaliMonthLength(prevYear, prevMonth);
  }
  if (months < 0) {
    years -= 1;
    months += 12;
  }

  const totalDays = Math.max(0, diffJalaliDays(birth, ref));

  // Next birthday calculation (handling 30 Esfand in non-leap years)
  let nextYear = ref.jy;
  let nextDay = birth.jm === 12 && birth.jd === 30 && !isJalaliLeapYear(nextYear) ? 29 : birth.jd;
  let nextBday: JalaliDate = { jy: nextYear, jm: birth.jm, jd: nextDay };
  if (compareJalali(nextBday, ref) <= 0) {
    nextYear += 1;
    nextDay = birth.jm === 12 && birth.jd === 30 && !isJalaliLeapYear(nextYear) ? 29 : birth.jd;
    nextBday = { jy: nextYear, jm: birth.jm, jd: nextDay };
  }

  const daysUntilNextBirthday = diffJalaliDays(ref, nextBday);
  const birthWeekday = WEEKDAYS_FA[getJalaliWeekday(birth.jy, birth.jm, birth.jd)];

  return {
    years: Math.max(0, years),
    months: Math.max(0, months),
    days: Math.max(0, days),
    totalDays,
    daysUntilNextBirthday,
    birthWeekday,
  };
}

const PERSIAN_DIGITS = ['۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹'];

export function toPersianDigits(input: string | number, enabled = true): string {
  const str = String(input);
  if (!enabled) return str;
  return str.replace(/\d/g, (d) => PERSIAN_DIGITS[Number(d)]);
}

export function toEnglishDigits(input: string): string {
  return input
    .replace(/[۰-۹]/g, (d) => String(d.charCodeAt(0) - 1776))
    .replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 1632));
}

export function normalizePersianText(input: string): string {
  return toEnglishDigits(input)
    .toLowerCase()
    .replace(/ي/g, 'ی')
    .replace(/ك/g, 'ک')
    .replace(/ة/g, 'ه')
    .replace(/[أإآ]/g, 'ا')
    .replace(/\u200c/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function formatGregorianLabel(g: GregorianDate, usePersian: boolean, short = false): string {
  const m = short ? GREGORIAN_MONTHS_FA[g.gm - 1] : GREGORIAN_MONTHS_FA[g.gm - 1];
  return `${toPersianDigits(g.gd, usePersian)} ${m} ${toPersianDigits(g.gy, usePersian)}`;
}

export function formatHijriLabel(h: HijriDate, usePersian: boolean): string {
  return `${toPersianDigits(h.hd, usePersian)} ${HIJRI_MONTHS_FA[h.hm - 1]} ${toPersianDigits(h.hy, usePersian)}`;
}
