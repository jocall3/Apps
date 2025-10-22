import React, { useState } from 'react';
import { MagicWandIcon, GlobeIcon } from './icons';

interface BrowserControlsProps {
  initialUrl: string;
  onUrlSubmit: (url: string) => void;
  onGenerateApp: () => void;
  isGenerating: boolean;
}

export const BrowserControls: React.FC<BrowserControlsProps> = ({
  initialUrl,
  onUrlSubmit,
  onGenerateApp,
  isGenerating,
}) => {
  const [url, setUrl] = useState(initialUrl);

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    onUrlSubmit(url);
  };

  return (
    <div className="flex items-center gap-4 p-3">
      <div className="flex-grow relative">
        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">
          <GlobeIcon />
        </span>
        <form onSubmit={handleSubmit}>
          <input
            type="text"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder="Enter a URL..."
            className="w-full bg-slate-800 border border-slate-700 rounded-full py-2 pl-10 pr-20 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-cyan-500 transition"
          />
          <button
            type="submit"
            className="absolute right-2 top-1/2 -translate-y-1/2 bg-cyan-600 hover:bg-cyan-500 text-white font-bold py-1 px-4 rounded-full text-sm transition-colors"
          >
            Go
          </button>
        </form>
      </div>
      <button
        onClick={onGenerateApp}
        disabled={isGenerating}
        className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-500 text-white font-bold py-2 px-4 rounded-full transition-all duration-200 disabled:bg-indigo-800 disabled:cursor-not-allowed disabled:text-slate-400"
      >
        {isGenerating ? (
          <>
            <div className="w-4 h-4 border-2 border-t-transparent border-white rounded-full animate-spin"></div>
            Generating...
          </>
        ) : (
          <>
            <MagicWandIcon />
            Make App
          </>
        )}
      </button>
    </div>
  );
};
