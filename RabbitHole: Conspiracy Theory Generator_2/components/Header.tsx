
import React from 'react';

export const Header: React.FC = () => {
  return (
    <header className="text-center border-b border-cyan-500/20 pb-4">
      <h1 className="text-4xl sm:text-5xl font-extrabold text-neutral-100 tracking-wider">
        RabbitH<span className="text-cyan-400">o</span>le
      </h1>
      <p className="text-cyan-400 mt-1 text-sm sm:text-base tracking-widest">
        The Truth Isn't Out There. It's In Here.
      </p>
    </header>
  );
};
