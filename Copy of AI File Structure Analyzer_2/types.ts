export interface Segment {
  name: string;
  summary: string;
  start: number; // character index
  end: number;   // character index
  segmentType: string; // e.g., 'Component', 'Hook', 'Function'
}

export interface AnalysisResult {
  fileType: string;
  story: string; // A narrative explanation of the file.
  segments: Segment[];
}

export interface AnalysisNode {
  name:string;
  nodeType: string;
  details?: string;
  children?: AnalysisNode[];
}
