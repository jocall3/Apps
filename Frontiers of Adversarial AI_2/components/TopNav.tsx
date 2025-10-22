
import React from 'react';
import { useAppContext } from '../state/appContext';
import { BookOpenIcon, BabyIcon, RocketIcon, FlaskConicalIcon } from './IconComponents';
import type { AppState } from '../types';

interface NavButtonProps {
    label: string;
    targetApp: AppState['activeApp'];
    icon: React.ReactNode;
}

const TopNav: React.FC = () => {
    const { state, dispatch } = useAppContext();

    const NavButton: React.FC<NavButtonProps> = ({ label, targetApp, icon }) => {
        const isActive = state.activeApp === targetApp;
        return (
            <button
                onClick={() => dispatch({ type: 'SET_ACTIVE_APP', payload: targetApp })}
                className={`flex flex-col sm:flex-row items-center gap-2 px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                    isActive
                        ? 'bg-purple-600/50 text-white'
                        : 'text-gray-400 hover:bg-gray-700/50 hover:text-white'
                }`}
                aria-current={isActive ? 'page' : undefined}
            >
                {icon}
                {label}
            </button>
        );
    };

    return (
        <nav className="p-4 bg-gray-800/50 rounded-lg max-w-4xl mx-auto border border-gray-700 mb-6">
            <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-4">
                <NavButton label="MetaLab" targetApp="METALAB" icon={<FlaskConicalIcon className="w-5 h-5" />} />
                <NavButton label="Lore Library" targetApp="LORE" icon={<BookOpenIcon className="w-5 h-5" />} />
                <NavButton label="Child Protocol" targetApp="CHILD_PROTOCOL" icon={<BabyIcon className="w-5 h-5" />} />
                <NavButton label="Genesis Engine" targetApp="GENESIS" icon={<RocketIcon className="w-5 h-5" />} />
            </div>
        </nav>
    );
};

export default TopNav;
