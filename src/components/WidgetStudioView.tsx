import { useMemo, useState } from 'react';
import {
  Copy,
  Check,
  Download,
  Code2,
  SlidersHorizontal,
  Wifi,
  BatteryFull,
  Phone,
  MessageSquare,
  Camera,
  Globe,
} from 'lucide-react';
import type { WidgetConfig, WidgetSize } from '../types/calendar';
import { WALLPAPERS } from '../types/calendar';
import {
  JALALI_MONTHS,
  WEEKDAYS_FA,
  WEEKDAYS_SHORT_FA,
  formatGregorianLabel,
  formatHijriLabel,
  getJalaliWeekday,
  getSeasonInfo,
  getTodayJalali,
  gregorianToHijri,
  jalaliMonthLength,
  jalaliToGregorian,
  toPersianDigits,
} from '../utils/jalali';
import { getOccasionsForDate } from '../data/occasions';
import { generateAndroidWidgetFiles } from '../utils/androidWidgetCode';
import { useLiveClock } from '../hooks/useLiveClock';

interface WidgetStudioViewProps {
  config: WidgetConfig;
  onChangeConfig: (next: WidgetConfig) => void;
  onResetConfig: () => void;
  hijriOffset: number;
}

type CodeTab = 'layout' | 'drawable' | 'info' | 'kotlin' | 'converter' | 'manifest';

