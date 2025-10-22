
import React from 'react';
import { PlusIcon } from './icons';

interface AddCellBarProps {
  onClick: () => void;
  isFirst?: boolean;
}

export const AddCellBar: React.FC<AddCellBarProps> = ({ onClick, isFirst = false }) => {
  return (
    <div className="relative h-8 flex items-center justify-center my-1 group">
      <div className="absolute inset-x-0 h-px bg-gray-700/50 transition-all group-hover:bg-blue-500/50"></div>
      <button
        onClick={onClick}
        className={`absolute px-3 py-1 bg-gray-800 text-gray-400 rounded-full border border-gray-700 flex items-center gap-2 
                   transform transition-all duration-200
                   opacity-0 group-hover:opacity-100 group-hover:scale-100 scale-90
                   hover:!opacity-100 hover:border-blue-400 hover:text-white hover:bg-gray-700`}
        aria-label="Add new cell"
      >
        <PlusIcon className="h-4 w-4" />
        <span className="text-xs font-medium">Add cell</span>
      </button>
      {isFirst && <div className="text-xs text-gray-500">Hover here to add a cell</div>}
    </div>
  );
};
