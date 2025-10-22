// components/Card/ErrorDisplay.tsx
import React from 'react';

export const ErrorDisplay: React.FC<{ message: string; onRetry?: () => void; }> = ({ message, onRetry }) => (
  <div className="flex flex-col items-center justify-center text-center p-6 bg-red-900/20 border-t border-b border-red-500/20">
    <svg xmlns="http://www.w3.org/2000/svg" className="h-12 w-12 text-red-400 mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
    </svg>
    <h4 className="text-lg font-semibold text-red-200">An Error Occurred</h4>
    <p className="text-red-300 mt-1 mb-4 max-w-md">{message}</p>
    {onRetry && (
      <button onClick={onRetry} className="px-4 py-2 bg-red-500/50 hover:bg-red-500 text-white rounded-lg text-sm font-medium transition-colors">
        Retry
      </button>
    )}
  </div>
);
