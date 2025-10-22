
import React, { useState } from 'react';
import { SendIcon } from './icons/SendIcon';

interface InputBarProps {
    onSend: (prompt: string) => void;
    isLoading: boolean;
}

export const InputBar: React.FC<InputBarProps> = ({ onSend, isLoading }) => {
    const [inputValue, setInputValue] = useState('');

    const handleSendClick = () => {
        if (inputValue.trim()) {
            onSend(inputValue.trim());
            setInputValue('');
        }
    };

    const handleKeyPress = (e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            handleSendClick();
        }
    };

    return (
        <div className="p-4 bg-black/50 border-t border-cyan-500/30 backdrop-blur-sm">
            <div className="relative max-w-4xl mx-auto">
                <input
                    type="text"
                    value={inputValue}
                    onChange={(e) => setInputValue(e.target.value)}
                    onKeyPress={handleKeyPress}
                    placeholder="Weave a reality about a lost star..."
                    disabled={isLoading}
                    className="w-full bg-gray-900 border border-gray-700 rounded-lg p-3 pr-12 text-gray-200 placeholder-gray-500 focus:ring-2 focus:ring-cyan-500 focus:outline-none transition duration-200 disabled:opacity-50"
                />
                <button
                    onClick={handleSendClick}
                    disabled={isLoading || !inputValue.trim()}
                    className="absolute right-2 top-1/2 -translate-y-1/2 p-2 rounded-md text-cyan-400 hover:bg-gray-700 disabled:text-gray-600 disabled:hover:bg-transparent transition-colors"
                    aria-label="Send message"
                >
                    <SendIcon />
                </button>
            </div>
        </div>
    );
};
