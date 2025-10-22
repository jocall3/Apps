// @/constants/navigation.ts
import React from 'react';
import { View } from '../types';
import {
    EcosystemIcon, TransactionsIcon, BudgetsIcon, InvestmentsIcon, AIAdvisorIcon,
    QuantumWeaverIcon, GenesisEngineIcon, CorporateCommandIcon, ControlCenterIcon,
    SimulationEngineIcon, PaymentOrdersIcon, CounterpartiesIcon, InvoicesIcon,
    ComplianceIcon, AnomaliesIcon, APIIntegrationIcon, AIAgentNetworkIcon, TerminalIcon,
    AIAdStudioIcon, CryptoIcon, GoalsIcon, MarketplaceIcon, PersonalizationIcon,
    CardCustomizationIcon, BiometricIcon, OpenBankingIcon, VisionIcon, RewardsIcon,
    CreditHealthIcon, SettingsIcon, HRIcon, SupplyChainIcon, DAOBrowserIcon, LegalIcon
} from './icons';

/**
 * @description An array of navigation item objects used to build the primary sidebar navigation.
 * Each object represents a main view within the application.
 */
export const NAV_ITEMS = [
    { id: View.EcosystemHub, label: 'Ecosystem', icon: <EcosystemIcon /> },
    { id: View.Transactions, label: 'Transactions', icon: <TransactionsIcon /> },
    { id: View.Budgets, label: 'Budgets', icon: <BudgetsIcon /> },
    { id: View.Investments, label: 'Investments', icon: <InvestmentsIcon /> },
    { id: View.AIAdvisor, label: 'AI Advisor', icon: <AIAdvisorIcon /> },
    { id: View.QuantumWeaver, label: 'Quantum Weaver', icon: <QuantumWeaverIcon /> },
    { id: View.GenesisEngine, label: 'Genesis Engine', icon: <GenesisEngineIcon /> },
    { id: View.CorporateDashboard, label: 'Corp Dashboard', icon: <CorporateCommandIcon /> },
    { id: View.HRDashboard, label: 'Human Resources', icon: <HRIcon /> },
    { id: View.SupplyChain, label: 'Supply Chain', icon: <SupplyChainIcon /> },
    { id: View.ContractManagement, label: 'Legal', icon: <LegalIcon /> },
    { id: View.DAOBrowser, label: 'DAO Browser', icon: <DAOBrowserIcon /> },
    { id: View.ControlCenter, label: 'Control Center', icon: <ControlCenterIcon /> },
    { id: View.SimulationEngine, label: 'Simulation Engine', icon: <SimulationEngineIcon /> },
    { id: View.PaymentOrders, label: 'Payment Orders', icon: <PaymentOrdersIcon /> },
    { id: View.Counterparties, label: 'Counterparties', icon: <CounterpartiesIcon /> },
    { id: View.Invoices, label: 'Invoices', icon: <InvoicesIcon /> },
    { id: View.Compliance, label: 'Compliance', icon: <ComplianceIcon /> },
    { id: View.Anomalies, label: 'Anomaly Detection', icon: <AnomaliesIcon /> },
    { id: View.APIIntegration, label: 'API Status', icon: <APIIntegrationIcon /> },
    { id: View.AIAgentNetwork, label: 'AI Agent Network', icon: <AIAgentNetworkIcon /> },
    { id: View.APIConsole, label: 'API Console', icon: <TerminalIcon /> },
    { id: View.AIAdStudio, label: 'AI Ad Studio', icon: <AIAdStudioIcon /> },
    { id: View.Crypto, label: 'Crypto & Web3', icon: <CryptoIcon /> },
    { id: View.Goals, label: 'Financial Goals', icon: <GoalsIcon /> },
    { id: View.Marketplace, label: 'Marketplace', icon: <MarketplaceIcon /> },
    { id: View.Personalization, label: 'Personalization', icon: <PersonalizationIcon /> },
    { id: View.CardCustomization, label: 'Customize Card', icon: <CardCustomizationIcon /> },
    { id: View.Security, label: 'Security & Biometrics', icon: <BiometricIcon /> },
    { id: View.OpenBanking, label: 'Open Banking', icon: <OpenBankingIcon /> },
    { id: View.SASPlatforms, label: 'The Winning Vision', icon: <VisionIcon /> },
    { id: View.Rewards, label: 'Rewards Hub', icon: <RewardsIcon /> },
    { id: View.CreditHealth, label: 'Credit Health', icon: <CreditHealthIcon /> },
    { id: View.Settings, label: 'Settings', icon: <SettingsIcon /> },
];
