import React from 'react';
import type { DialogueEntry, AnalysisResult } from '../types';
import DialogueCard from './DialogueCard';
import AnalysisSection from './AnalysisSection';
import LoadingSpinner from './LoadingSpinner';

interface ExperimentViewProps {
    dialogue: DialogueEntry[];
    analysis: AnalysisResult | null;
    isLoading: boolean;
    currentStep: string;
}

const ExperimentView: React.FC<ExperimentViewProps> = ({ dialogue, analysis, isLoading, currentStep }) => {
    // The ErrorDisplay component is now rendered at a higher level in App.tsx
    // so we don't need to handle the error state here.

    if (dialogue.length === 0 && !isLoading) {
        return (
            <div className="text-center py-10 text-gray-500">
                <p>The experiment will appear here once a claim is submitted.</p>
            </div>
        );
    }

    return (
        <div className="max-w-4xl mx-auto px-4 space-y-6">
            {dialogue.map(entry => (
                <DialogueCard key={entry.id} entry={entry} />
            ))}
            {isLoading && (
                <div className="flex flex-col items-center justify-center p-6 bg-gray-800/30 rounded-lg border border-dashed border-gray-600">
                    <LoadingSpinner />
                    <p className="mt-3 text-purple-300 animate-pulse">{currentStep}</p>
                </div>
            )}
            {analysis && <AnalysisSection analysis={analysis} />}
        </div>
    );
};

export default ExperimentView;
