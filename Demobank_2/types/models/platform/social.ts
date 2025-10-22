// types/models/platform/social.ts

export interface SocialPost {
    id: string;
    platform: 'X' | 'LinkedIn' | 'Instagram';
    content: string;
    likes?: number;
    shares?: number;
    date: string;
}

export interface GeneratedCampaign {
    theme: string;
    linkedinPost: string;
    twitterThread: string[];
    instagramCaption: string;
}

export interface SocialMention {
    id: string;
    platform: 'X' | 'Discord';
    user: string;
    content: string;
    timestamp: Date;
    aiReply?: string;
}
