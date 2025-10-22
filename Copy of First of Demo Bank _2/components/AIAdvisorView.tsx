import React, { useState, useEffect, useRef, useContext, useCallback, createContext, useMemo } from 'react';
import { GoogleGenAI, Chat, FunctionDeclaration, Type } from "@google/genai";
import { DataContext } from '../context/DataContext';
import { View, Transaction, FinancialGoal as IFinancialGoal } from '../types';
import Card from './Card';

import { Chart } from 'react-chartjs-2';
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend, ArcElement, LineElement, PointElement } from 'chart.js';
ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend, ArcElement, LineElement, PointElement);

// ================================================================================================
// TYPE DEFINITIONS
// ================================================================================================

export type Message = {
    id: string;
    role: 'user' | 'model' | 'system';
    parts: { text: string }[];
    timestamp: Date;
    toolCalls?: ToolCall[];
    toolResponses?: ToolResponse[];
    sentiment?: 'positive' | 'neutral' | 'negative';
    confidenceScore?: number;
    isProactive?: boolean;
    chartData?: ChartDataType;
    tableData?: TableDataType;
    actionSuggestions?: ActionSuggestion[];
    voiceAudioUrl?: string;
    imageContent?: string;
    feedback?: 'like' | 'dislike' | null;
};

export type ToolCall = {
    toolName: string;
    args: Record<string, any>;
};

export type ToolResponse = {
    toolName: string;
    response: any;
    success: boolean;
    timestamp: Date;
};

export type ChartDataType = {
    type: 'bar' | 'line' | 'asymmetric-bar' | 'pie';
    data: any;
    options?: any;
    title?: string;
    description?: string;
};

export type TableDataType = {
    headers: string[];
    rows: (string | number | React.ReactNode)[][];
    title?: string;
    description?: string;
    sortable?: boolean;
    filterable?: boolean;
};

export type ActionSuggestion = {
    id: string;
    text: string;
    actionType: 'link' | 'apiCall' | 'triggerUI' | 'deepDive';
    payload?: Record<string, any>;
    requiresConfirmation?: boolean;
};

export type UserProfile = {
    userId: string;
    name: string;
    email: string;
    riskTolerance: 'low' | 'medium' | 'high' | 'aggressive';
    financialGoals: IFinancialGoal[];
    investmentPreferences: {
        sectors: string[];
        ethicalFactors: string[];
        horizon: 'short' | 'medium' | 'long';
    };
    spendingHabits: {
        categoryBudgets: Record<string, number>;
        averageMonthlySpend: number;
    };
    incomeSources: { type: string; amount: number; frequency: string }[];
    debtSummary: { type: string; amount: number; interestRate: number; minPayment: number }[];
    creditScore?: number;
};

export type AISettings = {
    personaName: string;
    verbosityLevel: 'concise' | 'balanced' | 'verbose';
    proactiveLevel: 'minimal' | 'suggestive' | 'action-oriented';
    responseTone: 'professional' | 'friendly' | 'formal' | 'empathetic';
    learningRate: number;
    preferredLanguage: string;
    dataRetentionPolicy: 'default' | 'enhanced_privacy' | 'extended_history';
    accessibilityMode: {
        fontSize: 'small' | 'medium' | 'large';
        highContrast: boolean;
        speechRate: number;
    };
};

// ================================================================================================
// CONSTANTS & CONFIGURATION
// ================================================================================================

const examplePrompts = {
    [View.Dashboard]: ["Summarize my financial health.", "Are there any anomalies I should be aware of?", "Project my balance for the next 6 months."],
    [View.Transactions]: ["Find all my transactions over $100.", "What was my biggest expense last month?", "Categorize my recent spending."],
    [View.Budgets]: ["How am I doing on my budgets?", "Suggest a new budget for 'Entertainment'.", "Where can I cut back on spending?"],
    [View.Investments]: ["What's the performance of my stock portfolio?", "Explain ESG investing to me.", "Simulate my portfolio growth with an extra $200/month."],
    DEFAULT: ["What's my total balance?", "Help me create a savings goal.", "Explain how my credit score is calculated."]
};

