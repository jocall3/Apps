import React from 'react';
import { type ModulesContent } from '../types';
import ModuleCard from './TableOfContents';

interface ModuleIndexProps {
  modules: string[];
  onSelectModule: (index: number) => void;
  modulesContent: ModulesContent;
  activeModule: number | null;
}

const ModuleIndex: React.FC<ModuleIndexProps> = ({ modules, onSelectModule, modulesContent, activeModule }) => {
  return (
    <div className="w-full h-full flex flex-col bg-white border border-slate-200 rounded-lg p-4 shadow-sm">
        <div className="text-left mb-6 px-2">
            <h2 className="text-3xl font-bold text-slate-800 font-sans">Foundational Pillars</h2>
            <p className="text-slate-500 mt-2">Core architectural pillars for engineering a modern digital bank. Select a pillar to review its technical specification.</p>
        </div>
        <div className="flex-grow w-full overflow-y-auto custom-scrollbar pr-2 pb-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-2 lg:grid-cols-2 xl:grid-cols-3 gap-4">
            {modules.map((title, index) => (
                <ModuleCard
                    key={index}
                    title={title}
                    index={index}
                    status={modulesContent[index]?.status || 'idle'}
                    onClick={() => onSelectModule(index)}
                    isActive={activeModule === index}
                />
            ))}
            </div>
        </div>
    </div>
  );
};

export default ModuleIndex;
