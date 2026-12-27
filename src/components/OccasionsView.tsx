import { useMemo, useState } from 'react';
import { Search, ArrowLeft, CalendarCheck } from 'lucide-react';
import type { JalaliDate, OccasionCategory, UserNote } from '../types/calendar';
import {
  JALALI_MONTHS,
  WEEKDAYS_FA,
  getTodayJalali,
  normalizePersianText,
  toPersianDigits,
} from '../utils/jalali';
import { CATEGORY_LABELS, getNextOfficialHoliday, getYearOccasions } from '../data/occasions';

interface OccasionsViewProps {
  year: number;
  notes: UserNote[];
  usePersianDigits: boolean;
  hijriOffset: number;
  onJumpToDate: (date: JalaliDate) => void;
}

type FilterMode = 'all' | 'holiday' | OccasionCategory | 'notes';

const FILTER_OPTIONS: { id: FilterMode; label: string }[] = [
  { id: 'all', label: 'همه' },
  { id: 'holiday', label: 'تعطیل رسمی' },
  { id: 'national', label: 'ملی' },
  { id: 'ancient', label: 'باستانی' },
  { id: 'religious', label: 'مذهبی' },
  { id: 'international', label: 'جهانی' },
  { id: 'notes', label: 'یادداشت‌های من' },
];

