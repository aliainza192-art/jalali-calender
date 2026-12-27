import { useMemo, useState } from 'react';
import { ArrowLeftRight, Calendar, Cake, Copy, Check } from 'lucide-react';
import type { JalaliDate } from '../types/calendar';
import {
  GREGORIAN_MONTHS_FA,
  HIJRI_MONTHS_FA,
  JALALI_MONTHS,
  WEEKDAYS_FA,
  addJalaliDays,
  calculateAgeDetails,
  compareJalali,
  diffJalaliDays,
  formatGregorianLabel,
  formatHijriLabel,
  getJalaliWeekday,
  getTodayJalali,
  gregorianMonthLength,
  gregorianToHijri,
  gregorianToJalali,
  hijriToGregorian,
  isJalaliLeapYear,
  jalaliMonthLength,
  jalaliToGregorian,
  toPersianDigits,
} from '../utils/jalali';

interface ConverterViewProps {
  usePersianDigits: boolean;
  hijriOffset: number;
  onJumpToDate: (date: JalaliDate) => void;
}

type ToolTab = 'convert' | 'diff' | 'age';

export function ConverterView({
  usePersianDigits,
  hijriOffset,
  onJumpToDate,
}: ConverterViewProps) {
  const todayKey = new Date().toDateString();
  const today = useMemo(() => getTodayJalali(), [todayKey]);
  const [tool, setTool] = useState<ToolTab>('convert');
  const [copied, setCopied] = useState(false);

  // Active Jalali date as source of truth for converter
  const [currentJ, setCurrentJ] = useState<JalaliDate>(today);

  // Diff calculator state
  const [diffA, setDiffA] = useState<JalaliDate>(today);
  const [diffB, setDiffB] = useState<JalaliDate>({ jy: today.jy + 1, jm: 1, jd: 1 });

  // Age calculator state
  const [birthDate, setBirthDate] = useState<JalaliDate>({ jy: 1378, jm: 6, jd: 15 });

  const currentG = useMemo(
    () => jalaliToGregorian(currentJ.jy, currentJ.jm, currentJ.jd),
    [currentJ]
  );
  const currentH = useMemo(
    () => gregorianToHijri(currentG.gy, currentG.gm, currentG.gd, hijriOffset),
    [currentG, hijriOffset]
  );
  const weekday = WEEKDAYS_FA[getJalaliWeekday(currentJ.jy, currentJ.jm, currentJ.jd)];

  const diffStats = useMemo(() => {
    const start = compareJalali(diffA, diffB) <= 0 ? diffA : diffB;
    const end = compareJalali(diffA, diffB) <= 0 ? diffB : diffA;
    const total = diffJalaliDays(start, end);
    let fridays = 0;
    const capped = Math.min(total, 3660);
    for (let i = 0; i < capped; i += 1) {
      if (getJalaliWeekday(addJalaliDays(start, i).jy, addJalaliDays(start, i).jm, addJalaliDays(start, i).jd) === 6) {
        fridays += 1;
      }
    }
    const approxFridays = total > 3660 ? Math.floor(total / 7) : fridays;
    return {
      total,
      weeks: Math.floor(total / 7),
      fridays: approxFridays,
      workDays: Math.max(0, total - approxFridays),
    };
  }, [diffA, diffB]);
  const age = useMemo(() => calculateAgeDetails(birthDate, today), [birthDate, today]);

  const setFromJalali = (next: Partial<JalaliDate>) => {
    const jy = Math.max(1300, Math.min(1500, next.jy ?? currentJ.jy));
    const jm = Math.max(1, Math.min(12, next.jm ?? currentJ.jm));
    const maxD = jalaliMonthLength(jy, jm);
    const jd = Math.max(1, Math.min(maxD, next.jd ?? currentJ.jd));
    setCurrentJ({ jy, jm, jd });
  };

  const setFromGregorian = (next: { gy?: number; gm?: number; gd?: number }) => {
    const gy = Math.max(1921, Math.min(2121, next.gy ?? currentG.gy));
    const gm = Math.max(1, Math.min(12, next.gm ?? currentG.gm));
    const maxD = gregorianMonthLength(gy, gm);
    const gd = Math.max(1, Math.min(maxD, next.gd ?? currentG.gd));
    setCurrentJ(gregorianToJalali(gy, gm, gd));
  };

  const setFromHijri = (next: { hy?: number; hm?: number; hd?: number }) => {
    const hy = Math.max(1340, Math.min(1540, next.hy ?? currentH.hy));
    const hm = Math.max(1, Math.min(12, next.hm ?? currentH.hm));
    const hd = Math.max(1, Math.min(30, next.hd ?? currentH.hd));
    const g = hijriToGregorian(hy, hm, hd, hijriOffset);
    setCurrentJ(gregorianToJalali(g.gy, g.gm, g.gd));
  };

  const handleCopySummary = async () => {
    const text = `${weekday} — ${currentJ.jd} ${JALALI_MONTHS[currentJ.jm - 1]} ${currentJ.jy} شمسی | ${formatGregorianLabel(currentG, false)} میلادی | ${formatHijriLabel(currentH, false)} قمری`;
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Ignore clipboard failures
    }
  };

  return (
    <div className="space-y-5">
      {/* Sub-mode tabs */}
      <div className="glass-panel rounded-2xl p-1.5 inline-flex items-center gap-1 max-w-full overflow-x-auto">
        {[
          { id: 'convert' as ToolTab, label: 'تبدیل تاریخ سه‌گانه', icon: ArrowLeftRight },
          { id: 'diff' as ToolTab, label: 'فاصله دو تاریخ', icon: Calendar },
          { id: 'age' as ToolTab, label: 'محاسبه سن دقیق', icon: Cake },
        ].map((tab) => {
          const Icon = tab.icon;
          const active = tool === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setTool(tab.id)}
              className={`h-10 px-4 rounded-xl text-xs font-medium flex items-center gap-2 whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                active
                  ? 'bg-teal-500 text-slate-950 font-semibold'
                  : 'text-slate-800 dark:text-slate-200 hover:bg-white/10'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {tool === 'convert' && (
        <section className="glass-panel rounded-3xl p-5 sm:p-6 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Jalali input */}
            <div className="glass-subtle rounded-2xl p-4 space-y-3">
              <div className="text-xs font-semibold text-teal-800 dark:text-teal-300">
                هجری شمسی (جلالی)
              </div>
              <div className="grid grid-cols-3 gap-2">
                <label className="flex flex-col gap-1">
                  <span className="text-[11px] opacity-70">روز</span>
                  <input
                    type="number"
                    min={1}
                    max={jalaliMonthLength(currentJ.jy, currentJ.jm)}
                    value={currentJ.jd}
                    onChange={(e) => setFromJalali({ jd: Number(e.target.value) })}
                    className="h-10 px-2 rounded-xl bg-white/60 dark:bg-slate-950/40 border border-slate-900/15 dark:border-white/15 text-sm font-semibold tabular-nums text-center focus:outline-none focus:ring-2 focus:ring-teal-400"
                  />
                </label>
                <label className="flex flex-col gap-1">
                  <span className="text-[11px] opacity-70">ماه</span>
                  <select
                    value={currentJ.jm}
                    onChange={(e) => setFromJalali({ jm: Number(e.target.value) })}
                    className="h-10 px-1 rounded-xl bg-white/60 dark:bg-slate-950/40 border border-slate-900/15 dark:border-white/15 text-xs font-medium focus:outline-none focus:ring-2 focus:ring-teal-400"
                  >
                    {JALALI_MONTHS.map((m, i) => (
                      <option key={m} value={i + 1} className="text-slate-900">
                        {m}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="flex flex-col gap-1">
                  <span className="text-[11px] opacity-70">سال</span>
                  <input
                    type="number"
                    min={1300}
                    max={1500}
                    value={currentJ.jy}
                    onChange={(e) => setFromJalali({ jy: Number(e.target.value) })}
                    className="h-10 px-2 rounded-xl bg-white/60 dark:bg-slate-950/40 border border-slate-900/15 dark:border-white/15 text-sm font-semibold tabular-nums text-center focus:outline-none focus:ring-2 focus:ring-teal-400"
                  />
                </label>
              </div>
              <div className="text-xs text-slate-700 dark:text-slate-300 tabular-nums">
                {isJalaliLeapYear(currentJ.jy) ? 'سال کبیسه شمسی (۳۶۶ روز)' : 'سال عادی شمسی (۳۶۵ روز)'}
              </div>
            </div>

            {/* Gregorian input */}
            <div className="glass-subtle rounded-2xl p-4 space-y-3">
              <div className="text-xs font-semibold text-sky-800 dark:text-sky-300">
                میلادی (Gregorian)
              </div>
              <div className="grid grid-cols-3 gap-2">
                <label className="flex flex-col gap-1">
                  <span className="text-[11px] opacity-70">روز</span>
                  <input
                    type="number"
                    min={1}
                    max={gregorianMonthLength(currentG.gy, currentG.gm)}
                    value={currentG.gd}
                    onChange={(e) => setFromGregorian({ gd: Number(e.target.value) })}
                    className="h-10 px-2 rounded-xl bg-white/60 dark:bg-slate-950/40 border border-slate-900/15 dark:border-white/15 text-sm font-semibold tabular-nums text-center focus:outline-none focus:ring-2 focus:ring-sky-400"
                  />
                </label>
                <label className="flex flex-col gap-1">
                  <span className="text-[11px] opacity-70">ماه</span>
                  <select
                    value={currentG.gm}
                    onChange={(e) => setFromGregorian({ gm: Number(e.target.value) })}
                    className="h-10 px-1 rounded-xl bg-white/60 dark:bg-slate-950/40 border border-slate-900/15 dark:border-white/15 text-xs font-medium focus:outline-none focus:ring-2 focus:ring-sky-400"
                  >
                    {GREGORIAN_MONTHS_FA.map((m, i) => (
                      <option key={m} value={i + 1} className="text-slate-900">
                        {m}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="flex flex-col gap-1">
                  <span className="text-[11px] opacity-70">سال</span>
                  <input
                    type="number"
                    min={1921}
                    max={2121}
                    value={currentG.gy}
                    onChange={(e) => setFromGregorian({ gy: Number(e.target.value) })}
                    className="h-10 px-2 rounded-xl bg-white/60 dark:bg-slate-950/40 border border-slate-900/15 dark:border-white/15 text-sm font-semibold tabular-nums text-center focus:outline-none focus:ring-2 focus:ring-sky-400"
                  />
                </label>
              </div>
              <div className="text-xs text-slate-700 dark:text-slate-300 tabular-nums">
                {currentG.gy}-{String(currentG.gm).padStart(2, '0')}-{String(currentG.gd).padStart(2, '0')}
              </div>
            </div>

            {/* Hijri input */}
            <div className="glass-subtle rounded-2xl p-4 space-y-3">
              <div className="text-xs font-semibold text-amber-800 dark:text-amber-300">
                هجری قمری
              </div>
              <div className="grid grid-cols-3 gap-2">
                <label className="flex flex-col gap-1">
                  <span className="text-[11px] opacity-70">روز</span>
                  <input
                    type="number"
                    min={1}
                    max={30}
                    value={currentH.hd}
                    onChange={(e) => setFromHijri({ hd: Number(e.target.value) })}
                    className="h-10 px-2 rounded-xl bg-white/60 dark:bg-slate-950/40 border border-slate-900/15 dark:border-white/15 text-sm font-semibold tabular-nums text-center focus:outline-none focus:ring-2 focus:ring-amber-400"
                  />
                </label>
                <label className="flex flex-col gap-1">
                  <span className="text-[11px] opacity-70">ماه</span>
                  <select
                    value={currentH.hm}
                    onChange={(e) => setFromHijri({ hm: Number(e.target.value) })}
                    className="h-10 px-1 rounded-xl bg-white/60 dark:bg-slate-950/40 border border-slate-900/15 dark:border-white/15 text-xs font-medium focus:outline-none focus:ring-2 focus:ring-amber-400"
                  >
                    {HIJRI_MONTHS_FA.map((m, i) => (
                      <option key={m} value={i + 1} className="text-slate-900">
                        {m}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="flex flex-col gap-1">
                  <span className="text-[11px] opacity-70">سال</span>
                  <input
                    type="number"
                    min={1340}
                    max={1540}
                    value={currentH.hy}
                    onChange={(e) => setFromHijri({ hy: Number(e.target.value) })}
                    className="h-10 px-2 rounded-xl bg-white/60 dark:bg-slate-950/40 border border-slate-900/15 dark:border-white/15 text-sm font-semibold tabular-nums text-center focus:outline-none focus:ring-2 focus:ring-amber-400"
                  />
                </label>
              </div>
              <div className="text-xs text-slate-700 dark:text-slate-300 tabular-nums">
                تنظیم اختلاف قمری: {toPersianDigits(hijriOffset, usePersianDigits)} روز
              </div>
            </div>
          </div>

          {/* Result Summary */}
          <div className="pt-5 border-t border-slate-900/10 dark:border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div className="text-xs text-slate-600 dark:text-slate-400">نتیجه تبدیل</div>
              <div className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white mt-1 tabular-nums">
                {weekday} · {toPersianDigits(currentJ.jd, usePersianDigits)}{' '}
                {JALALI_MONTHS[currentJ.jm - 1]} {toPersianDigits(currentJ.jy, usePersianDigits)}
              </div>
              <div className="text-sm text-slate-700 dark:text-slate-300 mt-1 tabular-nums">
                {formatGregorianLabel(currentG, usePersianDigits)} ·{' '}
                {formatHijriLabel(currentH, usePersianDigits)}
              </div>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={handleCopySummary}
                className="h-11 px-4 rounded-xl glass-subtle text-xs font-medium flex items-center gap-1.5 hover:bg-white/15 cursor-pointer whitespace-nowrap"
              >
                {copied ? <Check className="w-4 h-4 text-teal-400" /> : <Copy className="w-4 h-4" />}
                <span>{copied ? 'کپی شد' : 'کپی تاریخ'}</span>
              </button>
              <button
                type="button"
                onClick={() => onJumpToDate(currentJ)}
                className="h-11 px-4 rounded-xl bg-teal-500 hover:bg-teal-400 text-slate-950 text-xs font-semibold cursor-pointer whitespace-nowrap"
              >
                باز کردن در تقویم
              </button>
            </div>
          </div>
        </section>
      )}

      {tool === 'diff' && (
        <section className="glass-panel rounded-3xl p-5 sm:p-6 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <DateInputCard title="تاریخ مبدأ" date={diffA} onChange={setDiffA} />
            <DateInputCard title="تاریخ مقصد" date={diffB} onChange={setDiffB} />
          </div>
          <div className="pt-5 border-t border-slate-900/10 dark:border-white/10 grid grid-cols-2 lg:grid-cols-4 gap-4 text-center">
            <div className="glass-subtle rounded-2xl p-4">
              <div className="text-3xl font-extrabold text-teal-700 dark:text-teal-300 tabular-nums">
                {toPersianDigits(diffStats.total, usePersianDigits)}
              </div>
              <div className="text-xs text-slate-700 dark:text-slate-300 mt-1">مجموع روزها</div>
            </div>
            <div className="glass-subtle rounded-2xl p-4">
              <div className="text-3xl font-extrabold text-slate-900 dark:text-white tabular-nums">
                {toPersianDigits(diffStats.workDays, usePersianDigits)}
              </div>
              <div className="text-xs text-slate-700 dark:text-slate-300 mt-1">روز بدون جمعه</div>
            </div>
            <div className="glass-subtle rounded-2xl p-4">
              <div className="text-3xl font-extrabold text-slate-900 dark:text-white tabular-nums">
                {toPersianDigits(diffStats.weeks, usePersianDigits)}
              </div>
              <div className="text-xs text-slate-700 dark:text-slate-300 mt-1">هفته کامل</div>
            </div>
            <div className="glass-subtle rounded-2xl p-4">
              <div className="text-3xl font-extrabold text-rose-700 dark:text-rose-300 tabular-nums">
                {toPersianDigits(diffStats.fridays, usePersianDigits)}
              </div>
              <div className="text-xs text-slate-700 dark:text-slate-300 mt-1">جمعه</div>
            </div>
          </div>
        </section>
      )}

      {tool === 'age' && (
        <section className="glass-panel rounded-3xl p-5 sm:p-6 space-y-6">
          <DateInputCard title="تاریخ تولد شمسی خود را وارد کنید" date={birthDate} onChange={setBirthDate} />
          <div className="pt-5 border-t border-slate-900/10 dark:border-white/10 grid grid-cols-2 lg:grid-cols-4 gap-4 text-center">
            <div className="glass-subtle rounded-2xl p-4">
              <div className="text-3xl font-extrabold text-teal-700 dark:text-teal-300 tabular-nums">
                {toPersianDigits(age.years, usePersianDigits)}
              </div>
              <div className="text-xs text-slate-700 dark:text-slate-300 mt-1">سال</div>
            </div>
            <div className="glass-subtle rounded-2xl p-4">
              <div className="text-3xl font-extrabold text-slate-900 dark:text-white tabular-nums">
                {toPersianDigits(age.months, usePersianDigits)}
              </div>
              <div className="text-xs text-slate-700 dark:text-slate-300 mt-1">ماه</div>
            </div>
            <div className="glass-subtle rounded-2xl p-4">
              <div className="text-3xl font-extrabold text-slate-900 dark:text-white tabular-nums">
                {toPersianDigits(age.days, usePersianDigits)}
              </div>
              <div className="text-xs text-slate-700 dark:text-slate-300 mt-1">روز</div>
            </div>
            <div className="glass-subtle rounded-2xl p-4">
              <div className="text-3xl font-extrabold text-rose-700 dark:text-rose-300 tabular-nums">
                {toPersianDigits(age.daysUntilNextBirthday, usePersianDigits)}
              </div>
              <div className="text-xs text-slate-700 dark:text-slate-300 mt-1">روز تا تولد بعدی</div>
            </div>
          </div>
          <div className="text-xs text-slate-700 dark:text-slate-300 text-center tabular-nums">
            روز تولد شما: <span className="font-semibold">{age.birthWeekday}</span> · مجموع روزهای سپری‌شده:{' '}
            <span className="font-semibold">{toPersianDigits(age.totalDays.toLocaleString('en-US'), usePersianDigits)}</span> روز
          </div>
        </section>
      )}
    </div>
  );
}

function DateInputCard({
  title,
  date,
  onChange,
}: {
  title: string;
  date: JalaliDate;
  onChange: (next: JalaliDate) => void;
}) {
  const maxDay = jalaliMonthLength(date.jy, date.jm);
  return (
    <div className="glass-subtle rounded-2xl p-4 space-y-3">
      <div className="text-xs font-semibold text-slate-800 dark:text-slate-200">{title}</div>
      <div className="grid grid-cols-3 gap-2">
        <label className="flex flex-col gap-1">
          <span className="text-[11px] opacity-70">روز</span>
          <input
            type="number"
            min={1}
            max={maxDay}
            value={date.jd}
            onChange={(e) =>
              onChange({ ...date, jd: Math.max(1, Math.min(maxDay, Number(e.target.value) || 1)) })
            }
            className="h-10 px-2 rounded-xl bg-white/60 dark:bg-slate-950/40 border border-slate-900/15 dark:border-white/15 text-sm font-semibold tabular-nums text-center focus:outline-none focus:ring-2 focus:ring-teal-400"
          />
        </label>
        <label className="flex flex-col gap-1">
          <span className="text-[11px] opacity-70">ماه</span>
          <select
            value={date.jm}
            onChange={(e) => {
              const jm = Number(e.target.value);
              const md = jalaliMonthLength(date.jy, jm);
              onChange({ ...date, jm, jd: Math.min(date.jd, md) });
            }}
            className="h-10 px-1 rounded-xl bg-white/60 dark:bg-slate-950/40 border border-slate-900/15 dark:border-white/15 text-xs font-medium focus:outline-none focus:ring-2 focus:ring-teal-400"
          >
            {JALALI_MONTHS.map((m, i) => (
              <option key={m} value={i + 1} className="text-slate-900">
                {m}
              </option>
            ))}
          </select>
        </label>
        <label className="flex flex-col gap-1">
          <span className="text-[11px] opacity-70">سال</span>
          <input
            type="number"
            min={1300}
            max={1500}
            value={date.jy}
            onChange={(e) =>
              onChange({ ...date, jy: Math.max(1300, Math.min(1500, Number(e.target.value) || 1405)) })
            }
            className="h-10 px-2 rounded-xl bg-white/60 dark:bg-slate-950/40 border border-slate-900/15 dark:border-white/15 text-sm font-semibold tabular-nums text-center focus:outline-none focus:ring-2 focus:ring-teal-400"
          />
        </label>
      </div>
    </div>
  );
}
