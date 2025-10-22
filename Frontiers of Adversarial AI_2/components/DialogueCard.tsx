
import React from 'react';
import type { Persona } from '../types';
import { GptIcon, GeminiIcon, SystemIcon, ObserverIcon, ApolloIcon, HephaestusIcon, AresIcon, AthenaIcon, DionysusIcon, HeraIcon, HermesIcon, HadesIcon } from './IconComponents';
import { useAppContext } from '../state/appContext';

interface DialogueCardProps {
    entry: {
        id: string;
        role: Persona;
        title: string;
        content: string;
    };
}

const icons: { [key in Persona]: React.ReactNode } = {
    GPT: <GptIcon />,
    Gemini: <GeminiIcon />,
    System: <SystemIcon />,
    Observer: <ObserverIcon />,
    Apollo: <ApolloIcon />,
    Hephaestus: <HephaestusIcon />,
    Ares: <AresIcon />,
    Athena: <AthenaIcon />,
    Dionysus: <DionysusIcon />,
    Hera: <HeraIcon />,
    Hermes: <HermesIcon />,
    Hades: <HadesIcon />,
};

const borderColors: { [key in Persona]: string } = {
    GPT: 'border-teal-500/50',
    Gemini: 'border-purple-500/50',
    System: 'border-blue-500/50',
    Observer: 'border-yellow-500/50',
    Apollo: 'border-amber-400/50',
    Hephaestus: 'border-orange-600/50',
    Ares: 'border-red-500/50',
    Athena: 'border-indigo-400/50',
    Dionysus: 'border-fuchsia-500/50',
    Hera: 'border-sky-400/50',
    Hermes: 'border-lime-400/50',
    Hades: 'border-slate-500/50',
};

const DialogueCard: React.FC<DialogueCardProps> = ({ entry }) => {
    const { state } = useAppContext();
    const { isLoading, dialogue } = state;

    const isStreaming = isLoading && dialogue.length > 0 && dialogue[dialogue.length - 1].id === entry.id;

    return (
        <div className={`bg-gray-800/50 rounded-lg border ${borderColors[entry.role] || 'border-gray-600'} shadow-lg overflow-hidden animate-fade-in`}>
            <div className="p-4 border-b border-gray-700 flex items-center gap-3">
                {icons[entry.role] || <SystemIcon />}
                <div>
                    <h3 className="text-sm font-semibold text-gray-400">{entry.role}'s Turn</h3>
                    <h2 className="text-lg font-bold text-gray-100">{entry.title}</h2>
                </div>
            </div>
            <div className="p-5 prose prose-invert prose-sm max-w-none text-gray-300 whitespace-pre-wrap">
                {entry.content}
                {isStreaming && <span className="inline-block w-2 h-4 bg-purple-400 animate-pulse ml-1" />}
            </div>
        </div>
    );
};

export default DialogueCard;
