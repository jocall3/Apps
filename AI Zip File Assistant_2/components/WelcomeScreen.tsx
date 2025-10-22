
import React from 'react';

interface WelcomeScreenProps {
  onFileUpload: (file: File) => void;
  error: string | null;
}

const UploadIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
  <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
    <polyline points="17 8 12 3 7 8" />
    <line x1="12" x2="12" y1="3" y2="15" />
  </svg>
);


export const WelcomeScreen: React.FC<WelcomeScreenProps> = ({ onFileUpload, error }) => {
  const fileInputRef = React.useRef<HTMLInputElement>(null);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      onFileUpload(file);
    }
  };

  const handleClick = () => {
    fileInputRef.current?.click();
  };

  return (
    <div className="flex flex-col items-center justify-center h-screen bg-gray-900 p-4">
      <div className="w-full max-w-2xl text-center">
        <h1 className="text-4xl md:text-5xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-indigo-600">
          AI Zip File Assistant
        </h1>
        <p className="mt-4 text-lg text-gray-300">
          Upload a zip file to begin. The AI can read, analyze, modify, create, and delete files.
          Just tell it what to do.
        </p>
        
        <div 
          className="mt-10 p-8 border-2 border-dashed border-gray-600 rounded-lg hover:border-indigo-500 hover:bg-gray-800/50 transition-all duration-300 cursor-pointer"
          onClick={handleClick}
        >
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileChange}
            accept=".zip"
            className="hidden"
          />
          <div className="flex flex-col items-center justify-center space-y-4 text-gray-400">
            <UploadIcon className="w-12 h-12" />
            <p className="text-xl font-semibold">Click to browse or drag & drop a .zip file here</p>
            <p className="text-sm">Max file size: 10MB</p>
          </div>
        </div>
        {error && (
            <div className="mt-6 p-3 bg-red-900/50 border border-red-700 text-red-300 rounded-md">
                <p><strong>Error:</strong> {error}</p>
            </div>
        )}
      </div>
    </div>
  );
};
