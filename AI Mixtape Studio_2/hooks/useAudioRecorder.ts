
import { useState, useCallback, useRef } from 'react';
import type { VoiceRecording } from '../types';

export interface AudioRecorderControls {
  isRecording: boolean;
  startRecording: () => Promise<void>;
  stopRecording: () => void;
  audioUrl: string | null;
  audioBlob: Blob | null;
  error: string | null;
  resetRecording: () => void;
}

export const useAudioRecorder = (): AudioRecorderControls => {
  const [isRecording, setIsRecording] = useState(false);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [audioBlob, setAudioBlob] = useState<Blob | null>(null);
  const [error, setError] = useState<string | null>(null);
  
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);

  const startRecording = useCallback(async () => {
    setError(null);
    setAudioUrl(null);
    setAudioBlob(null);
    audioChunksRef.current = [];

    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setError("Media Devices API not supported on this browser.");
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      mediaRecorderRef.current = new MediaRecorder(stream);
      
      mediaRecorderRef.current.ondataavailable = (event) => {
        audioChunksRef.current.push(event.data);
      };

      mediaRecorderRef.current.onstop = () => {
        const completeBlob = new Blob(audioChunksRef.current, { type: 'audio/wav' });
        const url = URL.createObjectURL(completeBlob);
        setAudioBlob(completeBlob);
        setAudioUrl(url);
        // Clean up stream tracks
        stream.getTracks().forEach(track => track.stop());
      };
      
      mediaRecorderRef.current.onerror = (event) => {
        // @ts-ignore
        setError(`MediaRecorder error: ${event.error?.name || 'Unknown error'}`);
        setIsRecording(false);
      }

      mediaRecorderRef.current.start();
      setIsRecording(true);
    } catch (err) {
      if (err instanceof Error) {
        setError(`Error accessing microphone: ${err.message}`);
      } else {
        setError("An unknown error occurred while accessing the microphone.");
      }
      setIsRecording(false);
    }
  }, []);

  const stopRecording = useCallback(() => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
    }
  }, [isRecording]);

  const resetRecording = useCallback(() => {
    if (audioUrl) {
      URL.revokeObjectURL(audioUrl);
    }
    setAudioUrl(null);
    setAudioBlob(null);
    setError(null);
    setIsRecording(false);
    audioChunksRef.current = [];
    if (mediaRecorderRef.current && mediaRecorderRef.current.stream) {
        mediaRecorderRef.current.stream.getTracks().forEach(track => track.stop());
    }
    mediaRecorderRef.current = null;
  }, [audioUrl]);

  return { isRecording, startRecording, stopRecording, audioUrl, audioBlob, error, resetRecording };
};