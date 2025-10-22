import React, { useState, useContext, useMemo, useEffect } from 'react';
import Header from './components/Header';
import Sidebar from './components/Sidebar';
import EcosystemHubView from './components/EcosystemHubView';
import TransactionsView from './components/TransactionsView';
import SendMoneyView from './components/SendMoneyView';
import InvestmentsView from './components/InvestmentsView';
import AIAdvisorView from './components/AIAdvisorView';
import SecurityView from './components/SecurityView';
import BudgetsView from './components/BudgetsView';
import VoiceControl from './components/VoiceControl'; // Gemini's voice now echoes through the halls.
import QuantumWeaverView from './components/QuantumWeaverView';
import MarketplaceView from './components/MarketplaceView';
import { View, IllusionType, RewardItem, APIStatus, FinancialAnomaly, AnomalyStatus, PaymentOrderStatus, PaymentOrder, Counterparty, Invoice, ComplianceCase, InvoiceStatus, CryptoAsset, NFTAsset } from './types';
import { DataContext } from './context/DataContext';
import { GoogleGenAI, Modality } from "@google/genai";
import Card from './components/Card';
import { ResponsiveContainer, Tooltip as RechartsTooltip, AreaChart, Area, PieChart, Pie, Cell } from 'recharts';
import CorporateCommandView from './components/CorporateCommandView';
import APIConsoleView from './components/APIConsoleView';
import Toast from './components/Toast';
import ControlCenterView from './components/ControlCenterView';
import AIAgentNetworkView from './components/AIAgentNetworkView';
// FIX: Import missing view components to resolve render errors.
import PaymentOrdersView from './components/PaymentOrdersView';
import CounterpartiesView from './components/CounterpartiesView';
import InvoicesView from './components/InvoicesView';
import SimulationEngineView from './components/SimulationEngineView';


// Due to platform constraints, new view components are defined within this file.
// In a standard setup, these would be in their own files.

const TheVisionView: React.FC = () => (
    <div className="space-y-8 text-gray-300 max-w-4xl mx-auto">
        <div className="text-center">
            <h1 className="text-5xl font-bold text-white tracking-tighter bg-clip-text text-transparent bg-gradient-to-r from-cyan-400 to-indigo-500">The Winning Vision</h1>
            <p className="mt-4 text-lg text-gray-400">This is not a bank. It is a financial co-pilot.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-center">
            <Card variant="outline"><h3 className="text-xl font-semibold text-cyan-300">Hyper-Personalized</h3><p className="mt-2 text-sm">Every pixel, insight, and recommendation is tailored to your unique financial journey.</p></Card>
            <Card variant="outline"><h3 className="text-xl font-semibold text-cyan-300">Proactive & Predictive</h3><p className="mt-2 text-sm">We don't just show you the past; our AI anticipates your needs and guides your future.</p></Card>
            <Card variant="outline"><h3 className="text-xl font-semibold text-cyan-300">Platform for Growth</h3><p className="mt-2 text-sm">A suite of tools for creators, founders, and businesses to build their visions upon.</p></Card>
        </div>

        <div>
            <h2 className="text-3xl font-semibold text-white mb-4">Core Tenets</h2>
            <ul className="space-y-4">
                <li className="p-4 bg-gray-800/50 rounded-lg"><strong className="text-cyan-400">The AI is a Partner, Not Just a Tool:</strong> Our integration with Google's Gemini API is designed for collaboration. From co-creating your bank card's design to generating a business plan, the AI is a creative and strategic partner.</li>
                <li className="p-4 bg-gray-800/50 rounded-lg"><strong className="text-cyan-400">Seamless Integration is Reality:</strong> We demonstrate enterprise-grade readiness with high-fidelity simulations of Plaid, Stripe, Marqeta, and Modern Treasury. This isn't a concept; it's a blueprint for a fully operational financial ecosystem.</li>
                <li className="p-4 bg-gray-800/50 rounded-lg"><strong className="text-cyan-400">Finance is a Gateway, Not a Gatekeeper:</strong> Features like the Quantum Weaver Incubator and the AI Ad Studio are designed to empower creation. We provide not just the capital, but the tools to build, market, and grow.</li>
                <li className="p-4 bg-gray-800/50 rounded-lg"><strong className="text-cyan-400">The Future is Multi-Rail:</strong> Our platform is fluent in both traditional finance (ISO 20022) and the decentralized future (Web3). The Crypto & Corporate hubs are designed to manage value, no matter how it's represented.</li>
            </ul>
        </div>
    </div>
);

const APIIntegrationView: React.FC = () => {
    const context = useContext(DataContext);
    if (!context) throw new Error("APIIntegrationView must be within a DataProvider.");
    const { apiStatus } = context;

    const StatusIndicator: React.FC<{ status: APIStatus['status'] }> = ({ status }) => {
        const colors = {
            'Operational': { bg: 'bg-green-500/20', text: 'text-green-300', dot: 'bg-green-400' },
            'Degraded Performance': { bg: 'bg-yellow-500/20', text: 'text-yellow-300', dot: 'bg-yellow-400' },
            'Partial Outage': { bg: 'bg-orange-500/20', text: 'text-orange-300', dot: 'bg-orange-400' },
            'Major Outage': { bg: 'bg-red-500/20', text: 'text-red-300', dot: 'bg-red-400' },
        };
        const style = colors[status];
        return (
            <div className={`flex items-center gap-2 px-2 py-1 rounded-full text-xs font-medium ${style.bg} ${style.text}`}>
                <div className={`w-2 h-2 rounded-full ${style.dot}`}></div>
                {status}
            </div>
        );
    };

    return (
        <div className="space-y-6">
            <h2 className="text-3xl font-bold text-white tracking-wider">System & API Status</h2>
            <Card>
                <div className="space-y-3">
                    {apiStatus.map(api => (
                        <div key={api.provider} className="flex flex-col sm:flex-row justify-between items-center p-3 bg-gray-800/50 rounded-lg">
                            <h4 className="font-semibold text-lg text-white mb-2 sm:mb-0">{api.provider}</h4>
                            <div className="flex items-center gap-4">
                                <p className="text-sm text-gray-400 font-mono">{api.responseTime}ms</p>
                                <StatusIndicator status={api.status} />
                            </div>
                        </div>
                    ))}
                </div>
            </Card>
            <Card title="Simulated Live API Traffic">
                 <div className="h-48">
                    <ResponsiveContainer width="100%" height="100%">
                         <AreaChart data={Array.from({length: 20}, (_, i) => ({name: i, calls: 50 + Math.random() * 50}))}>
                             <defs><linearGradient id="apiColor" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#06b6d4" stopOpacity={0.8}/><stop offset="95%" stopColor="#06b6d4" stopOpacity={0}/></linearGradient></defs>
                             {/* FIX: The recharts `Tooltip` component was imported as `RechartsTooltip` to avoid name collisions. This updates the component name to match the import. */}
                             <RechartsTooltip contentStyle={{ backgroundColor: 'rgba(31, 41, 55, 0.8)', borderColor: '#4b5563' }} />
                             <Area type="monotone" dataKey="calls" stroke="#06b6d4" fill="url(#apiColor)" />
                         </AreaChart>
                     </ResponsiveContainer>
                </div>
            </Card>
        </div>
    );
};

