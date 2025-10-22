import React, { useState, useCallback, useRef } from 'react';
import { generateDomScript } from '../services/geminiService.js';
import { SparklesIcon, CodeIcon, HistoryIcon, LogOutIcon, LoaderIcon } from './icons.jsx';
import { useApiKey } from '../hooks/useApiKey.js';

// A dedicated component to handle the API key input flow.
const ApiKeySetup = ({ onKeySubmit }) => {
    const [keyInput, setKeyInput] = useState('');
    const [isSaving, setIsSaving] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!keyInput.trim()) return;
        setIsSaving(true);
        await onKeySubmit(keyInput);
        // The component will unmount on success, so no need to reset state.
    };

    return (
        <div className="flex flex-col items-center justify-center h-full p-4 text-center">
             <h2 className="text-lg font-semibold text-white mb-2">Gemini API Key Required</h2>
            <p className="text-sm text-gray-400 mb-4">
                To enable AI features, please enter your Google AI Studio API key.
            </p>
            <form onSubmit={handleSubmit} className="w-full">
                <input
                    type="password"
                    value={keyInput}
                    onChange={(e) => setKeyInput(e.target.value)}
                    placeholder="Enter your API Key here"
                    className="w-full p-2 bg-gray-800 border border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 text-gray-200 placeholder-gray-500 text-sm"
                />
                <button
                    type="submit"
                    disabled={isSaving || !keyInput.trim()}
                    className="mt-3 w-full flex items-center justify-center bg-indigo-600 text-white font-semibold py-2.5 px-4 rounded-lg hover:bg-indigo-500 disabled:bg-indigo-800 disabled:cursor-not-allowed"
                >
                    {isSaving ? 'Saving...' : 'Save and Continue'}
                </button>
            </form>
             <a href="https://aistudio.google.com/app/apikey" target="_blank" rel="noopener noreferrer" className="text-xs text-indigo-400 hover:underline mt-4">
                Get an API Key from Google AI Studio
            </a>
        </div>
    );
};


const MainPage = ({ onLogout }) => {
  const { apiKey, saveApiKey, isLoading: isApiKeyLoading } = useApiKey();
  const [prompt, setPrompt] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [generatedCode, setGeneratedCode] = useState(null);
  const [history, setHistory] = useState([]);
  const textareaRef = useRef(null);

  const handlePromptChange = (e) => {
    setPrompt(e.target.value);
    if (textareaRef.current) {
        textareaRef.current.style.height = 'auto';
        textareaRef.current.style.height = `${textareaRef.current.scrollHeight}px`;
    }
  };

  const getPageContent = useCallback(async (tabId) => {
    const results = await chrome.scripting.executeScript({
      target: { tabId },
      func: () => document.body.innerHTML,
    });
    return results[0].result;
  }, []);

  const executeCodeOnPage = useCallback(async (tabId, code) => {
    await chrome.scripting.executeScript({
      target: { tabId },
      func: (codeToExecute) => {
        try {
          eval(codeToExecute);
        } catch (e) {
          console.error('DOM Coder AI: Error executing script', e);
        }
      },
      args: [code],
    });
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!prompt.trim() || !apiKey) return;

    setIsLoading(true);
    setError(null);
    setGeneratedCode(null);

    try {
      const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
      if (!tab || !tab.id) throw new Error("Could not find active tab.");

      const domBody = await getPageContent(tab.id);
      const code = await generateDomScript(prompt, domBody, apiKey);
      setGeneratedCode(code);
      
      await executeCodeOnPage(tab.id, code);

      const newHistoryItem = {
        id: new Date().toISOString(), prompt, code, timestamp: new Date().toLocaleTimeString(),
      };
      setHistory(prev => [newHistoryItem, ...prev]);
      setPrompt('');

    } catch (err) {
      setError(err.message || 'An unexpected error occurred.');
    } finally {
      setIsLoading(false);
    }
  };

  const PageHeader = () => (
     <header className="flex items-center justify-between text-gray-400 flex-shrink-0">
        <div className="flex items-center space-x-2">
            <SparklesIcon className="w-5 h-5 text-indigo-400"/>
            <span className="font-semibold text-white">DOM Coder AI</span>
        </div>
        <button onClick={onLogout} className="p-1 rounded-md hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-indigo-500">
          <LogOutIcon className="w-5 h-5"/>
        </button>
      </header>
  );

  if (isApiKeyLoading) {
    return (
        <div className="flex flex-col items-center justify-center h-[500px] bg-gray-900">
            <LoaderIcon className="w-6 h-6 animate-spin text-indigo-400" />
        </div>
    );
  }

  if (!apiKey) {
      return (
        <div className="flex flex-col h-[500px] bg-gray-900 p-4 space-y-4">
            <PageHeader />
            <div className="flex-grow flex flex-col">
                <ApiKeySetup onKeySubmit={saveApiKey} />
            </div>
        </div>
      );
  }

  return (
    <div className="flex flex-col h-[500px] bg-gray-900 p-4 space-y-4">
      <PageHeader />
      <form onSubmit={handleSubmit} className="flex-grow flex flex-col">
        <div className="relative flex-grow">
          <textarea
            ref={textareaRef}
            value={prompt}
            onChange={handlePromptChange}
            placeholder="e.g., 'Change all buttons to have a purple background and white text'"
            className="w-full h-full p-3 pr-4 bg-gray-800 border border-gray-700 rounded-lg resize-none focus:outline-none focus:ring-2 focus:ring-indigo-500 text-gray-200 placeholder-gray-500 text-sm"
            rows={4}
            disabled={isLoading}
          />
        </div>
        {error && <p className="text-red-400 text-xs mt-2">{error}</p>}
        <button
          type="submit"
          disabled={isLoading || !prompt.trim()}
          className="mt-3 w-full flex items-center justify-center bg-indigo-600 text-white font-semibold py-2.5 px-4 rounded-lg shadow-md hover:bg-indigo-500 transition-all duration-300 disabled:bg-indigo-800 disabled:cursor-not-allowed disabled:text-gray-400"
        >
          {isLoading ? (
            <><LoaderIcon className="w-5 h-5 mr-2 animate-spin" />Generating...</>
          ) : (
            <><SparklesIcon className="w-5 h-5 mr-2" />Run AI Code</>
          )}
        </button>
      </form>
      
      <div className="flex-shrink-0 overflow-y-auto h-48 bg-gray-800/50 rounded-lg p-3 space-y-3">
        {generatedCode && (
          <div className="bg-gray-900 p-3 rounded-lg border border-gray-700">
              <h3 className="text-xs font-semibold text-indigo-400 flex items-center mb-2"><CodeIcon className="w-4 h-4 mr-1.5"/> Last Generated Code</h3>
              <pre className="text-xs text-gray-300 whitespace-pre-wrap break-all bg-black/30 p-2 rounded"><code>{generatedCode}</code></pre>
          </div>
        )}
        {history.length > 0 && (
            <div>
                 <h3 className="text-xs font-semibold text-gray-400 flex items-center mb-2"><HistoryIcon className="w-4 h-4 mr-1.5"/> History</h3>
                <div className="space-y-2">
                 {history.slice(0, 3).map(item => (
                    <div key={item.id} className="text-xs p-2 bg-gray-700/50 rounded">
                        <p className="text-gray-300 truncate">{item.prompt}</p>
                        <p className="text-gray-500">{item.timestamp}</p>
                    </div>
                ))}
                </div>
            </div>
        )}
      </div>
    </div>
  );
};

export default MainPage;
