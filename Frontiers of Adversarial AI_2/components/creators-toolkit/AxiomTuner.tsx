
import React from 'react';
import { useAppContext } from '../../state/appContext';
import type { Axiom } from '../../types';

const AxiomTuner: React.FC = () => {
    const { state, dispatch } = useAppContext();
    const { axioms, isLoading } = state;

    const handleAxiomChange = (persona: string, axiomId: string, value: number) => {
        dispatch({ type: 'UPDATE_AXIOM', payload: { persona, axiomId, value } });
    };

    const PersonaAxiomEditor: React.FC<{ personaName: string; personaAxioms: Axiom[] }> = ({ personaName, personaAxioms }) => (
        <div className="mb-4">
            <h4 className="font-semibold text-purple-300 mb-2">{personaName}</h4>
            <div className="space-y-3">
                {personaAxioms.map(axiom => (
                    <div key={axiom.id}>
                        <label htmlFor={axiom.id} className="block text-xs text-gray-400 mb-1">{axiom.label}</label>
                        <div className="flex items-center gap-2">
                            <input
                                id={axiom.id}
                                type="range"
                                min="0"
                                max="100"
                                value={axiom.value}
                                onChange={(e) => handleAxiomChange(personaName, axiom.id, parseInt(e.target.value, 10))}
                                className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-purple-500"
                                disabled={isLoading}
                            />
                            <span className="text-xs font-mono text-gray-300 w-8 text-right">{axiom.value}</span>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );

    return (
        <div className="bg-gray-800/50 p-4 rounded-lg border border-gray-700">
            <p className="text-xs text-gray-500 mb-4">
                Warning: Modifying core axioms may lead to unpredictable persona behavior. Calibrate with caution.
            </p>
            <div>
                {Object.entries(axioms).map(([personaName, personaAxioms]) => (
                    <PersonaAxiomEditor key={personaName} personaName={personaName} personaAxioms={personaAxioms} />
                ))}
            </div>
        </div>
    );
};

export default AxiomTuner;
