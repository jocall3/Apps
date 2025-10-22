
import React from 'react';
import { LogoutIcon, BankIcon } from './icons';

interface HeaderProps {
  onLogout: () => void;
}

const Header: React.FC<HeaderProps> = ({ onLogout }) => {
  return (
    <header className="bg-surface shadow-md p-4 flex justify-between items-center">
      <div className="flex items-center space-x-3">
        <BankIcon className="h-8 w-8 text-secondary" />
        <h1 className="text-2xl font-bold text-text-primary">Modern Treasury Dashboard</h1>
      </div>
      <button
        onClick={onLogout}
        className="flex items-center space-x-2 text-text-secondary hover:text-text-primary transition-colors"
      >
        <LogoutIcon className="h-6 w-6" />
        <span>Logout</span>
      </button>
    </header>
  );
};

export default Header;
