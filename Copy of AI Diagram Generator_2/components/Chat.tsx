import React, { useEffect, useRef } from 'react';
import { ChatMessage as ChatMessageType } from '../types.ts';
import { ChatMessage } from './ChatMessage.tsx';
import { ChatInput } from './ChatInput.tsx';

interface ChatProps {
  history: ChatMessageType[];
  isLoading: boolean;
  onSendMessage: (message: string) => void;
}

export function Chat({ history, isLoading, onSendMessage }: ChatProps) {
  const messagesEndRef = useRef<null | HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [history, isLoading]);

  return (
    <div className="flex-1 flex flex-col overflow-hidden">
      <main className="flex-1 overflow-y-auto p-4 md:p-6">
        <div className="max-w-4xl mx-auto space-y-8">
          {history.map((msg, index) => (
            <ChatMessage key={index} message={msg} index={index} />
          ))}
          {isLoading && (
            <div className="flex justify-start items-center p-4">
              <div className="flex space-x-1">
                <span className="w-3 h-3 bg-purple-400 rounded-full animate-pulse [animation-delay:-0.3s]"></span>
                <span className="w-3 h-3 bg-purple-400 rounded-full animate-pulse [animation-delay:-0.15s]"></span>
                <span className="w-3 h-3 bg-purple-400 rounded-full animate-pulse"></span>
              </div>
              <p className="ml-4 text-gray-400">AI is thinking...</p>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>
      </main>
      <div className="flex-shrink-0 bg-gray-900/50 backdrop-blur-sm border-t border-slate-700/50">
         <div className="max-w-4xl mx-auto p-2 sm:p-4">
            <ChatInput onSendMessage={onSendMessage} isLoading={isLoading} />
         </div>
      </div>
    </div>
  );
}