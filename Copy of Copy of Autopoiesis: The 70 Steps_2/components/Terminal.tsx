import React, { useState, useEffect, useRef } from 'react';
import { type ConduitLine } from '../types';

interface MentorChatProps {
  lines: ConduitLine[];
  onSubmit: (command: string) => void;
}

// A simple component to render markdown for code blocks and inline code
const MarkdownContent: React.FC<{ text: string }> = ({ text }) => {
  // Split the text by code blocks and inline code
  const parts = text.split(/(`(?:[^`]+?)`|```(?:[\w-]*\n)?[\s\S]+?```)/g);

  return (
    <div>
      {parts.map((part, index) => {
        if (!part) return null;

        // Check for code block: ```lang\ncode```
        if (part.startsWith('```') && part.endsWith('```')) {
          let content = part.slice(3, -3);
          const firstLineEnd = content.indexOf('\n');
          let lang = '';
          let code = content;

          if (firstLineEnd !== -1) {
            const firstLine = content.substring(0, firstLineEnd).trim();
            // Simple check to see if the first line is a language specifier
            if (firstLine.length > 0 && !firstLine.includes(' ')) {
                lang = firstLine;
                code = content.substring(firstLineEnd + 1);
            }
          }
          
          return (
            <div key={index} className="my-2 text-sm w-full">
              <pre><code className={`language-${lang}`}>{code.trim()}</code></pre>
            </div>
          );
        }
        
        // Check for inline code: `code`
        if (part.startsWith('`') && part.endsWith('`')) {
          return <code key={index}>{part.slice(1, -1)}</code>;
        }

        // Otherwise, it's plain text. Preserve whitespace and newlines.
        return <span key={index} className="whitespace-pre-wrap">{part}</span>;
      })}
    </div>
  );
};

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
        <div className={`max-w-xl lg:max-w-2xl px-4 py-2 rounded-lg text-sm ${isAI ? 'bg-slate-700 text-slate-200' : 'bg-blue-600 text-white'}`}>
          {isAI ? <MarkdownContent text={line.text} /> : <p className="whitespace-pre-wrap">{line.text}</p>}
        </div>
      </div>
    );
  };

  return (
    <div className="h-full flex flex-col bg-slate-800/50 border border-slate-700 rounded-lg shadow-2xl shadow-black/30 min-h-[400px] lg:min-h-0">
        <header className="px-4 py-2 border-b border-slate-700 text-sm font-semibold text-slate-300">
            Cognitive Conduit
        </header>
        <div className="flex-grow p-4 overflow-y-auto custom-scrollbar space-y-4">
            {lines.map(renderLine)}
            <div ref={endOfLinesRef} />
        </div>
        <form onSubmit={handleSubmit} className="p-2 border-t border-slate-700">
            <div className="flex items-center bg-slate-900 rounded-md border border-slate-700 focus-within:ring-2 focus-within:ring-blue-500">
            <span className="px-3 text-slate-500 font-mono select-none">&gt;</span>
            <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                className="w-full bg-transparent focus:outline-none text-slate-200 font-mono text-sm py-1.5"
                placeholder="Converse with the AI..."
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