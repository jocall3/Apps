
import React, { useEffect, useRef } from 'react';
import { Message } from '../types';
import { LoadingSpinner } from './icons/LoadingSpinner';
import { FGL_KEYWORDS } from '../constants';

interface StoryDisplayProps {
    messages: Message[];
    isLoading: boolean;
}

const HighlightedContent: React.FC<{ content: string }> = ({ content }) => {
    const regex = new RegExp(`\`(${FGL_KEYWORDS.join('|')})\``, 'gi');
    
    const parts = content.split(regex);

    return (
        <>
            {parts.map((part, index) => {
                const isKeyword = FGL_KEYWORDS.some(kw => kw.toLowerCase() === part.toLowerCase());
                if (isKeyword) {
                    return <code key={index} className="text-fuchsia-400 font-bold bg-fuchsia-900/20 px-1 py-0.5 rounded-sm">{part}</code>;
                }
                return <span key={index}>{part}</span>;
            })}
        </>
    );
};

export const StoryDisplay: React.FC<StoryDisplayProps> = ({ messages, isLoading }) => {
    const endOfMessagesRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        endOfMessagesRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages]);

    return (
        <div className="flex-grow overflow-y-auto p-6">
            <div className="max-w-4xl mx-auto space-y-6">
                {messages.map((message, index) => (
                    <div
                        key={index}
                        className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
                    >
                        <div
                            className={`whitespace-pre-wrap max-w-3xl p-4 rounded-lg shadow-lg ${
                                message.role === 'user'
                                    ? 'bg-gray-800 text-gray-200'
                                    : 'bg-transparent border border-cyan-500/20 text-cyan-300'
                            }`}
                        >
                           <HighlightedContent content={message.content} />
                           {message.role === 'model' && isLoading && index === messages.length - 1 && (
                                <span className="inline-block w-2 h-4 bg-cyan-400 animate-pulse ml-1" aria-hidden="true"></span>
                           )}
                        </div>
                    </div>
                ))}
                {isLoading && messages[messages.length -1].role !== 'model' && (
                     <div className="flex justify-start">
                         <div className="bg-transparent border border-cyan-500/20 text-cyan-300 p-4 rounded-lg shadow-lg">
                            <LoadingSpinner />
                         </div>
                     </div>
                )}
                <div ref={endOfMessagesRef} />
            </div>
        </div>
    );
};
