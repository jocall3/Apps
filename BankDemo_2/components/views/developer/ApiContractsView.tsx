// components/views/developer/ApiContractsView.tsx
import React, { useState } from 'react';
import Card from '../../Card';
import { GoogleGenAI, Type } from "@google/genai";

const ApiContractsView: React.FC = () => {
    const [isGeneratorOpen, setGeneratorOpen] = useState(false);
    const [prompt, setPrompt] = useState("Generate a TypeScript interface for a 'User' object with id, name, and email.");
    const [generatedCode, setGeneratedCode] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    const handleGenerate = async () => {
        setIsLoading(true);
        setGeneratedCode('');
        try {
            const ai = new GoogleGenAI({ apiKey: process.env.API_KEY as string });
            const response = await ai.models.generateContent({ model: 'gemini-2.5-flash', contents: prompt });
            setGeneratedCode(response.text.replace(/```typescript\n|```/g, '').trim());
        } catch (error) {
            setGeneratedCode("Error: Could not generate code.");
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <>
            <div className="space-y-6">
                <div className="flex justify-between items-center">
                    <h2 className="text-3xl font-bold text-white tracking-wider">API Contracts</h2>
                    <button onClick={() => setGeneratorOpen(true)} className="px-4 py-2 bg-cyan-600 hover:bg-cyan-700 text-white rounded-lg text-sm font-medium">AI Type Generator</button>
                </div>
            </div>
             {isGeneratorOpen && (
                 <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50" onClick={() => setGeneratorOpen(false)}>
                    <div className="bg-gray-800 rounded-lg shadow-2xl max-w-2xl w-full" onClick={e=>e.stopPropagation()}>
                        <div className="p-4 border-b border-gray-700"><h3 className="text-lg font-semibold text-white">AI Type Generator</h3></div>
                        <div className="p-6 space-y-4">
                            <textarea value={prompt} onChange={e => setPrompt(e.target.value)} className="w-full h-24 bg-gray-700/50 p-2 rounded" />
                            <button onClick={handleGenerate} disabled={isLoading} className="w-full py-2 bg-cyan-600 rounded disabled:opacity-50">{isLoading ? 'Generating...' : 'Generate TypeScript'}</button>
                            <Card title="Generated Code"><pre className="text-xs text-gray-300 font-mono">{isLoading ? '...' : generatedCode}</pre></Card>
                        </div>
                    </div>
                 </div>
            )}
        </>
    );
};

export default ApiContractsView;