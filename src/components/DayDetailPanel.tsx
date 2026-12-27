import { useMemo, useState } from 'react';
import { Plus, Trash2, Clock, Check, X, Pencil, Copy } from 'lucide-react';
import type { JalaliDate, UserNote } from '../types/calendar';
import {
  JALALI_MONTHS,
  WEEKDAYS_FA,
  formatGregorianLabel,
  formatHijriLabel,
  getDayOfYear,
  getDaysInJalaliYear,
  getJalaliWeekday,
  getSeasonInfo,
  getTodayJalali,
  gregorianToHijri,
  isSameJalali,
  jalaliToGregorian,
  makeDateKey,
  toPersianDigits,
} from '../utils/jalali';
import { CATEGORY_LABELS, getOccasionsForDate } from '../data/occasions';

interface DayDetailPanelProps {
  selectedDate: JalaliDate;
  notes: UserNote[];
  usePersianDigits: boolean;
  hijriOffset: number;
  onAddNote: (note: Omit<UserNote, 'id' | 'createdAt'>) => void;
  onUpdateNote: (id: string, patch: Partial<Omit<UserNote, 'id' | 'createdAt'>>) => void;
  onDeleteNote: (id: string) => void;
}

const NOTE_COLORS: { id: UserNote['color']; label: string; dotClass: string }[] = [
  { id: 'teal', label: 'فیروزه‌ای', dotClass: 'bg-teal-400' },
  { id: 'amber', label: 'کهربایی', dotClass: 'bg-amber-400' },
  { id: 'rose', label: 'مرجانی', dotClass: 'bg-rose-400' },
  { id: 'sky', label: 'آسمانی', dotClass: 'bg-sky-400' },
];

