
import React, { useState } from 'react';
import { SendIcon, LoadingIcon } from './icons/Icons';

interface AICommandBarProps {
  onSendCommand: (command: string) => void;
  isLoading: boolean;
}

export const AICommandBar: React.FC<AICommandBarProps> = ({ onSendCommand, isLoading }) => {
  const [input, setInput] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (input.trim() && !isLoading) {
      onSendCommand(input);
      setInput('');
    }
  };

  return (
    <form onSubmit={handleSubmit} className="relative w-full">
      <input
        type="text"
        value={input}
        onChange={(e) => setInput(e.target.value)}
        placeholder="How can I help you manage your finances today?"
        disabled={isLoading}
        className="w-full pl-4 pr-12 py-3 bg-aura-gray-800 border border-aura-gray-700 rounded-full text-white placeholder-aura-gray-600 focus:ring-2 focus:ring-aura-blue-500 focus:outline-none transition-all duration-300"
      />
      <button
        type="submit"
        disabled={isLoading}
        className="absolute right-2 top-1/2 -translate-y-1/2 p-2 rounded-full bg-gradient-to-r from-aura-blue-500 to-aura-purple-500 hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed transition-opacity"
      >
        {isLoading ? <LoadingIcon /> : <SendIcon />}
      </button>
    </form>
  );
};
