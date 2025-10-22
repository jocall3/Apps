import React, { useState, useContext, useEffect } from 'react';
// FIX: Corrected import path for DataContext after refactoring.
import { DataContext } from '../context/DataContext/index';
// FIX: Corrected import path for View type after refactoring.
import { View } from '../types/index';

/**
 * @description A dynamic widget to show the simulated real-time status of the "Heuristic API".
 * This component creates the illusion of an always-on, proactive AI analyzing data in the background.
 */
const HeuristicAPIStatus: React.FC = () => {
    const messages = [
        "Heuristic API: Actively analyzing portfolio...",
        "Heuristic API: Monitoring market data...",
        "Heuristic API: Identified 2 potential savings...",
        "Heuristic API: All systems nominal.",
        "Heuristic API: Cross-referencing spending patterns...",
        "Heuristic API: Compiling weekly insights..."
    ];

    const [currentMessageIndex, setCurrentMessageIndex] = useState(0);

    useEffect(() => {
        const interval = setInterval(() => {
            setCurrentMessageIndex(prevIndex => (prevIndex + 1) % messages.length);
        }, 4000); // Change message every 4 seconds

        return () => clearInterval(interval);
    }, []);

    return (
        <div className="hidden lg:flex items-center space-x-2 text-xs text-cyan-300/80 bg-gray-900/40 px-3 py-1.5 rounded-full border border-cyan-500/10 transition-all duration-500">
            <div className="flex space-x-0.5 items-end h-4">
                <span className="w-1 h-1 bg-cyan-400 rounded-full animate-pulse [animation-delay:-0.3s]"></span>
                <span className="w-1 h-2 bg-cyan-400 rounded-full animate-pulse [animation-delay:-0.15s]"></span>
                <span className="w-1 h-3 bg-cyan-400 rounded-full animate-pulse"></span>
                <span className="w-1 h-2 bg-cyan-400 rounded-full animate-pulse [animation-delay:-0.15s]"></span>
                <span className="w-1 h-1 bg-cyan-400 rounded-full animate-pulse [animation-delay:-0.3s]"></span>
            </div>
            <span className="font-mono">{messages[currentMessageIndex]}</span>