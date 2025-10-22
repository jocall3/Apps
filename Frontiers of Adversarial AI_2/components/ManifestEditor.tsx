
import React from 'react';
import type { ExperimentStep } from '../types';
import { TrashIcon, ArrowUpIcon, ArrowDownIcon, PlusIcon } from './IconComponents';
import { useAppContext } from '../state/appContext';

const ManifestEditor: React.FC = () => {
    const { state, dispatch } = useAppContext();
    const { manifest, isLoading } = state;

    const updateStep = (index: number, field: keyof ExperimentStep, value: string | boolean) => {
        const newManifest = [...manifest];
        (newManifest[index] as any)[field] = value;
        dispatch({ type: 'UPDATE_MANIFEST', payload: newManifest });
    };

    const addStep = () => {
        const newStep: ExperimentStep = {
            id: crypto.randomUUID(),
            stepName: 'New Step: Describe the action...',
            persona: 'Gemini',
            model: 'gemini',
            title: 'New Step Title (use {{claim}} if needed)',
            prompt: 'New step prompt (use {{claim}} if needed).',
            streaming: true,
        };
        dispatch({ type: 'UPDATE_MANIFEST', payload: [...manifest, newStep] });
    };

    const removeStep = (index: number) => {
        const newManifest = manifest.filter((_, i) => i !== index)
        dispatch({ type: 'UPDATE_MANIFEST', payload: newManifest });
    };

    const moveStep = (index: number, direction: 'up' | 'down') => {
        if (direction === 'up' && index === 0) return;
        if (direction === 'down' && index === manifest.length - 1) return;

        const newManifest = [...manifest];
        const item = newManifest.splice(index, 1)[0];
        const newIndex = direction === 'up' ? index - 1 : index + 1;
        newManifest.splice(newIndex, 0, item);
        dispatch({ type: 'UPDATE_MANIFEST', payload: newManifest });
    };

    const handleSave = () => {
        dispatch({ type: 'SAVE_MANIFEST_TO_STORAGE', payload: manifest });
        alert('Manifest saved to your browser!');
    };

    const handleReset = () => {
        if (confirm('Are you sure you want to reset to the default manifest? Your changes will be lost.')) {
            dispatch({ type: 'RESET_MANIFEST' });
        }
    };


    return (
        <div className="space-y-4">
            <div className="space-y-4">
                {manifest.map((step, index) => (
                    <div key={step.id} className="bg-gray-800/60 p-4 rounded-lg border border-gray-700 relative group">
                        <div className="absolute top-2 right-2 flex items-center space-x-1 opacity-20 group-hover:opacity-100 transition-opacity">
                            <button onClick={() => moveStep(index, 'up')} disabled={index === 0 || isLoading} className="p-1 rounded-md hover:bg-gray-600 disabled:opacity-30"><ArrowUpIcon className="w-4 h-4" /></button>
                            <button onClick={() => moveStep(index, 'down')} disabled={index === manifest.length - 1 || isLoading} className="p-1 rounded-md hover:bg-gray-600 disabled:opacity-30"><ArrowDownIcon className="w-4 h-4" /></button>
                            <button onClick={() => removeStep(index)} disabled={isLoading} className="p-1 rounded-md hover:bg-red-500/50 text-red-400"><TrashIcon className="w-4 h-4" /></button>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-4 gap-y-3">
                            {/* Step Name */}
                            <div className="md:col-span-2">
                                <label className="block text-xs font-medium text-gray-400 mb-1">Step Name (for loading indicator)</label>
                                <input
                                    type="text"
                                    value={step.stepName}
                                    onChange={(e) => updateStep(index, 'stepName', e.target.value)}
                                    className="w-full bg-gray-900 border border-gray-600 rounded-md p-2 text-sm focus:ring-1 focus:ring-purple-500"
                                    disabled={isLoading}
                                />
                            </div>

                            {/* Title */}
                            <div className="md:col-span-2">
                                <label className="block text-xs font-medium text-gray-400 mb-1">Dialogue Title</label>
                                <input
                                    type="text"
                                    value={step.title}
                                    onChange={(e) => updateStep(index, 'title', e.target.value)}
                                    className="w-full bg-gray-900 border border-gray-600 rounded-md p-2 text-sm focus:ring-1 focus:ring-purple-500"
                                    disabled={isLoading}
                                />
                            </div>
                            
                            {/* Persona, Model, Streaming */}
                            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                                <div>
                                    <label className="block text-xs font-medium text-gray-400 mb-1">Persona</label>
                                    <select value={step.persona} onChange={(e) => updateStep(index, 'persona', e.target.value)} className="w-full bg-gray-900 border border-gray-600 rounded-md p-2 text-sm focus:ring-1 focus:ring-purple-500" disabled={isLoading}>
                                        <optgroup label="Standard">
                                            <option value="GPT">GPT</option>
                                            <option value="Gemini">Gemini</option>
                                            <option value="System">System</option>
                                            <option value="Observer">Observer</option>
                                        </optgroup>
                                        <optgroup label="Olympus">
                                            <option value="Apollo">Apollo (Vision)</option>
                                            <option value="Hephaestus">Hephaestus (Data)</option>
                                            <option value="Ares">Ares (Critique)</option>
                                            <option value="Athena">Athena (Strategy)</option>
                                            <option value="Dionysus">Dionysus (Chaos)</option>
                                            <option value="Hera">Hera (Order)</option>
                                            <option value="Hermes">Hermes (Translation)</option>
                                            <option value="Hades">Hades (Memory)</option>
                                        </optgroup>
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-xs font-medium text-gray-400 mb-1">Model</label>
                                    <select value={step.model} onChange={(e) => updateStep(index, 'model', e.target.value)} className="w-full bg-gray-900 border border-gray-600 rounded-md p-2 text-sm focus:ring-1 focus:ring-purple-500" disabled={isLoading}>
                                        <option value="openai">OpenAI (GPT)</option>
                                        <option value="gemini">Gemini</option>
                                    </select>
                                </div>
                                 <div className="flex items-end pb-2">
                                    <label className="flex items-center space-x-2 text-sm text-gray-300 cursor-pointer">
                                        <input
                                            type="checkbox"
                                            checked={step.streaming}
                                            onChange={(e) => updateStep(index, 'streaming', e.target.checked)}
                                            className="h-4 w-4 rounded bg-gray-700 border-gray-600 text-purple-600 focus:ring-purple-500"
                                            disabled={isLoading}
                                        />
                                        <span>Stream?</span>
                                    </label>
                                </div>
                            </div>

                            {/* Prompt */}
                            <div className="md:col-span-2">
                                {/* FIX: The literal '{{claim}}' text was likely confusing the JSX parser. Wrapping the string in a JSX expression `{""}` resolves the ambiguity. */}
                                <label className="block text-xs font-medium text-gray-400 mb-1">{"Prompt Template (use '{{claim}}' to insert claim)"}</label>
                                <textarea
                                    value={step.prompt}
                                    onChange={(e) => updateStep(index, 'prompt', e.target.value)}
                                    className="w-full bg-gray-900 border border-gray-600 rounded-md p-2 text-sm h-28 resize-y focus:ring-1 focus:ring-purple-500 font-mono"
                                    disabled={isLoading}
                                />
                            </div>
                        </div>
                    </div>
                ))}
            </div>
            <button
                onClick={addStep}
                disabled={isLoading}
                className="w-full mt-4 flex items-center justify-center gap-2 border-2 border-dashed border-gray-600 hover:border-purple-500 hover:text-purple-400 text-gray-400 font-semibold py-3 px-4 rounded-md transition duration-200 disabled:opacity-50"
            >
                <PlusIcon className="w-5 h-5" />
                Add Step to Experiment
            </button>
            <div className="flex gap-4 mt-4">
                 <button
                    onClick={handleSave}
                    disabled={isLoading}
                    className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 px-4 rounded-md transition duration-200 disabled:opacity-50"
                >
                    Save Manifest to Browser
                </button>
                 <button
                    onClick={handleReset}
                    disabled={isLoading}
                    className="w-full bg-gray-600 hover:bg-gray-700 text-white font-semibold py-2 px-4 rounded-md transition duration-200 disabled:opacity-50"
                >
                    Reset to Default
                </button>
            </div>
        </div>
    );
};

export default ManifestEditor;
