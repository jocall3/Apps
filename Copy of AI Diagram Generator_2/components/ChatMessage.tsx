import React from 'react';
import { ChatMessage as ChatMessageType } from '../types.ts';
import { MermaidDiagram } from './MermaidDiagram.tsx';
import { BotIcon, UserIcon } from './icons.tsx';

interface ChatMessageProps {
  message: ChatMessageType;
  index: number;
}

export function ChatMessage({ message, index }: ChatMessageProps) {
  const isModel = message.role === 'model';
  const isError = isModel && message.text.toLowerCase().includes("i'm sorry, something went wrong");

  return (
    <div className={`flex items-start gap-4 ${!isModel && 'justify-end'}`}>
       {isModel && (
         <div className={`flex-shrink-0 w-10 h-10 rounded-full flex items-center justify-center text-white border ${isError ? 'bg-red-800 border-red-700' : 'bg-slate-700 border-slate-600'}`}>
           <BotIcon />
         </div>
       )}
      <div className={`rounded-xl max-w-2xl w-full ${isModel ? (isError ? 'bg-red-900/60 border border-red-700/50' : 'bg-slate-800') : 'bg-gradient-to-br from-purple-600 to-blue-600'}`}>
        <div className="p-4">
            <p className="whitespace-pre-wrap leading-relaxed">{message.text}</p>
        </div>
        {message.mermaidCode && (
          <div className="mt-2 border-t border-slate-700/50">
            <div className="p-4 bg-black/20 rounded-b-xl overflow-auto">
                <MermaidDiagram
                  id={`mermaid-${index}`}
                  code={message.mermaidCode}
                />
            </div>
          </div>
        )}
      </div>
       {!isModel && (
         <div className="flex-shrink-0 w-10 h-10 rounded-full flex items-center justify-center text-white bg-slate-700 border border-slate-600">
           <UserIcon />
         </div>
       )}
    </div>
  );
}