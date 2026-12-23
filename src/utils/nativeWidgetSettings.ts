import { Capacitor, registerPlugin } from '@capacitor/core';

interface WidgetSettingsPlugin {
  apply(options: { settings: string }): Promise<void>;
}

const NativeWidgetSettings = registerPlugin<WidgetSettingsPlugin>('WidgetSettings');

export function syncNativeWidgetSettings(settings: unknown): void {
  if (!Capacitor.isNativePlatform()) return;
  NativeWidgetSettings.apply({ settings: JSON.stringify(settings) }).catch(() => {
    // The browser preview remains usable when the native bridge is unavailable.
  });
}
