export interface ChatMessage {
  role: 'user' | 'model';
  text: string;
  mermaidCode?: string | null;
}
