
import React, { useState, useCallback, useEffect } from 'react';
import { AICommandBar } from './components/AICommandBar';
import { ConversationStream } from './components/ConversationStream';
import { DynamicWidgetGrid } from './components/DynamicWidgetGrid';
import { UserState, Message, UIComponentSpec } from './types';
import { INITIAL_USER_STATE } from './constants';
import { callAuraApi } from './services/geminiService';

const App: React.FC = () => {
  const [userState, setUserState] = useState<UserState>(INITIAL_USER_STATE);
  const [messages, setMessages] = useState<Message[]>([]);
  const [uiComponents, setUiComponents] = useState<UIComponentSpec[] | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    // Initial greeting from Aura
    setMessages([
      {
        id: 'aura-intro',
        sender: 'aura',
        text: "Hello. I'm Aura. How can I help you manage your finances today?",
      },
    ]);
  }, []);

  const handleSendCommand = useCallback(async (prompt: string) => {
    if (!prompt.trim()) return;

    setIsLoading(true);
    setError(null);
    const userMessage: Message = { id: Date.now().toString(), sender: 'user', text: prompt };
    setMessages(prev => [...prev, userMessage]);

    try {
      const response = await callAuraApi(userState, prompt);
      
      setUserState(response.updatedUserState);
      
      const auraMessage: Message = {
        id: (Date.now() + 1).toString(),
        sender: 'aura',
        text: response.naturalLanguageResponse,
      };
      setMessages(prev => [...prev, auraMessage]);
      
      setUiComponents(response.uiComponents);

    } catch (err) {
      const errorMessage = "Sorry, I encountered an error. My systems might be temporarily overloaded. Please try again in a moment.";
      setError(errorMessage);
       const auraErrorMessage: Message = {
        id: (Date.now() + 1).toString(),
        sender: 'aura',
        text: errorMessage,
      };
      setMessages(prev => [...prev, auraErrorMessage]);
    } finally {
      setIsLoading(false);
    }
  }, [userState]);

  return (
    <div className="min-h-screen bg-aura-gray-900 text-white font-sans flex flex-col p-4 md:p-6 lg:p-8">
      <header className="w-full max-w-7xl mx-auto mb-6 animate-fade-in">
        <h1 className="text-3xl font-bold text-center bg-clip-text text-transparent bg-gradient-to-r from-aura-blue-400 to-aura-purple-400">
          Project Aura
        </h1>
        <p className="text-center text-aura-gray-600">The Sentient Banking Demo</p>
      </header>
      
      <main className="flex-grow w-full max-w-7xl mx-auto flex flex-col md:flex-row gap-6">
        <div className="md:w-2/3 lg:w-3/4 flex flex-col animate-slide-in-up">
            <DynamicWidgetGrid components={uiComponents} userState={userState} />
        </div>
        <div className="md:w-1/3 lg:w-1/4 flex flex-col animate-slide-in-up" style={{ animationDelay: '200ms' }}>
           <ConversationStream messages={messages} />
        </div>
      </main>

      <footer className="w-full max-w-7xl mx-auto pt-6">
        <AICommandBar onSendCommand={handleSendCommand} isLoading={isLoading} />
        {error && <p className="text-red-400 text-center mt-2 text-sm">{error}</p>}
      </footer>
    </div>
  );
};

export default App;
