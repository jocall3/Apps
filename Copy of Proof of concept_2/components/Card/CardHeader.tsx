// components/Card/CardHeader.tsx
import React from 'react';
import type { CardHeaderAction } from './Card.types';

interface CardHeaderProps {
  title?: string;
  subtitle?: string;
  isCollapsible?: boolean;
  isCollapsed: boolean;
  toggleCollapse: () => void;
  actions?: CardHeaderAction[];
}

export const CardHeader: React.FC<CardHeaderProps> = ({ title, subtitle, isCollapsible, isCollapsed, toggleCollapse, actions }) => {
  if (!title && !subtitle && (!actions || actions.length === 0)) {
    return null;
  }

  const handleHeaderClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (isCollapsible && (e.target as HTMLElement).closest('button') === null) {
      toggleCollapse();
    }
  };

  return (
    <div className={`flex items-start justify-between pb-4 ${isCollapsible ? 'cursor-pointer' : 'cursor-default'}`} onClick={handleHeaderClick}>
      <div className="flex-1 pr-4">
        {title && <h3 className="text-xl font-semibold text-gray-100 truncate">{title}</h3>}
        {subtitle && <p className="text-sm text-gray-400 mt-1">{subtitle}</p>}
      </div>
      <div className="flex items-center space-x-2 flex-shrink-0">
        {actions?.map(action => (
          <button key={action.id} onClick={action.onClick} aria-label={action.label} disabled={action.disabled} className="p-1.5 text-gray-400 hover:text-white hover:bg-gray-700/50 rounded-full transition-colors disabled:opacity-50 disabled:cursor-not-allowed">
            {React.cloneElement(action.icon, { className: 'h-5 w-5' })}
          </button>
        ))}
        {isCollapsible && (
          <button onClick={(e) => { e.stopPropagation(); toggleCollapse(); }} aria-label={isCollapsed ? 'Expand section' : 'Collapse section'} className="p-1.5 text-gray-400 hover:text-white hover:bg-gray-700/50 rounded-full transition-colors">
            <svg xmlns="http://www.w3.org/2000/svg" className={`h-5 w-5 transition-transform duration-300 ${isCollapsed ? 'rotate-0' : 'rotate-180'}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 15l7-7 7 7" />
            </svg>
          </button>
        )}
      </div>
    </div>
  );
};
