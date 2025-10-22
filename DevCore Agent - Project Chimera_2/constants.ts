
import type { FileNode } from './types';

const packageJsonContent = `{
  "name": "chimera-test-app",
  "version": "0.1.0",
  "private": true,
  "dependencies": {
    "react": "^18.2.0",
    "react-dom": "^18.2.0",
    "tailwindcss": "^3.3.3"
  },
  "scripts": {
    "start": "react-scripts start",
    "build": "react-scripts build"
  }
}`;

const appTsxContent = `import React, { useState } from 'react';
import { Card } from './components/Card';
import { Button } from './components/Button';

function App() {
  const [count, setCount] = useState(0);

  return (
    <div className="min-h-screen bg-gray-900 text-white flex flex-col items-center justify-center p-4">
      <Card title="Welcome to the Test App">
        <p className="mb-4">This is a sample application to demonstrate the DevCore Agent's capabilities.</p>
        <div className="flex items-center gap-4">
          <Button onClick={() => setCount(c => c + 1)} variant="primary">
            Increment
          </Button>
          <p className="text-2xl font-mono">{count}</p>
        </div>
      </Card>
    </div>
  );
}

export default App;
`;

const cardTsxContent = `import React from 'react';

interface CardProps {
  title: string;
  children: React.ReactNode;
}

export const Card: React.FC<CardProps> = ({ title, children }) => {
  return (
    <div className="bg-gray-800 border border-gray-700 rounded-lg p-6 shadow-lg max-w-md w-full">
      <h2 className="text-2xl font-bold mb-4 text-cyan-400">{title}</h2>
      <div>{children}</div>
    </div>
  );
};
`;

const buttonTsxContent = `import React from 'react';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary';
}

export const Button: React.FC<ButtonProps> = ({ children, variant = 'primary', ...props }) => {
  const baseStyle = 'px-4 py-2 rounded-md font-semibold transition-colors duration-200';
  const variantStyle = {
    primary: 'bg-cyan-600 hover:bg-cyan-500 text-white',
    secondary: 'bg-slate-600 hover:bg-slate-500 text-white',
  }[variant];

  // BUG: The className attribute has a typo. It should be className, not classsName.
  return (
    <button classsName={\`\${baseStyle} \${variantStyle}\`} {...props}>
      {children}
    </button>
  );
};
`;

export const MOCK_PROJECT: FileNode = {
  type: 'folder',
  name: 'chimera-test-app',
  path: '/',
  children: [
    {
      type: 'folder',
      name: 'src',
      path: 'src',
      children: [
        {
          type: 'folder',
          name: 'components',
          path: 'src/components',
          children: [
            { type: 'file', name: 'Button.tsx', path: 'src/components/Button.tsx', content: buttonTsxContent },
            { type: 'file', name: 'Card.tsx', path: 'src/components/Card.tsx', content: cardTsxContent },
          ],
        },
        { type: 'file', name: 'App.tsx', path: 'src/App.tsx', content: appTsxContent },
      ],
    },
    { type: 'file', name: 'package.json', path: 'package.json', content: packageJsonContent },
  ],
};
