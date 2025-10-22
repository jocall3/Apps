export interface AIOsConcept {
  id: number;
  title: string;
  persona: string;
  questions: string[];
  languages: string;
}

export interface ConduitLine {
  author: 'user' | 'ai';
  text: string;
}

export type GeneratedConceptState = 
  | 'pending' 
  | 'loading'
  | 'success' 
  | 'error';

export interface DialogueLine {
  character: string;
  line: string;
  codeBlockId?: number;
}

export interface CodeBlock {
  id: number;
  language: string;
  code: string;
}

export interface ConceptScene {
  characterName: string;
  characterDescription: string;
  sceneSetting: string;
  dialogue: DialogueLine[];
  codeBlocks: CodeBlock[];
}

export interface GeneratedConcept {
  status: GeneratedConceptState;
  content: ConceptScene | null;
  error: string | null;
}