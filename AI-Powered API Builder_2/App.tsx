import React, { useState, useEffect, useCallback } from 'react';
import { v4 as uuidv4 } from 'uuid';
import { Sidebar } from './components/Sidebar';
import { ApiEditor } from './components/ApiEditor';
import { ChatPanel } from './components/ChatPanel';
import { Welcome } from './components/Welcome';
import { useLocalStorage } from './hooks/useLocalStorage';
import type { ApiConfig, ChatMessage } from './types/index';
import * as aiService from './services/aiService';

const App: React.FC = () => {
  const [apis, setApis] = useLocalStorage<ApiConfig[]>('userApis', []);
  const [activeApiId, setActiveApiId] = useState<string | null>(null);
  const [chatHistory, setChatHistory] = useLocalStorage<ChatMessage[]>('chatHistory', []);
  const [isChatLoading, setIsChatLoading] = useState(false);

  useEffect(() => {
    if (activeApiId === null && apis.length > 0) {
      setActiveApiId(apis[0].id);
    }
  }, [apis, activeApiId]);
  
  const handleCreateNewApi = () => {
    const newApi: ApiConfig = {
      id: uuidv4(),
      name: 'Untitled API',
      method: 'GET',
      path: '/new-endpoint',
      prompt: 'Generate a list of 5 items.',
      schema: null,
    };
    setApis(prev => [newApi, ...prev]);
    setActiveApiId(newApi.id);
  };

  const handleUpdateApi = useCallback((updatedApi: ApiConfig) => {
    setApis(prev => prev.map(api => api.id === updatedApi.id ? updatedApi : api));
  }, [setApis]);

  const handleDeleteApi = (idToDelete: string) => {
    setApis(prev => prev.filter(api => api.id !== idToDelete));
    if (activeApiId === idToDelete) {
      setActiveApiId(apis.length > 1 ? apis.filter(api => api.id !== idToDelete)[0].id : null);
    }
  };
  
  const handleSendMessage = async (message: string) => {
    if (!message.trim()) return;

    const userMessage: ChatMessage = { role: 'user', parts: [{ text: message }] };
    const newHistory = [...chatHistory, userMessage];
    setChatHistory(newHistory);
    setIsChatLoading(true);

    try {
      const modelResponse = await aiService.continueChat(newHistory);
      const modelMessage: ChatMessage = { role: 'model', parts: [{ text: modelResponse }] };
      setChatHistory([...newHistory, modelMessage]);
    } catch (error) {
      console.error("Chat Error:", error);
      const errorMessage: ChatMessage = { role: 'model', parts: [{ text: "Sorry, I encountered an error. Please try again." }] };
      setChatHistory([...newHistory, errorMessage]);
    } finally {
      setIsChatLoading(false);
    }
  };

  const activeApi = apis.find(api => api.id === activeApiId);

  return (
    <div className="flex h-screen bg-gray-950 text-gray-200 font-sans">
      <Sidebar
        apis={apis}
        activeApiId={activeApiId}
        onSelectApi={setActiveApiId}
        onCreateNewApi={handleCreateNewApi}
      />
      <main className="flex-1 flex flex-col overflow-hidden">
        {activeApi ? (
          <ApiEditor
            key={activeApi.id}
            api={activeApi}
            onUpdate={handleUpdateApi}
            onDelete={handleDeleteApi}
          />
        ) : (
           <Welcome onCreateNewApi={handleCreateNewApi} />
        )}
      </main>
      <ChatPanel
        messages={chatHistory}
        onSendMessage={handleSendMessage}
        isLoading={isChatLoading}
      />
    </div>
  );
};

export default App;