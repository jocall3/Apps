
export type ApiCategory = 'Employees' | 'Products' | 'Sales';

export interface ApiEndpoint {
  id: string;
  title: string;
  description: string;
  httpMethod: 'GET' | 'POST';
  endpointPath: string;
}
