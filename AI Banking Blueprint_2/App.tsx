
import React, { useState, useEffect, useCallback, useRef } from 'react';
import { CORE_MODULES } from './constants';
import { type ModulesContent, type ModuleState, type ConduitLine } from './types';
import { generateModuleDetails, analyzeImplementation, getResearchAssistantResponse } from './services/geminiService';

import SidePanel from './components/SidePanel';
import PageDisplay from './components/PageDisplay';
import Header from './components/Header';
import MentorChat from './components/Terminal';
import Footer from './components/Footer';
import { DownloadIcon, FilePdfIcon, ClearIcon } from './components/Icons';


interface BookGeneratorModalProps {
  isOpen: boolean;
  onClose: () => void;
  progress: number;
  totalPages: number;
  onDownload: (format: 'md' | 'pdf') => void;
  modulesContent: ModulesContent;
}

const BookGeneratorModal: React.FC<BookGeneratorModalProps> = ({ isOpen, onClose, progress, totalPages, onDownload, modulesContent }) => {
  if (!isOpen) return null;

  const chaptersGenerated = Object.values(modulesContent).filter((a: ModuleState) => a.status === 'success').length;
  const isComplete = progress >= totalPages;

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="modal-title">
      <div className="modal-content relative !text-slate-800" onClick={(e) => e.stopPropagation()}>
         <button onClick={onClose} className="absolute top-4 right-4 text-slate-500 hover:text-slate-800" aria-label="Close modal">
            <ClearIcon />
         </button>

        <h2 id="modal-title" className="text-2xl font-bold text-blue-600">
          {isComplete ? 'Blueprint Generation Complete' : 'Blueprint Generation Stopped'}
        </h2>
        <p className="mt-2 text-slate-600">
          Successfully generated <span className="font-bold text-slate-900">{chaptersGenerated}</span> out of <span className="font-bold text-slate-900">{totalPages}</span> pillars.
        </p>
        
        <div className="mt-6 flex justify-center gap-4">
            <button onClick={() => onDownload('md')} className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700">
                <DownloadIcon /> Download as Markdown
            </button>
            <button disabled title="PDF export coming soon" className="flex items-center gap-2 px-4 py-2 bg-slate-200 text-slate-500 rounded-md cursor-not-allowed">
                <FilePdfIcon /> Download as PDF
            </button>
        </div>

        {!isComplete && (
            <p className="mt-4 text-sm text-slate-500">You can download the successfully generated chapters now, or close this and continue later.</p>
        )}
      </div>
    </div>
  );
};


