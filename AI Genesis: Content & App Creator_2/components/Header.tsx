
import React from 'react';
import { SparklesIcon } from './Icons';

const Header: React.FC = () => {
    return (
        <header className="text-center my-8">
            <div className="flex items-center justify-center gap-4">
                 <SparklesIcon className="w-10 h-10 text-purple-400" />
                 <h1 className="text-4xl sm:text-5xl font-bold tracking-tight bg-gradient-to-r from-purple-400 to-indigo-400 text-transparent bg-clip-text">
                    AI Genesis
                 </h1>
            </div>
            <p className="mt-4 text-lg text-gray-400">
                Generate and save content with the power of AI.
            </p>
        </header>
    );
};

export default Header;
