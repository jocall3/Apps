import React, { useState, useCallback } from 'react';
import { explainCodeStructured } from '../../services/index.ts';
import type { StructuredExplanation } from '../../types.ts';
import { CodeExplainerIcon } from '../icons.tsx';
import { LoadingSpinner } from '../shared/index.tsx';

const exampleCode = `const MyComponent = ({ data }) => {
  const transformedData = useMemo(() => {
    return data.filter(item => item.value > 50);
  }, [data]);

  return (
    <div>
      {transformedData.map(d => <p key={d.id}>{d.name}</p>)}
    </div>
  );
}`;

export const AiCodeExplainer: React.FC<{ initialCode?: string }> = ({ initialCode }) => {
    const [code, setCode] = useState<string>(initialCode || exampleCode);
    const [explanation, setExplanation] = useState<StructuredExplanation | null>(null);
    const [isLoading, setIsLoading] = useState<boolean>(false);
    const [error, setError] = useState<string>('');

    const handleExplain = useCallback(async (codeToExplain: string) => {
        if (!codeToExplain.trim()) {
            setError('Please enter some code to explain.');
            return;
        }
        setIsLoading(true);
        setError('');
        setExplanation(null);
        try {
            const result = await explainCodeStructured(codeToExplain);
            setExplanation(result);
        } catch (err) {
            const errorMessage = err instanceof Error ? err.message : 'An unknown error occurred.';
            setError(`Failed to get explanation: ${errorMessage}`);
        } finally {
            setIsLoading(false);
        }
    }, []);

    return (
        <div className="h-full flex flex-col p-4 sm:p-6 lg:p-8 text-text-primary">
            <header className="mb-6">
                <h1 className="text-3xl font-bold flex items-center">
                    <CodeExplainerIcon />
                    <span className="ml-3">AI Code Explainer</span>
                </h1>
                <p className="text-text-secondary mt-1">Get a detailed, line-by-line explanation of any code snippet.</p>
            </header>
            <div className="flex-grow grid grid-cols-1 lg:grid-cols-2 gap-6 min-h-0">
                <div className="flex flex-col">
                    <textarea
                        value={code}
                        onChange={(e) => setCode(e.target.value)}
                        placeholder="Paste your code here..."
                        className="flex-grow p-4 bg-surface border border-border rounded-md resize-none font-mono text-sm"
                    />
                    <button
                        onClick={() => handleExplain(code)}
                        disabled={isLoading}
                        className="btn-primary mt-4 w-full flex items-center justify-center px-6 py-3"
                    >
                        {isLoading ? <LoadingSpinner /> : 'Explain Code'}
                    </button>
                </div>
                <div className="flex flex-col">
                    <div className="flex-grow p-4 bg-background border border-border rounded-md overflow-y-auto">
                        {isLoading && <div className="flex items-center justify-center h-full"><LoadingSpinner /></div>}
                        {error && <p className="text-red-500">{error}</p>}
                        {explanation && (
                            <div className="space-y-4">
                                <div><h3 className="font-bold">Summary</h3><p className="text-sm">{explanation.summary}</p></div>
                                <div><h3 className="font-bold">Complexity</h3><p className="text-sm font-mono">Time: {explanation.complexity.time}, Space: {explanation.complexity.space}</p></div>
                                <div><h3 className="font-bold">Line-by-Line</h3>{explanation.lineByLine.map((l, i) => <div key={i} className="text-sm border-t pt-2 mt-2"><p className="font-mono bg-surface p-1 rounded">Lines: {l.lines}</p><p>{l.explanation}</p></div>)}</div>
                                <div><h3 className="font-bold">Suggestions</h3><ul className="list-disc list-inside text-sm">{explanation.suggestions.map((s, i) => <li key={i}>{s}</li>)}</ul></div>
                            </div>
                        )}
                        {!isLoading && !explanation && !error && <div className="text-text-secondary h-full flex items-center justify-center">The explanation will appear here.</div>}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AiCodeExplainer;
