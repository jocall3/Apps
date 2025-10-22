import React, { useState, useCallback } from 'react';
import { useNotification } from '../../contexts/NotificationContext';
import { DocumentTextIcon } from '../icons';

const LOREM_WORDS = 'lorem ipsum dolor sit amet consectetur adipiscing elit sed do eiusmod tempor incididunt ut labore et dolore magna aliqua ut enim ad minim veniam quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur excepteur sint occaecat cupidatat non proident sunt in culpa qui officia deserunt mollit anim id est laborum'.split(' ');

export const LoremIpsumGenerator: React.FC = () => {
    const [count, setCount] = useState(3);
    const [type, setType] = useState<'paragraphs' | 'sentences' | 'words'>('paragraphs');
    const [generatedText, setGeneratedText] = useState('');
    const { addNotification } = useNotification();

    const generate = useCallback(() => {
        let text = '';
        if (type === 'words') {
            text = Array.from({ length: count }, () => LOREM_WORDS[Math.floor(Math.random() * LOREM_WORDS.length)]).join(' ');
        } else if (type === 'sentences') {
            text = Array.from({ length: count }, () => {
                const sentenceLength = Math.floor(Math.random() * 10) + 5;
                const sentence = Array.from({ length: sentenceLength }, () => LOREM_WORDS[Math.floor(Math.random() * LOREM_WORDS.length)]).join(' ');
                return sentence.charAt(0).toUpperCase() + sentence.slice(1) + '.';
            }).join(' ');
        } else {
            text = Array.from({ length: count }, () => {
                const paraLength = Math.floor(Math.random() * 5) + 3;
                return Array.from({ length: paraLength }, () => {
                    const sentenceLength = Math.floor(Math.random() * 10) + 5;
                    const sentence = Array.from({ length: sentenceLength }, () => LOREM_WORDS[Math.floor(Math.random() * LOREM_WORDS.length)]).join(' ');
                    return sentence.charAt(0).toUpperCase() + sentence.slice(1) + '.';
                }).join(' ');
            }).join('\n\n');
        }
        setGeneratedText(text);
    }, [count, type]);
    
    const handleCopy = () => {
        if (!generatedText) return;
        navigator.clipboard.writeText(generatedText);
        addNotification('Copied to clipboard!', 'success');
    };

    return (
        <div className="h-full flex flex-col p-4 sm:p-6 lg:p-8 text-text-primary">
            <header className="mb-6">
                <h1 className="text-3xl font-bold flex items-center"><DocumentTextIcon /><span className="ml-3">Lorem Ipsum Generator</span></h1>
                <p className="text-text-secondary mt-1">Generate placeholder text for your designs.</p>
            </header>
            <div className="flex-grow flex flex-col items-center gap-4">
                <div className="w-full max-w-2xl bg-surface p-4 rounded-lg border border-border flex items-center gap-4">
                    <input type="number" value={count} onChange={e => setCount(parseInt(e.target.value, 10))} className="w-24 p-2 bg-background border rounded" />
                    <select value={type} onChange={e => setType(e.target.value as any)} className="flex-grow p-2 bg-background border rounded">
                        <option value="paragraphs">Paragraphs</option>
                        <option value="sentences">Sentences</option>
                        <option value="words">Words</option>
                    </select>
                    <button onClick={generate} className="btn-primary px-6 py-2">Generate</button>
                </div>
                <div className="w-full max-w-4xl flex-grow flex flex-col">
                    <div className="flex justify-between items-center mb-2">
                        <label className="text-sm">Generated Text</label>
                        <button onClick={handleCopy} disabled={!generatedText} className="text-sm px-3 py-1 bg-gray-100 dark:bg-slate-700 rounded-md hover:bg-gray-200 dark:hover:bg-slate-600">Copy</button>
                    </div>
                    <textarea readOnly value={generatedText} className="flex-grow p-4 bg-background border rounded resize-none" />
                </div>
            </div>
        </div>
    );
};

export default LoremIpsumGenerator;
