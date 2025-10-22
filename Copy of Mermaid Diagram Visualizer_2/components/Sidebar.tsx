import React from 'react';
import { MermaidDiagram } from '../types';

interface SidebarProps {
  diagrams: MermaidDiagram[];
  selectedDiagram: MermaidDiagram | null;
  onSelectDiagram: (diagram: MermaidDiagram) => void;
}

const Sidebar: React.FC<SidebarProps> = ({ diagrams, selectedDiagram, onSelectDiagram }) => {
  // Create a unique list of diagrams based on name, as some are duplicated
  const uniqueDiagrams = diagrams.filter((diagram, index, self) =>
    index === self.findIndex((d) => (
      d.name === diagram.name
    ))
  );

  return (
    <aside className="w-72 bg-gray-800/50 backdrop-blur-sm border-r border-gray-700 p-4 overflow-y-auto flex-shrink-0">
      <h2 className="text-lg font-semibold text-gray-300 mb-4 px-2">Available Diagrams</h2>
      <nav>
        <ul>
          {uniqueDiagrams.map((diagram) => (
            <li key={diagram.id}>
              <button
                onClick={() => onSelectDiagram(diagram)}
                className={`w-full text-left p-2.5 my-1 rounded-md transition-all duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-900 focus:ring-cyan-400 ${
                  selectedDiagram?.id === diagram.id
                    ? 'bg-cyan-500/20 text-cyan-300 shadow-md font-semibold'
                    : 'text-gray-400 hover:bg-gray-700/50 hover:text-white'
                }`}
              >
                {diagram.name}
              </button>
            </li>
          ))}
        </ul>
      </nav>
    </aside>
  );
};

export default Sidebar;
