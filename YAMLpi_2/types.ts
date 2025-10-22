export interface EndpointDefinition {
  method: 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH';
  path: string;
  description: string;
  requestBodyExample: string | null;
  successResponseExample: string | null;
}

export interface Endpoint extends EndpointDefinition {
  id: string;
  status: 'pending' | 'generating' | 'complete';
  yaml: string | null;
}

export interface APIState {
  apiDescription: string;
  endpoints: Endpoint[];
  fullYaml: string;
}

// Represents a single command for the API simulation.
export interface SimulationCommand {
  id: string;
  description: string;
  command: string; // e.g., 'curl -X GET /users/123'
}

// Represents the result of a single simulation command execution.
export interface SimulationResult {
    status: 'loading' | 'success' | 'error';
    statusCode?: number;
    responseBody?: string;
}