export function WidgetStudioView({
  config,
  onChangeConfig,
  onResetConfig,
  hijriOffset,
}: WidgetStudioViewProps) {
  const [previewWallpaperId, setPreviewWallpaperId] = useState(WALLPAPERS[0].id);
  const [activeSubView, setActiveSubView] = useState<'controls' | 'code'>('controls');
  const [codeTab, setCodeTab] = useState<CodeTab>('layout');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const now = useLiveClock(config.showSeconds ? 1_000 : 60_000);
  const today = useMemo(() => getTodayJalali(), []);
  const g = useMemo(() => jalaliToGregorian(today.jy, today.jm, today.jd), [today]);
  const h = useMemo(() => gregorianToHijri(g.gy, g.gm, g.gd, hijriOffset), [g, hijriOffset]);
  const wdIdx = useMemo(() => getJalaliWeekday(today.jy, today.jm, today.jd), [today]);
  const todayOccasions = useMemo(() => getOccasionsForDate(today, hijriOffset), [today, hijriOffset]);
  const season = getSeasonInfo(today.jm);

  const wallpaper = WALLPAPERS.find((w) => w.id === previewWallpaperId) || WALLPAPERS[0];

  const isDarkText =
    config.textColor === 'dark' || (config.textColor === 'auto' && wallpaper.mode === 'light');

  const accentClass =
    config.accentColor === 'rose'
      ? isDarkText
        ? 'text-rose-700'
        : 'text-rose-300'
      : config.accentColor === 'amber'
      ? isDarkText
        ? 'text-amber-700'
        : 'text-amber-300'
      : config.accentColor === 'slate'
      ? isDarkText
        ? 'text-slate-700'
        : 'text-slate-200'
      : isDarkText
      ? 'text-teal-800'
      : 'text-teal-300';

  const hours = String(now.getHours()).padStart(2, '0');
  const minutes = String(now.getMinutes()).padStart(2, '0');
  const seconds = String(now.getSeconds()).padStart(2, '0');
  const clockStr = toPersianDigits(
    config.showSeconds ? `${hours}:${minutes}:${seconds}` : `${hours}:${minutes}`,
    config.usePersianDigits
  );

  // Mini month grid for 4x4 widget
  const miniMonthDays = useMemo(() => {
    const firstWd = getJalaliWeekday(today.jy, today.jm, 1);
    const len = jalaliMonthLength(today.jy, today.jm);
    const items: (number | null)[] = Array(firstWd).fill(null);
    for (let d = 1; d <= len; d += 1) items.push(d);
    return items;
  }, [today]);

  const androidFiles = useMemo(() => generateAndroidWidgetFiles(config), [config]);

  const activeCodeContent =
    codeTab === 'layout'
      ? androidFiles.layoutXml
      : codeTab === 'drawable'
      ? androidFiles.drawableXml
      : codeTab === 'info'
      ? androidFiles.providerInfoXml
      : codeTab === 'kotlin'
      ? androidFiles.kotlinCode
      : codeTab === 'converter'
      ? androidFiles.converterKt
      : androidFiles.manifestSnippet;

  const activeFilename =
    codeTab === 'layout'
      ? 'widget_jalali_transparent.xml'
      : codeTab === 'drawable'
      ? 'bg_jalali_transparent_widget.xml'
      : codeTab === 'info'
      ? 'jalali_widget_info.xml'
      : codeTab === 'kotlin'
      ? 'JalaliTransparentWidget.kt'
      : codeTab === 'converter'
      ? 'JalaliConverter.kt'
      : 'AndroidManifest_receiver.xml';

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(activeCodeContent);
      setCopiedKey(codeTab);
      window.setTimeout(() => setCopiedKey(null), 1800);
    } catch {
      // Ignore clipboard failures
    }
  };

  const handleDownload = () => {
    const blob = new Blob([activeCodeContent], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = activeFilename;
    a.click();
    URL.revokeObjectURL(url);
  };

  const update = (patch: Partial<WidgetConfig>) => onChangeConfig({ ...config, ...patch });

  // Exact inline styles for live true-transparency preview
  const widgetBgRgba = isDarkText
    ? `rgba(255, 255, 255, ${config.opacity / 100})`
    : `rgba(11, 22, 34, ${config.opacity / 100})`;
  const widgetBorderRgba = isDarkText
    ? `rgba(15, 23, 42, ${config.borderOpacity / 100})`
    : `rgba(255, 255, 255, ${config.borderOpacity / 100})`;
  const textShadowStyle = config.textShadow
    ? isDarkText
      ? '0 1px 3px rgba(255,255,255,0.55)'
      : '0 1px 4px rgba(0,0,0,0.65)'
    : 'none';

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Live Android Home-screen Phone Preview */}
      <div className="lg:col-span-5 flex flex-col items-center gap-4">
        <div className="w-full max-w-[350px] rounded-[42px] p-2.5 bg-slate-950/75 border border-white/20 shadow-2xl">
          <div className="relative rounded-[34px] overflow-hidden min-h-[600px] flex flex-col justify-between">
            <img
              src={wallpaper.src}
              alt={wallpaper.name}
              referrerPolicy="no-referrer"
              className="absolute inset-0 w-full h-full object-cover"
            />
            {/* Status bar */}
            <div
              className={`relative z-10 px-6 pt-3.5 pb-2 flex items-center justify-between text-[11px] font-medium ${
                wallpaper.mode === 'light' ? 'text-slate-900' : 'text-white'
              }`}
              style={{ textShadow: wallpaper.mode === 'light' ? 'none' : '0 1px 4px rgba(0,0,0,0.4)' }}
            >
              <span className="tabular-nums">{clockStr}</span>
              <div className="flex items-center gap-1.5">
                <Wifi className="w-3.5 h-3.5" />
                <BatteryFull className="w-4 h-4" />
              </div>
            </div>

            {/* Widget Placement Area */}
            <div className="relative z-10 flex-1 px-4 pt-5 flex flex-col">
              <div
                className={`w-full transition-all duration-200 ${
                  isDarkText ? 'text-slate-950' : 'text-white'
                }`}
                style={{
                  backgroundColor: widgetBgRgba,
                  backdropFilter: config.blur > 0 ? `blur(${config.blur}px)` : 'none',
                  WebkitBackdropFilter: config.blur > 0 ? `blur(${config.blur}px)` : 'none',
                  border: `1px solid ${widgetBorderRgba}`,
                  borderRadius: `${config.radius}px`,
                  padding: config.size === '4x1' ? '14px 16px' : '18px 18px',
                  textShadow: textShadowStyle,
                }}
              >
                {/* Header row for all sizes */}
                <div className="flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <div
                      className={`leading-tight tabular-nums ${config.fontWeight === 'bold' ? 'font-extrabold' : config.fontWeight === 'medium' ? 'font-semibold' : 'font-normal'}`} style={{ fontSize: `${config.fontSize}px` }}
                    >
                      {toPersianDigits(today.jd, config.usePersianDigits)}{' '}
                      {JALALI_MONTHS[today.jm - 1]}{' '}
                      {toPersianDigits(today.jy, config.usePersianDigits)}
                    </div>
                    <div className={`mt-0.5 ${config.fontWeight === 'bold' ? 'font-semibold' : config.fontWeight === 'medium' ? 'font-medium' : 'font-normal'} ${accentClass}`} style={{ fontSize: `${Math.max(10, Math.round(config.fontSize * 0.58))}px` }}>
                      {WEEKDAYS_FA[wdIdx]} · {season.name}
                    </div>
                  </div>
                  {config.showClock && (
                    <div
                      className={`tabular-nums shrink-0 tracking-tight ${config.fontWeight === 'bold' ? 'font-bold' : config.fontWeight === 'medium' ? 'font-semibold' : 'font-normal'}`} style={{ fontSize: `${Math.round(config.fontSize * 1.18)}px` }}
                    >
                      {clockStr}
                    </div>
                  )}
                </div>

                {/* Secondary Gregorian/Hijri row */}
                {(config.showGregorian || config.showHijri) && (
                  <div
                    className={`mt-2.5 text-[11px] tabular-nums opacity-90 flex flex-wrap items-center gap-x-2 gap-y-0.5`}
                  >
                    {config.showGregorian && <span>{formatGregorianLabel(g, config.usePersianDigits)}</span>}
                    {config.showGregorian && config.showHijri && <span aria-hidden="true">·</span>}
                    {config.showHijri && <span>{formatHijriLabel(h, config.usePersianDigits)}</span>}
                  </div>
                )}

                {/* Occasion line */}
                {config.showOccasion && (
                  <div className="mt-2 pt-2 border-t border-current/15 text-[11px] opacity-90 truncate">
                    {todayOccasions.length > 0
                      ? todayOccasions.map((o) => o.title).join(' · ')
                      : 'امروز بدون مناسبت رسمی'}
                  </div>
                )}

                {/* 4x4 Monthly Mini Grid */}
                {config.size === '4x4' && (
                  <div className="mt-3 pt-3 border-t border-current/15">
                    {config.showWeekdays && (
                      <div className="grid grid-cols-7 gap-1 text-center text-[10px] opacity-80 mb-1.5">
                        {WEEKDAYS_SHORT_FA.map((d, i) => (
                          <span
                            key={d}
                            className={
                              i === 6
                                ? isDarkText
                                  ? 'text-rose-700 font-semibold'
                                  : 'text-rose-300 font-semibold'
                                : ''
                            }
                          >
                            {d}
                          </span>
                        ))}
                      </div>
                    )}
                    <div className="grid grid-cols-7 gap-1 text-center text-[11px] tabular-nums">
                      {miniMonthDays.map((day, idx) => {
                        if (day === null) return <span key={`e-${idx}`} />;
                        const isCur = day === today.jd;
                        const isFri = idx % 7 === 6;
                        return (
                          <span
                            key={day}
                            className={`h-6 flex items-center justify-center rounded-lg ${
                              isCur
                                ? 'bg-teal-400 text-slate-950 font-bold'
                                : isFri
                                ? isDarkText
                                  ? 'text-rose-700 font-semibold'
                                  : 'text-rose-300 font-semibold'
                                : 'opacity-90'
                            }`}
                          >
                            {toPersianDigits(day, config.usePersianDigits)}
                          </span>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>

              {/* Quick wallpaper transparency hint */}
              <div className="mt-auto mb-6 text-center">
                <span
                  className={`text-[11px] ${
                    wallpaper.mode === 'light' ? 'text-slate-800/80' : 'text-white/80'
                  }`}
                  style={{ textShadow: wallpaper.mode === 'light' ? 'none' : '0 1px 4px rgba(0,0,0,0.5)' }}
                >
                  شفافیت پس‌زمینه: {toPersianDigits(config.opacity, true)}٪
                </span>
              </div>
            </div>

            {/* Android Dock */}
            <div className="relative z-10 px-5 pb-4 pt-2 flex items-center justify-around">
              {[Phone, MessageSquare, Globe, Camera].map((Icon, i) => (
                <div
                  key={i}
                  className="w-12 h-12 rounded-2xl bg-white/18 backdrop-blur-md border border-white/25 flex items-center justify-center text-white shadow-lg"
                >
                  <Icon className="w-5 h-5" />
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Wallpaper selector beneath phone */}
        <div className="flex items-center gap-2">
          {WALLPAPERS.map((wp) => (
            <button
              key={wp.id}
              type="button"
              onClick={() => setPreviewWallpaperId(wp.id)}
              title={`پیش‌نمایش روی ${wp.name}`}
              className={`w-10 h-10 rounded-xl overflow-hidden transition-transform cursor-pointer ${
                previewWallpaperId === wp.id
                  ? 'ring-2 ring-teal-400 scale-105'
                  : 'opacity-70 hover:opacity-100'
              }`}
            >
              <img src={wp.src} alt={wp.name} className="w-full h-full object-cover" />
            </button>
          ))}
        </div>
      </div>

      {/* Controls & Export Panel */}
      <div className="lg:col-span-7 space-y-4">
        <div className="glass-panel rounded-3xl p-5 sm:p-6 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-xl font-bold text-slate-900 dark:text-white">
                استودیوی ویجت کاملاً شفاف
              </h2>
              <p className="text-xs text-slate-700 dark:text-slate-300 mt-0.5">
                روی تصویر زمینه زنده تست کنید و کد آماده اندروید (Kotlin / XML) دریافت نمایید.
              </p>
            </div>
            <div className="flex items-center gap-1 p-1 rounded-xl glass-subtle">
              <button
                type="button"
                onClick={() => setActiveSubView('controls')}
                className={`h-9 px-3 rounded-lg text-xs font-medium flex items-center gap-1.5 cursor-pointer transition-colors ${
                  activeSubView === 'controls'
                    ? 'bg-teal-500 text-slate-950 font-semibold'
                    : 'text-slate-800 dark:text-slate-200'
                }`}
              >
                <SlidersHorizontal className="w-3.5 h-3.5" />
                <span>تنظیمات</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveSubView('code')}
                className={`h-9 px-3 rounded-lg text-xs font-medium flex items-center gap-1.5 cursor-pointer transition-colors ${
                  activeSubView === 'code'
                    ? 'bg-teal-500 text-slate-950 font-semibold'
                    : 'text-slate-800 dark:text-slate-200'
                }`}
              >
                <Code2 className="w-3.5 h-3.5" />
                <span>کد اندروید</span>
              </button>
            </div>
          </div>

          {activeSubView === 'controls' ? (
            <div className="space-y-5">
              {/* Quick transparency presets */}
              <div>
                <div className="text-xs font-semibold text-slate-800 dark:text-slate-200 mb-2">
                  حالت‌های آماده شفافیت
                </div>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    {
                      label: 'کاملاً شفاف (۰٪)',
                      patch: { opacity: 0, blur: 0, borderOpacity: 0, textShadow: false },
                      active: config.opacity === 0 && config.blur === 0,
                    },
                    {
                      label: 'شیشه‌ای ظریف (۱۲٪)',
                      patch: { opacity: 12, blur: 10, borderOpacity: 18, textShadow: false },
                      active: config.opacity === 12 && config.blur === 10,
                    },
                    {
                      label: 'مات لوکس (۴۸٪)',
                      patch: { opacity: 48, blur: 18, borderOpacity: 24, textShadow: false },
                      active: config.opacity === 48 && config.blur === 18,
                    },
                  ].map((preset) => (
                    <button
                      key={preset.label}
                      type="button"
                      onClick={() => update(preset.patch)}
                      className={`h-10 px-2 rounded-xl text-[11px] font-medium transition-colors cursor-pointer whitespace-nowrap truncate ${
                        preset.active
                          ? 'bg-teal-500/25 ring-1 ring-teal-400 text-teal-800 dark:text-teal-200 font-semibold'
                          : 'glass-subtle text-slate-800 dark:text-slate-200 hover:bg-white/15'
                      }`}
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Size selector */}
              <div>
                <div className="text-xs font-semibold text-slate-800 dark:text-slate-200 mb-2">
                  اندازه ویجت
                </div>
                <div className="grid grid-cols-3 gap-2">
                  {(
                    [
                      { id: '4x1', label: '۴×۱ باریک' },
                      { id: '4x2', label: '۴×۲ کلاسیک' },
                      { id: '4x4', label: '۴×۴ ماهانه' },
                    ] as { id: WidgetSize; label: string }[]
                  ).map((s) => (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => update({ size: s.id })}
                      className={`h-11 rounded-xl text-xs font-medium transition-colors cursor-pointer ${
                        config.size === s.id
                          ? 'bg-teal-500 text-slate-950 font-semibold'
                          : 'glass-subtle text-slate-800 dark:text-slate-200 hover:bg-white/15'
                      }`}
                    >
                      {s.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Transparency Sliders */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <SliderField
                  label="میزان کدر بودن پس‌زمینه"
                  value={config.opacity}
                  min={0}
                  max={90}
                  unit="٪"
                  hint={config.opacity === 0 ? 'کاملاً شفاف (شیشه‌ای نامرئی)' : undefined}
                  onChange={(v) => update({ opacity: v })}
                />
                <SliderField
                  label="تاری شیشه (Blur)"
                  value={config.blur}
                  min={0}
                  max={24}
                  unit="px"
                  onChange={(v) => update({ blur: v })}
                />
                <SliderField
                  label="شفافیت کادر دور ویجت"
                  value={config.borderOpacity}
                  min={0}
                  max={50}
                  unit="٪"
                  onChange={(v) => update({ borderOpacity: v })}
                />
                <SliderField
                  label="انحنای گوشه‌ها"
                  value={config.radius}
                  min={0}
                  max={32}
                  unit="px"
                  onChange={(v) => update({ radius: v })}
                />
              </div>

              {/* Typography controls */}
              <div className="rounded-2xl glass-subtle p-4 space-y-4">
                <div>
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white">فونت ویجت</h3>
                  <p className="text-[11px] opacity-70 mt-1">اندازه و ضخامت نوشته‌ها را تنظیم کن؛ پیش‌نمایش هم‌زمان تغییر می‌کند.</p>
                </div>
                <SliderField
                  label="اندازه فونت تاریخ"
                  value={config.fontSize}
                  min={14}
                  max={34}
                  unit="sp"
                  onChange={(v) => update({ fontSize: v })}
                />
                <div>
                  <div className="text-xs font-semibold text-slate-800 dark:text-slate-200 mb-2">ضخامت فونت</div>
                  <div className="grid grid-cols-3 gap-2">
                    {([
                      { id: 'normal', label: 'معمولی' },
                      { id: 'medium', label: 'نیمه‌پررنگ' },
                      { id: 'bold', label: 'پررنگ' },
                    ] as const).map((w) => (
                      <button key={w.id} type="button" aria-pressed={config.fontWeight === w.id}
                        onClick={() => update({ fontWeight: w.id })}
                        className={`h-10 rounded-xl text-xs ${config.fontWeight === w.id ? 'bg-teal-500 text-slate-950 font-bold' : 'glass-subtle'}`}>
                        {w.label}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="rounded-xl bg-slate-900/5 dark:bg-white/5 p-3 text-center" style={{ fontSize: config.fontSize, fontWeight: config.fontWeight === 'bold' ? 700 : config.fontWeight === 'medium' ? 500 : 400 }}>
                  نمونه فونت فارسی · ۱۴۰۵
                </div>
              </div>

              {/* Text color & accent */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-slate-900/10 dark:border-white/10">
                <div>
                  <div className="text-xs font-semibold text-slate-800 dark:text-slate-200 mb-2">
                    رنگ متن
                  </div>
                  <div className="grid grid-cols-3 gap-1.5">
                    {(
                      [
                        { id: 'auto', label: 'خودکار' },
                        { id: 'light', label: 'روشن' },
                        { id: 'dark', label: 'تیره' },
                      ] as const
                    ).map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => update({ textColor: opt.id })}
                        className={`h-10 rounded-xl text-xs font-medium cursor-pointer transition-colors ${
                          config.textColor === opt.id
                            ? 'bg-teal-500 text-slate-950 font-semibold'
                            : 'glass-subtle text-slate-800 dark:text-slate-200'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <div className="text-xs font-semibold text-slate-800 dark:text-slate-200 mb-2">
                    رنگ تاکیدی
                  </div>
                  <div className="grid grid-cols-4 gap-1.5">
                    {(
                      [
                        { id: 'teal', label: 'فیروزه‌ای', swatch: 'bg-teal-400' },
                        { id: 'rose', label: 'مرجانی', swatch: 'bg-rose-400' },
                        { id: 'amber', label: 'طلایی', swatch: 'bg-amber-400' },
                        { id: 'slate', label: 'نقره‌ای', swatch: 'bg-slate-300' },
                      ] as const
                    ).map((c) => (
                      <button
                        key={c.id}
                        type="button"
                        aria-label={c.label}
                        onClick={() => update({ accentColor: c.id })}
                        className={`h-10 rounded-xl glass-subtle flex items-center justify-center cursor-pointer transition-transform ${
                          config.accentColor === c.id ? 'ring-2 ring-teal-400 scale-[1.03]' : ''
                        }`}
                      >
                        <span className={`w-5 h-5 rounded-full ${c.swatch}`} />
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Toggles */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-2 border-t border-slate-900/10 dark:border-white/10">
                <ToggleRow
                  label="سایه متن برای خوانایی بالا"
                  checked={config.textShadow}
                  onChange={(v) => update({ textShadow: v })}
                />
                <ToggleRow
                  label="نمایش ساعت زنده"
                  checked={config.showClock}
                  onChange={(v) => update({ showClock: v })}
                />
                <ToggleRow
                  label="نمایش ثانیه"
                  checked={config.showSeconds}
                  onChange={(v) => update({ showSeconds: v })}
                />
                <ToggleRow
                  label="اعداد فارسی"
                  checked={config.usePersianDigits}
                  onChange={(v) => update({ usePersianDigits: v })}
                />
                <ToggleRow
                  label="تاریخ میلادی"
                  checked={config.showGregorian}
                  onChange={(v) => update({ showGregorian: v })}
                />
                <ToggleRow
                  label="تاریخ قمری"
                  checked={config.showHijri}
                  onChange={(v) => update({ showHijri: v })}
                />
                <ToggleRow
                  label="مناسبت امروز"
                  checked={config.showOccasion}
                  onChange={(v) => update({ showOccasion: v })}
                />
                <ToggleRow
                  label="حالت کاملاً نامرئی (۰٪)"
                  checked={config.opacity === 0 && config.blur === 0 && config.borderOpacity === 0}
                  onChange={(v) =>
                    update(
                      v
                        ? { opacity: 0, blur: 0, borderOpacity: 0, textShadow: false }
                        : { opacity: 14, blur: 10, borderOpacity: 20 }
                    )
                  }
                />
              </div>
              <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-slate-900/10 dark:border-white/10">
                <p className="text-xs text-teal-700 dark:text-teal-300">
                  تنظیمات این بخش به‌صورت خودکار در همین برنامه ذخیره می‌شوند.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    if (window.confirm('تنظیمات ویجت به حالت اولیه برگردند؟')) onResetConfig();
                  }}
                  className="h-10 px-4 rounded-xl glass-subtle text-xs font-semibold flex items-center gap-2 cursor-pointer"
                >
                  <SlidersHorizontal className="w-4 h-4" />
                  بازنشانی تنظیمات ویجت
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
                  {(
                    [
                      { id: 'layout', label: 'widget_layout.xml' },
                      { id: 'drawable', label: 'bg_transparent.xml' },
                      { id: 'info', label: 'widget_info.xml' },
                      { id: 'kotlin', label: 'Widget.kt' },
                      { id: 'converter', label: 'JalaliConverter.kt' },
                      { id: 'manifest', label: 'Manifest.xml' },
                    ] as const
                  ).map((t) => (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => setCodeTab(t.id)}
                      className={`h-9 px-3 rounded-xl text-xs font-mono-code whitespace-nowrap cursor-pointer transition-colors ${
                        codeTab === t.id
                          ? 'bg-teal-500 text-slate-950 font-semibold'
                          : 'glass-subtle text-slate-800 dark:text-slate-200'
                      }`}
                    >
                      {t.label}
                    </button>
                  ))}
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={handleCopy}
                    className="h-9 px-3 rounded-xl glass-subtle text-xs font-medium flex items-center gap-1.5 hover:bg-white/15 cursor-pointer"
                  >
                    {copiedKey === codeTab ? (
                      <Check className="w-3.5 h-3.5 text-teal-400" />
                    ) : (
                      <Copy className="w-3.5 h-3.5" />
                    )}
                    <span>{copiedKey === codeTab ? 'کپی شد' : 'کپی'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleDownload}
                    className="h-9 px-3 rounded-xl bg-teal-500 text-slate-950 text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>دانلود</span>
                  </button>
                </div>
              </div>
              <pre className="font-mono-code text-xs leading-relaxed p-4 rounded-2xl bg-slate-950/75 text-slate-100 overflow-x-auto max-h-[420px] border border-white/15">
                <code>{activeCodeContent}</code>
              </pre>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function SliderField({
  label,
  value,
  min,
  max,
  unit,
  hint,
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  unit: string;
  hint?: string;
  onChange: (val: number) => void;
}) {
  return (
    <label className="block space-y-2">
      <div className="flex items-center justify-between text-xs">
        <span className="font-medium text-slate-800 dark:text-slate-200">{label}</span>
        <span className="tabular-nums font-semibold text-teal-700 dark:text-teal-300">
          {toPersianDigits(value, true)} {unit}
        </span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="w-full glass-slider"
      />
      {hint && <div className="text-[11px] text-teal-700 dark:text-teal-300">{hint}</div>}
    </label>
  );
}

function ToggleRow({
  label,
  checked,
  onChange,
}: {
  label: string;
  checked: boolean;
  onChange: (next: boolean) => void;
}) {
  return (
    <button
      type="button"
      onClick={() => onChange(!checked)}
      role="switch"
      aria-checked={checked}
      className="h-11 px-3.5 rounded-xl glass-subtle flex items-center justify-between gap-3 text-xs font-medium text-slate-900 dark:text-slate-100 hover:bg-white/15 transition-colors cursor-pointer"
    >
      <span>{label}</span>
      <span
        className={`w-10 h-6 rounded-full p-0.5 transition-colors flex items-center ${
          checked ? 'bg-teal-500 justify-start' : 'bg-slate-500/45 justify-end'
        }`}
      >
        <span className="w-5 h-5 rounded-full bg-white shadow-sm" />
      </span>
    </button>
  );
}