const dynamicExamplePrompts = (previousView: View | null, userProfile: UserProfile | null) => {
    const basePrompts = examplePrompts[previousView || 'DEFAULT'] || examplePrompts.DEFAULT;
    const personalizedPrompts: string[] = [];

    if (userProfile) {
        if (userProfile.financialGoals.length > 0) {
            const firstGoal = userProfile.financialGoals[0];
            personalizedPrompts.push(`How am I progressing on my goal: "${firstGoal.name}"?`);
            if (firstGoal.status === 'at-risk') {
                personalizedPrompts.push(`What strategies can help me get back on track with my ${firstGoal.name} goal?`);
            }
        }
    }
    return [...new Set([...basePrompts, ...personalizedPrompts])].slice(0, 3);
};

export const AI_TOOLS: Record<string, FunctionDeclaration> = {
    GET_TRANSACTIONS: {
        name: "getTransactions",
        description: "Retrieves user's financial transactions based on filters like date range, category, amount.",
        parameters: { type: Type.OBJECT, properties: { startDate: { type: Type.STRING }, endDate: { type: Type.STRING }, category: { type: Type.STRING }, minAmount: { type: Type.NUMBER } } }
    },
    GET_ACCOUNT_BALANCES: {
        name: "getAccountBalances",
        description: "Fetches current balances for all user accounts to determine total balance.",
        parameters: { type: Type.OBJECT, properties: {} }
    },
    GET_BUDGET_PROGRESS: {
        name: "getBudgetProgress",
        description: "Reports on the user's progress against specific budgets or all budgets.",
        parameters: { type: Type.OBJECT, properties: { budgetName: { type: Type.STRING } } }
    },
};

const generateSystemInstruction = (settings: AISettings, userProfile: UserProfile | null): string => {
    let instruction = `You are ${settings.personaName}, an advanced AI financial advisor for Demo Bank. Your persona is ${settings.responseTone} and ${settings.verbosityLevel}. Your primary goal is to empower users with financial intelligence by using the tools provided to answer their questions about their financial data.`;
    if (userProfile) {
        instruction += `\n\nUser Context: Name: ${userProfile.name}, Risk Tolerance: ${userProfile.riskTolerance}.`;
    }
    return instruction;
};


// ================================================================================================
// HOOKS
// ================================================================================================

