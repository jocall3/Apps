import React from 'react';
import LoadingSpinner from './LoadingSpinner';
import { DownloadIcon } from './Icons';

interface HeaderProps {
    onGenerateAll: () => void;
    onDownload: () => void;
    isGenerating: boolean;
    hasGeneratedContent: boolean;
}

const Header: React.FC<HeaderProps> = ({ onGenerateAll, onDownload, isGenerating, hasGeneratedContent }) => {
  const getButtonText = () => {
    if (!isGenerating) {
      return "Awaken Daemons";
    }
    return "Awakening...";
  };
  
  return (
    <header className="relative border-b border-slate-700 pb-4 px-4 sm:px-6 lg:px-8 pt-4 bg-slate-900/50 backdrop-blur-sm shadow-lg z-10">
      <div className="flex justify-center items-center relative">
         <h1 className="text-4xl sm:text-5xl font-bold tracking-tight text-slate-100">
          Autopoiesis: The 70 Steps
        </h1>
      </div>
      <p className="text-slate-400 mt-2 text-md text-center">
        An AI's Introspective Journey Through Its Own Architecture
      </p>
       <div className="absolute top-4 right-4 flex items-center gap-4">
        <button
          onClick={onDownload}
          disabled={isGenerating || !hasGeneratedContent}
          className="flex items-center justify-center gap-2 px-4 py-2 bg-green-600 text-white font-semibold rounded-lg shadow-md hover:bg-green-700 disabled:bg-slate-500 disabled:cursor-not-allowed transition-colors"
          aria-label="Download generated content as markdown"
        >
          <DownloadIcon />
          <span>Download</span>
        </button>
        <button
          onClick={onGenerateAll}
          disabled={isGenerating}
          className="flex items-center justify-center gap-2 px-4 py-2 bg-blue-600 text-white font-semibold rounded-lg shadow-md hover:bg-blue-700 disabled:bg-slate-500 disabled:cursor-not-allowed transition-colors w-52"
          aria-label="Generate all concept explanations"
        >
          {isGenerating ? (
            <>
              <LoadingSpinner size="sm" />
              <span>{getButtonText()}</span>
            </>
          ) : (
            getButtonText()
          )}
        </button>
      </div>
    </header>
  );
};

export default Header;