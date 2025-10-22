
import React from 'react';
import { UserState } from '../../types';

interface RecentTransactionsWidgetProps {
    userState: UserState;
}

const formatCurrency = (amount: number) => {
    const value = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(amount);
    return amount > 0 ? `+${value}`: value;
}

export const RecentTransactionsWidget: React.FC<RecentTransactionsWidgetProps> = ({ userState }) => {
  const recentTransactions = [...userState.transactions]
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    .slice(0, 5);

  return (
    <div className="bg-aura-gray-700 p-4 rounded-lg animate-fade-in lg:col-span-2">
      <h3 className="font-bold text-lg mb-4 text-aura-purple-400">Recent Transactions</h3>
      <div className="space-y-3">
        {recentTransactions.map(tx => (
          <div key={tx.id} className="flex justify-between items-center">
            <div>
              <p className="font-semibold">{tx.merchant}</p>
              <p className="text-sm text-aura-gray-600">{new Date(tx.date).toLocaleDateString()}</p>
            </div>
            <p className={`font-mono ${tx.amount > 0 ? 'text-green-400' : 'text-white'}`}>
                {formatCurrency(tx.amount)}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
};
