
import React from 'react';

export const LoadingSpinner: React.FC<{ className?: string }> = ({ className = 'w-16 h-16' }) => (
    <svg className={`${className} animate-spin text-ai-accent`} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
    </svg>
);

export const BrainCircuitIcon: React.FC<{ className?: string }> = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" className={className} viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor" fill="none" strokeLinecap="round" strokeLinejoin="round">
        <path stroke="none" d="M0 0h24v24H0z" fill="none" />
        <path d="M12 12m-3 0a3 3 0 1 0 6 0a3 3 0 1 0 -6 0" />
        <path d="M12 12m-8 0a8 8 0 1 0 16 0a8 8 0 1 0 -16 0" />
        <path d="M4 12h-2" /><path d="M12 4v-2" /><path d="M20 12h2" /><path d="M12 20v2" />
        <path d="M8.5 8.5l-1.5 -1.5" /><path d="M15.5 8.5l1.5 -1.5" /><path d="M15.5 15.5l1.5 1.5" /><path d="M8.5 15.5l-1.5 1.5" />
    </svg>
);

export const TerminalIcon: React.FC<{ className?: string }> = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <polyline points="4 17 10 11 4 5"></polyline>
        <line x1="12" y1="19" x2="20" y2="19"></line>
    </svg>
);

export const ChartBarIcon: React.FC<{ className?: string }> = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className={className}>
        <path d="M2 10a.75.75 0 01.75-.75h1.5a.75.75 0 010 1.5H2.75A.75.75 0 012 10zM2 6a.75.75 0 01.75-.75h5.5a.75.75 0 010 1.5H2.75A.75.75 0 012 6zM2 14a.75.75 0 01.75-.75h9.5a.75.75 0 010 1.5H2.75A.75.75 0 012 14zM16 4a1 1 0 011 1v10a1 1 0 11-2 0V5a1 1 0 011-1z" />
    </svg>
);

export const TableCellsIcon: React.FC<{ className?: string }> = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className={className}>
        <path fillRule="evenodd" d="M7.875 1.5C6.839 1.5 6 2.34 6 3.375v13.25c0 1.036.84 1.875 1.875 1.875h4.25c1.035 0 1.875-.84 1.875-1.875V3.375C14 2.34 13.16 1.5 12.125 1.5h-4.25zM7.5 3.375c0-.484.39- .875.875-.875h4.25c.483 0 .875.39.875.875v13.25c0 .484-.39.875-.875.875h-4.25a.875.875 0 01-.875-.875V3.375z" clipRule="evenodd" />
        <path d="M15.5 5.625a.875.875 0 01.875-.875h.01a.875.875 0 01.875.875v8.75a.875.875 0 01-.875.875h-.01a.875.875 0 01-.875-.875V5.625zM4.5 5.625a.875.875 0 01.875-.875h.01a.875.875 0 01.875.875v8.75a.875.875 0 01-.875.875h-.01a.875.875 0 01-.875-.875V5.625z" />
    </svg>
);

export const ScaleIcon: React.FC<{ className?: string }> = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className={className}>
        <path fillRule="evenodd" d="M16.5 4.5c.28 0 .5.22.5.5v10a.5.5 0 01-.5.5h-13a.5.5 0 01-.5-.5v-10a.5.5 0 01.5-.5h13zM5 6a1 1 0 00-1 1v6a1 1 0 102 0V7a1 1 0 00-1-1zm2 0a1 1 0 00-1 1v6a1 1 0 102 0V7a1 1 0 00-1-1zm4-1a1 1 0 10-2 0v8a1 1 0 102 0V5zm3 1a1 1 0 00-1-1v6a1 1 0 102 0V7a1 1 0 00-1-1z" clipRule="evenodd" />
    </svg>
);

export const CubeIcon: React.FC<{ className?: string }> = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor" className={className}>
        <path strokeLinecap="round" strokeLinejoin="round" d="m21 7.5-9-5.25L3 7.5m18 0-9 5.25m9-5.25v9l-9 5.25M3 7.5l9 5.25M3 7.5v9l9 5.25m0-9v9" />
    </svg>
);