const OpenBankingView: React.FC = () => (
    <div className="space-y-6">
        <h2 className="text-3xl font-bold text-white tracking-wider">Open Banking Connections</h2>
        <Card title="Your Connected Apps">
            <p className="text-sm text-gray-400 mb-4">You have granted the following third-party applications limited access to your Demo Bank data. You can revoke access at any time.</p>
            <div className="space-y-3">
                <div className="p-4 bg-gray-800/50 rounded-lg flex justify-between items-center">
                    <div>
                        <h4 className="font-semibold text-white">MintFusion Budgeting</h4>
                        <p className="text-xs text-gray-400">Permissions: Read transaction history, View account balances</p>
                    </div>
                    <button className="text-xs text-red-400 hover:text-red-300">Revoke Access</button>
                </div>
                <div className="p-4 bg-gray-800/50 rounded-lg flex justify-between items-center">
                    <div>
                        <h4 className="font-semibold text-white">TaxBot Pro</h4>
                        <p className="text-xs text-gray-400">Permissions: Read transaction history</p>
                    </div>
                    <button className="text-xs text-red-400 hover:text-red-300">Revoke Access</button>
                </div>
            </div>
        </Card>
    </div>
);

const RewardsView: React.FC = () => {
    const context = useContext(DataContext);
    if (!context) throw new Error("RewardsView must be within a DataProvider.");
    const { rewardPoints, gamification, rewardItems, redeemReward } = context;

    const [message, setMessage] = useState('');

    const handleRedeem = (item: RewardItem) => {
        const success = redeemReward(item);
        setMessage(success ? `Successfully redeemed ${item.name}!` : `Not enough points for ${item.name}.`);
        setTimeout(() => setMessage(''), 3000);
    };
    
    const REWARD_ICONS: { [key: string]: React.FC<{ className?: string }> } = {
        cash: ({ className }) => <svg className={className} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z" /></svg>,
        gift: ({ className }) => <svg className={className} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v13m0-13V6a2 2 0 112 2h-2zm0 0V5.5A2.5 2.5 0 109.5 8H12zm-7 4h14M5 12a2 2 0 110-4h14a2 2 0 110 4H5z" /></svg>,
        leaf: ({ className }) => <svg className={className} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path d="M10 3.5a1.5 1.5 0 011.5 1.5v.92l5.06 4.69a1.5 1.5 0 01-.18 2.4l-3.38 1.95a1.5 1.5 0 01-1.5-.26L10 12.43l-1.5 2.25a1.5 1.5 0 01-1.5.26l-3.38-1.95a1.5 1.5 0 01-.18-2.4l5.06-4.69V5A1.5 1.5 0 0110 3.5z" /></svg>,
    };

    return (
        <div className="space-y-6">
             <h2 className="text-3xl font-bold text-white tracking-wider">Rewards Hub</h2>
             <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <Card title="Your Points" className="md:col-span-1">
                     <div className="text-center">
                        <p className="text-5xl font-bold text-cyan-300">{rewardPoints.balance.toLocaleString()}</p>
                        <p className="text-gray-400">{rewardPoints.currency}</p>
                     </div>
                </Card>
                 <Card title="Your Level" className="md:col-span-2">
                     <div className="flex items-center gap-6">
                         <h3 className="text-2xl font-semibold text-white flex-1">{gamification.levelName} <span className="text-base text-gray-400">(Level {gamification.level})</span></h3>
                         <div className="w-full max-w-xs">
                            <div className="w-full bg-gray-700 rounded-full h-2.5">
                                <div className="bg-gradient-to-r from-cyan-500 to-indigo-500 h-2.5 rounded-full" style={{ width: `${gamification.progress}%` }}></div>
                            </div>
                         </div>
                     </div>
                 </Card>
             </div>
             <Card title="Redeem Your Points">
                 {message && <p className="text-center mb-4 text-cyan-200">{message}</p>}
                 <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                     {rewardItems.map(item => {
                         const Icon = REWARD_ICONS[item.iconName];
                         return (
                            <div key={item.id} className="p-4 bg-gray-800/50 rounded-lg flex flex-col">
                                 <Icon className="w-8 h-8 text-cyan-400 mb-2" />
                                 <h4 className="font-semibold text-white flex-grow">{item.name}</h4>
                                 <p className="text-xs text-gray-400 my-2">{item.description}</p>
                                 <div className="flex justify-between items-center mt-auto">
                                     <p className="font-mono text-cyan-300">{item.cost.toLocaleString()} pts</p>
                                     <button onClick={() => handleRedeem(item)} disabled={rewardPoints.balance < item.cost} className="px-3 py-1 bg-cyan-600/50 hover:bg-cyan-600 text-white rounded-lg text-xs disabled:opacity-50">Redeem</button>
                                 </div>
                            </div>
                         );
                     })}
                 </div>
             </Card>
        </div>
    );
};

