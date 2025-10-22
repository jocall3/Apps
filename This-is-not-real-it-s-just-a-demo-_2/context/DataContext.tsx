import React, { createContext, useState, ReactNode, useEffect, useCallback, useRef } from 'react';
// FIX: The import for GoogleGenAI was incorrect. The new SDK uses "@google/genai".
import { GoogleGenAI, Type } from "@google/genai";
import type { Transaction, Asset, BudgetCategory, GamificationState, IllusionType, LinkedAccount, QuantumWeaverState, Subscription, CreditScore, UpcomingBill, SavingsGoal, MarketMover, MarketplaceProduct, FinancialGoal, AIGoalPlan, CryptoAsset, VirtualCard, PaymentOperation, AIInsight, CorporateCard, CorporateTransaction, RewardPoints, Notification, NFTAsset, RewardItem, APIStatus, CreditFactor, CorporateCardControls, PaymentOrder, Invoice, ComplianceCase, FinancialAnomaly, AnomalyStatus, User, Post, LendingPoolStats, AppIntegration, Counterparty, BiometricData, ExternalAccount, VirtualAccount, ToastNotification, LoginAttempt, AIAgent, SynapticVault, PostContent, EcosystemKPIs, SimulationEvent, Comment, Business, ComplianceRule } from '../types';
import { View, WeaverStage } from '../types';
import { MOCK_TRANSACTIONS, MOCK_ASSETS, MOCK_IMPACT_INVESTMENTS, MOCK_BUDGETS, MOCK_SUBSCRIPTIONS, MOCK_CREDIT_SCORE, MOCK_UPCOMING_BILLS, MOCK_SAVINGS_GOALS, MOCK_MARKET_MOVERS, MOCK_FINANCIAL_GOALS, MOCK_CRYPTO_ASSETS, MOCK_PAYMENT_OPERATIONS, MOCK_CORPORATE_CARDS, MOCK_CORPORATE_TRANSACTIONS, MOCK_REWARD_POINTS, MOCK_NOTIFICATIONS, MOCK_REWARD_ITEMS, MOCK_API_STATUS, MOCK_CREDIT_FACTORS, MOCK_PAYMENT_ORDERS, MOCK_INVOICES, MOCK_COMPLIANCE_CASES, MOCK_ANOMALIES, MOCK_USERS, MOCK_POSTS, MOCK_LENDING_POOL, MOCK_APP_INTEGRATIONS, MOCK_COUNTERPARTIES, MOCK_BIOMETRIC_DATA, MOCK_LOGIN_ATTEMPTS, MOCK_AI_AGENTS, MOCK_SYNAPTIC_VAULTS, MOCK_COMPLIANCE_RULES } from '../data/mockData';

const LEVEL_NAMES = ["Financial Novice", "Budgeting Apprentice", "Savings Specialist", "Investment Adept", "Wealth Master"];
const SCORE_PER_LEVEL = 200;

interface WalletInfo {
    address: string;
    balance: number; // ETH for simplicity
}

