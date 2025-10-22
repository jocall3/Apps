export type ApiConfig = {
  id: string;
  name: string;
  method: 'GET' | 'POST' | 'PUT' | 'DELETE';
  path: string;
  prompt: string;
  schema: any | null;
};

export type ChatMessage = {
  role: 'user' | 'model';
  parts: [{ text: string }];
};
