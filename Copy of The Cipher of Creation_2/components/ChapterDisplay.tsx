
import React, { useRef, useEffect } from 'react';
import type { Chapter } from '../types';
import SpeechControls from './SpeechControls';
import type { useSpeechSynthesis } from '../hooks/useSpeechSynthesis';

interface ChapterDisplayProps {
  chapters: Chapter[];
  speech: ReturnType<typeof useSpeechSynthesis>;
}

const ChapterDisplay: React.FC<ChapterDisplayProps> = ({ chapters, speech }) => {
  const endOfChaptersRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    endOfChaptersRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chapters]);
  
  if (chapters.length === 0) {
    return null;
  }

  return (
    <div className="space-y-12">
      {chapters.map((chapter) => {
        const isThisChapterPlaying = speech.isPlaying && speech.spokenText === chapter.content;
        const isThisChapterPaused = speech.isPaused && speech.spokenText === chapter.content;

        return (
          <article 
            key={chapter.number} 
            className="max-w-4xl mx-auto p-6 md:p-8 bg-black bg-opacity-30 border border-cyan-900 rounded-sm backdrop-blur-sm"
          >
            <h2 className="font-mono-display text-2xl md:text-3xl text-amber-400 mb-2">
              Chapter {chapter.number}: {chapter.title}
            </h2>

            <SpeechControls 
              isPlaying={isThisChapterPlaying}
              isPaused={isThisChapterPaused}
              onPlay={() => speech.play({ text: `${chapter.title}. ${chapter.content}` })}
              onPause={speech.pause}
              onResume={speech.resume}
              onStop={speech.cancel}
            />

            <div className={`mt-4 text-lg md:text-xl leading-relaxed whitespace-pre-wrap selection:bg-amber-400 selection:text-slate-900 transition-colors duration-300 ${isThisChapterPlaying ? 'text-white' : 'text-gray-300'}`}>
              {chapter.content}
            </div>
          </article>
        );
      })}
      <div ref={endOfChaptersRef} />
    </div>
  );
};

export default ChapterDisplay;
