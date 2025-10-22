
import React from 'react';
import { STORY_TITLE } from '../constants/story';

const Header: React.FC = () => {
  return (
    <header className="text-center py-8 md:py-12">
      <h1 className="text-4xl md:text-6xl font-mono-display text-amber-400 tracking-widest relative">
        {STORY_TITLE.split('').map((char, index) => (
          <span 
            key={index} 
            className="inline-block hover:text-cyan-400 hover:scale-110 transition-transform duration-200 cursor-default"
            style={{ animation: `glitch 5s infinite`, animationDelay: `${Math.random() * 5}s` }}
          >
            {char === ' ' ? '\u00A0' : char}
          </span>
        ))}
        <style>{`
          @keyframes glitch {
            0%, 100% { text-shadow: 0 0 2px #0891b2, 0 0 5px #0891b2; opacity: 1; }
            48%, 52% { opacity: 0.8; }
            50% { opacity: 1; transform: translate(${Math.random() * 4 - 2}px, ${Math.random() * 4 - 2}px); }
          }
        `}</style>
      </h1>
      <p className="mt-4 text-gray-400 max-w-2xl mx-auto">
        An interactive thriller generated one chapter at a time. Click below to begin the story or to unveil the next piece of the puzzle.
      </p>
    </header>
  );
};

export default Header;
