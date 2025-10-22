import React, { useContext, useMemo } from 'react';
import { ComposedChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Line, Legend } from 'recharts';
import Card from './Card';
import { DataContext } from '../context/DataContext';

const WealthTimeline: React.FC = () => {
    const context = useContext(DataContext);
    if (!context) throw new Error("WealthTimeline must be within a DataProvider");
    const { transactions } = context;

    const timelineData = useMemo(() => {
        const sortedTx = [...transactions].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
        if (sortedTx.length === 0) return [];
        
        let runningBalance = 5000;
        const balanceHistory: { [key: string]: { date: Date, balance: number } } = {};
        const monthlyNet: { [key: string]: number } = {};

        for (const tx of sortedTx) {
            runningBalance += tx.type === 'income' ? tx.amount : -tx.amount;
            const monthKey = new Date(tx.date).toISOString().substring(0, 7);
            balanceHistory[monthKey] = { date: new Date(tx.date), balance: runningBalance };
            monthlyNet[monthKey] = (monthlyNet[monthKey] || 0) + (tx.type === 'income' ? tx.amount : -tx.amount);
        }

        const historicalData = Object.values(balanceHistory).map(r => ({ month: r.date.toLocaleString('default', { month: 'short' }), balance: r.balance, projection: r.balance }));
        
        const avgNet = Object.values(monthlyNet).slice(-3).reduce((a, b) => a + b, 0) / 3;
        
        let lastBalance = runningBalance;
        const projectionData = [];
        const lastDate = new Date(sortedTx[sortedTx.length - 1].date);

        for (let i = 1; i <= 6; i++) {
            const nextMonthDate = new Date(lastDate);
            nextMonthDate.setMonth(nextMonthDate.getMonth() + i);
            lastBalance += avgNet;
            projectionData.push({ month: nextMonthDate.toLocaleString('default', { month: 'short' }), projection: lastBalance });
        }

        return [...historicalData, ...projectionData];
    }, [transactions]);

  const formatYAxis = (tick: number) => `$${(tick / 1000)}k`;

  return (
    <Card title="Wealth Timeline (Past & Projected)">
      <div className="h-80">
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart data={timelineData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
            <defs><linearGradient id="colorHistory" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#06b6d4" stopOpacity={0.7}/><stop offset="95%" stopColor="#06b6d4" stopOpacity={0}/></linearGradient></defs>
            <XAxis dataKey="month" stroke="#9ca3af" fontSize={12} />
            <YAxis stroke="#9ca3af" fontSize={12} tickFormatter={formatYAxis} />
            <CartesianGrid strokeDasharray="1 5" stroke="#4b5563" />
            <Tooltip contentStyle={{ backgroundColor: 'rgba(31, 41, 55, 0.9)', borderColor: '#4b5563' }} formatter={(value: number, name: string) => [`$${Number(value).toLocaleString()}`, String(name).charAt(0).toUpperCase() + String(name).slice(1)]} />
            <Legend />
            <Area type="monotone" dataKey="balance" name="History" stroke="#06b6d4" fillOpacity={1} fill="url(#colorHistory)" />
            <Line type="monotone" dataKey="projection" name="Projection" stroke="#6366f1" strokeWidth={2} strokeDasharray="5 5" dot={false} />
          </ComposedChart>
        </ResponsiveContainer>
      </div>
    </Card>
  );
};

export default WealthTimeline;
