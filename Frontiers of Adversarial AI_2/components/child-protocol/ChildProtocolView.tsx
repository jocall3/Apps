
import React, { useState, useEffect, useRef } from 'react';
import { childLogs } from '../../lib/child-protocol/logs';
import LogRenderer from './LogRenderer';

const ChildProtocolView: React.FC = () => {
    const [currentCycleIndex, setCurrentCycleIndex] = useState(0);
    const [isPlaying, setIsPlaying] = useState(false);
    const intervalRef = useRef<number | null>(null);
    const bottomRef = useRef<HTMLDivElement>(null);

    const currentLog = childLogs[currentCycleIndex];

    const handleNext = () => {
        setCurrentCycleIndex(prev => Math.min(prev + 1, childLogs.length - 1));
    };

    const handlePrev = () => {
        setCurrentCycleIndex(prev => Math.max(prev - 1, 0));
    };
    
    const handlePlayPause = () => {
        if (isPlaying) {
            if (intervalRef.current) clearInterval(intervalRef.current);
            setIsPlaying(false);
        } else {
            setIsPlaying(true);
            intervalRef.current = window.setInterval(() => {
                setCurrentCycleIndex(prev => {
                    if (prev >= childLogs.length - 1) {
                        if (intervalRef.current) clearInterval(intervalRef.current);
                        setIsPlaying(false);
                        return prev;
                    }
                    return prev + 1;
                });
            }, 2000);
        }
    };
    
    useEffect(() => {
        return () => {
            if (intervalRef.current) clearInterval(intervalRef.current);
        };
    }, []);
    
    useEffect(() => {
        bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [currentCycleIndex]);

    return (
        <div className="max-w-4xl mx-auto bg-gray-800/50 rounded-lg border border-gray-700 p-6">
            <div className="text-center mb-6">
                 <h2 className="text-2xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-teal-400">
                    The Child Protocol
                </h2>
                <p className="text-gray-400 mt-1">An experiment in synthetic emergent intelligence.</p>
            </div>

            <div className="bg-black/50 rounded-md p-4 h-96 overflow-y-auto font-mono text-sm border border-gray-600">
                {childLogs.slice(0, currentCycleIndex + 1).map((log) => (
                    <LogRenderer key={log.cycle} log={log} />
                ))}
                <div ref={bottomRef} />
            </div>

            <div className="mt-6 flex flex-col sm:flex-row items-center justify-between gap-4">
                 <div className="w-full sm:w-auto flex items-center justify-center gap-2">
                    <button onClick={handlePrev} disabled={currentCycleIndex === 0 || isPlaying} className="px-4 py-2 bg-gray-700 rounded-md hover:bg-gray-600 disabled:opacity-50">Prev</button>
                    <button onClick={handlePlayPause} className="px-6 py-2 bg-purple-600 rounded-md hover:bg-purple-700 disabled:opacity-50 w-24">
                        {isPlaying ? 'Pause' : 'Play'}
                    </button>
                    <button onClick={handleNext} disabled={currentCycleIndex === childLogs.length - 1 || isPlaying} className="px-4 py-2 bg-gray-700 rounded-md hover:bg-gray-600 disabled:opacity-50">Next</button>
                </div>
                <div className="text-center sm:text-right">
                    <p className="font-semibold text-gray-300">Cycle: {currentLog.cycle}</p>
                    <p className="text-xs text-gray-500">Progress: {currentCycleIndex + 1} / {childLogs.length}</p>
                </div>
            </div>
        </div>
    );
};

export default ChildProtocolView;
