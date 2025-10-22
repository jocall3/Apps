
import React, { useMemo } from 'react';
import { useAppContext } from '../../state/appContext';
import type { DialogueEntry } from '../../types';

const SemanticSpectrometer: React.FC = () => {
    const { state } = useAppContext();
    const { dialogue } = state;

    const data = useMemo(() => {
        return dialogue.map((entry, index) => {
            const mass = Math.max(1, entry.content.length / 50); // Conceptual Mass
            const angle = (index / dialogue.length) * 2 * Math.PI;
            const radius = 20 + (index * 6);
            const x = 100 + radius * Math.cos(angle);
            const y = 100 + radius * Math.sin(angle);
            
            let color = 'fill-gray-400';
            switch (entry.role) {
                case 'GPT':
                case 'Apollo':
                     color = 'fill-teal-400';
                     break;
                case 'Gemini':
                case 'Hephaestus':
                    color = 'fill-purple-400';
                    break;
                case 'System':
                     color = 'fill-blue-400';
                     break;
                case 'Observer':
                     color = 'fill-yellow-400';
                     break;
            }
            
            return {
                id: entry.id,
                x,
                y,
                mass,
                color,
                role: entry.role,
                title: entry.title
            };
        });
    }, [dialogue]);

    return (
        <div className="bg-gray-900/50 p-2 rounded-lg border border-gray-700 aspect-square w-full">
            <p className="text-xs text-gray-500 text-center mb-2">Conceptual Mass Visualization</p>
            <svg viewBox="0 0 200 200" className="w-full h-full">
                <defs>
                    <filter id="glow">
                        <feGaussianBlur stdDeviation="1.5" result="coloredBlur" />
                        <feMerge>
                            <feMergeNode in="coloredBlur" />
                            <feMergeNode in="SourceGraphic" />
                        </feMerge>
                    </filter>
                </defs>
                 {data.length > 1 && data.map((point, index) => {
                    if (index === 0) return null;
                    const prevPoint = data[index - 1];
                    return (
                        <line
                            key={`line-${point.id}`}
                            x1={prevPoint.x}
                            y1={prevPoint.y}
                            x2={point.x}
                            y2={point.y}
                            className="stroke-gray-600/50"
                            strokeWidth="0.5"
                        />
                    );
                })}
                {data.map(point => (
                    <g key={point.id} transform={`translate(${point.x}, ${point.y})`}>
                         <circle
                            cx="0"
                            cy="0"
                            r={point.mass}
                            className={`${point.color} transition-all duration-500`}
                            style={{ filter: 'url(#glow)' }}
                        >
                           <title>{`${point.role}: ${point.title}`}</title>
                        </circle>
                    </g>
                ))}
            </svg>
        </div>
    );
};

export default SemanticSpectrometer;
