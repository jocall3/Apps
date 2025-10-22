
import React, { useState, useEffect, useCallback } from 'react';
import { AuthState, Ledger, LedgerAccount, LedgerAccountCreateRequest, NormalBalance } from '../types';
import { listLedgerAccounts, createLedgerAccount, listLedgers } from '../services/api';
import Spinner from './Spinner';
import Modal from './Modal';
import { PlusIcon, ChevronDownIcon } from './icons';

interface LedgerAccountsProps {
  auth: AuthState;
}

const LedgerAccounts: React.FC<LedgerAccountsProps> = ({ auth }) => {
  const [accounts, setAccounts] = useState<LedgerAccount[]>([]);
  const [ledgers, setLedgers] = useState<Ledger[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const [newName, setNewName] = useState('');
  const [newDescription, setNewDescription] = useState('');
  const [newNormalBalance, setNewNormalBalance] = useState<NormalBalance>(NormalBalance.DEBIT);
  const [selectedLedgerId, setSelectedLedgerId] = useState('');
  const [isCreating, setIsCreating] = useState(false);

  const fetchAccounts = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);
      const fetchedAccounts = await listLedgerAccounts(auth);
      setAccounts(fetchedAccounts);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch accounts');
    } finally {
      setIsLoading(false);
    }
  }, [auth]);

  useEffect(() => {
    fetchAccounts();
  }, [fetchAccounts]);

  const openCreateModal = async () => {
    try {
        setError(null);
        const fetchedLedgers = await listLedgers(auth);
        setLedgers(fetchedLedgers);
        if (fetchedLedgers.length > 0) {
            setSelectedLedgerId(fetchedLedgers[0].id);
        }
        setIsModalOpen(true);
    } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to fetch ledgers for modal.');
    }
  };

  const handleCreateAccount = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim() || !selectedLedgerId) {
        setError("Name and Ledger are required.");
        return;
    }

    const newAccount: LedgerAccountCreateRequest = {
      name: newName,
      ledger_id: selectedLedgerId,
      normal_balance: newNormalBalance,
      description: newDescription || null,
    };

    try {
      setIsCreating(true);
      setError(null);
      await createLedgerAccount(auth, newAccount);
      setIsModalOpen(false);
      setNewName('');
      setNewDescription('');
      setNewNormalBalance(NormalBalance.DEBIT);
      fetchAccounts();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create account');
    } finally {
      setIsCreating(false);
    }
  };

  const formatCurrency = (amount: number, currency: string) => {
    return new Intl.NumberFormat('en-US', { style: 'currency', currency }).format(amount / 100);
  }

  return (
    <div className="p-8">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-3xl font-bold text-text-primary">Ledger Accounts</h2>
        <button
          onClick={openCreateModal}
          className="flex items-center bg-primary hover:bg-primary-dark text-white font-bold py-2 px-4 rounded-lg transition-colors"
        >
          <PlusIcon className="h-5 w-5 mr-2" />
          Create Account
        </button>
      </div>
      
      {error && <div className="bg-red-500 text-white p-3 rounded-lg mb-4">{error}</div>}

      <div className="bg-surface rounded-lg shadow-lg overflow-hidden">
        {isLoading ? (
          <div className="p-8"><Spinner /></div>
        ) : accounts.length === 0 ? (
          <p className="p-8 text-text-secondary">No ledger accounts found.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-border">
              <thead className="bg-gray-800">
                <tr>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-text-secondary uppercase tracking-wider">Name</th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-text-secondary uppercase tracking-wider">Description</th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-text-secondary uppercase tracking-wider">Normal Balance</th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-text-secondary uppercase tracking-wider">Posted Balance</th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-text-secondary uppercase tracking-wider">Available Balance</th>
                </tr>
              </thead>
              <tbody className="bg-surface divide-y divide-border">
                {accounts.map((account) => (
                  <tr key={account.id} className="hover:bg-gray-700 transition-colors">
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-text-primary">{account.name}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-text-secondary">{account.description || '-'}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-text-secondary capitalize">{account.normal_balance}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-text-primary font-mono">{formatCurrency(account.balances.posted_balance.amount, account.balances.currency)}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-text-primary font-mono">{formatCurrency(account.balances.available_balance.amount, account.balances.currency)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="Create New Ledger Account">
        <form onSubmit={handleCreateAccount}>
            {error && <div className="bg-red-500 text-white p-3 rounded-lg mb-4">{error}</div>}
            <div className="mb-4">
                <label htmlFor="ledger" className="block text-sm font-medium text-text-secondary mb-1">Ledger</label>
                <div className="relative">
                    <select id="ledger" value={selectedLedgerId} onChange={(e) => setSelectedLedgerId(e.target.value)} className="w-full bg-background border border-border text-text-primary py-2 px-3 rounded-md appearance-none focus:outline-none focus:ring-2 focus:ring-secondary">
                        {ledgers.length === 0 && <option>Loading ledgers...</option>}
                        {ledgers.map(ledger => <option key={ledger.id} value={ledger.id}>{ledger.name}</option>)}
                    </select>
                     <ChevronDownIcon className="w-5 h-5 absolute right-3 top-1/2 -translate-y-1/2 text-text-secondary pointer-events-none" />
                </div>
            </div>
            <div className="mb-4">
                <label htmlFor="name" className="block text-sm font-medium text-text-secondary mb-1">Account Name</label>
                <input type="text" id="name" value={newName} onChange={(e) => setNewName(e.target.value)} className="w-full bg-background border border-border text-text-primary p-2 rounded-md focus:outline-none focus:ring-2 focus:ring-secondary" required />
            </div>
            <div className="mb-4">
                <label htmlFor="description" className="block text-sm font-medium text-text-secondary mb-1">Description</label>
                <input type="text" id="description" value={newDescription} onChange={(e) => setNewDescription(e.target.value)} className="w-full bg-background border border-border text-text-primary p-2 rounded-md focus:outline-none focus:ring-2 focus:ring-secondary" />
            </div>
            <div className="mb-6">
                <label htmlFor="normalBalance" className="block text-sm font-medium text-text-secondary mb-1">Normal Balance</label>
                 <div className="relative">
                    <select id="normalBalance" value={newNormalBalance} onChange={(e) => setNewNormalBalance(e.target.value as NormalBalance)} className="w-full bg-background border border-border text-text-primary py-2 px-3 rounded-md appearance-none focus:outline-none focus:ring-2 focus:ring-secondary">
                        <option value={NormalBalance.DEBIT}>Debit</option>
                        <option value={NormalBalance.CREDIT}>Credit</option>
                    </select>
                    <ChevronDownIcon className="w-5 h-5 absolute right-3 top-1/2 -translate-y-1/2 text-text-secondary pointer-events-none" />
                </div>
            </div>
            <div className="flex justify-end space-x-3">
                <button type="button" onClick={() => setIsModalOpen(false)} className="bg-gray-600 hover:bg-gray-700 text-white font-bold py-2 px-4 rounded-lg transition-colors">
                    Cancel
                </button>
                <button type="submit" disabled={isCreating} className="bg-primary hover:bg-primary-dark text-white font-bold py-2 px-4 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center">
                    {isCreating && <Spinner />}
                    <span className="ml-2">Create Account</span>
                </button>
            </div>
        </form>
      </Modal>
    </div>
  );
};

export default LedgerAccounts;