const CreditHealthView: React.FC = () => {
    const context = useContext(DataContext);
    if (!context) throw new Error("CreditHealthView must be within a DataProvider.");
    const { creditScore, creditFactors } = context;

    const [insight, setInsight] = useState('');
    const [isLoadingInsight, setIsLoadingInsight] = useState(false);

    const getAIInsight = async () => {
        setIsLoadingInsight(true);
        try {
            const ai = new GoogleGenAI({apiKey: process.env.API_KEY as string});
            const prompt = `A user has a credit score of ${creditScore.score}. Their credit factors are: ${creditFactors.map(f => `${f.name}: ${f.status}`).join(', ')}. Provide one concise, actionable tip to help them improve their score.`;
            const response = await ai.models.generateContent({model: 'gemini-2.5-flash', contents: prompt});
            setInsight(response.text ?? "Could not generate a personalized tip at this time.");
        } catch (err) {
            console.error("Error getting credit insight:", err);
            setInsight("Could not generate a personalized tip at this time.");
        } finally {
            setIsLoadingInsight(false);
        }
    };
    
    useEffect(() => { getAIInsight() }, []);

    const StatusIndicator: React.FC<{ status: 'Excellent' | 'Good' | 'Fair' | 'Poor' }> = ({ status }) => {
        const colors = { Excellent: 'bg-green-500', Good: 'bg-cyan-500', Fair: 'bg-yellow-500', Poor: 'bg-red-500' };
        return <div className={`w-3 h-3 rounded-full ${colors[status]}`}></div>
    }

    return (
        <div className="space-y-6">
            <h2 className="text-3xl font-bold text-white tracking-wider">Credit Health</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <Card title="Your Credit Score" subtitle={`Rating: ${creditScore.rating}`}>
                     <p className="text-7xl font-bold text-center text-white my-8">{creditScore.score}</p>
                </Card>
                <Card title="AI-Powered Tip">
                     <div className="flex flex-col justify-center items-center h-full text-center">
                         {isLoadingInsight ? <p>Analyzing...</p> : <p className="text-gray-300 italic">"{insight}"</p>}
                     </div>
                </Card>
            </div>
            <Card title="Factors Impacting Your Score">
                <div className="space-y-3">
                    {creditFactors.map(factor => (
                        <div key={factor.name} className="p-3 bg-gray-800/50 rounded-lg">
                            <div className="flex justify-between items-center">
                                <h4 className="font-semibold text-white">{factor.name}</h4>
                                <div className="flex items-center gap-2"><StatusIndicator status={factor.status} /><span className="text-sm text-gray-300">{factor.status}</span></div>
                            </div>
                            <p className="text-xs text-gray-400 mt-1">{factor.description}</p>
                        </div>
                    ))}
                </div>
            </Card>
        </div>
    );
};

const SettingsView: React.FC = () => (
     <div className="space-y-6 max-w-2xl mx-auto">
        <h2 className="text-3xl font-bold text-white tracking-wider">Settings</h2>
         <Card title="Profile">
            <p className="text-gray-400">Name: <span className="text-white">The Visionary</span></p>
            <p className="text-gray-400">Email: <span className="text-white">visionary@demobank.com</span></p>
         </Card>
         <Card title="Notification Preferences">
             <div className="flex justify-between items-center"><p>Large Transaction Alerts</p><input type="checkbox" className="toggle toggle-sm toggle-cyan" defaultChecked /></div>
             <div className="flex justify-between items-center"><p>Budget Warnings</p><input type="checkbox" className="toggle toggle-sm toggle-cyan" defaultChecked /></div>
             <div className="flex justify-between items-center"><p>AI Insight Notifications</p><input type="checkbox" className="toggle toggle-sm toggle-cyan" /></div>
         </Card>
         <Card title="Theme">
             <p className="text-sm text-gray-400">Theme settings are managed in the <span className="font-semibold text-cyan-300">Personalization</span> view.</p>
         </Card>
    </div>
);

