
export interface FileNode {
  type: 'file' | 'folder';
  name: string;
  path: string;
  content?: string;
  children?: FileNode[];
}

export interface ChatMessage {
  role: 'user' | 'agent';
  content: string;
}

export type LoadingState = 'IDLE' | 'INGESTING' | 'THINKING';
