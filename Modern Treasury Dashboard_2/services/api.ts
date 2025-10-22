
import { AuthState, Ledger, LedgerAccount, LedgerAccountCreateRequest } from '../types';

const BASE_URL = 'https://app.moderntreasury.com/api';

async function apiClient<T,>(
  endpoint: string,
  auth: AuthState,
  options: RequestInit = {}
): Promise<T> {
  const { organizationId, apiKey } = auth;
  const headers = new Headers(options.headers || {});
  headers.set('Authorization', 'Basic ' + btoa(`${organizationId}:${apiKey}`));
  headers.set('Content-Type', 'application/json');

  const response = await fetch(`${BASE_URL}${endpoint}`, {
    ...options,
    headers,
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({ message: 'An unknown error occurred' }));
    console.error('API Error:', errorData);
    throw new Error(errorData.errors?.[0]?.message || 'API request failed');
  }

  if (response.status === 204) {
    return null as T;
  }

  return response.json() as Promise<T>;
}

export const listLedgers = (auth: AuthState): Promise<Ledger[]> => {
  return apiClient('/ledgers', auth, { method: 'GET' });
};

export const listLedgerAccounts = (auth: AuthState, params: { ledger_id?: string } = {}): Promise<LedgerAccount[]> => {
    const query = new URLSearchParams();
    if (params.ledger_id) {
        query.set('ledger_id', params.ledger_id);
    }
    return apiClient(`/ledger_accounts?${query.toString()}`, auth, { method: 'GET' });
};

export const createLedgerAccount = (auth: AuthState, data: LedgerAccountCreateRequest): Promise<LedgerAccount> => {
    return apiClient('/ledger_accounts', auth, {
        method: 'POST',
        body: JSON.stringify(data),
    });
};
