
import React from 'react';

interface StoryDisplayProps {
  text: string;
  imageUrl?: string;
}

export const StoryDisplay: React.FC<StoryDisplayProps> = ({ text, imageUrl }) => {
  return (
    <div className="mb-6 animate-slide-in-up">
      {imageUrl && (
        <div className="mb-6 w-full aspect-video rounded-lg overflow-hidden shadow-lg border-2 border-brand-secondary/50">
          <img 
            src={imageUrl.startsWith('data:image') ? imageUrl : `data:image/jpeg;base64,${imageUrl}`} 
            alt="Story illustration" 
            className="w-full h-full object-cover" 
          />
        </div>
      )}
      <div className="text-brand-text-primary text-lg sm:text-xl leading-relaxed font-serif whitespace-pre-line bg-brand-surface p-4 rounded-md">
        {text}
      </div>
    </div>
  );
};
