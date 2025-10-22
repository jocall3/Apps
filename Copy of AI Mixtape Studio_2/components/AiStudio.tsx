
import { useState, useCallback, useEffect, FunctionComponent } from 'react';
import { generateText, generateLyricsForMusicIdea, generateSongStructure, generateSongTitles } from '../services/geminiService';
import type { AiGeneratedContent } from '../types';
import { SparklesIcon, TrashIcon } from './icons';

interface AiStudioProps {
  onContentGenerated: (content: AiGeneratedContent | null) => void; // Allow null for clearing
  currentMidiText: string | null; 
}

type AiTask = 'generic' | 'lyrics_from_midi' | 'song_structure' | 'song_titles';

export const AiStudio: FunctionComponent<AiStudioProps> = ({ onContentGenerated, currentMidiText }) => {
  const [prompt, setPrompt] = useState<string>('');
  const [generatedText, setGeneratedText] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(false); // Changed from useState<false>
  const [error, setError] = useState<string | null>(null);
  const [currentAiTask, setCurrentAiTask] = useState<AiTask>('generic');
  const [themeForIdeas, setThemeForIdeas] = useState<string>('');


  const handleSubmit = useCallback(async (task: AiTask, customPrompt?: string) => {
    setIsLoading(true);
    setError(null);
    // Do not clear generatedText here, so user can see previous output while new one is loading if desired.
    // Or clear it: setGeneratedText('');

    let resultText = '';
    let usedPrompt = customPrompt || prompt; 

    try {
      switch (task) {
        case 'lyrics_from_midi':
          if (!currentMidiText || currentMidiText.trim() === '' || currentMidiText.trim() === '// Describe your MIDI sequence or musical idea here.') { // Check against placeholder too
            setError("No MIDI/musical idea provided. Please write something in the MIDI Coder / Idea Pad first.");
            setIsLoading(false);
            return;
          }
          usedPrompt = `Musical Idea: ${currentMidiText}`; 
          resultText = await generateLyricsForMusicIdea(currentMidiText);
          break;
        case 'song_structure':
           if (!themeForIdeas.trim()) {
            setError("Please enter a theme for song structure generation.");
            setIsLoading(false);
            return;
          }
          usedPrompt = `Theme for structure: ${themeForIdeas}`;
          resultText = await generateSongStructure(themeForIdeas);
          break;
        case 'song_titles':
          if (!themeForIdeas.trim()) {
            setError("Please enter a theme for song title generation.");
            setIsLoading(false);
            return;
          }
          usedPrompt = `Theme for titles: ${themeForIdeas}`;
          resultText = await generateSongTitles(themeForIdeas, 3);
          break;
        case 'generic':
        default:
          if (!prompt.trim()) {
            setError("Prompt cannot be empty for generic generation.");
            setIsLoading(false);
            return;
          }
          resultText = await generateText(prompt);
          break;
      }
      
      setGeneratedText(resultText);
      if (resultText && !resultText.startsWith("Error:")) { // Only set if successful
        const newContent: AiGeneratedContent = {
          id: `ai-${Date.now()}`,
          type: task === 'lyrics_from_midi' ? 'lyrics' : (task === 'song_structure' ? 'structure' : 'ideas'),
          text: resultText,
          promptUsed: usedPrompt,
        };
        onContentGenerated(newContent);
      } else if (resultText.startsWith("Error:")) {
        setError(resultText); // Display Gemini error in UI
        onContentGenerated(null); // Clear any previous successful content
      }


    } catch (err) {
      console.error("AI generation failed:", err);
      const errorMessage = err instanceof Error ? err.message : "An unknown error occurred";
      setError(errorMessage);
      setGeneratedText(`Error: ${errorMessage}`);
      onContentGenerated(null); // Clear content on error
    } finally {
      setIsLoading(false);
    }
  }, [prompt, currentMidiText, onContentGenerated, themeForIdeas]);

  const handleClearOutput = () => {
    setGeneratedText('');
    setError(null);
    onContentGenerated(null); // Signal to parent that current AI content is cleared
  };

  // Effect to clear local state if parent clears currentAiContent (e.g., after adding track)
  // This is tricky because currentAiContent is not a direct prop here.
  // This component calls onContentGenerated(null) which App.tsx uses to set its state.
  // If App.tsx sets its currentAiContent to null, this component doesn't automatically know.
  // It's generally better if this component manages its own output display and clearing.
  // The `handleAddTrack` in App.tsx already calls `setCurrentAiContent(null)`.
  // We can check if generatedText is non-empty when currentMidiText (a proxy for reset) is empty.

  useEffect(() => {
    // If currentMidiText becomes empty (likely after a track add which resets inputs in App.tsx)
    // and there's still AI text here, it means this component's output might be stale.
    // However, lyrics_from_midi task depends on currentMidiText, other tasks don't.
    // This is a simple heuristic: if midi text is cleared, maybe clear lyrics if they were based on it.
    if (currentMidiText === '' && currentAiTask === 'lyrics_from_midi' && generatedText) {
        // If lyrics were generated from MIDI, and MIDI is cleared, maybe clear the lyrics output too.
        // setGeneratedText(''); // Optional: depends on desired UX. For now, let user clear explicitly.
    }
  }, [currentMidiText, currentAiTask, generatedText]);


  return (
    <div className="p-4 bg-gray-700 bg-opacity-50 rounded-lg shadow-lg flex flex-col h-full">
      <h3 className="text-xl font-semibold text-purple-300 mb-3 flex items-center">
        <SparklesIcon className="w-6 h-6 mr-2 text-purple-400" />
        AI Creative Studio
      </h3>

      <div className="mb-3">
        <label htmlFor="ai-task" className="block text-sm font-medium text-gray-300 mb-1">Select AI Task:</label>
        <select 
          id="ai-task"
          value={currentAiTask}
          onChange={(e) => {
            setCurrentAiTask(e.target.value as AiTask);
            // setGeneratedText(''); // Optionally clear output when task changes
            // setError(null);
            // onContentGenerated(null);
          }}
          className="w-full p-2 bg-gray-800 border border-gray-600 rounded-md text-sm focus:ring-1 focus:ring-purple-500 focus:border-purple-500"
        >
          <option value="generic">General Prompt</option>
          <option value="lyrics_from_midi">Lyrics from MIDI/Idea Pad</option>
          <option value="song_structure">Suggest Song Structure</option>
          <option value="song_titles">Generate Song Titles</option>
        </select>
      </div>

      {currentAiTask === 'generic' && (
        <textarea
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          placeholder="Enter your prompt for the AI (e.g., 'Write a chorus about overcoming challenges')"
          className="w-full p-2 bg-gray-800 text-gray-100 rounded-md border border-gray-600 focus:ring-1 focus:ring-purple-500 focus:border-purple-500 mb-2 text-sm"
          rows={3}
          disabled={isLoading}
        />
      )}
      {(currentAiTask === 'song_structure' || currentAiTask === 'song_titles') && (
         <input
          type="text"
          value={themeForIdeas}
          onChange={(e) => setThemeForIdeas(e.target.value)}
          placeholder="Enter theme (e.g., 'summer nights', 'city dreams')"
          className="w-full p-2 bg-gray-800 text-gray-100 rounded-md border border-gray-600 focus:ring-1 focus:ring-purple-500 focus:border-purple-500 mb-2 text-sm"
          disabled={isLoading}
        />
      )}
      
      <button
        onClick={() => handleSubmit(currentAiTask)}
        disabled={isLoading}
        className="w-full px-4 py-2 bg-gradient-to-r from-teal-500 to-cyan-600 hover:from-teal-600 hover:to-cyan-700 text-white font-semibold rounded-md shadow-sm disabled:opacity-50 disabled:cursor-wait transition-all"
      >
        {isLoading ? 'Generating...' : `Generate ${currentAiTask.replace(/_/g, ' ')}`}
      </button>

      {error && <p className="text-red-400 text-sm mt-2 p-2 bg-red-900 bg-opacity-30 rounded">{error}</p>}

      {generatedText && (
        <div className="mt-4 flex-grow flex flex-col min-h-0"> {/* Added min-h-0 for flex child */}
          <div className="flex justify-between items-center mb-1">
            <h4 className="text-md font-semibold text-purple-200">AI Output:</h4>
            <button onClick={handleClearOutput} className="text-gray-400 hover:text-red-400" title="Clear output">
              <TrashIcon className="w-4 h-4" />
            </button>
          </div>
          <div className="flex-grow p-3 bg-gray-800 rounded-md overflow-y-auto max-h-60"> {/* Consider increasing max-h or making it more dynamic */}
            <pre className="text-sm text-gray-200 whitespace-pre-wrap break-words">{generatedText}</pre>
          </div>
        </div>
      )}
       {!generatedText && !isLoading && <p className="text-sm text-gray-400 italic mt-2 text-center py-4">AI output will appear here.</p>}
    </div>
  );
};