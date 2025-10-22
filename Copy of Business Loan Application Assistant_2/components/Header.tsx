
import React from 'react';
import { LogoIcon } from './Icons';

interface HeaderProps {
  onNewChat: () => void;
}

const Header: React.FC<HeaderProps> = ({ onNewChat }) => {
  return (
    <header className="bg-white shadow-md p-4 flex justify-between items-center w-full z-10">
      <div className="flex items-center gap-3">
        <LogoIcon className="h-8 w-8 text-blue-600" />
        <h1 className="text-xl font-bold text-gray-800">Business Loan Application Assistant</h1>
      </div>
      <button
        onClick={onNewChat}
        className="px-4 py-2 bg-blue-600 text-white rounded-md font-semibold hover:bg-blue-700 transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
      >
        New Chat
      </button>
    </header>
  );
};

export default Header;
