import React, { useRef, useState } from 'react';
import { StreetViewUploader } from './StreetViewUploader';
import { GlobeIcon } from './icons/GlobeIcon';

interface ImageUploaderProps {
  onImageUpload: (file: File) => void;
}

// Simple Camera Icon SVG
const CameraIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" viewBox="0 0 20 20" fill="currentColor" {...props}>
    <path d="M2 6a2 2 0 012-2h1.172a2 2 0 011.414.586l.828.828A2 2 0 008.828 6H12a2 2 0 012 2v6a2 2 0 01-2 2H4a2 2 0 01-2-2V6z" />
    <path fillRule="evenodd" d="M14 10a4 4 0 11-8 0 4 4 0 018 0zm-2 0a2 2 0 11-4 0 2 2 0 014 0z" clipRule="evenodd" />
  </svg>
);

// Simple Photo Library Icon SVG
const PhotoIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" viewBox="0 0 20 20" fill="currentColor" {...props}>
    <path fillRule="evenodd" d="M4 3a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V5a2 2 0 00-2-2H4zm12 12H4l4-8 3 6 2-4 3 6z" clipRule="evenodd" />
  </svg>
);


export const ImageUploader: React.FC<ImageUploaderProps> = ({ onImageUpload }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);
  const [showStreetView, setShowStreetView] = useState(false);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      onImageUpload(file);
    }
  };

  const handleInputClick = (event: React.MouseEvent<HTMLInputElement>) => {
    // Reset the input value to allow re-selecting the same file.
    event.currentTarget.value = '';
  }

  const handleStreetViewSelect = (file: File) => {
    onImageUpload(file);
    setShowStreetView(false);
  };

  return (
    <>
      {showStreetView && (
        <StreetViewUploader
          onImageSelected={handleStreetViewSelect}
          onClose={() => setShowStreetView(false)}
        />
      )}
      <div className="flex items-center justify-center w-full h-[60vh] lg:h-full">
        <div
          className="flex flex-col items-center justify-center w-full h-full p-8 border-2 border-dashed border-gray-600 rounded-xl bg-gradient-to-br from-gray-800 to-gray-900"
        >
          <div className="text-center">
            <svg className="mx-auto h-16 w-16 text-gray-400" stroke="currentColor" fill="none" viewBox="0 0 48 48" aria-hidden="true">
              <path d="M28 8H12a4 4 0 00-4 4v20m32-12v8m0 4v.01M28 8L36 16m0 0v20a4 4 0 01-4 4H12a4 4 0 01-4-4V12a4 4 0 014-4h12m16 4l-8-8m-4 12a4 4 0 11-8 0 4 4 0 018 0z" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            <p className="mt-5 text-xl font-semibold text-white">Start by Adding a Photo</p>
            <p className="mt-1 text-sm text-gray-400">Take a picture, upload a file, or import from Street View</p>
            
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handleFileChange}
              onClick={handleInputClick}
            />
            <input
              ref={cameraInputRef}
              type="file"
              accept="image/*"
              capture="environment"
              className="hidden"
              onChange={handleFileChange}
              onClick={handleInputClick}
            />
          </div>
          <div className="mt-8 flex flex-col sm:flex-row gap-4">
              <button
                type="button"
                onClick={() => cameraInputRef.current?.click()}
                className="inline-flex items-center justify-center px-5 py-3 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-cyan-600 hover:bg-cyan-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-900 focus:ring-cyan-500 transition-transform hover:scale-105"
              >
                <CameraIcon />
                Take a Picture
              </button>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center justify-center px-5 py-3 border border-gray-600 text-sm font-medium rounded-md text-gray-200 bg-gray-700/50 hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-900 focus:ring-cyan-500 transition-transform hover:scale-105"
              >
                <PhotoIcon />
                Upload from Photos
              </button>
              <button
                type="button"
                onClick={() => setShowStreetView(true)}
                className="inline-flex items-center justify-center px-5 py-3 border border-gray-600 text-sm font-medium rounded-md text-gray-200 bg-gray-700/50 hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-900 focus:ring-cyan-500 transition-transform hover:scale-105"
              >
                <GlobeIcon />
                Import from Street View
              </button>
          </div>
        </div>
      </div>
    </>
  );
};