
import React, { useState, useCallback, FormEvent, useEffect } from 'react';
import { findTypePackage } from './services/typeFinderService';

const SearchIcon: React.FC<{ className?: string }> = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
    </svg>
);

const CopyIcon: React.FC<{ className?: string }> = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
    </svg>
);

const CheckIcon: React.FC<{ className?: string }> = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
    </svg>
);

const App: React.FC = () => {
    const [searchTerm, setSearchTerm] = useState('');
    const [result, setResult] = useState<string | null>(null);
    const [notFound, setNotFound] = useState(false);
    const [copied, setCopied] = useState(false);

    const handleSearch = useCallback((e: FormEvent) => {
        e.preventDefault();
        setResult(null);
        setNotFound(false);
        setCopied(false);

        if (!searchTerm.trim()) return;

        const foundPackage = findTypePackage(searchTerm);
        if (foundPackage) {
            setResult(foundPackage);
        } else {
            setNotFound(true);
        }
    }, [searchTerm]);

    const handleCopy = useCallback(() => {
        if (result) {
            navigator.clipboard.writeText(result);
            setCopied(true);
        }
    }, [result]);
    
    useEffect(() => {
        if(copied) {
            const timer = setTimeout(() => setCopied(false), 2000);
            return () => clearTimeout(timer);
        }
    }, [copied]);

    const exampleFilenames = ["jquery-3.6.0.min.js", "react-dom.js", "kendo.all.js", "angular-ui-router.js"];

    return (
        <div className="relative min-h-screen w-full overflow-hidden bg-slate-900 text-slate-200">
            <div className="absolute inset-0 bg-grid-slate-700/[0.2] [mask-image:linear-gradient(to_bottom,white_20%,transparent_100%)]"></div>
            <div className="relative z-10 flex flex-col items-center justify-center min-h-screen p-4 sm:p-6 lg:p-8">
                <main className="w-full max-w-2xl mx-auto flex flex-col items-center">
                    <header className="text-center mb-8">
                        <h1 className="text-4xl sm:text-5xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-sky-400 to-cyan-300">
                            Type Definition Finder
                        </h1>
                        <p className="mt-2 text-lg text-slate-400">
                            Instantly find the @types package for any JavaScript library.
                        </p>
                    </header>
                    
                    <div className="w-full p-6 sm:p-8 bg-slate-800/50 backdrop-blur-md border border-slate-700 rounded-2xl shadow-2xl shadow-slate-900/50">
                        <form onSubmit={handleSearch}>
                            <div className="relative">
                                <input
                                    type="text"
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                    placeholder="e.g., jquery.min.js, react.js, d3.v4.js..."
                                    className="w-full pl-4 pr-12 py-3 text-lg bg-slate-900/80 border border-slate-700 rounded-lg text-slate-200 placeholder-slate-500 focus:ring-2 focus:ring-sky-500 focus:border-sky-500 transition duration-200 outline-none"
                                />
                                <button
                                    type="submit"
                                    aria-label="Search"
                                    className="absolute inset-y-0 right-0 flex items-center justify-center w-12 text-slate-400 hover:text-sky-400 transition-colors duration-200"
                                >
                                    <SearchIcon className="h-6 w-6" />
                                </button>
                            </div>
                        </form>

                        <div className="mt-4 text-center">
                            <p className="text-sm text-slate-500">
                                Try an example:
                                {exampleFilenames.map((name, index) => (
                                    <button
                                        key={name}
                                        onClick={() => setSearchTerm(name)}
                                        className="ml-2 text-sky-400 hover:text-sky-300 hover:underline"
                                    >
                                        `{name}`
                                    </button>
                                ))}
                            </p>
                        </div>
                    </div>

                    <div className="w-full mt-8 h-28">
                        {result && (
                            <div className="p-4 bg-slate-800 border border-slate-700 rounded-lg animate-fade-in">
                                <p className="text-slate-400 text-sm mb-2">Matching package found:</p>
                                <div className="flex items-center justify-between gap-4">
                                    <code className="text-xl font-mono bg-slate-900/50 px-4 py-2 rounded-md text-cyan-300 flex-grow">
                                        {result}
                                    </code>
                                    <button
                                        onClick={handleCopy}
                                        className={`flex items-center justify-center w-12 h-12 rounded-lg transition-colors duration-200 ${copied ? 'bg-green-500/20 text-green-400' : 'bg-slate-700 hover:bg-slate-600 text-slate-300'}`}
                                        aria-label={copied ? 'Copied' : 'Copy to clipboard'}
                                    >
                                        {copied ? <CheckIcon className="w-6 h-6" /> : <CopyIcon className="w-6 h-6" />}
                                    </button>
                                </div>
                            </div>
                        )}
                        {notFound && (
                            <div className="p-6 text-center bg-yellow-500/10 border border-yellow-500/30 text-yellow-400 rounded-lg animate-fade-in">
                                <p>No matching @types package found for "{searchTerm}".</p>
                                <p className="text-sm text-yellow-500 mt-1">Please check the filename or try a different one.</p>
                            </div>
                        )}
                    </div>
                </main>
                <footer className="absolute bottom-4 text-center text-slate-600 text-sm">
                    <p>Powered by React & Tailwind CSS</p>
                </footer>
            </div>
        </div>
    );
};

export default App;
