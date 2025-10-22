// This component is no longer used.
// API key is expected to be set as an environment variable (process.env.API_KEY)
// and used directly by the geminiService.ts.
// This file can be safely deleted from the project.

/*
import React, { useState } from 'react';
// import { GEMINI_API_KEY_PROMPT } from '../constants'; // GEMINI_API_KEY_PROMPT is also removed
import { LockIcon } from './icons';

interface ApiKeyEntryProps {
  onApiKeySubmit: (apiKey: string) => void;
}

export const ApiKeyEntry: React.FC<ApiKeyEntryProps> = ({ onApiKeySubmit }) => {
  const [key, setKey] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (key.trim()) {
      onApiKeySubmit(key.trim());
    } else {
      alert("API Key cannot be empty.");
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gray-900 p-6">
      <div className="bg-gray-800 p-8 rounded-lg shadow-xl w-full max-w-md text-center">
        <LockIcon className="w-16 h-16 text-purple-400 mx-auto mb-6" />
        <h1 className="text-2xl font-bold text-white mb-4">Gemini API Key Required</h1>
        <p className="text-gray-400 mb-6 text-sm">{"A Gemini API Key is required. Please set it in your environment."}</p>
        
        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label htmlFor="apiKey" className="block text-sm font-medium text-gray-300 sr-only">
              API Key
            </label>
            <input
              type="password"
              id="apiKey"
              name="apiKey"
              value={key}
              onChange={(e) => setKey(e.target.value)}
              placeholder="Enter your Gemini API Key"
              className="w-full px-4 py-3 bg-gray-700 border border-gray-600 rounded-lg text-white placeholder-gray-500 focus:ring-purple-500 focus:border-purple-500 focus:outline-none"
              required
            />
          </div>
          <button
            type="submit"
            className="w-full bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white font-semibold py-3 px-4 rounded-lg shadow-md transition duration-150 ease-in-out transform hover:scale-105 focus:outline-none focus:ring-2 focus:ring-pink-500 focus:ring-opacity-50"
          >
            Submit API Key
          </button>
        </form>
        <p className="mt-6 text-xs text-gray-500">
          Your API key is essential for AI features. It's stored locally for this session.
        </p>
      </div>
    </div>
  );
};
*/
export {}; // Add an empty export to make this a module if all content is commented out.