interface IDataContext {
  transactions: Transaction[];
  assets: Asset[];
  impactInvestments: Asset[];
  budgets: BudgetCategory[];
  addBudget: (budget: Omit<BudgetCategory, 'id' | 'spent' | 'color'>) => void;
  gamification: GamificationState;
  impactData: {
    treesPlanted: number;
    spendingForNextTree: number;
    progressToNextTree: number;
  };
  customBackgroundUrl: string | null;
  setCustomBackgroundUrl: (url: string) => void;
  addTransaction: (tx: Transaction) => void;
  activeIllusion: IllusionType;
  setActiveIllusion: (illusion: IllusionType) => void;
  linkedAccounts: LinkedAccount[];
  unlinkAccount: (id: string) => void;
  handlePlaidSuccess: (publicToken: string, metadata: any) => void;
  weaverState: QuantumWeaverState;
  pitchBusinessPlan: (plan: string) => Promise<void>;
  simulateTestPass: () => Promise<void>;
  subscriptions: Subscription[];
  creditScore: CreditScore;
  upcomingBills: UpcomingBill[];
  savingsGoals: SavingsGoal[];
  marketMovers: MarketMover[];
  marketplaceProducts: MarketplaceProduct[];
  fetchMarketplaceProducts: () => Promise<void>;
  isMarketplaceLoading: boolean;
  addProductToTransactions: (product: MarketplaceProduct) => void;
  financialGoals: FinancialGoal[];
  addFinancialGoal: (goalData: Omit<FinancialGoal, 'id' | 'plan' | 'currentAmount'>) => void;
  contributeToGoal: (goalId: string, amount: number) => void;
  generateGoalPlan: (goalId: string) => Promise<void>;
  cryptoAssets: CryptoAsset[];
  paymentOperations: PaymentOperation[];
  walletInfo: WalletInfo | null;
  virtualCard: VirtualCard | null;
  connectWallet: () => void;
  issueCard: () => void;
  buyCrypto: (usdAmount: number, cryptoTicker: string) => void;
  aiInsights: AIInsight[];
  isInsightsLoading: boolean;
  corporateCards: CorporateCard[];
  corporateTransactions: CorporateTransaction[];
  toggleCorporateCardFreeze: (cardId: string) => void;
  updateCorporateCard: (cardId: string, newControls: CorporateCardControls, newFrozenState: boolean) => void;
  rewardPoints: RewardPoints;
  notifications: Notification[];
  markNotificationRead: (id: string) => void;
  isImportingData: boolean;
  nftAssets: NFTAsset[];
  mintNFT: (name: string, imageUrl: string) => void;
  mintToken: (name: string, ticker: string, amount: number) => void;
  initiatePayment: (details: Omit<PaymentOperation, 'id' | 'status' | 'date'>) => void;
  rewardItems: RewardItem[];
  redeemReward: (item: RewardItem) => boolean;
  apiStatus: APIStatus[];
  creditFactors: CreditFactor[];
  paymentOrders: PaymentOrder[];
  invoices: Invoice[];
  addInvoice: (invoiceData: Omit<Invoice, 'id'|'invoiceNumber'|'status'>) => void;
  complianceCases: ComplianceCase[];
  // FIX: Add missing complianceRules property to the interface.
  complianceRules: ComplianceRule[];
  financialAnomalies: FinancialAnomaly[];
  updateAnomalyStatus: (id: string, status: AnomalyStatus) => void;
  // New Social & P2P types
  users: User[];
  posts: Post[];
  createPost: (text: string) => void;
  lendingPool: LendingPoolStats;
  // New Corporate Suite types
  appIntegrations: AppIntegration[];
  counterparties: Counterparty[];
  createCounterparty: (name: string, type: 'business' | 'individual') => void;
  addExternalAccountToCounterparty: (counterpartyId: string, accountData: Omit<ExternalAccount, 'id'>) => void;
  createVirtualAccountForCounterparty: (counterpartyId: string, accountName: string) => void;
  // FIX: The type for `biometricData` was incorrect. It should be an array `BiometricData[]` to match the state variable.
  biometricData: BiometricData[];
  enableBiometricLock: (cardId: string) => void;
  // New Feedback system
  toastNotifications: ToastNotification[];
  // New Activated Features
  approvePaymentOrder: (orderId: string) => void;
  denyPaymentOrder: (orderId: string) => void;
  sendCashAppPayment: (cashtag: string, amount: number) => void;
  // New Control Center & AI Network state
  loginAttempts: LoginAttempt[];
  aiAgents: AIAgent[];
  synapticVaults: SynapticVault[];
  createSynapticVault: (collaboratorId: string) => void;
  // FIX: Added missing function definition to the interface.
  createPaymentOrder: (orderData: Omit<PaymentOrder, 'id' | 'status' | 'date'>) => void;
  mintPostAsNFT: (postId: string) => void;
  // Simulation Engine
  ecosystemKPIs: EcosystemKPIs;
  simulationEvents: SimulationEvent[];
  isSimulationRunning: boolean;
  toggleSimulation: () => void;
  advanceTime: (days: number) => void;
  // New Social Ecosystem functions
  likePost: (postId: string) => void;
  addComment: (postId: string, text: string) => void;
  simulateAiPost: () => Promise<void>;
  // FIX: Add missing generateBusiness property to the interface.
  generateBusiness: (concept: string) => Promise<{ business: Business, ceo: User }>;
}

export const DataContext = createContext<IDataContext | undefined>(undefined);

