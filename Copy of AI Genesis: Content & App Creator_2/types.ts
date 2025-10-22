
export interface ConversationTurn {
    character: string;
    dialogue: string;
}

export interface Conversation {
    title: string;
    turns: ConversationTurn[];
}

export interface AppIdea {
    name: string;
    description: string;
    features: string[];
    imagePrompt: string;
    imageDataUrl?: string; // base64 data URL
}

export type ActiveTab = 'conversation' | 'app';
