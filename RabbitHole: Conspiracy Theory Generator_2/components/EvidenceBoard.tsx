
import React from 'react';
import { Evidence } from '../types';
import { EvidenceCard } from './EvidenceCard';

interface EvidenceBoardProps {
  evidence: Evidence[];
}

export const EvidenceBoard: React.FC<EvidenceBoardProps> = ({ evidence }) => {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 animate-fade-in">
      {evidence.map((item, index) => (
        <EvidenceCard key={index} evidence={item} />
      ))}
    </div>
  );
};
