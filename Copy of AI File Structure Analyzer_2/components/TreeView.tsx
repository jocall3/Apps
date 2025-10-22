
import React, { useState } from 'react';
import { AnalysisNode } from '../types';

const ChevronRightIcon = ({ className }: { className?: string }) => (
  <svg xmlns="http://www.w3.org/2000/svg" className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
  </svg>
);

const FolderIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-indigo-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z" />
    </svg>
);

const FileIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
    </svg>
);


interface TreeViewProps {
  node: AnalysisNode;
}

export const TreeView: React.FC<TreeViewProps> = ({ node }) => {
  const [isOpen, setIsOpen] = useState(true);
  const hasChildren = node.children && node.children.length > 0;

  const toggleOpen = () => {
    if (hasChildren) {
      setIsOpen(!isOpen);
    }
  };

  return (
    <div className="text-sm">
      <div
        className={`flex items-center space-x-2 py-1 px-2 rounded-md ${hasChildren ? 'cursor-pointer hover:bg-gray-700/50' : ''}`}
        onClick={toggleOpen}
      >
        {hasChildren ? (
          <ChevronRightIcon className={`h-4 w-4 text-gray-500 transition-transform duration-200 ${isOpen ? 'rotate-90' : ''}`} />
        ) : (
          <div className="w-4"></div> // Placeholder for alignment
        )}
        
        <div className="flex-shrink-0">
         {hasChildren ? <FolderIcon /> : <FileIcon />}
        </div>
        
        <span className="font-semibold text-gray-200">{node.name}</span>
        <span className="text-purple-400 font-mono text-xs">({node.nodeType})</span>
        {node.details && <span className="text-gray-400 truncate italic ml-2">"{node.details}"</span>}
      </div>
      
      {hasChildren && isOpen && (
        <div className="pl-6 border-l-2 border-gray-700 ml-4">
          {node.children?.map((child, index) => (
            <TreeView key={`${child.name}-${index}`} node={child} />
          ))}
        </div>
      )}
    </div>
  );
};