export function OccasionsView({
  year,
  notes,
  usePersianDigits,
  hijriOffset,
  onJumpToDate,
}: OccasionsViewProps) {
  const [filter, setFilter] = useState<FilterMode>('all');
  const [query, setQuery] = useState('');
  const [inspectYear, setInspectYear] = useState(year);

  const todayKey = new Date().toDateString();
  const today = useMemo(() => getTodayJalali(), [todayKey]);
  const nextHoliday = useMemo(() => getNextOfficialHoliday(today, hijriOffset), [today, hijriOffset]);
  const allOccasions = useMemo(
    () => getYearOccasions(inspectYear, hijriOffset),
    [inspectYear, hijriOffset]
  );

  const totalHolidays = useMemo(
    () => allOccasions.filter((o) => o.isHoliday).length,
    [allOccasions]
  );

  const filteredOccasions = useMemo(() => {
    const q = normalizePersianText(query);
    return allOccasions.filter((occ) => {
      if (filter === 'holiday' && !occ.isHoliday) return false;
      if (
        filter !== 'all' &&
        filter !== 'holiday' &&
        filter !== 'notes' &&
        occ.category !== filter
      ) {
        return false;
      }
      if (!q) return true;
      return (
        normalizePersianText(occ.title).includes(q) ||
        normalizePersianText(JALALI_MONTHS[occ.jalali.jm - 1]).includes(q) ||
        normalizePersianText(CATEGORY_LABELS[occ.category]).includes(q)
      );
    });
  }, [allOccasions, filter, query]);

  const groupedOccasions = useMemo(() => {
    const groups = new Map<number, typeof filteredOccasions>();
    for (const occ of filteredOccasions) {
      const list = groups.get(occ.jalali.jm) || [];
      list.push(occ);
      groups.set(occ.jalali.jm, list);
    }
    return Array.from(groups.entries()).sort((a, b) => a[0] - b[0]);
  }, [filteredOccasions]);

  const filteredNotes = useMemo(() => {
    const q = normalizePersianText(query);
    return [...notes]
      .sort((a, b) => a.dateKey.localeCompare(b.dateKey))
      .filter((n) => {
        if (!q) return true;
        return (
          normalizePersianText(n.title).includes(q) ||
          normalizePersianText(n.body).includes(q)
        );
      });
  }, [notes, query]);

  return (
    <div className="space-y-5">
      {/* Next holiday spotlight */}
      {nextHoliday && (
        <section className="glass-panel rounded-3xl p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="text-xs text-teal-800 dark:text-teal-300 font-medium mb-1">
              نزدیک‌ترین تعطیل رسمی پیش‌رو
            </div>
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
              {nextHoliday.occasion.title}
            </h2>
            <p className="text-sm text-slate-700 dark:text-slate-300 mt-1 tabular-nums">
              {WEEKDAYS_FA[nextHoliday.occasion.weekdayIndex]} ·{' '}
              {toPersianDigits(nextHoliday.occasion.jalali.jd, usePersianDigits)}{' '}
              {JALALI_MONTHS[nextHoliday.occasion.jalali.jm - 1]}{' '}
              {toPersianDigits(nextHoliday.occasion.jalali.jy, usePersianDigits)}
            </p>
          </div>
          <div className="flex items-center gap-4 shrink-0">
            <div className="text-left sm:text-center">
              <div className="text-3xl font-extrabold text-rose-700 dark:text-rose-300 tabular-nums leading-none">
                {toPersianDigits(nextHoliday.daysAway, usePersianDigits)}
              </div>
              <div className="text-xs text-slate-700 dark:text-slate-300 mt-1">روز مانده</div>
            </div>
            <button
              type="button"
              onClick={() => onJumpToDate(nextHoliday.occasion.jalali)}
              className="h-11 px-4 rounded-xl bg-teal-500 hover:bg-teal-400 text-slate-950 font-semibold text-xs flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
            >
              <span>مشاهده در تقویم</span>
              <ArrowLeft className="w-4 h-4" />
            </button>
          </div>
        </section>
      )}

      {/* Search & filters */}
      <section className="glass-panel rounded-3xl p-5 sm:p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">
              مناسبت‌ها و تعطیلات سال {toPersianDigits(inspectYear, usePersianDigits)}
            </h2>
            <p className="text-xs text-slate-700 dark:text-slate-300 mt-0.5 tabular-nums">
              {toPersianDigits(allOccasions.length, usePersianDigits)} مناسبت ثبت‌شده ·{' '}
              {toPersianDigits(totalHolidays, usePersianDigits)} تعطیل رسمی · مطابق تقویم رسمی ایران (time.ir)
            </p>
          </div>
          <div className="flex items-center gap-2">
            {inspectYear !== today.jy && (
              <button
                type="button"
                onClick={() => setInspectYear(today.jy)}
                className="h-10 px-3 rounded-xl bg-teal-500/20 text-teal-800 dark:text-teal-200 text-xs font-semibold hover:bg-teal-500/30 cursor-pointer"
              >
                امسال
              </button>
            )}
            <button
              type="button"
              onClick={() => setInspectYear((y) => y - 1)}
              className="h-10 px-3 rounded-xl glass-subtle text-xs font-medium hover:bg-white/15 cursor-pointer"
            >
              سال قبل
            </button>
            <button
              type="button"
              onClick={() => setInspectYear((y) => y + 1)}
              className="h-10 px-3 rounded-xl glass-subtle text-xs font-medium hover:bg-white/15 cursor-pointer"
            >
              سال بعد
            </button>
          </div>
        </div>

        <div className="relative">
          <Search className="w-4 h-4 absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-600 dark:text-slate-400 pointer-events-none" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="جستجو در مناسبت‌ها، ماه‌ها یا یادداشت‌ها (مثلاً نوروز، یلدا، حافظ)..."
            className="w-full h-11 pr-10 pl-4 rounded-2xl bg-white/55 dark:bg-slate-950/35 border border-slate-900/15 dark:border-white/15 text-sm text-slate-900 dark:text-white placeholder:text-slate-600 dark:placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-teal-400"
          />
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
          {FILTER_OPTIONS.map((opt) => {
            const active = filter === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => setFilter(opt.id)}
                className={`h-9 px-3.5 rounded-xl text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  active
                    ? 'bg-teal-500 text-slate-950 font-semibold'
                    : 'glass-subtle text-slate-800 dark:text-slate-200 hover:bg-white/15'
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>

        {/* List */}
        {filter === 'notes' ? (
          filteredNotes.length === 0 ? (
            <div className="py-12 text-center text-sm text-slate-700 dark:text-slate-300">
              هنوز یادداشتی مطابق جستجوی شما ثبت نشده است.
            </div>
          ) : (
            <div className="divide-y divide-slate-900/10 dark:divide-white/10">
              {filteredNotes.map((note) => {
                const [jy, jm, jd] = note.dateKey.split('-').map(Number);
                return (
                  <button
                    key={note.id}
                    type="button"
                    onClick={() => onJumpToDate({ jy, jm, jd })}
                    className="w-full py-3.5 flex items-center justify-between gap-4 text-right hover:bg-white/10 rounded-xl px-2 -mx-2 transition-colors cursor-pointer"
                  >
                    <div className="min-w-0">
                      <div className="text-sm font-semibold text-slate-900 dark:text-white truncate">
                        {note.title}
                      </div>
                      {note.body && (
                        <div className="text-xs text-slate-700 dark:text-slate-300 truncate mt-0.5">
                          {note.body}
                        </div>
                      )}
                    </div>
                    <div className="text-xs text-slate-700 dark:text-slate-300 tabular-nums whitespace-nowrap shrink-0">
                      {toPersianDigits(jd, usePersianDigits)} {JALALI_MONTHS[jm - 1]}{' '}
                      {toPersianDigits(jy, usePersianDigits)}
                    </div>
                  </button>
                );
              })}
            </div>
          )
        ) : filteredOccasions.length === 0 ? (
          <div className="py-12 text-center text-sm text-slate-700 dark:text-slate-300">
            مناسبتی مطابق این فیلتر پیدا نشد.
          </div>
        ) : (
          <div className="space-y-5 max-h-[540px] overflow-y-auto pl-1">
            {groupedOccasions.map(([monthNum, items]) => (
              <div key={monthNum} className="space-y-1.5">
                <h3 className="text-xs font-bold text-teal-800 dark:text-teal-300 sticky top-0 py-1.5 backdrop-blur-md">
                  {JALALI_MONTHS[monthNum - 1]} · {toPersianDigits(items.length, usePersianDigits)} مناسبت
                </h3>
                <div className="divide-y divide-slate-900/10 dark:divide-white/10">
                  {items.map((occ, i) => (
                    <button
                      key={`${occ.id}-${occ.jalali.jy}-${occ.jalali.jm}-${occ.jalali.jd}-${i}`}
                      type="button"
                      onClick={() => onJumpToDate(occ.jalali)}
                      className="w-full py-3 px-2 -mx-2 rounded-xl flex items-center justify-between gap-3 text-right hover:bg-white/10 transition-colors cursor-pointer"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div
                          className={`w-11 h-11 rounded-2xl flex flex-col items-center justify-center shrink-0 tabular-nums ${
                            occ.isHoliday
                              ? 'bg-rose-500/20 text-rose-700 dark:text-rose-200'
                              : 'glass-subtle text-slate-900 dark:text-white'
                          }`}
                        >
                          <span className="text-base font-bold leading-none">
                            {toPersianDigits(occ.jalali.jd, usePersianDigits)}
                          </span>
                        </div>
                        <div className="min-w-0">
                          <div
                            className={`text-sm font-medium truncate ${
                              occ.isHoliday
                                ? 'text-rose-700 dark:text-rose-200'
                                : 'text-slate-900 dark:text-white'
                            }`}
                          >
                            {occ.title}
                          </div>
                          <div className="text-xs text-slate-700 dark:text-slate-300 mt-0.5 tabular-nums">
                            {WEEKDAYS_FA[occ.weekdayIndex]} · {CATEGORY_LABELS[occ.category]}
                            {occ.isHoliday ? ' · تعطیل رسمی' : ''}
                          </div>
                        </div>
                      </div>
                      <CalendarCheck className="w-4 h-4 text-slate-600 dark:text-slate-400 shrink-0" />
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
