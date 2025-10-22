
import { useState, useRef, useCallback, useEffect, FunctionComponent } from 'react';
import type { Beat } from '../types';
import { YOUTUBE_USAGE_DISCLAIMER } from '../constants';
import { MusicNoteIcon, TrashIcon, BeatFileIcon } from './icons';

interface BeatManagerProps {
  onNewBeat: (beat: Beat | null) => void; // Allow null for clearing
  currentBeat: Beat | null;
}

export const BeatManager: FunctionComponent<BeatManagerProps> = ({ onNewBeat, currentBeat }) => {
  const [youtubeUrl, setYoutubeUrl] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = useCallback((event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const audioUrl = URL.createObjectURL(file);
      const newBeat: Beat = {
        id: `beat-${Date.now()}`,
        name: file.name,
        audioUrl,
        source: 'upload',
        blob: file,
      };
      onNewBeat(newBeat);
      setYoutubeUrl(''); 
    }
  }, [onNewBeat]);

  const handleYoutubeUrlSubmit = useCallback(() => {
    if (youtubeUrl.trim() === '') {
      alert("Please enter a YouTube URL.");
      return;
    }
    const newBeat: Beat = {
      id: `beat-yt-${Date.now()}`,
      name: `YouTube Beat: ${youtubeUrl.substring(0,30)}...`,
      audioUrl: '', 
      source: 'youtube-url-placeholder',
      youtubeUrl: youtubeUrl,
    };
    onNewBeat(newBeat);
    if (fileInputRef.current) fileInputRef.current.value = '';
  }, [youtubeUrl, onNewBeat]);
  
  const handleResetBeat = useCallback(() => {
    if (currentBeat?.source === 'upload' && currentBeat.audioUrl) {
      URL.revokeObjectURL(currentBeat.audioUrl);
    }
    onNewBeat(null); 
    setYoutubeUrl('');
    if (fileInputRef.current) {
      fileInputRef.current.value = ''; 
    }
  }, [currentBeat, onNewBeat]);

  useEffect(() => {
    if (!currentBeat) {
      setYoutubeUrl('');
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  }, [currentBeat]);

  return (
    <div className="p-4 bg-gray-700 bg-opacity-50 rounded-lg shadow-lg">
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-xl font-semibold text-purple-300 flex items-center">
          <MusicNoteIcon className="w-6 h-6 mr-2 text-purple-400" />
          Beat Manager
        </h3>
        {currentBeat && (
          <button
            onClick={handleResetBeat}
            className="p-1 text-gray-400 hover:text-red-400 transition-colors"
            title="Clear current beat and add new"
          >
            <TrashIcon className="w-5 h-5" />
          </button>
        )}
      </div>

      <div className="mb-4">
        <label htmlFor="beat-upload" className="block text-sm font-medium text-gray-300 mb-1">
          Upload Beat File (MP3, WAV)
        </label>
        <div className="flex items-center">
            <input
            type="file"
            id="beat-upload"
            accept="audio/mpeg, audio/wav"
            onChange={handleFileChange}
            ref={fileInputRef}
            className="block w-full text-sm text-gray-400 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-purple-600 file:text-white hover:file:bg-purple-700 disabled:opacity-50 disabled:cursor-not-allowed"
            disabled={!!currentBeat && currentBeat.source === 'upload'} // Disable if an uploaded beat is already set
            />
        </div>
      </div>

      <div className="mb-2">
        <label htmlFor="youtube-url" className="block text-sm font-medium text-gray-300 mb-1">
          Or Add YouTube URL (Placeholder)
        </label>
        <div className="flex space-x-2">
          <input
            type="url"
            id="youtube-url"
            value={youtubeUrl}
            onChange={(e) => setYoutubeUrl(e.target.value)}
            placeholder="https://youtube.com/watch?v=..."
            className="flex-grow px-3 py-2 bg-gray-800 border border-gray-600 rounded-md text-sm placeholder-gray-500 focus:ring-1 focus:ring-purple-500 focus:border-purple-500 disabled:opacity-50 disabled:cursor-not-allowed"
            disabled={!!currentBeat && currentBeat.source === 'youtube-url-placeholder'} // Disable if a YT beat is set
          />
          <button
            onClick={handleYoutubeUrlSubmit}
            disabled={!!currentBeat || !youtubeUrl.trim()}
            className="px-4 py-2 bg-pink-600 hover:bg-pink-700 text-white text-sm font-semibold rounded-md shadow-sm disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            Add URL
          </button>
        </div>
        <p className="text-xs text-gray-500 mt-1">{YOUTUBE_USAGE_DISCLAIMER}</p>
      </div>

      {currentBeat && (
        <div className="mt-4 p-3 bg-gray-800 rounded-md">
          <p className="text-sm text-green-400 mb-2 flex items-center">
            <BeatFileIcon className="w-5 h-5 mr-2"/>
            Beat loaded: {currentBeat.name}
          </p>
          {currentBeat.source === 'upload' && currentBeat.audioUrl && (
            <audio src={currentBeat.audioUrl} controls className="w-full h-10 rounded"/>
          )}
          {currentBeat.source === 'youtube-url-placeholder' && (
            <p className="text-xs text-amber-400 italic">YouTube beat added conceptually. No playback for URL sources.</p>
          )}
        </div>
      )}
       {!currentBeat && <p className="text-sm text-gray-400 italic mt-2">Upload a beat file or add a YouTube URL.</p>}
    </div>
  );
};