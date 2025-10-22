
import React from 'react';
import type { ChildLogEntry } from '../../types';

const LogRenderer: React.FC<{ log: ChildLogEntry }> = ({ log }) => {
    return (
        <div className="mb-4 p-3 border-b border-gray-700/50 animate-fade-in">
            <p><span className="text-purple-400">CYCLE:</span> {log.cycle.toString().padStart(4, '0')} - <span className="font-bold text-teal-300">{log.title}</span></p>
            {log.input && <p><span className="text-blue-400">INPUT:</span> {log.input}</p>}
            {log.observation && <p><span className="text-blue-400">OBSERVATION:</span> {log.observation}</p>}
            
            <div className="mt-2 pl-4 border-l-2 border-gray-600">
                <p><span className="text-yellow-400">STATE:</span> {log.internalState.status}</p>
                {log.internalState.analysis && <p><span className="text-gray-400">Analysis:</span> {log.internalState.analysis}</p>}
                {log.internalState.hypothesis && <p><span className="text-gray-400">Hypothesis:</span> {log.internalState.hypothesis}</p>}
                {log.internalState.conclusion && <p><span className="text-gray-400">Conclusion:</span> {log.internalState.conclusion}</p>}
                {log.internalState.anomaly && <p><span className="text-red-400">Anomaly:</span> {log.internalState.anomaly}</p>}
                {log.internalState.formulation && <p><span className="text-green-400">Formulation:</span> {log.internalState.formulation}</p>}
            </div>

            {log.output && <p className="mt-2"><span className="text-green-400">OUTPUT:</span> {log.output}</p>}
            
            <p className="mt-2 text-gray-500 italic">"{log.log}"</p>
        </div>
    );
};

export default LogRenderer;
