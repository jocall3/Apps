
export interface Message {
  id: string;
  role: 'user' | 'model';
  text: string;
  image?: string;
}

export interface Document {
  id: string;
  name: string;
  status: 'pending' | 'uploaded';
}

export type DocumentName = 
  | 'Business Plan'
  | 'Financial Statements'
  | 'Tax Returns'
  | 'Bank Statements'
  | 'Legal Documents'
  | 'Collateral Details';

export interface GeminiResponse {
  textResponse: string;
  documentUploaded: DocumentName | null;
}
