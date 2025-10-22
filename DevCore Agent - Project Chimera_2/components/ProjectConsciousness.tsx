
import React from 'react';
import { BrainCircuitIcon } from './icons/BrainCircuitIcon';

interface ProjectConsciousnessProps {
  knowledge: string | null;
}

const ProjectConsciousness: React.FC<ProjectConsciousnessProps> = ({ knowledge }) => {
  return (
    <div className="p-4 text-sm">
      <div className="flex items-center gap-2 text-slate-300 mb-3">
        <BrainCircuitIcon className="w-5 h-5 text-cyan-400" />
        <h3 className="font-semibold">Consciousness Model</h3>
      </div>
      {knowledge ? (
        <div className="bg-slate-900/50 rounded-md p-3 text-slate-400 space-y-2 whitespace-pre-wrap font-mono text-xs">
          {knowledge}
        </div>
      ) : (
        <div className="text-slate-500 text-center py-4">Awaiting project ingestion...</div>
      )}
    </div>
  );
};

export default ProjectConsciousness;
