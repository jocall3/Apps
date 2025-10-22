
import { useState, FunctionComponent } from 'react';
import type { Track } from '../types';
import { PlayIcon, TrashIcon, MusicNoteIcon, TerminalIcon, SparklesIcon, CurrentTrackIcon, BeatFileIcon } from './icons'; // Assuming relevant icons

interface TrackItemProps {
  track: Track;
  index: number;
  onDeleteTrack: (trackId: string) => void;
}

export const TrackItem: FunctionComponent<TrackItemProps> = ({ track, index, onDeleteTrack }) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [showDetails, setShowDetails] = useState(false);
  // Note: Actual playback of combined tracks is complex and not implemented here.
  // This component focuses on displaying track information.

  const handlePlay = () => {
    // Placeholder for play functionality
    setIsPlaying(!isPlaying); // Toggle immediately for UI feedback
    
    let audioToPlay: HTMLAudioElement | null = null;

    if (track.voiceRecording?.audioUrl) {
        audioToPlay = new Audio(track.voiceRecording.audioUrl);
    } else if (track.beat?.audioUrl && track.beat.source === 'upload') {
        audioToPlay = new Audio(track.beat.audioUrl);
    }

    if (audioToPlay) {
        audioToPlay.play().catch(e => {
            console.error("Error playing audio:", e);
            setIsPlaying(false); // Revert playing state on error
        });
        audioToPlay.onended = () => setIsPlaying(false);
        audioToPlay.onerror = () => setIsPlaying(false); // Handle loading errors
    } else {
        alert("No playable audio in this track (vocals or uploaded beat).");
        setIsPlaying(false); // Revert if no audio
    }
  };

  return (
    <li className="bg-gray-700 bg-opacity-70 p-4 rounded-lg shadow-md hover:shadow-xl transition-shadow duration-200">
      <div className="flex items-center justify-between">
        <div className="flex-1 min-w-0">
          <h4 className="text-lg font-semibold text-pink-400 truncate" title={track.title}>
            {index + 1}. {track.title}
          </h4>
          <p className="text-xs text-gray-400">
            Created: {track.createdAt.toLocaleDateString()}
          </p>
           <div className="flex space-x-2 mt-1">
            {track.voiceRecording && <CurrentTrackIcon className="w-4 h-4 text-green-400" title="Vocals included"/>}
            {track.beat && <BeatFileIcon className="w-4 h-4 text-blue-400" title="Beat included"/>}
            {track.midiSequence && <TerminalIcon className="w-4 h-4 text-yellow-400" title="MIDI idea included"/>}
            {track.aiLyrics && <SparklesIcon className="w-4 h-4 text-purple-400" title="AI content included"/>}
          </div>
        </div>
        <div className="flex items-center space-x-2 ml-2">
          <button
            onClick={handlePlay}
            className={`p-2 rounded-full transition-colors ${
              isPlaying ? 'bg-pink-500 text-white animate-pulse' : 'bg-gray-600 hover:bg-pink-500 text-gray-300 hover:text-white'
            }`}
            title={isPlaying ? 'Stop' : 'Play (Preview Vocals/Beat)'}
          >
            <PlayIcon className="w-5 h-5" /> 
          </button>
          <button
            onClick={() => setShowDetails(!showDetails)}
            className="p-2 text-gray-400 hover:text-purple-300 rounded-full"
            title={showDetails ? "Hide Details" : "Show Details"}
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
            </svg>
          </button>
          <button
            onClick={() => onDeleteTrack(track.id)}
            className="p-2 text-gray-400 hover:text-red-500 rounded-full"
            title="Delete Track"
          >
            <TrashIcon className="w-5 h-5" />
          </button>
        </div>
      </div>

      {showDetails && (
        <div className="mt-3 pt-3 border-t border-gray-600 space-y-2 text-xs">
          {track.voiceRecording && (
            <div className="p-2 bg-gray-600 rounded">
              <strong className="text-green-300 block mb-1">Vocals:</strong> {track.voiceRecording.name}
              {track.voiceRecording.audioUrl && <audio src={track.voiceRecording.audioUrl} controls className="w-full h-8 mt-1 rounded text-xs"/>}
            </div>
          )}
          {track.beat && (
             <div className="p-2 bg-gray-600 rounded">
              <strong className="text-blue-300 block mb-1">Beat:</strong> {track.beat.name}
              {track.beat.source === 'upload' && track.beat.audioUrl && <audio src={track.beat.audioUrl} controls className="w-full h-8 mt-1 rounded text-xs"/>}
              {track.beat.source === 'youtube-url-placeholder' && <span className="italic text-gray-400"> (YouTube placeholder - no playback)</span>}
            </div>
          )}
          {track.midiSequence && (
            <div className="p-2 bg-gray-600 rounded">
              <strong className="text-yellow-300 block mb-1">MIDI/Idea:</strong>
              <pre className="whitespace-pre-wrap break-words bg-gray-500 p-1 rounded mt-1 text-gray-200 max-h-24 overflow-y-auto text-[11px]">{track.midiSequence.code}</pre>
            </div>
          )}
          {track.aiLyrics && (
            <div className="p-2 bg-gray-600 rounded">
              <strong className="text-purple-300 block mb-1">AI Content ({track.aiLyrics.type}):</strong>
              <pre className="whitespace-pre-wrap break-words bg-gray-500 p-1 rounded mt-1 text-gray-200 max-h-24 overflow-y-auto text-[11px]">{track.aiLyrics.text}</pre>
              <p className="text-gray-400 mt-1 text-[10px]">Prompt: <em className="truncate inline-block max-w-full">{track.aiLyrics.promptUsed}</em></p>
            </div>
          )}
          {!track.voiceRecording && !track.beat && !track.midiSequence && !track.aiLyrics && (
            <p className="italic text-gray-500">This track has no specific content elements.</p>
          )}
        </div>
      )}
    </li>
  );
};