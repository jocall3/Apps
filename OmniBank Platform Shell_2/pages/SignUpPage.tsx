import React from 'react';
import { BankIcon } from '../components/icons';

interface SignUpPageProps {
  navigateTo: (path: 'home' | 'login' | 'signup' | 'dashboard') => void;
}

const SignUpPage: React.FC<SignUpPageProps> = ({ navigateTo }) => {
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // In a real app, you'd handle user creation here.
    // For this demo, we'll just navigate to the dashboard.
    navigateTo('dashboard');
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <button onClick={() => navigateTo('home')} className="inline-flex items-center space-x-2 text-text-main">
            <BankIcon className="w-10 h-10 text-primary" />
            <span className="text-3xl font-bold">OmniBank</span>
          </button>
          <h2 className="mt-4 text-2xl font-semibold text-text-main">Create your account</h2>
        </div>
        
        <div className="bg-surface p-8 rounded-lg shadow-2xl border border-border">
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label htmlFor="email" className="block text-sm font-medium text-text-secondary mb-1">
                Email address
              </label>
              <input
                type="email"
                id="email"
                name="email"
                autoComplete="email"
                required
                placeholder="you@company.com"
                className="w-full bg-surface-2 border border-border rounded-md py-2 px-3 focus:ring-2 focus:ring-primary focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="password"className="block text-sm font-medium text-text-secondary mb-1">
                Password
              </label>
              <input
                type="password"
                id="password"
                name="password"
                autoComplete="new-password"
                required
                placeholder="••••••••"
                className="w-full bg-surface-2 border border-border rounded-md py-2 px-3 focus:ring-2 focus:ring-primary focus:outline-none"
              />
            </div>

            <div>
              <button
                type="submit"
                className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-primary hover:bg-primary-hover focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-focus"
              >
                Create Account
              </button>
            </div>
          </form>
        </div>

        <p className="mt-6 text-center text-sm text-text-secondary">
          Already have an account?{' '}
          <button onClick={() => navigateTo('login')} className="font-medium text-primary hover:text-primary-focus">
            Log in
          </button>
        </p>
      </div>
    </div>
  );
};

export default SignUpPage;
