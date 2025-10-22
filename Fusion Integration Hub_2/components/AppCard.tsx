
import React from 'react';
import { ExternalApp, IntegrationStatus } from '../types';
import { ApiKeyDisplay } from './ApiKeyDisplay';

interface AppCardProps {
  app: ExternalApp;
  onConnectToggle: (appId: string) => void;
  onRevealApiKey: (appId: string) => void;
  loadingAppId: string | null;
}

const statusStyles: Record<IntegrationStatus, { border: string; shadow: string; text: string; bg: string }> = {
  [IntegrationStatus.Connected]: { border: 'border-green-500/80', shadow: 'shadow-green-700/30 hover:shadow-green-600/40', text: 'text-green-400', bg: 'bg-green-900/50' },
  [IntegrationStatus.Disconnected]: { border: 'border-gray-700', shadow: 'shadow-gray-900/30 hover:shadow-indigo-900/40', text: 'text-gray-400', bg: 'bg-gray-900/50' },
  [IntegrationStatus.Connecting]: { border: 'border-blue-500/80', shadow: 'shadow-blue-700/30 hover:shadow-blue-600/40', text: 'text-blue-400', bg: 'bg-blue-900/50' },
  [IntegrationStatus.Error]: { border: 'border-red-500/80', shadow: 'shadow-red-700/30 hover:shadow-red-600/40', text: 'text-red-400', bg: 'bg-red-900/50' },
};

// FIX: Changed component to be typed with React.FC to resolve issue with the 'key' prop.
export const AppCard: React.FC<AppCardProps> = ({ app, onConnectToggle, onRevealApiKey, loadingAppId }) => {
  const styles = statusStyles[app.status];
  const isLoading = loadingAppId === app.id;

  return (
    <div
      className={`relative bg-gray-800/60 backdrop-blur-sm rounded-xl shadow-2xl p-7 border-2 ${styles.border} ${styles.shadow} transform transition-all duration-500 hover:scale-105 flex flex-col justify-between`}
    >
      <div>
        <div className="flex items-center mb-5">
          {app.logoUrl && (
            <img src={app.logoUrl} alt={`${app.name} logo`} className="w-12 h-12 mr-4 rounded-full shadow-lg p-1 bg-gradient-to-br from-gray-700 to-gray-900" />
          )}
          <h2 className="text-2xl font-bold text-white leading-tight">{app.name}</h2>
        </div>
        <p className="text-gray-400 mb-5 text-sm leading-relaxed min-h-[60px]">{app.description}</p>

        <div className="flex flex-wrap gap-2 mb-6">
          {app.features?.map(feature => (
            <span key={feature} className="px-3 py-1 bg-purple-900/50 text-purple-300 text-xs rounded-full font-medium shadow-md">
              {feature}
            </span>
          ))}
        </div>

        {app.apiKey && (
          <ApiKeyDisplay
            apiKey={app.apiKey}
            loading={isLoading}
            onReveal={() => onRevealApiKey(app.id)}
          />
        )}
      </div>

      <div className="flex items-center justify-between mt-6 pt-5 border-t border-gray-700/50">
        <span className={`px-3 py-1.5 rounded-full text-xs font-semibold shadow-md ${styles.bg} ${styles.text}`}>
          {app.status.charAt(0).toUpperCase() + app.status.slice(1)}
        </span>
        <button
          onClick={() => onConnectToggle(app.id)}
          className={`px-6 py-2.5 rounded-full text-white font-bold transition-all duration-300 transform hover:-translate-y-0.5 shadow-lg disabled:opacity-60 disabled:cursor-not-allowed disabled:hover:scale-100 disabled:hover:shadow-lg
            ${app.status === IntegrationStatus.Connected 
              ? 'bg-gradient-to-r from-red-600 to-rose-700 hover:from-red-700 hover:to-rose-800' 
              : 'bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700'}`}
          disabled={isLoading}
        >
          {isLoading
            ? 'Processing...'
            : app.status === IntegrationStatus.Connected
            ? 'Disconnect'
            : 'Connect'}
        </button>
      </div>
    </div>
  );
};
