
import React, { useState, useCallback } from 'react';
import WebcamCapture from './components/WebcamCapture';
import ImageUploader from './components/ImageUploader';
import ResultDisplay from './components/ResultDisplay';
import Loader from './components/Loader';
import { mergeFaces } from './services/geminiService';

type AppState = 'start' | 'capture' | 'preview' | 'loading' | 'result' | 'error';

const App: React.FC = () => {
  const [appState, setAppState] = useState<AppState>('start');
  const [capturedImage, setCapturedImage] = useState<string | null>(null);
  const [targetImage, setTargetImage] = useState<string | null>(null);
  const [generatedImage, setGeneratedImage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleStart = () => {
    setAppState('capture');
  };

  const handleCapture = useCallback((imageSrc: string) => {
    setCapturedImage(imageSrc);
    setAppState('preview');
  }, []);

  const handleUpload = useCallback((imageSrc: string) => {
    setTargetImage(imageSrc);
  }, []);

  const handleWebcamClose = useCallback(() => {
    if (!capturedImage) {
      setAppState('start');
    }
  }, [capturedImage]);

  const handleSubmit = async () => {
    if (!capturedImage || !targetImage) {
      setError('Please provide both a selfie and a target face image.');
      setAppState('error');
      return;
    }

    setAppState('loading');
    setError(null);

    try {
      const result = await mergeFaces(capturedImage, targetImage);
      if (result) {
        setGeneratedImage(result);
        setAppState('result');
      } else {
        throw new Error('The AI could not generate an image. Please try again with different images.');
      }
    } catch (err) {
      console.error(err);
      setError(err instanceof Error ? err.message : 'An unknown error occurred.');
      setAppState('error');
    }
  };

  const handleReset = () => {
    setAppState('start');
    setCapturedImage(null);
    setTargetImage(null);
    setGeneratedImage(null);
    setError(null);
  };
  
  const Header = () => (
    <header className="text-center p-4 md:p-6 border-b border-slate-700">
      <h1 className="text-4xl md:text-5xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-cyan-500">
        Face Fusion AI
      </h1>
      <p className="text-slate-400 mt-2 text-lg">Merge two faces into one with the power of generative AI.</p>
    </header>
  );

  const renderContent = () => {
    switch (appState) {
      case 'capture':
        return <WebcamCapture onCapture={handleCapture} onClose={handleWebcamClose} />;
      case 'preview':
        return (
          <div className="flex flex-col items-center gap-8 w-full">
            <h2 className="text-2xl font-semibold text-cyan-300">Step 2: Upload a Target Face</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 w-full max-w-4xl">
              <div className="flex flex-col items-center gap-4 p-4 bg-slate-800 rounded-lg">
                <h3 className="text-xl font-bold">Your Selfie</h3>
                <img src={capturedImage!} alt="Your captured selfie" className="rounded-lg shadow-lg w-full h-auto object-cover aspect-square" />
                 <button onClick={() => setAppState('capture')} className="mt-2 w-full bg-slate-600 hover:bg-slate-500 text-white font-bold py-2 px-4 rounded-lg transition duration-300">
                    Retake Selfie
                </button>
              </div>
              <div className="flex flex-col items-center justify-center gap-4 p-4 bg-slate-800 rounded-lg">
                 <h3 className="text-xl font-bold">Target Face</h3>
                 <ImageUploader onImageUpload={handleUpload} uploadedImage={targetImage} />
              </div>
            </div>
            {capturedImage && targetImage && (
                <button 
                  onClick={handleSubmit} 
                  className="w-full max-w-md bg-gradient-to-r from-purple-500 to-cyan-500 hover:from-purple-600 hover:to-cyan-600 text-white font-bold py-3 px-6 rounded-lg text-xl shadow-lg transition duration-300 transform hover:scale-105"
                >
                  Generate Fusion
                </button>
            )}
          </div>
        );
      case 'loading':
        return <Loader />;
      case 'result':
        return <ResultDisplay generatedImage={generatedImage!} onReset={handleReset} />;
      case 'error':
        return (
          <div className="text-center flex flex-col items-center gap-4">
            <h2 className="text-2xl text-red-500">An Error Occurred</h2>
            <p className="text-slate-300 bg-red-900/50 p-4 rounded-lg">{error}</p>
            <button onClick={handleReset} className="w-full max-w-xs bg-slate-600 hover:bg-slate-500 text-white font-bold py-2 px-4 rounded-lg transition duration-300">
              Try Again
            </button>
          </div>
        );
      case 'start':
      default:
        return (
          <div className="text-center flex flex-col items-center gap-6">
            <h2 className="text-3xl font-semibold text-cyan-300">Step 1: Take a Selfie</h2>
            <p className="text-slate-400 max-w-md">We need access to your camera to capture your photo. Make sure you're in a well-lit area for the best results.</p>
            <button onClick={handleStart} className="w-full max-w-xs bg-gradient-to-r from-purple-500 to-cyan-500 hover:from-purple-600 hover:to-cyan-600 text-white font-bold py-3 px-6 rounded-lg text-xl shadow-lg transition duration-300 transform hover:scale-105">
              Start Camera
            </button>
          </div>
        );
    }
  };

  return (
    <div className="min-h-screen bg-slate-900 text-white font-sans flex flex-col">
      <Header />
      <main className="flex-grow flex flex-col items-center justify-center p-4 md:p-8">
        {renderContent()}
      </main>
      <footer className="text-center p-4 text-slate-500 text-sm border-t border-slate-700">
        Powered by Gemini AI
      </footer>
    </div>
  );
};

export default App;
