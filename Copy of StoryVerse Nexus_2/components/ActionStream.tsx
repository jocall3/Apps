
import React from 'react';
import type { Action } from '../types';

interface ActionStreamProps {
    actions: Action[];
    onClaimClick: (claimId: string) => void;
}

const ActionStream: React.FC<ActionStreamProps> = ({ actions, onClaimClick }) => {

    const ActionCard: React.FC<{ action: Action }> = ({ action }) => {
        const { author, authorColor, type, payload, targetId } = action;
        
        const typeStyles: Record<string, string> = {
            'PROPOSE': 'border-l-4 border-green-400',
            'CHALLENGE': 'border-l-4 border-red-500',
            'REFINE': 'border-l-4 border-blue-400',
            'DIRECTIVE': 'border-l-4 border-magenta-500',
        };

        return (
            <div className={`bg-gray-800/50 p-3 rounded-md mb-3 animate-fade-in ${typeStyles[type] || 'border-l-4 border-gray-500'}`}>
                <p className="text-sm font-bold mb-1">
                    <span style={{ color: authorColor }}>{author}</span>
                    <span className="text-gray-400 font-normal"> performed action: </span>
                    <span className="font-bold">{type}</span>
                </p>
                <p className="text-gray-300 text-sm mb-2">"{payload}"</p>
                <p className="text-xs text-gray-500">
                    Targeting Claim: <button onClick={() => onClaimClick(targetId)} className="underline hover:text-cyan-400">{targetId.split('-')[0]}...</button>
                </p>
            </div>
        );
    };

    return (
        <div className="flex-grow overflow-y-auto p-4">
            {actions.map(action => <ActionCard key={action.id} action={action} />)}
        </div>
    );
};

export default ActionStream;
