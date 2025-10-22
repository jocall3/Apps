import React, { useState, useRef, useEffect } from 'react';
import { GoogleGenAI, Chat } from "@google/genai";
import { RESOURCES } from '../constants';
import { SparklesIcon, XMarkIcon, PaperAirplaneIcon, ChatBubbleBottomCenterTextIcon } from './icons';

interface Message {
    role: 'user' | 'model';
    text: string;
}

const systemInstruction = `You are OmniBot, an expert AI assistant for the OmniBank Developer Portal. Your primary role is to help developers understand and use the OmniBank API.

You have deep knowledge of all the available API resources. Here is the complete list of resource names:
${Object.keys(RESOURCES).join(', ')}.

When a developer asks a question:
1.  Be concise and accurate.
2.  If they ask about a specific resource (e.g., "tell me about payment_order"), explain its purpose in the OmniBank system.
3.  If they ask for an example, provide a JSON object that represents that resource, similar to the mock data structure.
4.  You can answer questions about API concepts, best practices, and how different resources might relate to each other.
5.  Format code snippets and JSON objects using markdown for clarity.
6.  Maintain a friendly and helpful tone.
`;


export const AiChatbot: React.FC = () => {
    const [isOpen, setIsOpen] = useState(false);
    const [messages, setMessages] = useState<Message[]>([]);
    const [input, setInput] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const chatRef = useRef<Chat | null>(null);
    const messagesEndRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (process.env.API_KEY) {
            const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
            chatRef.current = ai.chats.create({
                model: 'gemini-2.5-flash',
                config: {
                    systemInstruction: systemInstruction,
                },
            });
        }
    }, []);

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }, [messages, isLoading]);

    if (!process.env.API_KEY) {
        console.warn("API_KEY environment variable not set. AI Chatbot will be disabled.");
        return null;
    }

    const handleSendMessage = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!input.trim() || isLoading || !chatRef.current) return;

        const userMessage: Message = { role: 'user', text: input };
        setMessages(prev => [...prev, userMessage]);
        setInput('');
        setIsLoading(true);

        try {
            const stream = await chatRef.current.sendMessageStream({ message: input });
            
            let modelResponse = '';
            setMessages(prev => [...prev, { role: 'model', text: '...' }]);

            for await (const chunk of stream) {
                modelResponse += chunk.text;
                setMessages(prev => {
                    const newMessages = [...prev];
                    newMessages[newMessages.length - 1] = { role: 'model', text: modelResponse };
                    return newMessages;
                });
            }
        } catch (error) {
            console.error("Error sending message to AI:", error);
            setMessages(prev => {
                const newMessages = [...prev];
                newMessages[newMessages.length - 1] = { role: 'model', text: 'Sorry, I encountered an error. Please try again.' };
                return newMessages;
            });
        } finally {
            setIsLoading(false);
        }
    };
    
    return (
        <>
            <button
                onClick={() => setIsOpen(true)}
                className={`fixed bottom-6 right-6 bg-primary text-white w-16 h-16 rounded-full shadow-lg flex items-center justify-center hover:bg-primary-hover transition-transform transform hover:scale-110 z-50 ${isOpen ? 'hidden' : 'flex'}`}
                aria-label="Open AI Assistant"
            >
                <SparklesIcon className="w-8 h-8" />
            </button>

            {isOpen && (
                <div className="fixed bottom-6 right-6 w-full max-w-md h-full max-h-[70vh] bg-surface-2 rounded-lg shadow-2xl flex flex-col z-50 animate-fade-in">
                    <header className="flex items-center justify-between p-4 border-b border-border flex-shrink-0">
                        <div className="flex items-center space-x-3">
                            <ChatBubbleBottomCenterTextIcon className="w-6 h-6 text-primary"/>
                            <h3 className="font-semibold text-text-main">AI Assistant</h3>
                        </div>
                        <button onClick={() => setIsOpen(false)} className="p-1 rounded-full text-text-secondary hover:bg-surface hover:text-text-main transition-colors" aria-label="Close chat">
                            <XMarkIcon className="w-6 h-6" />
                        </button>
                    </header>
                    
                    <div className="flex-1 overflow-y-auto p-4 space-y-4">
                        {messages.map((msg, index) => (
                            <div key={index} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                                <div className={`max-w-xs md:max-w-sm rounded-lg px-4 py-2 ${msg.role === 'user' ? 'bg-primary text-white' : 'bg-surface text-text-main'}`}>
                                    <p className="text-sm whitespace-pre-wrap">{msg.text}</p>
                                </div>
                            </div>
                        ))}
                         {isLoading && messages[messages.length-1]?.role !== 'model' && (
                             <div className="flex justify-start">
                                 <div className="bg-surface text-text-main rounded-lg px-4 py-2">
                                     <span className="animate-pulse">...</span>
                                 </div>
                             </div>
                         )}
                        <div ref={messagesEndRef} />
                    </div>

                    <div className="p-4 border-t border-border flex-shrink-0">
                        <form onSubmit={handleSendMessage} className="flex items-center space-x-2">
                            <input
                                type="text"
                                value={input}
                                onChange={e => setInput(e.target.value)}
                                placeholder="Ask about the API..."
                                className="w-full bg-background border border-border rounded-md py-2 px-3 focus:ring-2 focus:ring-primary focus:outline-none text-sm"
                                disabled={isLoading}
                                autoComplete="off"
                            />
                            <button type="submit" disabled={isLoading || !input.trim()} className="bg-primary text-white p-2 rounded-md disabled:bg-gray-500 disabled:cursor-not-allowed hover:bg-primary-hover transition-colors">
                                <PaperAirplaneIcon className="w-5 h-5"/>
                            </button>
                        </form>
                    </div>
                </div>
            )}
        </>
    );
};