
import React, { useState, useCallback } from 'react';
import { CodeCell } from './components/CodeCell';
import { Header } from './components/Header';
import { AddCellBar } from './components/AddCellBar';
import type { Cell, CellStatus } from './types';
import { executePythonCode } from './services/geminiService';

const App: React.FC = () => {
  const [cells, setCells] = useState<Cell[]>([
    { 
      id: crypto.randomUUID(), 
      code: 'print("Hello, Gemini!")', 
      output: null, 
      status: 'idle' 
    }
  ]);

  const handleCodeChange = (id: string, code: string) => {
    setCells(prevCells => 
      prevCells.map(cell => (cell.id === id ? { ...cell, code } : cell))
    );
  };

  const handleExecute = useCallback(async (id: string) => {
    const cellToExecute = cells.find(cell => cell.id === id);
    if (!cellToExecute || cellToExecute.status === 'running') return;

    setCells(prevCells =>
      prevCells.map(cell =>
        cell.id === id ? { ...cell, status: 'running', output: null } : cell
      )
    );

    try {
      const result = await executePythonCode(cellToExecute.code);
      setCells(prevCells =>
        prevCells.map(cell =>
          cell.id === id ? { ...cell, status: 'success', output: result } : cell
        )
      );
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'An unknown error occurred.';
      setCells(prevCells =>
        prevCells.map(cell =>
          cell.id === id ? { ...cell, status: 'error', output: errorMessage } : cell
        )
      );
    }
  }, [cells]);

  const handleAddCell = (index: number) => {
    const newCell: Cell = {
      id: crypto.randomUUID(),
      code: '',
      output: null,
      status: 'idle',
    };
    const newCells = [...cells];
    newCells.splice(index, 0, newCell);
    setCells(newCells);
  };

  const handleDeleteCell = (id: string) => {
    setCells(prevCells => prevCells.filter(cell => cell.id !== id));
  };
  
  return (
    <div className="min-h-screen bg-gray-900 text-gray-200 font-sans">
      <Header />
      <main className="container mx-auto px-4 py-8">
        <div className="flex flex-col gap-4">
          <AddCellBar onClick={() => handleAddCell(0)} isFirst={true} />
          {cells.map((cell, index) => (
            <div key={cell.id}>
              <CodeCell
                cell={cell}
                onCodeChange={handleCodeChange}
                onExecute={handleExecute}
                onDelete={handleDeleteCell}
              />
              <AddCellBar onClick={() => handleAddCell(index + 1)} />
            </div>
          ))}
        </div>
      </main>
    </div>
  );
};

export default App;
