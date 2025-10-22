
import React from 'react';
import type { CaseFile } from '../../../types';

const CaseFileRenderer: React.FC<{ doc: CaseFile }> = ({ doc }) => {
    const renderSection = (title: string, content: string, color: string) => (
        <div className={`mb-4 border-l-4 p-4 rounded-r-md ${color}`}>
            <h4 className="font-bold text-lg mb-2">{title}</h4>
            <p className="text-gray-300 whitespace-pre-wrap">{content}</p>
        </div>
    );
    
    return (
        <div className="prose prose-invert prose-sm max-w-none space-y-6">
            <div>
                <h3 className="text-xl font-bold text-gray-200 mb-2">Claim:</h3>
                <p className="text-lg italic text-gray-400">"{doc.content}"</p>
            </div>
            <div className="border-t border-gray-700 pt-6">
                {renderSection("Thesis (Apollo/GPT)", doc.thesis, "border-teal-500 bg-teal-500/10")}
                {renderSection("Antithesis (Hephaestus/Gemini)", doc.antithesis, "border-purple-500 bg-purple-500/10")}
                {doc.chaosInjection && <div className="text-center my-4 text-fuchsia-400 italic">-- Jester injects chaos: "{doc.chaosInjection}" --</div>}
                {renderSection("Synthesis", doc.synthesis, "border-yellow-500 bg-yellow-500/10")}
            </div>
        </div>
    );
};

export default CaseFileRenderer;
