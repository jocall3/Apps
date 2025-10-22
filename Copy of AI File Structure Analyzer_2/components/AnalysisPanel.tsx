
import React from 'react';
import { AnalysisResult, Segment } from '../types';

interface AnalysisPanelProps {
  analysis: AnalysisResult | null;
  isLoading: boolean;
  error: string | null;
  selectedSegment: Segment | null;
  onSelectSegment: (segment: Segment) => void;
}

const Placeholder = () => (
    <div className="flex flex-col items-center justify-center h-full text-center text-gray-500 p-4">
         <svg xmlns="http://www.w3.org/2000/svg" className="h-16 w-16 mb-4 opacity-50" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M9.75 3.104v5.714a2.25 2.25 0 01-.659 1.591L5 14.5M9.75 3.104c.251.023.501.05.75.082m.75.082a24.301 24.301 0 014.5 0m4.5 0a24.301 24.301 0 01-4.5 0m-4.5 0v.742c0 .573.233 1.12.644 1.512l3.256 3.256a2.25 2.25 0 001.591.659h5.192a2.25 2.25 0 002.25-2.25v-5.714a2.25 2.25 0 00-2.25-2.25H15M9.75 3.104a2.25 2.25 0 00-2.25-2.25H7.5a2.25 2.25 0 00-2.25 2.25v7.5A2.25 2.25 0 007.5 15h7.5a2.25 2.25 0 002.25-2.25v-7.5a2.25 2.25 0 00-2.25-2.25H12a2.25 2.25 0 00-2.25 2.25" />
        </svg>
        <h3 className="text-xl font-semibold">Analysis Results</h3>
        <p className="mt-2 max-w-sm">
            The structural analysis of your file will appear here. Paste some content into the editor and click "Analyze".
        </p>
    </div>
);

const LoadingSkeleton = () => (
    <div className="p-4 animate-pulse">
        <div className="h-6 bg-gray-700 rounded w-1/4 mb-4"></div>
        <div className="h-4 bg-gray-700 rounded w-full mb-2"></div>
        <div className="h-4 bg-gray-700 rounded w-5/6 mb-6"></div>
        <div className="space-y-2 mt-8">
            {[...Array(5)].map((_, i) => (
                <div key={i} className="h-20 w-full bg-gray-700 rounded"></div>
            ))}
        </div>
    </div>
);

const ErrorDisplay = ({ message }: { message: string }) => (
    <div className="p-4 m-4 bg-red-900/50 border border-red-500 rounded-lg text-red-300">
        <h4 className="font-bold mb-2">Analysis Failed</h4>
        <p className="font-mono text-sm">{message}</p>
    </div>
);

const getSegmentTypeStyle = (type: string) => {
    const typeLower = type.toLowerCase();
    if (typeLower.includes('component')) return 'bg-blue-500/30 text-blue-300 border-blue-400';
    if (typeLower.includes('hook') || typeLower.includes('effect')) return 'bg-green-500/30 text-green-300 border-green-400';
    if (typeLower.includes('function') || typeLower.includes('method')) return 'bg-purple-500/30 text-purple-300 border-purple-400';
    if (typeLower.includes('state') || typeLower.includes('import')) return 'bg-teal-500/30 text-teal-300 border-teal-400';
    return 'bg-gray-500/30 text-gray-300 border-gray-400';
};

export const AnalysisPanel: React.FC<AnalysisPanelProps> = ({ analysis, isLoading, error, selectedSegment, onSelectSegment }) => {
    
    const handleSave = () => {
        if (!analysis) return;
        const blob = new Blob([JSON.stringify(analysis, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'file-analysis.ai.json';
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    };

    const renderContent = () => {
        if (isLoading) return <LoadingSkeleton />;
        if (error) return <ErrorDisplay message={error} />;
        if (!analysis) return <Placeholder />;

        return (
            <div className="divide-y divide-gray-700">
                <div className="p-4">
                    <h3 className="text-lg font-bold text-gray-100 uppercase tracking-wider">{analysis.fileType} Analysis</h3>
                    <div className="mt-4 p-4 bg-gray-900/50 rounded-lg border border-gray-700/50">
                        <h4 className="font-semibold text-indigo-300">The Story of this File</h4>
                        <p className="mt-2 text-gray-300 text-sm leading-relaxed whitespace-pre-wrap">{analysis.story}</p>
                    </div>
                </div>
                <div>
                     <h4 className="p-4 text-base font-semibold text-gray-300 uppercase tracking-wider bg-gray-800/50">Identified Segments</h4>
                     <ul className="overflow-y-auto" style={{maxHeight: 'calc(100vh - 400px)'}}>
                        {analysis.segments.map(segment => (
                            <li key={segment.start} id={`analysis-card-${segment.start}`}>
                                <button
                                    onClick={() => onSelectSegment(segment)}
                                    className={`w-full text-left p-4 transition-all duration-300 border-l-4 ${selectedSegment?.start === segment.start ? 'border-indigo-400 bg-gray-700/80' : 'border-transparent hover:bg-gray-700/40'}`}
                                >
                                    <div className="flex justify-between items-center">
                                      <h5 className="font-semibold text-gray-100">{segment.name}</h5>
                                      <span className={`text-xs font-medium px-2 py-0.5 rounded-full border ${getSegmentTypeStyle(segment.segmentType)}`}>
                                        {segment.segmentType}
                                      </span>
                                    </div>
                                    <p className="text-sm text-gray-400 mt-2">{segment.summary}</p>
                                </button>
                            </li>
                        ))}
                    </ul>
                </div>
            </div>
        );
    }
    
    return (
        <div className="flex flex-col h-full bg-gray-800/50 rounded-lg overflow-hidden border border-gray-700 relative z-10">
            <div className="flex-shrink-0 p-3 bg-gray-800 border-b border-gray-700 flex justify-between items-center">
                <h2 className="text-lg font-semibold text-gray-200">AI Analysis</h2>
                <button
                    onClick={handleSave}
                    disabled={!analysis || isLoading}
                    className="px-4 py-2 bg-green-600 text-white font-semibold rounded-md hover:bg-green-500 disabled:bg-green-800 disabled:cursor-not-allowed transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-900 focus:ring-green-500"
                >
                    Save Analysis
                </button>
            </div>
            <div className="flex-grow overflow-y-auto">
                {renderContent()}
            </div>
        </div>
    );
};
