import { useRef, useState } from 'react';
import { X, Download, Smartphone, ListChecks, Upload, Palette, CalendarDays, Database, Sun, Moon, RotateCcw } from 'lucide-react';
import type { AppAppearance, UserNote } from '../types/calendar';
import { WALLPAPERS } from '../types/calendar';
import { toPersianDigits } from '../utils/jalali';
import { usePWAInstall } from '../hooks/usePWAInstall';

interface Props {
  open: boolean; appearance: AppAppearance; notes: UserNote[];
  onChange: (next: AppAppearance) => void; onImportNotes: (notes: UserNote[]) => void;
  onClose: () => void; onOpenCritique: () => void; onReset: () => void;
}
type Tab = 'look' | 'calendar' | 'data';

export function AppearanceModal({ open, appearance, notes, onChange, onImportNotes, onClose, onOpenCritique, onReset }: Props) {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const fileRef = useRef<HTMLInputElement | null>(null);
  const [tab, setTab] = useState<Tab>('look');
  const [message, setMessage] = useState('');
  if (!open) return null;
  const update = (patch: Partial<AppAppearance>) => onChange({ ...appearance, ...patch });
  const tabs = [
    { id: 'look' as const, label: 'ظاهر برنامه', Icon: Palette },
    { id: 'calendar' as const, label: 'تقویم', Icon: CalendarDays },
    { id: 'data' as const, label: 'داده‌ها', Icon: Database },
  ];
  const backup = () => {
    const blob = new Blob([JSON.stringify(notes, null, 2)], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob); const a = document.createElement('a');
    a.href = url; a.download = 'jalali-calendar-notes-backup.json'; a.click(); URL.revokeObjectURL(url);
    setMessage(`${toPersianDigits(notes.length, true)} یادداشت در فایل پشتیبان قرار گرفت.`);
  };
  const restore = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]; if (!file) return;
    try {
      const parsed = JSON.parse(await file.text());
      if (!Array.isArray(parsed) || parsed.some((n) => !n || typeof n.id !== 'string' || typeof n.dateKey !== 'string' || typeof n.title !== 'string')) throw new Error('invalid');
      onImportNotes(parsed); setMessage('یادداشت‌های معتبر بازیابی شدند.');
    } catch { setMessage('فایل پشتیبان معتبر نیست یا خوانده نشد.'); }
    finally { e.target.value = ''; window.setTimeout(() => setMessage(''), 3000); }
  };

  return <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-950/65 backdrop-blur-md p-0 sm:p-4" onClick={onClose}>
    <section role="dialog" aria-modal="true" aria-label="تنظیمات برنامه" onClick={(e) => e.stopPropagation()} className="w-full sm:max-w-2xl max-h-[94dvh] flex flex-col rounded-t-[28px] sm:rounded-[28px] glass-modal shadow-2xl overflow-hidden">
      <header className="shrink-0 p-4 sm:p-6 border-b border-slate-900/10 dark:border-white/10">
        <div className="flex items-center justify-between"><div><p className="text-[11px] text-teal-600 dark:text-teal-300 font-semibold">شخصی‌سازی تقویم</p><h2 className="text-xl font-extrabold">تنظیمات برنامه</h2></div><button type="button" onClick={onClose} aria-label="بستن" className="w-10 h-10 rounded-xl glass-subtle grid place-items-center"><X /></button></div>
        <div className="grid grid-cols-3 gap-2 mt-4" role="tablist">{tabs.map(({ id, label, Icon }) => <button key={id} type="button" role="tab" aria-selected={tab === id} onClick={() => setTab(id)} className={`h-11 rounded-xl flex items-center justify-center gap-1.5 text-[11px] sm:text-xs font-semibold ${tab === id ? 'bg-teal-500 text-slate-950' : 'glass-subtle'}`}><Icon className="w-4 h-4" />{label}</button>)}</div>
      </header>
      <div className="overflow-y-auto overscroll-contain p-4 sm:p-6 space-y-5">
        {tab === 'look' && <>
          <section className="space-y-3"><div><h3 className="text-sm font-bold">پس‌زمینه برنامه</h3><p className="text-xs opacity-70 mt-1">با انتخاب تصویر، حالت روشن یا تیره هم متناسب می‌شود.</p></div><div className="grid grid-cols-2 sm:grid-cols-4 gap-3">{WALLPAPERS.map((wp) => <button key={wp.id} type="button" aria-pressed={appearance.wallpaperId === wp.id} onClick={() => update({ wallpaperId: wp.id, themeMode: wp.mode })} className={`overflow-hidden rounded-2xl border-2 text-right ${appearance.wallpaperId === wp.id ? 'border-teal-400 ring-2 ring-teal-400/20' : 'border-transparent opacity-80'}`}><img src={wp.src} alt={wp.name} loading="lazy" decoding="async" className="w-full aspect-[4/3] object-cover" /><span className="block glass-subtle px-2 py-2 text-[11px] truncate">{wp.name}</span></button>)}</div></section>
          <section className="rounded-2xl glass-subtle p-4 space-y-4"><h3 className="text-sm font-bold">حالت و شفافیت</h3><div className="grid grid-cols-2 gap-2"><button type="button" onClick={() => update({ themeMode: 'light' })} aria-pressed={appearance.themeMode === 'light'} className={`h-11 rounded-xl flex justify-center items-center gap-2 text-xs font-semibold ${appearance.themeMode === 'light' ? 'bg-teal-500 text-slate-950' : 'glass-subtle'}`}><Sun className="w-4 h-4" /> روشن</button><button type="button" onClick={() => update({ themeMode: 'dark' })} aria-pressed={appearance.themeMode === 'dark'} className={`h-11 rounded-xl flex justify-center items-center gap-2 text-xs font-semibold ${appearance.themeMode === 'dark' ? 'bg-teal-500 text-slate-950' : 'glass-subtle'}`}><Moon className="w-4 h-4" /> تیره</button></div><Slider label="شفافیت کارت‌ها" value={appearance.surfaceOpacity} min={4} max={60} unit="٪" onChange={(v) => update({ surfaceOpacity: v })} /><Slider label="تاری پس‌زمینه کارت‌ها" value={appearance.surfaceBlur} min={0} max={32} unit="px" onChange={(v) => update({ surfaceBlur: v })} /></section>
        </>}
        {tab === 'calendar' && <section className="space-y-3"><h3 className="text-sm font-bold">نمایش تاریخ‌ها</h3><Toggle label="اعداد فارسی" desc="نمایش تاریخ‌ها با رقم‌های فارسی" checked={appearance.usePersianDigits} onChange={(v) => update({ usePersianDigits: v })} /><Toggle label="تاریخ‌های میلادی و قمری" desc="نمایش تاریخ مکمل در خانه‌های تقویم" checked={appearance.showSecondaryDatesInGrid} onChange={(v) => update({ showSecondaryDatesInGrid: v })} /><div className="rounded-2xl glass-subtle p-4 flex items-center justify-between"><div><b className="text-sm">اصلاح تاریخ قمری</b><p className="text-[11px] opacity-70 mt-1">اختلاف روز برای هماهنگی با رؤیت هلال</p></div><div className="flex items-center gap-3"><button type="button" disabled={appearance.hijriOffset <= -2} onClick={() => update({ hijriOffset: Math.max(-2, appearance.hijriOffset - 1) })} className="w-9 h-9 rounded-xl glass-subtle disabled:opacity-30">−</button><b className="tabular-nums">{toPersianDigits(appearance.hijriOffset > 0 ? '+' + appearance.hijriOffset : appearance.hijriOffset, true)}</b><button type="button" disabled={appearance.hijriOffset >= 2} onClick={() => update({ hijriOffset: Math.min(2, appearance.hijriOffset + 1) })} className="w-9 h-9 rounded-xl glass-subtle disabled:opacity-30">+</button></div></div></section>}
        {tab === 'data' && <section className="space-y-3"><div className="rounded-2xl glass-subtle p-4 space-y-3"><div className="flex justify-between"><div><b className="text-sm">پشتیبان یادداشت‌ها</b><p className="text-xs opacity-70 mt-1">خروجی و بازیابی فایل JSON</p></div><b className="text-xs">{toPersianDigits(notes.length, true)} یادداشت</b></div><div className="grid grid-cols-2 gap-2"><button type="button" onClick={backup} className="h-11 rounded-xl bg-teal-500 text-slate-950 text-xs font-bold flex justify-center items-center gap-2"><Download className="w-4 h-4" /> دریافت فایل</button><button type="button" onClick={() => fileRef.current?.click()} className="h-11 rounded-xl glass-subtle text-xs font-semibold flex justify-center items-center gap-2"><Upload className="w-4 h-4" /> بازیابی فایل</button><input ref={fileRef} type="file" accept="application/json,.json" className="hidden" onChange={restore} /></div>{message && <p role="status" className="text-xs text-teal-600 dark:text-teal-300">{message}</p>}</div>{!isInstalled && isInstallable && <button type="button" onClick={install} className="w-full h-11 rounded-xl bg-teal-500 text-slate-950 text-xs font-bold"><Download className="inline w-4 h-4 ml-2" /> نصب برنامه</button>}{!isInstalled && !isInstallable && isIOS && <p className="glass-subtle rounded-xl p-3 text-xs">برای نصب، منوی اشتراک‌گذاری مرورگر و Add to Home Screen را انتخاب کنید.</p>}<button type="button" onClick={() => { onClose(); onOpenCritique(); }} className="w-full h-11 rounded-xl glass-subtle text-xs font-semibold"><ListChecks className="inline w-4 h-4 ml-2" /> گزارش بازبینی برنامه</button></section>}
      </div>
      <footer className="shrink-0 px-4 sm:px-6 py-3 border-t border-slate-900/10 dark:border-white/10 flex items-center justify-between gap-3"><span className="text-[11px] text-teal-600 dark:text-teal-300">تنظیمات به‌صورت خودکار ذخیره می‌شوند</span><button type="button" onClick={() => { if (window.confirm('تنظیمات برنامه به حالت اولیه برگردند؟')) onReset(); }} className="h-9 px-3 rounded-xl glass-subtle text-xs font-semibold flex items-center gap-1.5"><RotateCcw className="w-3.5 h-3.5" /> بازنشانی</button></footer>
    </section>
  </div>;
}
function Slider({ label, value, min, max, unit, onChange }: { label: string; value: number; min: number; max: number; unit: string; onChange: (v: number) => void }) { return <label className="block space-y-2"><span className="flex justify-between text-xs"><span>{label}</span><b className="text-teal-600 dark:text-teal-300">{toPersianDigits(value, true)} {unit}</b></span><input type="range" min={min} max={max} value={value} onChange={(e) => onChange(Number(e.target.value))} className="w-full glass-slider" /></label>; }
function Toggle({ label, desc, checked, onChange }: { label: string; desc: string; checked: boolean; onChange: (v: boolean) => void }) { return <button type="button" role="switch" aria-checked={checked} onClick={() => onChange(!checked)} className="w-full rounded-2xl glass-subtle p-4 flex items-center justify-between gap-4 text-right"><span><b className="block text-xs">{label}</b><small className="block text-[11px] opacity-70 mt-1">{desc}</small></span><span className={`w-11 h-6 rounded-full p-0.5 flex shrink-0 ${checked ? 'justify-start bg-teal-500' : 'justify-end bg-slate-500/40'}`}><span className="w-5 h-5 rounded-full bg-white shadow" /></span></button>; }