const PersonalizationView: React.FC = () => {
    const context = useContext(DataContext);
    const [prompt, setPrompt] = useState('An isolated lighthouse on a stormy sea, with a powerful beam of light cutting through the darkness.');
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState('');
    const [suggestedTheme, setSuggestedTheme] = useState<{ name: string, justification: string, type: IllusionType | 'image', url?: string } | null>(null);


    if (!context) {
        throw new Error("PersonalizationView must be within a DataProvider.");
    }
    const { setCustomBackgroundUrl, setActiveIllusion, activeIllusion } = context;

    const handleGenerate = async () => {
        if (!prompt) return;
        setIsLoading(true);
        setError('');
        try {
            const ai = new GoogleGenAI({ apiKey: process.env.API_KEY as string });
            const response = await ai.models.generateImages({
                model: 'imagen-4.0-generate-001',
                prompt: prompt,
                config: { numberOfImages: 1, outputMimeType: 'image/jpeg' },
            });
            const base64ImageBytes: string | undefined = response?.generatedImages?.[0]?.image?.imageBytes;
            if (base64ImageBytes) {
                const imageUrl = `data:image/jpeg;base64,${base64ImageBytes}`;
                setCustomBackgroundUrl(imageUrl);
            } else {
                 setError("Sorry, the AI did not return an image. Please try a different prompt.");
            }
        } catch (err) {
            console.error("Image generation error:", err);
            setError("Sorry, I couldn't generate the image. Please try again.");
        } finally {
            setIsLoading(false);
        }
    };
    
    const illusionOptions: { id: IllusionType, name: string }[] = [
        { id: 'none', name: 'None' },
        { id: 'aurora', name: 'Aurora' },
    ];
    
    const handleSuggestion = () => {
        setSuggestedTheme({
            name: "Tropical Sunset",
            justification: "Your 'Cyberpunk Vacation' savings goal inspired me to find a theme that matches your dream destination.",
            type: 'image',
            url: '/IMG_5610.webp' // Using a preloaded image for the suggestion
        });
    }
    
    const applySuggestion = () => {
        if (suggestedTheme) {
            if (suggestedTheme.type === 'image' && suggestedTheme.url) {
                setCustomBackgroundUrl(suggestedTheme.url);
            } else if (suggestedTheme.type === 'aurora' || suggestedTheme.type === 'none') {
                 setActiveIllusion(suggestedTheme.type);
            }
        }
    }


    return (
        <div className="space-y-6">
            <Card title="Heuristic API Theme Suggestions">
                <div className="flex flex-col items-center text-center">
                    {!suggestedTheme ? (
                        <>
                         <p className="text-gray-400 mb-4">Let the Heuristic API suggest a personalized theme based on your financial goals and activity.</p>
                         <button onClick={handleSuggestion} className="px-4 py-2 bg-cyan-600/50 hover:bg-cyan-600 text-white rounded-lg text-sm">Suggest a Theme</button>
                        </>
                    ) : (
                        <div>
                             <h4 className="font-semibold text-cyan-300">Theme Suggestion: {suggestedTheme.name}</h4>
                             <p className="text-sm text-gray-400 italic my-2">"{suggestedTheme.justification}"</p>
                             <button onClick={applySuggestion} className="px-4 py-2 bg-cyan-600 hover:bg-cyan-700 text-white rounded-lg text-sm">Apply Theme</button>
                        </div>
                    )}
                </div>
            </Card>
            <div className={`bg-gray-800/50 backdrop-blur-sm border border-gray-700/60 rounded-xl shadow-lg p-6`}>
                <h3 className="text-xl font-semibold text-gray-100 mb-4">Generate App Background</h3>
                <p className="text-gray-400 mb-4">Describe the background you want to see, and let AI create it for you. This will disable any active dynamic visual.</p>
                <div className="space-y-4">
                    <textarea
                        value={prompt}
                        onChange={(e) => setPrompt(e.target.value)}
                        placeholder="e.g., A calm zen garden with a flowing river"
                        className="w-full h-24 bg-gray-700/50 border border-gray-600 rounded-lg px-4 py-2 text-white focus:outline-none focus:ring-2 focus:ring-cyan-500"
                        disabled={isLoading}
                    />
                    <button
                        onClick={handleGenerate}
                        disabled={isLoading || !prompt}
                        className="w-full flex justify-center py-3 px-4 border border-transparent rounded-lg shadow-sm text-sm font-medium text-white bg-cyan-600 hover:bg-cyan-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-cyan-500 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        {isLoading ? 'Generating...' : 'Generate Background'}
                    </button>
                    {error && <p className="text-red-400 text-center">{error}</p>}
                </div>
            </div>
             <div className={`bg-gray-800/50 backdrop-blur-sm border border-gray-700/60 rounded-xl shadow-lg p-6`}>
                <h3 className="text-xl font-semibold text-gray-100 mb-4">Dynamic Visuals</h3>
                <p className="text-gray-400 mb-4">Choose a dynamic, reality-bending background for the app. This will override any generated background image.</p>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    {illusionOptions.map(option => (
                        <button 
                            key={option.id}
                            onClick={() => setActiveIllusion(option.id)}
                            className={`py-3 px-4 rounded-lg text-sm font-medium transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-800 focus:ring-cyan-500
                                ${activeIllusion === option.id 
                                    ? 'bg-cyan-600 text-white shadow-lg' 
                                    : 'bg-gray-700/50 hover:bg-gray-700 text-gray-300'
                                }`}
                        >
                            {option.name}
                        </button>
                    ))}
                </div>
            </div>
        </div>
    );
};

