
import React from 'react';
import { Evidence, EvidenceType } from '../types';
import { DocumentIcon, ImageIcon, QuoteIcon, SignalIcon } from './Icons';

interface EvidenceCardProps {
  evidence: Evidence;
}

const Card: React.FC<{ children: React.ReactNode, className?: string }> = ({ children, className = '' }) => (
  <div className={`bg-neutral-900/50 border border-neutral-700/50 rounded-lg p-4 h-full flex flex-col hover:border-cyan-500/50 transition-colors duration-300 shadow-lg ${className}`}>
    {children}
  </div>
);

const CardHeader: React.FC<{ icon: React.ReactNode; title: string }> = ({ icon, title }) => (
  <div className="flex items-center space-x-2 text-cyan-400 border-b border-neutral-700/50 pb-2 mb-3">
    {icon}
    <h3 className="font-bold tracking-wider">{title}</h3>
  </div>
);

export const EvidenceCard: React.FC<EvidenceCardProps> = ({ evidence }) => {
  switch (evidence.type) {
    case EvidenceType.DOCUMENT:
      return (
        <Card className="font-serif">
          <CardHeader icon={<DocumentIcon />} title={evidence.title} />
          <p className="text-xs font-bold text-neutral-500 uppercase">{evidence.agency}</p>
          <p className="mt-2 text-sm text-neutral-300 whitespace-pre-wrap flex-grow">{evidence.content.replace(/\[REDACTED\]/g, '█'.repeat(8))}</p>
        </Card>
      );
    case EvidenceType.IMAGE:
      return (
        <Card>
          <CardHeader icon={<ImageIcon />} title={evidence.title} />
          <div className="flex-grow flex flex-col justify-between">
            <img src={evidence.imageUrl} alt={evidence.caption} className="w-full h-auto object-cover rounded my-2" />
            <p className="text-sm italic text-neutral-400 mt-2">{evidence.caption}</p>
          </div>
        </Card>
      );
    case EvidenceType.EXPERT_ANALYSIS:
      return (
        <Card>
          <CardHeader icon={<QuoteIcon />} title={evidence.title} />
          <div className="flex-grow flex flex-col justify-center">
            <blockquote className="text-lg italic text-neutral-200 border-l-4 border-cyan-500 pl-4 my-4">
              "{evidence.expert.quote}"
            </blockquote>
            <div className="text-right mt-2">
              <p className="font-bold text-neutral-300">{evidence.expert.name}</p>
              <p className="text-sm text-neutral-400">{evidence.expert.title}</p>
            </div>
          </div>
        </Card>
      );
    case EvidenceType.AUDIO_LOG:
      return (
        <Card>
          <CardHeader icon={<SignalIcon />} title={evidence.title} />
          <div className="my-4 flex items-center space-x-2">
            <div className="w-full h-10 bg-neutral-800 rounded-md flex items-center px-2">
              <div className="h-1 w-1 bg-cyan-400 rounded-full animate-[pulse_1.5s_ease-in-out_infinite]"></div>
              <div className="h-4 w-0.5 bg-cyan-400/50 ml-2"></div>
              <div className="h-6 w-0.5 bg-cyan-400/50 ml-1"></div>
              <div className="h-3 w-0.5 bg-cyan-400/50 ml-1"></div>
              <div className="h-5 w-0.5 bg-cyan-400/50 ml-2"></div>
              <div className="h-8 w-0.5 bg-cyan-400 ml-1"></div>
              <div className="h-5 w-0.5 bg-cyan-400/50 ml-1"></div>
              <div className="h-3 w-0.5 bg-cyan-400/50 ml-2"></div>
            </div>
          </div>
          <p className="text-sm italic text-neutral-400 flex-grow">"{evidence.transcript}"</p>
        </Card>
      );
    default:
      return null;
  }
};
