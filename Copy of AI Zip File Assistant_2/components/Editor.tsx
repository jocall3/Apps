
import React from 'react';
import { VirtualFile } from '../types';

interface EditorProps {
  file: VirtualFile | null;
  onContentChange: (path: string, newContent: string) => void;
}

export const Editor: React.FC<EditorProps> = ({ file, onContentChange }) => {
  if (!file) {
    return (
      <div className="flex-1 flex items-center justify-center bg-gray-800/50 text-gray-500">
        <div className="text-center">
            <svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="mx-auto mb-2 text-gray-600"><path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z"></path><polyline points="14 2 14 8 20 8"></polyline><line x1="16" y1="13" x2="8" y2="13"></line><line x1="16" y1="17" x2="8" y2="17"></line><line x1="10" y1="9" x2="8" y2="9"></line></svg>
            <p>Select a file to view its content</p>
        </div>
      </div>
    );
  }

  const handleTextChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    onContentChange(file.path, e.target.value);
  };

  return (
    <div className="flex-1 flex flex-col bg-gray-800">
      <div className="p-3 border-b border-gray-700 bg-gray-900 text-gray-300 text-sm">
        {file.path}
      </div>
      <textarea
        key={file.path}
        value={file.content}
        onChange={handleTextChange}
        className="w-full h-full p-4 bg-transparent text-gray-200 font-mono resize-none focus:outline-none"
        spellCheck="false"
      />
    </div>
  );
};