const App: React.FC = () => {
  const [modulesContent, setModulesContent] = useState<ModulesContent>({});
  const [activeModule, setActiveModule] = useState<number | null>(null);
  const [isIndexVisible, setIsIndexVisible] = useState(true);
  const [mentorLines, setMentorLines] = useState<ConduitLine[]>([
    { author: 'ai', text: 'Welcome to the AI Research Assistant. Ask any technical question about the pillars.' }
  ]);

  // Book Generation State
  const [isBookGeneratorOpen, setIsBookGeneratorOpen] = useState(false);
  const [isGeneratingBook, setIsGeneratingBook] = useState(false);
  const [bookGenerationProgress, setBookGenerationProgress] = useState(0);
  const stopGenerationRef = useRef(false);

  const fetchModuleContent = useCallback(async (index: number) => {
    if (modulesContent[index]?.status === 'success' || modulesContent[index]?.status === 'loading') {
      return;
    }

    setModulesContent(prev => ({
      ...prev,
      [index]: { status: 'loading', analyses: {} },
    }));

    try {
      const content = await generateModuleDetails(CORE_MODULES[index]);
      setModulesContent(prev => ({
        ...prev,
        [index]: { ...content, status: 'success', analyses: {} },
      }));
    } catch (error) {
      console.error(`Failed to load module ${index}:`, error);
      const errorMessage = error instanceof Error ? error.message : "An unknown error occurred.";
      setModulesContent(prev => ({
        ...prev,
        [index]: { status: 'error', error: errorMessage, analyses: {} },
      }));
      // Re-throw the error to be caught by the generator loop
      throw error;
    }
  }, [modulesContent]);

  useEffect(() => {
    // Pre-load the first module on initial render
    if (activeModule === null) {
      handleSelectModule(0);
    }
  }, []);

  const handleSelectModule = (index: number) => {
    setActiveModule(index);
    setIsIndexVisible(false);
    fetchModuleContent(index);
  };

  const handleBackToIndex = () => {
    setActiveModule(null);
    setIsIndexVisible(true);
  };

  const handleAnalyzePattern = async (pattern: string) => {
    if (activeModule === null) return;
    const moduleTitle = CORE_MODULES[activeModule];

    setModulesContent(prev => ({
      ...prev,
      [activeModule]: {
        ...prev[activeModule],
        analyses: { ...prev[activeModule].analyses, [pattern]: { status: 'loading' } },
      },
    }));

    try {
      const analysis = await analyzeImplementation(pattern, moduleTitle);
      setModulesContent(prev => ({
        ...prev,
        [activeModule]: {
          ...prev[activeModule],
          analyses: { ...prev[activeModule].analyses, [pattern]: { status: 'success', analysis } },
        },
      }));
    } catch (error) {
       const errorMessage = error instanceof Error ? error.message : "An unknown error occurred.";
       setModulesContent(prev => ({
         ...prev,
         [activeModule]: {
           ...prev[activeModule],
           analyses: { ...prev[activeModule].analyses, [pattern]: { status: 'error', error: errorMessage } },
         },
       }));
    }
  };

  const handleMentorSubmit = async (question: string) => {
    const newLines: ConduitLine[] = [...mentorLines, { author: 'user', text: question }];
    setMentorLines(newLines);
    
    try {
        const response = await getResearchAssistantResponse(question, mentorLines);
        setMentorLines(prev => [...prev, { author: 'ai', text: response }]);
    } catch (error) {
        const errorMessage = error instanceof Error ? error.message : "The AI assistant is currently unavailable.";
        setMentorLines(prev => [...prev, { author: 'ai', text: `Error: ${errorMessage}` }]);
    }
  };

  const handleGenerateBook = async () => {
    stopGenerationRef.current = false;
    setIsGeneratingBook(true);
    setBookGenerationProgress(0);
    setIsBookGeneratorOpen(true);

    for (let i = 0; i < CORE_MODULES.length; i++) {
        if (stopGenerationRef.current) {
            console.log("Book generation stopped by user.");
            break;
        }
        
        const content = modulesContent[i];
        if (content?.status !== 'success') {
            try {
                await fetchModuleContent(i);
            } catch (e) {
                console.error(`Generation failed for module ${i}, stopping blueprint generation.`);
                // The error state is already set within fetchModuleContent, so we can just stop.
                break; 
            }
        }

        setBookGenerationProgress(i + 1);
        
        // This is the critical fix: A 1.1-second delay is added after each API call
        // to reliably stay under the 60 requests/minute API rate limit.
        await new Promise(resolve => setTimeout(resolve, 1100)); 
    }

    setIsGeneratingBook(false);
  };

  const handleStopGeneration = () => {
    stopGenerationRef.current = true;
    setIsGeneratingBook(false);
  };

  const handleDownload = (format: 'md' | 'pdf') => {
    if (format === 'pdf') {
        alert('PDF generation is not yet implemented.');
        return;
    }

    let markdownContent = `# AI Banking Blueprint\n\n`;
    markdownContent += `An AI-Powered Guide to Engineering a Modern Digital Bank.\n\n---\n\n`;

    CORE_MODULES.forEach((title, index) => {
        const content = modulesContent[index];
        if (content?.status === 'success') {
            markdownContent += `## Pillar ${index + 1}: ${title.split(': ')[1]}\n\n`;
            if (content.introduction) {
                markdownContent += `### Introduction\n\n${content.introduction}\n\n`;
            }
            if (content.coreConcepts) {
                markdownContent += `### Core Concepts\n\n${content.coreConcepts}\n\n`;
            }
            if (content.implementations && content.implementations.length > 0) {
                markdownContent += `### Implementation Patterns\n\n`;
                content.implementations.forEach(impl => {
                    markdownContent += `#### ${impl.title}\n\n`;
                    markdownContent += `\`\`\`${impl.language}\n${impl.code}\n\`\`\`\n\n`;
                });
            }
            if (content.strategicImplication) {
                markdownContent += `### Strategic Implication\n\n> ${content.strategicImplication}\n\n`;
            }
            markdownContent += `---\n\n`;
        }
    });

    const blob = new Blob([markdownContent], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'AI-Banking-Blueprint.md';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };


  return (
    <div className="flex flex-col min-h-screen">
        <Header
            onGenerateBook={handleGenerateBook}
            onStopGeneration={handleStopGeneration}
            isGeneratingBook={isGeneratingBook}
            generationStatusText={isGeneratingBook ? 'Generating...' : 'Generate Blueprint'}
            bookGenerationProgress={bookGenerationProgress}
            totalSteps={CORE_MODULES.length}
        />
        <main className="flex-grow p-4 sm:p-6 lg:p-8 flex flex-col lg:flex-row gap-6">
            <div className={`transition-all duration-500 ease-in-out ${isIndexVisible ? 'w-full' : 'w-full lg:w-2/3'}`}>
              {isIndexVisible ? (
                  <SidePanel 
                      modules={CORE_MODULES} 
                      onSelectModule={handleSelectModule} 
                      modulesContent={modulesContent}
                      activeModule={activeModule}
                  />
              ) : activeModule !== null ? (
                  <div className="flex flex-col h-full">
                      <PageDisplay
                          title={CORE_MODULES[activeModule]}
                          moduleState={modulesContent[activeModule] || { status: 'idle', analyses: {} }}
                          moduleNumber={activeModule + 1}
                          onRetry={() => fetchModuleContent(activeModule)}
                          onAnalyzePattern={handleAnalyzePattern}
                      />
                      <Footer onBack={handleBackToIndex} isIndexVisible={isIndexVisible} />
                  </div>
              ) : null}
            </div>
            {!isIndexVisible && (
               <aside className="w-full lg:w-1/3">
                  <MentorChat lines={mentorLines} onSubmit={handleMentorSubmit} />
               </aside>
            )}
        </main>
        <BookGeneratorModal
          isOpen={isBookGeneratorOpen}
          onClose={() => setIsBookGeneratorOpen(false)}
          progress={bookGenerationProgress}
          totalPages={CORE_MODULES.length}
          onDownload={handleDownload}
          modulesContent={modulesContent}
        />
    </div>
  );
};

export default App;
