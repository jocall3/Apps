import React, { useState, useCallback } from 'react';
import { BrowserControls } from './components/BrowserControls';
import { BrowserView } from './components/BrowserView';
import { AppGeneratorModal } from './components/AppGeneratorModal';
import { generateAppFromUrl } from './services/geminiService';
import type { AppConcept } from './types';

function App() {
  const [currentUrl, setCurrentUrl] = useState<string>('https://www.google.com/webhp?igu=1'); // Using a loadable Google link
  const [generatedApp, setGeneratedApp] = useState<AppConcept | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const handleUrlSubmit = (url: string) => {
    let formattedUrl = url.trim();
    if (!formattedUrl.startsWith('http://') && !formattedUrl.startsWith('https://')) {
      formattedUrl = `https://${formattedUrl}`;
    }
    setCurrentUrl(formattedUrl);
  };

  const handleGenerateApp = useCallback(async () => {
    if (!currentUrl) return;

    setIsModalOpen(true);
    setIsLoading(true);
    setError(null);
    setGeneratedApp(null);

    try {
      const appConcept = await generateAppFromUrl(currentUrl);
      setGeneratedApp(appConcept);
    } catch (e) {
      const errorMessage = e instanceof Error ? e.message : 'An unknown error occurred.';
      setError(`Failed to generate app concept. ${errorMessage}`);
      console.error(e);
    } finally {
      setIsLoading(false);
    }
  }, [currentUrl]);

  const closeModal = () => {
    setIsModalOpen(false);
    setError(null);
    setGeneratedApp(null);
  };

  return (
    <div className="flex flex-col h-screen bg-slate-800 font-sans">
      <header className="flex-shrink-0 bg-slate-900/80 backdrop-blur-sm shadow-lg z-10">
        <BrowserControls
          initialUrl={currentUrl}
          onUrlSubmit={handleUrlSubmit}
          onGenerateApp={handleGenerateApp}
          isGenerating={isLoading}
        />
      </header>

      <main className="flex-grow bg-slate-700">
        <BrowserView url={currentUrl} />
      </main>
      
      <AppGeneratorModal
        isOpen={isModalOpen}
        onClose={closeModal}
        isLoading={isLoading}
        appData={generatedApp}
        error={error}
        sourceUrl={currentUrl}
      />
    </div>
  );
}

export default App;
