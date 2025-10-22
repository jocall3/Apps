import React from 'react';
import { type ModuleState } from '../types';
import LoadingSpinner from './LoadingSpinner';
import ImplementationCell from './CodeCell';

interface ModuleDisplayProps {
  title: string;
  moduleState: ModuleState;
  moduleNumber: number;
  onRetry: () => void;
  onAnalyzePattern: (pattern: string) => void;
}

const ModuleDisplay: React.FC<ModuleDisplayProps> = ({ 
  title, moduleState, moduleNumber, onRetry, onAnalyzePattern
}) => {

  const renderContent = () => {
    switch (moduleState.status) {
      case 'loading':
      case 'idle':
        return <div role="status" className="flex flex-col items-center justify-center h-full text-slate-500"><LoadingSpinner size="lg" /> <p className="mt-4 text-lg">Generating Module Specification...</p></div>;
      case 'error':
        return (
          <div role="alert" className="text-center text-red-700 bg-red-100 border border-red-300 p-6 rounded-lg">
            <h3 className="text-xl font-semibold mb-2">Error Generating Module</h3>
            <p className="mb-4">{moduleState.error}</p>
            <button
                onClick={onRetry}
                className="bg-red-500 hover:bg-red-600 text-white font-bold py-2 px-4 rounded transition-colors"
            >
                Retry
            </button>
          </div>
        );
      case 'success':
        return (
          <div className="space-y-10 prose">
            {moduleState.introduction && (
              <section aria-labelledby="intro-heading">
                <h3 id="intro-heading" className="text-2xl font-semibold text-slate-800 mb-4 font-sans border-b pb-2">Introduction</h3>
                <p className="text-slate-700 whitespace-pre-wrap text-base leading-relaxed">
                  {moduleState.introduction}
                </p>
              </section>
            )}

             {moduleState.coreConcepts && (
              <section aria-labelledby="concepts-heading">
                <h3 id="concepts-heading" className="text-2xl font-semibold text-slate-800 mb-4 font-sans border-b pb-2">Core Concepts</h3>
                <div className="text-slate-700 whitespace-pre-wrap text-base leading-relaxed bg-slate-50 p-4 rounded-md border">
                  {moduleState.coreConcepts}
                </div>
              </section>
            )}

            {moduleState.implementations && moduleState.implementations.length > 0 && (
                 <section aria-labelledby="implementation-heading">
                    <h3 id="implementation-heading" className="text-2xl font-semibold text-slate-800 mb-4 font-sans border-b pb-2">Implementation Patterns</h3>
                    <div className="space-y-6">
                        {moduleState.implementations.map((impl, index) => (
                             <ImplementationCell
                                key={index}
                                title={impl.title}
                                pattern={impl.code}
                                analysisState={moduleState.analyses?.[impl.code]}
                                onAnalyze={() => onAnalyzePattern(impl.code)}
                            />
                        ))}
                    </div>
                </section>
            )}

            {moduleState.strategicImplication && (
              <section aria-labelledby="implication-heading" className="p-6 bg-blue-50/70 border border-blue-200 rounded-lg">
                <h4 id="implication-heading" className="text-lg font-semibold text-blue-800 mb-3 font-sans">Strategic Implication</h4>
                <blockquote className="border-l-0 p-0 bg-transparent text-slate-700 italic text-xl font-serif">"{moduleState.strategicImplication}"</blockquote>
              </section>
            )}
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <article className="flex-grow bg-white border border-slate-200 rounded-lg p-6 lg:p-8 shadow-sm overflow-y-auto custom-scrollbar">
      <header className="border-b border-slate-300 pb-4 mb-8">
        <h2 className="text-4xl font-bold text-slate-900 font-sans">
          <span className="text-slate-500 text-3xl block font-normal">Pillar {String(moduleNumber).padStart(2, '0')}</span>
          {title.split(': ')[1]}
        </h2>
      </header>
      <div className="min-h-[400px]" aria-live="polite">
        {renderContent()}
      </div>
    </article>
  );
};

export default ModuleDisplay;
