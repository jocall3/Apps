
import React from 'react';
import { VirtualFile } from '../types';

interface FileExplorerProps {
  files: VirtualFile[];
  selectedPath: string | null;
  onSelect: (path: string) => void;
}

const FileIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
  <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z" />
    <polyline points="14 2 14 8 20 8" />
  </svg>
);

export const FileExplorer: React.FC<FileExplorerProps> = ({ files, selectedPath, onSelect }) => {
  return (
    <div className="w-64 bg-gray-900 border-r border-gray-700 flex flex-col">
      <div className="p-4 border-b border-gray-700">
        <h2 className="text-lg font-semibold text-white">File Explorer</h2>
      </div>
      <div className="flex-grow overflow-y-auto">
        {files.length === 0 ? (
          <div className="p-4 text-gray-500">No files found.</div>
        ) : (
          <ul className="py-2">
            {files.map((file) => (
              <li key={file.path}>
                <button
                  onClick={() => onSelect(file.path)}
                  className={`w-full text-left flex items-center gap-2 px-4 py-2 truncate ${
                    selectedPath === file.path
                      ? 'bg-indigo-600 text-white'
                      : 'text-gray-300 hover:bg-gray-700/50'
                  }`}
                >
                  <FileIcon className="w-4 h-4 flex-shrink-0" />
                  <span className="flex-grow truncate">{file.path}</span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
};
