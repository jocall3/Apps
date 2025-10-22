// components/views/platform/DemoBankSocialView.tsx
import React, { useState, useEffect, useMemo } from 'react';
import Card from '../../Card';
import { BarChart, Bar, XAxis, YAxis, Tooltip, Legend, ResponsiveContainer, AreaChart, Area } from 'recharts';
import { GoogleGenAI, Type } from "@google/genai";
import type { SocialPost, GeneratedCampaign, SocialMention } from '../../../types';

// Mock data, now used in one of the tabs
const engagementData = [
    { name: 'Week 1', engagement: 2200 }, { name: 'Week 2', engagement: 2800 },
    { name: 'Week 3', engagement: 2000 }, { name: 'Week 4', engagement: 2780 },
    { name: 'Week 5', engagement: 1890 }, { name: 'Week 6', engagement: 2390 },
];
const followerData = [
    { name: 'Jan', followers: 4000 }, { name: 'Feb', followers: 4300 },
    { name: 'Mar', followers: 5000 }, { name: 'Apr', followers: 5100 },
    { name: 'May', followers: 5500 }, { name: 'Jun', followers: 6200 },
];
const initialPosts: SocialPost[] = [
    { id: '1', platform: 'X', content: 'Announcing our new AI-powered savings tools!', likes: 1200, shares: 350, date: '2h ago' },
    { id: '2', platform: 'LinkedIn', content: 'Our CEO discusses the future of finance and the vision behind the Creator\'s Co-Pilot, an instrument for building new realities.', likes: 850, shares: 120, date: '1d ago' },
    { id: '3', platform: 'Instagram', content: 'Behind the scenes at Demo Bank #fintech #ai #creator', likes: 2500, shares: 50, date: '2d ago' },
];
const mockMentions = [
    { user: '@innovator_jane', text: 'Just tried the Quantum Weaver to model my startup idea. Mind. Blown. Is there an API for this?'},
    { user: '@tech_skeptic', text: 'Another "AI bank"? How is @DemoBank any different from the others?'},
    { user: '@crypto_dave', text: 'The multi-currency account is slick, but when are you adding support for more stablecoins?'},
];


const DemoBankSocialView: React.FC = () => {
    const [activeTab, setActiveTab] = useState<'analytics' | 'mentions'>('analytics');
    const [isCampaignModalOpen, setCampaignModalOpen] = useState(false);
    const [mentions, setMentions] = useState<SocialMention[]>([]);
    const [replyingTo, setReplyingTo] = useState<string | null>(null);

    // Simulate a live feed of new mentions
    useEffect(() => {
        const interval = setInterval(() => {
            const randomMention = mockMentions[Math.floor(Math.random() * mockMentions.length)];
            const newMention: SocialMention = {
                id: `mention_${Date.now()}`,
                platform: 'X',
                user: randomMention.user,
                content: randomMention.text,
                timestamp: new Date(),
            };
            setMentions(prev => [newMention, ...prev.slice(0, 19)]);
        }, 8000); // New mention every 8 seconds
        return () => clearInterval(interval);
    }, []);

    const handleGenerateReply = async (mention: SocialMention) => {
        setReplyingTo(mention.id);
        try {
            const ai = new GoogleGenAI({ apiKey: process.env.API_KEY as string });
            const prompt = `You are a social media manager for Demo Bank. Your tone is helpful, professional, and slightly futuristic. Draft a concise reply to this user mention:\n\nUser ${mention.user} says: "${mention.content}"`;
            const response = await ai.models.generateContent({ model: 'gemini-2.5-flash', contents: prompt });
            setMentions(prev => prev.map(m => m.id === mention.id ? { ...m, aiReply: response.text } : m));
        } catch (error) {
            console.error("Error generating reply:", error);
            setMentions(prev => prev.map(m => m.id === mention.id ? { ...m, aiReply: "Sorry, I couldn't generate a reply." } : m));
        } finally {
            setReplyingTo(null);
        }
    };

    return (
        <>
            <div className="space-y-6">
                <div className="flex justify-between items-center">
                    <h2 className="text-3xl font-bold text-white tracking-wider">The Resonator (Social Command)</h2>
                    <button onClick={() => setCampaignModalOpen(true)} className="px-4 py-2 bg-cyan-600 hover:bg-cyan-700 text-white rounded-lg text-sm font-medium">✨ Generate AI Campaign</button>
                </div>

                <div className="flex border-b border-gray-700">
                    <button onClick={() => setActiveTab('analytics')} className={`px-4 py-2 text-sm ${activeTab === 'analytics' ? 'border-b-2 border-cyan-400 text-white' : 'text-gray-400'}`}>Analytics</button>
                    <button onClick={() => setActiveTab('mentions')} className={`px-4 py-2 text-sm ${activeTab === 'mentions' ? 'border-b-2 border-cyan-400 text-white' : 'text-gray-400'}`}>Live Mentions</button>
                </div>

                {activeTab === 'analytics' && <AnalyticsTab />}
                {activeTab === 'mentions' && <MentionsTab mentions={mentions} onGenerateReply={handleGenerateReply} replyingTo={replyingTo} />}
            </div>
            <CampaignGeneratorModal isOpen={isCampaignModalOpen} onClose={() => setCampaignModalOpen(false)} />
        </>
    );
};

