import React from 'react';
import type { AppError } from '../types';
import { useAppContext } from '../state/appContext';

const ErrorDisplay: React.FC = () => {
    const { state, dispatch } = useAppContext();
    const { error } = state;

    if (!error) {
        return null;
    }

    return (
        <div className="max-w-4xl mx-auto my-4 p-4 bg-red-900/50 border border-red-500/60 rounded-lg shadow-lg text-red-200 animate-fade-in">
            <div className="flex justify-between items-start">
                <div>
                    <h3 className="font-bold text-red-100">{error.title}</h3>
                    <p className="text-sm mt-1">{error.message}</p>
                </div>
                <button
                    onClick={() => dispatch({ type: 'CLEAR_ERROR' })}
                    className="ml-4 p-1 text-red-200 hover:text-white hover:bg-red-800/50 rounded-full transition-colors"
                    aria-label="Dismiss error"
                >
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                </button>
            </div>
        </div>
    );
};

export default ErrorDisplay;
