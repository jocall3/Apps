import React, { useState } from 'react';
import { Page } from '../types';
import { PlusIcon, DocumentDuplicateIcon, TrashIcon } from './icons/EditorIcons';

interface PageManagerProps {
  pages: Page[];
  setPages: React.Dispatch<React.SetStateAction<Page[]>>;
  activePageId: string | null;
  setActivePageId: (id: string | null) => void;
}

const generateId = () => Date.now().toString(36) + Math.random().toString(36).substring(2);

const PageManager: React.FC<PageManagerProps> = ({ pages, setPages, activePageId, setActivePageId }) => {
  const [editingPageId, setEditingPageId] = useState<string | null>(null);
  const [editingName, setEditingName] = useState('');

  const addPage = () => {
    const newPage: Page = {
      id: generateId(),
      name: `Page ${pages.length + 1}`,
      objects: [],
      x: 100,
      y: 100,
    };
    setPages([...pages, newPage]);
    setActivePageId(newPage.id);
  };

  const handleNameDoubleClick = (page: Page) => {
    setEditingPageId(page.id);
    setEditingName(page.name);
  };

  const handleNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setEditingName(e.target.value);
  };

  const handleNameBlur = () => {
    if (editingPageId) {
      setPages(pages.map(p => p.id === editingPageId ? { ...p, name: editingName } : p));
    }
    setEditingPageId(null);
    setEditingName('');
  };

  const handleNameKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      handleNameBlur();
    }
  };

  return (
    <aside className="w-60 bg-gray-800 border-r border-gray-700 flex flex-col z-20">
      <div className="p-3 border-b border-gray-700 flex justify-between items-center">
        <h2 className="text-lg font-semibold">Pages</h2>
        <button
          onClick={addPage}
          className="p-2 text-gray-400 hover:text-white hover:bg-gray-700 rounded-md"
          title="Add new page"
        >
          <PlusIcon className="w-5 h-5" />
        </button>
      </div>
      <div className="flex-grow overflow-y-auto">
        <ul>
          {pages.map(page => (
            <li key={page.id}
              onClick={() => setActivePageId(page.id)}
              onDoubleClick={() => handleNameDoubleClick(page)}
              className={`px-3 py-2 cursor-pointer border-l-4 ${activePageId === page.id ? 'border-blue-500 bg-gray-700/50 text-white' : 'border-transparent text-gray-400 hover:bg-gray-700/30'}`}
            >
              {editingPageId === page.id ? (
                <input
                  type="text"
                  value={editingName}
                  onChange={handleNameChange}
                  onBlur={handleNameBlur}
                  onKeyDown={handleNameKeyDown}
                  className="w-full bg-gray-900 text-white px-1 py-0.5 rounded-sm outline-none"
                  autoFocus
                />
              ) : (
                page.name
              )}
            </li>
          ))}
        </ul>
      </div>
    </aside>
  );
};

export default PageManager;
