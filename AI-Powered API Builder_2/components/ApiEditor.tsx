import React, { useState, useEffect, useCallback, useTransition } from 'react';
import type { ApiConfig } from '../types/index';
import * as aiService from '../services/aiService';
import { Input } from './ui/Input';
import { Select } from './ui/Select';
import { Button } from './ui/Button';
import { TrashIcon, PlayIcon, CodeBracketSquareIcon, SparklesIcon } from './ui/Icons';
import { Spinner } from './ui/Spinner';

interface ApiEditorProps {
  api: ApiConfig;
  onUpdate: (api: ApiConfig) => void;
  onDelete: (id: string) => void;
}

export const ApiEditor: React.FC<ApiEditorProps> = ({ api, onUpdate, onDelete }) => {
  const [localApi, setLocalApi] = useState<ApiConfig>(api);
  const [isSimulating, setIsSimulating] = useState(false);
  const [isGeneratingSchema, setIsGeneratingSchema] = useState(false);
  const [simulationResult, setSimulationResult] = useState<any>(null);
  const [simulationError, setSimulationError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  useEffect(() => {
    setLocalApi(api);
    setSimulationResult(null);
    setSimulationError(null);
  }, [api]);

  const handleChange = (field: keyof Omit<ApiConfig, 'id' | 'schema'>, value: string) => {
    const updatedApi = { ...localApi, [field]: value };
    setLocalApi(updatedApi);
    startTransition(() => {
        onUpdate(updatedApi);
    });
  };

  const handleGenerateSchema = useCallback(async () => {
    if (!localApi.prompt.trim()) return;
    setIsGeneratingSchema(true);
    try {
        const schema = await aiService.generateSchemaFromPrompt(localApi.prompt);
        const updatedApi = { ...localApi, schema };
        setLocalApi(updatedApi);
        onUpdate(updatedApi);
    } catch (error) {
        console.error("Failed to generate schema", error);
    } finally {
        setIsGeneratingSchema(false);
    }
  }, [localApi, onUpdate]);

  const handleSimulateCall = async () => {
    setIsSimulating(true);
    setSimulationResult(null);
    setSimulationError(null);
    try {
      if (!localApi.schema) {
        throw new Error("Schema is not generated yet. Please generate schema first.");
      }
      const result = await aiService.simulateApiCall(localApi.prompt, localApi.schema);
      if (result.error) {
        setSimulationError(result.details || result.error);
      } else {
        setSimulationResult(result);
      }
    } catch (err: unknown) {
        const message = err instanceof Error ? err.message : 'An unknown error occurred.';
        setSimulationError(message);
    } finally {
      setIsSimulating(false);
    }
  };
  
  return (
    <div className="flex-1 flex flex-col bg-gray-900 overflow-hidden">
        <header className="flex-shrink-0 bg-gray-950/70 border-b border-gray-800 p-4 flex items-center justify-between">
            <div className="flex-1 min-w-0">
                <Input
                    value={localApi.name}
                    onChange={(e) => handleChange('name', e.target.value)}
                    className="text-xl font-bold bg-transparent border-transparent focus:border-gray-600 focus:ring-0 p-1 -ml-1 w-full"
                />
            </div>
            <div className="flex items-center gap-2">
                <Button
                    variant="danger"
                    size="sm"
                    onClick={() => onDelete(localApi.id)}
                    aria-label="Delete API"
                >
                    <TrashIcon className="h-4 w-4" />
                </Button>
            </div>
        </header>

        <div className="flex-1 overflow-y-auto p-6 space-y-8 custom-scrollbar">
            {/* --- API Configuration --- */}
            <section>
                <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
                    <div className="md:col-span-2">
                        <Select
                            value={localApi.method}
                            onChange={(e) => handleChange('method', e.target.value as ApiConfig['method'])}
                        >
                            <option>GET</option>
                            <option>POST</option>
                            <option>PUT</option>
                            <option>DELETE</option>
                        </Select>
                    </div>
                    <div className="md:col-span-10">
                         <Input
                            value={localApi.path}
                            onChange={(e) => handleChange('path', e.target.value)}
                            placeholder="/api/v1/users"
                            className="font-mono"
                        />
                    </div>
                </div>
            </section>
            
            {/* --- AI Prompt --- */}
            <section className="space-y-3">
                <h2 className="text-lg font-semibold text-gray-200">AI Prompt</h2>
                <p className="text-sm text-gray-400">Describe what this API should return. Be specific about the data structure, field names, and number of items.</p>
                <textarea
                    value={localApi.prompt}
                    onChange={(e) => handleChange('prompt', e.target.value)}
                    onBlur={handleGenerateSchema}
                    rows={5}
                    className="w-full p-3 bg-gray-800 border border-gray-700 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-gray-200 placeholder-gray-500"
                    placeholder="e.g., Generate a JSON array of 5 fictional users. Each user should have an id, name, email, and a status from 'active', 'inactive', or 'pending'."
                />
                 <Button
                    onClick={handleGenerateSchema}
                    disabled={isGeneratingSchema || !localApi.prompt}
                >
                    {isGeneratingSchema ? <Spinner /> : <SparklesIcon className="h-4 w-4" />}
                    {isGeneratingSchema ? 'Generating...' : 'Generate Schema'}
                </Button>
            </section>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* --- Generated Schema --- */}
                <section className="space-y-3">
                    <h2 className="text-lg font-semibold text-gray-200 flex items-center gap-2"><CodeBracketSquareIcon className="h-5 w-5"/> Generated Schema</h2>
                    <div className="bg-gray-950 p-4 rounded-lg border border-gray-800 min-h-[150px] max-h-96 overflow-y-auto custom-scrollbar">
                        <pre className="text-xs text-gray-300">
                           {localApi.schema ? JSON.stringify(localApi.schema, null, 2) : <span className="text-gray-500">Schema will be generated from your prompt...</span>}
                        </pre>
                    </div>
                </section>

                {/* --- Simulation Response --- */}
                <section className="space-y-3">
                     <h2 className="text-lg font-semibold text-gray-200 flex items-center gap-2"><PlayIcon className="h-5 w-5" /> Simulation</h2>
                     <Button
                        variant="primary"
                        onClick={handleSimulateCall}
                        disabled={isSimulating || !localApi.schema}
                     >
                        {isSimulating ? <Spinner /> : <PlayIcon className="h-4 w-4" />}
                        {isSimulating ? 'Simulating...' : 'Simulate Call'}
                    </Button>
                     <div className="bg-gray-950 p-4 rounded-lg border border-gray-800 min-h-[150px] max-h-96 overflow-y-auto custom-scrollbar">
                        {simulationError && (
                             <div className="text-red-400 text-xs">
                                <p className="font-bold">Error:</p>
                                <p>{simulationError}</p>
                            </div>
                        )}
                        {simulationResult && (
                            <pre className="text-xs text-gray-300">{JSON.stringify(simulationResult, null, 2)}</pre>
                        )}
                        {!simulationError && !simulationResult && (
                            <span className="text-gray-500">Click 'Simulate Call' to see the generated response here.</span>
                        )}
                    </div>
                </section>
            </div>

        </div>
        <style>{`
          .custom-scrollbar::-webkit-scrollbar { width: 8px; height: 8px; }
          .custom-scrollbar::-webkit-scrollbar-track { background: #1e1e1e; border-radius: 4px; }
          .custom-scrollbar::-webkit-scrollbar-thumb { background: #444; border-radius: 4px; }
          .custom-scrollbar::-webkit-scrollbar-thumb:hover { background: #555; }
        `}</style>
    </div>
  );
};