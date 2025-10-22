
import React, { useState, useEffect, useRef } from 'react';
import type { TerminalCommand } from '../types';
import { TerminalIcon } from './IconComponents';

interface TerminalProps {
  commands: TerminalCommand[];
  onFinished: () => void;
}

const Terminal: React.FC<TerminalProps> = ({ commands, onFinished }) => {
  const [lines, setLines] = useState<string[]>([]);
  const [currentCommand, setCurrentCommand] = useState('');
  const terminalBodyRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let commandIndex = 0;
    let charIndex = 0;
    let isMounted = true;

    const typeCommand = () => {
      if (!isMounted || commandIndex >= commands.length) {
        onFinished();
        return;
      }

      const commandObj = commands[commandIndex];
      setCurrentCommand(commandObj.command.substring(0, charIndex + 1));
      charIndex++;

      if (charIndex > commandObj.command.length) {
        setLines(prev => [...prev, `$ ${commandObj.command}`]);
        setCurrentCommand('');
        charIndex = 0;
        commandIndex++;
        
        setTimeout(typeCommand, commandObj.delay || 100);
      } else {
        setTimeout(typeCommand, 20 + Math.random() * 30);
      }
    };

    typeCommand();

    return () => {
      isMounted = false;
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [commands, onFinished]);

  useEffect(() => {
    if (terminalBodyRef.current) {
      terminalBodyRef.current.scrollTop = terminalBodyRef.current.scrollHeight;
    }
  }, [lines, currentCommand]);

  return (
    <div className="bg-ai-dark-panel rounded-lg shadow-2xl h-full flex flex-col font-mono border border-gray-700/50">
      <div className="bg-gray-800/50 rounded-t-lg px-4 py-2 flex items-center gap-2 border-b border-gray-700/50">
        <TerminalIcon className="w-5 h-5 text-ai-accent" />
        <h3 className="text-sm font-bold text-ai-text">AI Build Process</h3>
      </div>
      <div ref={terminalBodyRef} className="p-4 overflow-y-auto flex-grow text-sm">
        {lines.map((line, index) => (
          <p key={index} className="text-gray-300 whitespace-pre-wrap">{line}</p>
        ))}
        {currentCommand && (
          <div className="flex items-center">
            <p className="text-gray-300 whitespace-pre-wrap">{`$ ${currentCommand}`}</p>
            <span className="w-2 h-4 bg-ai-accent animate-blink ml-1"></span>
          </div>
        )}
      </div>
    </div>
  );
};

export default Terminal;
