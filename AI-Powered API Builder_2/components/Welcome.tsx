import React from 'react';
import { Button } from './ui/Button';
import { SparklesIcon, PlusIcon } from './ui/Icons';

interface WelcomeProps {
    onCreateNewApi: () => void;
}

export const Welcome: React.FC<WelcomeProps> = ({ onCreateNewApi }) => {
    return (
        <div className="flex-1 flex flex-col items-center justify-center text-center bg-gray-900 p-8">
            <SparklesIcon className="w-20 h-20 text-blue-500 mb-6" />
            <h1 className="text-4xl font-bold text-white mb-2 tracking-tight">Welcome to the AI API Builder</h1>
            <p className="text-lg text-gray-400 max-w-2xl mb-8">
                Instantly create, prototype, and simulate REST APIs by describing what you need. Let AI handle the data generation and schema creation for you.
            </p>
            <Button size="lg" variant="primary" onClick={onCreateNewApi}>
                <PlusIcon className="h-5 w-5" />
                Create Your First API
            </Button>
        </div>
    );
};
