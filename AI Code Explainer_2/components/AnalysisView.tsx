
import React, { useState, useMemo } from 'react';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { atomDark } from 'react-syntax-highlighter/dist/esm/styles/prism';
import type { FileAnalysis, LineExplanation } from '../types';
import { FunctionIcon, ClassIcon, DependencyIcon, SummaryIcon, BackIcon } from './icons';

interface AnalysisViewProps {
    file: File;
    analysis: FileAnalysis;
    explanations: LineExplanation[];
    onReset: () => void;
}

const SummaryView: React.FC<{ analysis: FileAnalysis }> = ({ analysis }) => (
    <div className="flex flex-col gap-6">
        <div>
            <h3 className="text-lg font-semibold text-sky-400 flex items-center gap-2 mb-2"><SummaryIcon className="h-5 w-5"/> File Summary</h3>
            <p className="text-slate-300 bg-slate-800/50 p-3 rounded-md">{analysis.summary}</p>
        </div>
        {analysis.dependencies.length > 0 && (
            <div>
                <h3 className="text-lg font-semibold text-sky-400 flex items-center gap-2 mb-2"><DependencyIcon className="h-5 w-5"/> Dependencies</h3>
                <ul className="list-disc list-inside text-slate-300 pl-2 space-y-1">
                    {analysis.dependencies.map((dep, i) => <li key={i} className="bg-slate-800/50 p-2 rounded-md font-mono text-sm">{dep}</li>)}
                </ul>
            </div>
        )}
        {analysis.functions.length > 0 && (
            <div>
                <h3 className="text-lg font-semibold text-sky-400 flex items-center gap-2 mb-2"><FunctionIcon className="h-5 w-5"/> Functions</h3>
                <div className="space-y-3">
                    {analysis.functions.map((func, i) => (
                        <div key={i} className="bg-slate-800/50 p-3 rounded-md">
                            <p className="font-semibold font-mono text-slate-100">{func.name}({func.parameters.join(', ')})</p>
                            <p className="text-slate-400 text-sm mt-1">{func.description}</p>
                        </div>
                    ))}
                </div>
            </div>
        )}
         {analysis.classes.length > 0 && (
            <div>
                <h3 className="text-lg font-semibold text-sky-400 flex items-center gap-2 mb-2"><ClassIcon className="h-5 w-5"/> Classes</h3>
                <div className="space-y-3">
                    {analysis.classes.map((cls, i) => (
                        <div key={i} className="bg-slate-800/50 p-3 rounded-md">
                            <p className="font-semibold font-mono text-slate-100">{cls.name}</p>
                             <div className="text-slate-400 text-sm mt-2">
                               {cls.properties.length > 0 && <p><strong>Properties:</strong> {cls.properties.join(', ')}</p>}
                               {cls.methods.length > 0 && <p><strong>Methods:</strong> {cls.methods.join(', ')}</p>}
                             </div>
                        </div>
                    ))}
                </div>
            </div>
        )}
    </div>
);


const ExplanationView: React.FC<{ explanation: LineExplanation, onBack: () => void }> = ({ explanation, onBack }) => (
    <div>
        <button onClick={onBack} className="flex items-center gap-2 text-sm text-sky-400 hover:text-sky-300 mb-4 font-semibold">
            <BackIcon className="h-4 w-4" />
            Back to Summary
        </button>
        <h3 className="text-lg font-semibold text-sky-400 mb-2">Line {explanation.line}</h3>
        <pre className="bg-slate-800/50 p-3 rounded-md text-sm font-mono text-slate-200 overflow-x-auto mb-4"><code>{explanation.code}</code></pre>
        <p className="text-slate-300 bg-slate-800/50 p-3 rounded-md">{explanation.explanation}</p>
    </div>
);


export const AnalysisView: React.FC<AnalysisViewProps> = ({ file, analysis, explanations }) => {
    const [selectedLine, setSelectedLine] = useState<number | null>(null);
    
    const codeString = useMemo(() => explanations.map(e => e.code).join('\n'), [explanations]);

    const handleLineClick = (lineNumber: number) => {
        setSelectedLine(lineNumber);
    };

    const selectedExplanation = useMemo(() => {
        if (selectedLine === null) return null;
        return explanations.find(e => e.line === selectedLine);
    }, [selectedLine, explanations]);

    return (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 h-[calc(100vh-8rem)]">
            {/* Code View */}
            <div className="lg:col-span-7 h-full bg-slate-800 rounded-xl overflow-hidden shadow-lg">
                <div className="p-4 bg-slate-900/70 border-b border-slate-700 font-mono text-sm text-slate-300">{file.name}</div>
                <div className="h-[calc(100%-3.5rem)] overflow-auto">
                    <SyntaxHighlighter
                        language={analysis.language}
                        style={atomDark}
                        showLineNumbers
                        wrapLines={true}
                        lineProps={(lineNumber) => {
                            const style: React.CSSProperties = { display: 'block', width: '100%', cursor: 'pointer' };
                             if (lineNumber === selectedLine) {
                                style.backgroundColor = 'rgba(56, 189, 248, 0.15)'; // bg-sky-500/15
                            }
                            return {
                                style,
                                onClick: () => handleLineClick(lineNumber),
                            };
                        }}
                    >
                        {codeString}
                    </SyntaxHighlighter>
                </div>
            </div>

            {/* Analysis/Explanation View */}
            <div className="lg:col-span-5 h-full bg-slate-800/50 rounded-xl shadow-lg">
                 <div className="p-4 h-full overflow-y-auto">
                    {selectedExplanation ? 
                        <ExplanationView explanation={selectedExplanation} onBack={() => setSelectedLine(null)} /> : 
                        <SummaryView analysis={analysis} />
                    }
                 </div>
            </div>
        </div>
    );
};
