import React, { useState } from 'react';
import { ChatMessage as ChatMessageType } from './types.ts';
import { Header } from './components/Header.tsx';
import { Chat } from './components/Chat.tsx';

export function App() {
  const [chatHistory, setChatHistory] = useState<ChatMessageType[]>([
    {
      role: 'model',
      text: "Welcome to the AI Diagram Generator! ✨\n\nI can create and modify diagrams for you. Just describe what you want.\n\nFor example, try asking for a 'flowchart for a user login process' or a 'sequence diagram for an online order'.",
      mermaidCode: null,
    },
  ]);
  const [isLoading, setIsLoading] = useState(false);

  const handleSendMessage = async (message: string) => {
    const newUserMessage: ChatMessageType = { role: 'user', text: message };
    const currentChatHistory = [...chatHistory, newUserMessage];
    setChatHistory(currentChatHistory);
    setIsLoading(true);

    try {
      const geminiHistory = currentChatHistory.slice(0, -1).map(msg => ({
          role: msg.role,
          parts: [{ text: msg.text }]
      }));

      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message, history: geminiHistory }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || `API error: ${response.statusText}`);
      }

      const data = await response.json();
      
      const newAiMessage: ChatMessageType = {
        role: 'model',
        text: data.aiResponse,
        mermaidCode: data.mermaidCode,
      };
      setChatHistory(prev => [...prev, newAiMessage]);
    } catch (error) {
      console.error('Failed to send message:', error);
      const errorMessage: ChatMessageType = {
        role: 'model',
        text: `I'm sorry, something went wrong. Here's the error I encountered:\n\n*${error instanceof Error ? error.message : 'An unknown error occurred'}*`,
        mermaidCode: null
      };
      setChatHistory(prev => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-screen max-h-screen bg-transparent">
      <Header />
      <Chat
        history={chatHistory}
        isLoading={isLoading}
        onSendMessage={handleSendMessage}
      />
    </div>
  );
}