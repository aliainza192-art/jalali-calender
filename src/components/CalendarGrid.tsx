import { useMemo, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Calendar as CalendarIcon } from 'lucide-react';
import type { JalaliDate, UserNote } from '../types/calendar';
import {
  JALALI_MONTHS,
  WEEKDAYS_SHORT_FA,
  getJalaliWeekday,
  getTodayJalali,
  gregorianToHijri,
  isJalaliLeapYear,
  isSameJalali,
  jalaliMonthLength,
  jalaliToGregorian,
  makeDateKey,
  toPersianDigits,
} from '../utils/jalali';
import { getOccasionsForDate } from '../data/occasions';

interface CalendarGridProps {
  viewYear: number;
  viewMonth: number;
  selectedDate: JalaliDate;
  notes: UserNote[];
  usePersianDigits: boolean;
  showSecondaryDates: boolean;
  hijriOffset: number;
  onSelectDate: (date: JalaliDate) => void;
  onChangeMonth: (year: number, month: number) => void;
  onGoToday: () => void;
}

export function CalendarGrid({
  viewYear,
  viewMonth,
  selectedDate,
  notes,
  usePersianDigits,
  showSecondaryDates,
  hijriOffset,
  onSelectDate,
  onChangeMonth,
  onGoToday,
}: CalendarGridProps) {
  const [pickerOpen, setPickerOpen] = useState(false);
  const touchStartX = useRef<number | null>(null);
  const todayKey = new Date().toDateString();
  const today = useMemo(() => getTodayJalali(), [todayKey]);

  const notesByDate = useMemo(() => {
    const map = new Map<string, number>();
    for (const n of notes) {
      map.set(n.dateKey, (map.get(n.dateKey) || 0) + 1);
    }
    return map;
  }, [notes]);

  const cells = useMemo(() => {
    const daysInMonth = jalaliMonthLength(viewYear, viewMonth);
    const firstWeekday = getJalaliWeekday(viewYear, viewMonth, 1); // 0 = شنبه
    const prevMonth = viewMonth === 1 ? 12 : viewMonth - 1;
    const prevYear = viewMonth === 1 ? viewYear - 1 : viewYear;
    const prevDays = jalaliMonthLength(prevYear, prevMonth);

    const nextMonth = viewMonth === 12 ? 1 : viewMonth + 1;
    const nextYear = viewMonth === 12 ? viewYear + 1 : viewYear;

    const list: { date: JalaliDate; inCurrentMonth: boolean; weekdayIndex: number }[] = [];

    for (let i = firstWeekday - 1; i >= 0; i -= 1) {
      list.push({
        date: { jy: prevYear, jm: prevMonth, jd: prevDays - i },
        inCurrentMonth: false,
        weekdayIndex: list.length % 7,
      });
    }
    for (let d = 1; d <= daysInMonth; d += 1) {
      list.push({
        date: { jy: viewYear, jm: viewMonth, jd: d },
        inCurrentMonth: true,
        weekdayIndex: list.length % 7,
      });
    }
    const targetLen = list.length > 35 ? 42 : 35;
    let nextDay = 1;
    while (list.length < targetLen) {
      list.push({
        date: { jy: nextYear, jm: nextMonth, jd: nextDay },
        inCurrentMonth: false,
        weekdayIndex: list.length % 7,
      });
      nextDay += 1;
    }

    return list.map((cell) => {
      const g = jalaliToGregorian(cell.date.jy, cell.date.jm, cell.date.jd);
      const h = gregorianToHijri(g.gy, g.gm, g.gd, hijriOffset);
      const occasions = getOccasionsForDate(cell.date, hijriOffset);
      const hasOfficialHoliday = occasions.some((o) => o.isHoliday);
      const isFriday = cell.weekdayIndex === 6;
      const key = makeDateKey(cell.date.jy, cell.date.jm, cell.date.jd);
      const noteCount = notesByDate.get(key) || 0;
      return {
        ...cell,
        g,
        h,
        occasions,
        hasOfficialHoliday,
        isHoliday: isFriday || hasOfficialHoliday,
        isFriday,
        isToday: isSameJalali(cell.date, today),
        isSelected: isSameJalali(cell.date, selectedDate),
        noteCount,
      };
    });
  }, [viewYear, viewMonth, selectedDate, today, hijriOffset, notesByDate]);

  const monthGStart = useMemo(() => jalaliToGregorian(viewYear, viewMonth, 1), [viewYear, viewMonth]);
  const monthGEnd = useMemo(
    () => jalaliToGregorian(viewYear, viewMonth, jalaliMonthLength(viewYear, viewMonth)),
    [viewYear, viewMonth]
  );

  const monthHStart = useMemo(
    () => gregorianToHijri(monthGStart.gy, monthGStart.gm, monthGStart.gd, hijriOffset),
    [monthGStart, hijriOffset]
  );
  const monthHEnd = useMemo(
    () => gregorianToHijri(monthGEnd.gy, monthGEnd.gm, monthGEnd.gd, hijriOffset),
    [monthGEnd, hijriOffset]
  );

  const handlePrev = () => {
    if (viewMonth === 1) onChangeMonth(viewYear - 1, 12);
    else onChangeMonth(viewYear, viewMonth - 1);
  };

  const handleNext = () => {
    if (viewMonth === 12) onChangeMonth(viewYear + 1, 1);
    else onChangeMonth(viewYear, viewMonth + 1);
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null) return;
    const dx = e.changedTouches[0].clientX - touchStartX.current;
    touchStartX.current = null;
    if (Math.abs(dx) < 55) return;
    // In RTL Persian layout, dragging right reveals previous month; dragging left reveals next month
    if (dx > 0) handlePrev();
    else handleNext();
  };

  const isViewingTodayMonth = viewYear === today.jy && viewMonth === today.jm;
  const gregMonthRange =
    monthGStart.gm === monthGEnd.gm
      ? `${monthGStart.gy}/${monthGStart.gm}`
      : `${monthGStart.gy}/${monthGStart.gm} – ${monthGEnd.gy}/${monthGEnd.gm}`;
  const hijriMonthRange =
    monthHStart.hm === monthHEnd.hm
      ? `${monthHStart.hy}/${monthHStart.hm}`
      : `${monthHStart.hy}/${monthHStart.hm} – ${monthHEnd.hy}/${monthHEnd.hm}`;

  return (
    <section
      className="glass-panel rounded-3xl p-3 sm:p-6 w-full min-w-0 overflow-hidden transition-all duration-200"
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      aria-label="شبکه ماهانه تقویم جلالی"
    >
      {/* Top month controls */}
      <div className="flex flex-wrap items-center justify-between gap-2 sm:gap-3 mb-4 sm:mb-5 min-w-0">
        <div className="flex items-center gap-2 min-w-0 flex-1">
          <button
            type="button"
            onClick={() => setPickerOpen((o) => !o)}
            className="text-right group rounded-2xl px-2 py-1.5 -mx-2 hover:bg-white/10 dark:hover:bg-white/10 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-400"
            aria-expanded={pickerOpen}
          >
            <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
              <h2 className="text-xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
                {JALALI_MONTHS[viewMonth - 1]}
              </h2>
              <span className="text-xl sm:text-2xl font-light text-teal-700 dark:text-teal-300 tabular-nums">
                {toPersianDigits(viewYear, usePersianDigits)}
              </span>
            </div>
            <div className="text-[10px] sm:text-xs text-slate-700 dark:text-slate-300/90 mt-1 flex flex-wrap items-center gap-x-1.5 gap-y-0.5 tabular-nums leading-relaxed">
              <span>{toPersianDigits(gregMonthRange, usePersianDigits)} میلادی</span>
              <span aria-hidden="true">·</span>
              <span>{toPersianDigits(hijriMonthRange, usePersianDigits)} قمری</span>
              {isJalaliLeapYear(viewYear) && (
                <>
                  <span aria-hidden="true">·</span>
                  <span>کبیسه</span>
                </>
              )}
            </div>
          </button>
        </div>

        <div className="flex items-center gap-1.5 shrink-0 ms-auto">
          {!isViewingTodayMonth && (
            <button
              type="button"
              onClick={onGoToday}
              className="h-10 px-3 rounded-xl glass-subtle text-xs font-medium text-teal-800 dark:text-teal-200 hover:bg-teal-500/20 transition-colors flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
            >
              <CalendarIcon className="w-3.5 h-3.5" />
              <span>امروز</span>
            </button>
          )}
          <button
            type="button"
            onClick={handlePrev}
            aria-label="ماه قبل"
            className="w-11 h-11 rounded-xl glass-subtle flex items-center justify-center text-slate-900 dark:text-white hover:bg-white/15 transition-colors cursor-pointer"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
          <button
            type="button"
            onClick={handleNext}
            aria-label="ماه بعد"
            className="w-11 h-11 rounded-xl glass-subtle flex items-center justify-center text-slate-900 dark:text-white hover:bg-white/15 transition-colors cursor-pointer"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Inline quick Month / Year jump picker */}
      {pickerOpen && (
        <div className="mb-5 p-4 rounded-2xl glass-subtle space-y-4">
          <div className="flex items-center justify-between gap-3">
            <span className="text-xs font-medium text-slate-700 dark:text-slate-300">
              انتخاب سریع سال و ماه
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => onChangeMonth(viewYear - 1, viewMonth)}
                className="w-9 h-9 rounded-lg glass-subtle text-sm font-medium hover:bg-white/15 cursor-pointer"
                aria-label="سال قبل"
              >
                −
              </button>
              <input
                type="number"
                value={viewYear}
                min={1300}
                max={1500}
                onChange={(e) => {
                  const y = Number(e.target.value);
                  if (y >= 1300 && y <= 1500) onChangeMonth(y, viewMonth);
                }}
                className="w-20 h-9 text-center rounded-lg bg-white/60 dark:bg-slate-900/60 border border-slate-900/15 dark:border-white/20 text-sm font-semibold tabular-nums focus:outline-none focus:ring-2 focus:ring-teal-400"
              />
              <button
                type="button"
                onClick={() => onChangeMonth(viewYear + 1, viewMonth)}
                className="w-9 h-9 rounded-lg glass-subtle text-sm font-medium hover:bg-white/15 cursor-pointer"
                aria-label="سال بعد"
              >
                +
              </button>
            </div>
          </div>
          <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
            {JALALI_MONTHS.map((mName, idx) => {
              const mNum = idx + 1;
              const active = mNum === viewMonth;
              return (
                <button
                  key={mName}
                  type="button"
                  onClick={() => {
                    onChangeMonth(viewYear, mNum);
                    setPickerOpen(false);
                  }}
                  className={`h-10 rounded-xl text-xs font-medium transition-colors cursor-pointer ${
                    active
                      ? 'bg-teal-500 text-slate-950 font-semibold'
                      : 'hover:bg-white/15 text-slate-800 dark:text-slate-100 glass-subtle'
                  }`}
                >
                  {mName}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Weekday header */}
      <div className="grid grid-cols-7 gap-0.5 sm:gap-1.5 mb-2 text-center min-w-0">
        {WEEKDAYS_SHORT_FA.map((day, idx) => (
          <div
            key={day}
            className={`text-xs font-semibold py-2 ${
              idx === 6
                ? 'text-rose-700 dark:text-rose-300'
                : 'text-slate-700 dark:text-slate-300'
            }`}
          >
            <span className="sm:hidden">{day}</span>
            <span className="hidden sm:inline">
              {['شنبه', 'یکشنبه', 'دوشنبه', 'سه‌شنبه', 'چهارشنبه', 'پنج‌شنبه', 'جمعه'][idx]}
            </span>
          </div>
        ))}
      </div>

      {/* Days grid */}
      <div className="grid grid-cols-7 gap-0.5 sm:gap-1.5 min-w-0">
        {cells.map((cell) => {
          const { date, g, h, inCurrentMonth, isHoliday, isToday, isSelected, occasions, noteCount } =
            cell;
          const key = makeDateKey(date.jy, date.jm, date.jd);
          const firstOccasionTitle = occasions[0]?.title;

          return (
            <button
              key={key}
              type="button"
              onClick={() => onSelectDate(date)}
              title={occasions.length > 0 ? occasions.map((o) => o.title).join(' · ') : isHoliday ? 'جمعه (تعطیل)' : undefined}
              aria-label={`${toPersianDigits(date.jd, usePersianDigits)} ${JALALI_MONTHS[date.jm - 1]} ${toPersianDigits(date.jy, usePersianDigits)}${isHoliday ? ' (تعطیل)' : ''}${firstOccasionTitle ? ` - ${firstOccasionTitle}` : ''}`}
              aria-pressed={isSelected}
              className={[
                'relative flex flex-col items-center justify-center rounded-2xl transition-all duration-150 cursor-pointer',
                'min-h-[48px] sm:min-h-[68px] min-w-0 p-0.5 sm:p-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-400',
                inCurrentMonth ? 'opacity-100' : 'opacity-35',
                isSelected
                  ? 'bg-teal-500/28 dark:bg-teal-400/25 ring-2 ring-teal-500 dark:ring-teal-300'
                  : isToday
                  ? 'bg-white/35 dark:bg-white/14 ring-1 ring-slate-900/30 dark:ring-white/45'
                  : 'hover:bg-white/25 dark:hover:bg-white/10',
              ].join(' ')}
            >
              {/* Primary Jalali day number */}
              <span
                className={[
                  'text-base sm:text-xl font-semibold tabular-nums leading-none',
                  isHoliday
                    ? 'text-rose-700 dark:text-rose-300'
                    : isSelected
                    ? 'text-slate-950 dark:text-white'
                    : 'text-slate-900 dark:text-slate-50',
                ].join(' ')}
              >
                {toPersianDigits(date.jd, usePersianDigits)}
              </span>

              {/* Secondary Gregorian & Hijri day numbers */}
              {showSecondaryDates && (
                <div className="mt-1.5 flex items-center justify-center gap-1.5 text-[10px] leading-none tabular-nums text-slate-700/85 dark:text-slate-300/80">
                  <span title="میلادی">{g.gd}</span>
                  <span className="opacity-40">/</span>
                  <span title="قمری">{toPersianDigits(h.hd, usePersianDigits)}</span>
                </div>
              )}

              {/* Subtle bottom indicator bars for occasion & note */}
              <div className="absolute bottom-1.5 flex items-center gap-1">
                {occasions.length > 0 && (
                  <span
                    className={`w-1.5 h-1.5 rounded-full ${
                      cell.hasOfficialHoliday
                        ? 'bg-rose-500 dark:bg-rose-400'
                        : 'bg-teal-600 dark:bg-teal-300'
                    }`}
                  />
                )}
                {noteCount > 0 && (
                  <span className="w-1.5 h-1.5 rounded-full bg-amber-500 dark:bg-amber-300" />
                )}
              </div>
            </button>
          );
        })}
      </div>

      {/* Quiet Legend */}
      <div className="mt-5 pt-4 border-t border-slate-900/10 dark:border-white/10 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-700 dark:text-slate-300">
        <div className="flex flex-wrap items-center gap-4">
          <span className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-rose-500 dark:bg-rose-400" />
            <span>تعطیل رسمی</span>
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-teal-600 dark:bg-teal-300" />
            <span>مناسبت</span>
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-amber-500 dark:bg-amber-300" />
            <span>یادداشت شخصی</span>
          </span>
        </div>
        <span className="opacity-75">برای تغییر ماه روی دکمه‌ها بزنید یا بکشید</span>
      </div>
    </section>
  );
}
