
import React from 'react';
import { FileData, AnalysisData } from '../types';
import { CloseIcon, SparklesIcon, LoadingIcon } from './icons';

interface EditorPanelProps {
    isOpen: boolean;
    onClose: () => void;
    file: FileData | null;
    analysis: AnalysisData | null;
    isLoading: boolean;
    onAnalyze: () => void;
}

const EditorPanel: React.FC<EditorPanelProps> = ({ isOpen, onClose, file, analysis, isLoading, onAnalyze }) => {
    return (
        <aside className={`absolute top-0 right-0 h-full w-full md:w-1/2 lg:w-1/3 bg-slate-800/80 backdrop-blur-xl border-l border-slate-700 shadow-2xl transform transition-transform duration-300 ease-in-out z-20 ${isOpen ? 'translate-x-0' : 'translate-x-full'}`}>
            <div className="flex flex-col h-full">
                <header className="flex items-center justify-between p-4 border-b border-slate-700 flex-shrink-0">
                    <h2 className="text-lg font-semibold text-sky-400 truncate">{file?.name || 'Select a file'}</h2>
                    <button onClick={onClose} className="p-1 rounded-full hover:bg-slate-700 transition-colors">
                        <CloseIcon className="w-6 h-6" />
                    </button>
                </header>
                
                {file ? (
                    <div className="flex-grow overflow-y-auto p-4">
                        <div className="bg-slate-900 rounded-lg p-1 mb-4">
                           <pre className="text-sm text-slate-300 overflow-x-auto max-h-64 p-3 custom-scrollbar"><code>{file.content}</code></pre>
                        </div>

                        <button 
                            onClick={onAnalyze} 
                            disabled={isLoading}
                            className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700 transition-colors disabled:bg-indigo-400 disabled:cursor-not-allowed mb-4"
                        >
                            {isLoading ? <LoadingIcon className="w-5 h-5 animate-spin"/> : <SparklesIcon className="w-5 h-5" />}
                            <span>{isLoading ? 'Analyzing...' : 'Analyze with AI'}</span>
                        </button>

                        {analysis && (
                            <div className="space-y-4 text-sm">
                                <div>
                                    <h3 className="font-semibold text-sky-400 mb-1">Summary</h3>
                                    <p className="bg-slate-900/50 p-3 rounded-md">{analysis.summary}</p>
                                </div>
                                <div>
                                    <h3 className="font-semibold text-sky-400 mb-1">Key Components</h3>
                                    <ul className="list-disc list-inside bg-slate-900/50 p-3 rounded-md">
                                        {analysis.keyComponents.map((item, index) => <li key={index}>{item}</li>)}
                                    </ul>
                                </div>
                                <div>
                                    <h3 className="font-semibold text-sky-400 mb-1">Potential Dependencies</h3>
                                    <ul className="list-disc list-inside bg-slate-900/50 p-3 rounded-md">
                                        {analysis.dependencies.length > 0 ? analysis.dependencies.map((item, index) => <li key={index}>{item}</li>) : <li>None detected.</li>}
                                    </ul>
                                </div>
                            </div>
                        )}
                    </div>
                ) : (
                    <div className="flex-grow flex items-center justify-center text-slate-500">
                        <p>Select a node to view its content and analyze it.</p>
                    </div>
                )}
            </div>
            <style>{`
                .custom-scrollbar::-webkit-scrollbar {
                    width: 8px;
                    height: 8px;
                }
                .custom-scrollbar::-webkit-scrollbar-track {
                    background: transparent;
                }
                .custom-scrollbar::-webkit-scrollbar-thumb {
                    background-color: #475569; /* slate-600 */
                    border-radius: 20px;
                    border: 3px solid transparent;
                }
            `}</style>
        </aside>
    );
};

export default EditorPanel;
