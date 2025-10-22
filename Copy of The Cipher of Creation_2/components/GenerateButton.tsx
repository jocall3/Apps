
import React from 'react';

interface GenerateButtonProps {
  onClick: () => void;
  disabled: boolean;
  isStoryStarted: boolean;
  isComplete: boolean;
}

const GenerateButton: React.FC<GenerateButtonProps> = ({ onClick, disabled, isStoryStarted, isComplete }) => {
  if (isComplete) {
    return (
      <div className="text-center my-8 text-amber-400 font-mono-display">
        THE CIPHER IS COMPLETE.
      </div>
    );
  }

  return (
    <div className="text-center my-8">
      <button
        onClick={onClick}
        disabled={disabled}
        className="font-mono-display text-lg text-slate-900 bg-amber-400 px-8 py-4 
                   border-2 border-amber-400 rounded-sm
                   hover:bg-transparent hover:text-amber-400 
                   transition-all duration-300 ease-in-out
                   focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-slate-900 focus:ring-cyan-400
                   disabled:bg-gray-600 disabled:text-gray-400 disabled:border-gray-600 disabled:cursor-not-allowed
                   shadow-[0_0_10px_rgba(251,191,36,0.5)] hover:shadow-[0_0_20px_rgba(20,184,166,0.7)]"
      >
        {isStoryStarted ? 'GENERATE NEXT CHAPTER' : 'BEGIN THE STORY'}
      </button>
    </div>
  );
};

export default GenerateButton;
