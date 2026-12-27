export type TabId = 'calendar' | 'widget' | 'occasions' | 'converter';

export type OccasionCategory = 'national' | 'religious' | 'ancient' | 'international';

export interface JalaliDate {
  jy: number;
  jm: number;
  jd: number;
}

export interface GregorianDate {
  gy: number;
  gm: number;
  gd: number;
}

export interface HijriDate {
  hy: number;
  hm: number;
  hd: number;
}

export interface FullDateInfo {
  jalali: JalaliDate;
  gregorian: GregorianDate;
  hijri: HijriDate;
  weekdayIndex: number; // 0 = شنبه (Saturday) ... 6 = جمعه (Friday)
  isToday: boolean;
  isCurrentMonth: boolean;
  isFriday: boolean;
}

export interface Occasion {
  id: string;
  title: string;
  category: OccasionCategory;
  isHoliday: boolean;
  calendar: 'jalali' | 'hijri' | 'gregorian';
  month: number;
  day: number;
  description?: string;
}

export interface ResolvedOccasion extends Occasion {
  jalali: JalaliDate;
  gregorian: GregorianDate;
  hijri: HijriDate;
  weekdayIndex: number;
}

export interface UserNote {
  id: string;
  dateKey: string; // e.g. "1405-10-02"
  title: string;
  body: string;
  time?: string; // "HH:MM"
  color: 'teal' | 'rose' | 'amber' | 'sky';
  createdAt: number;
}

export interface WallpaperOption {
  id: string;
  name: string;
  src: string;
  mode: 'dark' | 'light';
  previewBg: string;
}

export type WidgetSize = '4x1' | '4x2' | '4x4';
export type WidgetTextColor = 'auto' | 'light' | 'dark';

export interface WidgetConfig {
  size: WidgetSize;
  opacity: number; // 0 to 90 (%) — 0 is 100% completely transparent!
  blur: number; // 0 to 24 (px)
  borderOpacity: number; // 0 to 50 (%)
  radius: number; // 0 to 32 (px)
  textColor: WidgetTextColor;
  textShadow: boolean;
  showClock: boolean;
  showSeconds: boolean;
  showGregorian: boolean;
  showHijri: boolean;
  showOccasion: boolean;
  showWeekdays: boolean;
  usePersianDigits: boolean;
  accentColor: 'teal' | 'rose' | 'amber' | 'slate';
  fontSize: number; // base date font size in sp
  fontWeight: 'normal' | 'medium' | 'bold';
}

export interface AppAppearance {
  wallpaperId: string;
  surfaceOpacity: number; // 5 to 60 (%)
  surfaceBlur: number; // 4 to 32 (px)
  usePersianDigits: boolean;
  showSecondaryDatesInGrid: boolean;
  hijriOffset: number; // -2 to +2 days for Iranian moon sighting
  themeMode: 'dark' | 'light';
}

export const WALLPAPERS: WallpaperOption[] = [
  {
    id: 'damavand',
    name: 'سپیده‌دم دماوند',
    src: '/wallpapers/optimized/damavand-dawn.webp',
    mode: 'dark',
    previewBg: 'linear-gradient(135deg, #27374b 0%, #5c6c84 100%)',
  },
  {
    id: 'persian-arch',
    name: 'حوض فیروزه‌ای',
    src: '/wallpapers/optimized/persian-arch.webp',
    mode: 'dark',
    previewBg: 'linear-gradient(135deg, #163044 0%, #0e4a52 100%)',
  },
  {
    id: 'botanical-mist',
    name: 'مه‌گرفتگی سرو',
    src: '/wallpapers/optimized/botanical-mist.webp',
    mode: 'dark',
    previewBg: 'linear-gradient(135deg, #2d3b42 0%, #162626 100%)',
  },
  {
    id: 'silk-abstract',
    name: 'نور صبحگاهی',
    src: '/wallpapers/optimized/silk-abstract.webp',
    mode: 'light',
    previewBg: 'linear-gradient(135deg, #e7eeee 0%, #cfd8d8 100%)',
  },
];
