
import type { ReactNode } from 'react';

export interface Tool {
  name: string;
  description: string;
}

export interface Category {
  name: string;
  description: string;
  icon: ReactNode;
  tools: Tool[];
}
