import { useState, useEffect, useCallback } from 'react';

/**
 * A custom hook to manage the Gemini API key using chrome.storage.local.
 * It handles fetching the key on load and provides a function to save it.
 */
export const useApiKey = () => {
  const [apiKey, setApiKey] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Attempt to load the key from local storage when the hook mounts.
    chrome.storage.local.get(['geminiApiKey'], (result) => {
      if (result.geminiApiKey) {
        setApiKey(result.geminiApiKey);
      }
      setIsLoading(false);
    });
  }, []);

  const saveApiKey = useCallback((key) => {
    return new Promise((resolve) => {
      // Save the provided key to local storage and update the state.
      chrome.storage.local.set({ geminiApiKey: key }, () => {
        setApiKey(key);
        resolve();
      });
    });
  }, []);

  return { apiKey, saveApiKey, isLoading };
};
