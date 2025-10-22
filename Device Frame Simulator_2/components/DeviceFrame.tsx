
import React, { useState, useEffect, useRef } from 'react';
import type { DeviceType, Orientation } from '../types';
import { DEVICES } from '../constants';

interface DeviceFrameProps {
  device: DeviceType;
  orientation: Orientation;
  url: string;
  iframeKey: number;
}

const DeviceFrame: React.FC<DeviceFrameProps> = ({ device, orientation, url, iframeKey }) => {
  const [scale, setScale] = useState(1);
  const containerRef = useRef<HTMLDivElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);

  const config = DEVICES[device];
  const isLandscape = orientation === 'landscape' && config.isMobile;
  const deviceWidth = isLandscape ? config.height : config.width;
  const deviceHeight = isLandscape ? config.width : config.height;

  useEffect(() => {
    const calculateScale = () => {
      if (!containerRef.current || !frameRef.current) return;

      const padding = 64; // 4rem total
      const containerWidth = containerRef.current.offsetWidth - padding;
      const containerHeight = containerRef.current.offsetHeight - padding;

      const scaleX = containerWidth / frameRef.current.offsetWidth;
      const scaleY = containerHeight / frameRef.current.offsetHeight;

      setScale(Math.min(scaleX, scaleY, 1)); // Do not scale up beyond 1
    };

    calculateScale();
    window.addEventListener('resize', calculateScale);
    return () => window.removeEventListener('resize', calculateScale);
  }, [device, orientation, deviceWidth, deviceHeight]);

  const getFrameStyles = () => {
    switch (device) {
      case 'iphone':
        return 'rounded-[60px] border-[14px] border-black bg-black shadow-2xl shadow-blue-500/10';
      case 'ipad':
        return 'rounded-[24px] border-[12px] border-gray-800 bg-gray-800 shadow-2xl shadow-blue-500/10';
      case 'android':
        return 'rounded-[40px] border-[10px] border-gray-700 bg-gray-700 shadow-2xl shadow-blue-500/10';
      case 'desktop':
        return 'rounded-t-xl border-x-[10px] border-t-[10px] border-gray-700 bg-gray-700 shadow-2xl shadow-blue-500/10';
      default:
        return 'border shadow-lg';
    }
  };

  const getScreenStyles = () => {
    switch(device){
        case 'iphone': return 'rounded-[46px]';
        case 'ipad': return 'rounded-[12px]';
        case 'android': return 'rounded-[30px]';
        case 'desktop': return 'rounded-t-md';
        default: return 'rounded-lg';
    }
  };


  return (
    <div ref={containerRef} className="flex-grow w-full flex items-center justify-center p-8 overflow-hidden">
      <div
        ref={frameRef}
        style={{ 
          transform: `scale(${scale})`,
          width: `${deviceWidth}px`,
          height: `${deviceHeight}px`,
        }}
        className={`transition-all duration-300 ease-in-out flex flex-col ${getFrameStyles()}`}
      >
        {device === 'iphone' && (
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[160px] h-8 bg-black rounded-b-xl z-20 flex justify-center items-center">
             <div className="w-12 h-2 bg-gray-800 rounded-full"></div>
          </div>
        )}
        {device === 'android' && (
             <div className="absolute top-6 left-1/2 -translate-x-1/2 w-4 h-4 bg-black rounded-full z-20"></div>
        )}

        <div className={`w-full h-full bg-black overflow-hidden relative ${getScreenStyles()}`}>
          <iframe
            key={iframeKey}
            src={url}
            className="w-full h-full border-0"
            title={config.name}
            sandbox="allow-forms allow-modals allow-pointer-lock allow-popups allow-popups-to-escape-sandbox allow-same-origin allow-scripts allow-top-navigation-by-user-activation"
          />
        </div>

        {device === 'desktop' && (
          <div className="relative w-full h-16 flex justify-center">
            <div className="absolute bottom-0 w-[200px] h-4 bg-gray-600 rounded-t-sm"></div>
            <div className="absolute bottom-0 w-[250px] h-2 bg-gray-500 rounded-t-sm"></div>
          </div>
        )}
      </div>
    </div>
  );
};

export default DeviceFrame;
