
export interface StoryTurn {
  id: string;
  text: string;
  image?: string; // base64 string for the image
  choiceMade?: string; // The choice that led to this turn's text (undefined for the first turn)
  availableChoices?: string[]; // Choices presented at the end of this turn's text
}

export interface GeminiStoryResponse {
  storyText: string;
  choices: string[];
}

// For grounding metadata, if used (not in current version but good to have)
export interface WebGroundingChunk {
  uri: string;
  title: string;
}

export interface GroundingChunk {
  web?: WebGroundingChunk;
  // Potentially other types of grounding chunks
}

export interface GroundingMetadata {
  groundingChunks?: GroundingChunk[];
  // Other grounding metadata fields
}

export interface Candidate {
  content?: {
    parts?: { text?: string; json?: unknown }[]; // Simplified, actual structure can be more complex
  };
  groundingMetadata?: GroundingMetadata;
  // Other candidate fields
}

export interface GenerateContentResponsePart {
    text?: string;
    // other part types like inlineData, functionCall, etc.
}
  
export interface GenerateContentResponseCandidate {
    content: {
        parts: GenerateContentResponsePart[];
        role: string;
    };
    finishReason?: string;
    index?: number;
    // safetyRatings, citationMetadata, groundingMetadata
    groundingMetadata?: GroundingMetadata;
}
  
export interface GenerateContentResponsePromptFeedback {
    // blockReason, safetyRatings, etc.
}
  
export interface GeminiGenerateContentResponse {
    candidates?: GenerateContentResponseCandidate[];
    promptFeedback?: GenerateContentResponsePromptFeedback;
    // A helper method to get all text.
    text: string; 
}
