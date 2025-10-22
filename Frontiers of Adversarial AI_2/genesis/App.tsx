
import React, { useState, useEffect } from 'react';
import LoadingSpinner from '../components/LoadingSpinner';
import { RocketIcon, CheckCircleIcon, FileTextIcon, BarChartIcon, ShieldIcon, BriefcaseIcon, DollarSignIcon, CodeIcon } from '../components/IconComponents';

const genesisSteps = [
    "Parsing philosophical intent...",
    "Defining core principles...",
    "Synthesizing adversarial concepts: Dreamer vs. Realist...",
    "Drafting Public Trust Charter...",
    "Architecting multi-agent AI system...",
    "Modeling economic impact and job creation...",
    "Mapping third-party API ecosystem...",
    "Designing national rollout roadmap...",
    "Manifesting blueprint..."
];

const SectionCard: React.FC<{ title: string; icon: React.ReactNode; children: React.ReactNode }> = ({ title, icon, children }) => (
    <div className="bg-gray-800/50 border border-gray-700 rounded-lg">
        <div className="p-4 border-b border-gray-700 flex items-center gap-3">
            <div className="text-purple-400">{icon}</div>
            <h3 className="text-xl font-bold text-gray-100">{title}</h3>
        </div>
        <div className="p-6 prose prose-invert prose-sm max-w-none text-gray-300">
            {children}
        </div>
    </div>
);


const GenesisOutput: React.FC = () => (
  <div className="animate-fade-in space-y-8">
    <div className="text-center p-6 bg-gray-800/50 rounded-lg border border-purple-500/30">
        <h2 className="text-3xl font-bold text-center text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-teal-400">
            Project Genesis: A Public Utility for Prosperity
        </h2>
        <p className="text-gray-400 mt-2">A complete architectural schematic and living blueprint, manifested from your intent.</p>
    </div>

    <SectionCard title="Core Protocol" icon={<RocketIcon className="w-6 h-6" />}>
        <p>A detailed specification for the multi-agent AI system, built on the adversarial synthesis of a "Dreamer" (creative, expansive) and a "Realist" (data-driven, critical) persona. This core ensures every generated business is both visionary and viable.</p>
    </SectionCard>
    
    <SectionCard title="Public Trust Charter" icon={<ShieldIcon className="w-6 h-6" />}>
        <p>A complete legal and ethical framework for a public-private partnership, establishing the engine as a national asset. It guarantees user data sovereignty, platform neutrality, and a commitment to serving the public good over commercial interests.</p>
    </SectionCard>
    
    <SectionCard title="National Rollout Roadmap" icon={<BriefcaseIcon className="w-6 h-6" />}>
        <p>A phased, five-year implementation plan, from a "Vanguard Program" for military veterans to full national availability. The roadmap prioritizes deployment to economically disadvantaged regions to maximize social impact.</p>
    </SectionCard>

    <SectionCard title="Economic Impact Model" icon={<BarChartIcon className="w-6 h-6" />}>
        <p>A dynamic, real-time forecast of job creation and GDP contribution. The model projects the creation of over 650,000 new jobs and a $26 billion boost to the GDP within the first five years of full operation.</p>
    </SectionCard>
    
    <SectionCard title="API Ecosystem" icon={<CodeIcon className="w-6 h-6" />}>
        <p>A visual map of every third-party integration, from legal services like Stripe Atlas to e-commerce platforms like Shopify and payment processors like Stripe. This ensures a seamless bridge from digital plan to operational reality.</p>
    </SectionCard>
  </div>
);

const GenesisApp: React.FC = () => {
    const [prompt, setPrompt] = useState('');
    const [isGenerating, setIsGenerating] = useState(false);
    const [isComplete, setIsComplete] = useState(false);
    const [currentStep, setCurrentStep] = useState('');

    useEffect(() => {
        let stepIndex = 0;
        let interval: number;
        if (isGenerating) {
            setCurrentStep(genesisSteps[0]);
            interval = window.setInterval(() => {
                stepIndex++;
                if (stepIndex < genesisSteps.length) {
                    setCurrentStep(genesisSteps[stepIndex]);
                } else {
                    clearInterval(interval);
                    setIsGenerating(false);
                    setIsComplete(true);
                }
            }, 800);
        }
        return () => clearInterval(interval);
    }, [isGenerating]);

    const handleManifest = async () => {
        if (!prompt.trim()) return;
        setIsGenerating(true);
        setIsComplete(false);
    };
    
    const handleReset = () => {
        setPrompt('');
        setIsComplete(false);
        setIsGenerating(false);
        setCurrentStep('');
    }

    const defaultPrompt = "I need to build a system that can build systems. A self-perpetuating engine for economic empowerment, designed to find the spark of purpose in an individual and provide the full, immediate architecture for its realization. It must be a public utility for hope. It must be perfectly executed, a seamless bridge from human intent to economic reality. It must be my legacy.";

    return (
        <div className="max-w-4xl mx-auto">
            {!isComplete && !isGenerating && (
                <div className="p-6 my-6 bg-gray-800/50 rounded-lg border border-gray-700 animate-fade-in">
                    <div className="text-center mb-6">
                         <h2 className="text-2xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-teal-400">
                            The Genesis Engine
                        </h2>
                        <p className="text-gray-400 mt-1">What great system will you build?</p>
                    </div>
                     <textarea
                        value={prompt}
                        onChange={(e) => setPrompt(e.target.value)}
                        placeholder={defaultPrompt}
                        className="w-full bg-gray-900 border border-gray-600 rounded-md p-3 focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition duration-200 resize-none h-40 text-gray-100"
                    />
                    <button
                        onClick={handleManifest}
                        disabled={!prompt.trim()}
                        className="mt-4 w-full flex items-center justify-center gap-2 bg-gradient-to-r from-purple-600 to-blue-600 text-white font-bold py-3 px-4 rounded-md hover:from-purple-700 hover:to-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition duration-300"
                    >
                        Manifest <RocketIcon className="w-5 h-5"/>
                    </button>
                </div>
            )}

            {isGenerating && (
                <div className="text-center p-8 my-6 bg-gray-800/50 rounded-lg border border-dashed border-purple-500/50 animate-fade-in">
                    <LoadingSpinner />
                    <p className="mt-4 text-purple-300 font-semibold animate-pulse">{currentStep}</p>
                    <p className="text-xs text-gray-500 mt-2">The engine is turning intent into reality. Please wait.</p>
                </div>
            )}
            
            {isComplete && 
                <div className="my-6">
                    <GenesisOutput />
                    <button
                        onClick={handleReset}
                        className="mt-8 w-full bg-gray-600 hover:bg-gray-700 text-white font-semibold py-2 px-4 rounded-md transition duration-200"
                    >
                        Manifest Another System
                    </button>
                </div>
            }
        </div>
    );
};

export default GenesisApp;
