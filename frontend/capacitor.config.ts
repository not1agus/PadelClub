import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.padelclub.app',
  appName: 'Padel Club',
  webDir: 'out',
  server: {
    androidScheme: 'https'
  }
};

export default config;
