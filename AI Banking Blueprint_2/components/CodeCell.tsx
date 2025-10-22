
import React from 'react';
import { EyeIcon } from './Icons';
import LoadingSpinner from './LoadingSpinner';
import { type AnalysisResult } from '../types';

interface ImplementationCellProps {
  title: string;
  pattern: string;
  analysisState?: AnalysisResult;
  onAnalyze: () => void;
}

const ImplementationCell: React.FC<ImplementationCellProps> = ({ title, pattern, analysisState, onAnalyze }) => {
  const renderOutput = () => {
    if (!analysisState) return null;

    switch (analysisState.status) {
      case 'loading':
        return (
          <div className="flex items-center justify-center p-4">
            <LoadingSpinner size="sm" />
            <span className="ml-2 text-slate-500">Analyzing Architecture...</span>
          </div>
        );
      case 'error':
        return (
          <div className="p-4 bg-red-50">
            <h4 className="font-semibold text-red-700">Analysis Failed</h4>
            <pre className="whitespace-pre-wrap font-mono text-sm text-red-600 mt-2">
              {analysisState.error}
            </pre>
          </div>
        );
      case 'success':
        return (
          <div className="p-4 bg-slate-50">
             <h4 className="font-semibold text-slate-700 mb-2 font-sans">Formal Architectural Analysis:</h4>
            <div className="whitespace-pre-wrap font-sans text-sm text-slate-600 leading-relaxed">
              {analysisState.analysis || 'The analysis yielded no results.'}
            </div>
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <div className="bg-white rounded-lg border border-slate-300 shadow-sm overflow-hidden not-prose">
      <div className="bg-slate-100 px-4 py-2 text-sm text-slate-700 font-sans font-semibold flex justify-between items-center border-b border-slate-200">
        <span>{title}</span>
        <button
          onClick={onAnalyze}
          disabled={analysisState?.status === 'loading'}
          className="flex items-center gap-1.5 px-3 py-1 bg-white border border-slate-300 text-slate-700 rounded-md hover:bg-slate-100 hover:border-slate-400 disabled:opacity-50 disabled:cursor-wait transition-colors text-xs"
          aria-label="Analyze Implementation"
        >
          <EyeIcon />
          <span>Analyze</span>
        </button>
      </div>
      <div className="relative">
        <pre><code className="language-python">{pattern}</code></pre>
      </div>
      {analysisState && <div className="border-t border-slate-200">{renderOutput()}</div>}
    </div>
  );
};

export default ImplementationCell;
