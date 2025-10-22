import React, { useState } from 'react';
import { SparklesIcon } from './IconComponents';
import { useAppContext } from '../state/appContext';

interface ClaimInputProps {
    onStartExperiment: (claim: string) => void;
    isLoading: boolean;
}

const ClaimInput: React.FC<ClaimInputProps> = ({ onStartExperiment, isLoading }) => {
    const { dispatch } = useAppContext();
    const [claim, setClaim] = useState<string>('');
    const [placeholder, setPlaceholder] = useState<string>("e.g., 'AI should have the same rights as humans.'");

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (claim.trim() && !isLoading) {
            // Clear any previous errors when starting a new experiment
            dispatch({ type: 'CLEAR_ERROR' });
            onStartExperiment(claim.trim());
        }
    };
    
    const handlePlaceholderClick = () => {
        if (!claim) {
           setClaim(placeholder.replace("e.g., '", "").replace(".'", ""));
           setPlaceholder("");
        }
    }

    return (
        <div className="p-6 my-6 bg-gray-800/50 rounded-lg max-w-4xl mx-auto border border-gray-700">
            <form onSubmit={handleSubmit}>
                <label htmlFor="claim-input" className="block text-lg font-semibold mb-2 text-gray-300">
                    Enter a Claim to Investigate
                </label>
                <div className="relative">
                    <textarea
                        id="claim-input"
                        value={claim}
                        onChange={(e) => setClaim(e.target.value)}
                        placeholder={placeholder}
                        onFocus={handlePlaceholderClick}
                        className="w-full bg-gray-900 border border-gray-600 rounded-md p-3 focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition duration-200 resize-none h-24 text-gray-100"
                        disabled={isLoading}
                    />
                </div>
                <button
                    type="submit"
                    disabled={isLoading || !claim.trim()}
                    className="mt-4 w-full flex items-center justify-center gap-2 bg-gradient-to-r from-purple-600 to-blue-600 text-white font-bold py-3 px-4 rounded-md hover:from-purple-700 hover:to-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition duration-300"
                >
                    {isLoading ? 'Analyzing...' : 'Begin Adversarial Dialogue'}
                    <SparklesIcon />
                </button>
            </form>
        </div>
    );
};

export default ClaimInput;
