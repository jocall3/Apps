
import React, { FC } from 'react';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
  BarChart, Bar
} from 'recharts';
import type { AppUI, Widget, ChartWidget, TableWidget, MetricWidget } from '../types';
import { ChartBarIcon, TableCellsIcon, ScaleIcon, CubeIcon } from './IconComponents';

interface RenderWindowProps {
  ui: AppUI;
  isBuilding: boolean;
}

const ChartWidgetComponent: FC<{ widget: ChartWidget }> = ({ widget }) => {
  const ChartComponent = widget.type === 'LINE_CHART' ? LineChart : BarChart;
  const DataComponent = widget.type === 'LINE_CHART' ? Line : Bar;
  
  return (
    <div className="h-64">
        <ResponsiveContainer width="100%" height="100%">
            <ChartComponent data={widget.data} margin={{ top: 5, right: 20, left: -10, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#4a4a58" />
                <XAxis dataKey="name" stroke="#a0a0a0" fontSize={12} />
                <YAxis stroke="#a0a0a0" fontSize={12} />
                <Tooltip
                    contentStyle={{ backgroundColor: '#101018', border: '1px solid #4a4a58' }}
                    labelStyle={{ color: '#e0e0e0' }}
                />
                <Legend wrapperStyle={{fontSize: "14px"}}/>
                <DataComponent type="monotone" dataKey="value" name={widget.title} fill="#00f2a1" stroke="#00f2a1" />
            </ChartComponent>
        </ResponsiveContainer>
    </div>
  );
};

const TableWidgetComponent: FC<{ widget: TableWidget }> = ({ widget }) => (
    <div className="overflow-x-auto max-h-64">
        <table className="w-full text-left text-sm">
            <thead className="bg-gray-700/50">
                <tr>
                    {widget.headers.map(header => (
                        <th key={header} className="p-2 font-semibold">{header}</th>
                    ))}
                </tr>
            </thead>
            <tbody>
                {widget.rows.map((row, rowIndex) => (
                    <tr key={rowIndex} className="border-b border-gray-700/50 hover:bg-gray-700/30">
                        {row.map((cell, cellIndex) => (
                            <td key={cellIndex} className="p-2">{cell}</td>
                        ))}
                    </tr>
                ))}
            </tbody>
        </table>
    </div>
);


const MetricWidgetComponent: FC<{ widget: MetricWidget }> = ({ widget }) => (
    <div className="flex flex-col justify-center items-center h-full p-4">
        <p className="text-5xl font-bold text-ai-accent">{widget.value}</p>
        <p className="text-lg text-ai-text-dark">{widget.unit}</p>
    </div>
);

const WidgetWrapper: FC<{ widget: Widget, index: number }> = ({ widget, index }) => {
    const iconMap = {
        'LINE_CHART': <ChartBarIcon className="w-5 h-5 text-ai-text-dark" />,
        'BAR_CHART': <ChartBarIcon className="w-5 h-5 text-ai-text-dark" />,
        'DATA_TABLE': <TableCellsIcon className="w-5 h-5 text-ai-text-dark" />,
        'METRIC_CARD': <ScaleIcon className="w-5 h-5 text-ai-text-dark" />
    };

    const renderContent = () => {
        switch (widget.type) {
            case 'LINE_CHART':
            case 'BAR_CHART':
                return <ChartWidgetComponent widget={widget} />;
            case 'DATA_TABLE':
                return <TableWidgetComponent widget={widget} />;
            case 'METRIC_CARD':
                return <MetricWidgetComponent widget={widget} />;
            default:
                return null;
        }
    };
    
    return (
        <div 
            className="bg-ai-dark-panel rounded-lg border border-gray-700/50 flex flex-col animate-fadeIn"
            style={{ animationDelay: `${index * 100}ms` }}
        >
            <div className="px-4 py-2 border-b border-gray-700/50 flex items-center gap-2">
                {iconMap[widget.type]}
                <h4 className="font-bold text-ai-text">{widget.title}</h4>
            </div>
            <div className="p-4 flex-grow">
                {renderContent()}
            </div>
        </div>
    );
};


const RenderWindow: React.FC<RenderWindowProps> = ({ ui, isBuilding }) => {
  if (isBuilding) {
    return (
      <div className="bg-ai-dark-panel rounded-lg shadow-2xl h-full flex flex-col justify-center items-center border border-gray-700/50 p-4 text-center">
        <CubeIcon className="w-16 h-16 text-ai-accent animate-pulse" />
        <h3 className="text-xl font-bold mt-4 text-ai-text">Rendering UI...</h3>
        <p className="text-ai-text-dark">Compiling components and data bindings.</p>
      </div>
    );
  }

  return (
    <div className="bg-ai-dark-panel rounded-lg shadow-2xl h-full flex flex-col border border-gray-700/50">
        <div className="bg-gray-800/50 rounded-t-lg px-4 py-2 flex items-center gap-2 border-b border-gray-700/50">
            <h3 className="text-sm font-bold text-ai-text">{ui.title}</h3>
            <p className="text-xs text-ai-text-dark truncate">- {ui.description}</p>
        </div>
        <div className="p-4 overflow-y-auto flex-grow grid grid-cols-1 md:grid-cols-2 gap-4">
            {ui.widgets.map((widget, index) => (
                <WidgetWrapper key={index} widget={widget} index={index} />
            ))}
        </div>
    </div>
  );
};

export default RenderWindow;
