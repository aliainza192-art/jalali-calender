import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'ir.jalali.calendar',
  appName: 'تقویم شمسی',
  webDir: 'dist',
  android: {
    allowMixedContent: false,
  },
};

export default config;
