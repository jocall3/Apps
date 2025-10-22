
import React from 'react';
import type { LoreDocument } from '../../../types';

const LogEntryRenderer: React.FC<{ doc: LoreDocument }> = ({ doc }) => {
    const sections = (doc.content as string).split('\n\n');

    return (
        <div className="prose prose-invert prose-sm max-w-none font-mono">
            {sections.map((section, index) => {
                const [title, ...content] = section.split(':');
                if (content.length === 0) {
                    return <p key={index}>{section}</p>;
                }
                return (
                    <div key={index} className="mb-2">
                        <span className="text-purple-400">{title}:</span>
                        <span className="text-gray-300 whitespace-pre-wrap">{content.join(':')}</span>
                    </div>
                );
            })}
        </div>
    );
};

export default LogEntryRenderer;
