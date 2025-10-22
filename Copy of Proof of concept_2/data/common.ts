import { View } from '../types';
import type { Notification } from '../types';

export const MOCK_NOTIFICATIONS: Notification[] = [
    { id: '1', message: 'Your credit score has increased by 5 points!', timestamp: '2 hours ago', read: false, view: View.CreditHealth },
    { id: '2', message: 'You are close to your "Dining" budget limit for this month.', timestamp: '1 day ago', read: false, view: View.Budgets },
    { id: '3', message: 'AI Advisor has new insights for you.', timestamp: '2 days ago', read: true, view: View.AIAdvisor },
    { id: '4', message: 'Payment of $75.30 for Electricity Bill is due tomorrow.', timestamp: '3 days ago', read: true, view: View.Transactions },
];
