
import React from 'react';
import type { Cell } from '../types';
import { PlayIcon, TrashIcon, SpinnerIcon, ExclamationTriangleIcon, CheckCircleIcon } from './icons';

interface CodeCellProps {
  cell: Cell;
  onCodeChange: (id: string, code: string) => void;
  onExecute: (id: string) => void;
  onDelete: (id: string) => void;
}

export const CodeCell: React.FC<CodeCellProps> = ({ cell, onCodeChange, onExecute, onDelete }) => {
  const getStatusBorderColor = () => {
    switch (cell.status) {
      case 'running':
        return 'border-blue-500';
      case 'error':
        return 'border-red-500';
      case 'success':
        return 'border-green-500';
      default:
        return 'border-gray-700 hover:border-blue-400 focus-within:border-blue-400';
    }
  };

  const getStatusIcon = () => {
    switch (cell.status) {
      case 'running':
        return <SpinnerIcon className="h-4 w-4 text-blue-400" />;
      case 'error':
        return <ExclamationTriangleIcon className="h-4 w-4 text-red-400" />;
      case 'success':
         if (cell.output) {
            return <CheckCircleIcon className="h-4 w-4 text-green-400" />;
         }
         return null;
      default:
        return <span className="text-xs text-gray-500">[ ]</span>;
    }
  };

  return (
    <div className={`bg-gray-800 rounded-lg shadow-md transition-all duration-300 border ${getStatusBorderColor()}`}>
      <div className="flex items-start p-4">
        <div className="flex flex-col items-center mr-4 pt-1 space-y-2">
            <div className="w-8 h-8 flex items-center justify-center font-mono text-lg">
                {getStatusIcon()}
            </div>
          <button
            onClick={() => onExecute(cell.id)}
            disabled={cell.status === 'running'}
            className="p-2 rounded-full text-gray-400 hover:bg-gray-700 hover:text-white transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            aria-label="Run cell"
          >
            <PlayIcon className="h-5 w-5" />
          </button>
        </div>
        <div className="flex-grow">
          <textarea
            value={cell.code}
            onChange={(e) => onCodeChange(cell.id, e.target.value)}
            className="w-full h-32 p-2 bg-gray-900 text-gray-200 font-mono rounded-md resize-y focus:outline-none"
            placeholder="Enter Python code here..."
            spellCheck="false"
          />
        </div>
        <div className="pl-4 pt-1">
          <button
            onClick={() => onDelete(cell.id)}
            className="p-2 rounded-full text-gray-500 hover:bg-gray-700 hover:text-red-400 transition-colors"
            aria-label="Delete cell"
          >
            <TrashIcon className="h-5 w-5" />
          </button>
        </div>
      </div>
      {cell.output !== null && (
        <div className="border-t border-gray-700 px-4 py-3">
          <pre
            className={`w-full text-sm font-mono whitespace-pre-wrap ${
              cell.status === 'error' ? 'text-red-400' : 'text-gray-300'
            }`}
          >
            {cell.output || <span className="text-gray-500">(No output)</span>}
          </pre>
        </div>
      )}
    </div>
  );
};
