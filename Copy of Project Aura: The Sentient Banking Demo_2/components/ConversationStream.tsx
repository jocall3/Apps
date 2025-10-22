
import React, { useRef, useEffect } from 'react';
import { Message } from '../types';
import { UserIcon, AuraIcon } from './icons/Icons';

interface ConversationStreamProps {
  messages: Message[];
}

export const ConversationStream: React.FC<ConversationStreamProps> = ({ messages }) => {
    const endOfMessagesRef = useRef<HTMLDivElement>(null);

    const scrollToBottom = () => {
        endOfMessagesRef.current?.scrollIntoView({ behavior: "smooth" });
    }

    useEffect(() => {
        scrollToBottom();
    }, [messages]);

    return (
        <div className="bg-aura-gray-800 rounded-lg p-4 flex flex-col h-full max-h-[70vh] md:max-h-full border border-aura-gray-700">
            <h2 className="text-lg font-bold mb-4 text-aura-blue-400">Aura Chat</h2>
            <div className="flex-grow overflow-y-auto pr-2 space-y-4">
                {messages.map((message) => (
                    <div key={message.id} className={`flex items-start gap-3 animate-fade-in ${message.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
                       {message.sender === 'aura' && <div className="flex-shrink-0 w-8 h-8 rounded-full bg-gradient-to-br from-aura-blue-500 to-aura-purple-500 flex items-center justify-center"><AuraIcon /></div>}
                        <div className={`max-w-xs md:max-w-sm lg:max-w-xs xl:max-w-sm p-3 rounded-lg ${
                            message.sender === 'user' 
                                ? 'bg-aura-blue-500 text-white rounded-br-none' 
                                : 'bg-aura-gray-700 text-gray-200 rounded-bl-none'
                        }`}>
                            <p className="text-sm">{message.text}</p>
                        </div>
                         {message.sender === 'user' && <div className="flex-shrink-0 w-8 h-8 rounded-full bg-aura-gray-600 flex items-center justify-center"><UserIcon /></div>}
                    </div>
                ))}
                <div ref={endOfMessagesRef} />
            </div>
        </div>
    );
};
