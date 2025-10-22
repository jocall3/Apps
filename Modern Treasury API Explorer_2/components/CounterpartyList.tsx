
import React, { useState, useEffect } from 'react';
import { apiService } from '../services/apiService';
import type { Counterparty } from '../types';
import { LoadingSpinner } from './LoadingSpinner';
import { PlusIcon } from './Icons';

interface CounterpartyListProps {
  onSelectCounterparty: (id: string) => void;
  onAddCounterparty: () => void;
}

const getStatusBadgeClass = (status: Counterparty['verification_status']) => {
    switch (status) {
        case 'verified':
            return 'bg-green-500/20 text-green-300 border-green-500/30';
        case 'needs_approval':
            return 'bg-yellow-500/20 text-yellow-300 border-yellow-500/30';
        case 'unverified':
            return 'bg-slate-500/20 text-slate-300 border-slate-500/30';
        case 'denied':
            return 'bg-red-500/20 text-red-300 border-red-500/30';
        default:
            return 'bg-gray-500/20 text-gray-300 border-gray-500/30';
    }
};

const CounterpartyCard: React.FC<{ counterparty: Counterparty; onSelect: (id: string) => void }> = ({ counterparty, onSelect }) => (
  <div
    onClick={() => onSelect(counterparty.id)}
    className="bg-slate-800/50 border border-slate-700 rounded-lg p-4 cursor-pointer hover:bg-slate-700/50 hover:border-slate-600 transition-all duration-200"
  >
    <div className="flex justify-between items-start">
      <div>
        <p className="font-semibold text-sky-400">{counterparty.name}</p>
        <p className="text-sm text-slate-400">{counterparty.email}</p>
      </div>
      <span className={`px-2 py-1 text-xs font-medium rounded-full border ${getStatusBadgeClass(counterparty.verification_status)}`}>
        {counterparty.verification_status.replace('_', ' ')}
      </span>
    </div>
    <div className="mt-4 text-xs text-slate-500">
      <p>Created: {new Date(counterparty.created_at).toLocaleDateString()}</p>
    </div>
  </div>
);

export const CounterpartyList: React.FC<CounterpartyListProps> = ({ onSelectCounterparty, onAddCounterparty }) => {
  const [counterparties, setCounterparties] = useState<Counterparty[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchCounterparties = async () => {
      try {
        setIsLoading(true);
        const data = await apiService.listCounterparties();
        setCounterparties(data);
        setError(null);
      } catch (err) {
        setError('Failed to fetch counterparties.');
        console.error(err);
      } finally {
        setIsLoading(false);
      }
    };

    fetchCounterparties();
  }, []);

  if (isLoading) {
    return <div className="flex justify-center items-center h-full"><LoadingSpinner /></div>;
  }

  if (error) {
    return <div className="text-center text-red-400">{error}</div>;
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-slate-200">Counterparties</h2>
        <button
          onClick={onAddCounterparty}
          className="flex items-center justify-center bg-sky-500 hover:bg-sky-600 text-white font-bold py-2 px-4 rounded-lg transition-colors duration-200"
        >
          <PlusIcon className="h-5 w-5 mr-2" />
          Add Counterparty
        </button>
      </div>
      
      {counterparties.length === 0 ? (
         <div className="text-center py-12 text-slate-500">
            <p>No counterparties found.</p>
            <button onClick={onAddCounterparty} className="mt-2 text-sky-400 hover:text-sky-300">Create the first one</button>
         </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {counterparties.map(c => (
                <CounterpartyCard key={c.id} counterparty={c} onSelect={onSelectCounterparty} />
            ))}
        </div>
      )}
    </div>
  );
};
