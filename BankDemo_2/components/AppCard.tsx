
import React, { useState, useRef, useEffect } from 'react';
import { NavItem } from '../constants';
import { View } from '../types';

interface AppCardProps {
    item: Extract<NavItem, { id: View }>;
    isTop: boolean;
    index: number;
    animation: { direction: 'left' | 'right', key: number } | null;
    onAnimationEnd: () => void;
    onSwipe: (direction: 'left' | 'right') => void;
}

const AppCard: React.FC<AppCardProps> = ({ item, isTop, index, animation, onAnimationEnd, onSwipe }) => {
    const [dragState, setDragState] = useState({ isDragging: false, startX: 0, deltaX: 0 });
    const cardRef = useRef<HTMLDivElement>(null);
    
    useEffect(() => {
        if (animation && cardRef.current) {
            const handler = () => {
                onAnimationEnd();
                cardRef.current?.removeEventListener('transitionend', handler);
            };
            cardRef.current.addEventListener('transitionend', handler);
        }
    }, [animation, onAnimationEnd]);
    
    const handlePointerDown = (e: React.PointerEvent) => {
        if (!isTop || animation) return;
        setDragState({ isDragging: true, startX: e.clientX, deltaX: 0 });
        (e.target as HTMLElement).setPointerCapture(e.pointerId);
    };

    const handlePointerMove = (e: React.PointerEvent) => {
        if (!dragState.isDragging || !isTop || animation) return;
        setDragState(prev => ({ ...prev, deltaX: e.clientX - prev.startX }));
    };

    const handlePointerUp = (e: React.PointerEvent) => {
        if (!dragState.isDragging || !isTop || animation) return;
        (e.target as HTMLElement).releasePointerCapture(e.pointerId);
        
        const swipeThreshold = 100;
        if (dragState.deltaX > swipeThreshold) {
            onSwipe('right');
        } else if (dragState.deltaX < -swipeThreshold) {
            onSwipe('left');
        }

        setDragState({ isDragging: false, startX: 0, deltaX: 0 });
    };

    const getCardStyle = (): React.CSSProperties => {
        if (!isTop) {
            return {
                transform: `scale(${1 - (index * 0.05)}) translateY(-${index * 10}px)`,
                zIndex: 10 - index,
            };
        }

        if (animation) {
             const exitX = animation.direction === 'right' ? '150%' : '-150%';
             const rotate = animation.direction === 'right' ? 30 : -30;
             return {
                transform: `translateX(${exitX}) rotate(${rotate}deg)`,
                transition: 'transform 0.5s ease-in-out',
                zIndex: 20
             };
        }

        if (dragState.isDragging) {
            const rotation = dragState.deltaX / 20;
            return {
                transform: `translateX(${dragState.deltaX}px) rotate(${rotation}deg)`,
                transition: 'none',
                zIndex: 20
            };
        }

        return {
            transform: 'translateX(0px) rotate(0deg)',
            transition: 'transform 0.3s ease-out',
            zIndex: 20
        };
    };

    return (
        <div
            ref={cardRef}
            className="absolute inset-0 bg-gray-800/80 backdrop-blur-md border border-gray-700/50 rounded-2xl shadow-2xl p-6 flex flex-col justify-center cursor-grab touch-none"
            style={getCardStyle()}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
        >
            <div className="text-center">
                <div className="w-20 h-20 bg-cyan-500/10 rounded-full flex items-center justify-center text-cyan-300 mx-auto">
                    {React.cloneElement(item.icon, { className: 'h-10 w-10' })}
                </div>
                <h2 className="text-2xl font-bold text-white mt-4">{item.label}</h2>
            </div>
        </div>
    );
};

export default AppCard;
