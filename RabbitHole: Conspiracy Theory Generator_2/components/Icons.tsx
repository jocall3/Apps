
import React from 'react';

const IconWrapper: React.FC<{ children: React.ReactNode, className?: string }> = ({ children, className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={`w-5 h-5 ${className}`}>
        {children}
    </svg>
);

export const DocumentIcon: React.FC = () => <IconWrapper><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline><line x1="16" y1="13" x2="8" y2="13"></line><line x1="16" y1="17" x2="8" y2="17"></line><polyline points="10 9 9 9 8 9"></polyline></IconWrapper>;
export const ImageIcon: React.FC = () => <IconWrapper><rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect><circle cx="8.5" cy="8.5" r="1.5"></circle><polyline points="21 15 16 10 5 21"></polyline></IconWrapper>;
export const QuoteIcon: React.FC = () => <IconWrapper><path d="M3 21c3 0 7-1 7-8V5c0-1.25-.756-2.017-2-2H4c-1.25 0-2 .75-2 2v6c0 7 4 8 8 8Z"></path><path d="M14 21c3 0 7-1 7-8V5c0-1.25-.756-2.017-2-2h-4c-1.25 0-2 .75-2 2v6c0 7 4 8 8 8Z"></path></IconWrapper>;
export const SignalIcon: React.FC = () => <IconWrapper><path d="M2 12.5c3-3 5-5 7-5 2.2 0 4.2 1.5 6 3"></path><path d="M2 8.5c4-4 7-7 10-7 2.5 0 5.3 1.6 7 4"></path><path d="M2 16.5c2-2 4-4 6-4 2 0 4 1 6 2"></path></IconWrapper>;

export const EyeIcon: React.FC = () => <IconWrapper><path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"></path><circle cx="12" cy="12" r="3"></circle></IconWrapper>;
export const UploadIcon: React.FC<{ className?: string }> = ({ className }) => <IconWrapper className={className}><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="17 8 12 3 7 8"></polyline><line x1="12" y1="3" x2="12" y2="15"></line></IconWrapper>;
export const WandIcon: React.FC = () => <IconWrapper><path d="M15 4V2"></path><path d="M15 16v-2"></path><path d="M8 9h2"></path><path d="M20 9h2"></path><path d="M17.8 11.8 19 13"></path><path d="M15 9a3 3 0 0 0-3-3"></path><path d="M12 12a3 3 0 0 0-3 3"></path><path d="M11.2 6.8 10 8"></path><path d="m2 2 20 20"></path><path d="M5 4v2"></path><path d="M5 16v2"></path><path d="M12 4v2"></path><path d="M12 16v2"></path><path d="M3.5 15.5 5 14"></path><path d="M19 8a3 3 0 0 0-3-3"></path><path d="M8 12a3 3 0 0 0-3 3"></path><path d="M19 16a3 3 0 0 0-3-3"></path><path d="m22 2-2.5 2.5"></path><path d="M14 11.5 12.5 10"></path></IconWrapper>;
