
import React from 'react';
import { PythonIcon } from './icons';

export const Header: React.FC = () => {
  return (
    <header className="bg-gray-800/50 backdrop-blur-sm border-b border-gray-700 sticky top-0 z-10">
      <div className="container mx-auto px-4 py-3">
        <div className="flex items-center gap-3">
          <PythonIcon className="h-8 w-8 text-blue-400" />
          <h1 className="text-xl font-bold text-gray-100">
            Gemini Python Notebook
          </h1>
        </div>
      </div>
    </header>
  );
};
