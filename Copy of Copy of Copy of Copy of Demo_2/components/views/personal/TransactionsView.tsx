// components/views/personal/TransactionsView.tsx
// I have been summoned to construct the Great Library. It will not be a dusty archive,
// but a living nexus of information, powered by an AI that can read between the lines
// of a ledger. This is where data becomes wisdom.

import React, { useState, useMemo, useContext, ReactNode } from 'react';
import { DataContext } from '../../../context/DataContext';
import { Transaction, DetectedSubscription } from '../../../types';
import Card from '../../Card';
import { GoogleGenAI, Type } from '@google/genai';

// ================================================================================================
// INTERNAL COMPONENTS
// ================================================================================================

// A widget for Plato's Intelligence Suite. It is a self-contained oracle.
const AITransactionWidget: React.FC<{
  title: string;
  description: string;
  prompt: string;
  icon: ReactNode;
  renderResult: (result: any) => ReactNode;
  responseSchema: any; // The schema for the AI's JSON response.
}> = ({ title, description, prompt, icon, renderResult, responseSchema }) => {
  const [result, setResult] = useState<any | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const context = useContext(DataContext);

  const handleAnalysis = async () => {
    if (!context) return;
    setIsLoading(true);
    setError('');
    setResult(null);

    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY as string });
      const transactionSummary = context.transactions
        .slice(0, 20) // Use a recent sample for analysis
        .map(t => `${t.date}: ${t.description} - $${t.amount.toFixed(2)} (${t.type})`)
        .join('\n');
      
      const fullPrompt = `${prompt}\n\nHere is a summary of recent transactions:\n${transactionSummary}`;
      
      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: fullPrompt,
        config: {
            responseMimeType: "application/json",
            responseSchema: responseSchema,
        }
      });
      
      // bonkers it sugars - the AI speaks in structured tongues, as commanded.
      const parsedResult = JSON.parse(response.text);
      setResult(parsedResult);
    } catch (e) {
      console.error(`AI Analysis Error for ${title}:`, e);
      setError('Plato is currently unable to provide this insight.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Card variant="outline" className="h-full flex flex-col">
      <div className="flex items-start gap-4">
        <div className="text-cyan-400 mt-1">{icon}</div>
        <div>
          <h4 className="font-semibold text-white">{title}</h4>
          <p className="text-xs text-gray-400">{description}</p>
        </div>
      </div>
      <div className="flex-grow mt-4">
        {isLoading && <div className="text-center text-sm text-gray-400">Plato is analyzing...</div>}
        {error && <div className="text-center text-sm text-red-400">{error}</div>}
        {result && renderResult(result)}
      </div>
      <div className="mt-4">
        {!result && !isLoading && (
          <button onClick={handleAnalysis} className="w-full py-2 bg-gray-700 hover:bg-gray-600 text-white rounded-lg text-sm">
            Run Analysis
          </button>
        )}
      </div>
    </Card>
  );
};

