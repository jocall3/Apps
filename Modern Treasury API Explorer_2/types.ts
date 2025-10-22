
export interface Address {
  id: string;
  object: string;
  live_mode: boolean;
  created_at: string;
  updated_at: string;
  line1: string | null;
  line2: string | null;
  locality: string | null;
  region: string | null;
  postal_code: string | null;
  country: string | null;
}

export interface AccountDetail {
  id: string;
  object: string;
  live_mode: boolean;
  created_at: string;
  updated_at: string;
  discarded_at: string | null;
  account_number_type: 'clabe' | 'iban' | 'other' | 'pan' | 'wallet_address';
  account_number_safe: string;
}

export interface RoutingDetail {
  id: string;
  object: string;
  live_mode: boolean;
  created_at: string;
  updated_at: string;
  discarded_at: string | null;
  routing_number: string;
  routing_number_type: 'aba' | 'swift' | 'ca_cpa' | 'au_bsb' | 'gb_sort_code' | 'in_ifsc' | 'cnaps';
  payment_type: string | null;
  bank_name: string;
  bank_address: Address | null;
}

export interface ExternalAccount {
  id: string;
  object: string;
  live_mode: boolean;
  created_at: string;
  updated_at: string;
  discarded_at: string | null;
  account_type: 'checking' | 'savings' | 'other';
  party_type: 'business' | 'individual' | null;
  party_address: Address | null;
  name: string | null;
  account_details: AccountDetail[];
  routing_details: RoutingDetail[];
  metadata: Record<string, string>;
  party_name: string;
  verification_status: 'pending_verification' | 'unverified' | 'verified';
}

export interface Counterparty {
  id: string;
  object: string;
  live_mode: boolean;
  created_at: string;
  updated_at: string;
  discarded_at: string | null;
  name: string | null;
  accounts: ExternalAccount[];
  email: string | null;
  metadata: Record<string, string>;
  send_remittance_advice: boolean;
  verification_status: 'denied' | 'needs_approval' | 'unverified' | 'verified';
}

export type CounterpartyCreateRequest = {
  name: string | null;
  email?: string | null;
  send_remittance_advice?: boolean;
  metadata?: Record<string, string>;
  taxpayer_identifier?: string;
};

export type CounterpartyUpdateRequest = Omit<CounterpartyCreateRequest, 'taxpayer_identifier'>;
