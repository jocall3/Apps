
import React from 'react';
import type { BestiaryEntry } from '../../../types';

const BestiaryRenderer: React.FC<{ doc: BestiaryEntry }> = ({ doc }) => {
    const renderContent = (title: string, content: string) => (
        <div className="mb-4">
            <h4 className="font-semibold text-purple-300 mb-1">{title}</h4>
            <p className="text-gray-300 text-sm whitespace-pre-wrap">{content}</p>
        </div>
    );

    return (
        <div className="prose prose-invert prose-sm max-w-none">
            {renderContent("Appearance", doc.appearance)}
            {renderContent("Behavior", doc.behavior)}
            {renderContent("Habitat", doc.habitat)}
            <div className="mt-4 border-t border-gray-600 pt-4">
                 <h4 className="font-semibold text-yellow-400 mb-1">Jester's Note</h4>
                 <p className="text-gray-300 text-sm italic whitespace-pre-wrap">{doc.jesterNote}</p>
            </div>
        </div>
    );
};

export default BestiaryRenderer;
