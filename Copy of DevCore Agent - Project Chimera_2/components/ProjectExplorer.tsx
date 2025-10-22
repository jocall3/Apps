
import React from 'react';
import type { FileNode } from '../types';
import { FolderIcon } from './icons/FolderIcon';
import { FileIcon } from './icons/FileIcon';
import { ChevronRightIcon } from './icons/ChevronRightIcon';

interface ProjectExplorerProps {
  project: FileNode;
  onSelectFile: (path: string) => void;
  activeFile: FileNode | null;
}

interface FileNodeItemProps {
  node: FileNode;
  onSelectFile: (path: string) => void;
  activeFile: FileNode | null;
  depth?: number;
}

const FileNodeItem: React.FC<FileNodeItemProps> = ({ node, onSelectFile, activeFile, depth = 0 }) => {
  const [isOpen, setIsOpen] = React.useState(true);

  const isFolder = node.type === 'folder';
  const isActive = activeFile?.path === node.path;

  const handleToggle = () => {
    if (isFolder) {
      setIsOpen(!isOpen);
    } else {
      onSelectFile(node.path);
    }
  };

  return (
    <div>
      <div
        onClick={handleToggle}
        className={`flex items-center cursor-pointer py-1.5 px-2 rounded-md transition-colors duration-200 ${
          isActive ? 'bg-cyan-600/30 text-cyan-300' : 'hover:bg-slate-700/50'
        }`}
        style={{ paddingLeft: `${depth * 16 + 8}px` }}
      >
        {isFolder ? (
          <ChevronRightIcon
            className={`w-4 h-4 mr-2 text-slate-500 transition-transform duration-200 ${isOpen ? 'rotate-90' : ''}`}
          />
        ) : (
          <div className="w-4 h-4 mr-2" /> // Spacer for alignment
        )}
        {isFolder ? <FolderIcon className="w-5 h-5 mr-2 text-sky-400" /> : <FileIcon className="w-5 h-5 mr-2 text-slate-400" />}
        <span className="truncate text-sm">{node.name}</span>
      </div>
      {isFolder && isOpen && node.children && (
        <div>
          {node.children.map((child) => (
            <FileNodeItem key={child.path} node={child} onSelectFile={onSelectFile} activeFile={activeFile} depth={depth + 1} />
          ))}
        </div>
      )}
    </div>
  );
};

const ProjectExplorer: React.FC<ProjectExplorerProps> = ({ project, onSelectFile, activeFile }) => {
  return (
    <div className="p-4 h-full">
      <h2 className="text-lg font-semibold text-slate-200 mb-4 px-2">Project Files</h2>
      {project.children?.map((node) => (
        <FileNodeItem key={node.path} node={node} onSelectFile={onSelectFile} activeFile={activeFile} />
      ))}
    </div>
  );
};

export default ProjectExplorer;
