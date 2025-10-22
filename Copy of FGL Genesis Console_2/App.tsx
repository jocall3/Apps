
import React, { useState, useCallback, useRef, useEffect } from 'react';
import { InputBar } from './components/InputBar';
import { StoryDisplay } from './components/StoryDisplay';
import { generateStoryStream } from './services/geminiService';
import { Message } from './types';

const App: React.FC = () => {
    const [messages, setMessages] = useState<Message[]>([
        {
            role: 'model',
            content: "🌌 FGL Genesis Console Initialized.\nSpinning reality fibres...\n\nEnter a concept, a scene, or a question to begin weaving a narrative with Fractal Genesis Language."
        }
    ]);
    const [isLoading, setIsLoading] = useState(false);

    const handleSend = useCallback(async (prompt: string) => {
        if (isLoading || !prompt) return;

        setIsLoading(true);
        const newMessages: Message[] = [...messages, { role: 'user', content: prompt }];
        setMessages(newMessages);

        // Add a placeholder for the model's response
        setMessages(prev => [...prev, { role: 'model', content: '' }]);

        try {
            const stream = generateStoryStream(prompt);
            for await (const chunk of stream) {
                setMessages(prev => {
                    const lastMessage = prev[prev.length - 1];
                    if (lastMessage && lastMessage.role === 'model') {
                        const updatedMessages = [...prev];
                        updatedMessages[prev.length - 1] = {
                            ...lastMessage,
                            content: lastMessage.content + chunk
                        };
                        return updatedMessages;
                    }
                    return prev;
                });
            }
        } catch (error) {
            console.error("Error generating story:", error);
            const errorMessage = error instanceof Error ? error.message : "An unknown error occurred.";
            setMessages(prev => {
                const updatedMessages = [...prev];
                const lastMessage = updatedMessages[updatedMessages.length - 1];
                if (lastMessage && lastMessage.role === 'model' && lastMessage.content === '') {
                     updatedMessages[updatedMessages.length - 1] = {
                        role: 'model',
                        content: `Error: Could not weave narrative. ${errorMessage}`
                    };
                } else {
                    updatedMessages.push({
                        role: 'model',
                        content: `Error: Could not weave narrative. ${errorMessage}`
                    });
                }
                return updatedMessages;
            });
        } finally {
            setIsLoading(false);
        }
    }, [isLoading, messages]);
    
    return (
        <div className="bg-black text-gray-200 h-screen flex flex-col font-mono bg-grid-cyan-500/[0.05]">
             <header className="p-4 border-b border-cyan-500/30 text-center shadow-[0_0_20px_rgba(0,255,255,0.3)]">
                <h1 className="text-2xl font-bold text-cyan-400 tracking-widest">
                    🌌 FGL Genesis Console
                </h1>
            </header>
            <StoryDisplay messages={messages} isLoading={isLoading} />
            <InputBar onSend={handleSend} isLoading={isLoading} />
        </div>
    );
};

export default App;
