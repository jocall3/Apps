
import React, { useState, useMemo } from 'react';
import { NAV_ITEMS, NavItem } from '../constants';
import AppCard from './AppCard';
import { View } from '../types';

interface SwipeViewProps {
    openModalView: (view: View) => void;
}

const SwipeView: React.FC<SwipeViewProps> = ({ openModalView }) => {
    const appDeck = useMemo(() => NAV_ITEMS.filter((item): item is Extract<NavItem, { id: View }> => 'id' in item && !!item.id), []);

    const [currentIndex, setCurrentIndex] = useState(0);
    const [animation, setAnimation] = useState<{ direction: 'left' | 'right', key: number } | null>(null);

    const handleSwipe = (direction: 'left' | 'right') => {
        if (animation) return; // Prevent multiple swipes during animation

        const currentItem = appDeck[currentIndex];
        if (!currentItem) return;

        if (direction === 'right') {
            openModalView(currentItem.id);
        }

        setAnimation({ direction, key: currentIndex });
    };
    
    const handleBack = () => {
        if (animation) return;
        setCurrentIndex(prev => (prev - 1 + appDeck.length) % appDeck.length);
    };

    const handleAnimationEnd = () => {
        setAnimation(null);
        setCurrentIndex(prev => (prev + 1) % appDeck.length); // Loop back for infinite swiping
    };

    return (
        <div className="relative h-full w-full flex flex-col items-center justify-center p-4">
            <h1 className="text-3xl font-bold text-white tracking-wider mb-8 uppercase absolute top-8">
                Demo Bank Features
            </h1>
            <div className="relative w-full h-[60vh] max-w-sm max-h-[500px]">
                {appDeck.slice(currentIndex, currentIndex + 4).reverse().map((item, index) => {
                    const isTop = index === appDeck.slice(currentIndex, currentIndex + 4).length - 1;
                    return (
                        <AppCard
                            key={`${item.id}-${currentIndex + index}`} // Ensure key changes on back swipe
                            item={item}
                            isTop={isTop}
                            index={index}
                            animation={isTop ? animation : null}
                            onAnimationEnd={handleAnimationEnd}
                            onSwipe={handleSwipe}
                        />
                    );
                })}
            </div>
            <div className="flex items-center gap-8 mt-8">
                <ActionButton type="back" onClick={handleBack} />
                <ActionButton type="skip" onClick={() => handleSwipe('left')} />
                <ActionButton type="open" onClick={() => handleSwipe('right')} />
            </div>
        </div>
    );
};

const ActionButton: React.FC<{ type: 'open' | 'skip' | 'back', onClick: () => void }> = ({ type, onClick }) => {
    const icons = {
        open: () => <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>,
        skip: () => <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>,
        back: () => <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" /></svg>
    };

    const colors = {
        open: 'bg-green-500/20 text-green-300 hover:bg-green-500/40',
        skip: 'bg-red-500/20 text-red-300 hover:bg-red-500/40',
        back: 'bg-yellow-500/20 text-yellow-300 hover:bg-yellow-500/40'
    }

    const Icon = icons[type];
    
    return (
        <button 
            onClick={onClick}
            className={`w-20 h-20 rounded-full flex items-center justify-center transition-all duration-200 ${colors[type]}`}
            aria-label={type}
        >
            <Icon />
        </button>
    );
};

export default SwipeView;
