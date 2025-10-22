import React, { useState, useRef, useEffect } from 'react';
import { ChatMessage } from '../types';
import { SparklesIcon } from './icons/EditorIcons';

interface ChatViewProps {
  onGenerate: (prompt: string) => Promise<void>;
}

const generateId = () => Date.now().toString(36) + Math.random().toString(36).substring(2);

const ChatView: React.FC<ChatViewProps> = ({ onGenerate }) => {
    const [messages, setMessages] = useState<ChatMessage[]>([
        { id: generateId(), author: 'ai', text: "Hello! Describe the UI you want to build, and I'll generate it for you on the active page." }
    ]);
    const [input, setInput] = useState('');
    const [isGenerating, setIsGenerating] = useState(false);
    const messagesEndRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages]);

    const handleGenerate = async () => {
        if (!input.trim() || isGenerating) return;

        const userMessage: ChatMessage = { id: generateId(), author: 'user', text: input };
        setMessages(prev => [...prev, userMessage]);
        setInput('');
        setIsGenerating(true);

        try {
            await onGenerate(input);
            const aiResponse: ChatMessage = { id: generateId(), author: 'ai', text: "I've added the components to your active page. You can see them in the 'Design' tab and preview the result in the 'Preview' tab." };
            setMessages(prev => [...prev, aiResponse]);
        } catch (error) {
            console.error("Failed to generate UI from chat:", error);
            const aiError: ChatMessage = { id: generateId(), author: 'ai', text: "Sorry, I encountered an error while trying to generate the UI. Please check the console for details." };
            setMessages(prev => [...prev, aiError]);
        } finally {
            setIsGenerating(false);
        }
    };

    return (
        <div className="w-full h-full bg-gray-800 flex flex-col">
            <div className="flex-grow p-4 overflow-y-auto space-y-4">
                {messages.map(msg => (
                    <div key={msg.id} className={`flex ${msg.author === 'user' ? 'justify-end' : 'justify-start'}`}>
                        <div className={`max-w-xl px-4 py-2 rounded-lg ${msg.author === 'user' ? 'bg-blue-600 text-white' : 'bg-gray-700 text-gray-200'}`}>
                            <p className="text-sm whitespace-pre-wrap">{msg.text}</p>
                        </div>
                    </div>
                ))}
                 {isGenerating && (
                    <div className="flex justify-start">
                        <div className="max-w-xl px-4 py-2 rounded-lg bg-gray-700 text-gray-200 flex items-center space-x-2">
                            <SparklesIcon className="w-5 h-5 animate-pulse text-purple-400" />
                            <p className="text-sm">Generating UI...</p>
                        </div>
                    </div>
                 )}
                <div ref={messagesEndRef} />
            </div>
            <div className="p-4 border-t border-gray-700 bg-gray-800">
                <div className="flex items-center space-x-2 bg-gray-900 border border-gray-600 rounded-lg p-2 focus-within:ring-2 focus-within:ring-blue-500">
                    <textarea
                        value={input}
                        onChange={e => setInput(e.target.value)}
                        onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleGenerate(); } }}
                        placeholder="e.g., a user profile card with an avatar, name, and bio"
                        className="flex-grow bg-transparent text-sm text-white placeholder-gray-400 focus:outline-none resize-none"
                        rows={1}
                        disabled={isGenerating}
                    />
                    <button
                        onClick={handleGenerate}
                        disabled={!input.trim() || isGenerating}
                        className="px-4 py-2 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 disabled:bg-blue-900 disabled:cursor-not-allowed rounded-md transition-colors flex items-center gap-2"
                    >
                        <SparklesIcon className="w-4 h-4"/>
                        {isGenerating ? 'Generating...' : 'Generate UI'}
                    </button>
                </div>
            </div>
        </div>
    );
};

export default ChatView;
