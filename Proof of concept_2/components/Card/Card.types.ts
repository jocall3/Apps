// components/Card/Card.types.ts
import { ReactNode } from 'react';

export type CardVariant = 'default' | 'outline' | 'ghost' | 'interactive';

export interface CardHeaderAction {
  id: string;
  icon: React.ReactElement;
  onClick: (event: React.MouseEvent<HTMLButtonElement>) => void;
  label: string; 
  disabled?: boolean;
}

export interface CardProps {
  title?: string;
  subtitle?: string;
  children?: ReactNode;
  headerActions?: CardHeaderAction[];
  footerContent?: ReactNode;
  isCollapsible?: boolean;
  defaultCollapsed?: boolean;
  isLoading?: boolean;
  errorState?: string | null;
  onRetry?: () => void;
  className?: string;
  variant?: CardVariant;
  padding?: 'sm' | 'md' | 'lg' | 'none';
  onClick?: (event: React.MouseEvent<HTMLDivElement>) => void;
  loadingIndicator?: ReactNode;
}
