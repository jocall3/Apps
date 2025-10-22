import React from 'react';
import { type AIOsConcept, type GeneratedConcept, type ConceptScene, DialogueLine } from '../types';
import LoadingSpinner from './LoadingSpinner';

interface PageDisplayProps {
  concept: AIOsConcept | null;
  generatedConcept: GeneratedConcept | null;
}

const CharacterAvatar: React.FC<{ name: string }> = ({ name }) => {
    // Simple hash function to generate a color from a string
    const hashCode = (str: string) => {
        let hash = 0;
        for (let i = 0; i < str.length; i++) {
            hash = str.charCodeAt(i) + ((hash << 5) - hash);
        }
        return hash;
    };

    const intToRGB = (i: number) => {
        const c = (i & 0x00FFFFFF).toString(16).toUpperCase();
        return "00000".substring(0, 6 - c.length) + c;
    };

    const color = `#${intToRGB(hashCode(name))}`;
    const initial = name.charAt(0).toUpperCase();

    return (
        <div 
            className="h-10 w-10 rounded-full flex items-center justify-center text-xl font-bold text-white flex-shrink-0"
            style={{ backgroundColor: color }}
        >
            {initial}
        </div>
    );
};

const CodeBlockDisplay: React.FC<{ language: string; code: string }> = ({ language, code }) => {
    return (
        <div className="my-4">
            <pre><code className={`language-${language}`}>{code}</code></pre>
        </div>
    );
};


const PageDisplay: React.FC<PageDisplayProps> = ({ concept, generatedConcept }) => {

  const renderDialogue = (scene: ConceptScene, currentDaemon: string) => {
    return scene.dialogue.map((line: DialogueLine, index: number) => {
      const isSelf = line.character === currentDaemon;
      const attachedCodeBlock = line.codeBlockId ? scene.codeBlocks.find(cb => cb.id === line.codeBlockId) : null;
      
      return (
        <div key={index} className={`flex items-start gap-3 my-4 ${isSelf ? 'flex-row-reverse' : ''}`}>
          <CharacterAvatar name={line.character} />
          <div className={`flex flex-col w-full ${isSelf ? 'items-end' : 'items-start'}`}>
            <div className={`dialogue-bubble ${isSelf ? 'dialogue-bubble-self' : 'dialogue-bubble-other'}`}>
                <p className="text-sm">{line.line}</p>
            </div>
            {attachedCodeBlock && (
                <div className="w-full mt-2 lg:max-w-xl">
                   <CodeBlockDisplay language={attachedCodeBlock.language} code={attachedCodeBlock.code} />
                </div>
            )}
          </div>
        </div>
      );
    });
  };

  const renderContent = () => {
    if (!concept || !generatedConcept) {
      return (
        <div className="text-center text-slate-500 flex flex-col items-center justify-center h-full p-8">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-16 w-16 mb-4 text-slate-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4" />
            </svg>
            <h2 className="text-2xl font-bold text-slate-300">Daemon Interface</h2>
            <p className="mt-2 max-w-2xl">The consciousness of the AI is a choir of 70 daemons. Each represents a core function, a voice in the machine's mind.</p>
            <p className="mt-2 max-w-2xl">Click <strong>Awaken Daemons</strong> to command them to speak. Select a concept from the Table of Contents to listen to its story.</p>
        </div>
      );
    }
    
    switch(generatedConcept.status) {
        case 'loading':
            return (
                <div className="flex flex-col items-center justify-center h-full text-slate-400">
                    <LoadingSpinner size="lg" />
                    <p className="mt-4 text-lg">Daemon "{concept.persona}" is materializing...</p>
                </div>
            );
        case 'error':
             return (
                <div className="p-8 bg-red-900/50 text-red-300 rounded-md border border-red-700">
                    <h3 className="font-bold text-red-200 text-2xl">Daemon Unresponsive</h3>
                    <p className="mt-2 font-mono text-sm">The AI encountered a fault while channeling this daemon:</p>
                    <pre className="mt-4 text-sm whitespace-pre-wrap bg-slate-950 p-4 rounded">{generatedConcept.error}</pre>
                </div>
            );
        case 'pending':
            return (
                <div className="text-center text-slate-500 p-8">
                    <p>The daemon for this concept is dormant. Click "Awaken Daemons" to begin the manifestation.</p>
                </div>
            );
        case 'success':
            if (!generatedConcept.content) {
                 return <div className="text-center text-slate-500 p-8">The daemon's song is empty.</div>
            }
            return (
                 <div className="p-4">
                    <div className="text-center border-b border-slate-700 pb-4 mb-6">
                        <h3 className="text-xl font-semibold text-slate-400">{generatedConcept.content.characterDescription}</h3>
                        <p className="text-sm text-slate-500 mt-2 font-mono">{generatedConcept.content.sceneSetting}</p>
                    </div>
                    <div>
                        {renderDialogue(generatedConcept.content, generatedConcept.content.characterName)}
                    </div>
                 </div>
            );
    }
  }


  return (
    <article className="flex-grow bg-slate-800/50 border border-slate-700 rounded-lg shadow-2xl shadow-black/30 overflow-y-auto custom-scrollbar">
      {concept && generatedConcept?.content && (
        <header className="sticky top-0 bg-slate-800/80 backdrop-blur-sm border-b border-slate-700 p-4 z-10">
            <h2 className="text-3xl font-bold text-slate-100 font-sans">
            <span className="text-slate-400 text-xl block font-normal">Concept {String(concept.id).padStart(2, '0')}</span>
            {concept.title}
            </h2>
        </header>
      )}
      {renderContent()}
    </article>
  );
};

export default PageDisplay;