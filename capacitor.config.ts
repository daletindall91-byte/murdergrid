import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.murdergrid.app',
  appName: 'MurderGrid',
  webDir: 'dist',
  backgroundColor: '#14110e',
  android: {
    backgroundColor: '#14110e',
  },
  plugins: {
    SplashScreen: {
      launchShowDuration: 900,
      backgroundColor: '#14110e',
      showSpinner: false,
    },
  },
};

export default config;
