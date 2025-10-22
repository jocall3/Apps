
export const APP_NAME = "AI Mixtape Studio";

// Removed GEMINI_API_KEY_PROMPT as it's no longer used by ApiKeyEntry component.
// export const GEMINI_API_KEY_PROMPT = "process.env.API_KEY is not set. Please set it in your environment or provide it below to enable AI features. This key will be stored in your browser's local storage for this session only.";

export const YOUTUBE_USAGE_DISCLAIMER = "Note: Direct audio playback from YouTube URLs is complex and may violate YouTube's ToS. This feature is a placeholder. Please use downloaded audio files for beats.";

export const MIDI_TERMINAL_PLACEHOLDER = 
`// Describe your MIDI sequence or musical idea here.
// Example:
// Tempo: 120bpm
// Key: C Minor
//
// Verse 1:
// Chords: Cm - Gm - Ab - Eb
// Melody: Simple, melancholic
//
// Chorus:
// Chords: Ab - Eb - Bb - Cm
// Melody: More powerful, uplifting
//
// This text can be used by the AI to generate fitting lyrics or ideas.`;

export const AI_SYSTEM_INSTRUCTION = "You are a creative assistant for a musician working on a mixtape. Generate content that is inspiring, artistic, and helpful for songwriting and music creation. If asked for lyrics, try to provide them in a structured way (verses, chorus).";