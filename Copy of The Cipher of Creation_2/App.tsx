
import React, { useState, useCallback } from 'react';
import type { Chapter } from './types';
import { CHAPTER_OUTLINE } from './constants/story';
import { generateChapterContent } from './services/geminiService';
import { useSpeechSynthesis } from './hooks/useSpeechSynthesis';

import Background from './components/Background';
import Header from './components/Header';
import ChapterDisplay from './components/ChapterDisplay';
import GenerateButton from './components/GenerateButton';
import LoadingSpinner from './components/LoadingSpinner';

function App() {
  const [chapters, setChapters] = useState<Chapter[]>([]);
  const [currentChapterIndex, setCurrentChapterIndex] = useState<number>(0);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  
  const speech = useSpeechSynthesis();

  const handleGenerateChapter = useCallback(async () => {
    if (speech.isPlaying || speech.isPaused) {
      speech.cancel();
    }

    if (currentChapterIndex >= CHAPTER_OUTLINE.length) return;

    setIsLoading(true);
    setError(null);

    const nextChapterOutline = CHAPTER_OUTLINE[currentChapterIndex];
    try {
      const content = await generateChapterContent(nextChapterOutline, chapters);
      
      if (content.startsWith('Error')) {
          setError(content);
      } else {
        const newChapter: Chapter = {
            number: nextChapterOutline.chapter,
            title: nextChapterOutline.title,
            content: content,
        };
        setChapters(prev => [...prev, newChapter]);
        setCurrentChapterIndex(prev => prev + 1);
      }
    } catch (err) {
        const message = err instanceof Error ? err.message : 'An unknown error occurred.';
        setError(`Failed to generate chapter: ${message}`);
    } finally {
        setIsLoading(false);
    }
  }, [currentChapterIndex, chapters, speech]);

  const isStoryComplete = currentChapterIndex >= CHAPTER_OUTLINE.length;

  return (
    <>
      <Background />
      <main className="relative min-h-screen px-4 py-8">
        <Header />
        <div className="container mx-auto">
          <ChapterDisplay chapters={chapters} speech={speech} />
          {isLoading && <LoadingSpinner />}
          {error && (
            <div className="text-center my-4 p-4 bg-red-900 border border-red-500 text-white max-w-4xl mx-auto rounded-sm">
              <p className="font-mono-display">ERROR</p>
              <p>{error}</p>
            </div>
          )}
          <GenerateButton 
            onClick={handleGenerateChapter}
            disabled={isLoading || isStoryComplete}
            isStoryStarted={chapters.length > 0}
            isComplete={isStoryComplete}
          />
        </div>
      </main>
    </>
  );
}

export default App;
