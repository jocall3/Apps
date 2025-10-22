
import React from 'react';
import { Tool } from '../types';
import { SelectIcon, RectangleIcon, EllipseIcon, PencilIcon, PuzzlePieceIcon, LinkIcon } from './icons/EditorIcons';

interface ToolbarProps {
  activeTool: Tool;
  setActiveTool: (tool: Tool) => void;
}

const tools = [
  { type: Tool.SELECT, icon: SelectIcon, name: 'Select' },
  { type: Tool.RECTANGLE, icon: RectangleIcon, name: 'Rectangle' },
  { type: Tool.ELLIPSE, icon: EllipseIcon, name: 'Ellipse' },
  { type: Tool.PENCIL, icon: PencilIcon, name: 'Pencil' },
  { type: Tool.WIDGET, icon: PuzzlePieceIcon, name: 'AI Widget' },
  { type: Tool.LINK, icon: LinkIcon, name: 'Link Components' },
];

const Toolbar: React.FC<ToolbarProps> = ({ activeTool, setActiveTool }) => {
  return (
    <div className="absolute top-4 left-1/2 -translate-x-1/2 bg-gray-800 rounded-lg shadow-2xl p-2 flex items-center space-x-2 z-10 border border-gray-700">
      {tools.map(({ type, icon: Icon, name }) => (
        <button
          key={type}
          onClick={() => setActiveTool(type)}
          title={name}
          className={`p-3 rounded-md transition-colors duration-200 ${
            activeTool === type
              ? 'bg-blue-600 text-white'
              : 'bg-gray-700 text-gray-300 hover:bg-gray-600 hover:text-white'
          }`}
        >
          <Icon className="w-5 h-5" />
        </button>
      ))}
    </div>
  );
};

export default Toolbar;
