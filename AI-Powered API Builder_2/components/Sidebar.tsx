import React from 'react';
import type { ApiConfig } from '../types/index';
import { Button } from './ui/Button';
import { PlusIcon } from './ui/Icons';

interface SidebarProps {
  apis: ApiConfig[];
  activeApiId: string | null;
  onSelectApi: (id: string) => void;
  onCreateNewApi: () => void;
}

const HttpMethodBadge: React.FC<{ method: ApiConfig['method'] }> = ({ method }) => {
    const colors: Record<ApiConfig['method'], string> = {
        GET: 'text-sky-400',
        POST: 'text-emerald-400',
        PUT: 'text-amber-400',
        DELETE: 'text-red-400',
    };
    return <span className={`w-12 text-left font-mono text-sm ${colors[method]}`}>{method}</span>
};

export const Sidebar: React.FC<SidebarProps> = ({ apis, activeApiId, onSelectApi, onCreateNewApi }) => {
  return (
    <aside className="w-80 bg-gray-900 p-4 flex flex-col border-r border-gray-800">
      <div className="flex items-center justify-between gap-3 mb-4">
        <h1 className="text-xl font-bold text-white">My APIs</h1>
        <Button size="sm" onClick={onCreateNewApi}>
            <PlusIcon className="h-4 w-4" />
            New
        </Button>
      </div>
      <nav className="flex flex-col gap-1 overflow-y-auto custom-scrollbar">
        {apis.length === 0 && (
            <div className="text-center text-gray-500 py-8 px-4 text-sm">
                <p>No APIs yet.</p>
                <p>Click "New" to create your first one!</p>
            </div>
        )}
        {apis.map((api) => (
          <button
            key={api.id}
            onClick={() => onSelectApi(api.id)}
            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-md text-sm text-left transition-colors duration-200 ${
              activeApiId === api.id
                ? 'bg-blue-500/10 text-white'
                : 'text-gray-400 hover:bg-gray-800 hover:text-white'
            }`}
          >
            <HttpMethodBadge method={api.method} />
            <div className="flex-1 overflow-hidden">
                <p className="font-semibold truncate text-white">{api.name}</p>
                <p className="text-xs text-gray-400 font-mono truncate">{api.path}</p>
            </div>
          </button>
        ))}
      </nav>
      <style>{`
          .custom-scrollbar::-webkit-scrollbar { width: 6px; }
          .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
          .custom-scrollbar::-webkit-scrollbar-thumb { background: #2d2d2d; border-radius: 3px;}
          .custom-scrollbar::-webkit-scrollbar-thumb:hover { background: #444; }
        `}</style>
    </aside>
  );
};