
export type AppState = 'IDLE' | 'LOADING' | 'RUNNING' | 'FINISHED' | 'ERROR';

export interface TerminalCommand {
  command: string;
  delay: number; // ms delay before typing next command
}

export interface ChartWidgetData {
    name: string;
    value: number;
}

export interface MetricWidget {
    type: 'METRIC_CARD';
    title: string;
    value: string;
    unit: string;
}

export interface TableWidget {
    type: 'DATA_TABLE';
    title: string;
    headers: string[];
    rows: (string | number)[][];
}

export interface ChartWidget {
    type: 'LINE_CHART' | 'BAR_CHART';
    title: string;
    data: ChartWidgetData[];
}

export type Widget = MetricWidget | TableWidget | ChartWidget;

export interface AppUI {
  title: string;
  description: string;
  widgets: Widget[];
}

export interface SimulationScenario {
  appName: string;
  appDescription: string;
  terminalCommands: TerminalCommand[];
  ui: AppUI;
}
