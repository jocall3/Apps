
import React from 'react';
import type { FileNode } from '../types';

interface EditorViewProps {
  file: FileNode | null;
}

const EditorView: React.FC<EditorViewProps> = ({ file }) => {
  return (
    <div className="flex-1 bg-slate-900/70 p-4 flex flex-col h-full overflow-hidden">
        <div className="bg-slate-800 rounded-t-lg border-b border-slate-700 px-4 py-2 text-slate-400 text-sm">
            {file ? file.path : 'No file selected'}
        </div>
        <div className="flex-1 bg-slate-800/50 rounded-b-lg overflow-auto">
        {file ? (
            <pre className="p-4 text-sm whitespace-pre-wrap"><code className="font-mono">{file.content}</code></pre>
        ) : (
            <div className="flex items-center justify-center h-full text-slate-500">
                Select a file from the explorer to view its content.
            </div>
        )}
        </div>
    </div>
  );
};

export default EditorView;
