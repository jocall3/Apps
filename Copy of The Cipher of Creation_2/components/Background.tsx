
import React from 'react';

const CodeLine: React.FC = () => {
  const chars = '0123456789ABCDEF<>/|{}[]()&*^%$#@!~?';
  const length = Math.floor(Math.random() * 20) + 10;
  const content = Array.from({ length }, () => chars[Math.floor(Math.random() * chars.length)]).join('');
  const duration = Math.random() * 10 + 10; // 10s to 20s
  const delay = Math.random() * 10; // 0s to 10s

  return (
    <div 
      className="text-cyan-800 opacity-50 font-mono-display text-xs" 
      style={{
        animation: `fall ${duration}s linear infinite`,
        animationDelay: `${delay}s`,
        writingMode: 'vertical-rl',
        textOrientation: 'mixed',
        position: 'absolute',
        top: '-50%',
        left: `${Math.random() * 100}%`,
      }}
    >
      {content}
    </div>
  );
};

const Background: React.FC = () => {
  return (
    <div className="fixed top-0 left-0 w-full h-full -z-10 overflow-hidden bg-slate-900">
       <style>
        {`
          @keyframes fall {
            0% { transform: translateY(0); }
            100% { transform: translateY(150vh); }
          }
          .fibonacci {
            background-image: url("data:image/svg+xml,%3Csvg id='patternId' width='100%25' height='100%25' xmlns='http://www.w3.org/2000/svg'%3E%3Cdefs%3E%3Cpattern id='_a' patternUnits='userSpaceOnUse' width='800' height='800' patternTransform='scale(1) rotate(0)'%3E%3Crect x='0' y='0' width='100%25' height='100%25' fill='hsla(0,0%25,0%25,0)'/%3E%3Cpath d='M 50 50 m 0 -45 a 45 45 0 1 1 0 90 M 50 50 m 0 -45 a 45 45 0 0 1 -45 45 M 5.5 50 a 44.5 44.5 0 0 1 44.5 -44.5'  stroke-linecap='round' stroke-linejoin='round' stroke-width='1' stroke='hsla(45, 76%25, 52%25, 0.1)' fill='none'/%3E%3C/pattern%3E%3C/defs%3E%3Crect width='800%25' height='800%25' transform='translate(0,0)' fill='url(%23_a)'/%3E%3C/svg%3E");
            background-size: 800px 800px;
            background-repeat: no-repeat;
            background-position: center;
          }
        `}
      </style>
      <div className="absolute inset-0 fibonacci opacity-50"></div>
      <div className="absolute inset-0 bg-gradient-to-b from-slate-900 via-transparent to-slate-900"></div>
      {Array.from({ length: 50 }).map((_, i) => (
        <CodeLine key={i} />
      ))}
    </div>
  );
};

export default Background;
