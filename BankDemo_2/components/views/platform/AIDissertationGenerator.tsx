import React, { useState, useEffect, useRef } from 'react';
import { GoogleGenAI, Chat } from "@google/genai";
import { ConstitutionalArticle } from '../../../types';
import Card from '../../Card';

interface AIDissertationGeneratorProps {
    article: ConstitutionalArticle;
}

const AIDissertationGenerator: React.FC<AIDissertationGeneratorProps> = ({ article }) => {
    const chatRef = useRef<Chat | null>(null);
    const [messages, setMessages] = useState<{ role: 'user' | 'model', text: string }[]>([]);
    const [input, setInput] = useState('');
    const [isLoading, setIsLoading] = useState(true);
    const messagesEndRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const initializeChat = async () => {
            setIsLoading(true);
            setMessages([]);
            
            const ai = new GoogleGenAI({ apiKey: process.env.API_KEY as string });
            chatRef.current = ai.chats.create({
                model: 'gemini-2.5-flash',
                config: {
                    systemInstruction: "You are a distinguished professor of philosophy, law, and systems architecture. Your task is to act as a Socratic guide, helping the user explore the deep implications of a constitutional article from a digital nation's charter. Your tone is academic, rigorous, and profound."
                }
            });

            // React sometimes stringifies React elements, so we'll extract text if possible
            let articleContentText = '';
            if (React.isValidElement(article.content)) {
                // This is a simplification; a full solution would recursively extract text
                 try {
                     articleContentText = (article.content as React.ReactElement).props.children.toString();
                 } catch (e) {
                     articleContentText = "The user is viewing a complex, interactive representation of this article."
                 }
            } else {
                articleContentText = String(article.content);
            }


            const initialPrompt = `
                Here is the article we will be discussing:

                Article ${article.romanNumeral}: ${article.title}
                Content Summary: ${articleContentText}

                Please begin by generating the abstract for a formal thesis dissertation that deeply explores the philosophical, ethical, and technical implications of this article. After presenting the abstract, ask me a thought-provoking question to begin our dialogue.
            `;

            try {
                const resultStream = await chatRef.current.sendMessageStream({ message: initialPrompt });
                
                let fullResponse = '';
                setMessages([{ role: 'model', text: '' }]);

                for await (const chunk of resultStream) {
                    fullResponse += chunk.text;
                    setMessages([{ role: 'model', text: fullResponse }]);
                }
            } catch (error) {
                console.error("AI Dissertation Error:", error);
                setMessages([{ role: 'model', text: "I've encountered an error while contemplating this article. Please try again." }]);
            } finally {
                setIsLoading(false);
            }
        };
        initializeChat();
    }, [article]);

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }, [messages]);

    const handleSendMessage = async () => {
        if (!input.trim() || !chatRef.current) return;

        setIsLoading(true);
        const userMessage = { role: 'user' as const, text: input };
        setMessages(prev => [...prev, userMessage]);
        
        try {
            const resultStream = await chatRef.current.sendMessageStream({ message: input });
            setInput('');
            
            let fullResponse = '';
            setMessages(prev => [...prev, { role: 'model', text: '' }]);

            for await (const chunk of resultStream) {
                fullResponse += chunk.text;
                setMessages(prev => {
                    const newMessages = [...prev];
                    const lastMessage = newMessages[newMessages.length - 1];
                    if (lastMessage.role === 'model') {
                        lastMessage.text = fullResponse;
                    }
                    return newMessages;
                });
            }
        } catch (error) {
            console.error("AI Dissertation Error:", error);
            setMessages(prev => [...prev, { role: 'model', text: "I am unable to continue this line of thought at the moment." }]);
        } finally {
            setIsLoading(false);
        }
    };
    
    return (
        <div className="flex flex-col h-96 bg-gray-900/50 rounded-lg">
            <div className="flex-grow p-4 space-y-4 overflow-y-auto">
                {messages.map((msg, index) => (
                    <div key={index} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                        <div className={`max-w-xl p-3 rounded-lg text-sm whitespace-pre-line prose prose-invert ${msg.role === 'user' ? 'bg-cyan-600 text-white' : 'bg-gray-700 text-gray-200'}`}>
                            {msg.text}
                        </div>
                    </div>
                ))}
                {isLoading && messages[messages.length-1]?.role === 'user' && (
                    <div className="flex justify-start">
                        <div className="p-3 rounded-lg bg-gray-700 text-gray-200">...</div>
                    </div>
                )}
                <div ref={messagesEndRef} />
            </div>
            <div className="p-2 border-t border-gray-700">
                <form onSubmit={(e) => { e.preventDefault(); handleSendMessage(); }} className="flex gap-2">
                    <input
                        type="text"
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        placeholder="Continue the dialogue..."
                        className="w-full bg-gray-700/50 p-2 rounded text-sm text-white"
                        disabled={isLoading}
                    />
                    <button type="submit" disabled={isLoading || !input.trim()} className="px-4 bg-cyan-600 rounded disabled:opacity-50">Send</button>
                </form>
            </div>
        </div>
    );
};

export default AIDissertationGenerator;