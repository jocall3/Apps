
import React, { useState } from 'react';
import { AuthState } from '../types';
import { BankIcon } from './icons';

interface LoginProps {
  onLogin: (auth: AuthState) => void;
}

const Login: React.FC<LoginProps> = ({ onLogin }) => {
  const [organizationId, setOrganizationId] = useState('');
  const [apiKey, setApiKey] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (organizationId && apiKey) {
      onLogin({ organizationId, apiKey });
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background px-4">
      <div className="w-full max-w-md">
        <div className="bg-surface shadow-2xl rounded-2xl p-8 mb-4">
          <div className="text-center mb-8">
            <BankIcon className="w-16 h-16 mx-auto text-secondary mb-4" />
            <h1 className="text-3xl font-bold text-text-primary">Modern Treasury</h1>
            <p className="text-text-secondary">Dashboard Access</p>
          </div>
          <form onSubmit={handleSubmit}>
            <div className="mb-6">
              <label className="block text-text-secondary text-sm font-bold mb-2" htmlFor="organizationId">
                Organization ID
              </label>
              <input
                className="shadow appearance-none border border-border rounded-lg w-full py-3 px-4 bg-background text-text-primary leading-tight focus:outline-none focus:ring-2 focus:ring-secondary"
                id="organizationId"
                type="text"
                placeholder="Your Organization ID"
                value={organizationId}
                onChange={(e) => setOrganizationId(e.target.value)}
                required
              />
            </div>
            <div className="mb-8">
              <label className="block text-text-secondary text-sm font-bold mb-2" htmlFor="apiKey">
                API Key
              </label>
              <input
                className="shadow appearance-none border border-border rounded-lg w-full py-3 px-4 bg-background text-text-primary leading-tight focus:outline-none focus:ring-2 focus:ring-secondary"
                id="apiKey"
                type="password"
                placeholder="******************"
                value={apiKey}
                onChange={(e) => setApiKey(e.target.value)}
                required
              />
            </div>
            <div className="flex items-center justify-between">
              <button
                className="bg-primary hover:bg-primary-dark text-white font-bold py-3 px-6 rounded-lg w-full focus:outline-none focus:shadow-outline transition-colors duration-300"
                type="submit"
              >
                Sign In
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Login;
