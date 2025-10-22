// context/DataContext/index.tsx
import React, { createContext, ReactNode, useCallback, useEffect } from 'react';
import { GoogleGenAI, Type } from "@google/genai";

import { useAIFeatures } from '../hooks/useAIFeatures';
import { useCorporateData } from '../hooks/useCorporateData';
import { useFinancials } from '../hooks/useFinancials';
import { useIntegrations } from '../hooks/useIntegrations';
import { useMarketplace } from '../hooks/useMarketplace';
import { useSecurity } from '../hooks/useSecurity';
import { useSimulation } from '../hooks/useSimulation';
import { useSocialEcosystem } from '../hooks/useSocialEcosystem';
import { useUI } from '../hooks/useUI';
import { useUserData } from '../hooks/useUserData';
import { useWeb3 } from '../hooks/useWeb3';
import { useHRData } from '../hooks/useHRData';
import { useSupplyChainData } from '../hooks/useSupplyChainData';
import { useWeb3Addons } from '../hooks/useWeb3Addons';
import { useLegalData } from '../hooks/useLegalData';

import * as types from '../../types';

// Combine all return types from hooks into a single context type
export type IDataContext = 
    ReturnType<typeof useAIFeatures> &
    ReturnType<typeof useCorporateData> &
    ReturnType<typeof useFinancials> &
    ReturnType<typeof useIntegrations> &
    ReturnType<typeof useMarketplace> &
    ReturnType<typeof useSecurity> &
    ReturnType<typeof useSimulation> &
    ReturnType<typeof useSocialEcosystem> &
    ReturnType<typeof useUI> &
    ReturnType<typeof useUserData> &
    ReturnType<typeof useWeb3> &
    ReturnType<typeof useHRData> &
    ReturnType<typeof useSupplyChainData> &
    ReturnType<typeof useWeb3Addons> &
    ReturnType<typeof useLegalData> &
    {
        addTransaction: (tx: types.Transaction) => void;
        updateGamification: (scoreChange: number) => void;
        pitchBusinessPlan: (plan: string) => Promise<void>;
        simulateTestPass: () => Promise<void>;
        generateDashboardInsights: () => void;
        generateGoalPlan: (goalId: string) => Promise<void>;
        generateBusiness: (concept: string) => Promise<{ business: types.Business, ceo: types.User }>;
        simulateAiPost: () => Promise<void>;
        toggleCorporateCardFreeze: (cardId: string) => void;
        updateCorporateCard: (cardId: string, newControls: types.CorporateCardControls, newFrozenState: boolean) => void;
        updateAnomalyStatus: (id: string, status: types.AnomalyStatus) => void;
        createCounterparty: (name: string, type: 'business' | 'individual') => void;
        addExternalAccountToCounterparty: (counterpartyId: string, accountData: Omit<types.ExternalAccount, 'id'>) => void;
        createVirtualAccountForCounterparty: (counterpartyId: string, accountName: string) => void;
        approvePaymentOrder: (orderId: string) => void;
        denyPaymentOrder: (orderId: string) => void;
        createPaymentOrder: (orderData: Omit<types.PaymentOrder, 'id' | 'status' | 'date'>) => void;
        addInvoice: (invoiceData: Omit<types.Invoice, 'id' | 'invoiceNumber' | 'status'>) => void;
        addBudget: (budgetData: Omit<types.BudgetCategory, 'id' | 'spent' | 'color'>) => void;
        handlePlaidSuccess: (publicToken: string, metadata: any) => void;
        unlinkAccount: (id: string) => void;
        sendCashAppPayment: (cashtag: string, amount: number) => void;
        fetchMarketplaceProducts: () => Promise<void>;
        addProductToTransactions: (product: types.MarketplaceProduct) => void;
        enableBiometricLock: (cardId: string) => void;
        createSynapticVault: (collaboratorId: string) => void;
        advanceTime: (days: number) => void;
        createPost: (text: string) => void;
        likePost: (postId: string) => void;
        addComment: (postId: string, text: string) => void;
        mintPostAsNFT: (postId: string) => void;
        addFinancialGoal: (goalData: Omit<types.FinancialGoal, 'id' | 'plan' | 'currentAmount'>) => void;
        contributeToGoal: (goalId: string, amount: number) => void;
        markNotificationRead: (id: string) => void;
        redeemReward: (item: types.RewardItem) => boolean;
        connectWallet: () => void;
        issueCard: () => void;
        buyCrypto: (usdAmount: number, cryptoTicker: string) => void;
        mintNFT: (name: string, imageUrl: string, sourcePostId?: string) => void;
        mintToken: (name: string, ticker: string, amount: number) => void;
        initiatePayment: (details: Omit<types.PaymentOperation, 'id' | 'status' | 'date'>) => void;
        isImportingData: boolean;
    };