export const useAIProcessor = () => {
    const { transactions, assets, budgets } = useContext(DataContext)!;

    const executeTool = useCallback(async (toolCall: ToolCall): Promise<ToolResponse> => {
        const { toolName, args } = toolCall;
        console.log(`Executing tool: ${toolName} with args:`, args);

        try {
            let result: any;
            let success = true;

            switch (toolName) {
                case 'getTransactions':
                    result = transactions?.filter(t => {
                        const date = new Date(t.date);
                        const startDate = args.startDate ? new Date(args.startDate) : null;
                        const endDate = args.endDate ? new Date(args.endDate) : null;
                        return (!startDate || date >= startDate) &&
                            (!endDate || date <= endDate) &&
                            (!args.category || t.category === args.category) &&
                            (!args.minAmount || t.amount >= args.minAmount);
                    }) || [];
                    break;
                case 'getAccountBalances': {
                    const sortedTx = [...(transactions || [])].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
                    let runningBalance = 5000;
                    for (const tx of sortedTx) {
                        runningBalance += tx.type === 'income' ? tx.amount : -tx.amount;
                    }

                    const assetValue = (assets || []).reduce((sum, asset) => sum + asset.value, 0);
                    const totalBalance = runningBalance + assetValue;
                    
                    result = { 
                        totalBalance: totalBalance.toFixed(2),
                        breakdown: [
                            { name: 'Cash & Liquid Assets', value: runningBalance.toFixed(2) },
                            { name: 'Investments & Other Assets', value: assetValue.toFixed(2) }
                        ]
                    };
                    break;
                }
                case 'getBudgetProgress':
                    result = budgets?.find(b => b.name === args.budgetName) || budgets;
                    break;
                default:
                    success = false;
                    result = { error: `Tool "${toolName}" not found or not implemented.` };
            }
            return { toolName, response: result, success, timestamp: new Date() };
        } catch (error) {
            console.error(`Error executing tool ${toolName}:`, error);
            return { toolName, response: { error: (error as Error).message }, success: false, timestamp: new Date() };
        }
    }, [transactions, assets, budgets]);

    const processMessage = useCallback(async (
        chatInstance: Chat,
        messageText: string,
        existingMessages: Message[]
    ): Promise<Message> => {
        try {
            const tools = [{ functionDeclarations: Object.values(AI_TOOLS) }];

            let response = await chatInstance.sendMessage({
                message: messageText,
                tools: tools
            });
            
            const functionCalls = response.functionCalls;

            if (!functionCalls || functionCalls.length === 0) {
                return {
                    id: `msg-${Date.now()}`,
                    role: 'model',
                    parts: [{ text: response.text || "I'm not sure how to respond to that." }],
                    timestamp: new Date(),
                    confidenceScore: 0.9,
                };
            }

            const detectedToolCalls: ToolCall[] = functionCalls.map(fc => ({ toolName: fc.name, args: fc.args }));
            const toolResponses: ToolResponse[] = [];
            const functionCallResults = [];

            for (const call of detectedToolCalls) {
                const toolResp = await executeTool(call);
                toolResponses.push(toolResp);
            }
            
            for(let i = 0; i < functionCalls.length; i++) {
                functionCallResults.push({
                    id: functionCalls[i].id,
                    name: toolResponses[i].toolName,
                    response: toolResponses[i].response
                });
            }

            response = await chatInstance.sendMessage({
                toolResponses: functionCallResults
            });

            const modelResponseText = response.text || '';
            
            const modelMessage: Message = {
                id: `msg-${Date.now()}`,
                role: 'model',
                parts: [{ text: modelResponseText }],
                timestamp: new Date(),
                toolCalls: detectedToolCalls,
                toolResponses: toolResponses,
                confidenceScore: 0.95,
            };

            return modelMessage;

        } catch (error) {
            console.error("AI Advisor Processing Error:", error);
            return {
                id: `err-${Date.now()}`,
                role: 'model',
                parts: [{ text: "I apologize, but I've encountered a system error while processing your request. Please try rephrasing." }],
                timestamp: new Date(),
                confidenceScore: 0.1
            };
        }
    }, [executeTool]);

    return { processMessage };
};


