
import React from 'react';

interface SpeechControlsProps {
  isPlaying: boolean;
  isPaused: boolean;
  onPlay: () => void;
  onPause: () => void;
  onResume: () => void;
  onStop: () => void;
}

const PlayIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" />
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
  </svg>
);

const PauseIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 9v6m4-6v6m7-3a9 9 0 11-18 0 9 9 0 0118 0z" />
  </svg>
);

const StopIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 9h6v6H9z" />
    </svg>
);

const IconButton: React.FC<{ onClick: () => void; children: React.ReactNode; 'aria-label': string }> = ({ onClick, children, 'aria-label': ariaLabel }) => (
  <button
    onClick={onClick}
    aria-label={ariaLabel}
    className="text-cyan-400 hover:text-amber-400 transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-amber-400 rounded-full"
  >
    {children}
  </button>
);


const SpeechControls: React.FC<SpeechControlsProps> = ({ isPlaying, isPaused, onPlay, onPause, onResume, onStop }) => {
  return (
    <div className="flex items-center space-x-4 mt-4">
        {!isPlaying && !isPaused && (
            <IconButton onClick={onPlay} aria-label="Read chapter aloud">
                <PlayIcon />
            </IconButton>
        )}
        {isPlaying && (
             <IconButton onClick={onPause} aria-label="Pause reading">
                <PauseIcon />
            </IconButton>
        )}
        {isPaused && (
            <IconButton onClick={onResume} aria-label="Resume reading">
                <PlayIcon />
            </IconButton>
        )}
        {(isPlaying || isPaused) && (
            <IconButton onClick={onStop} aria-label="Stop reading">
                <StopIcon />
            </IconButton>
        )}
    </div>
  );
};

export default SpeechControls;
