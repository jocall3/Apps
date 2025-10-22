
import React, { useState } from 'react';
import { AppIdea } from '../types';
import { SaveIcon, SparklesIcon, SpinnerIcon, CheckCircleIcon } from './Icons';

interface AppIdeaGeneratorProps {
    onGenerate: (prompt: string) => void;
    isGenerating: boolean;
    isSaving: boolean;
    onSave: () => void;
    generatedAppIdea: AppIdea | null;
    hasContentToSave: boolean;
}

const AppIdeaGenerator: React.FC<AppIdeaGeneratorProps> = ({ 
    onGenerate, isGenerating, isSaving, onSave, generatedAppIdea, hasContentToSave 
}) => {
    const [prompt, setPrompt] = useState('');

    const handleGenerate = () => {
        if (prompt) {
            onGenerate(prompt);
        }
    };

    return (
        <div>
            <div>
                <label htmlFor="prompt" className="block text-sm font-medium text-gray-300 mb-1">App Concept</label>
                <textarea
                    id="prompt"
                    value={prompt}
                    onChange={(e) => setPrompt(e.target.value)}
                    placeholder="e.g., An app that uses AI to create personalized workout plans"
                    className="w-full bg-gray-700 text-white border border-gray-600 rounded-md px-3 py-2 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                    rows={3}
                />
            </div>
            <button
                onClick={handleGenerate}
                disabled={isGenerating || !prompt}
                className="w-full mt-2 flex items-center justify-center bg-purple-600 hover:bg-purple-500 disabled:bg-purple-800/50 disabled:cursor-not-allowed text-white font-bold py-2.5 px-4 rounded-md transition-colors duration-200"
            >
                {isGenerating ? <SpinnerIcon /> : <SparklesIcon className="w-5 h-5 mr-2" />}
                {isGenerating ? 'Generating...' : 'Generate App Idea'}
            </button>

            {generatedAppIdea && (
                <div className="mt-6 border-t border-gray-700 pt-6">
                    <div className="flex justify-between items-start mb-4">
                        <div>
                            <h3 className="text-2xl font-bold text-white">{generatedAppIdea.name}</h3>
                            <p className="text-gray-400 mt-1">{generatedAppIdea.description}</p>
                        </div>
                        <button
                            onClick={onSave}
                            disabled={isSaving || !hasContentToSave}
                            className="flex-shrink-0 flex items-center bg-indigo-600 hover:bg-indigo-500 disabled:bg-indigo-800/50 disabled:cursor-not-allowed text-white font-semibold py-2 px-4 rounded-md transition-colors duration-200 ml-4"
                        >
                            {isSaving ? <SpinnerIcon /> : <SaveIcon className="w-5 h-5 mr-2" />}
                            {isSaving ? 'Saving...' : 'Save to Drive'}
                        </button>
                    </div>

                    <div className="grid md:grid-cols-2 gap-6 mt-4">
                        <div className="bg-gray-900/50 p-4 rounded-lg">
                            <h4 className="font-semibold text-lg text-indigo-300 mb-2">Key Features</h4>
                            <ul className="space-y-2">
                                {generatedAppIdea.features.map((feature, index) => (
                                    <li key={index} className="flex items-start">
                                        <CheckCircleIcon className="w-5 h-5 text-green-400 mr-2 mt-0.5 flex-shrink-0" />
                                        <span className="text-gray-300">{feature}</span>
                                    </li>
                                ))}
                            </ul>
                        </div>
                         <div className="bg-gray-900/50 p-4 rounded-lg flex flex-col items-center justify-center">
                            <h4 className="font-semibold text-lg text-indigo-300 mb-2">Generated Logo</h4>
                            {generatedAppIdea.imageDataUrl ? (
                                <img src={generatedAppIdea.imageDataUrl} alt="Generated App Logo" className="w-48 h-48 rounded-lg object-cover bg-gray-700" />
                            ) : (
                                <div className="w-48 h-48 rounded-lg bg-gray-700 flex items-center justify-center">
                                    <SpinnerIcon />
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default AppIdeaGenerator;
