
import React from 'react';
import { ResponsiveContainer, PieChart, Pie, Cell, Tooltip, Legend } from 'recharts';
import { UserState } from '../../types';

interface SpendingDonutChartWidgetProps {
  userState: UserState;
  data?: { name: string, value: number }[]; // Optional data from Gemini
}

const COLORS = ['#3B82F6', '#8B5CF6', '#10B981', '#F59E0B', '#EF4444', '#6366F1'];

export const SpendingDonutChartWidget: React.FC<SpendingDonutChartWidgetProps> = ({ userState, data: geminiData }) => {
    
  const spendingData = geminiData || userState.transactions
    .filter(tx => tx.amount < 0)
    .reduce((acc, tx) => {
      const category = tx.category || 'Uncategorized';
      const existing = acc.find(item => item.name === category);
      if (existing) {
        existing.value += Math.abs(tx.amount);
      } else {
        acc.push({ name: category, value: Math.abs(tx.amount) });
      }
      return acc;
    }, [] as { name: string; value: number }[]);

  return (
    <div className="bg-aura-gray-700 p-4 rounded-lg animate-fade-in h-80 flex flex-col">
      <h3 className="font-bold text-lg mb-4 text-aura-purple-400">Spending by Category</h3>
      {spendingData.length > 0 ? (
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={spendingData}
              cx="50%"
              cy="50%"
              innerRadius={60}
              outerRadius={80}
              fill="#8884d8"
              paddingAngle={5}
              dataKey="value"
              nameKey="name"
            >
              {spendingData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
              ))}
            </Pie>
            <Tooltip
              contentStyle={{
                backgroundColor: '#1A1F24',
                borderColor: '#3D454E',
                borderRadius: '0.5rem',
              }}
              formatter={(value: number) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(value)}
            />
            <Legend iconSize={10} />
          </PieChart>
        </ResponsiveContainer>
      ) : (
        <div className="flex-grow flex items-center justify-center text-aura-gray-600">No spending data available.</div>
      )}
    </div>
  );
};
