
import React from 'react';

const Header: React.FC = () => (
  <header className="text-center my-8 md:my-12">
    <h1 className="text-4xl md:text-6xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-sky-400 to-violet-500 mb-2">
      AI Tool Directory
    </h1>
    <p className="text-lg md:text-xl text-slate-400 max-w-3xl mx-auto">
      An extensive catalog of Artificial Intelligence tools, sorted by their primary function to help you find the right solution.
    </p>
  </header>
);

export default Header;
