
import React from 'react';
import type { Thesis, Claim } from '../types';

interface ThesisViewerProps {
    thesis: Thesis;
    activeClaimId: string | null;
    onClaimClick: (claimId: string) => void;
}

const ThesisViewer: React.FC<ThesisViewerProps> = ({ thesis, activeClaimId, onClaimClick }) => {

    const ClaimCard: React.FC<{ claim: Claim, isChild?: boolean }> = ({ claim, isChild = false }) => {
        const statusColors: Record<string, string> = {
            'proposed': 'border-yellow-500/50',
            'accepted': 'border-green-500/50',
            'contested': 'border-red-500/50',
            'deprecated': 'border-gray-600/50',
        };
        
        const baseClasses = "p-2 rounded cursor-pointer transition-colors duration-200 border-l-4";
        const activeClasses = activeClaimId === claim.id ? 'bg-cyan-400/20' : 'bg-gray-800/30 hover:bg-gray-800/60';
        const marginClass = isChild ? 'ml-4 mt-1' : 'mb-2';
        
        return (
            <div
                className={`${baseClasses} ${activeClasses} ${marginClass} ${statusColors[claim.status] || 'border-gray-500/50'}`}
                onClick={() => onClaimClick(claim.id)}
            >
                <p className="text-xs" style={{ color: claim.authorColor }}>{claim.author}</p>
                <p className="text-sm text-gray-300">{claim.content}</p>
            </div>
        );
    };


    return (
        <div className="flex-grow overflow-y-auto p-3">
            {Object.values(thesis.sections).map(section => (
                <div key={section.id} className="mb-4">
                    <h3 className="text-md font-semibold text-cyan-300 mb-2 border-b border-cyan-500/10 pb-1">{section.title}</h3>
                    {section.claimIds.length > 0 ? (
                        section.claimIds.map(id => thesis.claims[id] ? <ClaimCard key={id} claim={thesis.claims[id]} /> : null)
                    ) : (
                        <p className="text-sm text-gray-500 italic px-2">No claims yet.</p>
                    )}
                </div>
            ))}
        </div>
    );
};

export default ThesisViewer;
