export interface AnalysisResult {
  status: 'loading' | 'success' | 'error';
  analysis?: string;
  error?: string;
}

export interface ImplementationBlock {
  title: string;
  code: string;
  language: string;
}

export interface ModuleState {
  status: 'idle' | 'loading' | 'success' | 'error';
  introduction?: string;
  coreConcepts?: string;
  implementations?: ImplementationBlock[];
  strategicImplication?: string;
  error?: string;
  analyses: {
    [pattern: string]: AnalysisResult; // Keyed by the code pattern
  };
}

export type ModulesContent = {
  [key: number]: ModuleState;
};

export interface ConduitLine {
  author: 'user' | 'ai';
  text: string;
}

// Kept for potential future use, but not actively used in this iteration.
export interface ParadigmSpecification {
  status: 'loading' | 'success' | 'error';
  specification?: string;
  error?: string;
}

export type SynthesizedParadigms = {
  [key: string]: ParadigmSpecification;
};
