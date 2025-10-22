
import React from 'react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend } from 'recharts';

interface GenericBarChartWidgetProps {
  title: string;
  data: { [key: string]: string | number }[];
  xAxisKey: string;
  barKeys: { key: string; color: string }[];
}

export const GenericBarChartWidget: React.FC<GenericBarChartWidgetProps> = ({ title, data, xAxisKey, barKeys }) => {
  return (
    <div className="bg-aura-gray-700 p-4 rounded-lg animate-fade-in h-80 flex flex-col lg:col-span-2 xl:col-span-3">
      <h3 className="font-bold text-lg mb-4 text-aura-purple-400">{title}</h3>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 5, right: 20, left: -10, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#3D454E" />
          <XAxis dataKey={xAxisKey} stroke="#9CA3AF" />
          <YAxis stroke="#9CA3AF" />
          <Tooltip 
             contentStyle={{
                backgroundColor: '#1A1F24',
                borderColor: '#3D454E',
                borderRadius: '0.5rem',
              }}
          />
          <Legend />
          {barKeys.map(bar => (
            <Bar key={bar.key} dataKey={bar.key} fill={bar.color} />
          ))}
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
};
