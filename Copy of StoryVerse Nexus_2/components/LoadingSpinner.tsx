
import React from 'react';

const LoadingSpinner: React.FC = () => {
    return (
        <div className="relative h-12 w-12">
            <div className="absolute inset-0 border-4 border-magenta-500/30 rounded-full"></div>
            <div className="absolute inset-0 border-t-4 border-magenta-500 rounded-full animate-spin"></div>
        </div>
    );
};

export default LoadingSpinner;
