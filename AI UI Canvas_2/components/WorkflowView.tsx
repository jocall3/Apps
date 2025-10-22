import React, { useState, useCallback, useRef, useEffect } from 'react';
import { Page } from '../types';
import { PlusIcon } from './icons/EditorIcons';

interface WorkflowViewProps {
  pages: Page[];
  setPages: React.Dispatch<React.SetStateAction<Page[]>>;
  setActivePageId: (id: string) => void;
  setViewMode: (mode: 'DESIGN' | 'WORKFLOW') => void;
}

const generateId = () => Date.now().toString(36) + Math.random().toString(36).substring(2);

const PageCard: React.FC<{ page: Page, onSelect: () => void }> = ({ page, onSelect }) => {
  return (
    <div
      className="w-48 h-32 bg-gray-700 rounded-lg shadow-lg border-2 border-gray-600 p-2 flex flex-col justify-between cursor-pointer hover:border-blue-500 transition-colors"
      onDoubleClick={onSelect}
    >
      <h3 className="font-bold text-sm truncate">{page.name}</h3>
      <div className="text-xs text-gray-400">{page.objects.length} object{page.objects.length !== 1 && 's'}</div>
    </div>
  );
};

const WorkflowView: React.FC<WorkflowViewProps> = ({ pages, setPages, setActivePageId, setViewMode }) => {
  const [transform, setTransform] = useState({ x: 0, y: 0, k: 1 });
  const [isDragging, setIsDragging] = useState<string | null>(null);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const svgRef = useRef<SVGSVGElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const addPage = () => {
    const newPage: Page = {
      id: generateId(),
      name: `Page ${pages.length + 1}`,
      objects: [],
      x: 100,
      y: 100,
    };
    setPages([...pages, newPage]);
  };

  const handleWheel = (e: React.WheelEvent) => {
    e.preventDefault();
    const { deltaY } = e;
    const scaleAmount = -deltaY / 500;
    const newScale = Math.min(Math.max(0.2, transform.k * (1 + scaleAmount)), 2);
    
    if (svgRef.current) {
      const rect = svgRef.current.getBoundingClientRect();
      const mouseX = e.clientX - rect.left;
      const mouseY = e.clientY - rect.top;

      const newX = mouseX - (mouseX - transform.x) * (newScale / transform.k);
      const newY = mouseY - (mouseY - transform.y) * (newScale / transform.k);
      
      setTransform({ x: newX, y: newY, k: newScale });
    }
  };

  const handleMouseDown = (e: React.MouseEvent, pageId: string) => {
    setIsDragging(pageId);
    const startPage = pages.find(p => p.id === pageId);
    if(startPage) {
        setDragStart({ x: e.clientX / transform.k - startPage.x, y: e.clientY / transform.k - startPage.y });
    }
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (isDragging) {
      const newX = e.clientX / transform.k - dragStart.x;
      const newY = e.clientY / transform.k - dragStart.y;
      setPages(pages.map(p => p.id === isDragging ? { ...p, x: newX, y: newY } : p));
    }
  };

  const handleMouseUp = () => {
    setIsDragging(null);
  };

  const getPageCenter = (page: Page) => ({
    x: page.x + 192 / 2, // 192 is w-48
    y: page.y + 128 / 2, // 128 is h-32
  });

  return (
    <div
      ref={containerRef}
      className="w-full h-full bg-gray-800/50 overflow-hidden relative"
      onWheel={handleWheel}
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
      onMouseLeave={handleMouseUp}
    >
      <div
        className="absolute"
        style={{ transform: `translate(${transform.x}px, ${transform.y}px) scale(${transform.k})`, transformOrigin: '0 0' }}
      >
        <svg ref={svgRef} className="absolute w-full h-full overflow-visible">
          <defs>
            <marker id="arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
              <path d="M 0 0 L 10 5 L 0 10 z" fill="#6b7280" />
            </marker>
          </defs>
          <g>
            {pages.map(sourcePage => 
              sourcePage.objects.map(obj => {
                if (obj.linkToPageId) {
                  const targetPage = pages.find(p => p.id === obj.linkToPageId);
                  if (targetPage) {
                    const start = getPageCenter(sourcePage);
                    const end = getPageCenter(targetPage);
                    return <line key={`${sourcePage.id}-${targetPage.id}`} x1={start.x} y1={start.y} x2={end.x} y2={end.y} stroke="#6b7280" strokeWidth="2" markerEnd="url(#arrow)" />;
                  }
                }
                return null;
              })
            )}
          </g>
        </svg>

        {pages.map(page => (
          <div
            key={page.id}
            className="absolute"
            style={{ transform: `translate(${page.x}px, ${page.y}px)` }}
            onMouseDown={(e) => handleMouseDown(e, page.id)}
          >
            <PageCard
              page={page}
              onSelect={() => {
                setActivePageId(page.id);
                setViewMode('DESIGN');
              }}
            />
          </div>
        ))}
      </div>

       <button onClick={addPage} className="absolute top-4 right-4 bg-blue-600 text-white px-4 py-2 rounded-lg shadow-lg flex items-center gap-2">
            <PlusIcon className="w-5 h-5"/> Add Page
       </button>
    </div>
  );
};

export default WorkflowView;
