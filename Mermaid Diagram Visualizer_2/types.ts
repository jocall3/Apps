export interface MermaidDiagram {
  state: {
    code: string;
    mermaid: string;
    autoSync: boolean;
    updateDiagram: boolean;
    panZoom?: boolean;
    pan?: { x: number; y: number };
    zoom?: number;
  };
  time: number;
  type: string;
  id: string;
  name: string;
}
