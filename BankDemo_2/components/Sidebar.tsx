

import React, { useState } from 'react';
import { NAV_ITEMS, NavItem } from '../constants';
import { View } from '../types';

interface SidebarProps {
    activeView: View;
    setActiveView: (view: View) => void;
    isOpen: boolean;
    setIsOpen: (isOpen: boolean) => void;
}

const DemoBankLogo: React.FC<{className?: string}> = ({className}) => (
     <svg className={className} viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
        <defs>
            <linearGradient id="logoGradient" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#06b6d4" />
                <stop offset="100%" stopColor="#6366f1" />
            </linearGradient>
        </defs>
        <circle cx="50" cy="50" r="48" stroke="url(#logoGradient)" strokeWidth="4"/>
        <path d="M30 70V30H55C65 30 65 40 55 40H30" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round"/>
        <path d="M55 70V30" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
);

const Sidebar: React.FC<SidebarProps> = ({ activeView, setActiveView, isOpen, setIsOpen }) => {
    const [searchTerm, setSearchTerm] = useState('');

    const filteredNavItems = NAV_ITEMS.filter(item => {
        if (!searchTerm) return true;
        if (item.type === 'header' || item.type === 'divider') return false;
        return item.label.toLowerCase().includes(searchTerm.toLowerCase());
    });
    
// FIX: Refactored to use a switch statement for rendering navigation items.
// This is a more robust pattern for TypeScript's discriminated union type narrowing
// and resolves multiple 'Property does not exist on type never' errors.
    const renderNavItem = (item: NavItem) => {
        switch (item.type) {
            case 'header':
                return <h4 key={item.label} className="px-3 pt-4 pb-2 text-xs font-bold text-gray-500 uppercase tracking-wider">{item.label}</h4>;
            case 'divider':
                return <hr key={Math.random()} className="my-2 border-gray-700/50" />;
            default: // This case handles NavLink because its 'type' property is undefined
                const isActive = activeView === item.id;
                return (
                    <button
                        key={item.id}
                        onClick={() => setActiveView(item.id)}
                        className={`w-full flex items-center space-x-3 px-3 py-2 text-sm rounded-lg transition-colors ${
                            isActive
                                ? 'bg-cyan-500/20 text-white'
                                : 'text-gray-400 hover:bg-gray-700/50 hover:text-white'
                        }`}
                    >
                        {item.icon && React.cloneElement(item.icon, { className: 'h-5 w-5 flex-shrink-0' })}
                        <span>{item.label}</span>
                    </button>
                );
        }
    };

    return (
        <>
            {/* Overlay for mobile */}
            {isOpen && <div onClick={() => setIsOpen(false)} className="fixed inset-0 bg-black/60 z-30 lg:hidden"></div>}

            <aside className={`fixed top-0 left-0 h-full w-64 bg-gray-900/70 backdrop-blur-lg border-r border-gray-700/50 flex flex-col z-40 transition-transform duration-300 ease-in-out ${isOpen ? 'translate-x-0' : '-translate-x-full'} lg:translate-x-0`}>
                <div className="flex items-center justify-between h-20 border-b border-gray-700/50 px-4 flex-shrink-0">
                    <div className="flex items-center space-x-2 text-cyan-400">
                       <DemoBankLogo className="h-10 w-10" />
                       <span className="font-bold text-lg text-white">DEMO BANK</span>
                    </div>
                </div>
                 <div className="p-2 flex-shrink-0">
                    <input 
                        type="text" 
                        placeholder="Search modules..."
                        value={searchTerm}
                        onChange={e => setSearchTerm(e.target.value)}
                        className="w-full bg-gray-800/50 border border-gray-700 rounded-lg px-3 py-1.5 text-sm text-white"
                    />
                </div>
                <nav className="flex-grow p-2 space-y-1 overflow-y-auto">
                    {searchTerm ? filteredNavItems.map(renderNavItem) : NAV_ITEMS.map(renderNavItem)}
                </nav>
            </aside>
        </>
    );
};

export default Sidebar;