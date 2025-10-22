import React, { useState } from 'react';
import { DIAGRAM_DATA } from './constants';
import { MermaidDiagram } from './types';
import Header from './components/Header';
import Sidebar from './components/Sidebar';
import DiagramViewer from './components/DiagramViewer';

const App: React.FC = () => {
  const [selectedDiagram, setSelectedDiagram] = useState<MermaidDiagram | null>(DIAGRAM_DATA[0] || null);

  return (
    <div className="flex flex-col h-screen bg-gray-900 text-white font-sans">
      <Header />
      <div className="flex flex-1 overflow-hidden">
        <Sidebar
          diagrams={DIAGRAM_DATA}
          selectedDiagram={selectedDiagram}
          onSelectDiagram={setSelectedDiagram}
        />
        <main className="flex-1 p-6 overflow-auto bg-gray-900">
          <DiagramViewer diagram={selectedDiagram} />
        </main>
      </div>
    </div>
  );
};

export default App;
