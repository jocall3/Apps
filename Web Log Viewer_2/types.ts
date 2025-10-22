
export interface WebRequestLog {
  type: 'network';
  source: 'webRequest';
  url: string;
  method: string;
  statusCode: number;
  requestHeaders?: { name: string; value: string }[];
  responseHeaders?: { name: string; value: string }[];
  cookies: { name: string; value: string; domain: string; path: string }[];
  timestamp: number;
}

export interface FetchLog {
  type: 'network';
  source: 'fetch';
  url: string;
  options: Record<string, any>;
  response: string;
  timestamp: number;
}

export interface XhrLog {
  type: 'network';
  source: 'xhr';
  method: string;
  url: string;
  status: number;
  response: string;
  requestBody?: any;
  timestamp: number;
}

export interface ResourceLog {
  type: 'resource';
  subType: 'script' | 'css' | 'image' | 'font';
  src?: string;
  href?: string;
  timestamp: number;
}

export type LogEntry = WebRequestLog | FetchLog | XhrLog | ResourceLog;

export interface Filters {
  searchTerm: string;
  type: 'all' | 'network' | 'resource';
  method: 'all' | 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH' | 'OPTIONS';
}
