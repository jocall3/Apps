import React from 'react';
// FIX: Corrected import path for Card component after refactoring.
import Card from './Card/index';

interface ImpactTrackerProps {
  treesPlanted: number;
  progress: number;
}

const ImpactTracker: React.FC<ImpactTrackerProps> = ({ treesPlanted, progress }) => {

  const TreeIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10 text-green-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4.5 17.5l4-4 4 4M4.5 21.5h15M12 5.5v12m0 0l-4-4m4 4l4-4" />
    </svg>
  );

  return (
    <Card title="Our Green Impact" className="h-full">
      <div className="flex flex-col items-center justify-center h-full text-center">
        <TreeIcon />
        <p className="text-5xl font-bold text-white mt-4">{treesPlanted}</p>
        <p className="text-gray-400 mt-1">Trees Planted</p>
        <div className="w-full bg-gray-700 rounded-full h-2.5 mt-6">
            <div className="bg-gradient-to-r from-green-400 to-cyan-500 h-2.5 rounded-full" style={{ width: `${progress}%` }}></div>
        </div>
        <p className="text-xs text-gray-500 mt-2">{progress}% to the next tree</p>
      </div>
    </Card>
  );
};

export default ImpactTracker;