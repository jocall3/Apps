
import React from 'react';
import { loreCategories } from '../../lib/lore';

interface LoreMenuProps {
    activeDocId: string;
    setActiveDocId: (id: string) => void;
}

const LoreMenu: React.FC<LoreMenuProps> = ({ activeDocId, setActiveDocId }) => {
    return (
        <nav className="space-y-4 sticky top-4">
            {loreCategories.map(category => (
                <div key={category.id}>
                    <h3 className="px-3 text-xs font-semibold uppercase text-gray-500 tracking-wider">{category.title}</h3>
                    <div className="mt-2 space-y-1">
                        {category.documents.map(doc => {
                            const isActive = activeDocId === doc.id;
                            return (
                                <button
                                    key={doc.id}
                                    onClick={() => setActiveDocId(doc.id)}
                                    className={`w-full text-left block px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                                        isActive
                                            ? 'bg-purple-600/30 text-purple-200'
                                            : 'text-gray-400 hover:bg-gray-700/50 hover:text-white'
                                    }`}
                                >
                                    {doc.title}
                                </button>
                            );
                        })}
                    </div>
                </div>
            ))}
        </nav>
    );
};

export default LoreMenu;
