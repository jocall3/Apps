
import React, { useRef, useEffect } from 'react';
import type { ChatMessage, LoadingState } from '../types';
import { SendIcon } from './icons/SendIcon';
import { UserIcon } from './icons/UserIcon';
import { SparklesIcon } from './icons/SparklesIcon';

interface CommandCenterProps {
  chatHistory: ChatMessage[];
  onSendMessage: (message: string) => void;
  loadingState: LoadingState;
  userInput: string;
  setUserInput: (input: string) => void;
}

const ChatBubble: React.FC<{ message: ChatMessage }> = ({ message }) => {
    const isAgent = message.role === 'agent';
    const Icon = isAgent ? SparklesIcon : UserIcon;
    const bubbleClasses = isAgent
      ? 'bg-slate-700/50'
      : 'bg-cyan-600/30';
    
    // Simple markdown-like renderer for code blocks
    const renderContent = (content: string) => {
      const parts = content.split(/(\`\`\`[\s\S]*?\`\`\`)/g);
      return parts.map((part, index) => {
        if (part.startsWith('```')) {
          const code = part.replace(/```(tsx|jsx|js|bash|json)?\n?/g, '').replace(/```/g, '');
          return (
            <pre key={index} className="bg-slate-900/70 rounded-md p-3 my-2 text-xs font-mono overflow-x-auto">
              <code>{code.trim()}</code>
            </pre>
          );
        }
        return <span key={index}>{part}</span>;
      });
    };

    return (
      <div className={`flex items-start gap-3 p-3`}>
        <div className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center ${isAgent ? 'bg-slate-600' : 'bg-cyan-700'}`}>
            <Icon className="w-5 h-5 text-white" />
        </div>
        <div className={`flex-1 p-3 rounded-lg ${bubbleClasses}`}>
          <div className="prose prose-sm prose-invert max-w-none text-slate-300 whitespace-pre-wrap">
            {renderContent(message.content)}
          </div>
        </div>
      </div>
    );
};


const CommandCenter: React.FC<CommandCenterProps> = ({ chatHistory, onSendMessage, loadingState, userInput, setUserInput }) => {
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [chatHistory]);

  const handleSend = () => {
    if(userInput.trim()) {
        onSendMessage(userInput);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="flex flex-col h-[45vh] max-h-[500px] bg-slate-800">
      <div className="p-3 border-b border-slate-700">
        <h3 className="font-semibold text-slate-300">AI Command Center</h3>
      </div>
      <div ref={scrollRef} className="flex-1 overflow-y-auto p-2 space-y-2">
        {chatHistory.map((msg, index) => (
          <ChatBubble key={index} message={msg} />
        ))}
        {loadingState === 'THINKING' && (
           <div className="flex items-center justify-center gap-2 p-4 text-slate-400">
             <div className="w-4 h-4 border-2 border-cyan-400 border-t-transparent rounded-full animate-spin"></div>
             Agent is thinking...
           </div>
        )}
      </div>
      <div className="p-3 border-t border-slate-700">
        <div className="flex items-center gap-2 bg-slate-900/50 rounded-lg p-1 border border-slate-600 focus-within:border-cyan-500 transition-colors">
          <textarea
            value={userInput}
            onChange={(e) => setUserInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Ask the agent to refactor, explain, or fix..."
            className="flex-1 bg-transparent p-2 text-sm text-slate-200 placeholder-slate-500 focus:outline-none resize-none"
            rows={2}
            disabled={loadingState === 'THINKING'}
          />
          <button
            onClick={handleSend}
            disabled={loadingState === 'THINKING' || !userInput.trim()}
            className="p-2 rounded-md bg-cyan-600 hover:bg-cyan-500 disabled:bg-slate-600 disabled:cursor-not-allowed transition-colors"
          >
            <SendIcon className="w-5 h-5 text-white" />
          </button>
        </div>
      </div>
    </div>
  );
};

export default CommandCenter;
