
export interface AuthState {
  organizationId: string;
  apiKey: string;
}

export interface Ledger {
  id: string;
  object: string;
  live_mode: boolean;
  name: string;
  description: string | null;
  metadata: Record<string, string>;
  created_at: string;
  updated_at: string;
}

export interface Balances {
  pending_balance: {
    amount: number;
    credits: number;
    debits: number;
    currency: string;
  };
  posted_balance: {
    amount: number;
    credits: number;
    debits: number;
    currency: string;
  };
  available_balance: {
    amount: number;
    credits: number;
    debits: number;
    currency: string;
  };
  currency: string;
}

export interface LedgerAccount {
  id: string;
  object: string;
  live_mode: boolean;
  name: string;
  description: string | null;
  normal_balance: 'credit' | 'debit';
  lock_version: number;
  ledger_id: string;
  metadata: Record<string, string>;
  balances: Balances;
  created_at: string;
  updated_at: string;
}

export interface LedgerAccountCreateRequest {
  name: string;
  ledger_id: string;
  normal_balance: 'credit' | 'debit';
  description?: string | null;
  metadata?: Record<string, string>;
}

export enum NormalBalance {
    CREDIT = 'credit',
    DEBIT = 'debit'
}
