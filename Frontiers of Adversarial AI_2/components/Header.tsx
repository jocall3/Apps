
import React from 'react';

const Header: React.FC = () => {
    return (
        <header className="text-center p-6 border-b border-gray-700">
            <h1 className="text-4xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-teal-400">
                Frontiers of Adversarial AI
            </h1>
            <p className="text-gray-400 mt-2 max-w-3xl mx-auto">
                An experiment in truth, falsity, and opinion through multi-perspective AI reasoning.
            </p>
        </header>
    );
};

export default Header;
