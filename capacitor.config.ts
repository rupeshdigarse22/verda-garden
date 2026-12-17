import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.verda.garden',
  appName: 'Verda',
  webDir: 'dist',
  server: {
    androidScheme: 'https',
  },
};

export default config;