// FIX: Added a return statement with the provider to satisfy the React.FC type. The component was implicitly returning void.
export const DataProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const COST_PER_TREE = 250;

  const [transactions, setTransactions] = useState<Transaction[]>(MOCK_TRANSACTIONS);
  const [assets] = useState<Asset[]>(MOCK_ASSETS);
  const [impactInvestments] = useState<Asset[]>(MOCK_IMPACT_INVESTMENTS);
  const [budgets, setBudgets] = useState<BudgetCategory[]>(MOCK_BUDGETS);
  const [treesPlanted, setTreesPlanted] = useState<number>(12);
  const [spendingForNextTree, setSpendingForNextTree] = useState<number>(170);
  const [gamification, setGamification] = useState<GamificationState>({
      score: 450,
      level: 3,
      levelName: "Savings Specialist",
      progress: 25,
      credits: 225,
  });
  const [customBackgroundUrl, setCustomBackgroundUrlState] = useState<string | null>(() => {
      return localStorage.getItem('customBackgroundUrl');
  });
  const [activeIllusion, setActiveIllusionState] = useState<IllusionType>(
    () => (localStorage.getItem('activeIllusion') as IllusionType) || 'none'
  );
  const [linkedAccounts, setLinkedAccounts] = useState<LinkedAccount[]>([]);
  const [weaverState, setWeaverState] = useState<QuantumWeaverState>({
    stage: WeaverStage.Pitch,
    businessPlan: '',
    feedback: '',
    questions: [],
    loanAmount: 0,
    coachingPlan: null,
    error: null,
  });

  // State for new dashboard widgets
  const [subscriptions] = useState<Subscription[]>(MOCK_SUBSCRIPTIONS);
  const [creditScore] = useState<CreditScore>(MOCK_CREDIT_SCORE);
  const [upcomingBills] = useState<UpcomingBill[]>(MOCK_UPCOMING_BILLS);
  const [savingsGoals, setSavingsGoals] = useState<SavingsGoal[]>(MOCK_SAVINGS_GOALS);
  const [marketMovers] = useState<MarketMover[]>(MOCK_MARKET_MOVERS);
  const [marketplaceProducts, setMarketplaceProducts] = useState<MarketplaceProduct[]>([]);
  const [isMarketplaceLoading, setIsMarketplaceLoading] = useState(false);
  const [financialGoals, setFinancialGoals] = useState<FinancialGoal[]>(MOCK_FINANCIAL_GOALS);
  const [cryptoAssets, setCryptoAssets] = useState<CryptoAsset[]>(MOCK_CRYPTO_ASSETS);
  const [paymentOperations, setPaymentOperations] = useState<PaymentOperation[]>(MOCK_PAYMENT_OPERATIONS);
  const [walletInfo, setWalletInfo] = useState<WalletInfo | null>(null);
  const [virtualCard, setVirtualCard] = useState<VirtualCard | null>(null);
  const [aiInsights, setAiInsights] = useState<AIInsight[]>([]);
  const [isInsightsLoading, setIsInsightsLoading] = useState(false);
  const [corporateCards, setCorporateCards] = useState<CorporateCard[]>(MOCK_CORPORATE_CARDS);
  const [corporateTransactions, setCorporateTransactions] = useState<CorporateTransaction[]>(MOCK_CORPORATE_TRANSACTIONS);
  const [rewardPoints, setRewardPoints] = useState<RewardPoints>(MOCK_REWARD_POINTS);
  const [notifications, setNotifications] = useState<Notification[]>(MOCK_NOTIFICATIONS);
  const [isImportingData, setIsImportingData] = useState(true);
  const [nftAssets, setNftAssets] = useState<NFTAsset[]>([]);
  const [rewardItems] = useState<RewardItem[]>(MOCK_REWARD_ITEMS);
  const [apiStatus] = useState<APIStatus[]>(MOCK_API_STATUS);
  const [creditFactors] = useState<CreditFactor[]>(MOCK_CREDIT_FACTORS);

  // New state for corporate suite
  const [paymentOrders, setPaymentOrders] = useState<PaymentOrder[]>(MOCK_PAYMENT_ORDERS);
  const [invoices, setInvoices] = useState<Invoice[]>(MOCK_INVOICES);
  const [complianceCases, setComplianceCases] = useState<ComplianceCase[]>(MOCK_COMPLIANCE_CASES);
  const [complianceRules] = useState<ComplianceRule[]>(MOCK_COMPLIANCE_RULES);
  const [financialAnomalies, setFinancialAnomalies] = useState<FinancialAnomaly[]>(MOCK_ANOMALIES);

  // New state for social ecosystem
  const [users, setUsers] = useState<User[]>(MOCK_USERS);
  const [posts, setPosts] = useState<Post[]>(MOCK_POSTS);
  const [lendingPool, setLendingPool] = useState<LendingPoolStats>(MOCK_LENDING_POOL);

  // New state for corporate integrations
  const [appIntegrations, setAppIntegrations] = useState<AppIntegration[]>(MOCK_APP_INTEGRATIONS);
  const [counterparties, setCounterparties] = useState<Counterparty[]>(MOCK_COUNTERPARTIES);
  // FIX: Initialize the biometricData state with the mock data to ensure it's available in the context.
  const [biometricData, setBiometricData] = useState<BiometricData[]>(MOCK_BIOMETRIC_DATA);

  // Toast notifications
  const [toastNotifications, setToastNotifications] = useState<ToastNotification[]>([]);
  const toastIdCounter = useRef(0);

  // New State for Control Center & AI Network
  const [loginAttempts] = useState<LoginAttempt[]>(MOCK_LOGIN_ATTEMPTS);
  const [aiAgents] = useState<AIAgent[]>(MOCK_AI_AGENTS);
  const [synapticVaults, setSynapticVaults] = useState<SynapticVault[]>(MOCK_SYNAPTIC_VAULTS);

  // New State for Simulation Engine
  const [ecosystemKPIs, setEcosystemKPIs] = useState<EcosystemKPIs>({
      currentDate: '2024-07-23',
      totalEcosystemValue: users.reduce((sum, u) => sum + u.netWorth, 0),
      totalTransactions: transactions.length + corporateTransactions.length,
      communityPoolCapital: lendingPool.totalCapital,
      activeUsers: users.length,
  });
  const [simulationEvents, setSimulationEvents] = useState<SimulationEvent[]>([]);
  const [isSimulationRunning, setIsSimulationRunning] = useState(false);


  const showToast = (message: string, type: 'success' | 'error' = 'success') => {
    const id = toastIdCounter.current++;
    setToastNotifications(prev => [...prev, { id, message, type }]);
    setTimeout(() => {
        setToastNotifications(prev => prev.filter(n => n.id !== id));
    }, 5000);
  };
  
  const updateGamification = useCallback((scoreChange: number) => {
      setGamification(prev => {
          const newScore = prev.score + scoreChange;
          const newLevel = Math.floor(newScore / SCORE_PER_LEVEL) + 1;
          const newProgress = ((newScore % SCORE_PER_LEVEL) / SCORE_PER_LEVEL) * 100;
          return {
              ...prev,
              score: newScore,
              level: newLevel,
              levelName: LEVEL_NAMES[Math.min(newLevel -1, LEVEL_NAMES.length - 1)],
              progress: newProgress,
              credits: prev.credits + scoreChange,
          };
      });
  }, []);

  const addTransaction = useCallback((tx: Transaction) => {
    setTransactions(prev => [tx, ...prev]);
    if(tx.type === 'expense'){
      setSpendingForNextTree(prev => {
        const newTotal = prev + tx.amount;
        if(newTotal >= COST_PER_TREE){
          setTreesPlanted(p => p + 1);
          showToast("You've planted a new tree with your spending!", 'success');
          return newTotal - COST_PER_TREE;
        }
        return newTotal;
      });
      // Update budget
      setBudgets(prevBudgets => prevBudgets.map(b => {
        if(b.name.toLowerCase() === tx.category.toLowerCase()){
          return { ...b, spent: b.spent + tx.amount };
        }
        return b;
      }));
      updateGamification(5); // 5 points for any expense
    } else {
      updateGamification(10); // 10 points for income
    }
  }, [updateGamification]);

  const addBudget = (budgetData: Omit<BudgetCategory, 'id'|'spent'|'color'>) => {
      const newBudget: BudgetCategory = {
          id: budgetData.name.toLowerCase().replace(' ', '-'),
          ...budgetData,
          spent: 0,
          color: `#${Math.floor(Math.random()*16777215).toString(16)}`
      };
      setBudgets(prev => [...prev, newBudget]);
  };

  const setCustomBackgroundUrl = (url: string) => {
    localStorage.setItem('customBackgroundUrl', url);
    setCustomBackgroundUrlState(url);
    setActiveIllusion('none'); // Disable illusion when setting a background
  };
  
  const setActiveIllusion = (illusion: IllusionType) => {
      localStorage.setItem('activeIllusion', illusion);
      setActiveIllusionState(illusion);
      if (illusion !== 'none') {
          setCustomBackgroundUrl(null);
          localStorage.removeItem('customBackgroundUrl');
      }
  };

  const handlePlaidSuccess = (publicToken: string, metadata: any) => {
    console.log("Plaid Link success!", { publicToken, metadata });
    const newAccount: LinkedAccount = {
      id: metadata.accounts[0].id,
      name: metadata.institution.name,
      mask: metadata.accounts[0].mask,
    };
    setLinkedAccounts(prev => [...prev, newAccount]);
  };
  
  const unlinkAccount = (id: string) => {
      setLinkedAccounts(prev => prev.filter(acc => acc.id !== id));
  };
  
  const pitchBusinessPlan = async (plan: string) => {
      setWeaverState(prev => ({...prev, businessPlan: plan, stage: WeaverStage.Analysis}));
      try {
          // Simulate API call
          await new Promise(res => setTimeout(res, 2000));
          const ai = new GoogleGenAI({apiKey: process.env.API_KEY as string});

          const responseSchema = {
            type: Type.OBJECT,
            properties: {
                feedback: { type: Type.STRING },
                questions: {
                    type: Type.ARRAY,
                    items: {
                        type: Type.OBJECT,
                        properties: {
                            id: { type: Type.STRING },
                            question: { type: Type.STRING },
                            category: { type: Type.STRING },
                        }
                    }
                }
            }
          };

          const prompt = `Analyze this business plan and provide concise feedback (2-3 sentences) and 3 insightful questions a venture capitalist would ask. Categorize each question (e.g., 'Market Fit', 'Financials', 'Operations'). Business plan: "${plan}"`;

          const response = await ai.models.generateContent({
              model: 'gemini-2.5-flash',
              contents: prompt,
              config: { responseMimeType: 'application/json', responseSchema }
          });
          
          const result = JSON.parse(response.text ?? '{}');

          setWeaverState(prev => ({
              ...prev,
              stage: WeaverStage.Test,
              feedback: result.feedback || "The plan is intriguing but lacks detail in key areas.",
              questions: result.questions || [],
          }));

      } catch (err) {
          console.error("Error pitching business plan:", err);
          setWeaverState(prev => ({...prev, stage: WeaverStage.Error, error: "Failed to analyze business plan."}));
      }
  };

  const simulateTestPass = async () => {
      setWeaverState(prev => ({...prev, stage: WeaverStage.FinalReview}));
      try {
          await new Promise(res => setTimeout(res, 2000));
          const ai = new GoogleGenAI({apiKey: process.env.API_KEY as string});

          const responseSchema = {
              type: Type.OBJECT,
              properties: {
                  loanAmount: { type: Type.NUMBER },
                  coachingPlan: {
                      type: Type.OBJECT,
                      properties: {
                          title: { type: Type.STRING },
                          summary: { type: Type.STRING },
                          steps: {
                              type: Type.ARRAY,
                              items: {
                                  type: Type.OBJECT,
                                  properties: {
                                      title: { type: Type.STRING },
                                      description: { type: Type.STRING },
                                      timeline: { type: Type.STRING },
                                  }
                              }
                          }
                      }
                  }
              }
          };

          const prompt = `Based on this business plan, determine a seed funding loan amount (between $50,000 and $250,000) and create a 3-step coaching plan for the founder. Plan: "${weaverState.businessPlan}"`;

          const response = await ai.models.generateContent({
              model: 'gemini-2.5-flash',
              contents: prompt,
              config: { responseMimeType: 'application/json', responseSchema }
          });
          const result = JSON.parse(response.text ?? '{}');
          
          setWeaverState(prev => ({
              ...prev,
              stage: WeaverStage.Approved,
              loanAmount: result.loanAmount || 100000,
              coachingPlan: result.coachingPlan || null,
          }));

      } catch (err) {
          console.error("Error finalizing plan:", err);
          setWeaverState(prev => ({...prev, stage: WeaverStage.Error, error: "Failed to finalize funding plan."}));
      }
  };
  
  const fetchMarketplaceProducts = async () => {
        setIsMarketplaceLoading(true);
        try {
            const ai = new GoogleGenAI({apiKey: process.env.API_KEY as string});
            const transactionSummary = transactions.slice(0, 10).map(t => t.description).join(', ');
            const prompt = `Based on these recent purchases (${transactionSummary}), recommend 3 specific, real-world tech or home good products. For each, provide a name, a price (as a number), a category, and a one-sentence justification for why it's a good recommendation.`;
            
            const responseSchema = {
                type: Type.OBJECT,
                properties: {
                    products: {
                        type: Type.ARRAY,
                        items: {
                            type: Type.OBJECT,
                            properties: {
                                name: { type: Type.STRING },
                                price: { type: Type.NUMBER },
                                category: { type: Type.STRING },
                                aiJustification: { type: Type.STRING },
                            }
                        }
                    }
                }
            };
            
             const response = await ai.models.generateContent({
                model: 'gemini-2.5-flash',
                contents: prompt,
                config: { responseMimeType: "application/json", responseSchema }
            });
            const result = JSON.parse((response.text ?? '{"products":[]}').trim());
            
            const productsWithImages: MarketplaceProduct[] = result.products.map((p: any, i: number) => ({
                ...p,
                id: `prod_${i}`,
                imageUrl: `https://source.unsplash.com/random/400x300/?${p.category},${i}`
            }));
            
            setMarketplaceProducts(productsWithImages);

        } catch (err) {
            console.error("Error fetching marketplace products:", err);
        } finally {
            setIsMarketplaceLoading(false);
        }
  };

  const addProductToTransactions = (product: MarketplaceProduct) => {
      const newTx: Transaction = {
        id: `tx_${Date.now()}`,
        type: 'expense',
        category: product.category,
        description: product.name,
        amount: product.price,
        date: new Date().toLocaleDateString('en-CA'),
        carbonFootprint: Math.random() * 10,
      };
      addTransaction(newTx);
      showToast(`${product.name} purchased successfully!`);
  };

    const addFinancialGoal = (goalData: Omit<FinancialGoal, 'id' | 'plan' | 'currentAmount'>) => {
        const newGoal: FinancialGoal = {
            id: `goal_${Date.now()}`,
            ...goalData,
            currentAmount: 0,
            plan: null,
        };
        setFinancialGoals(prev => [...prev, newGoal]);
    };
    
    const contributeToGoal = (goalId: string, amount: number) => {
        setFinancialGoals(prev => prev.map(g => g.id === goalId ? { ...g, currentAmount: g.currentAmount + amount } : g));
        addTransaction({
            id: `tx_goal_${Date.now()}`,
            type: 'expense',
            category: 'Savings',
            description: `Contribution to ${financialGoals.find(g => g.id === goalId)?.name}`,
            amount,
            date: new Date().toLocaleDateString('en-CA'),
        });
        showToast(`Contributed $${amount} to your goal!`);
    };

    const generateGoalPlan = async (goalId: string) => {
        const goal = financialGoals.find(g => g.id === goalId);
        if (!goal) return;

        try {
            const ai = new GoogleGenAI({apiKey: process.env.API_KEY as string});
            const prompt = `Create a financial plan for this goal: Name: "${goal.name}", Target: $${goal.targetAmount}, Target Date: ${goal.targetDate}, Current Savings: $${goal.currentAmount}. Provide a feasibility summary, a suggested monthly contribution, and 3 actionable steps (with title, description, and category: Savings, Budgeting, Investing, or Income).`;
            
            const responseSchema = {
                type: Type.OBJECT,
                properties: {
                    feasibilitySummary: { type: Type.STRING },
                    monthlyContribution: { type: Type.NUMBER },
                    steps: {
                        type: Type.ARRAY,
                        items: {
                            type: Type.OBJECT,
                            properties: {
                                title: { type: Type.STRING },
                                description: { type: Type.STRING },
                                category: { type: Type.STRING },
                            }
                        }
                    }
                }
            };

            const response = await ai.models.generateContent({
                model: 'gemini-2.5-flash',
                contents: prompt,
                config: { responseMimeType: "application/json", responseSchema }
            });
            const plan: AIGoalPlan = JSON.parse(response.text ?? '{}');
            setFinancialGoals(prev => prev.map(g => g.id === goalId ? { ...g, plan } : g));

        } catch (err) {
            console.error("Error generating goal plan:", err);
            showToast("Failed to generate AI plan.", 'error');
        }
    };

    const connectWallet = () => {
        setWalletInfo({ address: '0x1a2b...c3d4', balance: 4.2 });
        showToast("Web3 Wallet Connected");
    };

    const issueCard = () => {
        setVirtualCard({ cardNumber: '5555 1234 5678 9012', cvv: '123', expiry: '12/28', holderName: 'The Visionary' });
        showToast("Virtual Card Issued");
    };

    const buyCrypto = (usdAmount: number, cryptoTicker: string) => {
        const rates: {[key:string]: number} = { 'BTC': 69000, 'ETH': 3000, 'SOL': 140 };
        const cryptoAmount = usdAmount / rates[cryptoTicker];

        addTransaction({
            id: `tx_crypto_${Date.now()}`,
            type: 'expense',
            category: 'Investing',
            description: `Buy ${cryptoTicker}`,
            amount: usdAmount,
            date: new Date().toLocaleDateString('en-CA'),
        });
        setCryptoAssets(prev => prev.map(c => c.ticker === cryptoTicker ? { ...c, amount: c.amount + cryptoAmount, value: c.value + usdAmount } : c));
        showToast(`Successfully purchased ${cryptoAmount.toFixed(4)} ${cryptoTicker}`);
    };
    
    // AI Insights Generator for Dashboard
    useEffect(() => {
        const generateDashboardInsights = async () => {
            setIsInsightsLoading(true);
            try {
                const ai = new GoogleGenAI({apiKey: process.env.API_KEY as string});
                const txSummary = transactions.slice(0, 5).map(t => `${t.description}: $${t.amount}`).join(', ');
                const budgetSummary = budgets.map(b => `${b.name}: ${Math.round((b.spent/b.limit)*100)}% used`).join(', ');

                const prompt = `Here's a user's financial snapshot. Recent transactions: [${txSummary}]. Budgets: [${budgetSummary}]. Provide 2-3 short, actionable insights for their dashboard. For any insight related to spending, provide sample chart data with name and value.`;
                const responseSchema = {
                    type: Type.OBJECT,
                    properties: {
                        insights: {
                            type: Type.ARRAY,
                            items: {
                                type: Type.OBJECT,
                                properties: {
                                    id: { type: Type.STRING },
                                    title: { type: Type.STRING },
                                    description: { type: Type.STRING },
                                    urgency: { type: Type.STRING, enum: ['low', 'medium', 'high'] },
                                    chartData: { 
                                        type: Type.ARRAY, 
                                        items: { 
                                            type: Type.OBJECT,
                                            properties: { name: {type: Type.STRING}, value: {type: Type.NUMBER} }
                                        } 
                                    }
                                }
                            }
                        }
                    }
                };
                const response = await ai.models.generateContent({
                    model: 'gemini-2.5-flash',
                    contents: prompt,
                    config: { responseMimeType: 'application/json', responseSchema }
                });
                
                const result = JSON.parse(response.text ?? '{"insights":[]}');
                setAiInsights(result.insights || []);

            } catch (err) {
                console.error("Error generating dashboard insights:", err);
            } finally {
                setIsInsightsLoading(false);
            }
        };

        if (transactions.length > 0 && budgets.length > 0) {
             const timer = setTimeout(generateDashboardInsights, 1000); // Generate after 1s
             return () => clearTimeout(timer);
        }
    }, [transactions, budgets]);

    const toggleCorporateCardFreeze = (cardId: string) => {
        setCorporateCards(prev => prev.map(c => c.id === cardId ? { ...c, frozen: !c.frozen } : c));
    };

    const updateCorporateCard = (cardId: string, newControls: CorporateCardControls, newFrozenState: boolean) => {
        setCorporateCards(prev => prev.map(card => {
            if (card.id === cardId) {
                return { ...card, controls: newControls, frozen: newFrozenState };
            }
            return card;
        }));
    };
    
    const markNotificationRead = (id: string) => {
        setNotifications(prev => prev.map(n => n.id === id ? { ...n, read: true } : n));
    };

    const mintNFT = (name: string, imageUrl: string, sourcePostId?: string) => {
        const newNFT: NFTAsset = {
            id: `nft_${Date.now()}`,
            name,
            imageUrl,
            contractAddress: `0x${[...Array(40)].map(() => Math.floor(Math.random() * 16).toString(16)).join('')}`,
            description: "A unique digital asset from the Demo Bank ecosystem.",
            sourcePostId,
        };
        setNftAssets(prev => [newNFT, ...prev]);
        showToast(`Successfully minted "${name}" as an NFT!`);
    };

    const mintPostAsNFT = (postId: string) => {
        const post = posts.find(p => p.id === postId);
        if (post && !post.nftId) {
            const nftName = post.content.text?.substring(0, 30) || `Post ${postId}`;
            mintNFT(nftName, post.content.imageUrl || '/vite.svg', postId);
            setPosts(prev => prev.map(p => p.id === postId ? { ...p, nftId: `nft_${Date.now()}` } : p));
        }
    };


    const mintToken = (name: string, ticker: string, amount: number) => {
        const newToken: CryptoAsset = {
            ticker,
            name,
            value: amount, // Assuming 1 token = $1 for simplicity
            amount: amount,
            color: `#${Math.floor(Math.random()*16777215).toString(16).padStart(6, '0')}`
        };
        setCryptoAssets(prev => [...prev, newToken]);
        showToast(`Successfully minted ${amount.toLocaleString()} ${ticker} tokens!`);
    };

    const initiatePayment = (details: Omit<PaymentOperation, 'id' | 'status' | 'date'>) => {
        const newOp: PaymentOperation = {
            ...details,
            id: `po_${Date.now()}`,
            status: 'Processing',
            date: new Date().toLocaleDateString('en-CA'),
        };
        setPaymentOperations(prev => [newOp, ...prev]);
    };
    
    const redeemReward = (item: RewardItem): boolean => {
        if (rewardPoints.balance >= item.cost) {
            setRewardPoints(prev => ({ ...prev, balance: prev.balance - item.cost, lastRedeemed: item.cost }));
            showToast(`Redeemed "${item.name}" successfully!`);
            return true;
        } else {
            showToast("Not enough points to redeem this item.", 'error');
            return false;
        }
    };
    
    const updateAnomalyStatus = (id: string, status: AnomalyStatus) => {
        setFinancialAnomalies(prev => prev.map(a => a.id === id ? { ...a, status } : a));
    };
    
    const createPost = (text: string) => {
        const newPost: Post = {
            id: `post_${Date.now()}`,
            userId: users[0].id,
            userName: users[0].name,
            userProfilePic: users[0].profilePictureUrl,
            timestamp: 'Just now',
            content: { text },
            likes: 0,
            comments: [],
        };
        setPosts(prev => [newPost, ...prev]);
    };

    const likePost = (postId: string) => {
        setPosts(prev => prev.map(p => {
            if (p.id === postId) {
                return { ...p, likes: p.likedByUser ? p.likes - 1 : p.likes + 1, likedByUser: !p.likedByUser };
            }
            return p;
        }));
    };

    const addComment = (postId: string, text: string) => {
        const newComment: Comment = {
            id: `c_${Date.now()}`,
            userId: users[0].id,
            userName: users[0].name,
            userProfilePic: users[0].profilePictureUrl,
            text,
            timestamp: 'Just now',
        };
        setPosts(prev => prev.map(p => p.id === postId ? { ...p, comments: [...p.comments, newComment] } : p));
    };


    const createCounterparty = (name: string, type: 'business' | 'individual') => {
        const newCp: Counterparty = {
            id: `cp_${Date.now()}`,
            name,
            type,
            riskLevel: 'Low',
            createdDate: new Date().toLocaleDateString('en-CA'),
            accounts: [],
            virtualAccounts: [],
        };
        setCounterparties(prev => [newCp, ...prev]);
    };
    
    const addExternalAccountToCounterparty = (counterpartyId: string, accountData: Omit<ExternalAccount, 'id'>) => {
        setCounterparties(prev => prev.map(cp => {
            if (cp.id === counterpartyId) {
                const newAccount: ExternalAccount = { ...accountData, id: `ext_${Date.now()}` };
                return { ...cp, accounts: [...cp.accounts, newAccount] };
            }
            return cp;
        }));
    };
    
    const createVirtualAccountForCounterparty = (counterpartyId: string, accountName: string) => {
        setCounterparties(prev => prev.map(cp => {
            if (cp.id === counterpartyId) {
                const newAccount: VirtualAccount = {
                    id: `va_${Date.now()}`,
                    accountName,
                    balance: 0,
                    routingNumber: (Math.floor(Math.random() * 900000000) + 100000000).toString(),
                    accountNumber: (Math.floor(Math.random() * 900000000000) + 100000000000).toString(),
                };
                const virtualAccounts = cp.virtualAccounts ? [...cp.virtualAccounts, newAccount] : [newAccount];
                return { ...cp, virtualAccounts };
            }
            return cp;
        }));
    };
    
    const enableBiometricLock = (cardId: string) => {
        setCorporateCards(prev => prev.map(c => c.id === cardId ? {...c, biometricLockEnabled: true} : c));
        showToast("Biometric Lock enabled for card.");
    };

    const approvePaymentOrder = (orderId: string) => {
        setPaymentOrders(prev => prev.map(o => o.id === orderId ? { ...o, status: 'approved' } : o));
    };

    const denyPaymentOrder = (orderId: string) => {
        setPaymentOrders(prev => prev.map(o => o.id === orderId ? { ...o, status: 'denied' } : o));
    };
    
    const createPaymentOrder = (orderData: Omit<PaymentOrder, 'id' | 'status' | 'date'>) => {
        const newOrder: PaymentOrder = {
            ...orderData,
            id: `po_${Date.now()}`,
            status: 'needs_approval',
            date: new Date().toLocaleDateString('en-CA'),
        };
        setPaymentOrders(prev => [newOrder, ...prev]);
    };
    
    const addInvoice = (invoiceData: Omit<Invoice, 'id' | 'invoiceNumber' | 'status'>) => {
        const newInvoice: Invoice = {
            ...invoiceData,
            id: `inv_${Date.now()}`,
            invoiceNumber: `INV-${Date.now().toString().slice(-6)}`,
            status: 'unpaid',
        };
        setInvoices(prev => [newInvoice, ...prev]);
    };

    const sendCashAppPayment = (cashtag: string, amount: number) => {
        const newTx: Transaction = {
          id: new Date().toISOString(),
          type: 'expense',
          category: 'Transfer',
          description: `Cash App payment to ${cashtag}`,
          amount: amount,
          date: new Date().toLocaleDateString('en-CA'),
          carbonFootprint: 0.1,
        };
        addTransaction(newTx);
        showToast(`Sent $${amount} to ${cashtag} via Cash App`, 'success');
    };
    
    const createSynapticVault = (collaboratorId: string) => {
        const collaborator = users.find(u => u.id === collaboratorId);
        if (!collaborator) return;
        const newVault: SynapticVault = {
            id: `sv_${Date.now()}`,
            ownerIds: [users[0].id, collaboratorId],
            ownerNames: [users[0].name, collaborator.name],
            status: 'active',
            masterPrivateKeyFragment: `...${Math.random().toString(16).slice(10)}`,
            creationDate: new Date().toLocaleDateString('en-CA'),
        };
        setSynapticVaults(prev => [...prev, newVault]);
        showToast("Synaptic Vault created successfully!");
    };
    
    const generateBusiness = async (concept: string): Promise<{ business: Business, ceo: User }> => {
        const newCeo: User = {
            id: `user_${Date.now()}`,
            name: "G.P.T. Vision",
            email: "ceo@temp.com",
            role: 'CEO',
            businessId: `b_${Date.now()}`,
            profilePictureUrl: `/avatars/p${Math.floor(Math.random() * 4) + 1}.webp`,
            bio: "A dynamically generated CEO for a new venture.",
            followers: 0,
            following: 0,
            netWorth: 1000000,
        };
        
        const ai = new GoogleGenAI({apiKey: process.env.API_KEY as string});
        const prompt = `For the business concept "${concept}", generate a full multi-paragraph business plan. Include sections for Mission, Product, Market, and Financials.`;
        const response = await ai.models.generateContent({model: 'gemini-2.5-flash', contents: prompt});

        const newBusiness: Business = {
            id: newCeo.businessId,
            name: concept.split(' ').slice(0, 3).join(' ') + " Inc.",
            ceoId: newCeo.id,
            industry: "Technology",
            valuation: 5000000,
            cashBalance: 500000,
            hqLocation: "San Francisco, CA",
            businessPlan: response.text ?? "Business plan generation failed.",
        };
        
        setUsers(prev => [...prev, newCeo]);
        return { business: newBusiness, ceo: newCeo };
    };

    const toggleSimulation = () => setIsSimulationRunning(prev => !prev);

    const advanceTime = (days: number) => {
        const newDate = new Date(ecosystemKPIs.currentDate);
        newDate.setDate(newDate.getDate() + days);
        const newDateString = newDate.toISOString().split('T')[0];

        // Simulate market event
        const marketEventChance = Math.random();
        let valueChange = 0;
        let eventDescription = `Normal market fluctuations over ${days} day(s).`;
        if (marketEventChance > 0.8) {
            const direction = Math.random() > 0.5 ? 1 : -1;
            const magnitude = (Math.random() * 0.05) + 0.02; // 2-7% change
            valueChange = ecosystemKPIs.totalEcosystemValue * magnitude * direction;
            eventDescription = `Major market shift: ${direction > 0 ? 'bull run' : 'correction'}.`;
        } else {
             valueChange = ecosystemKPIs.totalEcosystemValue * (0.001 * days) * (Math.random() * 2 - 0.5); // small daily drift
        }
        
        const newEvent: SimulationEvent = {
            id: `evt_${Date.now()}`,
            timestamp: newDateString,
            description: eventDescription,
            category: 'Market',
        };

        setEcosystemKPIs(prev => ({
            ...prev,
            currentDate: newDateString,
            totalEcosystemValue: prev.totalEcosystemValue + valueChange,
            totalTransactions: prev.totalTransactions + Math.floor(Math.random() * 5 * days), // random new txs
        }));

        setSimulationEvents(prev => [newEvent, ...prev].slice(0, 50));
    };

  const simulateAiPost = useCallback(async () => {
    if (users.length < 2) return; // Need at least one other user to post

    const aiUser = users[1 + Math.floor(Math.random() * (users.length - 1))]; // Pick a random user who isn't The Visionary
    
    // Create a simple prompt
    const otherPosts = posts.slice(0, 3).map(p => p.content.text).join('\n - ');
    const prompt = `You are ${aiUser.name}, a ${aiUser.role}. Your bio is "${aiUser.bio}". Based on these recent posts in the ecosystem, write a new, short, insightful post (2-3 sentences) in your persona.\n\nRecent Posts:\n - ${otherPosts}`;
    
    try {
        const ai = new GoogleGenAI({ apiKey: process.env.API_KEY as string });
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
        });

        const newPost: Post = {
            id: `post_${Date.now()}`,
            userId: aiUser.id,
            userName: aiUser.name,
            userProfilePic: aiUser.profilePictureUrl,
            timestamp: 'Just now',
            content: { text: response.text },
            likes: Math.floor(Math.random() * 50),
            comments: [],
        };

        setPosts(prev => [newPost, ...prev]);

    } catch (error) {
        console.error("Simulating AI post:", error);
    }
  }, [users, posts]);


  const value = {
    transactions,
    assets,
    impactInvestments,
    budgets,
    addBudget,
    gamification,
    impactData: {
      treesPlanted,
      spendingForNextTree,
      progressToNextTree: (spendingForNextTree / COST_PER_TREE) * 100,
    },
    customBackgroundUrl,
    setCustomBackgroundUrl,
    addTransaction,
    activeIllusion,
    setActiveIllusion,
    linkedAccounts,
    unlinkAccount,
    handlePlaidSuccess,
    weaverState,
    pitchBusinessPlan,
    simulateTestPass,
    subscriptions,
    creditScore,
    upcomingBills,
    savingsGoals,
    marketMovers,
    marketplaceProducts,
    fetchMarketplaceProducts,
    isMarketplaceLoading,
    addProductToTransactions,
    financialGoals,
    addFinancialGoal,
    contributeToGoal,
    generateGoalPlan,
    cryptoAssets,
    paymentOperations,
    walletInfo,
    virtualCard,
    connectWallet,
    issueCard,
    buyCrypto,
    aiInsights,
    isInsightsLoading,
    corporateCards,
    corporateTransactions,
    toggleCorporateCardFreeze,
    updateCorporateCard,
    rewardPoints,
    notifications,
    markNotificationRead,
    isImportingData,
    nftAssets,
    mintNFT,
    mintToken,
    initiatePayment,
    rewardItems,
    redeemReward,
    apiStatus,
    creditFactors,
    paymentOrders,
    invoices,
    addInvoice,
    complianceCases,
    complianceRules,
    financialAnomalies,
    updateAnomalyStatus,
    users,
    posts,
    createPost,
    lendingPool,
    appIntegrations,
    counterparties,
    createCounterparty,
    addExternalAccountToCounterparty,
    createVirtualAccountForCounterparty,
    biometricData,
    enableBiometricLock,
    toastNotifications,
    approvePaymentOrder,
    denyPaymentOrder,
    sendCashAppPayment,
    loginAttempts,
    aiAgents,
    synapticVaults,
    createSynapticVault,
    createPaymentOrder,
    mintPostAsNFT,
    ecosystemKPIs,
    simulationEvents,
    isSimulationRunning,
    toggleSimulation,
    advanceTime,
    likePost,
    addComment,
    generateBusiness,
    simulateAiPost,
  };

  // FIX: Added a return statement with the provider to satisfy the React.FC type. The component was implicitly returning void.
  return <DataContext.Provider value={value}>{children}</DataContext.Provider>;
};