import React from 'react';
import { MermaidDiagram } from '../types';
import MermaidChart from './MermaidChart';

interface DiagramViewerProps {
  diagram: MermaidDiagram | null;
}

const DiagramViewer: React.FC<DiagramViewerProps> = ({ diagram }) => {
  if (!diagram) {
    return (
      <div className="flex items-center justify-center h-full text-gray-500 rounded-lg bg-gray-800/30">
        <p className="text-2xl">Select a diagram from the sidebar to view it.</p>
      </div>
    );
  }

  return (
    <div className="bg-gray-800/30 rounded-lg shadow-2xl p-6 h-full flex flex-col">
       <h2 className="text-2xl font-bold mb-4 text-cyan-300 border-b border-gray-700 pb-2 flex-shrink-0">{diagram.name}</h2>
       <div className="flex-grow flex items-center justify-center overflow-auto p-4 min-h-0">
          <MermaidChart chartCode={diagram.state.code} key={diagram.id} />
       </div>
    </div>
  );
};

export default DiagramViewer;
