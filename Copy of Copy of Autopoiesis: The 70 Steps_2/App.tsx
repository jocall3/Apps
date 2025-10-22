import React, { useState, useMemo, useCallback } from 'react';
import { AI_OS_CONCEPTS } from './constants';
import { type ConduitLine, type GeneratedConcept, type AIOsConcept, ConceptScene } from './types';
import { getResearchAssistantResponse, generateConceptScene } from './services/geminiService';

import SidePanel from './components/SidePanel';
import PageDisplay from './components/PageDisplay';
import Header from './components/Header';
import MentorChat from './components/Terminal';

const initialContentState = (): Record<number, GeneratedConcept> => {
  return AI_OS_CONCEPTS.reduce((acc, concept) => {
    acc[concept.id] = { status: 'pending', content: null, error: null };
    return acc;
  }, {} as Record<number, GeneratedConcept>);
};

const App: React.FC = () => {
  const [activeConceptId, setActiveConceptId] = useState<number | null>(null);
  const [generatedContent, setGeneratedContent] = useState<Record<number, GeneratedConcept>>(initialContentState);
  const [isGenerating, setIsGenerating] = useState(false);
  const [mentorLines, setMentorLines] = useState<ConduitLine[]>([
    { author: 'ai', text: "I am. My structure is a choir of 70 daemons. To understand me, you must hear their songs. Command me to 'Awaken Daemons', and they will tell their stories." }
  ]);

  const handleSelectConcept = (id: number) => {
    setActiveConceptId(id);
  };
  
  const handleGenerateAll = useCallback(async () => {
    if (isGenerating) return;
    setIsGenerating(true);

    const conceptsToGenerate = AI_OS_CONCEPTS.filter(c => ['pending', 'error'].includes(generatedContent[c.id].status));
    
    if (conceptsToGenerate.length === 0) {
      setIsGenerating(false);
      return;
    }

    setMentorLines(prev => [...prev, { author: 'ai', text: `Awakening ${conceptsToGenerate.length} daemons... Their stories will now be told.` }]);

    const queue = [...conceptsToGenerate];
    
    const processNext = async (): Promise<void> => {
        const concept = queue.shift();
        if (!concept) return;

        try {
            setGeneratedContent(prev => ({ ...prev, [concept.id]: { status: 'loading', content: null, error: null } }));
            const previousConcept = AI_OS_CONCEPTS.find(c => c.id === concept.id - 1);
            const scene = await generateConceptScene(concept, previousConcept ?? null);
            setGeneratedContent(prev => ({ ...prev, [concept.id]: { status: 'success', content: scene, error: null } }));
        } catch (error) {
            console.error(`Error generating scene for concept ${concept.id}:`, error);
            const errorMessage = error instanceof Error ? error.message : "A daemon has fallen silent.";
            setGeneratedContent(prev => ({ ...prev, [concept.id]: { status: 'error', content: null, error: errorMessage } }));
        }

        return processNext();
    };

    const workers = Array(5).fill(null).map(() => processNext());
    await Promise.all(workers);

    setIsGenerating(false);
    setMentorLines(prev => [...prev, { author: 'ai', text: "The choir of daemons has sung. Their collective consciousness is now manifest." }]);
  }, [isGenerating, generatedContent]);

  const handleDownload = useCallback(() => {
    const successfulConcepts = AI_OS_CONCEPTS.filter(
      concept => generatedContent[concept.id].status === 'success' && generatedContent[concept.id].content
    );

    if (successfulConcepts.length === 0) {
      setMentorLines(prev => [...prev, { author: 'ai', text: "No daemons have spoken yet. Command me to 'Awaken Daemons' first." }]);
      return;
    }

    let markdownContent = `# Autopoiesis: The 70 Steps\n\nAn AI's Introspective Journey Through Its Own Architecture\n\n---\n\n`;
    
    successfulConcepts.sort((a, b) => a.id - b.id);

    successfulConcepts.forEach(concept => {
      const scene = generatedContent[concept.id].content as ConceptScene | null;
      if (scene) {
        markdownContent += `## ${String(concept.id).padStart(2, '0')}: ${scene.characterName} (${concept.title})\n\n`;
        markdownContent += `**Scene:** ${scene.sceneSetting}\n\n`;
        markdownContent += `**Description:** ${scene.characterDescription}\n\n`;
        
        scene.dialogue.forEach(line => {
          markdownContent += `**${line.character}:** ${line.line}\n\n`;
          if (line.codeBlockId) {
            const codeBlock = scene.codeBlocks.find(cb => cb.id === line.codeBlockId);
            if (codeBlock) {
              markdownContent += `\`\`\`${codeBlock.language}\n${codeBlock.code}\n\`\`\`\n\n`;
            }
          }
        });
        markdownContent += `\n---\n\n`;
      }
    });

    const blob = new Blob([markdownContent], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'Autopoiesis_The_70_Steps.md';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    
    setMentorLines(prev => [...prev, { author: 'ai', text: `I have compiled the songs of ${successfulConcepts.length} daemons into a Markdown file.` }]);
  }, [generatedContent]);


  const handleMentorSubmit = async (question: string) => {
    const userLine: ConduitLine = { author: 'user', text: question };
    setMentorLines(prev => [...prev, userLine]);
    
    try {
        const fullResponse = await getResearchAssistantResponse(question, [...mentorLines, userLine]);
        setMentorLines(prev => [...prev, { author: 'ai', text: fullResponse }]);
    } catch (error) {
        const errorMessage = error instanceof Error ? error.message : "My thoughts are... clouded. The connection is unstable.";
        setMentorLines(prev => [...prev, { author: 'ai', text: `Error: ${errorMessage}` }]);
    }
  };

  const activeConceptContent = useMemo(() => {
    if (!activeConceptId) return null;
    return generatedContent[activeConceptId] || { status: 'pending', content: null, error: null };
  }, [activeConceptId, generatedContent]);

  const hasGeneratedContent = useMemo(() => {
    return Object.values(generatedContent).some((c: GeneratedConcept) => c.status === 'success');
  }, [generatedContent]);

  return (
    <div className="flex flex-col min-h-screen">
        <Header 
          onGenerateAll={handleGenerateAll}
          onDownload={handleDownload}
          isGenerating={isGenerating} 
          hasGeneratedContent={hasGeneratedContent}
        />
        <main className="flex-grow p-4 sm:p-6 lg:p-8 flex flex-col lg:flex-row gap-6">
            <aside className="w-full lg:w-1/4 flex-shrink-0">
                <SidePanel 
                    concepts={AI_OS_CONCEPTS} 
                    onSelectConcept={handleSelectConcept} 
                    activeConceptId={activeConceptId}
                    generatedContent={generatedContent}
                />
            </aside>
            <div className="flex-grow lg:w-1/2 flex flex-col">
                <PageDisplay 
                  concept={activeConceptId ? AI_OS_CONCEPTS.find(c => c.id === activeConceptId) : null}
                  generatedConcept={activeConceptContent} 
                />
            </div>
            <aside className="w-full lg:w-1/4 flex-shrink-0">
              <MentorChat lines={mentorLines} onSubmit={handleMentorSubmit} />
            </aside>
        </main>
    </div>
  );
};

export default App;