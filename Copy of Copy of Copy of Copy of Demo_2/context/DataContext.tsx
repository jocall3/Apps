import React, { createContext, useState, ReactNode, useEffect, useCallback, useMemo } from 'react';
import { GoogleGenAI, Type } from "@google/genai";
import { 
    Transaction, Asset, BudgetCategory, GamificationState, IllusionType, LinkedAccount, 
    QuantumWeaverState, AIPlan, AIQuestion, Subscription, CreditScore, UpcomingBill, SavingsGoal, 
    MarketMover, MarketplaceProduct, FinancialGoal, AIGoalPlan, CryptoAsset, VirtualCard, 
    PaymentOperation, AIInsight, CorporateCard, CorporateTransaction, RewardPoints, Notification, 
    NFTAsset, RewardItem, APIStatus, CreditFactor, CorporateCardControls, PaymentOrder, Invoice, 
    ComplianceCase, FinancialAnomaly, AnomalyStatus, Counterparty, PaymentOrderStatus 
} from '../types';
import { View, WeaverStage } from '../types';
import { 
    MOCK_TRANSACTIONS, MOCK_ASSETS, MOCK_IMPACT_INVESTMENTS, MOCK_BUDGETS, MOCK_SUBSCRIPTIONS, 
    MOCK_CREDIT_SCORE, MOCK_UPCOMING_BILLS, MOCK_SAVINGS_GOALS, MOCK_MARKET_MOVERS, 
    MOCK_FINANCIAL_GOALS, MOCK_CRYPTO_ASSETS, MOCK_PAYMENT_OPERATIONS, MOCK_CORPORATE_CARDS, 
    MOCK_CORPORATE_TRANSACTIONS, MOCK_REWARD_POINTS, MOCK_NOTIFICATIONS, MOCK_REWARD_ITEMS, 
    MOCK_API_STATUS, MOCK_CREDIT_FACTORS, MOCK_PAYMENT_ORDERS, MOCK_INVOICES, MOCK_COMPLIANCE_CASES, 
    MOCK_ANOMALIES, MOCK_COUNTERPARTIES 
} from '../data';

const LEVEL_NAMES = ["Financial Novice", "Budgeting Apprentice", "Savings Specialist", "Investment Adept", "Wealth Master"];
const SCORE_PER_LEVEL = 200;

interface WalletInfo {
    address: string;
    balance: number; // ETH for simplicity
}

interface IDataContext {
  // Personal Finance
  transactions: Transaction[];
  addTransaction: (tx: Transaction) => void;
  assets: Asset[];
  impactInvestments: Asset[];
  budgets: BudgetCategory[];
  addBudget: (budget: Omit<BudgetCategory, 'id' | 'spent' | 'color'>) => void;
  financialGoals: FinancialGoal[];
  addFinancialGoal: (goalData: Omit<FinancialGoal, 'id' | 'plan' | 'currentAmount'>) => void;
  generateGoalPlan: (goalId: string) => Promise<void>;
  subscriptions: Subscription[];
  upcomingBills: UpcomingBill[];
  savingsGoals: SavingsGoal[];
  
  // Gamification & Rewards
  gamification: GamificationState;
  rewardPoints: RewardPoints;
  rewardItems: RewardItem[];
  redeemReward: (item: RewardItem) => boolean;

  // Credit & Health
  creditScore: CreditScore;
  creditFactors: CreditFactor[];
  
  // UI & Personalization
  customBackgroundUrl: string | null;
  setCustomBackgroundUrl: (url: string) => void;
  activeIllusion: IllusionType;
  setActiveIllusion: (illusion: IllusionType) => void;
  
  // AI & Platform
  aiInsights: AIInsight[];
  isInsightsLoading: boolean;
  weaverState: QuantumWeaverState;
  pitchBusinessPlan: (plan: string) => Promise<void>;
  simulateTestPass: () => Promise<void>;
  marketplaceProducts: MarketplaceProduct[];
  fetchMarketplaceProducts: () => Promise<void>;
  isMarketplaceLoading: boolean;
  addProductToTransactions: (product: MarketplaceProduct) => void;

  // Crypto & Web3
  cryptoAssets: CryptoAsset[];
  nftAssets: NFTAsset[];
  mintNFT: (name: string, imageUrl: string) => void;
  paymentOperations: PaymentOperation[];
  walletInfo: WalletInfo | null;
  virtualCard: VirtualCard | null;
  connectWallet: () => void;
  issueCard: () => void;
  buyCrypto: (usdAmount: number, cryptoTicker: string) => void;

