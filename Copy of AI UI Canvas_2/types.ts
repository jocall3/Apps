export enum Tool {
  SELECT = 'SELECT',
  RECTANGLE = 'RECTANGLE',
  ELLIPSE = 'ELLIPSE',
  PENCIL = 'PENCIL',
  WIDGET = 'WIDGET',
  LINK = 'LINK',
}

export interface Point {
  x: number;
  y: number;
}

export interface CodeLayer {
  html: string;
  css: string;
  js: string;
  data: string;
}

export interface UIObject {
  id: string;
  tool: Tool;
  x: number;
  y: number;
  width: number;
  height: number;
  points?: Point[];
  code: CodeLayer;
  generating?: boolean;
  backgroundImage?: string;
  animationCss?: string;
  linkToPageId?: string;
}

export interface AppComponent {
  id?: string;
  x: number;
  y: number;
  width: number;
  height: number;
  tool: Tool;
  description: string;
}

export interface Page {
  id: string;
  name: string;
  objects: UIObject[];
  x: number; // For workflow view position
  y: number; // For workflow view position
}

export interface ChatMessage {
  id: string;
  author: 'user' | 'ai';
  text: string;
}