const CardCustomizationView: React.FC = () => {
    const [baseImage, setBaseImage] = useState<string | null>(null);
    const [prompt, setPrompt] = useState('Add a phoenix rising from the center, with its wings made of glowing data streams.');
    const [generatedImage, setGeneratedImage] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState('');
    const [cardStory, setCardStory] = useState('');
    const [isStoryLoading, setIsStoryLoading] = useState(false);

    // New states for interactive effects
    const [metallic, setMetallic] = useState(50); // 0-100
    const [holo, setHolo] = useState(false);

    const fileToBase64 = (file: File): Promise<string> => {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.readAsDataURL(file);
            reader.onload = () => resolve((reader.result as string).split(',')[1]);
            reader.onerror = error => reject(error);
        });
    };

    const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            const file = e.target.files[0];
            const base64 = await fileToBase64(file);
            setBaseImage(`data:${file.type};base64,${base64}`);
            setGeneratedImage(null); // Clear previous generation
        }
    };

    const handleGenerate = async () => {
        if (!baseImage || !prompt) return;
        setIsLoading(true);
        setError('');
        setGeneratedImage(null);
        try {
            const ai = new GoogleGenAI({ apiKey: process.env.API_KEY as string });
            const base64Data = baseImage.split(',')[1];
            const mimeType = baseImage.match(/:(.*?);/)?.[1] || 'image/jpeg';
            
            const response = await ai.models.generateContent({
                model: 'gemini-2.5-flash-image-preview',
                contents: {
                    parts: [
                        { inlineData: { data: base64Data, mimeType: mimeType } },
                        { text: prompt },
                    ],
                },
                config: {
                    responseModalities: [Modality.IMAGE, Modality.TEXT],
                },
            });

            const imagePart = response.candidates?.[0]?.content?.parts?.find(part => part.inlineData);
            if (imagePart?.inlineData) {
                const newBase64 = imagePart.inlineData.data;
                setGeneratedImage(`data:${imagePart.inlineData.mimeType};base64,${newBase64}`);
            } else {
                 setError("The AI didn't return an image. Try a different prompt.");
            }
        } catch (err) {
            console.error("Image editing error:", err);
            setError("Sorry, I couldn't edit the image. Please try again.");
        } finally {
            setIsLoading(false);
        }
    };

     const generateCardStory = async () => {
        setIsStoryLoading(true);
        setCardStory('');
        try {
            const ai = new GoogleGenAI({ apiKey: process.env.API_KEY as string });
            const storyPrompt = `Based on this generative AI prompt for a credit card design, write a short, inspiring "Card Story" (2-3 sentences) about what this card represents.
Prompt: "${prompt}"
Effects: ${metallic > 0 ? 'Metallic sheen, ' : ''}${holo ? 'Holographic effect' : ''}`;
            const response = await ai.models.generateContent({
                model: 'gemini-2.5-flash',
                contents: storyPrompt
            });
            setCardStory(response.text ?? "Could not generate a story for this design.");
        } catch (err) {
            console.error("Card story generation error:", err);
            setCardStory("Could not generate a story for this design.");
        } finally {
            setIsStoryLoading(false);
        }
    };


    const displayImage = generatedImage || baseImage;
    const cardStyle: React.CSSProperties = {
        '--metallic-sheen': `${metallic}%`,
    } as React.CSSProperties;

    return (
        <div className="space-y-6">
             <div className={`bg-gray-800/50 backdrop-blur-sm border border-gray-700/60 rounded-xl shadow-lg p-6`}>
                <h3 className="text-xl font-semibold text-gray-100 mb-4">Design Your Card</h3>
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
                    <div>
                         <p className="text-gray-400 mb-4">Upload a base image, describe your changes, and add physical effects.</p>
                         <div className="space-y-4">
                             <input type="file" accept="image/*" onChange={handleFileChange} className="block w-full text-sm text-gray-400 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-cyan-600/50 file:text-cyan-200 hover:file:bg-cyan-600"/>
                             <textarea
                                value={prompt}
                                onChange={(e) => setPrompt(e.target.value)}
                                placeholder="e.g., Make this image look like a watercolor painting"
                                className="w-full h-24 bg-gray-700/50 border border-gray-600 rounded-lg px-4 py-2 text-white focus:outline-none focus:ring-2 focus:ring-cyan-500"
                                disabled={isLoading || !baseImage}
                            />
                             <button
                                onClick={handleGenerate}
                                disabled={isLoading || !baseImage || !prompt}
                                className="w-full flex justify-center py-3 px-4 border border-transparent rounded-lg shadow-sm text-sm font-medium text-white bg-cyan-600 hover:bg-cyan-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-cyan-500 disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                {isLoading ? 'Generating...' : 'Generate Image'}
                            </button>
                            {error && <p className="text-red-400 text-center">{error}</p>}
                         </div>
                    </div>
                    <div className="flex flex-col items-center">
                        <p className="text-gray-400 mb-2">Card Preview</p>
                        <div style={cardStyle} className={`w-full max-w-sm aspect-[85.6/54] rounded-xl bg-gray-900/50 overflow-hidden shadow-2xl border border-gray-600 flex items-center justify-center relative ${holo ? 'holo-effect' : ''}`}>
                            <div className="absolute inset-0 metallic-overlay" style={{ opacity: metallic / 200 }}></div>
                            {isLoading && <div className="text-cyan-300">Generating...</div>}
                            {!isLoading && displayImage && <img src={displayImage} alt="Card Preview" className="w-full h-full object-cover"/>}
                            {!isLoading && !displayImage && <div className="text-gray-500">Upload an image to start</div>}
                        </div>
                    </div>
                </div>
            </div>
             <div className={`bg-gray-800/50 backdrop-blur-sm border border-gray-700/60 rounded-xl shadow-lg p-6`}>
                <h3 className="text-xl font-semibold text-gray-100 mb-4">Add Physical Effects</h3>
                <div className="space-y-4">
                    <div>
                        <label className="text-gray-300">Metallic Sheen: {metallic}%</label>
                        <input type="range" min="0" max="100" value={metallic} onChange={e => setMetallic(Number(e.target.value))} className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer" />
                    </div>
                    <div className="flex items-center justify-between">
                         <label className="text-gray-300">Holographic Effect</label>
                         <input type="checkbox" checked={holo} onChange={e => setHolo(e.target.checked)} className="toggle toggle-sm toggle-cyan" />
                    </div>
                </div>
            </div>
             <Card title="AI-Generated Card Story">
                {isStoryLoading ? <p>Generating story...</p> : cardStory ? <p className="text-gray-300 italic">"{cardStory}"</p> : <p className="text-gray-400">Generate a story for your unique card design.</p>}
                 <button onClick={generateCardStory} disabled={isStoryLoading} className="mt-4 px-4 py-2 bg-cyan-600/50 hover:bg-cyan-600 text-white rounded-lg text-sm">
                    {isStoryLoading ? 'Writing...' : 'Generate Story'}
                </button>
             </Card>
            <style>{`
                .toggle-cyan:checked { background-color: #06b6d4; }
                .metallic-overlay {
                    background: linear-gradient(110deg, rgba(255,255,255,0) 40%, rgba(255,255,255,0.4) 50%, rgba(255,255,255,0) 60%);
                    mix-blend-mode: overlay;
                    pointer-events: none;
                }
                .holo-effect {
                    position: relative;
                    overflow: hidden;
                }
                .holo-effect::before {
                    content: '';
                    position: absolute;
                    top: -50%; left: -50%;
                    width: 200%; height: 200%;
                    background: linear-gradient(110deg, transparent 20%, #ff00ff, #00ffff, #ffff00, #ff00ff, transparent 80%);
                    animation: holo-spin 8s linear infinite;
                    opacity: 0.2;
                    mix-blend-mode: screen;
                }
                @keyframes holo-spin {
                    from { transform: rotate(0deg); }
                    to { transform: rotate(360deg); }
                }
            `}</style>
        </div>
    );
};

