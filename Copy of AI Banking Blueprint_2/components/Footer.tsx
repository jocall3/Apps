import React from 'react';
import { ArrowLeftIcon } from './Icons';

interface FooterProps {
  onBack: () => void;
  isIndexVisible: boolean;
}

const Footer: React.FC<FooterProps> = ({ onBack, isIndexVisible }) => {
    if(isIndexVisible) return null;

  return (
    <footer className="mt-4 flex justify-start items-center">
      <button
        onClick={onBack}
        className="flex items-center gap-2 px-6 py-3 bg-white border border-slate-300 rounded-lg hover:bg-slate-100 hover:border-slate-400 transition-colors"
        aria-label="Return to Pillar Index"
      >
        <ArrowLeftIcon />
        Return to Pillar Index
      </button>
    </footer>
  );
};

export default Footer;
