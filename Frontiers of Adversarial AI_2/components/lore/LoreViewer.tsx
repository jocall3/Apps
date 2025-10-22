
import React, { useState } from 'react';
import { allLore, loreCategories } from '../../lib/lore';
import LoreMenu from './LoreMenu';
import CaseFileRenderer from './renderers/CaseFileRenderer';
import PersonnelFileRenderer from './renderers/PersonnelFileRenderer';
import BestiaryRenderer from './renderers/BestiaryRenderer';
import GenericTextRenderer from './renderers/GenericTextRenderer';
import ChildLogRenderer from '../child-protocol/LogRenderer'; // Use the same renderer for consistency

const LoreViewer: React.FC = () => {
    const [activeDocId, setActiveDocId] = useState<string>('case_files_001');

    const activeDoc = allLore.find(doc => doc.id === activeDocId);
    const activeCategory = loreCategories.find(cat => cat.documents.some(d => d.id === activeDocId));

    const renderDoc = () => {
        if (!activeDoc) {
            return <div className="p-8 text-center text-gray-500">Select a document to read.</div>;
        }

        const type = activeDoc.id.split('_')[0];

        switch (type) {
            case 'case':
                return <CaseFileRenderer doc={activeDoc as any} />;
            case 'personnel':
                return <PersonnelFileRenderer doc={activeDoc as any} />;
            case 'bestiary':
                 return <BestiaryRenderer doc={activeDoc as any} />;
            case 'child':
                 return <ChildLogRenderer log={(activeDoc as any).entry} />;
            default:
                return <GenericTextRenderer doc={activeDoc} />;
        }
    };

    return (
        <div className="max-w-7xl mx-auto">
            <div className="text-center mb-6">
                 <h2 className="text-2xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-teal-400">
                    The MetaLab Archives
                </h2>
                <p className="text-gray-400 mt-1">A library of case files, treatises, and other apocrypha.</p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
                <div className="md:col-span-1">
                    <LoreMenu activeDocId={activeDocId} setActiveDocId={setActiveDocId} />
                </div>
                <div className="md:col-span-3 bg-gray-800/50 rounded-lg border border-gray-700 min-h-[60vh]">
                     {activeDoc && activeCategory && (
                        <div className="p-4 border-b border-gray-700 bg-gray-900/30 rounded-t-lg">
                            <span className="text-xs font-bold uppercase text-purple-400">{activeCategory.title}</span>
                            <h3 className="text-xl font-bold text-gray-100 mt-1">{activeDoc.title}</h3>
                        </div>
                    )}
                    <div className="p-6">
                        {renderDoc()}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default LoreViewer;
