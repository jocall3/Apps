
import React from 'react';

interface ResultDisplayProps {
  generatedImage: string;
  onReset: () => void;
}

const ResultDisplay: React.FC<ResultDisplayProps> = ({ generatedImage, onReset }) => {
  return (
    <div className="flex flex-col items-center gap-6 w-full max-w-lg">
      <h2 className="text-3xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-cyan-500">
        Your Face Fusion!
      </h2>
      <div className="w-full aspect-square bg-slate-800 rounded-lg overflow-hidden shadow-2xl border-2 border-cyan-500">
        <img src={generatedImage} alt="AI generated face fusion" className="w-full h-full object-cover" />
      </div>
      <a 
        href={generatedImage} 
        download="face-fusion.jpg" 
        className="text-center w-full max-w-xs bg-green-500 hover:bg-green-600 text-white font-bold py-3 px-4 rounded-lg transition duration-300"
      >
        Download Image
      </a>
      <button 
        onClick={onReset} 
        className="w-full max-w-xs bg-slate-600 hover:bg-slate-500 text-white font-bold py-3 px-4 rounded-lg transition duration-300"
      >
        Create Another
      </button>
    </div>
  );
};

export default ResultDisplay;
