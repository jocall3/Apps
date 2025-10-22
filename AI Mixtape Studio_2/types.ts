
export interface VoiceRecording {
  id: string;
  audioUrl: string;
  name: string;
  createdAt: Date;
  blob: Blob;
}

export interface Beat {
  id: string;
  audioUrl: string;
  name: string;
  source: 'upload' | 'youtube-url-placeholder'; // Youtube URL is a placeholder
  youtubeUrl?: string; // Store if source is youtube
  blob?: Blob; // Store if source is upload
}

export interface MidiSequence {
  id: string;
  code: string; // Could be a custom format or description
}

export interface AiGeneratedContent {
  id: string;
  type: 'lyrics' | 'ideas' | 'structure';
  text: string;
  promptUsed: string;
}

export interface Track {
  id: string;
  title: string;
  voiceRecording: VoiceRecording | null;
  beat: Beat | null;
  midiSequence: MidiSequence | null;
  aiLyrics: AiGeneratedContent | null;
  createdAt: Date;
}

export enum GeminiModel {
  TEXT = 'gemini-2.5-flash-preview-04-17',
  // Add other models if needed, e.g., for image generation
}