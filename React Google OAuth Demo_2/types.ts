
export interface UserProfile {
  name: string;
  email: string;
  picture: string;
  given_name: string;
}

// Interfaces for Google Identity Services
export interface TokenResponse {
    access_token: string;
}

export interface TokenClient {
    requestAccessToken: (overrideConfig?: {prompt: string}) => void;
}

export interface TokenClientConfig {
    client_id: string;
    scope: string;
    callback: (response: TokenResponse) => void;
    error_callback?: (error: {type: string, message?: string}) => void;
}

// Extend the Window interface to include the google object from the GSI library
declare global {
    interface Window {
        google?: {
            accounts: {
                oauth2: {
                    initTokenClient: (config: TokenClientConfig) => TokenClient;
                    revoke: (token: string, done: () => void) => void;
                };
            };
        };
    }
}
