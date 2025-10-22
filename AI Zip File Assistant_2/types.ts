
export interface VirtualFile {
  path: string;
  content: string;
}

export interface ChatMessage {
  role: 'user' | 'model';
  text: string;
}

export interface FileOperation {
  operation: 'CREATE' | 'UPDATE' | 'DELETE' | 'RENAME';
  path: string;
  newPath?: string;
  content?: string;
}
