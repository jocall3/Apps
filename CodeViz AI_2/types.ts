import type { SimulationNodeDatum, SimulationLinkDatum } from 'd3';

export interface FileData {
  id: string;
  name: string;
  content: string;
}

export interface GraphNode extends SimulationNodeDatum {
  id: string;
  name: string;
  x?: number;
  y?: number;
  fx?: number | null;
  fy?: number | null;
}

export interface GraphLink extends SimulationLinkDatum<GraphNode> {
  source: string | GraphNode;
  target: string | GraphNode;
}

export interface AnalysisData {
    summary: string;
    keyComponents: string[];
    dependencies: string[];
}
