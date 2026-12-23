import { useRef, useState } from 'react';
import { X, Download, Smartphone, ListChecks, Upload, FileJson } from 'lucide-react';
import type { AppAppearance, UserNote } from '../types/calendar';
import { WALLPAPERS } from '../types/calendar';
import { toPersianDigits } from '../utils/jalali';
import { usePWAInstall } from '../hooks/usePWAInstall';

interface AppearanceModalProps {
  open: boolean;
  appearance: AppAppearance;
  notes: UserNote[];
  onChange: (next: AppAppearance) => void;
  onImportNotes: (notes: UserNote[]) => void;
  onClose: () => void;
  onOpenCritique: () => void;
}

export function AppearanceModal({
  open,
  appearance,
  notes,
  onChange,
  onImportNotes,
  onClose,
  onOpenCritique,
}: AppearanceModalProps) {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [backupMessage, setBackupMessage] = useState<string | null>(null);

  if (!open) return null;

  const update = (patch: Partial<AppAppearance>) => onChange({ ...appearance, ...patch });

  const handleExportNotes = () => {
    const blob = new Blob([JSON.stringify(notes, null, 2)], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'jalali-calendar-notes-backup.json';
    a.click();
    URL.revokeObjectURL(url);
    setBackupMessage(`${toPersianDigits(notes.length, true)} یادداشت ذخیره شد.`);
    window.setTimeout(() => setBackupMessage(null), 2500);
  };

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      if (Array.isArray(parsed)) {
        onImportNotes(parsed);
        setBackupMessage('پشتیبان یادداشت‌ها بازیابی شد.');
      } else {
        setBackupMessage('فرمت فایل پشتیبان معتبر نیست.');
      }
    } catch {
      setBackupMessage('خطا در خواندن فایل پشتیبان.');
    } finally {
      e.target.value = '';
      window.setTimeout(() => setBackupMessage(null), 2500);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-950/60 backdrop-blur-sm p-0 sm:p-4"
      onClick={onClose}
    >
      <div
        className="w-full sm:max-w-lg rounded-t-3xl sm:rounded-3xl glass-modal p-5 sm:p-6 space-y-5 max-h-[88dvh] overflow-y-auto shadow-2xl"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-label="تنظیمات ظاهر و تقویم"
      >
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">
            تنظیمات ظاهر و پس‌زمینه
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="بستن"
            className="w-10 h-10 rounded-xl glass-subtle flex items-center justify-center cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Wallpapers */}
        <div className="space-y-2.5">
          <div className="text-xs font-semibold text-slate-700 dark:text-slate-300">
            تصویر پس‌زمینه برنامه
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            {WALLPAPERS.map((wp) => {
              const active = appearance.wallpaperId === wp.id;
              return (
                <button
                  key={wp.id}
                  type="button"
                  onClick={() =>
                    update({
                      wallpaperId: wp.id,
                      themeMode: wp.mode,
                    })
                  }
                  className={`group rounded-2xl overflow-hidden text-right transition-transform cursor-pointer ${
                    active ? 'ring-2 ring-teal-400 scale-[1.02]' : 'opacity-80 hover:opacity-100'
                  }`}
                >
                  <div className="aspect-[4/3] relative">
                    <img src={wp.src} alt={wp.name} className="w-full h-full object-cover" />
                  </div>
                  <div className="py-1.5 px-2 text-[11px] font-medium glass-subtle truncate">
                    {wp.name}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* App transparency sliders */}
        <div className="space-y-4 pt-3 border-t border-slate-900/10 dark:border-white/10">
          <label className="block space-y-2">
            <div className="flex justify-between text-xs">
              <span>شفافیت کارت‌های برنامه</span>
              <span className="tabular-nums font-semibold text-teal-600 dark:text-teal-300">
                {toPersianDigits(appearance.surfaceOpacity, true)}٪
              </span>
            </div>
            <input
              type="range"
              min={4}
              max={60}
              value={appearance.surfaceOpacity}
              onChange={(e) => update({ surfaceOpacity: Number(e.target.value) })}
              className="w-full glass-slider"
            />
          </label>
          <label className="block space-y-2">
            <div className="flex justify-between text-xs">
              <span>تاری شیشه‌ای (Glass Blur)</span>
              <span className="tabular-nums font-semibold text-teal-600 dark:text-teal-300">
                {toPersianDigits(appearance.surfaceBlur, true)} px
              </span>
            </div>
            <input
              type="range"
              min={0}
              max={32}
              value={appearance.surfaceBlur}
              onChange={(e) => update({ surfaceBlur: Number(e.target.value) })}
              className="w-full glass-slider"
            />
          </label>
        </div>

        {/* Calendar options */}
        <div className="space-y-2.5 pt-3 border-t border-slate-900/10 dark:border-white/10">
          <div className="text-xs font-semibold text-slate-700 dark:text-slate-300">
            تنظیمات تقویم
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => update({ usePersianDigits: !appearance.usePersianDigits })}
              className="h-11 px-3 rounded-xl glass-subtle flex items-center justify-between text-xs cursor-pointer"
            >
              <span>اعداد فارسی</span>
              <span className="font-semibold text-teal-600 dark:text-teal-300">
                {appearance.usePersianDigits ? 'فعال' : 'انگلیسی'}
              </span>
            </button>
            <button
              type="button"
              onClick={() =>
                update({ showSecondaryDatesInGrid: !appearance.showSecondaryDatesInGrid })
              }
              className="h-11 px-3 rounded-xl glass-subtle flex items-center justify-between text-xs cursor-pointer"
            >
              <span>میلادی و قمری در شبکه</span>
              <span className="font-semibold text-teal-600 dark:text-teal-300">
                {appearance.showSecondaryDatesInGrid ? 'روشن' : 'خاموش'}
              </span>
            </button>
          </div>
          <div className="h-12 px-3 rounded-xl glass-subtle flex items-center justify-between gap-3 text-xs">
            <span>تنظیم هلال ماه قمری (اختلاف روز)</span>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => update({ hijriOffset: Math.max(-2, appearance.hijriOffset - 1) })}
                className="w-8 h-8 rounded-lg glass-subtle font-bold cursor-pointer"
              >
                −
              </button>
              <span className="w-8 text-center font-semibold tabular-nums">
                {toPersianDigits(
                  appearance.hijriOffset > 0
                    ? `+${appearance.hijriOffset}`
                    : appearance.hijriOffset,
                  true
                )}
              </span>
              <button
                type="button"
                onClick={() => update({ hijriOffset: Math.min(2, appearance.hijriOffset + 1) })}
                className="w-8 h-8 rounded-lg glass-subtle font-bold cursor-pointer"
              >
                +
              </button>
            </div>
          </div>
        </div>

        {/* Backup notes */}
        <div className="pt-3 border-t border-slate-900/10 dark:border-white/10 space-y-2.5">
          <div className="flex items-center justify-between text-xs">
            <span className="font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
              <FileJson className="w-4 h-4 text-teal-500 dark:text-teal-300" />
              <span>پشتیبان یادداشت‌های شخصی</span>
            </span>
            <span className="tabular-nums opacity-75">
              {toPersianDigits(notes.length, true)} یادداشت
            </span>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={handleExportNotes}
              className="h-10 rounded-xl glass-subtle text-xs font-medium flex items-center justify-center gap-1.5 hover:bg-white/15 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>دریافت پشتیبان</span>
            </button>
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="h-10 rounded-xl glass-subtle text-xs font-medium flex items-center justify-center gap-1.5 hover:bg-white/15 cursor-pointer"
            >
              <Upload className="w-3.5 h-3.5" />
              <span>بازیابی فایل</span>
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="application/json,.json"
              className="hidden"
              onChange={handleImportFile}
            />
          </div>
          {backupMessage && (
            <div className="text-[11px] text-teal-700 dark:text-teal-300 text-center">
              {backupMessage}
            </div>
          )}
        </div>

        {/* Android PWA install + critique log */}
        <div className="pt-3 border-t border-slate-900/10 dark:border-white/10 space-y-2.5">
          {!isInstalled && isInstallable && (
            <button
              type="button"
              onClick={install}
              className="w-full h-11 rounded-xl bg-teal-500 hover:bg-teal-400 text-slate-950 text-xs font-bold flex items-center justify-center gap-2 cursor-pointer"
            >
              <Download className="w-4 h-4" />
              <span>نصب تقویم جلالی روی اندروید</span>
            </button>
          )}
          {!isInstalled && !isInstallable && isIOS && (
            <div className="p-3 rounded-xl glass-subtle text-xs text-slate-700 dark:text-slate-300 flex items-start gap-2">
              <Smartphone className="w-4 h-4 shrink-0 mt-0.5 text-teal-400" />
              <span>
                برای نصب روی گوشی، دکمه اشتراک‌گذاری (Share) مرورگر را بزنید و «Add to Home Screen» را انتخاب کنید.
              </span>
            </div>
          )}
          <button
            type="button"
            onClick={() => {
              onClose();
              onOpenCritique();
            }}
            className="w-full h-11 rounded-xl glass-subtle text-xs font-medium flex items-center justify-center gap-2 hover:bg-white/15 cursor-pointer"
          >
            <ListChecks className="w-4 h-4 text-teal-500 dark:text-teal-300" />
            <span>مشاهده گزارش ۳ مرحله بازبینی و رفع ایراد</span>
          </button>
        </div>
      </div>
    </div>
  );
}
