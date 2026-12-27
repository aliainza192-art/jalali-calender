import type { AppAppearance } from '../types/calendar';
import { WALLPAPERS } from '../types/calendar';

interface GlassBackgroundProps {
  appearance: AppAppearance;
}

export function GlassBackground({ appearance }: GlassBackgroundProps) {
  const wallpaper =
    WALLPAPERS.find((w) => w.id === appearance.wallpaperId) || WALLPAPERS[0];

  const isLight = appearance.themeMode === 'light';

  return (
    <div className="fixed inset-0 -z-10 overflow-hidden pointer-events-none select-none">
      <div
        className="absolute inset-0 transition-opacity duration-500"
        style={{ background: wallpaper.previewBg }}
      />
      <img
        src={wallpaper.src}
        decoding="async"
        alt=""
        aria-hidden="true"
        referrerPolicy="no-referrer"
        className="absolute inset-0 w-full h-full object-cover scale-[1.02] transition-opacity duration-700"
      />
      {/* Measured scrim for outdoor/daylight legibility even at very high transparency */}
      <div
        className="absolute inset-0 transition-colors duration-300"
        style={{
          background: isLight
            ? 'linear-gradient(180deg, rgba(244,247,248,0.34) 0%, rgba(232,240,242,0.48) 100%)'
            : 'linear-gradient(180deg, rgba(7,16,25,0.46) 0%, rgba(8,18,28,0.62) 100%)',
        }}
      />
    </div>
  );
}
