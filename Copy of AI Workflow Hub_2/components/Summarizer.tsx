
import React, { useState } from 'react';
import { summarizeText } from '../services/geminiService';
import LoadingSpinner from './LoadingSpinner';

const Summarizer: React.FC = () => {
  const [inputText, setInputText] = useState('');
  const [summary, setSummary] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSummarize = async () => {
    if (!inputText.trim() || isLoading) return;

    setIsLoading(true);
    setSummary('');
    try {
      const result = await summarizeText(inputText);
      setSummary(result);
    } catch (error) {
      setSummary('An error occurred while summarizing.');
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="h-full flex flex-col gap-6 p-2">
      <div className="text-center">
        <h2 className="text-2xl font-bold text-gray-300">Text Summarizer</h2>
        <p className="text-gray-400 mt-1">Paste your text below to get a concise summary.</p>
      </div>
      <div className="flex-1 grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="flex flex-col">
          <textarea
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder="Paste the text you want to summarize here..."
            className="flex-1 w-full p-4 bg-gray-800 rounded-lg border border-gray-700 focus:outline-none focus:ring-2 focus:ring-cyan-500 resize-none text-gray-300"
          />
        </div>
        <div className="flex flex-col bg-gray-800 rounded-lg border border-gray-700">
          <div className="p-4 border-b border-gray-700">
            <h3 className="text-lg font-semibold text-gray-300">Summary</h3>
          </div>
          <div className="flex-1 p-4 overflow-y-auto">
            {isLoading ? (
              <div className="flex items-center justify-center h-full">
                <LoadingSpinner />
              </div>
            ) : (
              <p className="whitespace-pre-wrap text-gray-300">{summary}</p>
            )}
          </div>
        </div>
      </div>
       <div className="flex justify-center">
          <button
            onClick={handleSummarize}
            disabled={isLoading || !inputText.trim()}
            className="px-8 py-3 bg-cyan-500 text-white font-semibold rounded-lg shadow-md hover:bg-cyan-600 disabled:bg-gray-600 disabled:cursor-not-allowed transition-all duration-200"
          >
            {isLoading ? 'Summarizing...' : 'Summarize Text'}
          </button>
        </div>
    </div>
  );
};

export default Summarizer;
