
export enum IntegrationStatus {
  Connected = "connected",
  Disconnected = "disconnected",
  Connecting = "connecting",
  Error = "error",
}

export interface ExternalApp {
  id: string;
  name: string;
  logoUrl: string;
  description: string;
  status: IntegrationStatus;
  apiKey?: string;
  isAIApp?: boolean;
  features?: string[];
}
