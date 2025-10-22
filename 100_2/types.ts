import type React from 'react';
import { CHROME_VIEW_IDS } from './constants.ts';

export type ChromeViewType = typeof CHROME_VIEW_IDS[number];
export type FeatureId = string;

export interface Feature {
  id: FeatureId;
  name: string;
  description: string;
  icon: React.ReactNode;
  category: string;
  component: React.FC<{ feature?: Feature, toggleFocusMode?: (isFocused: boolean) => void, onNavigate?: (view: ViewType) => void }>;
  aiConfig?: {
    model: string;
    systemInstruction?: string;
  };
}

export type ViewType = FeatureId | ChromeViewType;

export interface SidebarItem {
    id: string;
    icon: React.ReactNode;
    label: string;
    view?: ViewType;
    action?: () => void;
}

export interface GeneratedFile {
  filePath: string;
  content: string;
  description: string;
}