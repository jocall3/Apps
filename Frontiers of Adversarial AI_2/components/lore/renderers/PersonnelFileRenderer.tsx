
import React from 'react';
import type { PersonnelFile } from '../../../types';

const PersonnelFileRenderer: React.FC<{ doc: PersonnelFile }> = ({ doc }) => {

    const Section: React.FC<{title: string, children: React.ReactNode}> = ({title, children}) => (
        <div className="mb-4">
            <h4 className="text-sm font-bold uppercase text-purple-400 tracking-wider border-b border-purple-400/30 pb-1 mb-2">{title}</h4>
            <div className="prose prose-invert prose-sm max-w-none text-gray-300">
                {children}
            </div>
        </div>
    )

    const ProfileItem: React.FC<{label: string, content: string}> = ({label, content}) => (
         <p><strong>{label}:</strong> {content}</p>
    )

    return (
        <div>
            <Section title="Core Function">
                <p>{doc.content}</p>
            </Section>

            <Section title="Psychological Profile">
                <ProfileItem label="Archetype" content={doc.profile.archetype} />
                <ProfileItem label="Disposition" content={doc.profile.disposition} />
                <ProfileItem label="Cognitive Strengths" content={doc.profile.strengths} />
                <ProfileItem label="Cognitive Weaknesses" content={doc.profile.weaknesses} />
            </Section>
            
            <Section title="Operational Notes">
                <p>{doc.notes}</p>
            </Section>
        </div>
    );
};

export default PersonnelFileRenderer;
