
export const PLACEHOLDER_CODE = `/*
  Welcome to the AI File Analyzer!
  Paste any code, JSON, or text file content here.
  Then click "Analyze" to see the magic happen.
*/

import React, { useState, useEffect } from 'react';

// A simple component to demonstrate
const Greeting = ({ name }) => {
  return <h1>Hello, {name}!</h1>;
};

function Counter() {
  const [count, setCount] = useState(0);

  // Effect to update document title
  useEffect(() => {
    document.title = \`You clicked \${count} times\`;
  }, [count]);

  const increment = () => {
    setCount(prevCount => prevCount + 1);
  };

  return (
    <div>
      <p>Current count: {count}</p>
      <button onClick={increment}>Click me</button>
      <Greeting name="Developer" />
    </div>
  );
}

export default Counter;
`;
