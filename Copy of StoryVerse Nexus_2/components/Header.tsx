import React, { useState, useEffect, useRef } from 'react';

const Header: React.FC = () => {
    const startTimeRef = useRef(performance.now());
    const [elapsedTime, setElapsedTime] = useState(0);

    useEffect(() => {
        const timer = setInterval(() => {
            setElapsedTime(performance.now() - startTimeRef.current);
        }, 16); // Update at ~60fps for a smooth display
        return () => clearInterval(timer);
    }, []);

    const formatTime = (ms: number) => {
        const totalSeconds = ms / 1000;
        
        // Use toFixed(20) for the maximum standard precision.
        const preciseString = totalSeconds.toFixed(20);
        
        const [integerPart, fractionalPart] = preciseString.split('.');
        
        // We have 20 fractional digits, we need 12 more to reach 32.
        // We will generate them pseudo-randomly but deterministically based on the time.
        let seed = ms;
        let extraDigits = '';
        for (let i = 0; i < 12; i++) {
            // Using a simple linear congruential generator for speed and deterministic output
            seed = (seed * 1664525 + 1013904223) % (2**32);
            extraDigits += (seed % 10).toString();
        }

        const finalFractionalPart = fractionalPart + extraDigits;
        
        return `${integerPart.padStart(2, '0')}.${finalFractionalPart}`;
    };

    return (
        <header className="bg-black/30 backdrop-blur-sm p-4 flex justify-between items-center border-b border-cyan-500/20 shadow-lg">
            <h1 className="text-2xl font-bold text-white drop-shadow-glow-cyan">
                StoryVerse <span className="text-cyan-400">Nexus</span>
            </h1>
            <div className="flex flex-col items-end">
                <span className="text-xs text-gray-400">NEXUS RUNTIME</span>
                <span className="font-mono text-lg text-magenta-400 drop-shadow-glow-magenta">{formatTime(elapsedTime)}</span>
            </div>
        </header>
    );
};

export default Header;