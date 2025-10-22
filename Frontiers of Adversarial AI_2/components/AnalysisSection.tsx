
import React from 'react';
import type { AnalysisResult } from '../types';
import { ObserverIcon } from './IconComponents';

interface AnalysisSectionProps {
    analysis: AnalysisResult;
}

const AnalysisCard: React.FC<{ title: string; content: string }> = ({ title, content }) => (
    <div className="bg-gray-800/30 p-4 rounded-md border border-gray-700">
        <h4 className="font-semibold text-purple-300 mb-2">{title}</h4>
        <p className="text-gray-300 text-sm">{content}</p>
    </div>
);

const AnalysisSection: React.FC<AnalysisSectionProps> = ({ analysis }) => {
    return (
        <div className="mt-8 p-6 bg-gray-800/50 rounded-lg border border-yellow-500/50 animate-fade-in">
            <div className="flex items-center gap-3 mb-4">
                <ObserverIcon />
                <h2 className="text-2xl font-bold text-yellow-300">Meta-Analysis & Conclusions</h2>
            </div>
            <div className="space-y-4">
                <AnalysisCard title="Fact vs. Opinion" content={analysis.factVsOpinion} />
                <AnalysisCard title="Paradox as a Diagnostic Tool" content={analysis.paradoxAnalysis} />
                <AnalysisCard title="Emergent Synthesis" content={analysis.emergentSynthesis} />
                <div className="bg-gray-900/50 p-4 rounded-md border border-gray-600">
                    <h4 className="font-semibold text-teal-300 mb-2">Final Conclusion</h4>
                    <p className="text-gray-200 font-medium">{analysis.conclusion}</p>
                </div>
            </div>
        </div>
    );
};

export default AnalysisSection;
