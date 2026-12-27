import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'ir.jalali.calendar',
  appName: 'جلالی',
  webDir: 'dist',
  android: {
    allowMixedContent: false,
  },
};

export default config;
