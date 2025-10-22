import React from 'react';
import LoadingSpinner from './LoadingSpinner';
import { GeneratedConceptState } from '../types';

interface ConceptCardProps {
  title: string;
  index: number;
  onClick: () => void;
  isActive: boolean;
  status: GeneratedConceptState;
}

const StatusIcon: React.FC<{ status: GeneratedConceptState }> = ({ status }) => {
    switch(status) {
        case 'loading':
            return <div className="h-5 w-5"><LoadingSpinner size="sm" /></div>;
        case 'success':
            return <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-green-400" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" /></svg>;
        case 'error':
            return <svg xmlns="http://www.w.org/2000/svg" className="h-5 w-5 text-red-500" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" /></svg>;
        case 'pending':
        default:
            return <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-slate-600" viewBox="0 0 20 20" fill="currentColor"><path d="M10 2a8 8 0 100 16 8 8 0 000-16zM2 10a8 8 0 1116 0 8 8 0 01-16 0z" /></svg>;
    }
};


const ConceptCard: React.FC<ConceptCardProps> = ({ title, index, onClick, isActive, status }) => {
  let stateClasses = 'border-slate-700 bg-slate-800 hover:border-blue-500';
  if (isActive) {
    stateClasses = 'border-blue-500 bg-blue-900/50 ring-2 ring-blue-500';
  } else if (status === 'success') {
    stateClasses = 'border-green-800 bg-green-900/30 hover:border-green-500';
  } else if (status === 'error') {
     stateClasses = 'border-red-800 bg-red-900/30 hover:border-red-500';
  }


  return (
    <button
      onClick={onClick}
      className={`module-card w-full p-3 text-left rounded-lg flex items-center gap-3 transition-all duration-300 ${stateClasses}`}
      aria-current={isActive ? "page" : undefined}
    >
      <div className="flex-shrink-0">
          <StatusIcon status={status} />
      </div>
      <div className="flex-grow overflow-hidden">
        <span className="text-xs font-mono text-slate-400">
          Concept {String(index).padStart(2, '0')}
        </span>
        <p className={`font-semibold text-sm mt-0.5 truncate ${isActive ? 'text-blue-200' : 'text-slate-200'}`}>
          {title}
        </p>
      </div>
    </button>
  );
};

export default ConceptCard;