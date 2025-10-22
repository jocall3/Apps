
import React, { useState } from 'react';
import type { DeviceType, Orientation } from '../types';
import { DEVICES } from '../constants';
import { DesktopIcon, TabletIcon, SmartphoneIcon, RotateIcon, AndroidIcon } from './Icons';

interface ControlsProps {
  activeDevice: DeviceType;
  orientation: Orientation;
  onUrlSubmit: (url: string) => void;
  onDeviceChange: (device: DeviceType) => void;
  onOrientationToggle: () => void;
}

const ControlButton: React.FC<{
    onClick: () => void;
    isActive: boolean;
    children: React.ReactNode;
    title: string;
}> = ({ onClick, isActive, children, title }) => (
    <button
        type="button"
        title={title}
        onClick={onClick}
        className={`p-3 rounded-lg transition-colors duration-200 ${
        isActive ? 'bg-blue-600 text-white' : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
        }`}
    >
        {children}
    </button>
);


const Controls: React.FC<ControlsProps> = ({
  activeDevice,
  orientation,
  onUrlSubmit,
  onDeviceChange,
  onOrientationToggle,
}) => {
  const [url, setUrl] = useState('');

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (url.trim()) {
      let finalUrl = url.trim();
      if (!/^https?:\/\//i.test(finalUrl)) {
        finalUrl = `https://${finalUrl}`;
      }
      onUrlSubmit(finalUrl);
    }
  };

  const currentDeviceIsMobile = DEVICES[activeDevice].isMobile;

  return (
    <header className="w-full bg-gray-800/80 backdrop-blur-sm border-b border-gray-700 p-4 z-10">
      <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center gap-4">
        <h1 className="text-xl font-bold text-white pr-4">DeviceSim</h1>

        <form onSubmit={handleSubmit} className="flex-grow w-full sm:w-auto">
          <input
            type="text"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder="Enter a URL to preview..."
            className="w-full px-4 py-2 bg-gray-700 text-white border border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 transition"
          />
        </form>

        <div className="flex items-center gap-2">
            <ControlButton onClick={() => onDeviceChange('desktop')} isActive={activeDevice === 'desktop'} title="Desktop">
                <DesktopIcon className="w-6 h-6" />
            </ControlButton>
            <ControlButton onClick={() => onDeviceChange('ipad')} isActive={activeDevice === 'ipad'} title="iPad">
                <TabletIcon className="w-6 h-6" />
            </ControlButton>
            <ControlButton onClick={() => onDeviceChange('iphone')} isActive={activeDevice === 'iphone'} title="iPhone">
                <SmartphoneIcon className="w-6 h-6" />
            </ControlButton>
            <ControlButton onClick={() => onDeviceChange('android')} isActive={activeDevice === 'android'} title="Android">
                <AndroidIcon className="w-6 h-6" />
            </ControlButton>

            {currentDeviceIsMobile && (
                <ControlButton onClick={onOrientationToggle} isActive={false} title="Toggle Orientation">
                    <RotateIcon className={`w-6 h-6 transition-transform duration-300 ${orientation === 'landscape' ? 'rotate-90' : ''}`} />
                </ControlButton>
            )}
        </div>
      </div>
    </header>
  );
};

export default Controls;
