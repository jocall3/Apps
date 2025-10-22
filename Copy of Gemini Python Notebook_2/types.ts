
export type CellStatus = 'idle' | 'running' | 'success' | 'error';

export interface Cell {
  id: string;
  code: string;
  output: string | null;
  status: CellStatus;
}
