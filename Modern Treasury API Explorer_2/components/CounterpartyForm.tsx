
import React, { useState, useEffect, useCallback } from 'react';
import type { Counterparty, CounterpartyCreateRequest, CounterpartyUpdateRequest } from '../types';
import { apiService } from '../services/apiService';
import { LoadingSpinner } from './LoadingSpinner';

interface CounterpartyFormProps {
  id?: string;
  onSuccess: () => void;
  onCancel: () => void;
}

export const CounterpartyForm: React.FC<CounterpartyFormProps> = ({ id, onSuccess, onCancel }) => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const isEditing = !!id;

  const fetchCounterparty = useCallback(async (counterpartyId: string) => {
    try {
        const data = await apiService.getCounterparty(counterpartyId);
        if (data) {
            setName(data.name || '');
            setEmail(data.email || '');
        } else {
            setError('Counterparty not found.');
        }
    } catch (err) {
        setError('Failed to load counterparty data.');
    } finally {
        setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (isEditing) {
      fetchCounterparty(id);
    } else {
      setIsLoading(false);
    }
  }, [id, isEditing, fetchCounterparty]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    setError(null);
    try {
      const payload: CounterpartyCreateRequest | CounterpartyUpdateRequest = { name, email };
      if (isEditing) {
        await apiService.updateCounterparty(id, payload);
      } else {
        await apiService.createCounterparty(payload as CounterpartyCreateRequest);
      }
      onSuccess();
    } catch (err) {
      setError('Failed to save counterparty. Please try again.');
      console.error(err);
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return <div className="flex justify-center items-center h-full"><LoadingSpinner /></div>
  }

  return (
    <div className="max-w-2xl mx-auto">
      <h2 className="text-2xl font-bold text-slate-200 mb-6">{isEditing ? 'Edit Counterparty' : 'Create New Counterparty'}</h2>
      <form onSubmit={handleSubmit} className="bg-slate-800/50 border border-slate-700 rounded-lg p-8 space-y-6">
        {error && <div className="bg-red-500/20 text-red-300 p-3 rounded-md">{error}</div>}
        
        <div>
          <label htmlFor="name" className="block text-sm font-medium text-slate-400">Name</label>
          <input
            type="text"
            id="name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
            className="mt-1 block w-full bg-slate-700 border border-slate-600 rounded-md shadow-sm py-2 px-3 text-white focus:outline-none focus:ring-sky-500 focus:border-sky-500 sm:text-sm"
          />
        </div>
        
        <div>
          <label htmlFor="email" className="block text-sm font-medium text-slate-400">Email</label>
          <input
            type="email"
            id="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            className="mt-1 block w-full bg-slate-700 border border-slate-600 rounded-md shadow-sm py-2 px-3 text-white focus:outline-none focus:ring-sky-500 focus:border-sky-500 sm:text-sm"
          />
        </div>
        
        <div className="flex justify-end space-x-4 pt-4">
          <button
            type="button"
            onClick={onCancel}
            disabled={isSaving}
            className="bg-slate-600 hover:bg-slate-500 text-white font-bold py-2 px-4 rounded-lg transition-colors duration-200 disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={isSaving}
            className="bg-sky-500 hover:bg-sky-600 text-white font-bold py-2 px-4 rounded-lg transition-colors duration-200 disabled:opacity-50 disabled:cursor-wait flex items-center"
          >
            {isSaving && <LoadingSpinner size="h-5 w-5 mr-2" />}
            {isSaving ? 'Saving...' : 'Save Counterparty'}
          </button>
        </div>
      </form>
    </div>
  );
};
