
import React from 'react';

const LoadingSpinner: React.FC = () => {
  return (
    <div className="flex flex-col items-center justify-center space-y-4 my-8">
      <div className="w-16 h-16 border-4 border-cyan-400 border-t-transparent rounded-full animate-spin"></div>
      <p className="text-amber-400 font-mono-display animate-pulse">DECRYPTING CIPHER...</p>
    </div>
  );
};

export default LoadingSpinner;