// ================================================================================================
// NEW AI AD STUDIO VIEW COMPONENT
// ================================================================================================
// FIX: Moved pollingMessages outside the component to prevent it from being redeclared on every render, which could cause issues with useEffect dependencies.
const pollingMessages = [
    "Initializing Veo 2.0 model...",
    "Analyzing prompt semantics...",
    "Generating initial keyframes...",
    "Rendering motion vectors...",
    "Upscaling to high resolution...",
    "Adding audio layer...",
    "Finalizing video file..."
];

const AIAdStudioView: React.FC = () => {
    type GenerationState = 'idle' | 'generating' | 'polling' | 'done' | 'error';

    const [prompt, setPrompt] = useState('A neon hologram of a cat driving a futuristic car at top speed through a cyberpunk city.');
    const [style, setStyle] = useState('Cinematic');
    const [length, setLength] = useState('15s');
    const [voice, setVoice] = useState('Energetic Male');
    
    const [generationState, setGenerationState] = useState<GenerationState>('idle');
    const [videoUrl, setVideoUrl] = useState<string | null>(null);
    const [error, setError] = useState('');
    const [adQualityScore, setAdQualityScore] = useState(0);
    const [ctaSuggestions, setCtaSuggestions] = useState<string[]>([]);
    const [isCtaLoading, setIsCtaLoading] = useState(false);

    const [pollingMessageIndex, setPollingMessageIndex] = useState(0);

    useEffect(() => {
        // Mock Ad Quality Score calculation
        let score = 0;
        if (prompt.length > 20) score += 25;
        if (prompt.length > 50) score += 25;
        if (style !== 'Default') score += 15;
        if (length === '15s') score += 10;
        if (voice !== 'None') score += 10;
        setAdQualityScore(Math.min(99, score + Math.floor(Math.random() * 15)));
    }, [prompt, style, length, voice]);

    useEffect(() => {
        // FIX: The type `NodeJS.Timeout` is not available in browser environments.
        // This has been refactored to use type inference, which correctly identifies the interval ID as a `number`.
        // This also fixes a potential bug where `clearInterval` could be called on an uninitialized variable.
        if (generationState === 'polling') {
            const interval = setInterval(() => {
                setPollingMessageIndex(prev => (prev + 1) % pollingMessages.length);
            }, 2500);
            return () => clearInterval(interval);
        }
    }, [generationState]);

    // Cleanup effect for blob URL
    useEffect(() => {
        return () => {
            if (videoUrl && videoUrl.startsWith('blob:')) {
                URL.revokeObjectURL(videoUrl);
            }
        };
    }, [videoUrl]);


    const handleGenerate = async () => {
        setGenerationState('generating');
        setError('');
        if (videoUrl && videoUrl.startsWith('blob:')) {
            URL.revokeObjectURL(videoUrl);
        }
        setVideoUrl(null);
        setCtaSuggestions([]);
        setPollingMessageIndex(0);

        try {
            const ai = new GoogleGenAI({ apiKey: process.env.API_KEY as string });
            const fullPrompt = `${prompt}, ${style} style, high detail, a video that is ${length} long, with an ${voice} voiceover.`;
            
            let operation = await ai.models.generateVideos({
                model: 'veo-2.0-generate-001',
                prompt: fullPrompt,
                config: { numberOfVideos: 1 }
            });

            setGenerationState('polling');

            while (!operation.done) {
                await new Promise(resolve => setTimeout(resolve, 10000));
                operation = await ai.operations.getVideosOperation({ operation: operation });
            }
            
            // @ts-ignore
            if (operation.error) {
                // @ts-ignore
                throw new Error(operation.error.message || "An unknown error occurred during video generation.");
            }
            
            // @ts-ignore
            const downloadLink = operation.response?.generatedVideos?.[0]?.video?.uri;
            
            if (downloadLink) {
                const response = await fetch(`${downloadLink}&key=${process.env.API_KEY}`);
                if (!response.ok) {
                    throw new Error('Failed to fetch the generated video file from the temporary URL.');
                }
                const videoBlob = await response.blob();
                const objectUrl = URL.createObjectURL(videoBlob);
                setVideoUrl(objectUrl);
                setGenerationState('done');
            } else {
                throw new Error("Video generation completed, but no download link was returned.");
            }

        } catch (err: any) {
            console.error("Video generation error:", err);
            setError(err.message || "An unexpected error occurred. Please try again.");
            setGenerationState('error');
        }
    };
    
    const handleDownload = () => {
        if (!videoUrl) return;
        const a = document.createElement('a');
        a.href = videoUrl;
        a.download = `DemoBank_AI_Ad_${Date.now()}.mp4`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
    };

     const generateCTAs = async () => {
        setIsCtaLoading(true);
        try {
            const ai = new GoogleGenAI({ apiKey: process.env.API_KEY as string });
            const ctaPrompt = `For a video ad about "${prompt}", generate 3 short, catchy call-to-action phrases.`;
            const response = await ai.models.generateContent({model: 'gemini-2.5-flash', contents: ctaPrompt});
            if (response.text) {
                setCtaSuggestions(response.text.split('\n').map(s => s.replace(/^- /, '')).filter(Boolean));
            }
        } catch (err) {
            console.error("CTA generation error:", err);
        } finally {
            setIsCtaLoading(false);
        }
    };
    
    useEffect(() => {
        if(generationState === 'done') {
            generateCTAs();
        }
    }, [generationState]);

    const mockThumbnails = ['/thumb1.webp', '/thumb2.webp', '/thumb3.webp'];

    return (
        <div className="space-y-6">
            <Card title="AI Ad Studio" subtitle="Generate a custom video ad with Veo 2.0">
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    {/* Left Column: Controls */}
                    <div className="lg:col-span-1 space-y-4">
                        <textarea value={prompt} onChange={e => setPrompt(e.target.value)} placeholder="Describe your video..." className="w-full h-32 bg-gray-700/50 border border-gray-600 rounded-lg p-2 text-white" />
                        
                        <select value={style} onChange={e => setStyle(e.target.value)} className="w-full bg-gray-700/50 border border-gray-600 rounded-lg p-2 text-white">
                            <option>Cinematic</option><option>Vibrant</option><option>Monochrome</option><option>Surreal</option>
                        </select>
                        
                        <div className="grid grid-cols-2 gap-2">
                             <select value={length} onChange={e => setLength(e.target.value)} className="w-full bg-gray-700/50 border border-gray-600 rounded-lg p-2 text-white"><option>15s</option><option>30s</option><option>60s</option></select>
                             <select value={voice} onChange={e => setVoice(e.target.value)} className="w-full bg-gray-700/50 border border-gray-600 rounded-lg p-2 text-white"><option>Energetic Male</option><option>Calm Female</option></select>
                        </div>
                        
                        <Card title="Ad Quality Score" variant="outline">
                            <p className="text-center text-4xl font-bold text-cyan-300">{adQualityScore}%</p>
                            <p className="text-center text-xs text-gray-400 mt-1">Based on prompt detail & settings</p>
                        </Card>
                        
                        <button onClick={handleGenerate} disabled={generationState === 'generating' || generationState === 'polling'} className="w-full py-3 bg-cyan-600 hover:bg-cyan-700 text-white font-semibold rounded-lg disabled:opacity-50">
                             { (generationState === 'generating' || generationState === 'polling') ? 'Generating...' : 'Generate Ad' }
                        </button>
                    </div>

                    {/* Right Column: Output */}
                    <div className="lg:col-span-2">
                        {generationState === 'idle' && (
                            <Card title="Pre-Render Thumbnails">
                                <p className="text-sm text-gray-400 mb-4">Example stills based on similar prompts.</p>
                                <div className="grid grid-cols-3 gap-2">
                                    {mockThumbnails.map(thumb => <img key={thumb} src={thumb} className="rounded-lg aspect-video object-cover" />)}
                                </div>
                            </Card>
                        )}
                        {(generationState === 'generating' || generationState === 'polling') && (
                            <Card className="flex flex-col items-center justify-center h-full aspect-video">
                                <div className="relative w-24 h-24">
                                    <div className="absolute inset-0 border-4 border-cyan-500/30 rounded-full"></div>
                                    <div className="absolute inset-0 border-t-4 border-cyan-500 rounded-full animate-spin"></div>
                                </div>
                                <p className="mt-4 text-white font-semibold">Generating Video</p>
                                <p className="text-sm text-gray-400">{pollingMessages[pollingMessageIndex]}</p>
                            </Card>
                        )}
                         {generationState === 'error' && (
                            <Card className="flex flex-col items-center justify-center h-full aspect-video">
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-16 w-16 text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                                <p className="mt-4 text-white font-semibold">Generation Failed</p>
                                <p className="text-sm text-red-400 text-center max-w-xs">{error}</p>
                            </Card>
                        )}
                        {generationState === 'done' && videoUrl && (
                            <div className="space-y-4">
                                <video src={videoUrl} controls autoPlay loop className="w-full rounded-lg aspect-video"></video>
                                <button onClick={handleDownload} className="w-full py-2 bg-gray-600 hover:bg-gray-700 text-white rounded-lg">Download Video</button>
                                <Card title="AI-Suggested CTAs">
                                    {isCtaLoading ? <p>Generating...</p> : 
                                        <ul className="list-disc list-inside text-sm text-gray-300">
                                            {ctaSuggestions.map((cta, i) => <li key={i}>{cta}</li>)}
                                        </ul>
                                    }
                                </Card>
                            </div>
                        )}
                    </div>
                </div>
            </Card>
        </div>
    );
};
// FIX: Completed the CryptoView component which was incomplete and causing syntax errors.
const CryptoView: React.FC = () => {
    const context = useContext(DataContext);
    if (!context) throw new Error("CryptoView must be within a DataProvider.");
    
    const { cryptoAssets, paymentOperations, walletInfo, virtualCard, connectWallet, issueCard, buyCrypto, nftAssets, mintNFT, mintToken, initiatePayment } = context;

    const [buyAmount, setBuyAmount] = useState('1000');
    
    const totalCryptoValue = cryptoAssets.reduce((acc, asset) => acc + asset.value, 0);

    const chartData = useMemo(() => cryptoAssets.map(a => ({ ...a })), [cryptoAssets]);

    return (
        <div className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <Card title="Crypto Portfolio" className="lg:col-span-2">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
                        <div className="h-64">
                             <ResponsiveContainer width="100%" height="100%">
                                <PieChart>
                                <Pie data={chartData} cx="50%" cy="50%" labelLine={false} outerRadius="80%" fill="#8884d8" dataKey="value" nameKey="ticker">
                                    {chartData.map((entry, index) => <Cell key={`cell-${index}`} fill={entry.color} />)}
                                </Pie>
                                <RechartsTooltip contentStyle={{ backgroundColor: 'rgba(31, 41, 55, 0.8)', borderColor: '#4b5563' }} />
                                </PieChart>
                            </ResponsiveContainer>
                        </div>
                        <div>
                            <p className="text-sm text-gray-400">Total Value</p>
                            <p className="text-4xl font-bold text-white">${totalCryptoValue.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</p>
                        </div>
                    </div>
                </Card>
                <Card title="Actions">
                    <div className="space-y-3">
                         {!walletInfo && <button onClick={connectWallet} className="w-full py-2 bg-cyan-600 hover:bg-cyan-700 text-white rounded-lg">Connect Web3 Wallet</button>}
                         {walletInfo && !virtualCard && <button onClick={issueCard} className="w-full py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg">Issue Virtual Card</button>}
                         {walletInfo && <button onClick={() => buyCrypto(parseFloat(buyAmount), 'BTC')} className="w-full py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg">Buy Crypto</button>}
                    </div>
                </Card>
            </div>
            <Card title="Your Assets">
                <div className="space-y-2">
                    {cryptoAssets.map((asset: CryptoAsset) => (
                        <div key={asset.ticker} className="flex justify-between items-center p-2 bg-gray-800/50 rounded-lg">
                            <div className="flex items-center gap-3">
                                <div className="w-8 h-8 rounded-full" style={{ backgroundColor: asset.color }}></div>
                                <div>
                                    <p className="font-semibold text-white">{asset.name} ({asset.ticker})</p>
                                    <p className="text-sm text-gray-400 font-mono">{asset.amount.toFixed(4)}</p>
                                </div>
                            </div>
                            <p className="font-semibold text-white font-mono">${asset.value.toLocaleString()}</p>
                        </div>
                    ))}
                </div>
            </Card>
            <Card title="Your NFT Collection">
                {nftAssets.length > 0 ? (
                    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                        {nftAssets.map((nft: NFTAsset) => (
                            <div key={nft.id} className="bg-gray-800/50 rounded-lg overflow-hidden border border-gray-700/50">
                                <img src={nft.imageUrl} alt={nft.name} className="w-full h-32 object-cover" />
                                <div className="p-3">
                                    <h5 className="text-sm font-semibold text-white truncate">{nft.name}</h5>
                                    <p className="text-xs text-gray-400 mt-1 truncate">{nft.description}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                ) : (
                    <p className="text-center text-gray-500 py-8">You haven't minted any NFTs yet. Mint a post from the Ecosystem Hub to start your collection!</p>
                )}
            </Card>
        </div>
    );
};

const GoalsView: React.FC = () => <div>Goals View</div>;
const GenesisEngineView: React.FC = () => <div>Genesis Engine View</div>;
const ComplianceView: React.FC = () => <div>Compliance View</div>;
const AnomaliesView: React.FC = () => <div>Anomalies View</div>;

// The main component that orchestrates the entire UI.
export const App: React.FC = () => {
  const [activeView, setActiveView] = useState<View>(View.EcosystemHub);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  // FIX: Added state to track the previous view for contextual AI conversations.
  const [previousView, setPreviousView] = useState<View | null>(null);
  
  const { toastNotifications, customBackgroundUrl, activeIllusion } = useContext(DataContext)!;

  const handleSetView = (view: View) => {
    setPreviousView(activeView);
    setActiveView(view);
  }
  
  const renderView = () => {
    switch (activeView) {
      case View.EcosystemHub: return <EcosystemHubView />;
      case View.Transactions: return <TransactionsView />;
      case View.SendMoney: return <SendMoneyView setActiveView={handleSetView} />;
      case View.Budgets: return <BudgetsView />;
      case View.Investments: return <InvestmentsView />;
      case View.SASPlatforms: return <TheVisionView />;
      case View.AIAdvisor: return <AIAdvisorView previousView={previousView} />;
      case View.QuantumWeaver: return <QuantumWeaverView />;
      case View.GenesisEngine: return <GenesisEngineView />;
      case View.AIAdStudio: return <AIAdStudioView />;
      case View.Crypto: return <CryptoView />;
      case View.Goals: return <GoalsView />;
      case View.Marketplace: return <MarketplaceView />;
      case View.Personalization: return <PersonalizationView />;
      case View.CardCustomization: return <CardCustomizationView />;
      case View.Security: return <SecurityView />;
      case View.OpenBanking: return <OpenBankingView />;
      case View.CorporateDashboard: return <CorporateCommandView setActiveView={handleSetView} />;
      case View.APIIntegration: return <APIIntegrationView />;
      case View.APIConsole: return <APIConsoleView />;
      case View.Rewards: return <RewardsView />;
      case View.CreditHealth: return <CreditHealthView />;
      case View.Settings: return <SettingsView />;
      case View.PaymentOrders: return <PaymentOrdersView />;
      case View.Counterparties: return <CounterpartiesView />;
      case View.Invoices: return <InvoicesView />;
      case View.Compliance: return <ComplianceView />;
      case View.Anomalies: return <AnomaliesView />;
      case View.ControlCenter: return <ControlCenterView />;
      case View.AIAgentNetwork: return <AIAgentNetworkView />;
      case View.SimulationEngine: return <SimulationEngineView />;
      default: return <EcosystemHubView />;
    }
  };
  
  // A simple dismiss handler for toasts.
  const dismissToast = (id: number) => {
      // In a real app this would update state in DataContext.
      console.log(`Dismissing toast ${id}`);
  }

  return (
    <div className="min-h-screen bg-gray-900 text-gray-100 font-sans transition-colors duration-500 relative">
      <div 
        className="absolute inset-0 bg-cover bg-center bg-no-repeat transition-opacity duration-1000"
        style={{ 
          backgroundImage: customBackgroundUrl ? `url(${customBackgroundUrl})` : 'none',
          opacity: customBackgroundUrl ? 0.3 : 0
        }}
      ></div>
      {activeIllusion === 'aurora' && (
        <div className="aurora-container fixed inset-0 overflow-hidden opacity-40">
            <div className="aurora aurora-1"></div>
            <div className="aurora aurora-2"></div>
            <div className="aurora aurora-3"></div>
        </div>
      )}
      <div className="absolute inset-0 bg-gradient-to-b from-gray-900/80 via-gray-900/90 to-black"></div>

      <div className="flex h-screen relative z-10">
        <Sidebar activeView={activeView} setActiveView={handleSetView} isOpen={isSidebarOpen} setIsOpen={setIsSidebarOpen} />
        <div className="flex-1 flex flex-col overflow-hidden">
          <Header onMenuClick={() => setIsSidebarOpen(true)} setActiveView={handleSetView} />
          <main className="flex-1 overflow-y-auto p-6 lg:p-8">
            {renderView()}
          </main>
        </div>
      </div>
      <VoiceControl setActiveView={handleSetView} />
    </div>
  );
};