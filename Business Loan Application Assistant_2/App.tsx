
import React, { useState, useEffect, useCallback } from 'react';
import { Message, Document, DocumentName } from './types';
import { generateResponse } from './services/geminiService';
import Header from './components/Header';
import ChatWindow from './components/ChatWindow';
import ChatInput from './components/ChatInput';
import ApplicationDetails from './components/ApplicationDetails';
import { Content } from '@google/genai';

const INITIAL_DOCUMENTS: Document[] = [
  { id: '1', name: 'Business Plan', status: 'pending' },
  { id: '2', name: 'Financial Statements', status: 'pending' },
  { id: '3', name: 'Tax Returns', status: 'pending' },
  { id: '4', name: 'Bank Statements', status: 'pending' },
  { id: '5', name: 'Legal Documents', status: 'pending' },
  { id: '6', name: 'Collateral Details', status: 'pending' },
];

const App: React.FC = () => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [documents, setDocuments] = useState<Document[]>(INITIAL_DOCUMENTS);
  const [isLoading, setIsLoading] = useState(false);
  const [chatHistory, setChatHistory] = useState<Content[]>([]);

  const initializeChat = useCallback(() => {
    const welcomeMessage: Message = {
      id: crypto.randomUUID(),
      role: 'model',
      text: "Hello! I'm your assistant for your business loan application. How can I help you get started? You can ask questions or upload your documents directly.",
    };
    setMessages([welcomeMessage]);
    setDocuments(INITIAL_DOCUMENTS);
    setChatHistory([]);
  }, []);
  
  useEffect(() => {
    initializeChat();
  }, [initializeChat]);


  const handleNewChat = () => {
    initializeChat();
  };

  const handleSendMessage = async (
    prompt: string,
    image?: { mimeType: string; data: string }
  ) => {
    setIsLoading(true);
    const userMessage: Message = {
      id: crypto.randomUUID(),
      role: 'user',
      text: prompt,
      image: image ? `data:${image.mimeType};base64,${image.data}` : undefined,
    };
    setMessages(prev => [...prev, userMessage]);

    const geminiResponse = await generateResponse(chatHistory, prompt, image);
    
    const modelMessage: Message = {
      id: crypto.randomUUID(),
      role: 'model',
      text: geminiResponse.textResponse,
    };

    setMessages(prev => [...prev, modelMessage]);

    if (geminiResponse.documentUploaded) {
      setDocuments(prevDocs =>
        prevDocs.map(doc =>
          doc.name === geminiResponse.documentUploaded
            ? { ...doc, status: 'uploaded' }
            : doc
        )
      );
    }
    
    // Update history for next turn
    const userParts = image ? [{ inlineData: { mimeType: image.mimeType, data: image.data } }, { text: prompt }] : [{text: prompt}];
    const modelParts = [{text: JSON.stringify(geminiResponse)}];

    setChatHistory(prevHistory => [
      ...prevHistory,
      { role: 'user', parts: userParts },
      { role: 'model', parts: modelParts }
    ]);
    
    setIsLoading(false);
  };

  return (
    <div className="flex flex-col h-screen font-sans">
      <Header onNewChat={handleNewChat} />
      <main className="flex flex-1 flex-col md:flex-row overflow-hidden">
        <div className="flex-1 flex flex-col">
          <ChatWindow messages={messages} isLoading={isLoading} />
          <ChatInput onSendMessage={handleSendMessage} isLoading={isLoading} />
        </div>
        <ApplicationDetails documents={documents} />
      </main>
    </div>
  );
};

export default App;
