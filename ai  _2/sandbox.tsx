import React from 'react';
import ReactDOM from 'react-dom/client';
import './index.css';

import { AiCommitGenerator } from './components/features/AiCommitGenerator';
import { NotificationProvider } from './contexts/NotificationContext';
import { mockGenerateCommitMessageStream } from './services/mockAiService';

const rootElement = document.getElementById('root');
if (!rootElement) {
  throw new Error("Could not find root element to mount to");
}

// A simple mock of the NotificationProvider for the sandbox
const MockNotificationProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    return (
        <>
            {children}
            {/* A placeholder for notifications if needed, or can be empty */}
            <div id="notification-root"></div>
        </>
    );
};


const SandboxApp = () => (
    <div className="bg-background w-full h-full p-8">
        <MockNotificationProvider>
            <AiCommitGenerator 
                generateStream={mockGenerateCommitMessageStream} 
            />
        </MockNotificationProvider>
    </div>
);


const root = ReactDOM.createRoot(rootElement);
root.render(
  <React.StrictMode>
    <SandboxApp />
  </React.StrictMode>
);