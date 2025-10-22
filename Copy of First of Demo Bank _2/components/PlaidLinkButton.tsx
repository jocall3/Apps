
import React, { useState, useEffect } from 'react';
import { PlaidLinkSuccessMetadata } from '../types';

const PlaidLogo = () => <svg width="88" height="34" viewBox="0 0 88 34" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M82.2 3.82c-3.32 0-5.83 2.5-5.83 5.82 0 3.31 2.51 5.82 5.83 5.82 3.31 0 5.82-2.5 5.82-5.82 0-3.31-2.51-5.82-5.82-5.82Zm0 9.14c-1.87 0-3.32-1.45-3.32-3.32 0-1.87 1.45-3.32 3.32-3.32 1.87 0 3.31-1.45 3.31-3.32 0-1.87-1.44-3.32-3.31-3.32-1.87 0-3.32-1.45-3.32-3.32s1.45-3.32 3.32-3.32 3.31 1.45 3.31 3.32c0 1.87 1.45 3.32 3.32 3.32s3.32-1.45 3.32-3.32-1.45-3.32-3.32-3.32-3.31-1.45-3.31-3.32c0-3.31 2.5-5.82 5.82-5.82s5.82 2.5 5.82 5.82-2.5 5.82-5.82 5.82c-1.87 0-3.32 1.45-3.32 3.31 0 1.87-1.45 3.32-3.32 3.32Z" fill="#fff"></path><path d="M25.86 10.93c0 4.14-3.55 7.4-7.93 7.4-4.39 0-7.94-3.26-7.94-7.4S13.54 3.53 17.93 3.53c4.38 0 7.93 3.26 7.93 7.4Zm-10.45 0c0 1.45 1.12 2.5 2.52 2.5 1.39 0 2.51-1.05 2.51-2.5 0-1.45-1.12-2.5-2.51-2.5-1.4 0-2.52 1.05-2.52 2.5Z" fill="#fff"></path><path d="M49.6 10.93c0 4.14-3.54 7.4-7.93 7.4-4.38 0-7.93-3.26-7.93-7.4S37.29 3.53 41.67 3.53c4.39 0 7.93 3.26 7.93 7.4Zm-10.45 0c0 1.45 1.12 2.5 2.52 2.5 1.4 0 2.52-1.05 2.52-2.5 0-1.45-1.12-2.5-2.52-2.5-1.4 0-2.52 1.05-2.52 2.5Z" fill="#fff"></path><path d="M68.8 3.82c-3.32 0-5.83 2.5-5.83 5.82 0 3.31 2.51 5.82 5.83 5.82 3.31 0 5.82-2.5 5.82-5.82 0-3.31-2.51-5.82-5.82-5.82Zm0 9.14c-1.87 0-3.32-1.45-3.32-3.32 0-1.87 1.45-3.32 3.32-3.32s3.31-1.45 3.31-3.32c0-1.87-1.44-3.32-3.31-3.32-1.87 0-3.32-1.45-3.32-3.32s1.45-3.32 3.32-3.32 3.31 1.45 3.31 3.32c0 1.87 1.45 3.32 3.32 3.32s3.32-1.45 3.32-3.32-1.45-3.32-3.32-3.32-3.31-1.45-3.31-3.32c0-3.31 2.5-5.82 5.82-5.82s5.82 2.5 5.82 5.82-2.5 5.82-5.82 5.82c-1.87 0-3.32 1.45-3.32 3.31 0 1.87-1.45 3.32-3.32 3.32Z" fill="#fff"></path><path d="M25.86 28.33c0 2.2-1.78 3.97-3.97 3.97h-7.93c-2.2 0-3.97-1.77-3.97-3.97v-7.93c0-2.2 1.78-3.97 3.97-3.97h7.93c2.2 0 3.97 1.77 3.97 3.97v7.93Z" fill="#fff"></path><path d="M17.93 25.43c-2.2 0-3.97-1.78-3.97-3.97s1.78-3.97 3.97-3.97 3.97 1.78 3.97 3.97-1.78 3.97-3.97 3.97Z" fill="#0D0F2A"></path><path d="M2.5 18.23c-1.4 0-2.5-1.12-2.5-2.51V2.5C0 1.1 1.1 0 2.5 0s2.5 1.1 2.5 2.5v13.22c0 1.39-1.1 2.51-2.5 2.51Z" fill="#fff"></path></svg>;
const ChaseLogo = () => <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M12 24c6.627 0 12-5.373 12-12S18.627 0 12 0 0 5.373 0 12s5.373 12 12 12Z" fill="#005EB8"></path><path d="m15.86 14.88-2.316-2.328 2.316-2.316a.428.428 0 0 0 0-.624l-.876-.876a.428.428 0 0 0-.624 0L12 11.052l-2.316-2.316a.428.428 0 0 0-.624 0l-.876.876a.428.428 0 0 0 0 .624l2.316 2.316-2.316 2.328a.428.428 0 0 0 0 .624l.876.876a.428.428 0 0 0 .624 0l2.316-2.328 2.316 2.328a.428.428 0 0 0 .624 0l.876-.876a.428.428 0 0 0 0-.624Z" fill="#fff"></path></svg>;
const BofALogo = () => <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M12 24c6.627 0 12-5.373 12-12S18.627 0 12 0 0 5.373 0 12s5.373 12 12 12Z" fill="#E2001A"></path><path d="M4 11h16v2H4v-2Zm3 4h10v2H7v-2Zm1.5-8h7v2h-7V7Z" fill="#fff"></path></svg>;
const WellsFargoLogo = () => <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M12 24c6.627 0 12-5.373 12-12S18.627 0 12 0 0 5.373 0 12s5.373 12 12 12Z" fill="#D71E28"></path><path d="M12.3 4 8 13.3l-1.3-2.2L4 16h16l-4-6.7-1.3 2.2-2.4-7.5Z" fill="#FFC72C"></path></svg>;

