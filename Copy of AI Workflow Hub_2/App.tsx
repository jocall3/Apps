
import React, { useState } from 'react';
import Sidebar from './components/Sidebar';
import ChatWindow from './components/ChatWindow';
import Summarizer from './components/Summarizer';
import WorkflowBuilder from './components/WorkflowBuilder';
import { AppView } from './types';

const App: React.FC = () => {
  const [activeView, setActiveView] = useState<AppView>(AppView.Chat);

  const renderActiveView = () => {
    switch (activeView) {
      case AppView.Chat:
        return <ChatWindow />;
      case AppView.Summarize:
        return <Summarizer />;
      case AppView.Workflow:
        return <WorkflowBuilder />;
      default:
        return <ChatWindow />;
    }
  };

  return (
    <div className="flex h-screen bg-gray-900 font-sans">
      <Sidebar activeView={activeView} setActiveView={setActiveView} />
      <main className="flex-1 p-4 sm:p-6 md:p-8 overflow-y-auto">
        {renderActiveView()}
      </main>
    </div>
  );
};

export default App;
