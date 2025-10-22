
// components/views/personal/DashboardView.tsx
import React, { useContext } from 'react';
import { DataContext } from '../../../context/DataContext';
import { View } from '../../../types';
import BalanceSummary from '../../BalanceSummary';
import RecentTransactions from '../../RecentTransactions';
import AIInsights from '../../AIInsights';
import WealthTimeline from '../../WealthTimeline';
// FIX: Changed to named import for InvestmentPortfolio
import { InvestmentPortfolio } from '../../InvestmentPortfolio';
import ImpactTracker from '../../ImpactTracker';
import Card from '../../Card';

// These are placeholders for widgets that would be built out
const UpcomingBillsWidget: React.FC = () => <Card title="Upcoming Bills"><p className="text-gray-400">Bills would be listed here.</p></Card>;
const SavingsGoalsWidget: React.FC = () => <Card title="Savings Goals"><p className="text-gray-400">Savings goals progress would be shown here.</p></Card>;
const CreditScoreWidget: React.FC = () => <Card title="Credit Score"><p className="text-gray-400">Credit score would be displayed here.</p></Card>;
const SubscriptionWidget: React.FC = () => <Card title="Subscriptions"><p className="text-gray-400">Recurring subscriptions would be listed here.</p></Card>;


interface DashboardViewProps {
    setActiveView: (view: View) => void;
    // FIX: Added openModalView to props interface
    openModalView?: (view: View) => void;
}

const DashboardView: React.FC<DashboardViewProps> = ({ setActiveView }) => {
    const context = useContext(DataContext);
    if (!context) {
        return <div>Loading...</div>; // Or a more sophisticated loading state
    }

    // The `transactions` data was not being correctly passed to the `RecentTransactions` component.
    // This has been corrected by destructuring `transactions` from the `DataContext` and passing a slice of it as a prop.
    const { transactions } = context;

    return (
        <div className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
                <div className="lg:col-span-3">
                    <BalanceSummary />
                </div>
                <div className="lg:col-span-2 space-y-6">
                    <RecentTransactions transactions={transactions.slice(0, 3)} setActiveView={setActiveView} />
                    <ImpactTracker />
                </div>
            </div>

            <AIInsights />

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <WealthTimeline />
                <InvestmentPortfolio />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <UpcomingBillsWidget />
                <SavingsGoalsWidget />
                <CreditScoreWidget />
                <SubscriptionWidget />
            </div>
        </div>
    );
};

export default DashboardView;