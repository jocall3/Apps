// components/Card/CardFooter.tsx
import React, { ReactNode } from 'react';

export const CardFooter: React.FC<{ children?: ReactNode }> = ({ children }) => {
  if (!children) return null;
  return (
    <div className="pt-4 border-t border-gray-700/60">
      {children}
    </div>
  );
};
