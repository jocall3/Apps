import React from 'react';

interface CodeViewerProps {
  yamlContent: string;
}

export const CodeViewer: React.FC<CodeViewerProps> = ({ yamlContent }) => {
  const isEmpty = !yamlContent || yamlContent.split('\n').length <= 6;

  if (isEmpty) {
    return (
      <div className="flex items-center justify-center h-full text-gray-500 p-4">
        <p>Generated YAML will appear here.</p>
      </div>
    );
  }

  return (
    <pre className="h-full w-full overflow-auto p-4 text-sm text-gray-300">
      <code className="language-yaml">{yamlContent}</code>
    </pre>
  );
};