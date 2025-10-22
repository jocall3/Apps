import type { Transaction, Asset, BudgetCategory, Subscription, CreditScore, UpcomingBill, SavingsGoal, MarketMover, FinancialGoal, RewardPoints, RewardItem, CreditFactor, LendingPoolStats } from '../types';

export const MOCK_TRANSACTIONS: Transaction[] = [
  // July
  { id: '1', type: 'expense', category: 'Dining', description: 'Coffee Shop', amount: 12.50, date: '2024-07-21', carbonFootprint: 1.2 },
  { id: '2', type: 'income', category: 'Salary', description: 'Paycheck', amount: 2500.00, date: '2024-07-20' },
  { id: '3', type: 'expense', category: 'Shopping', description: 'Online Store', amount: 89.99, date: '2024-07-19', carbonFootprint: 8.5 },
  { id: '4', type: 'expense', category: 'Utilities', description: 'Electricity Bill', amount: 75.30, date: '2024-07-18', carbonFootprint: 15.3 },
  { id: '5', type: 'expense', category: 'Transport', description: 'Gas Station', amount: 55.00, date: '2024-07-18', carbonFootprint: 25.1 },
  { id: '6', type: 'income', category: 'Freelance', description: 'Project ABC', amount: 500.00, date: '2024-07-17' },
  { id: '7', type: 'expense', category: 'Groceries', description: 'Supermarket', amount: 124.50, date: '2024-07-16', carbonFootprint: 12.8 },
  { id: '8', type: 'expense', category: 'Entertainment', description: 'Movie Tickets', amount: 30.00, date: '2024-07-15', carbonFootprint: 3.5 },
  // June
  { id: '9', type: 'income', category: 'Salary', description: 'Paycheck', amount: 2500.00, date: '2024-06-20' },
  { id: '10', type: 'expense', category: 'Rent', description: 'Monthly Rent', amount: 1200.00, date: '2024-06-01', carbonFootprint: 5.0 },
  { id: '11', type: 'expense', category: 'Shopping', description: 'New Tech Gadget', amount: 299.99, date: '2024-06-15', carbonFootprint: 14.2 },
  { id: '12', type: 'expense', category: 'Dining', description: 'Fancy Dinner', amount: 150.00, date: '2024-06-10', carbonFootprint: 8.1 },
  // May
  { id: '13', type: 'income', category: 'Salary', description: 'Paycheck', amount: 2500.00, date: '2024-05-20' },
  { id: '14', type: 'expense', category: 'Travel', description: 'Flight Tickets', amount: 450.00, date: '2024-05-12', carbonFootprint: 200.5 },
  { id: '15', type: 'expense', category: 'Rent', description: 'Monthly Rent', amount: 1200.00, date: '2024-05-01', carbonFootprint: 5.0 },
  // April
  { id: '16', type: 'income', category: 'Salary', description: 'Paycheck', amount: 2500.00, date: '2024-04-20' },
  { id: '17', type: 'expense', category: 'Rent', description: 'Monthly Rent', amount: 1200.00, date: '2024-04-01', carbonFootprint: 5.0 },
];

export const MOCK_ASSETS: Asset[] = [
  { name: 'Stocks', value: 40000, color: '#06b6d4', performanceYTD: 15.2 },
  { name: 'Bonds', value: 25000, color: '#6366f1', performanceYTD: 4.1 },
  { name: 'Crypto', value: 15000, color: '#f59e0b', performanceYTD: 45.8 },
  { name: 'Real Estate', value: 20000, color: '#10b981', performanceYTD: 8.5 },
];

export const MOCK_IMPACT_INVESTMENTS: Asset[] = [
    { name: 'TerraCycle', value: 0, color: '', esgRating: 5, description: 'Innovator in recycling and circular economy.' },
    { name: 'Patagonia Works', value: 0, color: '', esgRating: 4, description: 'Sustainable apparel and corporate activism.' },
];

