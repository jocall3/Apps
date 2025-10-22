
import React, { useState, useCallback } from 'react';
import Controls from './components/Controls';
import DeviceFrame from './components/DeviceFrame';
import type { DeviceType, Orientation } from './types';
import { DEFAULT_URL } from './constants';

const App: React.FC = () => {
  const [device, setDevice] = useState<DeviceType>('desktop');
  const [orientation, setOrientation] = useState<Orientation>('portrait');
  const [urlToLoad, setUrlToLoad] = useState<string>(DEFAULT_URL);
  const [iframeKey, setIframeKey] = useState<number>(Date.now());

  const handleUrlSubmit = useCallback((url: string) => {
    setUrlToLoad(url);
    setIframeKey(Date.now());
  }, []);

  const handleDeviceChange = useCallback((newDevice: DeviceType) => {
    setDevice(newDevice);
    // Reset to portrait when changing device
    setOrientation('portrait');
  }, []);

  const handleOrientationToggle = useCallback(() => {
    setOrientation((prev) => (prev === 'portrait' ? 'landscape' : 'portrait'));
  }, []);

  return (
    <div className="h-screen w-screen flex flex-col bg-gray-900 text-white font-sans antialiased">
      <Controls
        activeDevice={device}
        orientation={orientation}
        onUrlSubmit={handleUrlSubmit}
        onDeviceChange={handleDeviceChange}
        onOrientationToggle={handleOrientationToggle}
      />
      <main className="flex-grow flex flex-col items-center justify-center relative">
         <div className="absolute inset-0 bg-grid-gray-700/[0.2] [mask-image:linear-gradient(to_bottom,white_5%,transparent_90%)]"></div>
        <DeviceFrame
          device={device}
          orientation={orientation}
          url={urlToLoad}
          iframeKey={iframeKey}
        />
      </main>
    </div>
  );
};

export default App;
