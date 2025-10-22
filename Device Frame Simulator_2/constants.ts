
import type { DeviceType, DeviceConfig } from './types';

export const DEVICES: Record<DeviceType, DeviceConfig> = {
  iphone: { name: 'iPhone', width: 390, height: 844, isMobile: true },
  ipad: { name: 'iPad Air', width: 820, height: 1180, isMobile: true },
  android: { name: 'Android', width: 412, height: 915, isMobile: true },
  desktop: { name: 'Desktop', width: 1920, height: 1080, isMobile: false },
};

export const DEFAULT_URL = 'https://react.dev/blog/2024/04/25/react-19';
