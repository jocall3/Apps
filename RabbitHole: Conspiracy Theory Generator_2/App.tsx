
import React, { useState, useCallback } from 'react';
import { Header } from './components/Header';
import { EvidenceBoard } from './components/EvidenceBoard';
import { RedactionTool } from './components/RedactionTool';
import { Spinner } from './components/Spinner';
import { EyeIcon } from './components/Icons';
import { Theory, Evidence } from './types';
import { generateConspiracyTheory } from './services/geminiService';

const App: React.FC = () => {
  const [theory, setTheory] = useState<Theory | null>(null);
  const [evidence, setEvidence] = useState<Evidence[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const handleGenerateTheory = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    setTheory(null);
    setEvidence([]);
    try {
      const result = await generateConspiracyTheory();
      setTheory(result.theory);
      setEvidence(result.evidence);
    } catch (err) {
      console.error(err);
      setError(err instanceof Error ? err.message : 'An unknown error occurred. The truth remains hidden.');
    } finally {
      setIsLoading(false);
    }
  }, []);

  const WelcomeScreen = () => (
    <div className="text-center flex flex-col items-center justify-center h-full text-neutral-400">
      <div className="max-w-2xl">
        <h2 className="text-3xl font-bold text-cyan-400 mb-4 tracking-wider">Welcome, Seeker.</h2>
        <p className="mb-8 text-lg">
          The truth isn't out there. It's in here. Each day, a new thread is pulled from the fabric of reality. Are you ready to see how deep the rabbit hole goes?
        </p>
        <button
          onClick={handleGenerateTheory}
          disabled={isLoading}
          className="bg-cyan-500/10 border border-cyan-500 text-cyan-400 font-bold py-3 px-6 rounded-lg hover:bg-cyan-500/20 transition-all duration-300 flex items-center justify-center space-x-2 text-lg shadow-[0_0_15px_rgba(0,255,255,0.3)] hover:shadow-[0_0_25px_rgba(0,255,255,0.5)]"
        >
          <EyeIcon />
          <span>Pull the Thread</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-black text-neutral-200 font-mono p-4 sm:p-6 lg:p-8">
      <div className="container mx-auto">
        <Header />
        <main className="mt-8">
          {!theory && !isLoading && <WelcomeScreen />}

          {isLoading && (
            <div className="text-center text-cyan-400">
              <Spinner />
              <p className="mt-4 text-lg animate-pulse">Connecting the dots...</p>
            </div>
          )}

          {error && <div className="text-center text-red-500 bg-red-500/10 p-4 rounded-lg border border-red-500/50">{error}</div>}

          {theory && (
            <div className="text-center mb-12 animate-fade-in">
              <h1 className="text-4xl md:text-5xl font-bold text-cyan-400 mb-2 tracking-wide">{theory.headline}</h1>
              <p className="text-lg md:text-xl text-neutral-300 max-w-4xl mx-auto">{theory.summary}</p>
            </div>
          )}

          {evidence.length > 0 && <EvidenceBoard evidence={evidence} />}

          <RedactionTool />
        </main>
      </div>
    </div>
  );
};

export default App;
