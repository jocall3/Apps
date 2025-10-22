
import React, { useState, useCallback } from 'react';
import { Conversation, AppIdea, ActiveTab } from './types';
import { generateConversation, generateAppIdeaText, generateAppIdeaImage } from './services/geminiService';
import { saveToDrive } from './services/driveService';
import Header from './components/Header';
import DriveTokenInput from './components/DriveTokenInput';
import GeneratorTabs from './components/GeneratorTabs';
import ConversationGenerator from './components/ConversationGenerator';
import AppIdeaGenerator from './components/AppIdeaGenerator';

export default function App() {
    const [driveAccessToken, setDriveAccessToken] = useState<string>('');
    const [activeTab, setActiveTab] = useState<ActiveTab>('conversation');
    const [generatedConversation, setGeneratedConversation] = useState<Conversation | null>(null);
    const [generatedAppIdea, setGeneratedAppIdea] = useState<AppIdea | null>(null);
    const [isGenerating, setIsGenerating] = useState<boolean>(false);
    const [isSaving, setIsSaving] = useState<boolean>(false);
    const [error, setError] = useState<string | null>(null);
    const [saveSuccess, setSaveSuccess] = useState<string | null>(null);

    const handleTokenSubmit = (token: string) => {
        setDriveAccessToken(token);
        setError(null);
    };

    const clearMessages = () => {
        setError(null);
        setSaveSuccess(null);
    };
    
    const handleTabChange = (tab: ActiveTab) => {
        clearMessages();
        setActiveTab(tab);
        setGeneratedConversation(null);
        setGeneratedAppIdea(null);
    }

    const handleGenerateConversation = useCallback(async (topic: string, characters: string) => {
        clearMessages();
        setIsGenerating(true);
        setGeneratedConversation(null);
        try {
            const conversation = await generateConversation(topic, characters);
            setGeneratedConversation(conversation);
        } catch (e) {
            console.error(e);
            setError('Failed to generate conversation. Check the console for details.');
        } finally {
            setIsGenerating(false);
        }
    }, []);

    const handleGenerateAppIdea = useCallback(async (prompt: string) => {
        clearMessages();
        setIsGenerating(true);
        setGeneratedAppIdea(null);
        try {
            const appIdeaText = await generateAppIdeaText(prompt);
            setGeneratedAppIdea(appIdeaText); // Show text part first

            const imagePrompt = `A minimalist, modern app icon or logo for an application about: "${appIdeaText.name}". ${appIdeaText.imagePrompt}`;
            const imageDataUrl = await generateAppIdeaImage(imagePrompt);

            setGeneratedAppIdea(prev => prev ? { ...prev, imageDataUrl } : null);
        } catch (e) {
            console.error(e);
            setError('Failed to generate app idea. Check the console for details.');
        } finally {
            setIsGenerating(false);
        }
    }, []);

    const handleSave = async () => {
        if (!driveAccessToken) {
            setError('Please set your Google Drive access token first.');
            return;
        }
        clearMessages();
        setIsSaving(true);
        
        try {
            if (activeTab === 'conversation' && generatedConversation) {
                const content = `Title: ${generatedConversation.title}\n\n${generatedConversation.turns.map(t => `${t.character}: ${t.dialogue}`).join('\n')}`;
                await saveToDrive(driveAccessToken, `${generatedConversation.title}.txt`, 'text/plain', content);
                setSaveSuccess(`Conversation '${generatedConversation.title}.txt' saved to Google Drive.`);
            } else if (activeTab === 'app' && generatedAppIdea) {
                const textContent = `App Name: ${generatedAppIdea.name}\n\nDescription: ${generatedAppIdea.description}\n\nKey Features:\n- ${generatedAppIdea.features.join('\n- ')}`;
                await saveToDrive(driveAccessToken, `${generatedAppIdea.name}.txt`, 'text/plain', textContent);

                if (generatedAppIdea.imageDataUrl) {
                    await saveToDrive(driveAccessToken, `${generatedAppIdea.name} - Logo.png`, 'image/png', generatedAppIdea.imageDataUrl);
                }
                setSaveSuccess(`App idea '${generatedAppIdea.name}' and its logo saved to Google Drive.`);
            }
        } catch (e) {
            console.error(e);
            setError('Failed to save to Google Drive. Is your access token valid and does it have file creation permissions?');
        } finally {
            setIsSaving(false);
        }
    };

    return (
        <div className="min-h-screen bg-gray-900 text-gray-100 flex flex-col items-center p-4 sm:p-6 lg:p-8">
            <div className="w-full max-w-4xl mx-auto">
                <Header />

                {error && <div className="bg-red-500/20 border border-red-500 text-red-300 p-3 rounded-lg my-4 text-center">{error}</div>}
                {saveSuccess && <div className="bg-green-500/20 border border-green-500 text-green-300 p-3 rounded-lg my-4 text-center">{saveSuccess}</div>}

                {!driveAccessToken ? (
                    <DriveTokenInput onSubmit={handleTokenSubmit} />
                ) : (
                    <div className="mt-6">
                        <div className="flex justify-between items-center mb-4">
                            <p className="text-sm text-green-400 bg-green-900/50 px-3 py-1 rounded-full">
                                <span className="font-bold">✓</span> Google Drive Token is Set
                            </p>
                            <button onClick={() => setDriveAccessToken('')} className="text-sm text-gray-400 hover:text-white hover:underline">
                                Change Token
                            </button>
                        </div>
                        
                        <GeneratorTabs activeTab={activeTab} onTabChange={handleTabChange} />

                        <div className="mt-6 bg-gray-800/50 rounded-xl p-6 border border-gray-700/50 shadow-lg">
                            {activeTab === 'conversation' && (
                                <ConversationGenerator 
                                    onGenerate={handleGenerateConversation}
                                    isGenerating={isGenerating}
                                    isSaving={isSaving}
                                    onSave={handleSave}
                                    generatedConversation={generatedConversation}
                                    hasContentToSave={!!generatedConversation}
                                />
                            )}
                            {activeTab === 'app' && (
                                <AppIdeaGenerator
                                    onGenerate={handleGenerateAppIdea}
                                    isGenerating={isGenerating}
                                    isSaving={isSaving}
                                    onSave={handleSave}
                                    generatedAppIdea={generatedAppIdea}
                                    hasContentToSave={!!generatedAppIdea}
                                />
                            )}
                        </div>
                    </div>
                )}
                 <footer className="text-center text-gray-500 mt-12 text-sm">
                    <p>Powered by Gemini AI. Created for demonstration purposes.</p>
                </footer>
            </div>
        </div>
    );
}
