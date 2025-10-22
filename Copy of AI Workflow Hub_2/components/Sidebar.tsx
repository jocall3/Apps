
import React from 'react';
import { AppView } from '../types';
import { ChatIcon, DocumentTextIcon, CogIcon, SparklesIcon } from './IconComponents';

interface SidebarProps {
  activeView: AppView;
  setActiveView: (view: AppView) => void;
}

const Sidebar: React.FC<SidebarProps> = ({ activeView, setActiveView }) => {
  const navItems = [
    { id: AppView.Chat, text: 'AI Chat', icon: <ChatIcon /> },
    { id: AppView.Summarize, text: 'Summarizer', icon: <DocumentTextIcon /> },
    { id: AppView.Workflow, text: 'Workflow', icon: <CogIcon /> },
  ];

  return (
    <aside className="w-16 sm:w-64 bg-gray-800 p-2 sm:p-4 flex flex-col">
      <div className="flex items-center gap-2 mb-10 p-2">
        <SparklesIcon className="w-8 h-8 text-cyan-400 flex-shrink-0" />
        <h1 className="text-xl font-bold text-gray-300 hidden sm:block">AI Hub</h1>
      </div>
      <nav className="flex flex-col gap-2">
        {navItems.map((item) => (
          <button
            key={item.id}
            onClick={() => setActiveView(item.id)}
            className={`flex items-center gap-3 p-3 rounded-lg transition-colors duration-200 ${
              activeView === item.id
                ? 'bg-cyan-500/20 text-cyan-300'
                : 'text-gray-400 hover:bg-gray-700 hover:text-gray-300'
            }`}
          >
            <span className="w-6 h-6 flex-shrink-0">{item.icon}</span>
            <span className="hidden sm:inline">{item.text}</span>
          </button>
        ))}
      </nav>
      <div className="mt-auto hidden sm:block">
        <div className="p-4 bg-gray-700/50 rounded-lg text-center">
            <p className="text-sm text-gray-400">Powered by Gemini API</p>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;
