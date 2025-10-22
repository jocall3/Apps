// components/InvestmentsView.tsx
// RE-ENACTED & EXPANDED: This component has been resurrected from its deprecated state.
// It is now the "CapitalVista," a full-featured celestial observatory for wealth.
// It combines portfolio visualization, performance analysis, growth simulation,
// and ESG investing into a single, comprehensive view.

import React, { useContext, useState, useMemo, useCallback } from 'react';
import { DataContext } from '../context/DataContext';
import Card from './Card';
import { Asset, Transaction } from '../types';
import {
    ResponsiveContainer,
    BarChart,
    Bar,
    XAxis,
    YAxis,
    Tooltip,
    AreaChart,
    Area,
    LineChart,
    Line,
    Legend,
    Cell
} from 'recharts';
import InvestmentPortfolio from './InvestmentPortfolio';

// ================================================================================================
// HELPER & SUB-COMPONENTS (Expanded)
// ================================================================================================

// FIX: Hoisted LeafIcon to be a standalone component within the module.
const LeafIcon: React.FC<{ filled: boolean }> = ({ filled }) => (
    <svg xmlns="http://www.w3.org/2000/svg" className={`h-5 w-5 ${filled ? 'text-green-400' : 'text-gray-600'}`} viewBox="0 0 20 20" fill="currentColor">
        <path d="M10 3.5a1.5 1.5 0 011.5 1.5v.92l5.06 4.69a1.5 1.5 0 01-.18 2.4l-3.38 1.95a1.5 1.5 0 01-1.5-.26L10 12.43l-1.5 2.25a1.5 1.5 0 01-1.5-.26l-3.38-1.95a1.5 1.5 0 01-.18-2.4l5.06-4.69V5A1.5 1.5 0 0110 3.5z" />
    </svg>
);


export const ESGScore: React.FC<{ rating: number }> = ({ rating }) => (
    <div className="flex items-center group relative" aria-label={`ESG rating: ${rating} out of 5`}>
        {Array.from({ length: 5 }).map((_, i) => (
           <LeafIcon key={i} filled={i < rating} />
        ))}
    </div>
);


export const InvestmentModal: React.FC<{
    asset: Asset | null;
    onClose: () => void;
    onInvest: (assetName: string, amount: number, type: 'buy' | 'sell' | 'add_contribution') => void;
}> = ({ asset, onClose, onInvest }) => {
    const [amount, setAmount] = useState('1000');
    if (!asset) return null;

    const handleInvestClick = () => {
        onInvest(asset.name, parseFloat(amount), 'buy');
        onClose();
    };

    return (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 backdrop-blur-sm" onClick={onClose}>
            <div className="bg-gray-800 rounded-lg shadow-2xl max-w-md w-full border border-gray-700" onClick={e => e.stopPropagation()}>
                <div className="p-4 border-b border-gray-700 flex justify-between items-center">
                    <h3 className="text-xl font-semibold text-white">Action on {asset.name}</h3>
                    <button onClick={onClose} className="text-gray-400 hover:text-white transition-colors">
                        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                        </svg>
                    </button>
                </div>
                <div className="p-6 space-y-5">
                    <p className="text-sm text-gray-400">{asset.description}</p>
                    <div>
                        <label className="block text-sm font-medium text-gray-300 mb-1">Amount (USD)</label>
                        <input
                            type="number"
                            value={amount}
                            onChange={e => setAmount(e.target.value)}
                            className="w-full bg-gray-700/50 border-gray-600 rounded-md p-2 text-white focus:ring-cyan-500 focus:border-cyan-500"
                            placeholder="e.g., 1000"
                            min="1"
                        />
                    </div>
                    <button
                        onClick={handleInvestClick}
                        className="w-full py-2 bg-cyan-600 hover:bg-cyan-700 text-white rounded-lg font-medium transition-colors"
                    >
                        Confirm Investment
                    </button>
                    <p className="text-xs text-gray-500 text-center">Simulated transaction. Not real financial advice.</p>
                </div>
            </div>
        </div>
    );
};

// ================================================================================================
// MAIN VIEW COMPONENT: InvestmentsView (CapitalVista) - Heavily Expanded
// ================================================================================================

