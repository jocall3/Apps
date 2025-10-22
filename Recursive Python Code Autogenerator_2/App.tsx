
import React, { useState, useCallback, useEffect, useRef } from 'react';
import { Controls } from './components/Controls';
import { GeneratedAppDisplay } from './components/GeneratedAppDisplay';
import { LogDisplay } from './components/LogDisplay';
import { EnterpriseBlueprintGenerator } from './components/EnterpriseBlueprintGenerator';
import { generatePythonAppBundle, generateEnterpriseBlueprint } from './services/geminiService';
import { exportAppsToPdf } from './utils/pdfGenerator';
import type { GeneratedApp, GenerationParams, ActiveView } from './types';
import { MAX_APPS_DISPLAY } from './constants';


const App: React.FC = () => {
  // State for Recursive Module Generator
  const [generatedApps, setGeneratedApps] = useState<GeneratedApp[]>([]);
  const [ecosystemMap, setEcosystemMap] = useState<Record<string, string[]>>({});
  const [isRunning, setIsRunning] = useState<boolean>(false);
  const [currentRecursionDepth, setCurrentRecursionDepth] = useState<number>(0);
  const [logs, setLogs] = useState<string[]>(['Welcome! Select a generator mode.']);
  const [generationParams, setGenerationParams] = useState<GenerationParams>({
    maxRecursionDepth: 5,
    numAppsPerCycle: 2,
    initialPrompt: "You are PyForge, a Recursive Autogeneration AI System. Your task is to design an initial small Python application module. Each module should have a unique name, a brief purpose, 2-3 descriptive tags, a 'main.py' script, and an 'activate/features/feature_extractor.py' script. The 'main.py' should be a simple runnable script demonstrating the module's purpose. The 'feature_extractor.py' should define a key function related to the module's functionality. Focus on modularity and clear, concise code. Start by generating an initial set of modules based on general utility or data processing.",
  });

  // State for Enterprise Blueprint Generator
  const [enterpriseIdea, setEnterpriseIdea] = useState<string>('');
  const [enterpriseBlueprint, setEnterpriseBlueprint] = useState<string>('');
  const [isGeneratingBlueprint, setIsGeneratingBlueprint] = useState<boolean>(false);

  // General App State
  const [activeView, setActiveView] = useState<ActiveView>('recursive');
  const isMounted = useRef(true);

  const addLog = useCallback((message: string, source: ActiveView | 'system' = 'system') => {
    const prefix = source === 'recursive' ? '[PyForge]' : source === 'enterprise' ? '[BlueprintAI]' : '[System]';
    setLogs(prevLogs => [`${prefix} [${new Date().toLocaleTimeString()}] ${message}`, ...prevLogs.slice(0, 199)]);
  }, []);

  useEffect(() => {
    isMounted.current = true;
    if (!process.env.API_KEY) {
      addLog("CRITICAL ERROR: API Key not found in environment variable process.env.API_KEY. AI features will not work.", 'system');
    } else {
      addLog("API Key detected in environment. Ready for generation.", 'system');
    }
    return () => {
      isMounted.current = false;
    };
  }, [addLog]);


  const runGenerationCycle = useCallback(async (depth: number, currentApps: GeneratedApp[], currentMap: Record<string, string[]>, promptForThisCycle: string) => {
    if (!isMounted.current || !isRunning) return; // Added !isRunning check here too

    addLog(`Recursion cycle ${depth + 1}/${generationParams.maxRecursionDepth}. Generating ${generationParams.numAppsPerCycle} new app(s)...`, 'recursive');
    
    try {
      const result = await generatePythonAppBundle(promptForThisCycle, generationParams.numAppsPerCycle, currentApps);
      if (!isMounted.current || !isRunning) { // Check again after await
        if (isMounted.current && !isRunning) addLog("Generation was stopped during API call.", 'recursive');
        return;
      }

      const uniqueNewApps = result.newApps.filter(newApp => !currentApps.some(existingApp => existingApp.name === newApp.name));

      if (uniqueNewApps.length < result.newApps.length) {
        addLog(`Warning: ${result.newApps.length - uniqueNewApps.length} newly generated app(s) had duplicate names and were discarded.`, 'recursive');
      }
      
      if (uniqueNewApps.length > 0) {
         setGeneratedApps(prevApps => [...uniqueNewApps, ...prevApps].slice(0, MAX_APPS_DISPLAY));
        setEcosystemMap(prevMap => {
          const newMap = { ...prevMap };
          uniqueNewApps.forEach(app => {
            newMap[app.name] = app.manifest.dependencies || [];
          });
          return newMap;
        });
        addLog(`Generated ${uniqueNewApps.length} new app(s): ${uniqueNewApps.map(a => a.name).join(', ')}.`, 'recursive');
      } else {
        addLog(`No unique new apps were generated in this cycle.`, 'recursive');
      }
      
      if (depth < generationParams.maxRecursionDepth -1) {
        setCurrentRecursionDepth(depth + 1);
        const nextOverallPrompt = result.nextDirective || generationParams.initialPrompt;
        
        setTimeout(() => {
            if (isRunning && isMounted.current) { 
                 runGenerationCycle(depth + 1, [...uniqueNewApps, ...currentApps].slice(0, MAX_APPS_DISPLAY), {...currentMap, ...uniqueNewApps.reduce((acc, app) => ({...acc, [app.name]: app.manifest.dependencies || []}), {})}, nextOverallPrompt);
            } else if (!isRunning && isMounted.current) {
                 addLog("Recursive call halted: Generation is no longer active.", 'recursive');
            }
        }, 1000);
      } else {
        addLog("Max recursion depth reached. Generation finished.", 'recursive');
        if (isMounted.current) setIsRunning(false);
      }
    } catch (error) {
      if (!isMounted.current) return;
      const errorMessage = error instanceof Error ? error.message : "An unknown error occurred during generation.";
      addLog(`Error: ${errorMessage}`, 'recursive');
      addLog("Generation halted due to an error.", 'recursive');
      if (isMounted.current) setIsRunning(false);
    }
  }, [generationParams, addLog, isRunning]);

  const handleStartGeneration = () => {
    if (!process.env.API_KEY) {
      addLog("Cannot start generation: API Key not found.", 'system');
      return;
    }
    setIsRunning(true);
    setGeneratedApps([]);
    setEcosystemMap({});
    setCurrentRecursionDepth(0);
    // Clear only recursive logs or add a specific start message
    setLogs(prev => [`[PyForge] [${new Date().toLocaleTimeString()}] Recursive generation process started...`, ...prev.filter(l => !l.startsWith('[PyForge]'))].slice(0,199));
    runGenerationCycle(0, [], {}, generationParams.initialPrompt);
  };

  const handleStopGeneration = () => {
    setIsRunning(false); // This will be caught by checks in runGenerationCycle
    addLog("Generation process stopped by user.", 'recursive');
  };

  const handleDownloadPdf = () => {
    if (generatedApps.length === 0) {
      addLog("No recursive modules generated to download.", 'system');
      return;
    }
    addLog("Preparing PDF download for recursive modules...", 'system');
    try {
      exportAppsToPdf(generatedApps);
      addLog("PDF download initiated.", 'system');
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : "An unknown error occurred during PDF generation.";
      addLog(`PDF generation error: ${errorMessage}`, 'system');
    }
  };

  const handleParamsChange = (params: Partial<GenerationParams>) => {
    setGenerationParams(prev => ({ ...prev, ...params }));
  };

  // Enterprise Blueprint Generator Handlers
  const handleGenerateBlueprint = async () => {
    if (!enterpriseIdea.trim()) {
      addLog("Please enter an enterprise idea to generate a blueprint.", 'enterprise');
      return;
    }
    if (!process.env.API_KEY) {
      addLog("Cannot generate blueprint: API Key not found.", 'system');
      return;
    }
    setIsGeneratingBlueprint(true);
    setEnterpriseBlueprint('');
    addLog(`Generating enterprise blueprint for: "${enterpriseIdea.substring(0, 50)}..."`, 'enterprise');
    try {
      const blueprint = await generateEnterpriseBlueprint(enterpriseIdea);
      if (!isMounted.current) return;
      setEnterpriseBlueprint(blueprint);
      addLog("Enterprise blueprint generated successfully.", 'enterprise');
    } catch (error) {
      if (!isMounted.current) return;
      const errorMessage = error instanceof Error ? error.message : "Unknown error generating blueprint.";
      addLog(`Blueprint generation error: ${errorMessage}`, 'enterprise');
      setEnterpriseBlueprint("Failed to generate blueprint. Please check logs for details.");
    } finally {
      if (isMounted.current) setIsGeneratingBlueprint(false);
    }
  };
  
  const handleDownloadBlueprintText = () => {
    if (!enterpriseBlueprint) {
      addLog("No blueprint content to download.", 'enterprise');
      return;
    }
    const blob = new Blob([enterpriseBlueprint], { type: 'text/plain;charset=utf-8' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    const filenameSafeIdea = enterpriseIdea.substring(0,30).replace(/[^a-z0-9]/gi, '_').toLowerCase() || "enterprise_blueprint";
    link.download = `${filenameSafeIdea}.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    addLog("Blueprint downloaded as text file.", 'enterprise');
  };
  
  return (
    <div className="min-h-screen flex flex-col p-4 sm:p-6 lg:p-8 space-y-6 bg-slate-900 text-slate-100">
      <header className="text-center">
        <h1 className="text-4xl font-bold text-sky-400">
           {activeView === 'recursive' ? "Recursive Python Code Autogenerator" : "Enterprise Blueprint Generator"} <i className={`fas ${activeView === 'recursive' ? 'fa-cogs' : 'fa-building'} text-sky-500`}></i>
        </h1>
        <p className="text-slate-400 mt-2 max-w-2xl mx-auto">
          {activeView === 'recursive' 
            ? "Unleash an AI that autonomously builds a sprawling ecosystem of Python modules."
            : "Forge an enterprise-grade software blueprint from your million-dollar idea."}
        </p>
      </header>

      {/* Tabs for switching views */}
      <div className="flex justify-center space-x-2 sm:space-x-4 mb-0">
        {(['recursive', 'enterprise'] as ActiveView[]).map((view) => (
          <button
            key={view}
            onClick={() => setActiveView(view)}
            className={`px-4 py-2 sm:px-6 sm:py-3 text-sm sm:text-base font-medium rounded-t-lg transition-colors duration-150
              ${activeView === view 
                ? 'bg-slate-800 text-sky-400 border-b-2 border-sky-400' 
                : 'bg-slate-700 text-slate-300 hover:bg-slate-600 hover:text-sky-300'}`}
            aria-pressed={activeView === view}
          >
            {view === 'recursive' ? <><i className="fas fa-project-diagram mr-2"></i>Recursive Modules</> : <><i className="fas fa-dollar-sign mr-2"></i>Million Dollar Idea Blueprint</>}
          </button>
        ))}
      </div>

      {/* Content based on activeView */}
      {activeView === 'recursive' && (
        <>
          <div className="bg-slate-800 shadow-2xl rounded-b-lg rounded-tr-lg p-6">
            <Controls
              isRunning={isRunning}
              onStart={handleStartGeneration}
              onStop={handleStopGeneration}
              onDownloadPdf={handleDownloadPdf}
              generationParams={generationParams}
              onParamsChange={handleParamsChange}
              numGeneratedApps={generatedApps.length}
            />
          </div>
          <div className="flex flex-col lg:flex-row gap-6 flex-grow min-h-0">
            <div className="lg:w-3/5 bg-slate-800 shadow-2xl rounded-lg p-6 overflow-hidden flex flex-col">
              <h2 className="text-2xl font-semibold text-sky-400 mb-4">Generated Modules ({generatedApps.length > MAX_APPS_DISPLAY ? `Displaying last ${MAX_APPS_DISPLAY} of `: ''}{generatedApps.length})</h2>
              <GeneratedAppDisplay apps={generatedApps} />
            </div>
            <div className="lg:w-2/5 bg-slate-800 shadow-2xl rounded-lg p-6 overflow-hidden flex flex-col">
              <h2 className="text-2xl font-semibold text-sky-400 mb-4">Generation Log (PyForge)</h2>
              <LogDisplay logs={logs.filter(log => log.startsWith('[PyForge]') || log.startsWith('[System]'))} />
            </div>
          </div>
        </>
      )}

      {activeView === 'enterprise' && (
        <div className="bg-slate-800 shadow-2xl rounded-b-lg rounded-tl-lg p-6 flex flex-col lg:flex-row gap-6">
          <div className="lg:w-2/5">
            <EnterpriseBlueprintGenerator
              idea={enterpriseIdea}
              onIdeaChange={setEnterpriseIdea}
              onGenerate={handleGenerateBlueprint}
              isGenerating={isGeneratingBlueprint}
              blueprint={enterpriseBlueprint}
              onDownload={handleDownloadBlueprintText}
            />
          </div>
          <div className="lg:w-3/5 bg-slate-850 shadow-inner rounded-lg p-6 overflow-hidden flex flex-col">
             <h2 className="text-2xl font-semibold text-sky-400 mb-4">Generation Log (BlueprintAI & System)</h2>
             <LogDisplay logs={logs.filter(log => log.startsWith('[BlueprintAI]') || log.startsWith('[System]'))} />
          </div>
        </div>
      )}
      
      <footer className="text-center text-sm text-slate-500 mt-auto pt-4">
        <p>Powered by Gemini API & React. This is a simulation and design environment.</p>
        {!process.env.API_KEY && <p className="text-red-400 font-bold">Warning: Gemini API Key not detected in environment. AI features will not function.</p>}
      </footer>
    </div>
  );
};

export default App;
