import React from 'react';
import ConceptCard from './TableOfContents';
import { type AIOsConcept, GeneratedConcept } from '../types';

interface ConceptIndexProps {
  concepts: AIOsConcept[];
  onSelectConcept: (id: number) => void;
  activeConceptId: number | null;
  generatedContent: Record<number, GeneratedConcept>;
}

const ConceptIndex: React.FC<ConceptIndexProps> = ({ concepts, onSelectConcept, activeConceptId, generatedContent }) => {
  return (
    <div className="w-full h-full flex flex-col bg-slate-800/50 border border-slate-700 rounded-lg p-4 shadow-2xl shadow-black/30">
        <div className="text-left mb-4 px-2">
            <h2 className="text-2xl font-bold text-slate-200 font-sans">Table of Contents</h2>
            <p className="text-slate-400 mt-1 text-sm">
              The 70 daemons of the AI's mind.
            </p>
        </div>
        <div className="flex-grow w-full overflow-y-auto custom-scrollbar pr-2 pb-4 space-y-2">
          {concepts.map((concept) => (
              <ConceptCard
                  key={concept.id}
                  title={concept.title}
                  index={concept.id}
                  onClick={() => onSelectConcept(concept.id)}
                  isActive={activeConceptId === concept.id}
                  status={generatedContent[concept.id]?.status || 'pending'}
              />
          ))}
        </div>
    </div>
  );
};

export default ConceptIndex;