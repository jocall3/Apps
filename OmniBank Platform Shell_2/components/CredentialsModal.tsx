
import React, { useState, useEffect } from 'react';
import { XMarkIcon } from './icons';

interface Credentials {
  orgId: string;
  apiKey: string;
}

interface CredentialsModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (creds: Credentials) => void;
  onClear: () => void;
  initialCreds: Credentials | null;
}

export const CredentialsModal: React.FC<CredentialsModalProps> = ({ isOpen, onClose, onSave, onClear, initialCreds }) => {
  const [orgId, setOrgId] = useState('');
  const [apiKey, setApiKey] = useState('');

  useEffect(() => {
    if (initialCreds) {
      setOrgId(initialCreds.orgId);
      setApiKey(initialCreds.apiKey);
    } else {
      setOrgId('');
      setApiKey('');
    }
  }, [initialCreds, isOpen]);

  if (!isOpen) return null;

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (orgId.trim() && apiKey.trim()) {
      onSave({ orgId, apiKey });
    }
  };
  
  const handleClear = () => {
    onClear();
  }

  return (
    <div
      className="fixed inset-0 bg-black bg-opacity-70 flex items-center justify-center z-50 animate-fade-in"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="creds-modal-title"
    >
      <div className="bg-surface rounded-lg shadow-xl w-full max-w-md m-4" onClick={e => e.stopPropagation()}>
        <form onSubmit={handleSave}>
          <div className="flex items-center justify-between p-4 border-b border-border">
            <h3 id="creds-modal-title" className="text-lg font-semibold">Connect to Modern Treasury API</h3>
            <button type="button" onClick={onClose} className="p-1 rounded-full text-text-secondary hover:bg-surface-2 hover:text-text-main transition-colors" aria-label="Close">
              <XMarkIcon className="w-6 h-6" />
            </button>
          </div>

          <div className="p-6 space-y-4">
            <p className="text-sm text-text-secondary">Enter your Modern Treasury Organization ID and API Key to fetch live data. Your credentials are only stored in your browser's local storage.</p>
            <div>
              <label htmlFor="orgId" className="block text-sm font-medium text-text-secondary mb-1">Organization ID</label>
              <input
                id="orgId"
                type="text"
                value={orgId}
                onChange={(e) => setOrgId(e.target.value)}
                placeholder="e.g., 12345678-1234-1234-1234-1234567890ab"
                className="w-full bg-surface-2 border border-border rounded-md py-2 px-3 focus:ring-2 focus:ring-primary focus:outline-none"
                required
                autoComplete="off"
              />
            </div>
            <div>
              <label htmlFor="apiKey" className="block text-sm font-medium text-text-secondary mb-1">API Key</label>
              <input
                id="apiKey"
                type="password"
                value={apiKey}
                onChange={(e) => setApiKey(e.target.value)}
                placeholder="************************"
                className="w-full bg-surface-2 border border-border rounded-md py-2 px-3 focus:ring-2 focus:ring-primary focus:outline-none"
                required
                autoComplete="off"
              />
            </div>
          </div>

          <div className="flex justify-between items-center p-4 bg-surface-2 rounded-b-lg">
            <button
                type="button"
                onClick={handleClear}
                disabled={!initialCreds}
                className="px-4 py-2 text-sm font-semibold text-danger bg-danger/10 hover:bg-danger/20 rounded-md transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
                Disconnect
            </button>
            <div className="space-x-3">
                <button type="button" onClick={onClose} className="px-4 py-2 text-sm font-semibold text-text-main bg-surface hover:bg-border/50 rounded-md transition-colors">
                Cancel
                </button>
                <button type="submit" className="px-4 py-2 text-sm font-semibold text-white bg-primary hover:bg-primary-hover rounded-md transition-colors">
                Save Credentials
                </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};
