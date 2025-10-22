
export interface LineExplanation {
  line: number;
  code: string;
  explanation: string;
}

export interface FunctionInfo {
  name: string;
  parameters: string[];
  description: string;
}

export interface ClassInfo {
  name: string;
  methods: string[];
  properties: string[];
}

export interface FileAnalysis {
  summary: string;
  language: string;
  dependencies: string[];
  functions: FunctionInfo[];
  classes: ClassInfo[];
}
