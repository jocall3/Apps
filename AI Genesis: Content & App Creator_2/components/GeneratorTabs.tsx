
import React from 'react';
import { ActiveTab } from '../types';
import { ChatBubbleIcon, LightBulbIcon } from './Icons';

interface GeneratorTabsProps {
    activeTab: ActiveTab;
    onTabChange: (tab: ActiveTab) => void;
}

const GeneratorTabs: React.FC<GeneratorTabsProps> = ({ activeTab, onTabChange }) => {
    const tabs = [
        { id: 'conversation', label: 'Conversation Generator', icon: <ChatBubbleIcon className="w-5 h-5 mr-2" /> },
        { id: 'app', label: 'App Idea Generator', icon: <LightBulbIcon className="w-5 h-5 mr-2" /> },
    ];

    return (
        <div className="flex border-b border-gray-700">
            {tabs.map(tab => (
                <button
                    key={tab.id}
                    onClick={() => onTabChange(tab.id as ActiveTab)}
                    className={`flex items-center justify-center px-4 py-3 font-medium text-sm transition-colors duration-200
                        ${activeTab === tab.id
                            ? 'border-b-2 border-indigo-400 text-white'
                            : 'text-gray-400 hover:text-white'
                        }
                    `}
                >
                    {tab.icon}
                    {tab.label}
                </button>
            ))}
        </div>
    );
};

export default GeneratorTabs;
