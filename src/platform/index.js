// Platformfüggetlen fájlkezelés: böngésző / Electron (Windows, Arch Linux) / Android (Capacitor)
import { BrowserPlatform } from './browser.js';
import { ElectronPlatform } from './electron.js';
import { AndroidPlatform } from './android.js';
import { Capacitor } from '@capacitor/core';

export function createPlatform() {
  if (window.cncNative) return new ElectronPlatform(window.cncNative);
  if (Capacitor.isNativePlatform()) return new AndroidPlatform();
  return new BrowserPlatform();
}

export { subNames, APP_DIR, sideDir } from './common.js';
