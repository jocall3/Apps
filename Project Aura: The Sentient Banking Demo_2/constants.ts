
import { UserState } from './types';

export const INITIAL_USER_STATE: UserState = {
  userId: 'user-123',
  profile: {
    name: 'Alex',
    financialLiteracy: 'intermediate',
  },
  accounts: [
    { id: 'acc-001', name: 'Primary Checking', type: 'checking', balance: 5210.73, currency: 'USD' },
    { id: 'acc-002', name: 'High-Yield Savings', type: 'savings', balance: 25480.19, currency: 'USD' },
    { id: 'acc-003', name: 'Travel Rewards Card', type: 'credit-card', balance: -1245.67, currency: 'USD' },
    { id: 'acc-004', name: 'Retirement Fund', type: 'investment', balance: 89034.55, currency: 'USD' },
  ],
  transactions: [
    { id: 'txn-001', date: new Date(new Date().setDate(new Date().getDate() - 1)).toISOString(), merchant: 'Starbucks', amount: -7.85, category: 'Food & Drink', accountId: 'acc-003' },
    { id: 'txn-002', date: new Date(new Date().setDate(new Date().getDate() - 2)).toISOString(), merchant: 'Netflix', amount: -15.99, category: 'Subscriptions', accountId: 'acc-003' },
    { id: 'txn-003', date: new Date(new Date().setDate(new Date().getDate() - 2)).toISOString(), merchant: 'Whole Foods', amount: -154.32, category: 'Groceries', accountId: 'acc-001' },
    { id: 'txn-004', date: new Date(new Date().setDate(new Date().getDate() - 3)).toISOString(), merchant: 'Paycheck Deposit', amount: 2500.00, category: 'Income', accountId: 'acc-001' },
    { id: 'txn-005', date: new Date(new Date().setDate(new Date().getDate() - 4)).toISOString(), merchant: 'Amazon.com', amount: -89.99, category: 'Shopping', accountId: 'acc-003' },
  ],
  goals: [
    { id: 'goal-001', name: 'Vacation to Japan', targetAmount: 5000, currentAmount: 1850.00 },
  ],
};
