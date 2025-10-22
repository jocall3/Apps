import React, { useState, useContext, useEffect } from 'react';
import Header from './components/Header';
import Sidebar from './components/Sidebar';
import EcosystemHubView from './components/EcosystemHubView';
import TransactionsView from './components/TransactionsView';
import SendMoneyView from './components/SendMoneyView';
import InvestmentsView from './components/InvestmentsView';
import AIAdvisorView from './components/AIAdvisorView/index';
import SecurityView from './components/SecurityView';
import BudgetsView from './components/BudgetsView';
import VoiceControl from './components/VoiceControl';
import QuantumWeaverView from './components/QuantumWeaverView';
import MarketplaceView from './components/MarketplaceView';
import { View } from './types';
import { DataContext } from './context/DataContext';
import CorporateCommandView from './components/CorporateCommandView';
import APIConsoleView from './components/APIConsoleView';
import ControlCenterView from './components/ControlCenterView';
import AIAgentNetworkView from './components/AIAgentNetworkView';
import PaymentOrdersView from './components/PaymentOrdersView';
import CounterpartiesView from './components/CounterpartiesView';
import InvoicesView from './components/InvoicesView';
import SimulationEngineView from './components/SimulationEngineView';
import GoalsView from './components/GoalsView';
import GenesisEngineView from './components/GenesisEngineView';
import ComplianceView from './components/ComplianceView';
import AnomaliesView from './components/AnomaliesView';
import TheVisionView from './components/TheVisionView';
import APIIntegrationView from './components/APIIntegrationView';
import OpenBankingView from './components/OpenBankingView';
import RewardsView from './components/RewardsView';
import CreditHealthView from './components/CreditHealthView';
import SettingsView from './components/SettingsView';
import PersonalizationView from './components/PersonalizationView';
import CardCustomizationView from './components/CardCustomizationView';
import AIAdStudioView from './components/AIAdStudioView';
import CryptoView from './components/CryptoView';
import Toast from './components/Toast';
import HRDashboardView from './components/hr/HRDashboardView';
import SupplyChainView from './components/supply_chain/SupplyChainView';
import DAOBrowserView from './components/web3/DAOBrowserView';
import ContractManagementView from './components/legal/ContractManagementView';


// The main component that orchestrates the entire UI.
export const App: React.FC = () => {
  const [activeView, setActiveView] = useState<View>(View.EcosystemHub);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [previousView, setPreviousView] = useState<View | null>(null);
  
  const dataContext = useContext(DataContext);
  if (!dataContext) {
    throw new Error("App must be used within a DataProvider");
  }
  const { customBackgroundUrl, activeIllusion, toastNotifications } = dataContext;

  const handleSetView = (view: View) => {
    setPreviousView(activeView);
    setActiveView(view);
  }
  
  const renderView = () => {
    switch (activeView) {
      case View.EcosystemHub: return <EcosystemHubView />;
      case View.Transactions: return <TransactionsView />;
      case View.SendMoney: return <SendMoneyView setActiveView={handleSetView} />;
      case View.Budgets: return <BudgetsView />;
      case View.Investments: return <InvestmentsView />;
      case View.SASPlatforms: return <TheVisionView />;
      case View.AIAdvisor: return <AIAdvisorView previousView={previousView} />;
      case View.QuantumWeaver: return <QuantumWeaverView />;
      case View.GenesisEngine: return <GenesisEngineView />;
      case View.AIAdStudio: return <AIAdStudioView />;
      case View.Crypto: return <CryptoView />;
      case View.Goals: return <GoalsView />;
      case View.Marketplace: return <MarketplaceView />;
      case View.Personalization: return <PersonalizationView />;
      case View.CardCustomization: return <CardCustomizationView />;
      case View.Security: return <SecurityView />;
      case View.OpenBanking: return <OpenBankingView />;
      case View.CorporateDashboard: return <CorporateCommandView setActiveView={handleSetView} />;
      case View.APIIntegration: return <APIIntegrationView />;
      case View.APIConsole: return <APIConsoleView />;
      case View.Rewards: return <RewardsView />;
      case View.CreditHealth: return <CreditHealthView />;
      case View.Settings: return <SettingsView />;
      case View.PaymentOrders: return <PaymentOrdersView />;
      case View.Counterparties: return <CounterpartiesView />;
      case View.Invoices: return <InvoicesView />;
      case View.Compliance: return <ComplianceView />;
      case View.Anomalies: return <AnomaliesView />;
      case View.ControlCenter: return <ControlCenterView />;
      case View.AIAgentNetwork: return <AIAgentNetworkView />;
      case View.SimulationEngine: return <SimulationEngineView />;
      // New Corporate OS Views
      case View.HRDashboard: return <HRDashboardView />;
      case View.SupplyChain: return <SupplyChainView />;
      case View.DAOBrowser: return <DAOBrowserView />;
      case View.ContractManagement: return <ContractManagementView />;
      default: return <EcosystemHubView />;
    }
  }

  const backgroundStyle = customBackgroundUrl ? { backgroundImage: `url(${customBackgroundUrl})` } : {};
  const backgroundClass = customBackgroundUrl ? 'bg-cover bg-center bg-no-repeat' : '';

  return (
    <>
      <div 
        style={backgroundStyle}
        className={`flex h-screen bg-gray-900 text-gray-100 font-sans transition-all duration-500 ${backgroundClass}`}
      >
        {activeIllusion === 'aurora' && (
            <div className="aurora-bg">
                <div className="aurora__item"></div>
                <div className="aurora__item"></div>
                <div className="aurora__item"></div>
                <div className="aurora__item"></div>
            </div>
        )}
        <Sidebar activeView={activeView} setActiveView={handleSetView} isOpen={isSidebarOpen} setIsOpen={setIsSidebarOpen} />
        <div className="flex-1 flex flex-col overflow-hidden">
          <Header onMenuClick={() => setIsSidebarOpen(true)} />
          <main className="flex-1 overflow-x-hidden overflow-y-auto bg-gray-900/50 p-6">
            {renderView()}
          </main>
        </div>
        <VoiceControl setActiveView={handleSetView} />
      </div>
      <Toast notifications={toastNotifications} onDismiss={() => {}} />
      <style>{`
        .aurora-bg { position: fixed; inset: 0; z-index: -1; }
        .aurora__item { position: absolute; border-radius: 50%; width: 50vw; height: 50vw; filter: blur(100px); opacity: 0.3; }
        .aurora__item:nth-of-type(1) { top: -25vw; left: -25vw; background: #0891b2; animation: aurora-1 15s ease-in-out infinite alternate; }
        .aurora__item:nth-of-type(2) { top: -25vw; right: -25vw; background: #4338ca; animation: aurora-2 17s ease-in-out infinite alternate; }
        .aurora__item:nth-of-type(3) { bottom: -25vw; right: -25vw; background: #6d28d9; animation: aurora-3 20s ease-in-out infinite alternate; }
        .aurora__item:nth-of-type(4) { bottom: -25vw; left: -25vw; background: #be185d; animation: aurora-4 22s ease-in-out infinite alternate; }
        @keyframes aurora-1 { to { transform: translateY(20vw); } }
        @keyframes aurora-2 { to { transform: translateX(-30vw); } }
        @keyframes aurora-3 { to { transform: translateY(-15vw) translateX(-10vw); } }
        @keyframes aurora-4 { to { transform: translateY(10vw) translateX(20vw); } }
      `}</style>
    </>
  );
};
