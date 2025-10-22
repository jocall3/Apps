
import React, { useState, useMemo, useEffect } from 'react';
// FIX: Replaced AxiomsContent with ModulesContent and added ModuleState for type safety.
import { type ModulesContent, type SynthesizedParadigms, type ModuleState } from '../types';
// FIX: Replaced non-existent CORE_AXIOMS with CORE_MODULES.
import { CORE_MODULES } from '../constants';
import { ClearIcon, CircuitIcon } from './Icons';
import LoadingSpinner from './LoadingSpinner';

interface ParadigmSynthesizerProps {
  isOpen: boolean;
  onClose: () => void;
  // FIX: Updated prop type from AxiomsContent to ModulesContent.
  axiomsContent: ModulesContent;
  onSynthesize: (selectedIndices: number[]) => void;
  synthesizedParadigms: SynthesizedParadigms;
}

const ParadigmSynthesizer: React.FC<ParadigmSynthesizerProps> = ({
  isOpen,
  onClose,
  axiomsContent,
  onSynthesize,
  synthesizedParadigms,
}) => {
  const [selectedIndices, setSelectedIndices] = useState<number[]>([]);

  const explainedAxioms = useMemo(() => {
    return Object.entries(axiomsContent)
      // FIX: Explicitly typed 'content' as ModuleState to resolve property access error.
      .filter(([, content]: [string, ModuleState]) => content.status === 'success')
      .map(([index]) => parseInt(index, 10));
  }, [axiomsContent]);
  
  const currentSynthesisKey = useMemo(() => {
    if (selectedIndices.length < 2) return null;
    return [...selectedIndices].sort((a, b) => a - b).join('-');
  }, [selectedIndices]);

  const synthesisResult = currentSynthesisKey ? synthesizedParadigms[currentSynthesisKey] : undefined;

  useEffect(() => {
    if (isOpen) {
      setSelectedIndices([]);
    }
  }, [isOpen]);

  const toggleSelection = (index: number) => {
    setSelectedIndices(prev => {
      if (prev.includes(index)) {
        return prev.filter(i => i !== index);
      }
      if (prev.length < 4) {
        return [...prev, index];
      }
      return prev;
    });
  };
  
  const handleSynthesizeClick = () => {
    if (selectedIndices.length >= 2 && synthesisResult?.status !== 'success' && synthesisResult?.status !== 'loading') {
      onSynthesize(selectedIndices);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="modal-backdrop" onClick={onClose} role="dialog" aria-modal="true" aria-labelledby="synthesizer-title">
      <div className="modal-content !max-w-4xl w-full h-[85vh] flex flex-col !text-left" onClick={e => e.stopPropagation()}>
        <button onClick={onClose} className="absolute top-4 right-4 text-slate-500 hover:text-slate-800 z-20" aria-label="Close Synthesizer">
          <ClearIcon />
        </button>
        <h2 id="synthesizer-title" className="text-3xl font-bold text-slate-800 font-sans mb-2 text-center">Paradigm Synthesizer</h2>
        <p className="text-slate-500 text-center mb-6">Select 2 to 4 axioms to generate a new language construct specification.</p>
        
        <div className="flex-grow flex flex-col md:flex-row gap-6 overflow-hidden">
          {/* Left Panel: Select Axioms */}
          <div className="md:w-1/3 flex flex-col border border-slate-200 rounded-lg p-4 bg-slate-50">
            <h3 className="text-lg font-semibold text-slate-700 mb-3 font-sans">Available Axioms ({explainedAxioms.length})</h3>
            <div className="flex-grow overflow-y-auto custom-scrollbar pr-2 space-y-2">
              {explainedAxioms.length > 0 ? explainedAxioms.map(index => {
                const isSelected = selectedIndices.includes(index);
                return (
                  <button 
                    key={index}
                    onClick={() => toggleSelection(index)}
                    className={`w-full text-left p-2 rounded-md text-sm transition-colors border ${isSelected ? 'bg-blue-100 border-blue-500 text-blue-800' : 'bg-white border-slate-300 hover:bg-slate-100 hover:border-slate-400'}`}
                  >
                    {/* FIX: Use CORE_MODULES instead of CORE_AXIOMS. */}
                    <span className="font-mono text-slate-500">Axiom {String(index + 1).padStart(2, '0')}:</span> {CORE_MODULES[index]}
                  </button>
                )
              }) : <p className="text-slate-500 italic text-sm">Formally define axioms in the main view to begin.</p>}
            </div>
          </div>

          {/* Right Panel: Synthesis & Result */}
          <div className="md:w-2/3 flex flex-col border border-slate-200 rounded-lg p-4 bg-white">
            <h3 className="text-lg font-semibold text-slate-700 mb-3 font-sans">Generated Specification</h3>
            <div className="flex-grow overflow-y-auto custom-scrollbar pr-2">
              {synthesisResult?.status === 'loading' ? (
                <div className="flex flex-col items-center justify-center h-full text-slate-500">
                  <LoadingSpinner size="lg" />
                  <p className="mt-4">Synthesizing specification...</p>
                </div>
              ) : synthesisResult?.status === 'error' ? (
                <div className="p-4 bg-red-100 text-red-700 rounded-md">
                  <h4 className="font-bold text-red-800">Synthesis Failed</h4>
                  <p className="mt-2 font-mono text-sm">{synthesisResult.error}</p>
                </div>
              ) : synthesisResult?.status === 'success' ? (
                <div className="prose max-w-none text-slate-700 whitespace-pre-wrap font-serif text-lg leading-relaxed">
                  {synthesisResult.specification}
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center h-full text-slate-400 text-center p-4">
                  <CircuitIcon />
                  <p className="mt-2 text-sm">Select axioms and generate a specification. The result will appear here.</p>
                </div>
              )}
            </div>
            <div className="mt-4 pt-4 border-t border-slate-200 flex justify-end">
              <button
                onClick={handleSynthesizeClick}
                disabled={selectedIndices.length < 2 || synthesisResult?.status === 'loading' || synthesisResult?.status === 'success'}
                className="flex items-center gap-2 px-4 py-2 bg-blue-600 border border-blue-700 text-white text-sm rounded-md hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
              >
                <CircuitIcon />
                {synthesisResult?.status === 'success' ? 'Synthesis Complete' : `Synthesize Paradigm (${selectedIndices.length})`}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ParadigmSynthesizer;