const banks = [
    { name: 'Chase', logo: <ChaseLogo />, institution_id: 'ins_3' },
    { name: 'Bank of America', logo: <BofALogo />, institution_id: 'ins_4' },
    { name: 'Wells Fargo', logo: <WellsFargoLogo />, institution_id: 'ins_2' },
];

interface PlaidModalProps {
    onClose: () => void;
    onSuccess: (publicToken: string, metadata: PlaidLinkSuccessMetadata) => void;
}

const PlaidModal: React.FC<PlaidModalProps> = ({ onClose, onSuccess }) => {
    const [step, setStep] = useState<'select_institution' | 'connecting' | 'success'>('select_institution');
    const [selectedBank, setSelectedBank] = useState<{name: string} | null>(null);

    const handleBankSelect = (bank: {name: string, institution_id: string}) => {
        setSelectedBank(bank);
        setStep('connecting');

        setTimeout(() => {
            setStep('success');
            setTimeout(() => {
                 const mockMetadata: PlaidLinkSuccessMetadata = {
                    institution: {
                        name: bank.name,
                        institution_id: bank.institution_id,
                    },
                    accounts: [
                        { id: 'acc_123', name: `${bank.name} Checking`, mask: '1111', type: 'depository', subtype: 'checking' },
                        { id: 'acc_456', name: `${bank.name} Savings`, mask: '2222', type: 'depository', subtype: 'savings' },
                    ],
                    link_session_id: 'mock_session_id',
                    public_token: `public-sandbox-${Date.now()}`
                };
                onSuccess(mockMetadata.public_token, mockMetadata);
                onClose();
            }, 1000);
        }, 2500);
    };

    const renderContent = () => {
        switch (step) {
            case 'connecting':
                return (
                    <div className="text-center py-8">
                        <div className="relative w-16 h-16 mx-auto animate-spin">
                             <div className="absolute inset-0 border-4 border-gray-600 rounded-full"></div>
                             <div className="absolute inset-0 border-t-4 border-cyan-500 rounded-full"></div>
                        </div>
                        <h3 className="text-lg font-semibold text-white mt-4">Connecting to {selectedBank?.name}</h3>
                        <p className="text-sm text-gray-400 mt-1">This may take a few seconds...</p>
                    </div>
                );
            case 'success':
                 return (
                    <div className="text-center py-8">
                        <div className="w-16 h-16 mx-auto rounded-full bg-green-500/20 flex items-center justify-center">
                            <svg className="h-8 w-8 text-green-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" /></svg>
                        </div>
                        <h3 className="text-lg font-semibold text-white mt-4">Connected!</h3>
                        <p className="text-sm text-gray-400 mt-1">You're all set. Redirecting...</p>
                    </div>
                );
            case 'select_institution':
            default:
                return (
                     <div>
                        <p className="text-center font-semibold text-white mb-1">Select your bank</p>
                        <p className="text-center text-xs text-gray-400 mb-6">This is a simulation. No real credentials are needed.</p>
                        <div className="space-y-2">
                            {banks.map(bank => (
                                <button key={bank.name} onClick={() => handleBankSelect(bank)} className="w-full flex items-center p-3 bg-gray-700/50 hover:bg-gray-700 rounded-lg transition-colors">
                                    {bank.logo}
                                    <span className="ml-4 font-medium text-gray-200">{bank.name}</span>
                                </button>
                            ))}
                        </div>
                    </div>
                );
        }
    };
    
    return (
         <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 backdrop-blur-sm" onClick={onClose}>
            <div className="bg-gray-800 rounded-lg p-6 max-w-sm w-full border border-gray-700 shadow-2xl" onClick={e => e.stopPropagation()}>
                <div className="flex justify-between items-center mb-6">
                    <PlaidLogo />
                    <button onClick={onClose} className="text-gray-500 hover:text-white text-2xl leading-none">&times;</button>
                </div>
                {renderContent()}
            </div>
        </div>
    );
}

interface PlaidLinkButtonProps {
    onSuccess: (publicToken: string, metadata: any) => void;
}

const PlaidLinkButton: React.FC<PlaidLinkButtonProps> = ({ onSuccess }) => {
    const [isModalOpen, setIsModalOpen] = useState(false);
    
    return (
        <>
            <button
                onClick={() => setIsModalOpen(true)}
                className="w-full flex justify-center items-center py-3 px-4 border border-transparent rounded-lg shadow-sm text-sm font-medium text-white bg-gray-800 hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-cyan-500"
            >
                <PlaidLogo />
                <span className="ml-2">Securely Link with Plaid</span>
            </button>
            {isModalOpen && <PlaidModal onClose={() => setIsModalOpen(false)} onSuccess={onSuccess} />}
        </>
    );
};

export default PlaidLinkButton;