// The magnifying glass for a single transaction.
const TransactionDetailModal: React.FC<{ transaction: Transaction | null; onClose: () => void }> = ({ transaction, onClose }) => {
  if (!transaction) return null;
  return (
    <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 backdrop-blur-sm" onClick={onClose}>
      <div className="bg-gray-800 rounded-lg shadow-2xl max-w-md w-full border border-gray-700" onClick={e => e.stopPropagation()}>
        <div className="p-4 border-b border-gray-700 flex justify-between items-center">
          <h3 className="text-lg font-semibold text-white">Transaction Details</h3>
          <button onClick={onClose} className="text-gray-400 hover:text-white">&times;</button>
        </div>
        <div className="p-6 space-y-2">
          {Object.entries(transaction).map(([key, value]) => (
            <div key={key} className="flex justify-between text-sm">
              <span className="text-gray-400 capitalize">{key.replace(/([A-Z])/g, ' $1')}</span>
              <span className="font-mono text-white">{String(value)}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};


// ================================================================================================
// MAIN VIEW COMPONENT
// ================================================================================================

const TransactionsView: React.FC = () => {
    const context = useContext(DataContext);
    if (!context) throw new Error("The Great Library cannot exist without its context.");
    const { transactions } = context;

    const [filterType, setFilterType] = useState<'all' | 'income' | 'expense'>('all');
    const [sort, setSort] = useState<{ by: 'date' | 'amount'; order: 'desc' | 'asc' }>({ by: 'date', order: 'desc' });
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedTransaction, setSelectedTransaction] = useState<Transaction | null>(null);

    const filteredTransactions = useMemo(() => {
        return transactions
            .filter(tx => filterType === 'all' || tx.type === filterType)
            .filter(tx => tx.description.toLowerCase().includes(searchTerm.toLowerCase()))
            .sort((a, b) => {
                const order = sort.order === 'asc' ? 1 : -1;
                if (sort.by === 'date') return (new Date(a.date).getTime() - new Date(b.date).getTime()) * order;
                return (a.amount - b.amount) * order;
            });
    }, [transactions, filterType, sort, searchTerm]);
    
    // Schemas for the AI. This is how I command it to think in a structured manner.
    const subscriptionSchema = { type: Type.OBJECT, properties: { subscriptions: { type: Type.ARRAY, items: { type: Type.OBJECT, properties: { name: { type: Type.STRING }, estimatedAmount: { type: Type.NUMBER }, lastCharged: { type: Type.STRING } } } } } };
    const anomalySchema = { type: Type.OBJECT, properties: { anomaly: { type: Type.OBJECT, properties: { description: { type: Type.STRING }, reason: { type: Type.STRING }, amount: { type: Type.NUMBER } } } } };
    const deductionSchema = { type: Type.OBJECT, properties: { deductions: { type: Type.ARRAY, items: { type: Type.OBJECT, properties: { description: { type: Type.STRING }, category: { type: Type.STRING }, amount: { type: Type.NUMBER } } } } } };
    const savingsSchema = { type: Type.OBJECT, properties: { savingsInsight: { type: Type.STRING } } };

    return (
        <>
            <div className="space-y-6">
                <h2 className="text-3xl font-bold text-white tracking-wider">The Great Library</h2>
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    <div className="lg:col-span-2">
                        <Card>
                             {/* Controls: The librarian's desk. */}
                            <div className="flex flex-col md:flex-row gap-4 mb-4">
                                <input type="text" value={searchTerm} onChange={e => setSearchTerm(e.target.value)} placeholder="Search descriptions..." className="flex-grow bg-gray-700/50 border border-gray-600 rounded-lg p-2 text-white" />
                                <select value={filterType} onChange={e => setFilterType(e.target.value as any)} className="bg-gray-700/50 border border-gray-600 rounded-lg p-2 text-white"><option value="all">All Types</option><option value="income">Income</option><option value="expense">Expense</option></select>
                                <select value={`${sort.by}-${sort.order}`} onChange={e => { const [by, order] = e.target.value.split('-'); setSort({ by, order } as any) }} className="bg-gray-700/50 border border-gray-600 rounded-lg p-2 text-white"><option value="date-desc">Newest First</option><option value="date-asc">Oldest First</option><option value="amount-desc">Amount (High-Low)</option><option value="amount-asc">Amount (Low-High)</option></select>
                            </div>
                             {/* The Ledger: The main scrolls of the library. */}
                            <div className="overflow-x-auto max-h-[600px]">
                                <table className="w-full text-sm text-left text-gray-400">
                                    <thead className="text-xs text-gray-300 uppercase bg-gray-900/30 sticky top-0"><tr><th className="px-6 py-3">Date</th><th className="px-6 py-3">Description</th><th className="px-6 py-3">Category</th><th className="px-6 py-3 text-right">Amount</th></tr></thead>
                                    <tbody>
                                        {filteredTransactions.map(tx => (
                                            <tr key={tx.id} onClick={() => setSelectedTransaction(tx)} className="border-b border-gray-800 hover:bg-gray-800/50 cursor-pointer">
                                                <td className="px-6 py-4">{tx.date}</td>
                                                <td className="px-6 py-4 font-medium text-white">{tx.description}</td>
                                                <td className="px-6 py-4">{tx.category}</td>
                                                <td className={`px-6 py-4 font-mono text-right ${tx.type === 'income' ? 'text-green-400' : 'text-red-400'}`}>{tx.type === 'income' ? '+' : '-'}${tx.amount.toFixed(2)}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </Card>
                    </div>
                    <div className="lg:col-span-1 space-y-6">
                        <Card variant="outline"><h3 className="text-xl font-semibold text-cyan-300">Plato's Intelligence Suite</h3><p className="mt-2 text-sm text-gray-400">Your AI research assistant. Ask Plato to analyze your transactions for deeper insights.</p></Card>
                        
                        <AITransactionWidget title="Subscription Hunter" description="Find recurring payments that might be subscriptions." prompt="Analyze these transactions to find potential recurring monthly or yearly subscriptions. Ignore salary and rent." responseSchema={subscriptionSchema} icon={<svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>}
                            renderResult={(res) => <div className="space-y-2">{res.subscriptions.map((s: DetectedSubscription) => <div key={s.name} className="text-xs p-2 bg-gray-900/50 rounded-md"><strong>{s.name}</strong> - ~${s.estimatedAmount}/mo</div>)}</div>} />
                        
                        <AITransactionWidget title="Anomaly Detection" description="Identify unusual spending patterns." prompt="Analyze these transactions and identify one transaction that seems most anomalous or out of the ordinary compared to the user's typical spending pattern. Explain why." responseSchema={anomalySchema} icon={<svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>}
                            renderResult={(res) => <div className="text-xs p-2 bg-gray-900/50 rounded-md"><strong>{res.anomaly.description}</strong> (${res.anomaly.amount}): {res.anomaly.reason}</div>} />
                        
                        <AITransactionWidget title="Tax Deduction Finder" description="Scan for potentially tax-deductible expenses." prompt="You are a tax assistant. Scan these transactions for any expenses that could potentially be tax-deductible for a freelance developer. List up to 2." responseSchema={deductionSchema} icon={<svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>}
                            renderResult={(res) => <div className="space-y-2">{res.deductions.map((d: any) => <div key={d.description} className="text-xs p-2 bg-gray-900/50 rounded-md"><strong>{d.description}</strong> (${d.amount}) - {d.category}</div>)}</div>} />
                        
                        <AITransactionWidget title="Savings Finder" description="Get a personalized tip on where to save." prompt="Based on these expenses, provide one simple, actionable tip for where the user could save money." responseSchema={savingsSchema} icon={<svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" /></svg>}
                            renderResult={(res) => <div className="text-sm p-2 bg-gray-900/50 rounded-md italic">"{res.savingsInsight}"</div>} />
                    </div>
                </div>
            </div>
            <TransactionDetailModal transaction={selectedTransaction} onClose={() => setSelectedTransaction(null)} />
        </>
    );
};

export default TransactionsView;
