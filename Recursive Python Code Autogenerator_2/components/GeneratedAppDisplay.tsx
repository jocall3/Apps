
import React, { useState } from 'react';
import type { GeneratedApp } from '../types';

interface GeneratedAppCardProps {
  app: GeneratedApp;
}

const CodeBlock: React.FC<{ code: string; language: string; fileName: string }> = ({ code, language, fileName }) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="bg-slate-900 rounded-md my-2 relative group">
      <div className="flex justify-between items-center px-3 py-1 bg-slate-700 rounded-t-md">
        <span className="text-xs font-mono text-sky-300">{fileName} ({language})</span>
        <button
            onClick={handleCopy}
            className="text-xs text-slate-400 hover:text-sky-300 transition-colors opacity-0 group-hover:opacity-100"
            title="Copy code"
        >
            {copied ? <><i className="fas fa-check mr-1"></i>Copied!</> : <><i className="fas fa-copy mr-1"></i>Copy</>}
        </button>
      </div>
      <pre className="p-3 text-sm text-slate-200 overflow-x-auto max-h-60 custom-scrollbar">
        <code>{code}</code>
      </pre>
    </div>
  );
};


const GeneratedAppCard: React.FC<GeneratedAppCardProps> = ({ app }) => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="bg-slate-700 rounded-lg shadow-lg mb-4 transition-all duration-300 ease-in-out">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full text-left px-4 py-3 bg-slate-750 hover:bg-slate-600 rounded-t-lg focus:outline-none flex justify-between items-center"
      >
        <h3 className="text-lg font-semibold text-sky-400">{app.name}</h3>
        <i className={`fas fa-chevron-down transition-transform duration-200 ${isOpen ? 'transform rotate-180' : ''}`}></i>
      </button>
      {isOpen && (
        <div className="p-4 border-t border-slate-600">
          <div className="mb-3">
            <strong className="text-sky-300">Purpose:</strong>
            <p className="text-sm text-slate-300 italic">{app.manifest.purpose}</p>
          </div>
          <div className="mb-3">
            <strong className="text-sky-300">Tags:</strong>
            <div className="flex flex-wrap gap-1 mt-1">
              {app.manifest.tags.map(tag => (
                <span key={tag} className="px-2 py-0.5 text-xs bg-sky-700 text-sky-200 rounded-full">{tag}</span>
              ))}
            </div>
          </div>
           {app.manifest.dependencies && app.manifest.dependencies.length > 0 && (
            <div className="mb-3">
              <strong className="text-sky-300">Dependencies:</strong>
              <p className="text-sm text-slate-300">{app.manifest.dependencies.join(', ')}</p>
            </div>
          )}
          <CodeBlock code={JSON.stringify(app.manifest, null, 2)} language="json" fileName="manifest.json" />
          <CodeBlock code={app.mainPyContent} language="python" fileName="main.py" />
          <CodeBlock code={app.featureExtractorPyContent} language="python" fileName="activate/features/feature_extractor.py" />
        </div>
      )}
    </div>
  );
};


interface GeneratedAppDisplayProps {
  apps: GeneratedApp[];
}

export const GeneratedAppDisplay: React.FC<GeneratedAppDisplayProps> = ({ apps }) => {
  if (apps.length === 0) {
    return <p className="text-slate-400 text-center py-10">No application modules generated yet. Start the generation process!</p>;
  }

  return (
    <div className="space-y-3 overflow-y-auto flex-grow custom-scrollbar pr-2">
      {apps.map(app => (
        <GeneratedAppCard key={app.id} app={app} />
      ))}
    </div>
  );
};

// Basic custom scrollbar styling (add to index.html or global styles if preferred)
const style = document.createElement('style');
style.textContent = `
  .custom-scrollbar::-webkit-scrollbar {
    width: 8px;
    height: 8px;
  }
  .custom-scrollbar::-webkit-scrollbar-track {
    background: #1e293b; /* slate-800 */
    border-radius: 10px;
  }
  .custom-scrollbar::-webkit-scrollbar-thumb {
    background: #38bdf8; /* sky-400 */
    border-radius: 10px;
  }
  .custom-scrollbar::-webkit-scrollbar-thumb:hover {
    background: #0ea5e9; /* sky-500 */
  }
`;
document.head.appendChild(style);
