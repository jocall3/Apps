import React, { useEffect, useState } from 'react';

// Make mermaid available globally from the script loaded in index.html
declare const mermaid: {
  initialize(config: object): void;
  render(id: string, source: string): Promise<{ svg: string; bindFunctions?: (element: Element) => void; }>;
};

interface MermaidChartProps {
  chartCode: string;
}

const MermaidChart: React.FC<MermaidChartProps> = ({ chartCode }) => {
  const [svgContent, setSvgContent] = useState<string>('');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!chartCode) {
      setSvgContent('');
      return;
    };
    
    mermaid.initialize({
      startOnLoad: false,
      theme: 'dark',
      securityLevel: 'loose',
      fontFamily: 'system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, "Noto Sans", sans-serif',
    });

    const renderDiagram = async () => {
      try {
        // A unique ID is required for mermaid.render to work
        const uniqueId = `mermaid-chart-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;
        const { svg } = await mermaid.render(uniqueId, chartCode);
        setSvgContent(svg);
        setError(null);
      } catch (e: any) {
        console.error("Mermaid rendering error:", e);
        setError("Error rendering diagram. The Mermaid syntax may be invalid.");
        setSvgContent(''); // Clear previous diagram on error
      }
    };

    renderDiagram();
    
  }, [chartCode]);

  if (error) {
    return (
      <div className="p-4 bg-red-900/50 border border-red-500 text-red-300 rounded-md w-full max-w-2xl">
        <h3 className="font-bold">Diagram Rendering Error</h3>
        <p>{error}</p>
        <pre className="mt-2 p-2 bg-gray-900/70 rounded text-sm text-red-200 overflow-auto max-h-60">
          <code>{chartCode}</code>
        </pre>
      </div>
    );
  }

  // Use dangerouslySetInnerHTML to embed the SVG into the DOM.
  // This is safe because we are generating the SVG content ourselves via Mermaid.
  return (
    <div 
      className="w-full h-full flex items-center justify-center mermaid-container"
      dangerouslySetInnerHTML={{ __html: svgContent }}
    />
  );
};

export default MermaidChart;
