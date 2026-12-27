import { lazy, Suspense, useEffect, useMemo, useState } from 'react';
import {
  CalendarDays,
  Layers,
  CalendarCheck,
  ArrowLeftRight,
  SlidersHorizontal,
} from 'lucide-react';
import type {
  AppAppearance,
  JalaliDate,
  TabId,
  UserNote,
  WidgetConfig,
} from './types/calendar';
import {
  addJalaliDays,
  getTodayJalali,
  JALALI_MONTHS,
  toPersianDigits,
  WEEKDAYS_FA,
  getJalaliWeekday,
} from './utils/jalali';
import { useLocalStorage } from './hooks/useLocalStorage';
import { syncNativeWidgetSettings } from './utils/nativeWidgetSettings';
import { useLiveClock } from './hooks/useLiveClock';
import { GlassBackground } from './components/GlassBackground';
import { CalendarGrid } from './components/CalendarGrid';
import { DayDetailPanel } from './components/DayDetailPanel';
const OccasionsView = lazy(() => import('./components/OccasionsView').then((m) => ({ default: m.OccasionsView })));
const ConverterView = lazy(() => import('./components/ConverterView').then((m) => ({ default: m.ConverterView })));
const WidgetStudioView = lazy(() => import('./components/WidgetStudioView').then((m) => ({ default: m.WidgetStudioView })));
const AppearanceModal = lazy(() => import('./components/AppearanceModal').then((m) => ({ default: m.AppearanceModal })));
const CritiqueModal = lazy(() => import('./components/CritiqueModal').then((m) => ({ default: m.CritiqueModal })));

const DEFAULT_APPEARANCE: AppAppearance = {
  wallpaperId: 'damavand',
  surfaceOpacity: 26,
  surfaceBlur: 20,
  usePersianDigits: true,
  showSecondaryDatesInGrid: true,
  hijriOffset: 0,
  themeMode: 'dark',
};

const DEFAULT_WIDGET: WidgetConfig = {
  size: '4x2',
  opacity: 0, // Truly completely transparent by default!
  blur: 0,
  borderOpacity: 18,
  radius: 26,
  textColor: 'auto',
  textShadow: false,
  showClock: true,
  showSeconds: false,
  showGregorian: true,
  showHijri: true,
  showOccasion: true,
  showWeekdays: true,
  usePersianDigits: true,
  accentColor: 'teal',
  fontSize: 22,
  fontWeight: 'bold',
};

const NAV_ITEMS: { id: TabId; label: string; icon: typeof CalendarDays }[] = [
  { id: 'calendar', label: 'تقویم', icon: CalendarDays },
  { id: 'widget', label: 'ویجت شفاف', icon: Layers },
  { id: 'occasions', label: 'مناسبت‌ها', icon: CalendarCheck },
  { id: 'converter', label: 'تبدیل تاریخ', icon: ArrowLeftRight },
];