// ================================================================================================
// MAIN COMPONENT
// ================================================================================================
const AIAdvisorView: React.FC<{ previousView: View | null }> = ({ previousView }) => {
    const { processMessage } = useAIProcessor();
    const [messages, setMessages] = useState<Message[]>([]);
    const [input, setInput] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const chatRef = useRef<Chat | null>(null);
    const messagesEndRef = useRef<HTMLDivElement>(null);
    const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
    const [aiSettings, setAiSettings] = useState<AISettings>({
        personaName: 'Quantum',
        verbosityLevel: 'balanced',
        proactiveLevel: 'suggestive',
        responseTone: 'professional',
        learningRate: 0.7,
        preferredLanguage: 'en',
        dataRetentionPolicy: 'default',
        accessibilityMode: { fontSize: 'medium', highContrast: false, speechRate: 1 }
    });

    useEffect(() => {
        setUserProfile({
            userId: 'visionary-001', name: 'The Visionary', email: 'visionary@demobank.com', riskTolerance: 'medium',
            financialGoals: [], investmentPreferences: { sectors: [], ethicalFactors: [], horizon: 'long' },
            spendingHabits: { categoryBudgets: {}, averageMonthlySpend: 0 },
            incomeSources: [], debtSummary: []
        });
    }, []);

    const systemInstruction = useMemo(() => generateSystemInstruction(aiSettings, userProfile), [aiSettings, userProfile]);

    useEffect(() => {
        const initializeChat = () => {
            try {
                const ai = new GoogleGenAI({ apiKey: process.env.API_KEY as string });
                chatRef.current = ai.chats.create({
                    model: 'gemini-2.5-flash',
                    config: { systemInstruction },
                });
                 if (messages.length === 0) {
                    setMessages([{
                        id: `system-${Date.now()}`,
                        role: 'model',
                        parts: [{ text: "Hello! I'm Quantum, your AI financial advisor. How can I help you analyze your finances today?" }],
                        timestamp: new Date()
                    }]);
                }
            } catch (error) {
                console.error("Failed to initialize chat:", error);
            }
        };
        initializeChat();
    }, [systemInstruction]);

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }, [messages]);

    const handleSendMessage = async (messageText: string) => {
        if (!messageText.trim() || !chatRef.current) return;
        setIsLoading(true);
        const userMessage: Message = { id: `user-${Date.now()}`, role: 'user', parts: [{ text: messageText }], timestamp: new Date() };
        const currentMessages = [...messages, userMessage];
        setMessages(currentMessages);
        setInput('');

        try {
            const aiResponse = await processMessage(chatRef.current, messageText, currentMessages);
            setMessages(prev => [...prev, aiResponse]);
        } catch (error) {
            console.error("AI Advisor Error:", error);
            const errorMessage: Message = { id: `err-${Date.now()}`, role: 'model', parts: [{ text: "Sorry, I encountered an error." }], timestamp: new Date() };
            setMessages(prev => [...prev, errorMessage]);
        } finally {
            setIsLoading(false);
        }
    };

    const prompts = dynamicExamplePrompts(previousView, userProfile);

    return (
        <div className="h-full flex flex-col">
            <h2 className="text-3xl font-bold text-white tracking-wider mb-6">AI Advisor (Quantum)</h2>
            <Card className="flex-grow flex flex-col" padding="none">
                <div className="flex-grow p-6 space-y-4 overflow-y-auto custom-scrollbar">
                    {messages.map((msg) => (
                        <div key={msg.id} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                            <div className={`max-w-xl p-3 rounded-lg shadow-md ${msg.role === 'user' ? 'bg-cyan-600 text-white' : 'bg-gray-700 text-gray-200'}`}>
                                {msg.parts.map((part, i) => <p key={i}>{part.text}</p>)}
                            </div>
                        </div>
                    ))}
                     {isLoading && (
                        <div className="flex justify-start">
                            <div className="max-w-lg p-3 rounded-lg shadow-md bg-gray-700 text-gray-200">
                                <div className="w-6 h-6 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                            </div>
                        </div>
                    )}
                    <div ref={messagesEndRef} />
                </div>
                {messages.length <= 1 && (
                    <div className="text-center p-6 text-gray-400 border-t border-gray-700/60">
                        <p className="mb-4">Since you just came from the <strong className="text-cyan-300">{previousView || 'Dashboard'}</strong>, you could ask:</p>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
                            {prompts.map((p, index) => (
                                <button key={index} onClick={() => handleSendMessage(p)} className="p-3 bg-gray-700/50 hover:bg-gray-700 rounded-lg text-sm text-cyan-200 transition-colors text-left">"{p}"</button>
                            ))}
                        </div>
                    </div>
                )}
                <div className="p-4 border-t border-gray-700/60 bg-gray-800/50 rounded-b-xl">
                    <form onSubmit={(e) => { e.preventDefault(); handleSendMessage(input); }} className="flex items-center gap-2">
                        <input type="text" value={input} onChange={(e) => setInput(e.target.value)} placeholder="Ask Quantum anything..." className="flex-grow bg-gray-700/50 border border-gray-600 rounded-lg px-4 py-2 text-white focus:outline-none focus:ring-2 focus:ring-cyan-500" disabled={isLoading} />
                        <button type="submit" className="px-4 py-2 bg-cyan-600 hover:bg-cyan-700 text-white font-semibold rounded-lg disabled:opacity-50 flex items-center justify-center w-24" disabled={isLoading || !input.trim()}>
                            {isLoading ? <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div> : 'Send'}
                        </button>
                    </form>
                </div>
            </Card>
        </div>
    );
};

export default AIAdvisorView;
