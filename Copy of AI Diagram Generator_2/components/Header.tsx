import React from 'react';

export function Header() {
  return (
    <header className="bg-slate-900/50 backdrop-blur-lg border-b border-slate-700 p-4 flex-shrink-0">
      <div className="max-w-5xl mx-auto">
        <h1 className="text-xl font-bold text-white tracking-wide">
          <span className="text-purple-400">AI</span> Diagram Generator
        </h1>
      </div>
    </header>
  );
}