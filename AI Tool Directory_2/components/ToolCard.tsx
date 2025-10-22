
import React from 'react';
import type { Tool } from '../types';

interface ToolCardProps {
  tool: Tool;
}

const ToolCard: React.FC<ToolCardProps> = ({ tool }) => {
  return (
    <div className="bg-slate-800/50 border border-slate-700 rounded-lg p-6 flex flex-col h-full transition-all duration-300 hover:border-sky-500 hover:shadow-lg hover:shadow-sky-500/10 hover:-translate-y-1">
      <h3 className="text-xl font-semibold text-slate-50 mb-2">{tool.name}</h3>
      <p className="text-slate-400 text-sm flex-grow">{tool.description}</p>
    </div>
  );
};

export default ToolCard;
