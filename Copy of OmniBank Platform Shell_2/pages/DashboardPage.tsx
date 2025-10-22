
import React, { useState, useEffect } from 'react';
import { Sidebar } from '../components/Sidebar';
import { ResourceView } from '../components/ResourceView';
import { ResourcesEnum } from '../types';
import { TRANSACTION } from '../constants';
import { BankIcon, UserCircleIcon, ArrowLeftOnRectangleIcon, CodeBracketIcon, VideoCameraIcon, PaintBrushIcon, ShieldExclamationIcon, Cog6ToothIcon } from '../components/icons';
import { AiChatbot } from '../components/AiChatbot';
import VideoPage from './VideoPage';
import ImagePage from './ImagePage';
import PermissionsPage from './PermissionsPage';
import { CredentialsModal } from '../components/CredentialsModal';
import { getCredentials, saveCredentials, clearCredentials } from '../services/mtApi';


interface DashboardPageProps {
  navigateTo: (path: 'home' | 'login' | 'signup' | 'dashboard') => void;
}

type DashboardView = 'portal' | 'video' | 'image' | 'permissions';

const DashboardPage: React.FC<DashboardPageProps> = ({ navigateTo }) => {
  const [selectedResource, setSelectedResource] = useState<ResourcesEnum>(TRANSACTION);
  const [currentView, setCurrentView] = useState<DashboardView>('portal');
  const [isCredsModalOpen, setIsCredsModalOpen] = useState(false);
  const [credentials, setCredentials] = useState(getCredentials());

  useEffect(() => {
    // Open credentials modal on first load if not set
    if (!credentials) {
      setIsCredsModalOpen(true);
    }
  }, []);

  const handleSaveCredentials = (creds: {orgId: string, apiKey: string}) => {
    saveCredentials(creds);
    setCredentials(creds);
    setIsCredsModalOpen(false);
    // The ResourceView component will reload automatically when its `hasCredentials` prop changes.
  };

  const handleClearCredentials = () => {
    clearCredentials();
    setCredentials(null);
    setIsCredsModalOpen(false);
  };
  
  const renderCurrentView = () => {
    switch (currentView) {
        case 'video':
            return <VideoPage />;
        case 'image':
            return <ImagePage />;
        case 'permissions':
            return <PermissionsPage />;
        case 'portal':
        default:
            return (
                <div className="flex flex-1 overflow-hidden">
                    <Sidebar
                        selectedResource={selectedResource}
                        setSelectedResource={setSelectedResource}
                    />
                    <main className="flex-1 flex flex-col overflow-hidden">
                        <ResourceView 
                            key={selectedResource + (credentials ? credentials.orgId : '')}
                            selectedResource={selectedResource}
                            onShowCredentials={() => setIsCredsModalOpen(true)}
                            hasCredentials={!!credentials}
                        />
                    </main>
                </div>
            )
    }
  }

  const NavButton: React.FC<{
    view: DashboardView;
    label: string;
    icon: React.ReactNode;
  }> = ({ view, label, icon }) => (
    <button
      onClick={() => setCurrentView(view)}
      className={`flex items-center gap-2 px-3 py-2 rounded-md text-sm font-medium transition-colors ${
        currentView === view
          ? 'bg-primary/20 text-primary'
          : 'text-text-secondary hover:bg-surface hover:text-text-main'
      }`}
    >
      {icon}
      {label}
    </button>
  );

  return (
    <div className="flex flex-col h-screen bg-background text-text-main">
      <header className="h-16 flex-shrink-0 bg-surface border-b border-border flex items-center justify-between px-6 z-10">
         <div className="flex items-center gap-x-6">
            <div className="flex items-center gap-x-3">
                <BankIcon className="w-8 h-8 text-primary" />
                <h1 className="text-xl font-bold text-text-main hidden sm:block">OmniBank</h1>
            </div>
            <nav className="flex items-center gap-x-2">
                <NavButton view="portal" label="Developer Portal" icon={<CodeBracketIcon className="w-5 h-5"/>} />
                <NavButton view="video" label="Video Studio" icon={<VideoCameraIcon className="w-5 h-5"/>} />
                <NavButton view="image" label="Image Studio" icon={<PaintBrushIcon className="w-5 h-5"/>} />
                <NavButton view="permissions" label="Permissions" icon={<ShieldExclamationIcon className="w-5 h-5"/>} />
            </nav>
         </div>
         <div className="flex items-center space-x-4">
            <button
                onClick={() => setIsCredsModalOpen(true)}
                className="flex items-center space-x-2 px-3 py-2 text-sm rounded-md bg-surface-2 hover:bg-border transition-colors text-text-secondary"
                aria-label="API Settings"
            >
                <Cog6ToothIcon className="w-5 h-5"/>
                <span className="hidden md:inline">API Settings</span>
            </button>
            <div className="flex items-center space-x-2">
                <UserCircleIcon className="w-6 h-6 text-text-secondary"/>
                <span className="text-sm text-text-secondary hidden md:inline">dev@omnibank.io</span>
            </div>
            <button 
                onClick={() => navigateTo('home')} 
                className="flex items-center space-x-2 px-3 py-2 text-sm rounded-md bg-surface-2 hover:bg-border transition-colors text-text-secondary"
                aria-label="Logout"
            >
                <ArrowLeftOnRectangleIcon className="w-5 h-5"/>
                <span className="hidden md:inline">Logout</span>
            </button>
         </div>
    </header>
    {renderCurrentView()}
    {currentView === 'portal' && <AiChatbot />}
     <CredentialsModal
        isOpen={isCredsModalOpen}
        onClose={() => setIsCredsModalOpen(false)}
        onSave={handleSaveCredentials}
        onClear={handleClearCredentials}
        initialCreds={credentials}
      />
    </div>
  );
};

export default DashboardPage;
