
import React, { useState, useCallback, useRef, useLayoutEffect } from 'react';
import { EditorPanel } from './components/EditorPanel';
import { AnalysisPanel } from './components/AnalysisPanel';
import { analyzeFileContent } from './services/geminiService';
import { AnalysisResult, Segment } from './types';
import { PLACEHOLDER_CODE } from './constants';

function App() {
  const [fileContent, setFileContent] = useState<string>(PLACEHOLDER_CODE);
  const [analysis, setAnalysis] = useState<AnalysisResult | null>(null);
  const [selectedSegment, setSelectedSegment] = useState<Segment | null>(null);
  const [isEditing, setIsEditing] = useState<boolean>(true);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [linePath, setLinePath] = useState<string | null>(null);

  const mainRef = useRef<HTMLDivElement>(null);

  const handleAnalyze = useCallback(async () => {
    if (!fileContent.trim()) {
      setError("Cannot analyze an empty file.");
      return;
    }
    
    setIsLoading(true);
    setError(null);
    setAnalysis(null);
    setSelectedSegment(null);
    setLinePath(null);

    try {
      const result = await analyzeFileContent(fileContent);
      setAnalysis(result);
      setIsEditing(false);
    } catch (e) {
      if (e instanceof Error) {
        setError(e.message);
      } else {
        setError("An unexpected error occurred.");
      }
      setIsEditing(true);
    } finally {
      setIsLoading(false);
    }
  }, [fileContent]);
  
  const handleSelectSegment = useCallback((segment: Segment) => {
    // If the same segment is clicked, deselect it
    if (selectedSegment && selectedSegment.start === segment.start) {
      setSelectedSegment(null);
    } else {
      setSelectedSegment(segment);
      const element = document.getElementById(`segment-${segment.start}`);
      if (element) {
          element.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    }
  }, [selectedSegment]);

  const handleSetContent = (newContent: string) => {
    setFileContent(newContent);
    setAnalysis(null);
    setSelectedSegment(null);
    setLinePath(null);
    if (!isEditing) {
        setIsEditing(true);
    }
  }

  useLayoutEffect(() => {
    if (selectedSegment && mainRef.current) {
        const mainRect = mainRef.current.getBoundingClientRect();
        const editorEl = document.getElementById(`segment-${selectedSegment.start}`);
        const analysisEl = document.getElementById(`analysis-card-${selectedSegment.start}`);

        if(editorEl && analysisEl) {
            const startRect = editorEl.getBoundingClientRect();
            const endRect = analysisEl.getBoundingClientRect();

            const startX = startRect.right - mainRect.left;
            const startY = startRect.top + startRect.height / 2 - mainRect.top;

            const endX = endRect.left - mainRect.left;
            const endY = endRect.top + endRect.height / 2 - mainRect.top;
            
            const controlPointX1 = startX + (endX - startX) * 0.25;
            const controlPointX2 = endX - (endX - startX) * 0.25;

            setLinePath(`M ${startX} ${startY} C ${controlPointX1} ${startY}, ${controlPointX2} ${endY}, ${endX} ${endY}`);
            return;
        }
    }
    setLinePath(null);
  }, [selectedSegment, analysis]);


  return (
    <div className="min-h-screen bg-gray-900 text-gray-200 flex flex-col p-4 overflow-hidden">
      <header className="text-center mb-6 flex-shrink-0">
        <h1 className="text-4xl font-bold text-white">
          AI Interactive File Analyzer
        </h1>
        <p className="text-lg text-gray-400 mt-1">
          Visually map and understand any file's architecture like a story.
        </p>
      </header>
      <main ref={mainRef} className="flex-grow grid grid-cols-1 lg:grid-cols-2 gap-4 h-[calc(100vh-120px)] relative">
          {linePath && (
            <svg className="absolute top-0 left-0 w-full h-full pointer-events-none z-20 overflow-visible">
              <defs>
                <linearGradient id="line-gradient" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" style={{ stopColor: 'rgba(99, 102, 241, 0.7)' }} />
                  <stop offset="100%" style={{ stopColor: 'rgba(139, 92, 246, 0.7)' }} />
                </linearGradient>
                <filter id="glow">
                  <feGaussianBlur stdDeviation="3.5" result="coloredBlur" />
                  <feMerge>
                    <feMergeNode in="coloredBlur" />
                    <feMergeNode in="SourceGraphic" />
                  </feMerge>
                </filter>
              </defs>
              <path
                d={linePath}
                stroke="url(#line-gradient)"
                strokeWidth="2"
                fill="none"
                strokeLinecap="round"
                style={{ filter: 'url(#glow)' }}
                className="transition-all duration-500 ease-in-out"
              />
            </svg>
          )}
          <EditorPanel 
            content={fileContent} 
            setContent={handleSetContent}
            onAnalyze={handleAnalyze}
            isLoading={isLoading}
            isEditing={isEditing}
            setIsEditing={setIsEditing}
            analysis={analysis}
            selectedSegment={selectedSegment}
            onSelectSegment={handleSelectSegment}
          />
          <AnalysisPanel 
            analysis={analysis}
            isLoading={isLoading}
            error={error}
            selectedSegment={selectedSegment}
            onSelectSegment={handleSelectSegment}
          />
      </main>
    </div>
  );
}

export default App;
