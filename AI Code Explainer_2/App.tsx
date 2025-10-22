
import React, { useState, useCallback } from 'react';
import { FileUpload } from './components/FileUpload';
import { AnalysisView } from './components/AnalysisView';
import { Loader } from './components/Loader';
import { LogoIcon } from './components/icons';
import type { FileAnalysis, LineExplanation } from './types';
import { generateFileSummary, explainCodeByLine } from './services/geminiService';

export default function App() {
    const [file, setFile] = useState<File | null>(null);
    const [fileAnalysis, setFileAnalysis] = useState<FileAnalysis | null>(null);
    const [lineExplanations, setLineExplanations] = useState<LineExplanation[]>([]);
    const [isLoading, setIsLoading] = useState<boolean>(false);
    const [error, setError] = useState<string | null>(null);

    const handleFileUpload = useCallback(async (uploadedFile: File) => {
        if (isLoading) return;

        setFile(uploadedFile);
        setIsLoading(true);
        setError(null);
        setFileAnalysis(null);
        setLineExplanations([]);

        const reader = new FileReader();
        reader.onload = async (e) => {
            const content = e.target?.result as string;
            if (!content) {
                setError("Could not read file content.");
                setIsLoading(false);
                return;
            }

            try {
                const [summaryResult, linesResult] = await Promise.all([
                    generateFileSummary(content, uploadedFile.name),
                    explainCodeByLine(content, uploadedFile.name)
                ]);

                setFileAnalysis(summaryResult);
                setLineExplanations(linesResult);

            } catch (err) {
                console.error(err);
                const errorMessage = err instanceof Error ? err.message : "An unknown error occurred during analysis.";
                setError(`Failed to analyze file. ${errorMessage}`);
            } finally {
                setIsLoading(false);
            }
        };
        reader.onerror = () => {
            setError("Failed to read file.");
            setIsLoading(false);
        };
        reader.readAsText(uploadedFile);
    }, [isLoading]);

    const handleReset = () => {
        setFile(null);
        setFileAnalysis(null);
        setLineExplanations([]);
        setError(null);
        setIsLoading(false);
    };

    const renderContent = () => {
        if (isLoading) {
            return <Loader message="Analyzing your code... This may take a moment." />;
        }
        if (error) {
            return (
                <div className="text-center">
                    <p className="text-red-400 bg-red-900/50 rounded-lg p-4">{error}</p>
                    <button onClick={handleReset} className="mt-4 px-4 py-2 bg-sky-600 hover:bg-sky-500 rounded-lg text-white font-semibold transition-colors">
                        Try Again
                    </button>
                </div>
            );
        }
        if (file && fileAnalysis && lineExplanations.length > 0) {
            return <AnalysisView file={file} analysis={fileAnalysis} explanations={lineExplanations} onReset={handleReset} />;
        }
        return <FileUpload onFileUpload={handleFileUpload} disabled={isLoading} />;
    };

    return (
        <div className="min-h-screen bg-slate-900 text-slate-200 font-sans">
            <header className="p-4 border-b border-slate-700/50 flex items-center justify-between">
                <div className="flex items-center gap-3">
                    <LogoIcon className="h-8 w-8 text-sky-400" />
                    <h1 className="text-2xl font-bold text-slate-50">AI Code Explainer</h1>
                </div>
                 {file && <button onClick={handleReset} className="px-4 py-2 bg-slate-700 hover:bg-slate-600 rounded-lg text-white font-semibold transition-colors text-sm">Analyze New File</button>}
            </header>
            <main className="p-4 md:p-6 lg:p-8">
                {renderContent()}
            </main>
        </div>
    );
}
