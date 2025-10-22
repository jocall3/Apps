import React from 'react';
import type { AppConcept } from '../types';
import { CloseIcon, SparklesIcon, ExclamationIcon, LinkIcon } from './icons';

interface AppGeneratorModalProps {
  isOpen: boolean;
  onClose: () => void;
  isLoading: boolean;
  appData: AppConcept | null;
  error: string | null;
  sourceUrl: string;
}

const LoadingState: React.FC = () => (
  <div className="text-center p-8">
    <div className="flex justify-center items-center mb-4">
      <SparklesIcon className="w-12 h-12 text-indigo-400 animate-pulse" />
    </div>
    <h3 className="text-xl font-bold text-white mb-2">Generating App Concept...</h3>
    <p className="text-slate-400">The AI is analyzing the URL and designing a unique mini-app for you. This might take a moment.</p>
    <div className="w-full bg-slate-700 rounded-full h-2.5 mt-6">
      <div className="bg-indigo-500 h-2.5 rounded-full animate-pulse" style={{ width: '60%' }}></div>
    </div>
  </div>
);

const ErrorState: React.FC<{ error: string }> = ({ error }) => (
  <div className="text-center p-8">
    <div className="flex justify-center items-center mb-4">
      <ExclamationIcon className="w-12 h-12 text-red-400" />
    </div>
    <h3 className="text-xl font-bold text-red-300 mb-2">An Error Occurred</h3>
    <p className="text-slate-400 bg-red-900/50 p-3 rounded-md">{error}</p>
  </div>
);

const AppDataView: React.FC<{ appData: AppConcept; sourceUrl: string }> = ({ appData, sourceUrl }) => (
    <>
        <div className="bg-slate-900 p-4 sm:p-6 border-b border-slate-700">
            <div className="flex items-center justify-between">
                <div>
                    <h3 className="text-2xl font-bold text-white flex items-center gap-2">
                        <SparklesIcon className="w-6 h-6 text-indigo-400" />
                        {appData.appName}
                    </h3>
                    <a href={sourceUrl} target="_blank" rel="noopener noreferrer" className="text-xs text-cyan-400 hover:underline flex items-center gap-1 mt-1">
                       <LinkIcon /> Based on {sourceUrl}
                    </a>
                </div>
                 
            </div>
        </div>
        <div className="p-4 sm:p-6 space-y-6 text-slate-300">
            <div>
                <h4 className="font-semibold text-lg text-white mb-2">Summary</h4>
                <p className="text-sm leading-relaxed">{appData.summary}</p>
            </div>
            <div>
                <h4 className="font-semibold text-lg text-white mb-2">Key Features</h4>
                <ul className="space-y-2 list-disc list-inside">
                    {appData.keyFeatures.map((feature, index) => (
                        <li key={index} className="text-sm">{feature}</li>
                    ))}
                </ul>
            </div>
            <div>
                <h4 className="font-semibold text-lg text-white mb-2">Layout & UX</h4>
                <p className="text-sm leading-relaxed">{appData.layoutDescription}</p>
            </div>
        </div>
    </>
);


export const AppGeneratorModal: React.FC<AppGeneratorModalProps> = ({ isOpen, onClose, isLoading, appData, error, sourceUrl }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-md z-50 flex items-center justify-center p-4" onClick={onClose}>
      <div 
        className="bg-slate-800/90 border border-slate-700 rounded-xl shadow-2xl w-full max-w-2xl max-h-[90vh] flex flex-col transform transition-all duration-300 ease-out scale-95 animate-fade-in"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex-shrink-0 flex items-center justify-end p-2 border-b border-slate-700/50">
           <button onClick={onClose} className="p-2 rounded-full text-slate-400 hover:bg-slate-700 hover:text-white transition-colors">
                <CloseIcon />
           </button>
        </div>
        <div className="flex-grow overflow-y-auto">
          {isLoading && <LoadingState />}
          {error && <ErrorState error={error} />}
          {appData && !isLoading && <AppDataView appData={appData} sourceUrl={sourceUrl} />}
        </div>
        <div className="flex-shrink-0 p-4 bg-slate-900/50 border-t border-slate-700/50 text-right">
            <button
                onClick={onClose}
                className="bg-indigo-600 hover:bg-indigo-500 text-white font-bold py-2 px-6 rounded-lg transition-colors"
            >
                Close
            </button>
        </div>
      </div>
      <style>{`
        @keyframes fade-in {
          from { opacity: 0; transform: scale(0.95); }
          to { opacity: 1; transform: scale(1); }
        }
        .animate-fade-in { animation: fade-in 0.3s ease-out forwards; }
      `}</style>
    </div>
  );
};
