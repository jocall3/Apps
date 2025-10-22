
import React, { useState, useEffect, useCallback } from 'react';
import { StoryTurn } from './types';
import { geminiService } from './services/geminiService';
import { pdfService } from './services/pdfService';
import { StoryDisplay } from './components/StoryDisplay';
import { ChoiceSelector } from './components/ChoiceSelector';
import { LoadingSpinner } from './components/LoadingSpinner';
import { ErrorDisplay } from './components/ErrorDisplay';
import { PdfDownloadButton } from './components/PdfDownloadButton';
import { INITIAL_STORY_PROMPT, STORY_SYSTEM_INSTRUCTION } from './constants';

const App: React.FC = () => {
  const [storyTurns, setStoryTurns] = useState<StoryTurn[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [apiKeyExists, setApiKeyExists] = useState<boolean>(true); // Assume true initially

  const currentTurn = storyTurns.length > 0 ? storyTurns[storyTurns.length - 1] : null;

  const generateFullStoryContext = useCallback((): string => {
    return storyTurns.map(turn => {
      let turnContext = `Segment: ${turn.text}`;
      if (turn.choiceMade) {
        turnContext += `\nPlayer chose: ${turn.choiceMade}`;
      }
      return turnContext;
    }).join('\n\n---\n\n');
  }, [storyTurns]);

  const loadInitialStory = useCallback(async () => {
    if (!process.env.API_KEY) {
      setError("API Key not found. Please ensure the API_KEY environment variable is set.");
      setApiKeyExists(false);
      setIsLoading(false);
      return;
    }
    setApiKeyExists(true);
    setIsLoading(true);
    setError(null);
    try {
      const initialSegment = await geminiService.generateStorySegment(INITIAL_STORY_PROMPT, [], STORY_SYSTEM_INSTRUCTION);
      if (!initialSegment || !initialSegment.storyText || !initialSegment.choices) {
        throw new Error("Failed to initialize story from API.");
      }
      
      let imageBase64: string | undefined;
      try {
        imageBase64 = await geminiService.generateImageForStory(initialSegment.storyText);
      } catch (imgError) {
        console.warn("Failed to generate initial image:", imgError);
        // Continue without image if generation fails
      }

      const firstTurn: StoryTurn = {
        id: crypto.randomUUID(),
        text: initialSegment.storyText,
        image: imageBase64,
        availableChoices: initialSegment.choices,
      };
      setStoryTurns([firstTurn]);
    } catch (err) {
      console.error("Error loading initial story:", err);
      setError(err instanceof Error ? err.message : "An unknown error occurred while loading the story.");
    } finally {
      setIsLoading(false);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    loadInitialStory();
  }, [loadInitialStory]);

  const handleChoiceSelected = useCallback(async (choice: string) => {
    if (!currentTurn || !process.env.API_KEY) {
      setError(!process.env.API_KEY ? "API Key not found." : "Cannot proceed without current story turn.");
      if (!process.env.API_KEY) setApiKeyExists(false);
      return;
    }
    setApiKeyExists(true);
    setIsLoading(true);
    setError(null);

    const updatedLastTurn: StoryTurn = { ...currentTurn, choiceMade: choice, availableChoices: [] }; // Clear choices for past turn
    const previousTurns = [...storyTurns.slice(0, -1), updatedLastTurn];
    
    setStoryTurns(previousTurns); // Update immediately to show choice was made

    try {
      const storyContext = generateFullStoryContext();
      const userPrompt = `The story so far:\n${storyContext}\n\nPlayer just chose: "${choice}".\nContinue the story and provide new choices.`;
      
      const nextSegment = await geminiService.generateStorySegment(userPrompt, previousTurns, STORY_SYSTEM_INSTRUCTION);
      if (!nextSegment || !nextSegment.storyText || !nextSegment.choices) {
        throw new Error("Failed to generate next story segment from API.");
      }

      let imageBase64: string | undefined;
      try {
        imageBase64 = await geminiService.generateImageForStory(nextSegment.storyText);
      } catch (imgError) {
        console.warn("Failed to generate image for new segment:", imgError);
      }
      
      const newTurn: StoryTurn = {
        id: crypto.randomUUID(),
        text: nextSegment.storyText,
        image: imageBase64,
        availableChoices: nextSegment.choices,
      };
      setStoryTurns(prevTurns => [...prevTurns, newTurn]);

    } catch (err) {
      console.error("Error handling choice:", err);
      setError(err instanceof Error ? err.message : "An unknown error occurred while progressing the story.");
      // Potentially revert or allow retry:
      // For now, story state remains as is, but with error shown. User can try another choice if available or refresh.
      // Re-adding choices to currentTurn if API fails and no new turn is added.
      setStoryTurns(prevTurns => {
        const last = prevTurns[prevTurns.length -1];
        if (last && last.id === currentTurn.id) { // if no new turn was added
          return [...prevTurns.slice(0, -1), {...last, availableChoices: currentTurn.availableChoices}];
        }
        return prevTurns;
      });
    } finally {
      setIsLoading(false);
    }
  }, [currentTurn, storyTurns, generateFullStoryContext]);

  const handleDownloadPdf = useCallback(async () => {
    if (storyTurns.length === 0) {
      setError("No story content to download.");
      return;
    }
    setIsLoading(true);
    setError(null);
    try {
      await pdfService.generateStoryPdf(storyTurns);
    } catch (err) {
      console.error("Error generating PDF:", err);
      setError(err instanceof Error ? err.message : "An unknown error occurred while generating the PDF.");
    } finally {
      setIsLoading(false);
    }
  }, [storyTurns]);

  const restartStory = () => {
    setStoryTurns([]);
    loadInitialStory();
  };

  if (!apiKeyExists) {
     return (
      <div className="min-h-screen bg-brand-background flex flex-col items-center justify-center p-4">
        <ErrorDisplay message="API Key is missing. Please ensure the API_KEY environment variable is properly configured for the application to function." />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-brand-background flex flex-col items-center p-4 sm:p-6 lg:p-8 font-sans">
      <header className="w-full max-w-4xl mb-6 text-center">
        <h1 className="text-4xl sm:text-5xl font-bold font-serif text-brand-primary animate-fade-in">Forbidden Truth</h1>
        <p className="text-lg text-brand-text-secondary mt-2 animate-fade-in" style={{ animationDelay: '0.2s' }}>An Interactive Revelation</p>
      </header>

      <main className="w-full max-w-3xl bg-brand-surface shadow-2xl rounded-lg p-6 sm:p-8 flex-grow">
        {isLoading && storyTurns.length === 0 && <LoadingSpinner message="Awakening the narrative..." />}
        {error && <ErrorDisplay message={error} />}
        
        {!isLoading && storyTurns.length === 0 && !error && (
          <div className="text-center">
            <p className="text-brand-text-secondary mb-4">The story is yet to begin.</p>
            <button
              onClick={loadInitialStory}
              className="px-6 py-3 bg-brand-primary text-white font-semibold rounded-lg hover:bg-violet-700 transition duration-150"
            >
              Begin the Journey
            </button>
          </div>
        )}

        {currentTurn && (
          <div className="animate-fade-in">
            <StoryDisplay text={currentTurn.text} imageUrl={currentTurn.image} />
            {isLoading && storyTurns.length > 0 && <LoadingSpinner message="Weaving fate..." />}
            {!isLoading && currentTurn.availableChoices && currentTurn.availableChoices.length > 0 && (
              <ChoiceSelector choices={currentTurn.availableChoices} onChoiceSelected={handleChoiceSelected} />
            )}
            {!isLoading && currentTurn.availableChoices && currentTurn.availableChoices.length === 0 && storyTurns.length > 0 && !error && (
              <p className="text-center text-brand-text-secondary mt-6">The path has been chosen. What lies ahead?</p>
            )}
          </div>
        )}
      </main>

      <footer className="w-full max-w-4xl mt-8 flex flex-col sm:flex-row justify-center items-center space-y-4 sm:space-y-0 sm:space-x-4">
        {storyTurns.length > 0 && (
          <PdfDownloadButton onDownload={handleDownloadPdf} disabled={isLoading} />
        )}
        <button
          onClick={restartStory}
          disabled={isLoading}
          className="px-6 py-3 bg-brand-secondary text-white font-semibold rounded-lg hover:bg-pink-600 transition duration-150 disabled:opacity-50"
        >
          {isLoading ? 'Restarting...' : 'Restart Story'}
        </button>
      </footer>
    </div>
  );
};

export default App;
