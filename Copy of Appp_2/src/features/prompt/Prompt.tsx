import React from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { fetchStreamedResponse } from './promptSlice';
import type { RootState, AppDispatch } from '../../app/store';

const Prompt: React.FC = () => {
  const dispatch = useDispatch<AppDispatch>();
  const { response, status } = useSelector((state: RootState) => state.prompt);

  const handleFetch = () => {
    dispatch(fetchStreamedResponse('hello?'));
  };

  const isLoading = status === 'loading';

  return (
    <div className="container mx-auto p-4 flex flex-col items-center justify-center min-h-screen">
      <h1 className="text-4xl md:text-5xl font-bold mb-6 bg-gradient-to-r from-purple-400 to-pink-600 text-transparent bg-clip-text">
        Gemini AI Stream
      </h1>
      <button
        onClick={handleFetch}
        disabled={isLoading}
        className="px-6 py-3 mb-6 bg-gradient-to-r from-blue-500 to-purple-600 text-white font-semibold rounded-lg shadow-md hover:scale-105 transform transition-transform duration-300 ease-in-out disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100"
      >
        {isLoading ? 'Generating...' : 'Ask Gemini'}
      </button>

      <div className="w-full max-w-2xl bg-gray-800 rounded-lg shadow-xl p-6 border border-gray-700 min-h-[200px]">
        <h2 className="text-xl font-semibold mb-2 text-gray-300">Response:</h2>
        {isLoading && !response && (
           <div className="flex items-center justify-center h-full">
             <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-400"></div>
           </div>
        )}
        <pre
          className="text-gray-200 whitespace-pre-wrap font-mono text-sm"
          aria-live="polite"
        >
          {response}
        </pre>
      </div>
    </div>
  );
};

export default Prompt;
