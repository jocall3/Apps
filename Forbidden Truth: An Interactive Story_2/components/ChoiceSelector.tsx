
import React from 'react';

interface ChoiceSelectorProps {
  choices: string[];
  onChoiceSelected: (choice: string) => void;
}

export const ChoiceSelector: React.FC<ChoiceSelectorProps> = ({ choices, onChoiceSelected }) => {
  return (
    <div className="mt-8 animate-slide-in-up" style={{animationDelay: '0.3s'}}>
      <h3 className="text-xl font-semibold text-brand-text-secondary mb-4 text-center">Make Your Choice:</h3>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {choices.map((choice, index) => (
          <button
            key={index}
            onClick={() => onChoiceSelected(choice)}
            className="w-full p-4 bg-brand-primary text-white font-semibold rounded-lg shadow-md hover:bg-violet-700 focus:outline-none focus:ring-2 focus:ring-brand-secondary focus:ring-opacity-75 transition-all duration-150 ease-in-out transform hover:scale-105"
            style={{ animationDelay: `${0.4 + index * 0.1}s` }}
          >
            {choice}
          </button>
        ))}
      </div>
    </div>
  );
};
