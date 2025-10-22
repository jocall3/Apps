import React from 'react';
import { useMermaid } from '../hooks/useMermaid.ts';
import { ResetZoomIcon } from './icons.tsx';

interface MermaidDiagramProps {
  id: string;
  code: string;
}

export function MermaidDiagram({ id, code }: MermaidDiagramProps) {
  const { ref, resetZoom } = useMermaid(id, code);

  return (
    <div className="relative group">
      <div ref={ref} className="mermaid-container w-full h-full cursor-grab active:cursor-grabbing" />
      <button
        onClick={resetZoom}
        className="absolute top-2 right-2 bg-gray-700 hover:bg-gray-600 text-white font-bold p-2 rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-300"
        aria-label="Reset zoom"
        title="Reset zoom"
      >
        <ResetZoomIcon />
      </button>
    </div>
  );
}
