
import React from 'react';
import type { LoreDocument } from '../../../types';

const GenericTextRenderer: React.FC<{ doc: LoreDocument }> = ({ doc }) => {
    return (
        <div className="prose prose-invert prose-sm max-w-none text-gray-300 whitespace-pre-wrap">
            {doc.author && <p className="text-gray-500 italic">By: {doc.author}</p>}
            {doc.content}
        </div>
    );
};

export default GenericTextRenderer;