const InvestmentsView: React.FC = () => {
    const context = useContext(DataContext);
    const [monthlyContribution, setMonthlyContribution] = useState(500);
    const [selectedImpactAsset, setSelectedImpactAsset] = useState<Asset | null>(null);

    if (!context) {
        throw new Error("InvestmentsView must be within a DataProvider.");
    }

    const { assets, impactInvestments, addTransaction } = context;

    const totalValue = useMemo(() => assets.reduce((sum, asset) => sum + asset.value, 0), [assets]);

    const projectionData = useMemo(() => {
        let futureValue = totalValue;
        const data = [{ year: 'Now', value: futureValue }];
        const baseGrowthRate = 1.07;
        for (let i = 1; i <= 10; i++) {
            futureValue = (futureValue + monthlyContribution * 12) * baseGrowthRate;
            data.push({ year: `Year ${i}`, value: futureValue });
        }
        return data;
    }, [totalValue, monthlyContribution]);

    const handleInvest = useCallback((assetName: string, amount: number) => {
        addTransaction({
            type: 'expense',
            category: 'Investments',
            description: `Invested in ${assetName}`,
            amount: amount,
            date: new Date().toISOString().split('T')[0],
        });
        alert(`Successfully invested $${amount.toLocaleString()} in ${assetName}. See the new transaction in your history.`);
    }, [addTransaction]);


    return (
        <>
            <div className="space-y-8">
                <h2 className="text-4xl font-extrabold text-white tracking-tight mb-6">CapitalVista: The Universe of Your Wealth</h2>
                <InvestmentPortfolio />

                <Card title="AI Growth Simulator & Projection">
                    <div className="mb-4">
                        <label className="block text-sm text-gray-300">Monthly Contribution: <span className="font-bold text-white">${monthlyContribution.toLocaleString()}</span></label>
                        <input
                            type="range"
                            min="0"
                            max="5000"
                            step="100"
                            value={monthlyContribution}
                            onChange={e => setMonthlyContribution(Number(e.target.value))}
                            className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer"
                            aria-label="Monthly investment contribution"
                        />
                    </div>
                    <div className="h-64">
                        <ResponsiveContainer width="100%" height="100%">
                            <AreaChart data={projectionData}>
                                <defs><linearGradient id="colorGrowth" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#06b6d4" stopOpacity={0.8}/><stop offset="95%" stopColor="#06b6d4" stopOpacity={0}/></linearGradient></defs>
                                <XAxis dataKey="year" stroke="#9ca3af" />
                                <YAxis stroke="#9ca3af" tickFormatter={(tick) => `$${(tick / 1000).toFixed(0)}k`} />
                                <Tooltip contentStyle={{ backgroundColor: 'rgba(31, 41, 55, 0.8)', borderColor: '#4b5563' }} formatter={(value: number) => [`$${value.toLocaleString(undefined, {maximumFractionDigits: 0})}`, "Projected Value"]} />
                                <Legend />
                                <Area type="monotone" dataKey="value" name="Projected Growth" stroke="#06b6d4" fill="url(#colorGrowth)" />
                            </AreaChart>
                        </ResponsiveContainer>
                    </div>
                    <p className="text-xs text-gray-500 mt-4">Projection incorporates a 7% annual growth rate. Actual results may vary.</p>
                </Card>
                
                <Card title="Social Impact Investing (ESG)" subtitle="Align your investments with global well-being">
                    <p className="text-sm text-gray-400 mb-4">Invest in companies that align with your values. All options below are highly rated for their Environmental, Social, and Governance practices.</p>
                    <div className="space-y-4">
                        {impactInvestments.map(asset => (
                            <div key={asset.name} className="p-4 bg-gray-800/50 rounded-lg flex flex-col sm:flex-row justify-between items-center gap-4">
                                <div className="flex-grow">
                                    <div className="flex items-center gap-4">
                                        <ESGScore rating={asset.esgRating || 0} />
                                        <h4 className="font-semibold text-white">{asset.name}</h4>
                                    </div>
                                    <p className="text-sm text-gray-400 mt-2">{asset.description}</p>
                                </div>
                                <button onClick={() => setSelectedImpactAsset(asset)} className="w-full sm:w-auto text-sm px-4 py-2 bg-cyan-600/50 hover:bg-cyan-600 text-white rounded-lg transition-colors flex-shrink-0">
                                    Invest Now
                                </button>
                            </div>
                        ))}
                    </div>
                </Card>

            </div>
            <InvestmentModal
                asset={selectedImpactAsset}
                onClose={() => setSelectedImpactAsset(null)}
                onInvest={handleInvest}
            />
        </>
    );
};

export default InvestmentsView;
