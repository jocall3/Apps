
import React, { useState } from 'react';
import AxiomTuner from './AxiomTuner';
import NarrativeLoom from './NarrativeLoom';
import SemanticSpectrometer from './SemanticSpectrometer';

type ActiveTool = 'tuner' | 'loom' | 'spectrometer';

const ToolkitWrapper: React.FC = () => {
    const [activeTool, setActiveTool] = useState<ActiveTool | null>(null);

    const ToolButton: React.FC<{ label: string; tool: ActiveTool }> = ({ label, tool }) => {
        const isActive = activeTool === tool;
        return (
            <button
                onClick={() => setActiveTool(isActive ? null : tool)}
                className={`w-full text-left p-3 font-semibold transition-colors ${
                    isActive ? 'bg-purple-800/60 text-white' : 'text-gray-300 hover:bg-gray-700/50'
                }`}
            >
                {label}
            </button>
        );
    };

    return (
        <div className="border border-gray-700 rounded-lg bg-gray-800/50 overflow-hidden h-full flex flex-col">
            <div className="p-3 border-b border-gray-700">
                 <h3 className="font-bold text-center text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-teal-400">Creator's Toolkit</h3>
            </div>
            <div className="flex-grow flex flex-col">
                <ToolButton label="Axiom Tuner" tool="tuner" />
                {activeTool === 'tuner' && <div className="p-4 border-t border-b border-gray-700 bg-gray-900/50"><AxiomTuner /></div>}
                
                <ToolButton label="Narrative Loom" tool="loom" />
                {activeTool === 'loom' && <div className="p-4 border-t border-b border-gray-700 bg-gray-900/50"><NarrativeLoom /></div>}

                <ToolButton label="Semantic Spectrometer" tool="spectrometer" />
                 {activeTool === 'spectrometer' && <div className="p-4 border-t border-gray-700 bg-gray-900/50"><SemanticSpectrometer /></div>}
            </div>
        </div>
    );
};

export default ToolkitWrapper;
