import React, { useState, useEffect, useRef } from 'react';
import { type ConduitLine } from '../types';

interface MentorChatProps {
  lines: ConduitLine[];
  onSubmit: (command: string) => void;
}

const MentorChat: React.FC<MentorChatProps> = ({ lines, onSubmit }) => {
  const [input, setInput] = useState('');
  const endOfLinesRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    endOfLinesRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [lines]);
  
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (input.trim()) {
      onSubmit(input.trim());
      setInput('');
    }
  };

  const renderLine = (line: ConduitLine, index: number) => {
    const isAI = line.author === 'ai';
    return (
      <div key={index} className={`flex ${isAI ? 'justify-start' : 'justify-end'}`}>
        <div className={`max-w-xl lg:max-w-2xl px-4 py-2 rounded-lg text-sm ${isAI ? 'bg-slate-200 text-slate-800' : 'bg-blue-600 text-white'}`}>
          <p className="whitespace-pre-wrap">{line.text}</p>
        </div>
      </div>
    );
  };

  return (
    <div className="h-full flex flex-col bg-white border border-slate-200 rounded-lg shadow-sm">
        <header className="px-4 py-2 border-b border-slate-200 text-sm font-semibold text-slate-600">
            AI Research Assistant
        </header>
        <div className="flex-grow p-4 overflow-y-auto custom-scrollbar space-y-4">
            {lines.map(renderLine)}
            <div ref={endOfLinesRef} />
        </div>
        <form onSubmit={handleSubmit} className="p-2 border-t border-slate-200">
            <div className="flex items-center bg-slate-100 rounded-md">
            <span className="px-3 text-slate-400 font-mono select-none">&gt;</span>
            <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                className="w-full bg-transparent focus:outline-none text-slate-800 font-mono text-sm"
                placeholder="Ask a technical question..."
                spellCheck="false"
                autoComplete="off"
                aria-label="AI Assistant input"
            />
            </div>
        </form>
    </div>
  );
};

export default MentorChat;