  // Corporate Finance
  corporateCards: CorporateCard[];
  corporateTransactions: CorporateTransaction[];
  toggleCorporateCardFreeze: (cardId: string) => void;
  updateCorporateCardControls: (cardId: string, newControls: CorporateCardControls) => void;
  paymentOrders: PaymentOrder[];
  updatePaymentOrderStatus: (id: string, status: PaymentOrderStatus) => void;
  invoices: Invoice[];
  complianceCases: ComplianceCase[];
  financialAnomalies: FinancialAnomaly[];
  updateAnomalyStatus: (id: string, status: AnomalyStatus) => void;
  counterparties: Counterparty[];

  // System & Misc
  impactData: {
    treesPlanted: number;
    progressToNextTree: number;
  };
  linkedAccounts: LinkedAccount[];
  unlinkAccount: (id: string) => void;
  handlePlaidSuccess: (publicToken: string, metadata: any) => void;
  isImportingData: boolean;
  marketMovers: MarketMover[];
  notifications: Notification[];
  markNotificationRead: (id: string) => void;
  apiStatus: APIStatus[];
}

export const DataContext = createContext<IDataContext | undefined>(undefined);

export const DataProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const COST_PER_TREE = 250;

  // --- STATE MANAGEMENT ---
  const [transactions, setTransactions] = useState<Transaction[]>(MOCK_TRANSACTIONS);
  const [assets] = useState<Asset[]>(MOCK_ASSETS);
  const [impactInvestments] = useState<Asset[]>(MOCK_IMPACT_INVESTMENTS);
  const [budgets, setBudgets] = useState<BudgetCategory[]>(MOCK_BUDGETS);
  const [treesPlanted, setTreesPlanted] = useState<number>(12);
  const [spendingForNextTree, setSpendingForNextTree] = useState<number>(170);
  const [gamification, setGamification] = useState<GamificationState>({ score: 450, level: 3, levelName: "Savings Specialist", progress: 25, credits: 225 });
  const [customBackgroundUrl, setCustomBackgroundUrlState] = useState<string | null>(() => localStorage.getItem('customBackgroundUrl'));
  const [activeIllusion, setActiveIllusionState] = useState<IllusionType>(() => (localStorage.getItem('activeIllusion') as IllusionType) || 'none');
  const [linkedAccounts, setLinkedAccounts] = useState<LinkedAccount[]>([]);
  const [weaverState, setWeaverState] = useState<QuantumWeaverState>({ stage: WeaverStage.Pitch, businessPlan: '', feedback: '', questions: [], loanAmount: 0, coachingPlan: null, error: null });
  const [subscriptions] = useState<Subscription[]>(MOCK_SUBSCRIPTIONS);
  const [creditScore] = useState<CreditScore>(MOCK_CREDIT_SCORE);
  const [upcomingBills] = useState<UpcomingBill[]>(MOCK_UPCOMING_BILLS);
  const [savingsGoals, setSavingsGoals] = useState<SavingsGoal[]>(MOCK_SAVINGS_GOALS);
  const [marketMovers] = useState<MarketMover[]>(MOCK_MARKET_MOVERS);
  const [rewardPoints, setRewardPoints] = useState<RewardPoints>(MOCK_REWARD_POINTS);
  const [marketplaceProducts, setMarketplaceProducts] = useState<MarketplaceProduct[]>([]);
  const [isMarketplaceLoading, setIsMarketplaceLoading] = useState(false);
  const [financialGoals, setFinancialGoals] = useState<FinancialGoal[]>(MOCK_FINANCIAL_GOALS);
  const [cryptoAssets, setCryptoAssets] = useState<CryptoAsset[]>(MOCK_CRYPTO_ASSETS);
  const [nftAssets, setNftAssets] = useState<NFTAsset[]>([]);
  const [paymentOperations, setPaymentOperations] = useState<PaymentOperation[]>(MOCK_PAYMENT_OPERATIONS);
  const [walletInfo, setWalletInfo] = useState<WalletInfo | null>(null);
  const [virtualCard, setVirtualCard] = useState<VirtualCard | null>(null);
  const [aiInsights, setAiInsights] = useState<AIInsight[]>([]);
  const [isInsightsLoading, setIsInsightsLoading] = useState(false);
  const [isImportingData, setIsImportingData] = useState(false);
  const [corporateCards, setCorporateCards] = useState<CorporateCard[]>(MOCK_CORPORATE_CARDS);
  const [corporateTransactions] = useState<CorporateTransaction[]>(MOCK_CORPORATE_TRANSACTIONS);
  const [notifications, setNotifications] = useState<Notification[]>(MOCK_NOTIFICATIONS);
  const [rewardItems] = useState<RewardItem[]>(MOCK_REWARD_ITEMS);
  const [apiStatus] = useState<APIStatus[]>(MOCK_API_STATUS);
  const [creditFactors] = useState<CreditFactor[]>(MOCK_CREDIT_FACTORS);
  const [paymentOrders, setPaymentOrders] = useState<PaymentOrder[]>(MOCK_PAYMENT_ORDERS);
  const [invoices] = useState<Invoice[]>(MOCK_INVOICES);
  const [complianceCases] = useState<ComplianceCase[]>(MOCK_COMPLIANCE_CASES);
  const [financialAnomalies, setFinancialAnomalies] = useState<FinancialAnomaly[]>(MOCK_ANOMALIES);
  const [counterparties] = useState<Counterparty[]>(MOCK_COUNTERPARTIES);

  // --- DERIVED STATE & MEMOS ---
  const impactData = useMemo(() => ({
    treesPlanted,
    progressToNextTree: Math.floor((spendingForNextTree / COST_PER_TREE) * 100),
  }), [treesPlanted, spendingForNextTree]);

  // --- CORE FUNCTIONS ---

  const addTransaction = useCallback((tx: Transaction) => {
    setTransactions(prev => [tx, ...prev]);
    if (tx.type === 'expense') {
        setSpendingForNextTree(prev => {
            const newSpending = prev + tx.amount;
            if (newSpending >= COST_PER_TREE) {
                setTreesPlanted(p => p + Math.floor(newSpending / COST_PER_TREE));
                return newSpending % COST_PER_TREE;
            }
            return newSpending;
        });

        const budgetToUpdate = budgets.find(b => b.name.toLowerCase() === tx.category.toLowerCase());
        if (budgetToUpdate) {
            setBudgets(prev => prev.map(b => b.id === budgetToUpdate.id ? { ...b, spent: b.spent + tx.amount } : b));
        }
    }
    updateGamification(tx.type === 'income' ? 20 : 10);
  }, [budgets]);

  const updateGamification = (points: number) => {
    setGamification(prev => {
        const newScore = prev.score + points;
        const newLevel = Math.floor(newScore / SCORE_PER_LEVEL) + 1;
        const newProgress = ((newScore % SCORE_PER_LEVEL) / SCORE_PER_LEVEL) * 100;
        const newLevelName = LEVEL_NAMES[Math.min(newLevel - 1, LEVEL_NAMES.length - 1)];
        const newCredits = prev.credits + (points > 0 ? Math.floor(points / 2) : 0);
        return { score: newScore, level: newLevel, levelName: newLevelName, progress: newProgress, credits: newCredits };
    });
  };

  const handlePlaidSuccess = (publicToken: string, metadata: any) => {
    setIsImportingData(true);
    const newAccount: LinkedAccount = { id: metadata.institution.institution_id, name: metadata.institution.name, mask: metadata.accounts[0].mask };
    if (!linkedAccounts.some(acc => acc.id === newAccount.id)) {
        setLinkedAccounts(prev => [...prev, newAccount]);
    }
    setTimeout(() => {
        const plaidTransactions: Transaction[] = [
            { id: `plaid_${Date.now()}`, type: 'expense', category: 'Shopping', description: `Zara`, amount: 152.34, date: '2024-07-22', carbonFootprint: 10.1 },
            { id: `plaid_${Date.now()+1}`, type: 'expense', category: 'Dining', description: `The Cheesecake Factory`, amount: 85.50, date: '2024-07-21', carbonFootprint: 8.2 },
        ];
        plaidTransactions.forEach(addTransaction);
        updateGamification(100);
        setIsImportingData(false);
    }, 4000);
  };

  // --- AI & PLATFORM FUNCTIONS ---
  const generateDashboardInsights = useCallback(async () => {
      // Logic moved to DashboardView to keep context lighter
  }, [transactions]);
  
  const pitchBusinessPlan = async (plan: string) => {
    // Logic is handled in QuantumWeaverView to demonstrate component-level AI interaction
  };

  const simulateTestPass = async () => {
    // Logic is handled in QuantumWeaverView
  };

  const fetchMarketplaceProducts = useCallback(async () => {
    setIsMarketplaceLoading(true);
    try {
        const ai = new GoogleGenAI({ apiKey: process.env.API_KEY as string });
        const transactionSummary = transactions.slice(0,10).map(t => t.description).join(', ');
        const prompt = `Based on these recent purchases (${transactionSummary}), generate 3 diverse, compelling, and slightly futuristic product recommendations. Provide a short, one-sentence justification for each recommendation from the AI's perspective.`;

        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
            config: {
                responseMimeType: "application/json",
                responseSchema: {
                    type: Type.OBJECT, properties: {
                        products: { type: Type.ARRAY, items: {
                            type: Type.OBJECT, properties: {
                                name: { type: Type.STRING }, price: { type: Type.NUMBER }, category: { type: Type.STRING }, aiJustification: { type: Type.STRING }
                            }
                        }}
                    }
                }
            }
        });
        
        const parsed = JSON.parse(response.text);
        const productsWithIds = parsed.products.map((p: any, i: number) => ({
            ...p,
            id: `prod_${Date.now()}_${i}`,
            imageUrl: `https://source.unsplash.com/random/400x300?${p.name.split(' ').join(',')}`
        }));
        setMarketplaceProducts(productsWithIds);
    } catch (error) {
        console.error("Error fetching marketplace products:", error);
    } finally {
        setIsMarketplaceLoading(false);
    }
  }, [transactions]);

  const addProductToTransactions = (product: MarketplaceProduct) => {
      const tx: Transaction = { id: `mkt_${product.id}`, type: 'expense', category: product.category, description: product.name, amount: product.price, date: new Date().toLocaleDateString('en-CA'), carbonFootprint: 2.5 };
      addTransaction(tx);
  };
  
  // --- GOALS FUNCTIONS ---
  const addFinancialGoal = (goalData: Omit<FinancialGoal, 'id' | 'plan' | 'currentAmount'>) => {
    const newGoal: FinancialGoal = {
        ...goalData,
        id: `goal_${Date.now()}`,
        currentAmount: 0,
        plan: null,
        progressHistory: [{ date: new Date().toISOString().split('T')[0], amount: 0 }],
    };
    setFinancialGoals(prev => [...prev, newGoal]);
  };
  
  const generateGoalPlan = async (goalId: string) => {
    // J.B.O'C III: This is where the magic happens. I don't just ask the AI a question.
    // I provide it with a rich tapestry of context—the user's goal, their income, their spending.
    // I command the AI to return a perfectly structured JSON object. This is not a conversation;
    // it's a precise surgical strike for data. I am a digital neurosurgeon.
    const goal = financialGoals.find(g => g.id === goalId);
    if (!goal) return;

    try {
        const ai = new GoogleGenAI({ apiKey: process.env.API_KEY as string });
        const incomeSummary = transactions.filter(t => t.type === 'income').slice(0, 5).map(t => `${t.amount} on ${t.date}`).join(', ');
        const expenseSummary = transactions.filter(t => t.type === 'expense').slice(0, 10).map(t => `${t.amount} on ${t.description}`).join(', ');

        const prompt = `
            You are a hyper-intelligent financial planning AI named Quantum. A user has a financial goal:
            - Goal: "${goal.name}"
            - Target Amount: $${goal.targetAmount}
            - Target Date: ${goal.targetDate}
            - Current Amount Saved: $${goal.currentAmount}

            Here is a summary of their recent financial activity:
            - Recent Income: ${incomeSummary || 'None specified.'}
            - Recent Expenses: ${expenseSummary || 'None specified.'}

            Based on ALL of this information, create a concise, actionable, and personalized plan.
            The plan must be returned in the specified JSON format.
        `;
        
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
            config: {
                responseMimeType: "application/json",
                responseSchema: {
                    type: Type.OBJECT,
                    properties: {
                        feasibilitySummary: { type: Type.STRING, description: "A brief, encouraging summary of how achievable the goal is." },
                        monthlyContribution: { type: Type.NUMBER, description: "The recommended monthly amount to save." },
                        steps: {
                            type: Type.ARRAY,
                            items: {
                                type: Type.OBJECT,
                                properties: {
                                    title: { type: Type.STRING },
                                    description: { type: Type.STRING },
                                    category: { type: Type.STRING, enum: ['Savings', 'Budgeting', 'Investing', 'Income'] }
                                }
                            }
                        }
                    }
                }
            }
        });

        const newPlan = JSON.parse(response.text) as AIGoalPlan;
        setFinancialGoals(prev => prev.map(g => g.id === goalId ? { ...g, plan: newPlan } : g));
    } catch (error) {
        console.error("J.B.O'C III: The AI has faltered. A rare event. Investigate immediately.", error);
        // In a real app, I'd set an error state here. For now, the console log will suffice.
    }
  };

  // --- CRYPTO & WEB3 FUNCTIONS ---
  const connectWallet = () => setWalletInfo({ address: '0x1a2b...c3d4', balance: 12.5 });
  const issueCard = () => setTimeout(() => setVirtualCard({ cardNumber: '5555 1234 5678 9012', cvv: '123', expiry: '12/28', holderName: 'The Visionary' }), 1500);
  const buyCrypto = (usdAmount: number, cryptoTicker: string) => {
      const ethPrice = 3000;
      const amountBought = usdAmount / ethPrice;
      setCryptoAssets(prev => prev.map(a => a.ticker === 'ETH' ? { ...a, amount: a.amount + amountBought, value: (a.amount + amountBought) * ethPrice } : a));
      addTransaction({ id: `crypto_buy_${Date.now()}`, type: 'expense', category: 'Investments', description: `Buy ${cryptoTicker}`, amount: usdAmount, date: new Date().toLocaleDateString('en-CA') });
  };
  const mintNFT = (name: string, imageUrl: string) => setNftAssets(prev => [...prev, { id: `nft_${Date.now()}`, name, imageUrl, contractAddress: `0x...${Math.random().toString(16).substr(2, 4)}` }]);
  
  // --- CORPORATE FINANCE FUNCTIONS ---
  const toggleCorporateCardFreeze = (cardId: string) => setCorporateCards(prev => prev.map(c => c.id === cardId ? { ...c, frozen: !c.frozen } : c));
  const updateCorporateCardControls = (cardId: string, newControls: CorporateCardControls) => setCorporateCards(prev => prev.map(c => c.id === cardId ? { ...c, controls: newControls } : c));
  const updatePaymentOrderStatus = (id: string, status: PaymentOrderStatus) => setPaymentOrders(prev => prev.map(p => p.id === id ? { ...p, status } : p));
  const updateAnomalyStatus = (id: string, status: AnomalyStatus) => setFinancialAnomalies(prev => prev.map(a => a.id === id ? { ...a, status } : a));

  // --- MISC FUNCTIONS ---
  const setCustomBackgroundUrl = (url: string) => {
      localStorage.setItem('customBackgroundUrl', url);
      setCustomBackgroundUrlState(url);
      localStorage.setItem('activeIllusion', 'none');
      setActiveIllusionState('none');
  };
  const setActiveIllusion = (illusion: IllusionType) => {
    localStorage.setItem('activeIllusion', illusion);
    setActiveIllusionState(illusion);
    if (illusion !== 'none') {
      localStorage.removeItem('customBackgroundUrl');
      setCustomBackgroundUrlState(null);
    }
  };
  const unlinkAccount = (id: string) => setLinkedAccounts(prev => prev.filter(acc => acc.id !== id));
  const markNotificationRead = (id: string) => setNotifications(prev => prev.map(n => n.id === id ? { ...n, read: true } : n));
  const addBudget = (budget: Omit<BudgetCategory, 'id' | 'spent' | 'color'>) => {
    const newBudget: BudgetCategory = { ...budget, id: `budget_${Date.now()}`, spent: 0, color: `#${Math.floor(Math.random()*16777215).toString(16)}` };
    setBudgets(prev => [...prev, newBudget]);
  };
  const redeemReward = (item: RewardItem) => {
    if (rewardPoints.balance >= item.cost) {
        setRewardPoints(prev => ({ ...prev, balance: prev.balance - item.cost, lastRedeemed: item.cost }));
        return true;
    }
    return false;
  };
  
  const value = {
      transactions, addTransaction, assets, impactInvestments, budgets, addBudget, gamification, 
      impactData, customBackgroundUrl, setCustomBackgroundUrl, activeIllusion, setActiveIllusion, 
      linkedAccounts, unlinkAccount, handlePlaidSuccess, isImportingData, weaverState, pitchBusinessPlan, 
      simulateTestPass, subscriptions, creditScore, upcomingBills, savingsGoals, marketMovers, 
      marketplaceProducts, fetchMarketplaceProducts, isMarketplaceLoading, addProductToTransactions, 
      financialGoals, addFinancialGoal, generateGoalPlan, cryptoAssets, paymentOperations, walletInfo, 
      virtualCard, connectWallet, issueCard, buyCrypto, aiInsights, isInsightsLoading, corporateCards, 
      corporateTransactions, toggleCorporateCardFreeze, updateCorporateCardControls, rewardPoints, 
      notifications, markNotificationRead, nftAssets, mintNFT, rewardItems, redeemReward, 
      apiStatus, creditFactors, paymentOrders, updatePaymentOrderStatus, invoices, complianceCases, 
      financialAnomalies, updateAnomalyStatus, counterparties
  };

  return <DataContext.Provider value={value as IDataContext}>{children}</DataContext.Provider>;
};