const AnalyticsTab: React.FC = () => (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card title="Follower Growth">
            <ResponsiveContainer width="100%" height={300}><AreaChart data={followerData}><defs><linearGradient id="colorFollowers" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#8884d8" stopOpacity={0.8}/><stop offset="95%" stopColor="#8884d8" stopOpacity={0}/></linearGradient></defs><XAxis dataKey="name" stroke="#9ca3af" /><YAxis stroke="#9ca3af" /><Tooltip contentStyle={{ backgroundColor: 'rgba(31, 41, 55, 0.8)', borderColor: '#4b5563' }}/><Area type="monotone" dataKey="followers" stroke="#8884d8" fill="url(#colorFollowers)" /></AreaChart></ResponsiveContainer>
        </Card>
        <Card title="Weekly Engagement">
            <ResponsiveContainer width="100%" height={300}><BarChart data={engagementData}><XAxis dataKey="name" stroke="#9ca3af" /><YAxis stroke="#9ca3af" /><Tooltip contentStyle={{ backgroundColor: 'rgba(31, 41, 55, 0.8)', borderColor: '#4b5563' }}/><Legend /><Bar dataKey="engagement" fill="#82ca9d" /></BarChart></ResponsiveContainer>
        </Card>
    </div>
);

const MentionsTab: React.FC<{mentions: SocialMention[], onGenerateReply: (m: SocialMention) => void, replyingTo: string | null}> = ({ mentions, onGenerateReply, replyingTo }) => (
    <Card title="Live Mentions Feed">
        <div className="space-y-4 max-h-[60vh] overflow-y-auto pr-2">
            {mentions.map(mention => (
                <div key={mention.id} className="p-3 bg-gray-800/50 rounded-lg">
                    <div className="flex justify-between items-start">
                        <div><p className="font-semibold text-white">{mention.user}</p><p className="text-sm text-gray-300 mt-1">{mention.content}</p></div>
                        <p className="text-xs text-gray-500 flex-shrink-0 ml-4">{mention.timestamp.toLocaleTimeString()}</p>
                    </div>
                    {mention.aiReply ? (
                        <div className="mt-3 p-3 bg-gray-900/50 border-l-2 border-cyan-400"><p className="text-sm text-cyan-200 italic">{mention.aiReply}</p></div>
                    ) : (
                        <div className="mt-3 text-right"><button onClick={() => onGenerateReply(mention)} disabled={replyingTo === mention.id} className="text-xs px-3 py-1 bg-cyan-600/50 hover:bg-cyan-600 text-white rounded-lg disabled:opacity-50">{replyingTo === mention.id ? 'Thinking...' : 'Generate AI Reply'}</button></div>
                    )}
                </div>
            ))}
        </div>
    </Card>
);

const CampaignGeneratorModal: React.FC<{isOpen: boolean, onClose: () => void}> = ({isOpen, onClose}) => {
    const [prompt, setPrompt] = useState('The launch of our new AI-powered "Quantum Oracle" financial simulation feature.');
    const [isLoading, setIsLoading] = useState(false);
    const [campaign, setCampaign] = useState<GeneratedCampaign | null>(null);

    const handleGenerate = async () => {
        setIsLoading(true);
        setCampaign(null);
        try {
            const ai = new GoogleGenAI({ apiKey: process.env.API_KEY as string });
            const schema = {
                type: Type.OBJECT,
                properties: {
                    theme: { type: Type.STRING },
                    linkedinPost: { type: Type.STRING },
                    twitterThread: { type: Type.ARRAY, items: { type: Type.STRING } },
                    instagramCaption: { type: Type.STRING },
                }
            };
            const fullPrompt = `You are a senior marketing strategist for a futuristic bank called Demo Bank. Generate a multi-platform social media campaign for this topic: "${prompt}". Provide a campaign theme, a professional LinkedIn post, a 3-tweet thread, and a short, engaging Instagram caption with hashtags.`;
            const response = await ai.models.generateContent({ model: 'gemini-2.5-flash', contents: fullPrompt, config: { responseMimeType: "application/json", responseSchema: schema }});
            setCampaign(JSON.parse(response.text));
        } catch (error) {
            console.error(error);
        } finally {
            setIsLoading(false);
        }
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 backdrop-blur-sm" onClick={onClose}>
            <div className="bg-gray-800 rounded-lg shadow-2xl max-w-3xl w-full border border-gray-700" onClick={e=>e.stopPropagation()}>
                <div className="p-4 border-b border-gray-700"><h3 className="text-lg font-semibold text-white">AI Campaign Generator</h3></div>
                <div className="p-6 space-y-4 max-h-[80vh] overflow-y-auto">
                    <textarea value={prompt} onChange={e => setPrompt(e.target.value)} className="w-full h-20 bg-gray-700/50 p-2 rounded text-white" />
                    <button onClick={handleGenerate} disabled={isLoading} className="w-full py-2 bg-cyan-600 rounded disabled:opacity-50">{isLoading ? 'Generating...' : 'Generate Campaign'}</button>
                    {isLoading && <p className="text-center text-gray-400">The Resonator is composing your campaign...</p>}
                    {campaign && (
                        <div className="space-y-4">
                            <h4 className="text-xl font-bold text-cyan-300">Theme: {campaign.theme}</h4>
                            <Card title="LinkedIn Post"><p className="text-sm whitespace-pre-line">{campaign.linkedinPost}</p></Card>
                            <Card title="X (Twitter) Thread"><div className="space-y-2">{campaign.twitterThread.map((t,i) => <p key={i} className="text-sm pb-2 border-b border-gray-700 last:border-b-0">{i+1}/ {t}</p>)}</div></Card>
                            <Card title="Instagram Caption"><p className="text-sm whitespace-pre-line">{campaign.instagramCaption}</p></Card>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default DemoBankSocialView;
