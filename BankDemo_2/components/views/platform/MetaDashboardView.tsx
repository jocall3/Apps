// components/views/platform/MetaDashboardView.tsx
import React, { useState, useMemo } from 'react';
import { View } from '../../../types';
import { NAV_ITEMS, NavItem } from '../../../constants';
import DashboardTile from '../../DashboardTile';
import SwipeView from '../../SwipeView';

interface MetaDashboardViewProps {
    openModal: (view: View) => void;
}

type DisplayMode = 'grid' | 'swipe';

const MetaDashboardView: React.FC<MetaDashboardViewProps> = ({ openModal }) => {
    const [displayMode, setDisplayMode] = useState<DisplayMode>('grid');

    const renderGrid = () => {
        const sections: { [key: string]: NavItem[] } = {};
        let currentHeader = 'Main';
        NAV_ITEMS.forEach(item => {
            if (item.type === 'header') {
                currentHeader = item.label;
            } else if (item.type !== 'divider' && 'id' in item) {
                if (!sections[currentHeader]) {
                    sections[currentHeader] = [];
                }
                sections[currentHeader].push(item);
            }
        });

        return (
            <div className="space-y-6">
                {Object.entries(sections).map(([header, items]) => (
                    <div key={header}>
                        <h2 className="text-2xl font-bold text-white tracking-wider mb-4 mt-8">{header}</h2>
                        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6 gap-6">
                            {items.map(item => {
                                if ('id' in item && item.id) {
                                    return <DashboardTile key={item.id} item={item} onClick={() => openModal(item.id)} />;
                                }
                                return null;
                            })}
                        </div>
                    </div>
                ))}
            </div>
        );
    };

    return (
        <div>
            <div className="flex justify-end mb-4">
                <div className="p-1 bg-gray-800 rounded-lg flex text-sm">
                    <button onClick={() => setDisplayMode('grid')} className={`px-3 py-1 rounded-md ${displayMode === 'grid' ? 'bg-cyan-600 text-white' : 'text-gray-300'}`}>Grid</button>
                    <button onClick={() => setDisplayMode('swipe')} className={`px-3 py-1 rounded-md ${displayMode === 'swipe' ? 'bg-cyan-600 text-white' : 'text-gray-300'}`}>Swipe</button>
                </div>
            </div>

            {displayMode === 'grid' ? renderGrid() : <SwipeView openModalView={openModal} />}
        </div>
    );
};

export default MetaDashboardView;