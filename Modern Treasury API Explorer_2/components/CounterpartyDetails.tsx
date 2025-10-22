
import React, { useState, useEffect, useCallback } from 'react';
import { apiService } from '../services/apiService';
import type { Counterparty } from '../types';
import { LoadingSpinner } from './LoadingSpinner';
import { ArrowLeftIcon, DeleteIcon, EditIcon } from './Icons';

interface CounterpartyDetailsProps {
  id: string;
  onBack: () => void;
  onEdit: (id: string) => void;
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

const DetailItem: React.FC<{ label: string; value: React.ReactNode }> = ({ label, value }) => (
    <div>
        <dt className="text-sm font-medium text-slate-500">{label}</dt>
        <dd className="mt-1 text-slate-300">{value}</dd>
    </div>
);


export const CounterpartyDetails: React.FC<CounterpartyDetailsProps> = ({ id, onBack, onEdit }) => {
  const [counterparty, setCounterparty] = useState<Counterparty | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isDeleting, setIsDeleting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchCounterparty = useCallback(async (counterpartyId: string) => {
    try {
      setIsLoading(true);
      const data = await apiService.getCounterparty(counterpartyId);
      if (data) {
        setCounterparty(data);
        setError(null);
      } else {
        setError('Counterparty not found.');
      }
    } catch (err) {
      setError('Failed to fetch counterparty details.');
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchCounterparty(id);
  }, [id, fetchCounterparty]);
  
  const handleDelete = async () => {
    if (window.confirm('Are you sure you want to delete this counterparty?')) {
        setIsDeleting(true);
        try {
            await apiService.deleteCounterparty(id);
            onBack();
        } catch (err) {
            alert('Failed to delete counterparty.');
            console.error(err);
        } finally {
            setIsDeleting(false);
        }
    }
  };

  if (isLoading) {
    return <div className="flex justify-center items-center h-full"><LoadingSpinner /></div>;
  }

  if (error || !counterparty) {
    return <div className="text-center text-red-400">{error || 'Counterparty not found.'}</div>;
  }

  return (
    <div>
      <button onClick={onBack} className="flex items-center text-sm text-sky-400 hover:text-sky-300 mb-6">
        <ArrowLeftIcon className="h-4 w-4 mr-2" />
        Back to List
      </button>

      <div className="bg-slate-800/50 border border-slate-700 rounded-lg p-6">
        <div className="flex justify-between items-start">
          <div>
            <h2 className="text-2xl font-bold text-slate-100">{counterparty.name}</h2>
            <p className="text-slate-400">{counterparty.email}</p>
          </div>
          <div className="flex space-x-2">
            <button onClick={() => onEdit(id)} className="p-2 rounded-md bg-slate-700 hover:bg-slate-600 transition-colors">
              <EditIcon className="h-5 w-5 text-slate-300" />
            </button>
            <button onClick={handleDelete} disabled={isDeleting} className="p-2 rounded-md bg-red-800/50 hover:bg-red-800/80 transition-colors disabled:opacity-50 disabled:cursor-wait">
              {isDeleting ? <LoadingSpinner size="h-5 w-5"/> : <DeleteIcon className="h-5 w-5 text-red-300" />}
            </button>
          </div>
        </div>
        
        <div className="mt-6 border-t border-slate-700 pt-6">
          <dl className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <DetailItem label="Verification Status" value={
                <span className={`px-2 py-1 text-xs font-medium rounded-full border ${getStatusBadgeClass(counterparty.verification_status)}`}>
                    {counterparty.verification_status.replace('_', ' ')}
                </span>
            } />
            <DetailItem label="Created At" value={new Date(counterparty.created_at).toLocaleString()} />
            <DetailItem label="Last Updated" value={new Date(counterparty.updated_at).toLocaleString()} />
            <DetailItem label="Remittance Advice" value={counterparty.send_remittance_advice ? 'Enabled' : 'Disabled'} />
            <DetailItem label="Live Mode" value={counterparty.live_mode ? 'Yes' : 'No'} />
             <DetailItem label="Counterparty ID" value={<span className="font-mono text-xs">{counterparty.id}</span>} />
          </dl>
        </div>

        {Object.keys(counterparty.metadata).length > 0 && (
            <div className="mt-6 border-t border-slate-700 pt-6">
                <h3 className="text-lg font-semibold text-slate-200 mb-4">Metadata</h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 bg-slate-900/50 p-4 rounded-lg">
                    {Object.entries(counterparty.metadata).map(([key, value]) => (
                        <div key={key}>
                            <dt className="text-sm font-medium text-slate-500 capitalize">{key.replace('_', ' ')}</dt>
                            <dd className="mt-1 text-slate-300 font-mono text-sm">{value}</dd>
                        </div>
                    ))}
                </div>
            </div>
        )}
      </div>
    </div>
  );
};
