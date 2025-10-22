import React from 'react';
import LoadingSpinner from './LoadingSpinner';

interface ModuleCardProps {
  title: string;
  index: number;
  status: 'idle' | 'loading' | 'success' | 'error';
  onClick: () => void;
  isActive: boolean;
}

const ModuleCard: React.FC<ModuleCardProps> = ({ title, index, status, onClick, isActive }) => {
  const isUnseen = status === 'idle';
  const isLoading = status === 'loading';
  const isSuccess = status === 'success';
  const isError = status === 'error';

  let stateClasses = 'border-slate-300 bg-white/50';
  if (isUnseen) stateClasses = 'border-blue-400/80 module-card-unseen';
  if (isLoading) stateClasses = 'border-slate-400 cursor-wait';
  if (isSuccess) stateClasses = 'border-slate-300 bg-white';
  if (isError) stateClasses = 'border-red-400 bg-red-50';
  if (isActive) stateClasses = 'border-blue-500 bg-blue-50 ring-2 ring-blue-500';


  return (
    <button
      onClick={onClick}
      disabled={isLoading}
      className={`module-card w-full p-4 text-left rounded-lg flex flex-col justify-between transition-all duration-300 ${stateClasses}`}
      aria-current={isActive ? "page" : undefined}
    >
      <div className="flex-grow">
        {isLoading ? (
          <div className="flex flex-col items-start h-full justify-center">
            <LoadingSpinner size="sm" />
            <span className="text-xs mt-2 text-slate-500">Loading Pillar...</span>
          </div>
        ) : (
          <>
            <span className="text-xs font-mono text-slate-500">
              Pillar {String(index + 1).padStart(2, '0')}
            </span>
            <p className={`font-semibold text-md mt-1 ${isSuccess || isActive ? 'text-blue-800' : 'text-slate-800'}`}>{title.split(': ')[1]}</p>
          </>
        )}
      </div>
    </button>
  );
};

export default ModuleCard;
