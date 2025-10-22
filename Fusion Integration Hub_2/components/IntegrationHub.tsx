
import React, { useState, useCallback, useMemo } from 'react';
import { ExternalApp, IntegrationStatus } from '../types';
import { geminiService } from '../services/geminiService';
import { AppCard } from './AppCard';
import { AiInsights } from './AiInsights';

const initialApps: ExternalApp[] = [
  {
    id: "gemini-ai",
    name: "Google Gemini AI",
    logoUrl: "https://www.gstatic.com/lamda/images/gemini_wordmark_2023_1_1_v2_f81254336c2f57a05ebf3fd924a82ecf.svg",
    description: "The AI powerhouse of your enterprise. Connect to unlock cross-platform analytics and strategic recommendations.",
    status: IntegrationStatus.Disconnected,
    isAIApp: true,
    features: ["Strategic Insights", "Content Generation", "Predictive Analytics"],
  },
  {
    id: "sales-crm",
    name: "SalesMaster CRM",
    logoUrl: "https://picsum.photos/seed/crm/48/48",
    description: "Synchronize rich customer data, automate sales workflows, and enhance client relationship management.",
    status: IntegrationStatus.Disconnected,
    apiKey: "sk-crm-xxxxxxxxxxxxxxxxxxxx-uniqueid",
    features: ["Customer 360", "Lead Management", "Sales Automation"],
  },
  {
    id: "marketing-suite",
    name: "MarketingPro Suite",
    logoUrl: "https://picsum.photos/seed/marketing/48/48",
    description: "Automate sophisticated marketing campaigns, track performance, and personalize customer journeys for maximum impact.",
    status: IntegrationStatus.Error,
    features: ["Campaign Automation", "Performance Analytics", "Personalization"],
  },
  {
    id: "data-warehouse",
    name: "DataVault Analytics",
    logoUrl: "https://picsum.photos/seed/data/48/48",
    description: "Securely centralize and analyze vast amounts of financial data for robust reporting and strategic decision-making.",
    status: IntegrationStatus.Connected,
    apiKey: "dv-prod-xxxxxxxxxxxxxxxxxxxx-api-key",
    features: ["Data Consolidation", "BI Reporting", "Secure Storage"],
  },
];

export function IntegrationHub() {
  const [apps, setApps] = useState<ExternalApp[]>(initialApps);
  const [loadingAppId, setLoadingAppId] = useState<string | null>(null);
  const [geminiInsights, setGeminiInsights] = useState<string | null>(null);
  const [isGeneratingInsights, setIsGeneratingInsights] = useState(false);

  const handleConnectToggle = useCallback((appId: string) => {
    setLoadingAppId(appId);
    setApps((prevApps) =>
      prevApps.map((app) =>
        app.id === appId
          ? { ...app, status: IntegrationStatus.Connecting }
          : app
      )
    );

    // Simulate API call
    setTimeout(() => {
      setApps((prevApps) =>
        prevApps.map((app) =>
          app.id === appId
            ? { ...app, status: app.status === IntegrationStatus.Connecting ? (app.id === 'marketing-suite' ? IntegrationStatus.Error : IntegrationStatus.Connected) : IntegrationStatus.Disconnected }
            : app
        )
      );
      setLoadingAppId(null);
    }, 1500 + Math.random() * 1000);
  }, []);

  const handleRevealApiKey = useCallback((appId: string) => {
    // In a real app, this might trigger an audit log event
    console.log(`API key revealed for app: ${appId}`);
  }, []);

  const handleGenerateGeminiInsights = useCallback(() => {
    setIsGeneratingInsights(true);
    setGeminiInsights(null);
    const connectedApps = apps.filter(app => app.status === IntegrationStatus.Connected && !app.isAIApp);
    
    geminiService.generateInsights(connectedApps)
      .then(insights => {
        setGeminiInsights(insights);
      })
      .catch(error => {
        setGeminiInsights("An error occurred while generating insights. The AI may be temporarily unavailable.");
      })
      .finally(() => {
        setIsGeneratingInsights(false);
      });
  }, [apps]);

  const geminiAppConnected = useMemo(() => apps.some(app => app.isAIApp && app.status === IntegrationStatus.Connected), [apps]);

  return (
    <div className="p-8 max-w-7xl mx-auto">
      <header className="mb-14 text-center">
        <h1 className="text-5xl md:text-6xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-green-400 via-sky-500 to-indigo-600 tracking-tight drop-shadow-lg pb-2">
          Citibank Fusion Integration Hub
        </h1>
        <p className="mt-5 text-xl text-gray-300 max-w-3xl mx-auto leading-relaxed">
          The ultimate platform to seamlessly connect, empower, and revolutionize your financial enterprise with cutting-edge AI and global applications.
        </p>
      </header>

      <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-8">
        {apps.map((app) => (
          <AppCard
            key={app.id}
            app={app}
            onConnectToggle={handleConnectToggle}
            onRevealApiKey={handleRevealApiKey}
            loadingAppId={loadingAppId}
          />
        ))}
      </section>

      <AiInsights 
        isGenerating={isGeneratingInsights}
        insights={geminiInsights}
        onGenerate={handleGenerateGeminiInsights}
        geminiAppConnected={geminiAppConnected}
      />

      <footer className="mt-24 text-center text-gray-500 text-sm opacity-80">
        <p>
          &copy; 2024 Citibank Fusion Inc. All rights reserved. Pioneering the future of intelligent finance.
        </p>
        <p className="mt-1 text-xs">
          Built with passion, precision, and a relentless pursuit of perfection.
        </p>
      </footer>
    </div>
  );
}