export const MOCK_BUDGETS: BudgetCategory[] = [
    { id: '1', name: 'Dining', limit: 400, spent: 162.50, color: '#f59e0b' },
    { id: '2', name: 'Shopping', limit: 500, spent: 389.98, color: '#ef4444' },
    { id: '3', name: 'Transport', limit: 200, spent: 55.00, color: '#3b82f6' },
    { id: '4', name: 'Groceries', limit: 600, spent: 124.50, color: '#22c55e' },
];

export const MOCK_SUBSCRIPTIONS: Subscription[] = [
    { id: '1', name: 'Netflix', amount: 15.49, nextPayment: '2024-08-01', iconName: 'video' },
    { id: '2', name: 'Spotify', amount: 10.99, nextPayment: '2024-08-05', iconName: 'music' },
];

export const MOCK_CREDIT_SCORE: CreditScore = { score: 780, change: 5, rating: 'Excellent' };

export const MOCK_UPCOMING_BILLS: UpcomingBill[] = [
    { id: 'bill1', name: 'Credit Card', amount: 345.80, dueDate: '2024-07-28' },
    { id: 'bill2', name: 'Internet', amount: 65.00, dueDate: '2024-08-01' },
];

export const MOCK_SAVINGS_GOALS: SavingsGoal[] = [
    { id: 'sg1', name: 'Cyberpunk Vacation', target: 5000, saved: 2500, iconName: 'plane' },
    { id: 'sg2', name: 'New Hoverboard', target: 2000, saved: 800, iconName: 'board' },
];

export const MOCK_MARKET_MOVERS: MarketMover[] = [
    { ticker: 'NVDA', name: 'NVIDIA Corp', change: 12.55, price: 130.78 },
    { ticker: 'AAPL', name: 'Apple Inc.', change: -2.31, price: 209.14 },
    { ticker: 'TSLA', name: 'Tesla, Inc.', change: 5.67, price: 187.35 },
];

export const MOCK_FINANCIAL_GOALS: FinancialGoal[] = [
    { id: 'fg1', name: 'Buy a hovercar', targetAmount: 75000, targetDate: '2028-12-31', currentAmount: 15000, iconName: 'car', plan: null },
    { id: 'fg2', name: 'Down payment on a space condo', targetAmount: 250000, targetDate: '2035-01-01', currentAmount: 45000, iconName: 'home', plan: null },
];

export const MOCK_REWARD_POINTS: RewardPoints = { balance: 12500, lastEarned: 50, lastRedeemed: 2500, currency: 'DB Points' };

export const MOCK_REWARD_ITEMS: RewardItem[] = [
    { id: 'rw1', name: '$25 Cashback', cost: 2500, type: 'cashback', description: 'Redeem points for cash.', iconName: 'cash' },
    { id: 'rw2', name: '$50 Amazon Gift Card', cost: 5000, type: 'giftcard', description: 'Shop on Amazon.', iconName: 'gift' },
    { id: 'rw3', name: 'Plant 10 Trees', cost: 1000, type: 'impact', description: 'Contribute to reforestation.', iconName: 'leaf' },
];

export const MOCK_CREDIT_FACTORS: CreditFactor[] = [
    { name: 'Payment History', status: 'Excellent', description: 'You have no missed payments on record.' },
    { name: 'Credit Utilization', status: 'Good', description: 'You are using 25% of your available credit.' },
    { name: 'Credit Age', status: 'Good', description: 'Your oldest account is 7 years old.' },
    { name: 'New Credit', status: 'Excellent', description: 'You have not opened any new accounts recently.' },
    { name: 'Credit Mix', status: 'Fair', description: 'You have a mix of credit cards and one loan.' },
];

export const MOCK_LENDING_POOL: LendingPoolStats = { totalCapital: 1250000, interestRate: 5.5, activeLoans: 42, defaultRate: 1.2, totalInterestEarned: 34500 };
