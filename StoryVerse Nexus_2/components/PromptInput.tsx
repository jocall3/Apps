
import React, { useState } from 'react';

interface DirectiveInputProps {
    onSubmit: (prompt: string) => void;
}

const DirectiveInput: React.FC<DirectiveInputProps> = ({ onSubmit }) => {
    const [directive, setDirective] = useState('');

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (directive.trim()) {
            onSubmit(directive);
            setDirective('');
        }
    };

    return (
        <form onSubmit={handleSubmit} className="flex flex-col gap-2">
            <label htmlFor="directive-input" className="text-sm font-bold text-magenta-300">Issue Directive:</label>
            <div className="flex gap-2">
                <input
                    id="directive-input"
                    type="text"
                    value={directive}
                    onChange={(e) => setDirective(e.target.value)}
                    placeholder="@All Focus on ethical risks..."
                    className="flex-grow bg-gray-900/50 border border-magenta-500/30 rounded-md px-4 py-2 text-white focus:outline-none focus:ring-2 focus:ring-magenta-500 transition duration-300"
                    aria-label="Directive input"
                />
                <button
                    type="submit"
                    className="bg-magenta-600 text-white font-bold py-2 px-4 rounded-md hover:bg-magenta-500 transition duration-300 disabled:bg-gray-600 disabled:cursor-not-allowed drop-shadow-glow-magenta"
                    disabled={!directive.trim()}
                >
                    Transmit
                </button>
            </div>
        </form>
    );
};

export default DirectiveInput;