export function DayDetailPanel({
  selectedDate,
  notes,
  usePersianDigits,
  hijriOffset,
  onAddNote,
  onUpdateNote,
  onDeleteNote,
}: DayDetailPanelProps) {
  const [adding, setAdding] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [copiedDay, setCopiedDay] = useState(false);
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [time, setTime] = useState('');
  const [color, setColor] = useState<UserNote['color']>('teal');

  const todayKey = new Date().toDateString();
  const today = useMemo(() => getTodayJalali(), [todayKey]);
  const isToday = isSameJalali(selectedDate, today);

  const g = useMemo(
    () => jalaliToGregorian(selectedDate.jy, selectedDate.jm, selectedDate.jd),
    [selectedDate]
  );
  const h = useMemo(
    () => gregorianToHijri(g.gy, g.gm, g.gd, hijriOffset),
    [g, hijriOffset]
  );
  const wdIdx = useMemo(
    () => getJalaliWeekday(selectedDate.jy, selectedDate.jm, selectedDate.jd),
    [selectedDate]
  );
  const isFriday = wdIdx === 6;
  const occasions = useMemo(
    () => getOccasionsForDate(selectedDate, hijriOffset),
    [selectedDate, hijriOffset]
  );
  const hasHoliday = isFriday || occasions.some((o) => o.isHoliday);

  const season = getSeasonInfo(selectedDate.jm);
  const dayOfYear = getDayOfYear(selectedDate);
  const totalYearDays = getDaysInJalaliYear(selectedDate.jy);
  const remainingDays = totalYearDays - dayOfYear;

  const dateKey = makeDateKey(selectedDate.jy, selectedDate.jm, selectedDate.jd);
  const dayNotes = useMemo(
    () => notes.filter((n) => n.dateKey === dateKey).sort((a, b) => (a.time || '').localeCompare(b.time || '')),
    [notes, dateKey]
  );

  const yearProgressPct = Math.round((dayOfYear / totalYearDays) * 100);

  const resetForm = () => {
    setTitle('');
    setBody('');
    setTime('');
    setColor('teal');
    setEditingId(null);
    setAdding(false);
  };

  const startEdit = (note: UserNote) => {
    setEditingId(note.id);
    setTitle(note.title);
    setBody(note.body);
    setTime(note.time || '');
    setColor(note.color);
    setAdding(true);
  };

  const handleCopyDay = async () => {
    const occText = occasions.length > 0 ? ` | مناسبت: ${occasions.map((o) => o.title).join('، ')}` : '';
    const text = `${WEEKDAYS_FA[wdIdx]} ${selectedDate.jd} ${JALALI_MONTHS[selectedDate.jm - 1]} ${selectedDate.jy} — ${formatGregorianLabel(g, false)} — ${formatHijriLabel(h, false)}${occText}`;
    try {
      await navigator.clipboard.writeText(text);
      setCopiedDay(true);
      window.setTimeout(() => setCopiedDay(false), 1800);
    } catch {
      // Ignore clipboard failures
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    if (editingId) {
      onUpdateNote(editingId, {
        title: title.trim(),
        body: body.trim(),
        time: time || undefined,
        color,
      });
    } else {
      onAddNote({
        dateKey,
        title: title.trim(),
        body: body.trim(),
        time: time || undefined,
        color,
      });
    }
    resetForm();
  };

  return (
    <aside className="glass-panel rounded-3xl p-5 sm:p-6 flex flex-col gap-5">
      {/* Primary date hero */}
      <div>
        <div className="flex items-center justify-between gap-2 text-xs text-slate-700 dark:text-slate-300">
          <span>
            {WEEKDAYS_FA[wdIdx]} · {season.name}
            {isToday ? ' · امروز' : ''}
          </span>
          {hasHoliday && (
            <span className="font-semibold text-rose-700 dark:text-rose-300">
              روز تعطیل
            </span>
          )}
        </div>

        <div className="mt-2 flex items-baseline gap-3">
          <span
            className={`text-5xl sm:text-6xl font-extrabold tabular-nums leading-none ${
              hasHoliday
                ? 'text-rose-700 dark:text-rose-300'
                : 'text-slate-900 dark:text-white'
            }`}
          >
            {toPersianDigits(selectedDate.jd, usePersianDigits)}
          </span>
          <div className="flex flex-col">
            <span className="text-xl font-bold text-slate-900 dark:text-white">
              {JALALI_MONTHS[selectedDate.jm - 1]}
            </span>
            <span className="text-sm text-slate-700 dark:text-slate-300 tabular-nums">
              {toPersianDigits(selectedDate.jy, usePersianDigits)} هجری شمسی
            </span>
          </div>
        </div>

        {/* Triple date lines */}
        <div className="mt-4 pt-4 border-t border-slate-900/10 dark:border-white/10 space-y-1.5 text-sm text-slate-800 dark:text-slate-200 tabular-nums">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs text-slate-600 dark:text-slate-400">میلادی</span>
            <span>{formatGregorianLabel(g, usePersianDigits)}</span>
          </div>
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs text-slate-600 dark:text-slate-400">هجری قمری</span>
            <span>{formatHijriLabel(h, usePersianDigits)}</span>
          </div>
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs text-slate-600 dark:text-slate-400">موقعیت در سال</span>
            <span>
              روز {toPersianDigits(dayOfYear, usePersianDigits)} ·{' '}
              {toPersianDigits(remainingDays, usePersianDigits)} روز مانده
            </span>
          </div>
          <div className="pt-1.5 space-y-1.5">
            <div className="h-1.5 rounded-full bg-slate-900/10 dark:bg-white/12 overflow-hidden">
              <div
                className="h-full rounded-full bg-teal-500 dark:bg-teal-300 transition-all duration-300"
                style={{ width: `${yearProgressPct}%` }}
              />
            </div>
            <div className="flex items-center justify-between text-[11px] text-slate-600 dark:text-slate-400">
              <span>{toPersianDigits(yearProgressPct, usePersianDigits)}٪ سال سپری شده</span>
              <button
                type="button"
                onClick={handleCopyDay}
                className="inline-flex items-center gap-1 hover:text-teal-700 dark:hover:text-teal-300 cursor-pointer"
              >
                {copiedDay ? <Check className="w-3 h-3 text-teal-400" /> : <Copy className="w-3 h-3" />}
                <span>{copiedDay ? 'کپی شد' : 'کپی تاریخ امروز'}</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Occasions */}
      <div className="pt-4 border-t border-slate-900/10 dark:border-white/10">
        <h3 className="text-sm font-semibold text-slate-900 dark:text-white mb-3">
          مناسبت‌های این روز
        </h3>
        {occasions.length === 0 ? (
          <p className="text-xs text-slate-600 dark:text-slate-400">
            مناسبت رسمی ثبت‌شده‌ای برای این روز وجود ندارد.
          </p>
        ) : (
          <ul className="space-y-2.5">
            {occasions.map((occ) => (
              <li key={occ.id} className="glass-subtle rounded-2xl p-3">
                <div
                  className={`text-sm font-medium ${
                    occ.isHoliday
                      ? 'text-rose-700 dark:text-rose-200'
                      : 'text-slate-900 dark:text-slate-100'
                  }`}
                >
                  {occ.title}
                </div>
                <div className="mt-1 text-xs text-slate-600 dark:text-slate-400">
                  {CATEGORY_LABELS[occ.category]}
                  {occ.isHoliday ? ' · تعطیل رسمی' : ''}
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* Personal Notes */}
      <div className="pt-4 border-t border-slate-900/10 dark:border-white/10">
        <div className="flex items-center justify-between gap-2 mb-3">
          <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
            یادداشت‌های شخصی
          </h3>
          <button
            type="button"
            onClick={() => {
              if (adding) resetForm();
              else setAdding(true);
            }}
            className="h-9 px-3 rounded-xl glass-subtle text-xs font-medium text-teal-800 dark:text-teal-200 hover:bg-teal-500/20 flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
          >
            {adding ? <X className="w-3.5 h-3.5" /> : <Plus className="w-3.5 h-3.5" />}
            <span>{adding ? 'انصراف' : 'افزودن'}</span>
          </button>
        </div>

        {adding && (
          <form onSubmit={handleSubmit} className="mb-4 p-3.5 rounded-2xl glass-subtle space-y-3">
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="عنوان یادداشت یا رویداد..."
              required
              autoFocus
              className="w-full h-10 px-3 rounded-xl bg-white/60 dark:bg-slate-950/40 border border-slate-900/15 dark:border-white/15 text-sm text-slate-900 dark:text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-teal-400"
            />
            <textarea
              value={body}
              onChange={(e) => setBody(e.target.value)}
              placeholder="توضیحات تکمیلی (اختیاری)"
              rows={2}
              className="w-full p-3 rounded-xl bg-white/60 dark:bg-slate-950/40 border border-slate-900/15 dark:border-white/15 text-sm text-slate-900 dark:text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-teal-400 resize-none"
            />
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label className="flex items-center gap-1.5 text-xs text-slate-700 dark:text-slate-300">
                <Clock className="w-3.5 h-3.5" />
                <input
                  type="time"
                  value={time}
                  onChange={(e) => setTime(e.target.value)}
                  className="bg-white/60 dark:bg-slate-950/40 border border-slate-900/15 dark:border-white/15 rounded-lg px-2 py-1 text-xs focus:outline-none focus:ring-2 focus:ring-teal-400"
                />
              </label>
              <div className="flex items-center gap-1.5">
                {NOTE_COLORS.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    aria-label={`رنگ ${c.label}`}
                    onClick={() => setColor(c.id)}
                    className={`w-6 h-6 rounded-full ${c.dotClass} transition-transform cursor-pointer ${
                      color === c.id ? 'ring-2 ring-white scale-110' : 'opacity-65 hover:opacity-100'
                    }`}
                  />
                ))}
              </div>
            </div>
            <button
              type="submit"
              className="w-full h-10 rounded-xl bg-teal-500 hover:bg-teal-400 text-slate-950 font-semibold text-xs flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
            >
              <Check className="w-4 h-4" />
              <span>{editingId ? 'به‌روزرسانی یادداشت' : 'ذخیره یادداشت'}</span>
            </button>
          </form>
        )}

        {dayNotes.length === 0 ? (
          <p className="text-xs text-slate-600 dark:text-slate-400">
            برای این روز یادداشتی ثبت نشده است.
          </p>
        ) : (
          <ul className="space-y-2">
            {dayNotes.map((note) => {
              const dot = NOTE_COLORS.find((c) => c.id === note.color)?.dotClass || 'bg-teal-400';
              return (
                <li
                  key={note.id}
                  className="glass-subtle rounded-2xl p-3 flex items-start justify-between gap-2"
                >
                  <div className="min-w-0 flex items-start gap-2.5">
                    <span className={`w-2.5 h-2.5 rounded-full ${dot} mt-1.5 shrink-0`} />
                    <div className="min-w-0">
                      <div className="text-sm font-medium text-slate-900 dark:text-white break-words">
                        {note.title}
                      </div>
                      {note.body && (
                        <p className="text-xs text-slate-700 dark:text-slate-300 mt-0.5 break-words">
                          {note.body}
                        </p>
                      )}
                      {note.time && (
                        <div className="text-[11px] text-slate-600 dark:text-slate-400 mt-1 tabular-nums">
                          ساعت {toPersianDigits(note.time, usePersianDigits)}
                        </div>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => startEdit(note)}
                      aria-label="ویرایش یادداشت"
                      className="w-8 h-8 rounded-lg hover:bg-teal-500/20 text-slate-600 dark:text-slate-400 hover:text-teal-400 flex items-center justify-center transition-colors cursor-pointer"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteNote(note.id)}
                      aria-label="حذف یادداشت"
                      className="w-8 h-8 rounded-lg hover:bg-rose-500/20 text-slate-600 dark:text-slate-400 hover:text-rose-500 flex items-center justify-center transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </aside>
  );
}
