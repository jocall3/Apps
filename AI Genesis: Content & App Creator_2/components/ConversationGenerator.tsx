
import React, { useState } from 'react';
import { Conversation } from '../types';
import { SaveIcon, SparklesIcon, SpinnerIcon } from './Icons';

interface ConversationGeneratorProps {
    onGenerate: (topic: string, characters: string) => void;
    isGenerating: boolean;
    isSaving: boolean;
    onSave: () => void;
    generatedConversation: Conversation | null;
    hasContentToSave: boolean;
}

const ConversationGenerator: React.FC<ConversationGeneratorProps> = ({ 
    onGenerate, isGenerating, isSaving, onSave, generatedConversation, hasContentToSave 
}) => {
    const [topic, setTopic] = useState('');
    const [characters, setCharacters] = useState('');

    const handleGenerate = () => {
        if (topic && characters) {
            onGenerate(topic, characters);
        }
    };

    return (
        <div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                <div>
                    <label htmlFor="topic" className="block text-sm font-medium text-gray-300 mb-1">Conversation Topic</label>
                    <input
                        id="topic"
                        type="text"
                        value={topic}
                        onChange={(e) => setTopic(e.target.value)}
                        placeholder="e.g., The future of space travel"
                        className="w-full bg-gray-700 text-white border border-gray-600 rounded-md px-3 py-2 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                    />
                </div>
                <div>
                    <label htmlFor="characters" className="block text-sm font-medium text-gray-300 mb-1">Characters</label>
                    <input
                        id="characters"
                        type="text"
                        value={characters}
                        onChange={(e) => setCharacters(e.target.value)}
                        placeholder="e.g., A skeptical scientist and an optimistic astronaut"
                        className="w-full bg-gray-700 text-white border border-gray-600 rounded-md px-3 py-2 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                    />
                </div>
            </div>
            <button
                onClick={handleGenerate}
                disabled={isGenerating || !topic || !characters}
                className="w-full flex items-center justify-center bg-purple-600 hover:bg-purple-500 disabled:bg-purple-800/50 disabled:cursor-not-allowed text-white font-bold py-2.5 px-4 rounded-md transition-colors duration-200"
            >
                {isGenerating ? <SpinnerIcon /> : <SparklesIcon className="w-5 h-5 mr-2" />}
                {isGenerating ? 'Generating...' : 'Generate Conversation'}
            </button>

            {generatedConversation && (
                <div className="mt-6 border-t border-gray-700 pt-6">
                    <div className="flex justify-between items-center mb-4">
                        <h3 className="text-2xl font-bold text-white">{generatedConversation.title}</h3>
                        <button
                            onClick={onSave}
                            disabled={isSaving || !hasContentToSave}
                            className="flex items-center bg-indigo-600 hover:bg-indigo-500 disabled:bg-indigo-800/50 disabled:cursor-not-allowed text-white font-semibold py-2 px-4 rounded-md transition-colors duration-200"
                        >
                            {isSaving ? <SpinnerIcon /> : <SaveIcon className="w-5 h-5 mr-2" />}
                            {isSaving ? 'Saving...' : 'Save to Drive'}
                        </button>
                    </div>
                    <div className="space-y-4 bg-gray-900/50 p-4 rounded-lg">
                        {generatedConversation.turns.map((turn, index) => (
                            <div key={index} className="flex flex-col">
                                <p className="font-bold text-indigo-300">{turn.character}</p>
                                <p className="text-gray-300 pl-2 border-l-2 border-gray-600">{turn.dialogue}</p>
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
};

export default ConversationGenerator;
