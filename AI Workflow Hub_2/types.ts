
export enum AppView {
  Chat = 'chat',
  Summarize = 'summarize',
  Workflow = 'workflow',
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
}

export enum WorkflowStepStatus {
  Pending,
  InProgress,
  Completed,
  Failed,
}
