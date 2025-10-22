
import { useState, useCallback, FunctionComponent } from 'react';
import { AudioRecorder } from './components/AudioRecorder';
import { MidiTerminal } from './components/MidiTerminal';
import { BeatManager } from './components/BeatManager';
import { AiStudio } from './components/AiStudio';
import { TrackList } from './components/TrackList';
// ApiKeyEntry is removed as API key should be from environment
// import { ApiKeyEntry } from './components/ApiKeyEntry'; 
import type { Track, VoiceRecording, Beat, AiGeneratedContent } from './types';
import { AppTitleIcon } from './components/icons';

// process.env.API_KEY is assumed to be set in the environment.
// The geminiService will handle checking for it.

const App: FunctionComponent = () => {
  // const [apiKey, setApiKey] = useState<string>(process.env.API_KEY || ''); // Removed: API key handling is now solely in geminiService
  const [tracks, setTracks] = useState<Track[]>([]);
  const [currentVoiceRecording, setCurrentVoiceRecording] = useState<VoiceRecording | null>(null);
  const [currentBeat, setCurrentBeat] = useState<Beat | null>(null);
  const [currentMidiText, setCurrentMidiText] = useState<string>('');
  const [currentAiContent, setCurrentAiContent] = useState<AiGeneratedContent | null>(null);

  const handleNewRecording = useCallback((recording: VoiceRecording | null) => { // Allow null to clear
    setCurrentVoiceRecording(recording);
  }, []);

  const handleNewBeat = useCallback((beat: Beat | null) => { // Allow null to clear
    setCurrentBeat(beat);
  }, []);

  const handleMidiUpdate = useCallback((midiText: string) => {
    setCurrentMidiText(midiText);
  }, []);

  const handleAiContentGenerated = useCallback((content: AiGeneratedContent | null) => { // Allow null to clear
    setCurrentAiContent(content);
  }, []);

  const handleAddTrack = useCallback(() => {
    if (!currentVoiceRecording && !currentBeat && !currentMidiText && !currentAiContent) {
      alert("Please add some content (recording, beat, MIDI, or AI text) to create a track.");
      return;
    }
    const newTrack: Track = {
      id: Date.now().toString(),
      title: `Track ${tracks.length + 1}`,
      voiceRecording: currentVoiceRecording,
      beat: currentBeat,
      midiSequence: currentMidiText ? { id: 'midi-' + Date.now(), code: currentMidiText } : null,
      aiLyrics: currentAiContent,
      createdAt: new Date(),
    };
    setTracks(prevTracks => [...prevTracks, newTrack]);
    setCurrentVoiceRecording(null); 
    setCurrentBeat(null); 
    setCurrentMidiText(''); // Reset MIDI text for next track by clearing it
    setCurrentAiContent(null); 
    alert("Track added to mixtape!");
  }, [currentVoiceRecording, currentBeat, currentMidiText, currentAiContent, tracks.length]);
  
  const handleDeleteTrack = useCallback((trackId: string) => {
    setTracks(prevTracks => prevTracks.filter(track => track.id !== trackId));
  }, []);

  // Removed ApiKeyEntry logic:
  // if (!apiKey) { // API_KEY from process.env is used directly by services
  //   return <ApiKeyEntry onApiKeySubmit={setApiKey} />;
  // }
  // // @ts-ignore: This is not how process.env should be handled.
  // process.env.API_KEY = apiKey;


  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-purple-900 to-gray-900 text-gray-100 p-4 sm:p-6 md:p-8 flex flex-col">
      <header className="mb-8 text-center">
        <div className="flex items-center justify-center space-x-3">
          <AppTitleIcon />
          <h1 className="text-4xl sm:text-5xl font-bold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-purple-400 via-pink-500 to-red-500">
            AI Mixtape Studio
          </h1>
        </div>
        <p className="text-purple-300 mt-2 text-sm sm:text-base">Craft your next hit with the power of AI and your creativity.</p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 flex-grow">
        {/* Column 1: Recording & Track Creation */}
        <div className="space-y-6 bg-gray-800 bg-opacity-50 p-6 rounded-xl shadow-2xl">
          <AudioRecorder onNewRecording={handleNewRecording} currentRecording={currentVoiceRecording} />
          <BeatManager onNewBeat={handleNewBeat} currentBeat={currentBeat} />
          
          <button
            onClick={handleAddTrack}
            className="w-full mt-4 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white font-semibold py-3 px-4 rounded-lg shadow-md transition duration-150 ease-in-out transform hover:scale-105 focus:outline-none focus:ring-2 focus:ring-pink-500 focus:ring-opacity-50"
          >
            Add Current Elements as New Track
          </button>
        </div>

        {/* Column 2: MIDI & AI Studio */}
        <div className="space-y-6 bg-gray-800 bg-opacity-50 p-6 rounded-xl shadow-2xl">
          <MidiTerminal onMidiUpdate={handleMidiUpdate} initialMidiText={currentMidiText} />
          <AiStudio onContentGenerated={handleAiContentGenerated} currentMidiText={currentMidiText} />
        </div>

        {/* Column 3: Mixtape / Track List */}
        <div className="md:col-span-2 lg:col-span-1 bg-gray-800 bg-opacity-50 p-6 rounded-xl shadow-2xl overflow-y-auto" style={{maxHeight: 'calc(100vh - 200px)'}}>
          <TrackList tracks={tracks} onDeleteTrack={handleDeleteTrack} />
        </div>
      </div>
      
      <footer className="mt-8 text-center text-xs text-gray-500">
        <p>Ensure your GEMINI_API_KEY environment variable is set for AI features to work.</p>
        <p>AI Mixtape Studio &copy; {new Date().getFullYear()}. For demonstration purposes.</p>
      </footer>
    </div>
  );
};

export default App;