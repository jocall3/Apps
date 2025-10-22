
import { useEffect, FunctionComponent } from 'react';
import { useAudioRecorder, AudioRecorderControls } from '../hooks/useAudioRecorder';
import type { VoiceRecording } from '../types';
import { RecordIcon, StopIcon, PlayIcon, TrashIcon, DownloadIcon, CurrentTrackIcon } from './icons';

interface AudioRecorderProps {
  onNewRecording: (recording: VoiceRecording | null) => void; // Allow null for clearing
  currentRecording: VoiceRecording | null;
}

export const AudioRecorder: FunctionComponent<AudioRecorderProps> = ({ onNewRecording, currentRecording }) => {
  const { 
    isRecording, 
    startRecording, 
    stopRecording, 
    audioUrl, 
    audioBlob, 
    error,
    resetRecording
  }: AudioRecorderControls = useAudioRecorder();

  useEffect(() => {
    if (audioBlob && audioUrl && !isRecording) { // Ensure recording has stopped before setting
      const newRec: VoiceRecording = {
        id: `rec-${Date.now()}`,
        audioUrl,
        blob: audioBlob,
        name: `Vocal Recording ${new Date().toLocaleString()}`,
        createdAt: new Date(),
      };
      // Check if this exact blob/url is already the currentRecording to prevent re-triggering onNewRecording
      // This check might be too simplistic if IDs are the primary way to differentiate.
      // The parent component's currentRecording state is the source of truth for "what's active".
      // We only call onNewRecording if it's a genuinely new recording.
      if (currentRecording?.audioUrl !== audioUrl) {
        onNewRecording(newRec);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [audioBlob, audioUrl, isRecording]); // Removed onNewRecording, currentRecording to avoid loops. Added isRecording.

  const handleStartRecording = async () => {
    // If there's an existing recording, reset it before starting a new one
    if (currentRecording) {
        resetRecording(); // This clears internal state of useAudioRecorder
        onNewRecording(null); // Inform parent the existing recording is cleared
    }
    await startRecording();
  };

  const handleStopRecording = () => {
    stopRecording();
  };

  const handleReset = () => {
    resetRecording();
    onNewRecording(null); // Signal to parent that current recording is cleared
  }

  const handleDownload = () => {
    if (currentRecording && currentRecording.audioUrl) { // Download from currentRecording
      const a = document.createElement('a');
      a.href = currentRecording.audioUrl;
      a.download = currentRecording.name || `recording-${Date.now()}.wav`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
    }
  };

  return (
    <div className="p-4 bg-gray-700 bg-opacity-50 rounded-lg shadow-lg">
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-xl font-semibold text-purple-300 flex items-center">
          <CurrentTrackIcon className="w-6 h-6 mr-2 text-purple-400" />
          Vocal Recorder
        </h3>
        {currentRecording && (
          <button
            onClick={handleReset}
            className="p-1 text-gray-400 hover:text-red-400 transition-colors"
            title="Clear current recording and record new"
          >
            <TrashIcon className="w-5 h-5" />
          </button>
        )}
      </div>

      {error && <p className="text-red-400 text-sm mb-2">Error: {error}</p>}
      
      <div className="flex flex-col sm:flex-row items-center space-y-3 sm:space-y-0 sm:space-x-3 mb-3">
        {!isRecording ? (
          <button
            onClick={handleStartRecording}
            disabled={isRecording} // Allow starting new recording even if one exists (it will be replaced)
            className="flex-grow w-full sm:w-auto flex items-center justify-center px-4 py-2 bg-red-600 hover:bg-red-700 text-white font-semibold rounded-md shadow-md disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            <RecordIcon className="w-5 h-5 mr-2" />
            {currentRecording ? 'Record New Vocal' : 'Record Vocals'}
          </button>
        ) : (
          <button
            onClick={handleStopRecording}
            disabled={!isRecording}
            className="flex-grow w-full sm:w-auto flex items-center justify-center px-4 py-2 bg-gray-600 hover:bg-gray-700 text-white font-semibold rounded-md shadow-md disabled:opacity-50 transition-colors"
          >
            <StopIcon className="w-5 h-5 mr-2" />
            Stop Recording
          </button>
        )}
      </div>

      {currentRecording && currentRecording.audioUrl && (
        <div className="mt-4 p-3 bg-gray-800 rounded-md">
          <p className="text-sm text-green-400 mb-2">Vocal track ready: {currentRecording.name}</p>
          <audio src={currentRecording.audioUrl} controls className="w-full h-10 rounded"/>
          <div className="flex justify-end mt-2">
             <button
                onClick={handleDownload}
                className="p-2 text-gray-400 hover:text-purple-400 transition-colors"
                title="Download recording"
             >
                <DownloadIcon className="w-5 h-5" />
            </button>
          </div>
        </div>
      )}
      {!isRecording && !currentRecording && <p className="text-sm text-gray-400 italic mt-2">Click 'Record Vocals' to start.</p>}
      {isRecording && <p className="text-sm text-yellow-400 italic mt-2">Recording in progress...</p>}

    </div>
  );
};