export const DataContext = createContext<IDataContext | undefined>(undefined);

const COST_PER_TREE = 250;
const LEVEL_NAMES = ["Financial Novice", "Budgeting Apprentice", "Savings Specialist", "Investment Adept", "Wealth Master"];
const SCORE_PER_LEVEL = 200;

export const DataProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
    // This provider has grown too large. In a future step, the action logic (`useCallback` hooks)
    // should be extracted into custom action hooks (e.g., `useFinancialActions`) to make this component
    // solely responsible for state aggregation and context provision.
    // For now, it remains as is to maintain stability during this structural refactor.
    
    const ui = useUI();
    const ai = useAIFeatures();
    const corporate = useCorporateData();
    const financials = useFinancials();
    const integrations = useIntegrations();
    const marketplace = useMarketplace();
    const security = useSecurity();
    const simulation = useSimulation();
    const social = useSocialEcosystem();
    const user = useUserData();
    const web3 = useWeb3();
    const hr = useHRData();
    const supplyChain = useSupplyChainData();
    const web3Addons = useWeb3Addons();
    const legal = useLegalData();
    
    const updateGamification = useCallback((scoreChange: number) => {
        user.setGamification(prev => {
            const newScore = prev.score + scoreChange;
            const newLevel = Math.floor(newScore / SCORE_PER_LEVEL) + 1;
            const newProgress = ((newScore % SCORE_PER_LEVEL) / SCORE_PER_LEVEL) * 100;
            const levelName = LEVEL_NAMES[Math.min(newLevel - 1, LEVEL_NAMES.length - 1)];
            if (newLevel > prev.level) {
                ui.showToast(`Level Up! You're now a ${levelName}!`, 'success');
            }
            return { ...prev, score: newScore, level: newLevel, levelName, progress: newProgress, credits: prev.credits + scoreChange };
        });
    }, [user.setGamification, ui.showToast]);

    const addTransaction = useCallback((tx: types.Transaction) => {
        financials.setTransactions(prev => [tx, ...prev]);
        if (tx.type === 'expense') {
            financials.setSpendingForNextTree(prev => {
                const newTotal = prev + tx.amount;
                if (newTotal >= COST_PER_TREE) {
                    financials.setTreesPlanted(p => p + 1);
                    ui.showToast("You've planted a new tree!", 'success');
                    return newTotal - COST_PER_TREE;
                }
                return newTotal;
            });
            financials.setBudgets(prev => prev.map(b => 
                b.name.toLowerCase() === tx.category.toLowerCase() ? { ...b, spent: b.spent + tx.amount } : b
            ));
            updateGamification(5);
        } else {
            updateGamification(10);
        }
    }, [financials, updateGamification, ui.showToast]);

    const mintNFT = useCallback((name: string, imageUrl: string, sourcePostId?: string) => {
        const newNFT: types.NFTAsset = {
            id: `nft_${Date.now()}`,
            name,
            imageUrl,
            contractAddress: `0x${[...Array(40)].map(() => Math.floor(Math.random() * 16).toString(16)).join('')}`,
            description: "A unique digital asset tokenized on the blockchain.",
            sourcePostId,
        };
        web3.setNftAssets(prev => [newNFT, ...prev]);
        ui.showToast(`Successfully minted "${name}"!`, 'success');
    }, [web3.setNftAssets, ui.showToast]);
    
    const pitchBusinessPlan = useCallback(async (plan: string) => {
      ai.setWeaverState(prev => ({...prev, businessPlan: plan, stage: types.WeaverStage.Analysis}));
      try {
          await new Promise(res => setTimeout(res, 2000));
          const aiApi = new GoogleGenAI({apiKey: process.env.API_KEY as string});
          const responseSchema = { type: Type.OBJECT, properties: { feedback: { type: Type.STRING }, questions: { type: Type.ARRAY, items: { type: Type.OBJECT, properties: { id: { type: Type.STRING }, question: { type: Type.STRING }, category: { type: Type.STRING } } } } } };
          const prompt = `Analyze this business plan: "${plan}". Provide concise feedback (2-3 sentences) and 3 insightful VC questions with categories.`;
          const response = await aiApi.models.generateContent({ model: 'gemini-2.5-flash', contents: prompt, config: { responseMimeType: 'application/json', responseSchema } });
          const result = JSON.parse(response.text ?? '{}');
          ai.setWeaverState(prev => ({ ...prev, stage: types.WeaverStage.Test, feedback: result.feedback, questions: result.questions }));
      } catch (err) {
          ai.setWeaverState(prev => ({...prev, stage: types.WeaverStage.Error, error: "Failed to analyze business plan."}));
      }
    }, [ai.setWeaverState]);

    const simulateTestPass = useCallback(async () => {
        ai.setWeaverState(prev => ({ ...prev, stage: types.WeaverStage.FinalReview }));
        try {
            await new Promise(res => setTimeout(res, 2000));
            const aiApi = new GoogleGenAI({apiKey: process.env.API_KEY as string});
            const responseSchema = { type: Type.OBJECT, properties: { loanAmount: { type: Type.NUMBER }, coachingPlan: { type: Type.OBJECT, properties: { title: { type: Type.STRING }, summary: { type: Type.STRING }, steps: { type: Type.ARRAY, items: { type: Type.OBJECT, properties: { title: { type: Type.STRING }, description: { type: Type.STRING }, timeline: { type: Type.STRING } } } } } } } };
            const prompt = `Based on this business plan: "${ai.weaverState.businessPlan}", determine a seed funding loan amount (between $25,000 and $100,000) and create a 3-step coaching plan.`;
            const response = await aiApi.models.generateContent({ model: 'gemini-2.5-flash', contents: prompt, config: { responseMimeType: 'application/json', responseSchema } });
            const result = JSON.parse(response.text ?? '{}');
            ai.setWeaverState(prev => ({ ...prev, stage: types.WeaverStage.Approved, loanAmount: result.loanAmount, coachingPlan: result.coachingPlan }));
        } catch (err) {
            ai.setWeaverState(prev => ({...prev, stage: types.WeaverStage.Error, error: "Failed to finalize funding."}));
        }
    }, [ai.setWeaverState, ai.weaverState.businessPlan]);

     const generateDashboardInsights = useCallback(async () => {
        if (financials.transactions.length === 0 || financials.budgets.length === 0) return;
        ai.setIsInsightsLoading(true);
        try {
            const aiApi = new GoogleGenAI({apiKey: process.env.API_KEY as string});
            const prompt = `Snapshot: Recent transactions: [${financials.transactions.slice(0,5).map(t=>t.description).join(', ')}]. Budgets: [${financials.budgets.map(b=>`${b.name}: ${Math.round((b.spent/b.limit)*100)}% used`).join(', ')}]. Provide 2-3 short, actionable dashboard insights. For spending insights, provide sample chart data (name, value).`;
            const responseSchema = { type: Type.OBJECT, properties: { insights: { type: Type.ARRAY, items: { type: Type.OBJECT, properties: { id: { type: Type.STRING }, title: { type: Type.STRING }, description: { type: Type.STRING }, urgency: { type: Type.STRING, enum: ['low', 'medium', 'high'] }, chartData: { type: Type.ARRAY, items: { type: Type.OBJECT, properties: { name: {type: Type.STRING}, value: {type: Type.NUMBER} } } } } } } } };
            const response = await aiApi.models.generateContent({ model: 'gemini-2.5-flash', contents: prompt, config: { responseMimeType: 'application/json', responseSchema } });
            ai.setAiInsights(JSON.parse(response.text ?? '{"insights":[]}').insights || []);
        } finally {
            ai.setIsInsightsLoading(false);
        }
    }, [financials.transactions, financials.budgets, ai.setAiInsights, ai.setIsInsightsLoading]);
    
    useEffect(() => { generateDashboardInsights(); }, [generateDashboardInsights]);

    const addFinancialGoal = useCallback((goalData: Omit<types.FinancialGoal, 'id' | 'plan' | 'currentAmount'>) => {
        const newGoal: types.FinancialGoal = { id: `goal_${Date.now()}`, ...goalData, currentAmount: 0, plan: null };
        user.setFinancialGoals(prev => [...prev, newGoal]);
    }, [user.setFinancialGoals]);

    const generateGoalPlan = useCallback(async (goalId: string) => {
        const goal = user.financialGoals.find(g => g.id === goalId);
        if (!goal) return;
        try {
            const aiApi = new GoogleGenAI({apiKey: process.env.API_KEY as string});
            const prompt = `Create a plan for: Goal: "${goal.name}", Target: $${goal.targetAmount}, by ${goal.targetDate}, Current: $${goal.currentAmount}. Provide a feasibility summary, monthly contribution, and 3 actionable steps (title, description, category: Savings, Budgeting, Investing, or Income).`;
            const responseSchema = { type: Type.OBJECT, properties: { feasibilitySummary: { type: Type.STRING }, monthlyContribution: { type: Type.NUMBER }, steps: { type: Type.ARRAY, items: { type: Type.OBJECT, properties: { title: { type: Type.STRING }, description: { type: Type.STRING }, category: { type: Type.STRING } } } } } };
            const response = await aiApi.models.generateContent({ model: 'gemini-2.5-flash', contents: prompt, config: { responseMimeType: "application/json", responseSchema } });
            user.setFinancialGoals(prev => prev.map(g => g.id === goalId ? { ...g, plan: JSON.parse(response.text ?? '{}') } : g));
        } catch (err) {
            ui.showToast("Failed to generate AI plan.", 'error');
        }
    }, [user.financialGoals, user.setFinancialGoals, ui.showToast]);

    const generateBusiness = useCallback(async (concept: string) => {
        const aiApi = new GoogleGenAI({apiKey: process.env.API_KEY as string});
        const prompt = `Generate a simulated business profile based on this concept: "${concept}". Provide: businessName (string), businessType (enum: 'shop', 'service', 'platform'), hqLocation (string, e.g., "Palo Alto"), valuation (number), cashBalance (number), businessPlan (string, markdown format, 3-4 paragraphs), ceoName (string), ceoBio (string, 1 sentence).`;
        const responseSchema = { type: Type.OBJECT, properties: { businessName: {type: Type.STRING}, businessType: {type: Type.STRING}, hqLocation: {type: Type.STRING}, valuation: {type: Type.NUMBER}, cashBalance: {type: Type.NUMBER}, businessPlan: {type: Type.STRING}, ceoName: {type: Type.STRING}, ceoBio: {type: Type.STRING} } };
        const response = await aiApi.models.generateContent({ model: 'gemini-2.5-flash', contents: prompt, config: { responseMimeType: "application/json", responseSchema } });
        const result = JSON.parse(response.text ?? '{}');
        const businessId = `b_${Date.now()}`;
        const ceoId = `user_${Date.now()}`;
        const newBusiness: types.Business = { id: businessId, owner_id: ceoId, name: result.businessName, type: result.businessType, monthly_revenue: 0, expenses: 0, employees: [ceoId], status: 'active', marketing_factor: 0.75, businessPlan: result.businessPlan, valuation: result.valuation, cashBalance: result.cashBalance, hqLocation: result.hqLocation };
        const newCeo: types.User = { id: ceoId, display_name: result.ceoName, handle: `@${result.ceoName.toLowerCase().replace(/\s/g, '')}`, role: 'Founder', businessId: businessId, profilePictureUrl: `/avatars/p${5 + Math.floor(Math.random()*4)}.webp`, bio: result.ceoBio, profile: { interests: [], skills: [] }, wallet: { balance: 50000, currency: 'USD' }, businesses: [businessId], memberships: [], followers: [], following: [], state: { mood: 'excited', activity: 'Launching new venture', last_active_tick: 100 }, netWorth: result.cashBalance };
        social.setBusinesses(prev => [...prev, newBusiness]);
        social.setUsers(prev => [...prev, newCeo]);
        return { business: newBusiness, ceo: newCeo };
    }, [social.setBusinesses, social.setUsers]);

    const simulateAiPost = useCallback(async () => {
        const aiUser = social.users[1 + Math.floor(Math.random() * (social.users.length - 1))];
        if (!aiUser) return;
        try {
            const aiApi = new GoogleGenAI({apiKey: process.env.API_KEY as string});
            const prompt = `You are ${aiUser.display_name}, a ${aiUser.role}. Your bio is "${aiUser.bio}". Write a short, insightful social media post (2-3 sentences) relevant to your persona.`;
            const response = await aiApi.models.generateContent({model: 'gemini-2.5-flash', contents: prompt});
            const postText = response.text ?? "Just closed a major deal. #winning";
            const newPost: types.Post = { id: `post_${Date.now()}`, author_id: aiUser.id, userName: aiUser.display_name, userProfilePic: aiUser.profilePictureUrl, created_tick: 100, content: { text: postText }, type: 'text', tags: [], metrics: { likes: Math.floor(Math.random() * 50), comments: 0, shares: Math.floor(Math.random() * 10), reach: Math.floor(Math.random() * 2000) }, visibility: 'public', comments: [] };
            social.setPosts(prev => [newPost, ...prev]);
        } catch (e) {
            console.error("AI post simulation failed:", e);
        }
    }, [social.users, social.setPosts]);

    const updateAnomalyStatus = useCallback((id: string, status: types.AnomalyStatus) => {
        corporate.setFinancialAnomalies(prev => prev.map(a => a.id === id ? { ...a, status } : a));
    }, [corporate.setFinancialAnomalies]);

    const createCounterparty = useCallback((name: string, type: 'business' | 'individual') => {
        const newCp: types.Counterparty = { id: `cp_${Date.now()}`, name, type, riskLevel: 'Low', createdDate: new Date().toLocaleDateString('en-CA'), accounts: [], virtualAccounts: [] };
        corporate.setCounterparties(prev => [...prev, newCp]);
    }, [corporate.setCounterparties]);

    const addExternalAccountToCounterparty = useCallback((counterpartyId: string, accountData: Omit<types.ExternalAccount, 'id'>) => {
        const newAccount: types.ExternalAccount = { ...accountData, id: `ext_${Date.now()}` };
        corporate.setCounterparties(prev => prev.map(cp => cp.id === counterpartyId ? { ...cp, accounts: [...cp.accounts, newAccount] } : cp));
    }, [corporate.setCounterparties]);
    
    const createVirtualAccountForCounterparty = useCallback((counterpartyId: string, accountName: string) => {
        const newAccount: types.VirtualAccount = { id: `va_${Date.now()}`, accountName, balance: 0, routingNumber: '021000021', accountNumber: `v${Date.now()}` };
        corporate.setCounterparties(prev => prev.map(cp => cp.id === counterpartyId ? { ...cp, virtualAccounts: [...(cp.virtualAccounts || []), newAccount] } : cp));
    }, [corporate.setCounterparties]);
    
    const approvePaymentOrder = (orderId: string) => {
        corporate.setPaymentOrders(prev => prev.map(o => o.id === orderId ? { ...o, status: 'approved' } : o));
    };

    const denyPaymentOrder = (orderId: string) => {
        corporate.setPaymentOrders(prev => prev.map(o => o.id === orderId ? { ...o, status: 'denied' } : o));
    };

    const createPaymentOrder = (orderData: Omit<types.PaymentOrder, 'id' | 'status' | 'date'>) => {
        const newOrder: types.PaymentOrder = {
            ...orderData,
            id: `po_${Date.now()}`,
            status: 'needs_approval',
            date: new Date().toLocaleDateString('en-CA'),
        };
        corporate.setPaymentOrders(prev => [newOrder, ...prev]);
    };
    
    const addInvoice = (invoiceData: Omit<types.Invoice, 'id' | 'invoiceNumber' | 'status'>) => {
        const newInvoice: types.Invoice = {
            ...invoiceData,
            id: `inv_${Date.now()}`,
            invoiceNumber: `INV-${Math.floor(1000 + Math.random() * 9000)}`,
            status: 'unpaid',
        };
        corporate.setInvoices(prev => [newInvoice, ...prev]);
    };
    
    const addBudget = (budgetData: Omit<types.BudgetCategory, 'id' | 'spent' | 'color'>) => {
        const newBudget: types.BudgetCategory = {
            ...budgetData,
            id: `budget_${Date.now()}`,
            spent: 0,
            color: `#${Math.floor(Math.random()*16777215).toString(16)}`,
        };
        financials.setBudgets(prev => [...prev, newBudget]);
    };
    
    const handlePlaidSuccess = (publicToken: string, metadata: any) => {
        const newAccount: types.LinkedAccount = {
            id: metadata.accounts[0].id,
            name: metadata.institution.name,
            mask: metadata.accounts[0].mask,
        };
        integrations.setLinkedAccounts(prev => [...prev, newAccount]);
    };

    const unlinkAccount = (id: string) => {
        integrations.setLinkedAccounts(prev => prev.filter(acc => acc.id !== id));
    };

    const sendCashAppPayment = (cashtag: string, amount: number) => {
        const newTx: types.Transaction = {
          id: `cashapp_${Date.now()}`,
          type: 'expense',
          category: 'Transfer',
          description: `Cash App to ${cashtag}`,
          amount: amount,
          date: new Date().toLocaleDateString('en-CA'),
          carbonFootprint: 0.1,
        };
        addTransaction(newTx);
    };

    const fetchMarketplaceProducts = async () => {
        marketplace.setIsMarketplaceLoading(true);
        try {
            const aiApi = new GoogleGenAI({apiKey: process.env.API_KEY as string});
            const prompt = `Based on these transactions: [${financials.transactions.slice(0, 5).map(t => t.description).join(', ')}], generate 3 diverse, compelling, and slightly futuristic product recommendations.`;
            const responseSchema = { type: Type.OBJECT, properties: { products: { type: Type.ARRAY, items: { type: Type.OBJECT, properties: { id: { type: Type.STRING }, name: { type: Type.STRING }, price: { type: Type.NUMBER }, category: { type: Type.STRING }, aiJustification: { type: Type.STRING } } } } } };
            const response = await aiApi.models.generateContent({ model: 'gemini-2.5-flash', contents: prompt, config: { responseMimeType: "application/json", responseSchema } });
            const result = JSON.parse(response.text ?? '{"products":[]}').products;
            const productsWithImages = result.map((p: any) => ({ ...p, imageUrl: `https://picsum.photos/seed/${p.id}/400/300` }));
            marketplace.setMarketplaceProducts(productsWithImages);
        } catch (e) {
            console.error(e);
        } finally {
            marketplace.setIsMarketplaceLoading(false);
        }
    };
    
    const addProductToTransactions = (product: types.MarketplaceProduct) => {
        const newTx: types.Transaction = {
            id: `prod_${product.id}_${Date.now()}`,
            type: 'expense',
            category: product.category,
            description: product.name,
            amount: product.price,
            date: new Date().toLocaleDateString('en-CA'),
        };
        addTransaction(newTx);
        ui.showToast(`Purchase of ${product.name} successful!`, 'success');
    };
    
    const createSynapticVault = (collaboratorId: string) => {
        const collaborator = social.users.find(u => u.id === collaboratorId);
        if (!collaborator) return;
        const newVault: types.SynapticVault = {
            id: `sv_${Date.now()}`,
            ownerIds: [social.users[0].id, collaboratorId],
            ownerNames: [social.users[0].display_name, collaborator.display_name],
            status: 'active',
            masterPrivateKeyFragment: 'mock_fragment',
            generatedPublicKey: `pubkey_${Date.now()}`,
            creationDate: new Date().toLocaleDateString('en-CA'),
        };
        security.setSynapticVaults(prev => [newVault, ...prev]);
        ui.showToast('Synaptic Vault created successfully!', 'success');
    };
    
    const advanceTime = (days: number) => {
        const newDate = new Date(simulation.ecosystemKPIs.currentDate);
        newDate.setDate(newDate.getDate() + days);
        const newEvent: types.SimulationEvent = {
            id: `evt_${Date.now()}`,
            timestamp: newDate.toISOString(),
            description: `Advanced simulation by ${days} day(s). Market volatility increased slightly.`,
            category: 'System'
        };
        simulation.setSimulationEvents(prev => [newEvent, ...prev].slice(0, 50));
        simulation.setEcosystemKPIs(prev => ({
            ...prev,
            currentDate: newDate.toISOString().split('T')[0],
            totalEcosystemValue: prev.totalEcosystemValue * (1 + (0.001 * days * (Math.random() + 0.5))),
            totalTransactions: prev.totalTransactions + (10 * days * (Math.random() + 0.5)),
        }));
    };
    
    const createPost = (text: string) => {
        const newPost: types.Post = { id: `post_${Date.now()}`, author_id: social.users[0].id, userName: social.users[0].display_name, userProfilePic: social.users[0].profilePictureUrl, created_tick: 101, content: { text }, type: 'text', tags: [], metrics: { likes: 0, comments: 0, shares: 0, reach: 0 }, visibility: 'public', comments: [] };
        social.setPosts(prev => [newPost, ...prev]);
    };
    
    const likePost = (postId: string) => {
        social.setPosts(prev => prev.map(p => p.id === postId ? { ...p, likedByUser: !p.likedByUser, metrics: {...p.metrics, likes: p.likedByUser ? p.metrics.likes - 1 : p.metrics.likes + 1} } : p));
    };
    
    const addComment = (postId: string, text: string) => {
        const newComment: types.Comment = { id: `comment_${Date.now()}`, userId: social.users[0].id, userName: social.users[0].display_name, userProfilePic: social.users[0].profilePictureUrl, text, timestamp: 'Just now' };
        social.setPosts(prev => prev.map(p => p.id === postId ? { ...p, comments: [...p.comments, newComment], metrics: {...p.metrics, comments: p.metrics.comments + 1} } : p));
    };

    const mintPostAsNFT = (postId: string) => {
        const post = social.posts.find(p => p.id === postId);
        if (!post) return;
        mintNFT(`Post by ${post.userName}`, `https://picsum.photos/seed/${post.id}/300`, postId);
        social.setPosts(prev => prev.map(p => p.id === postId ? { ...p, nftId: `nft_${postId}` } : p));
    };

    const contributeToGoal = (goalId: string, amount: number) => {
        user.setFinancialGoals(prev => prev.map(g => g.id === goalId ? { ...g, currentAmount: g.currentAmount + amount } : g));
        addTransaction({ id: `goal_contrib_${Date.now()}`, type: 'expense', category: 'Savings', description: `Contribution to "${user.financialGoals.find(g=>g.id===goalId)?.name}"`, amount, date: new Date().toLocaleDateString('en-CA') });
        ui.showToast(`Contributed $${amount.toLocaleString()}!`, 'success');
    };

    const redeemReward = (item: types.RewardItem) => {
        if (user.rewardPoints.balance >= item.cost) {
            user.setRewardPoints(prev => ({...prev, balance: prev.balance - item.cost}));
            updateGamification(10);
            return true;
        }
        return false;
    };

    const connectWallet = () => {
        web3.setWalletInfo({ address: `0x${[...Array(40)].map(() => Math.floor(Math.random() * 16).toString(16)).join('')}`, balance: 2.5 });
    };

    const issueCard = () => {
        web3.setVirtualCard({ cardNumber: `4242 4242 4242 ${Math.floor(1000 + Math.random() * 9000)}`, cvv: '123', expiry: '12/28', holderName: 'The Visionary' });
    };

    const buyCrypto = (usdAmount: number, cryptoTicker: string) => {
        const newTx: types.Transaction = { id: `buy_${cryptoTicker}_${Date.now()}`, type: 'expense', category: 'Investments', description: `Buy ${cryptoTicker}`, amount: usdAmount, date: new Date().toLocaleDateString('en-CA') };
        addTransaction(newTx);
        web3.setCryptoAssets(prev => prev.map(a => a.ticker === cryptoTicker ? { ...a, value: a.value + usdAmount } : a));
    };
    
    // Combine all states and actions into the context value
    const value = {
        ...ui, ...ai, ...corporate, ...financials, ...integrations,
        ...marketplace, ...security, ...simulation, ...social, ...user, ...web3,
        ...hr, ...supplyChain, ...web3Addons, ...legal,
        addTransaction, updateGamification, pitchBusinessPlan, simulateTestPass,
        generateDashboardInsights, generateGoalPlan, generateBusiness, simulateAiPost,
        updateAnomalyStatus, createCounterparty, addExternalAccountToCounterparty, createVirtualAccountForCounterparty,
        approvePaymentOrder, denyPaymentOrder, createPaymentOrder, addInvoice, addBudget,
        handlePlaidSuccess, unlinkAccount, sendCashAppPayment, fetchMarketplaceProducts,
        addProductToTransactions, createSynapticVault, advanceTime, createPost, likePost, addComment,
        mintPostAsNFT, addFinancialGoal, contributeToGoal, redeemReward, connectWallet, issueCard,
        buyCrypto, mintNFT,
        // Empty implementations for functions not fully wired yet
        toggleCorporateCardFreeze: () => {}, updateCorporateCard: () => {}, enableBiometricLock: () => {},
        markNotificationRead: () => {}, mintToken: () => {}, initiatePayment: () => {}, isImportingData: false,
    };

    return (
        <DataContext.Provider value={value}>
            {children}
        </DataContext.Provider>
    );
};
