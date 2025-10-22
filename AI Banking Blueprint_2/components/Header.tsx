import React from 'react';
import { DownloadIcon, StopIcon } from './Icons';
import LoadingSpinner from './LoadingSpinner';

interface HeaderProps {
  onGenerateBook: () => void;
  onStopGeneration: () => void;
  isGeneratingBook: boolean;
  generationStatusText: string;
  bookGenerationProgress: number;
  totalSteps: number;
}

const Header: React.FC<HeaderProps> = ({ 
  onGenerateBook,
  onStopGeneration,
  isGeneratingBook,
  generationStatusText,
  bookGenerationProgress,
  totalSteps,
}) => {
  return (
    <header className="relative text-center border-b border-slate-300 pb-4 px-4 sm:px-6 lg:px-8 pt-4 bg-white shadow-sm">
      <div className="flex justify-center items-center relative">
         <h1 className="text-4xl sm:text-5xl font-bold tracking-tight text-slate-900">
          AI Banking Blueprint
        </h1>
      </div>
      <p className="text-slate-500 mt-2 text-md">
        An AI-Powered Guide to Engineering a Modern Digital Bank
      </p>
      
      <div className="absolute top-0 right-0 mt-6 mr-4 sm:mr-6 lg:mr-8 flex items-center gap-2">
          {!isGeneratingBook ? (
            <button
              onClick={onGenerateBook}
              className="flex items-center gap-2 px-3 py-2 bg-white border border-slate-300 text-sm rounded-md hover:bg-slate-100 hover:border-slate-400 disabled:opacity-50 transition-colors"
              aria-label="Generate and download entire blueprint"
            >
              <DownloadIcon />
              <span className="hidden sm:inline">Generate Blueprint</span>
            </button>
          ) : (
             <div className="flex items-center gap-2">
                <div className="flex items-center gap-2 px-3 py-2 bg-slate-100 border border-slate-300 text-sm rounded-md text-slate-600">
                   <LoadingSpinner size="sm" />
                   <span>{generationStatusText} ({bookGenerationProgress}/{totalSteps})</span>
                </div>
                <button
                    onClick={onStopGeneration}
                    className="flex items-center gap-1 p-2 bg-red-600 border-red-700 text-white text-sm rounded-md hover:bg-red-700"
                    aria-label="Stop blueprint generation"
                >
                    <StopIcon />
                </button>
             </div>
          )}
      </div>
    </header>
  );
};

export default Header;
