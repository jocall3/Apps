
import React, { useState, useCallback } from 'react';
import { Sidebar } from './components/Sidebar';
import { CounterpartyList } from './components/CounterpartyList';
import { CounterpartyDetails } from './components/CounterpartyDetails';
import { CounterpartyForm } from './components/CounterpartyForm';
import type { Counterparty } from './types';
import { LogoIcon } from './components/Icons';

type View = 'list' | 'details' | 'create' | 'edit';

const App: React.FC = () => {
  const [view, setView] = useState<View>('list');
  const [selectedCounterpartyId, setSelectedCounterpartyId] = useState<string | null>(null);

  const handleSelectCounterparty = useCallback((id: string) => {
    setSelectedCounterpartyId(id);
    setView('details');
  }, []);

  const handleShowList = useCallback(() => {
    setSelectedCounterpartyId(null);
    setView('list');
  }, []);

  const handleShowCreateForm = useCallback(() => {
    setSelectedCounterpartyId(null);
    setView('create');
  }, []);

  const handleEditCounterparty = useCallback((id: string) => {
    setSelectedCounterpartyId(id);
    setView('edit');
  }, []);

  const renderContent = () => {
    switch (view) {
      case 'list':
        return <CounterpartyList onSelectCounterparty={handleSelectCounterparty} onAddCounterparty={handleShowCreateForm} />;
      case 'details':
        return selectedCounterpartyId && <CounterpartyDetails id={selectedCounterpartyId} onBack={handleShowList} onEdit={handleEditCounterparty} />;
      case 'create':
        return <CounterpartyForm onCancel={handleShowList} onSuccess={handleShowList} />;
      case 'edit':
        return selectedCounterpartyId && <CounterpartyForm id={selectedCounterpartyId} onCancel={() => handleSelectCounterparty(selectedCounterpartyId)} onSuccess={() => handleSelectCounterparty(selectedCounterpartyId)} />;
      default:
        return <CounterpartyList onSelectCounterparty={handleSelectCounterparty} onAddCounterparty={handleShowCreateForm} />;
    }
  };

  return (
    <div className="flex h-screen bg-slate-900 text-slate-100 font-sans">
      <Sidebar />
      <main className="flex-1 flex flex-col overflow-hidden">
        <header className="bg-slate-900/80 backdrop-blur-sm border-b border-slate-700 p-4 flex items-center justify-between z-10">
            <div className="flex items-center space-x-3">
                <LogoIcon className="h-8 w-8 text-sky-400" />
                <h1 className="text-xl font-bold text-slate-200">Modern Treasury API Explorer</h1>
            </div>
        </header>
        <div className="flex-1 overflow-y-auto p-6 md:p-8">
            {renderContent()}
        </div>
      </main>
    </div>
  );
};

export default App;
