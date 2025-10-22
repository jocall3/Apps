import React, { useState } from 'react';
import { RESOURCES } from '../constants';
import { ResourcesEnum } from '../types';
import { SearchIcon } from './icons';

interface SidebarProps {
  selectedResource: ResourcesEnum;
  setSelectedResource: (resource: ResourcesEnum) => void;
}

const formatResourceName = (name: string) => {
  return name
    .split('_')
    .map(word => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
};

export const Sidebar: React.FC<SidebarProps> = ({ selectedResource, setSelectedResource }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const resourceKeys = Object.keys(RESOURCES) as ResourcesEnum[];

  const filteredResources = resourceKeys.filter(key =>
    formatResourceName(key).toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <aside className="w-64 bg-surface-2 flex flex-col flex-shrink-0 border-r border-border">
      <div className="p-2 border-b border-border">
        <div className="relative">
          <input
            type="text"
            placeholder="Search resources..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-background border border-border rounded-md py-2 pl-10 pr-4 focus:ring-2 focus:ring-primary focus:outline-none text-sm"
          />
          <SearchIcon className="w-5 h-5 absolute left-3 top-1/2 -translate-y-1/2 text-text-secondary" />
        </div>
      </div>
      <nav className="flex-1 overflow-y-auto">
        <ul>
          {filteredResources.map(key => (
            <li key={key} className="px-2 py-1">
              <button
                onClick={() => setSelectedResource(key)}
                className={`w-full text-left text-sm px-3 py-2 rounded-md transition-colors duration-150 ${
                  selectedResource === key
                    ? 'bg-primary text-white font-semibold'
                    : 'text-text-secondary hover:bg-surface hover:text-text-main'
                }`}
              >
                {formatResourceName(key)}
              </button>
            </li>
          ))}
        </ul>
      </nav>
      <div className="p-4 border-t border-border text-xs text-text-secondary">
        <p>OmniBank Resource Browser</p>
        <p>Version 1.0.0</p>
      </div>
    </aside>
  );
};
