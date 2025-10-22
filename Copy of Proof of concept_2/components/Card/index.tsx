// components/Card/index.tsx
import React, { useState, useEffect, useRef, useCallback } from 'react';
import type { CardProps } from './Card.types';
import { getVariantClasses, getPaddingClasses } from './Card.helpers';
import { CardHeader } from './CardHeader';
import { CardFooter } from './CardFooter';
import { LoadingSkeleton } from './LoadingSkeleton';
import { ErrorDisplay } from './ErrorDisplay';

export const Card: React.FC<CardProps> = ({
  title,
  subtitle,
  children,
  className = '',
  variant = 'default',
  padding = 'md',
  headerActions,
  footerContent,
  isCollapsible = false,
  defaultCollapsed = false,
  isLoading = false,
  errorState = null,
  onRetry,
  loadingIndicator,
  onClick,
}) => {
  const [isCollapsed, setIsCollapsed] = useState(isCollapsible && defaultCollapsed);
  const contentRef = useRef<HTMLDivElement>(null);
  const [contentHeight, setContentHeight] = useState<number | string>('auto');

  const toggleCollapse = useCallback(() => {
    if (isCollapsible) setIsCollapsed(prev => !prev);
  }, [isCollapsible]);

  useEffect(() => {
    if (isCollapsible) {
      setContentHeight(isCollapsed ? 0 : contentRef.current?.scrollHeight ?? 'auto');
    }
  }, [isCollapsed, isCollapsible, children]);

  useEffect(() => {
    if (!isCollapsible && isCollapsed) setIsCollapsed(false);
  }, [isCollapsible, isCollapsed]);

  const baseClasses = getVariantClasses(variant);
  const paddingClasses = getPaddingClasses(padding);
  const finalContainerClasses = `${baseClasses} ${className} overflow-hidden`.trim().replace(/\s+/g, ' ');

  const renderCardContent = () => {
    if (isLoading) return loadingIndicator || <LoadingSkeleton />;
    if (errorState) return <ErrorDisplay message={errorState} onRetry={onRetry} />;

    const contentWrapperStyle = { height: isCollapsible ? contentHeight : 'auto' };
    return (
      <div style={contentWrapperStyle} className="transition-[height] duration-500 ease-in-out overflow-hidden" aria-hidden={isCollapsed}>
        <div ref={contentRef}>
          <div className="pt-4">{children}</div>
        </div>
      </div>
    );
  };

  return (
    <div className={finalContainerClasses} onClick={onClick}>
      <div className={paddingClasses}>
        <CardHeader
          title={title}
          subtitle={subtitle}
          isCollapsible={isCollapsible}
          isCollapsed={!!isCollapsed}
          toggleCollapse={toggleCollapse}
          actions={headerActions}
        />
        {(isLoading || errorState) ? renderCardContent() : (
          <>
            {renderCardContent()}
            <CardFooter>{footerContent}</CardFooter>
          </>
        )}
      </div>
    </div>
  );
};

export default Card;
