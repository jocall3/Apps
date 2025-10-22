
export type DeviceType = 'iphone' | 'ipad' | 'android' | 'desktop';
export type Orientation = 'portrait' | 'landscape';

export interface DeviceConfig {
  name: string;
  width: number;
  height: number;
  isMobile: boolean;
}
