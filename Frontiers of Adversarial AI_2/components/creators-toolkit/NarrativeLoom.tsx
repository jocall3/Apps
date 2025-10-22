
import React, { useState } from 'react';
import { useAppContext } from '../../state/appContext';
import { geminiService } from '../../services/geminiService';
import LoadingSpinner from '../LoadingSpinner';

const NarrativeLoom: React.FC = () => {
    const { state, dispatch } = useAppContext();
    const { analysis } = state;
    const [genre, setGenre] = useState<string>('Fable / Parable');
    const [story, setStory] = useState<string>('');
    const [isWeaving, setIsWeaving] = useState<boolean>(false);

    const handleWeaveStory = async () => {
        if (!analysis?.emergentSynthesis) {
            alert('An Emergent Synthesis must be generated before it can be woven into a narrative.');
            return;
        }
        setIsWeaving(true);
        setStory('');
        try {
            const generatedStory = await geminiService.generateNarrative(analysis.emergentSynthesis, genre);
            setStory(generatedStory);
        } catch (error: any) {
            dispatch({ type: 'SET_ERROR', payload: error });
        } finally {
            setIsWeaving(false);
        }
    };
    
    const synthesis = analysis?.emergentSynthesis;

    return (
        <div className="bg-gray-800/50 p-4 rounded-lg border border-gray-700 space-y-4">
            <div>
                <label htmlFor="synthesis-input" className="block text-xs font-medium text-gray-400 mb-1">Emergent Synthesis</label>
                <textarea
                    id="synthesis-input"
                    value={synthesis || 'Awaiting experiment conclusion...'}
                    readOnly
                    className="w-full bg-gray-900 border border-gray-600 rounded-md p-2 text-sm h-24 resize-none font-mono"
                />
            </div>
            <div>
                <label htmlFor="genre-select" className="block text-xs font-medium text-gray-400 mb-1">Select Genre</label>
                <select
                    id="genre-select"
                    value={genre}
                    onChange={(e) => setGenre(e.target.value)}
                    disabled={!synthesis || isWeaving}
                    className="w-full bg-gray-900 border border-gray-600 rounded-md p-2 text-sm focus:ring-1 focus:ring-purple-500"
                >
                    <option>Fable / Parable</option>
                    <option>Socratic Dialogue</option>
                    <option>Science Fiction Short Story</option>
                    <option>Memo from a strange corporation</option>
                </select>
            </div>
            <button
                onClick={handleWeaveStory}
                disabled={!synthesis || isWeaving}
                className="w-full bg-teal-600 hover:bg-teal-700 text-white font-semibold py-2 px-4 rounded-md transition duration-200 disabled:opacity-50 flex items-center justify-center gap-2"
            >
                {isWeaving ? <LoadingSpinner /> : 'Weave the Tale'}
            </button>
            {story && (
                 <div className="prose prose-invert prose-sm max-w-none text-gray-300 whitespace-pre-wrap p-4 bg-gray-900/50 rounded-md border border-gray-600">
                    <h4 className="font-semibold text-teal-300 mb-2">Woven Narrative:</h4>
                    {story}
                </div>
            )}
        </div>
    );
};

export default NarrativeLoom;
