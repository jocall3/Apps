
import React, { useState, useContext, useMemo, useCallback } from 'react';
import Card from './Card';
import { DataContext } from '../context/DataContext';
import { View, Transaction, RemitraxRecipientProfile } from '../types';

type ActiveTab = 'pay' | 'request' | 'people' | 'bitcoin';
const BITCOIN_PRICE_USD = 65000.42; // Mock price

// #region Sub-components for SendMoneyView
const NumberPad: React.FC<{ onKeyPress: (key: string) => void }> = ({ onKeyPress }) => {
    const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '.', '0', 'del'];
    return (
        <div className="grid grid-cols-3 gap-2">
            {keys.map(key => (
                <button
                    key={key}
                    onClick={() => onKeyPress(key)}
                    className="py-4 text-2xl font-light text-white bg-gray-700/50 rounded-lg hover:bg-gray-700 transition-colors"
                >
                    {key === 'del' ? 'âŒ«' : key}
                </button>
            ))}
        </div>
    );
};

const PeopleList: React.FC<{ onSelect: (recipient: RemitraxRecipientProfile) => void }> = ({ onSelect }) => {
    const { recipients, addRecipient } = useContext(DataContext)!;
    const [searchTerm, setSearchTerm] = useState('');
    const [showAdd, setShowAdd] = useState(false);
    const [newName, setNewName] = useState('');
    const [newTag, setNewTag] = useState('');

    const filteredRecipients = recipients.filter(r => 
        r.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
        r.tag.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const handleAdd = () => {
        if (newName && newTag) {
            addRecipient({ name: newName, tag: newTag });
            setNewName('');
            setNewTag('');
            setShowAdd(false);
        }
    };

    return (
        <div className="flex flex-col h-full">
            <div className="flex-shrink-0 mb-4 flex gap-2">
                <input
                    type="text"
                    placeholder="Search name or tag..."
                    value={searchTerm}
                    onChange={e => setSearchTerm(e.target.value)}
                    className="w-full bg-gray-700/50 border border-gray-600 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:ring-1 focus:ring-cyan-500"
                />
                <button onClick={() => setShowAdd(prev => !prev)} className="px-4 py-2 bg-cyan-600/50 hover:bg-cyan-600 text-white rounded-lg text-sm">{showAdd ? 'Cancel' : 'Add'}</button>
            </div>
            {showAdd && (
                 <div className="flex-shrink-0 mb-4 p-3 bg-gray-800/50 rounded-lg space-y-2">
                    <input type="text" placeholder="Full Name" value={newName} onChange={e => setNewName(e.target.value)} className="w-full bg-gray-700 border-gray-600 rounded p-2 text-sm"/>
                    <input type="text" placeholder="@tag" value={newTag} onChange={e => setNewTag(e.target.value)} className="w-full bg-gray-700 border-gray-600 rounded p-2 text-sm"/>
                    <button onClick={handleAdd} className="w-full py-2 bg-cyan-600 text-white rounded text-sm">Save Contact</button>
                </div>
            )}
            <div className="flex-grow overflow-y-auto space-y-2">
                {filteredRecipients.map(recipient => (
                    <div key={recipient.id} onClick={() => onSelect(recipient)} className="flex items-center p-3 bg-gray-800/50 rounded-lg cursor-pointer hover:bg-gray-700/50">
                        <img src={recipient.avatarUrl} alt={recipient.name} className="w-10 h-10 rounded-full mr-3"/>
                        <div>
                            <p className="font-semibold text-white">{recipient.name}</p>
                            <p className="text-sm text-gray-400">{recipient.tag}</p>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

const BitcoinView: React.FC = () => {
    const { buyBitcoin, cryptoAssets } = useContext(DataContext)!;
    const [usdAmount, setUsdAmount] = useState('100');
    
    const btcAmount = (parseFloat(usdAmount) || 0) / BITCOIN_PRICE_USD;
    const btcBalance = cryptoAssets.find(c => c.ticker === 'BTC')?.amount || 0;
    const btcValueUSD = btcBalance * BITCOIN_PRICE_USD;

    return (
        <div className="p-4 text-white text-center">
            <h3 className="text-2xl font-bold">Bitcoin</h3>
            <p className="text-gray-400 text-sm">1 BTC â‰ˆ ${BITCOIN_PRICE_USD.toLocaleString()}</p>
            <div className="my-8 p-4 bg-gray-800/50 rounded-lg">
                <p className="text-sm text-gray-300">Your Bitcoin Balance</p>
                <p className="text-3xl font-bold">{btcBalance.toFixed(6)} BTC</p>
                <p className="text-gray-400">~ ${btcValueUSD.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</p>
            </div>
            <div className="space-y-4">
                 <input type="number" value={usdAmount} onChange={e => setUsdAmount(e.target.value)} className="w-full bg-gray-700/50 border-gray-600 rounded-lg p-3 text-center text-2xl" />
                 <p className="text-gray-400">You'll get ~{btcAmount.toFixed(8)} BTC</p>
                 <button onClick={() => buyBitcoin(parseFloat(usdAmount))} className="w-full py-3 bg-green-600 hover:bg-green-700 text-white font-bold rounded-lg">Buy Bitcoin</button>
            </div>
        </div>
    );
};

const PaymentFlow: React.FC<{ mode: 'pay' | 'request' }> = ({ mode }) => {
    const { sendPayment, requestPayment } = useContext(DataContext)!;
    const [amount, setAmount] = useState('0');
    const [step, setStep] = useState<'amount' | 'recipient' | 'confirm' | 'success'>('amount');
    const [selectedRecipient, setSelectedRecipient] = useState<RemitraxRecipientProfile | null>(null);
    const [note, setNote] = useState('');

    const handleKeyPress = (key: string) => {
        if (key === 'del') {
            setAmount(prev => prev.length > 1 ? prev.slice(0, -1) : '0');
        } else if (key === '.' && amount.includes('.')) {
            return;
        } else if (amount === '0' && key !== '.') {
            setAmount(key);
        } else {
            setAmount(prev => prev + key);
        }
    };

    const handleRecipientSelect = (recipient: RemitraxRecipientProfile) => {
        setSelectedRecipient(recipient);
        setStep('confirm');
    };
    
    const handleConfirm = () => {
        if (selectedRecipient && parseFloat(amount) > 0) {
            if (mode === 'pay') {
                sendPayment(selectedRecipient, parseFloat(amount), note);
            } else {
                requestPayment(selectedRecipient, parseFloat(amount), note);
            }
            setStep('success');
            setTimeout(() => {
                setStep('amount');
                setAmount('0');
                setSelectedRecipient(null);
                setNote('');
            }, 2000);
        }
    };
    
    if (step === 'success') {
        return (
            <div className="flex flex-col items-center justify-center h-full text-center text-white animate-fade-in">
                <div className="w-24 h-24 bg-green-500/20 rounded-full flex items-center justify-center mb-4">
                    <svg className="h-12 w-12 text-green-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" /></svg>
                </div>
                <h3 className="text-2xl font-bold">{mode === 'pay' ? 'Payment Sent!' : 'Request Sent!'}</h3>
            </div>
        );
    }

    if (step === 'recipient' || step === 'confirm') {
        return (
            <div className="flex flex-col h-full">
                <div className="flex-shrink-0 text-center mb-4">
                     <p className="text-5xl font-bold text-white">${amount}</p>
                     <p className="text-gray-400">To: {selectedRecipient?.name || 'Select a Recipient'}</p>
                </div>
                {step === 'recipient' ? (
                     <PeopleList onSelect={handleRecipientSelect} />
                ) : (
                    <div className="flex flex-col justify-center flex-grow space-y-4">
                        <input type="text" value={note} onChange={e => setNote(e.target.value)} placeholder="For (optional)" className="w-full bg-gray-700/50 border border-gray-600 rounded-lg px-3 py-2 text-sm text-white"/>
                        <button onClick={handleConfirm} className="w-full py-3 bg-cyan-600 hover:bg-cyan-700 text-white font-bold rounded-lg capitalize">{mode}</button>
                        <button onClick={() => setStep('amount')} className="w-full py-2 bg-gray-700/50 hover:bg-gray-700 text-gray-300 rounded-lg">Back</button>
                    </div>
                )}
            </div>
        );
    }
    
    return (
        <div className="flex flex-col h-full justify-between">
            <div className="text-center py-8">
                <span className="text-7xl font-bold text-white">${amount}</span>
            </div>
            <NumberPad onKeyPress={handleKeyPress} />
            <div className="mt-4">
                <button
                    onClick={() => setStep('recipient')}
                    disabled={parseFloat(amount) <= 0}
                    className="w-full py-4 bg-cyan-600 hover:bg-cyan-700 text-white font-bold rounded-lg disabled:opacity-50 disabled:cursor-not-allowed capitalize"
                >
                    {mode}
                </button>
            </div>
        </div>
    );
}

// #endregion

const SendMoneyView: React.FC = () => {
    const [activeTab, setActiveTab] = useState<ActiveTab>('pay');

    const renderContent = () => {
        switch (activeTab) {
            case 'pay': return <PaymentFlow mode="pay" />;
            case 'request': return <PaymentFlow mode="request" />;
            case 'people': return <PeopleList onSelect={() => {}} />;
            case 'bitcoin': return <BitcoinView />;
            default: return null;
        }
    };

    const TabButton: React.FC<{ tab: ActiveTab; label: string }> = ({ tab, label }) => (
        <button
            onClick={() => setActiveTab(tab)}
            className={`flex-1 py-3 text-sm font-medium rounded-md transition-colors ${activeTab === tab ? 'bg-cyan-600 text-white' : 'text-gray-300 hover:bg-gray-700/50'}`}
        >
            {label}
        </button>
    );

    return (
        <div className="max-w-md mx-auto h-[70vh]">
            <Card className="h-full flex flex-col">
                <div className="flex-shrink-0 p-1 bg-gray-900/50 rounded-lg flex mb-4 border border-gray-700">
                    <TabButton tab="pay" label="Pay" />
                    <TabButton tab="request" label="Request" />
                    <TabButton tab="people" label="People" />
                    <TabButton tab="bitcoin" label="Bitcoin" />
                </div>
                <div className="flex-grow min-h-0">
                    {renderContent()}
                </div>
            </Card>
        </div>
    );
};

export default SendMoneyView;