export default function App() {
  const now = useLiveClock();
  const today = useMemo(
    () => getTodayJalali(),
    [now.getFullYear(), now.getMonth(), now.getDate()]
  );

  const [activeTab, setActiveTab] = useState<TabId>('calendar');
  const [viewYear, setViewYear] = useState(today.jy);
  const [viewMonth, setViewMonth] = useState(today.jm);
  const [selectedDate, setSelectedDate] = useState<JalaliDate>(today);
  const [appearanceOpen, setAppearanceOpen] = useState(false);
  const [critiqueOpen, setCritiqueOpen] = useState(false);

  const [appearance, setAppearance] = useLocalStorage<AppAppearance>(
    'jalali_appearance_v1',
    DEFAULT_APPEARANCE
  );
  const [widgetConfig, setWidgetConfig] = useLocalStorage<WidgetConfig>(
    'jalali_widget_v1',
    DEFAULT_WIDGET
  );
  const [notes, setNotes] = useLocalStorage<UserNote[]>('jalali_notes_v1', []);

  // Persist typography changes to the Android home-screen widget.
  useEffect(() => {
    const timeout = window.setTimeout(() => syncNativeWidgetSettings(widgetConfig), 180);
    return () => window.clearTimeout(timeout);
  }, [widgetConfig]);

  // Sync Tailwind .dark class & live glass opacity CSS variables
  useEffect(() => {
    const root = document.documentElement;
    if (appearance.themeMode === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    root.style.setProperty('--app-surface-opacity', String(appearance.surfaceOpacity / 100));
    root.style.setProperty('--app-blur', `${appearance.surfaceBlur}px`);
  }, [appearance.themeMode, appearance.surfaceOpacity, appearance.surfaceBlur]);

  // Register offline service worker
  useEffect(() => {
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('/sw.js').catch(() => {});
    }
  }, []);

  // Keyboard navigation in calendar view (RTL-aware Arrow keys + T for today)
  useEffect(() => {
    if (activeTab !== 'calendar' || appearanceOpen || critiqueOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (e.key === 'ArrowLeft') {
        const next = addJalaliDays(selectedDate, 1);
        setSelectedDate(next);
        setViewYear(next.jy);
        setViewMonth(next.jm);
      } else if (e.key === 'ArrowRight') {
        const next = addJalaliDays(selectedDate, -1);
        setSelectedDate(next);
        setViewYear(next.jy);
        setViewMonth(next.jm);
      } else if (e.key === 'ArrowDown') {
        const next = addJalaliDays(selectedDate, 7);
        setSelectedDate(next);
        setViewYear(next.jy);
        setViewMonth(next.jm);
      } else if (e.key === 'ArrowUp') {
        const next = addJalaliDays(selectedDate, -7);
        setSelectedDate(next);
        setViewYear(next.jy);
        setViewMonth(next.jm);
      } else if (e.key.toLowerCase() === 't') {
        setSelectedDate(today);
        setViewYear(today.jy);
        setViewMonth(today.jm);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeTab, appearanceOpen, critiqueOpen, selectedDate, today]);

  const handleSelectDate = (date: JalaliDate) => {
    setSelectedDate(date);
    setViewYear(date.jy);
    setViewMonth(date.jm);
  };

  const handleJumpToDate = (date: JalaliDate) => {
    handleSelectDate(date);
    setActiveTab('calendar');
  };

  const handleGoToday = () => {
    handleSelectDate(today);
  };

  const handleAddNote = (note: Omit<UserNote, 'id' | 'createdAt'>) => {
    const newNote: UserNote = {
      ...note,
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      createdAt: Date.now(),
    };
    setNotes((prev) => [...prev, newNote]);
  };

  const handleUpdateNote = (id: string, patch: Partial<Omit<UserNote, 'id' | 'createdAt'>>) => {
    setNotes((prev) => prev.map((n) => (n.id === id ? { ...n, ...patch } : n)));
  };

  const handleDeleteNote = (id: string) => {
    setNotes((prev) => prev.filter((n) => n.id !== id));
  };

  const handleImportNotes = (imported: UserNote[]) => {
    setNotes((prev) => {
      const existingIds = new Set(prev.map((n) => n.id));
      const merged = [...prev];
      for (const item of imported) {
        if (item && item.id && item.dateKey && item.title && !existingIds.has(item.id)) {
          merged.push(item);
        }
      }
      return merged;
    });
  };

  const clockLabel = toPersianDigits(
    `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`,
    appearance.usePersianDigits
  );
  const todayWd = WEEKDAYS_FA[getJalaliWeekday(today.jy, today.jm, today.jd)];

  return (
    <div className="min-h-dvh flex flex-col relative">
      <GlassBackground appearance={appearance} />

      {/* Clean 3-zone top bar */}
      <header className="sticky top-0 z-30 backdrop-blur-md bg-white/10 dark:bg-slate-950/20 border-b border-slate-900/10 dark:border-white/12 pt-safe">
        <div className="w-full max-w-6xl mx-auto px-3 sm:px-6 h-14 sm:h-16 flex items-center justify-between gap-2 sm:gap-8 min-w-0">
          <button
            type="button"
            onClick={() => setActiveTab('calendar')}
            className="text-base sm:text-xl font-extrabold tracking-tight text-slate-900 dark:text-white whitespace-nowrap shrink min-w-0 cursor-pointer"
          >
            تقویم جلالی
          </button>

          <nav className="hidden md:flex items-center gap-6 text-sm font-medium" aria-label="بخش‌های برنامه">
            {NAV_ITEMS.map((item) => {
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`py-1 whitespace-nowrap shrink-0 transition-colors cursor-pointer border-b-2 ${
                    active
                      ? 'text-teal-700 dark:text-teal-300 border-teal-500 dark:border-teal-300 font-semibold'
                      : 'text-slate-800 dark:text-slate-200 border-transparent hover:text-slate-950 dark:hover:text-white'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          <button
            type="button"
            onClick={() => setAppearanceOpen(true)}
            className="h-10 px-2.5 sm:px-3.5 rounded-xl glass-subtle text-[11px] sm:text-xs font-medium text-slate-900 dark:text-white hover:bg-white/15 flex items-center gap-1.5 sm:gap-2 whitespace-nowrap shrink-0 transition-colors cursor-pointer"
          >
            <SlidersHorizontal className="w-4 h-4" />
            <span>ظاهر و شفافیت</span>
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-6xl w-full min-w-0 mx-auto px-3 sm:px-6 pt-5 sm:pt-7 pb-28 md:pb-12 space-y-5">
        <Suspense fallback={<div className="py-8 text-center text-sm text-slate-600 dark:text-slate-300">در حال بارگذاری بخش...</div>}>
        {/* Quiet live ambient header strip on calendar view */}
        {activeTab === 'calendar' && (
          <div className="flex flex-wrap items-baseline justify-between gap-3 px-1">
            <div className="flex items-baseline gap-2.5">
              <h1 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
                {todayWd}، {toPersianDigits(today.jd, appearance.usePersianDigits)}{' '}
                {JALALI_MONTHS[today.jm - 1]}
              </h1>
              <span className="text-sm text-slate-700 dark:text-slate-300 tabular-nums">
                {toPersianDigits(today.jy, appearance.usePersianDigits)}
              </span>
            </div>
            <div className="flex items-center gap-3 text-sm text-slate-800 dark:text-slate-200 tabular-nums">
              <button
                type="button"
                onClick={() => setActiveTab('widget')}
                className="text-xs font-medium text-teal-800 dark:text-teal-300 hover:underline cursor-pointer whitespace-nowrap"
              >
                تنظیم ویجت شفاف
              </button>
              <span aria-hidden="true" className="opacity-40">
                ·
              </span>
              <span className="font-semibold text-base">{clockLabel}</span>
            </div>
          </div>
        )}

        {activeTab === 'calendar' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-5 items-start min-w-0">
            <div className="lg:col-span-8 min-w-0 w-full">
              <CalendarGrid
                viewYear={viewYear}
                viewMonth={viewMonth}
                selectedDate={selectedDate}
                notes={notes}
                usePersianDigits={appearance.usePersianDigits}
                showSecondaryDates={appearance.showSecondaryDatesInGrid}
                hijriOffset={appearance.hijriOffset}
                onSelectDate={handleSelectDate}
                onChangeMonth={(y, m) => {
                  setViewYear(y);
                  setViewMonth(m);
                }}
                onGoToday={handleGoToday}
              />
            </div>
            <div className="lg:col-span-4 min-w-0 w-full">
              <DayDetailPanel
                selectedDate={selectedDate}
                notes={notes}
                usePersianDigits={appearance.usePersianDigits}
                hijriOffset={appearance.hijriOffset}
                onAddNote={handleAddNote}
                onUpdateNote={handleUpdateNote}
                onDeleteNote={handleDeleteNote}
              />
            </div>
          </div>
        )}

        {activeTab === 'widget' && (
          <WidgetStudioView
            config={widgetConfig}
            onChangeConfig={setWidgetConfig}
            onResetConfig={() => setWidgetConfig(DEFAULT_WIDGET)}
            hijriOffset={appearance.hijriOffset}
          />
        )}

        {activeTab === 'occasions' && (
          <OccasionsView
            year={viewYear}
            notes={notes}
            usePersianDigits={appearance.usePersianDigits}
            hijriOffset={appearance.hijriOffset}
            onJumpToDate={handleJumpToDate}
          />
        )}

        {activeTab === 'converter' && (
          <ConverterView
            usePersianDigits={appearance.usePersianDigits}
            hijriOffset={appearance.hijriOffset}
            onJumpToDate={handleJumpToDate}
          />
        )}
        </Suspense>
      </main>

      {/* Mobile bottom tab bar (thumb-zone ergonomic Android navigation) */}
      <nav
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 backdrop-blur-xl bg-white/65 dark:bg-slate-950/65 border-t border-slate-900/10 dark:border-white/12 pb-safe"
        aria-label="ناوبری پایین"
      >
        <div className="grid grid-cols-4 h-16">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`flex flex-col items-center justify-center gap-1 text-[11px] transition-colors cursor-pointer ${
                  active
                    ? 'text-teal-700 dark:text-teal-300 font-semibold'
                    : 'text-slate-700 dark:text-slate-400'
                }`}
              >
                <Icon className="w-5 h-5" />
                <span className="whitespace-nowrap">{item.label}</span>
              </button>
            );
          })}
        </div>
      </nav>

      <Suspense fallback={null}>
      <AppearanceModal
        open={appearanceOpen}
        appearance={appearance}
        notes={notes}
        onChange={setAppearance}
        onImportNotes={handleImportNotes}
        onClose={() => setAppearanceOpen(false)}
        onOpenCritique={() => setCritiqueOpen(true)}
        onReset={() => setAppearance(DEFAULT_APPEARANCE)}
      />
      </Suspense>
      <Suspense fallback={null}>
        <CritiqueModal open={critiqueOpen} onClose={() => setCritiqueOpen(false)} />
      </Suspense>
    </div>
  );
}
