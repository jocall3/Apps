// components/InvestmentsView.tsx
import React from 'react';
import { InvestmentPortfolio } from './InvestmentPortfolio';
import Card from './Card';

export const InvestmentsView: React.FC = () => {
    return (
        <div className="space-y-6">
            <h2 className="text-3xl font-bold text-white tracking-wider">Investments</h2>
            <Card title="Portfolio Overview">
                <InvestmentPortfolio />
            </Card>
            <Card title="Market Analysis">
                <p className="text-gray-400">Advanced market analysis and individual asset performance would be displayed here.</p>
            </Card>
        </div>
    );
};

export default InvestmentsView;
