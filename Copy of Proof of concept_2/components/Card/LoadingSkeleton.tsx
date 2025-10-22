// components/Card/LoadingSkeleton.tsx
import React from 'react';

export const LoadingSkeleton: React.FC = () => (
  <div className="space-y-4 animate-pulse p-6">
    <div className="flex items-center justify-between">
      <div className="h-6 bg-gray-700 rounded-md w-1/3"></div>
      <div className="h-6 bg-gray-700 rounded-full w-6"></div>
    </div>
    <div className="space-y-3 pt-4">
      <div className="h-4 bg-gray-700 rounded-md w-full"></div>
      <div className="h-4 bg-gray-700 rounded-md w-5/6"></div>
      <div className="h-4 bg-gray-700 rounded-md w-3/4"></div>
    </div>
    <div className="space-y-3 pt-6">
      <div className="h-4 bg-gray-700 rounded-md w-1/2"></div>
      <div className="h-4 bg-gray-700 rounded-md w-4/6"></div>
    </div>
  </div>
);
