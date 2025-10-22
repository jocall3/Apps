
export interface Manifest {
  name: string;
  purpose: string;
  tags: string[];
  dependencies?: string[];
  version: string;
}

export interface GeneratedApp {
  id: string; // Unique ID for React keys
  name: string;
  manifest: Manifest;
  mainPyContent: string;
  featureExtractorPyContent: string;
  // ecosystem_map like structure (simplified)
  imports?: string[]; // Names of other apps it imports from
  children?: string[]; // Names of apps it spawned (for future use)
}

export interface GenerationParams {
  maxRecursionDepth: number;
  numAppsPerCycle: number;
  initialPrompt: string;
}

export interface GeminiAppStructure {
  name: string;
  purpose: string;
  tags: string[];
  mainPyContent: string;
  featureExtractorPyContent: string;
  dependencies?: string[]; // Optional: to simulate inter-app dependencies
}

export interface GeminiResponseFormat {
  newApps: GeminiAppStructure[];
  nextDirective: string; // Instruction for the next generation cycle
}

export type ActiveView = 'recursive' | 'enterprise';
