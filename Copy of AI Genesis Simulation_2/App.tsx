
import React, { useState, useCallback } from 'react';
import { generateSimulationScenario } from './services/geminiService';
import type { SimulationScenario, AppState } from './types';
import Terminal from './components/Terminal';
import RenderWindow from './components/RenderWindow';
import { LoadingSpinner, BrainCircuitIcon } from './components/IconComponents';

const App: React.FC = () => {
  const [appState, setAppState] = useState<AppState>('IDLE');
  const [simulationData, setSimulationData] = useState<SimulationScenario | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleRunSimulation = useCallback(async () => {
    setAppState('LOADING');
    setError(null);
    setSimulationData(null);
    try {
      const data = await generateSimulationScenario();
      setSimulationData(data);
      setAppState('RUNNING');
    } catch (err) {
      console.error('Failed to generate simulation:', err);
      setError('Failed to contact the AI orchestrator. The quantum realm may be experiencing interference. Please try again.');
      setAppState('ERROR');
    }
  }, []);

  const renderContent = () => {
    switch (appState) {
      case 'LOADING':
        return (
          <div className="flex flex-col items-center justify-center text-center">
            <LoadingSpinner />
            <p className="mt-4 text-lg text-ai-accent animate-pulse">Contacting AI Orchestrator...</p>
            <p className="text-sm text-ai-text-dark">Generating enterprise-grade application blueprint...</p>
          </div>
        );
      case 'RUNNING':
      case 'FINISHED':
        if (!simulationData) {
            setError('Simulation data is missing.');
            setAppState('ERROR');
            return null;
        }
        return (
            <div className="w-full h-full flex flex-col lg:flex-row gap-4 p-4">
                <div className="lg:w-1/2 w-full h-1/2 lg:h-full">
                    <Terminal
                        commands={simulationData.terminalCommands}
                        onFinished={() => setAppState('FINISHED')}
                    />
                </div>
                <div className="lg:w-1/2 w-full h-1/2 lg:h-full">
                    <RenderWindow
                        isBuilding={appState === 'RUNNING'}
                        ui={simulationData.ui}
                    />
                </div>
            </div>
        );
      case 'ERROR':
        return (
            <div className="flex flex-col items-center justify-center text-center p-8 bg-ai-dark-panel rounded-lg border border-red-500/50">
                <h2 className="text-2xl font-bold text-red-400">Simulation Failed</h2>
                <p className="mt-2 text-ai-text-dark max-w-md">{error}</p>
                <button
                    onClick={handleRunSimulation}
                    className="mt-6 px-6 py-2 bg-ai-accent text-ai-dark font-bold rounded-md hover:bg-ai-accent-dark transition-colors"
                >
                    Retry Simulation
                </button>
            </div>
        );
      case 'IDLE':
      default:
        return (
          <div className="flex flex-col items-center justify-center text-center">
            <BrainCircuitIcon className="w-24 h-24 text-ai-accent" />
            <h1 className="text-4xl lg:text-5xl font-bold mt-4">AI Genesis Simulation</h1>
            <p className="text-lg text-ai-text-dark mt-2 max-w-2xl">
              Witness an AI construct a complex, enterprise-grade application from scratch in real-time. Each simulation is unique.
            </p>
            <button
              onClick={handleRunSimulation}
              className="mt-8 px-8 py-3 bg-ai-accent text-ai-dark text-lg font-bold rounded-md hover:bg-ai-accent-dark transition-transform hover:scale-105"
            >
              Run Simulation
            </button>
          </div>
        );
    }
  };
  
  const Header: React.FC = () => (
      <header className="absolute top-0 left-0 right-0 p-4 flex justify-between items-center z-10">
          <div className="flex items-center gap-2">
            <BrainCircuitIcon className="w-8 h-8 text-ai-accent"/>
            <h1 className="text-xl font-bold text-ai-text">AI Genesis</h1>
          </div>
          {appState !== 'IDLE' && (
              <button
                  onClick={handleRunSimulation}
                  disabled={appState === 'LOADING'}
                  className="px-4 py-2 bg-ai-dark-panel border border-ai-accent/50 text-ai-accent font-semibold rounded-md hover:bg-ai-accent hover:text-ai-dark transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                  {appState === 'LOADING' ? 'Generating...' : 'Run New Simulation'}
              </button>
          )}
      </header>
  );

  return (
    <main className="w-screen h-screen bg-ai-dark flex items-center justify-center font-sans relative overflow-hidden">
        {appState !== 'IDLE' && <Header />}
        {renderContent()}
    </main>
  );
};

export default App;
