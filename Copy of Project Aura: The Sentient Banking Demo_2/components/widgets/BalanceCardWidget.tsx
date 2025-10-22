
import React from 'react';
import { UserState } from '../../types';

interface BalanceCardWidgetProps {
  userState: UserState;
}

const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(amount);
}

export const BalanceCardWidget: React.FC<BalanceCardWidgetProps> = ({ userState }) => {
  return (
    <div className="bg-aura-gray-700 p-4 rounded-lg animate-fade-in">
      <h3 className="font-bold text-lg mb-4 text-aura-purple-400">Account Balances</h3>
      <div className="space-y-3">
        {userState.accounts.map(account => (
          <div key={account.id} className="flex justify-between items-center">
            <div>
              <p className="font-semibold">{account.name}</p>
              <p className="text-sm text-aura-gray-600 capitalize">{account.type.replace('-', ' ')}</p>
            </div>
            <p className={`font-mono text-lg ${account.balance >= 0 ? 'text-green-400' : 'text-red-400'}`}>
              {formatCurrency(account.balance)}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
};
