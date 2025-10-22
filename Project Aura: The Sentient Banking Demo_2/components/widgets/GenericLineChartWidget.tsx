
import React from 'react';
import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend } from 'recharts';

interface GenericLineChartWidgetProps {
  title: string;
  data: { [key: string]: string | number }[];
  xAxisKey: string;
  lineKeys: { key: string; color: string }[];
}

export const GenericLineChartWidget: React.FC<GenericLineChartWidgetProps> = ({ title, data, xAxisKey, lineKeys }) => {
  return (
    <div className="bg-aura-gray-700 p-4 rounded-lg animate-fade-in h-80 flex flex-col lg:col-span-2 xl:col-span-3">
      <h3 className="font-bold text-lg mb-4 text-aura-purple-400">{title}</h3>
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data} margin={{ top: 5, right: 20, left: -10, bottom: 5 }}>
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
          {lineKeys.map(line => (
             <Line key={line.key} type="monotone" dataKey={line.key} stroke={line.color} strokeWidth={2} dot={{ r: 4 }} activeDot={{ r: 8 }} />
          ))}
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
};
