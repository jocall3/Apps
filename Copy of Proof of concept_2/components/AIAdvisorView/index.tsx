import React, { useState, useEffect, useRef, useContext } from 'react';
import { GoogleGenAI, Chat } from "@google/genai";
import { View } from '../../types';
import Card from '../Card';
import { DataContext } from '../../context/DataContext';
import { getContextualPrompts } from './contextualPrompts';

interface AIAdvisorViewProps {
    previousView: View | null;
}

interface Message {
    id: string;
    sender: 'user' | 'ai';
    text: string;
}

const AIAdvisorView: React.FC<AIAdvisorViewProps> = ({ previousView }) => {
    const dataContext = useContext(DataContext);
    const [conversation, setConversation] = useState<Message[]>([]);
    const [userInput, setUserInput] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState('');
    const chatRef = useRef<Chat | null>(null);
    const conversationEndRef = useRef<HTMLDivElement>(null);
    const [suggestions, setSuggestions] = useState<string[]>([]);

    const { systemInstruction, suggestions: contextualSuggestions } = getContextualPrompts(previousView, dataContext);

    useEffect(() => {
        try {
            const ai = new GoogleGenAI({ apiKey: process.env.API_KEY as string });
            chatRef.current = ai.chats.create({ model: 'gemini-2.5-flash', config: { systemInstruction } });
            setSuggestions(contextualSuggestions);
            const initialMessage: Message = {
                id: Date.now().toString(),
                sender: 'ai',
                text: `Hello! I'm Quantum. Based on your last view (${previousView || 'Ecosystem Hub'}), you might want to ask one of the questions below.`,
            };
            setConversation([initialMessage]);
        } catch (err) {
            setError("Failed to initialize the AI Advisor.");
        }
    }, [previousView, systemInstruction, contextualSuggestions]);

    useEffect(() => {
        conversationEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [conversation]);

    const handleSendMessage = async (messageText: string) => {
        if (!messageText.trim() || isLoading || !chatRef.current) return;
        
        setIsLoading(true);
        setError('');
        const userMessage: Message = { id: Date.now().toString(), sender: 'user', text: messageText };
        setConversation(prev => [...prev, userMessage]);
        setUserInput('');

        try {
            const stream = await chatRef.current.sendMessageStream({ message: messageText });
            let aiResponseText = '';
            const aiMessageId = Date.now().toString() + '-ai';
            setConversation(prev => [...prev, { id: aiMessageId, sender: 'ai', text: '' }]);

            for await (const chunk of stream) {
                aiResponseText += chunk.text;
                setConversation(prev => prev.map(msg => msg.id === aiMessageId ? { ...msg, text: aiResponseText } : msg));
            }
        } catch (err) {
            setError("AI failed to respond.");
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <Card title="AI Advisor" subtitle="Your personal financial co-pilot">
            <div className="flex flex-col h-[75vh]">
                <div className="flex-1 overflow-y-auto pr-4 space-y-4">
                    {conversation.map(msg => (
                        <div key={msg.id} className={`flex items-start gap-3 ${msg.sender === 'user' ? 'justify-end' : ''}`}>
                            {msg.sender === 'ai' && <div className="w-8 h-8 rounded-full bg-cyan-600/50 flex items-center justify-center text-cyan-200 font-bold text-sm flex-shrink-0 mt-1">Q</div>}
                            <div className={`max-w-lg p-3 rounded-xl shadow-md ${msg.sender === 'user' ? 'bg-indigo-600 text-white' : 'bg-gray-700 text-gray-200'}`}>
                                {msg.text === '' && msg.sender === 'ai' ? (
                                    <div className="flex items-center space-x-2">
                                        <div className="h-2 w-2 bg-cyan-400 rounded-full animate-pulse [animation-delay:-0.3s]"></div>
                                        <div className="h-2 w-2 bg-cyan-400 rounded-full animate-pulse [animation-delay:-0.15s]"></div>
                                        <div className="h-2 w-2 bg-cyan-400 rounded-full animate-pulse"></div>
                                    </div>
                                ) : <p className="text-sm leading-relaxed whitespace-pre-wrap">{msg.text}</p>}
                            </div>
                        </div>
                    ))}
                    <div ref={conversationEndRef} />
                </div>
                <div className="pt-4 mt-4 border-t border-gray-700/50">
                    <div className="flex gap-2 flex-wrap mb-4">
                        {suggestions.map((suggestion, index) => (
                            <button key={index} onClick={() => handleSendMessage(suggestion)} disabled={isLoading} className="px-3 py-1.5 bg-gray-700/50 hover:bg-gray-700 text-gray-300 rounded-full text-xs transition-colors disabled:opacity-50">
                                {suggestion}
                            </button>
                        ))}
                    </div>
                    {error && <p className="text-red-400 text-sm mb-2 text-center">{error}</p>}
                    <form onSubmit={(e) => { e.preventDefault(); handleSendMessage(userInput); }} className="flex items-center space-x-2">
                        <input type="text" value={userInput} onChange={(e) => setUserInput(e.target.value)} placeholder="Ask me anything..." className="flex-1 bg-gray-700/50 border border-gray-600 rounded-lg px-4 py-2 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-cyan-500" disabled={isLoading} />
                        <button type="submit" disabled={isLoading || !userInput.trim()} className="px-4 py-2 bg-cyan-600 hover:bg-cyan-700 text-white font-semibold rounded-lg transition-colors disabled:opacity-50">Send</button>
                    </form>
                </div>
            </div>
        </Card>
    );
};

export default AIAdvisorView;
