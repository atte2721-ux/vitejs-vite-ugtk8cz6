import type { CapacitorConfig } from "@capacitor/cli";

const config: CapacitorConfig = {
  appId: "ai.careerlaunch.app",
  appName: "CareerLaunch AI",
  webDir: "dist",
  android: {
    buildOptions: {
      keystorePath: "android/keystore/careerlaunch.keystore",
      keystoreAlias: "careerlaunch",
    },
    backgroundColor: "#f5f7fa",
    allowMixedContent: false,
    webContentsDebuggingEnabled: false,
  },
  plugins: {
    SplashScreen: {
      launchShowDuration: 1000,
      launchAutoHide: true,
      backgroundColor: "#1d57d4",
      androidScaleType: "CENTER_CROP",
      showSpinner: false,
      spinnerColor: "#ffffff",
    },
  },
};

export default config;
