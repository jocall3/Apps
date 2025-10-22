import React, { useState, useRef, useEffect } from 'react';
import type { ChatMessage } from '../types/index';
import { Button } from './ui/Button';
import { PaperAirplaneIcon, SparklesIcon } from './ui/Icons';
import { Spinner } from './ui/Spinner';

interface ChatPanelProps {
  messages: ChatMessage[];
  onSendMessage: (message: string) => void;
  isLoading: boolean;
}

export const ChatPanel: React.FC<ChatPanelProps> = ({ messages, onSendMessage, isLoading }) => {
  const [input, setInput] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(scrollToBottom, [messages]);

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (input.trim()) {
      onSendMessage(input);
      setInput('');
    }
  };

  return (
    <aside className="w-96 bg-gray-900 border-l border-gray-800 flex flex-col">
      <header className="p-4 border-b border-gray-800">
        <h2 className="text-lg font-semibold flex items-center gap-2">
            <SparklesIcon className="h-5 w-5 text-blue-500" />
            AI Assistant
        </h2>
        <p className="text-sm text-gray-400">Ask for help building your API.</p>
      </header>

      <div className="flex-1 overflow-y-auto p-4 space-y-4 custom-scrollbar">
        {messages.map((msg, index) => (
          <div key={index} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div
              className={`max-w-xs md:max-w-md lg:max-w-xs rounded-lg px-4 py-2 ${
                msg.role === 'user'
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-700 text-gray-200'
              }`}
            >
              <pre className="text-sm whitespace-pre-wrap font-sans">{msg.parts[0].text}</pre>
            </div>
          </div>
        ))}
        {isLoading && (
            <div className="flex justify-start">
                <div className="max-w-xs md:max-w-md lg:max-w-xs rounded-lg px-4 py-2 bg-gray-700 text-gray-200">
                    <Spinner />
                </div>
            </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      <div className="p-4 border-t border-gray-800">
        <form onSubmit={handleSend} className="flex items-center gap-2">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Suggest fields for a user API..."
            className="flex-1 bg-gray-800 border border-gray-700 rounded-md px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-gray-200 placeholder-gray-500"
            disabled={isLoading}
          />
          <Button type="submit" variant="primary" size="icon" disabled={isLoading || !input.trim()}>
            <PaperAirplaneIcon className="h-5 w-5" />
          </Button>
        </form>
      </div>
       <style>{`
          .custom-scrollbar::-webkit-scrollbar { width: 8px; }
          .custom-scrollbar::-webkit-scrollbar-track { background: #121212; }
          .custom-scrollbar::-webkit-scrollbar-thumb { background: #2d2d2d; border-radius: 4px;}
          .custom-scrollbar::-webkit-scrollbar-thumb:hover { background: #444; }
        `}</style>
    </aside>
  );
};