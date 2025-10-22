
import type { Counterparty, CounterpartyCreateRequest, CounterpartyUpdateRequest } from '../types';

let counterparties: Counterparty[] = [
  {
    id: 'b2e1a3f4-e5b6-4c7d-8e9f-0a1b2c3d4e5f',
    object: 'counterparty',
    live_mode: false,
    created_at: '2023-10-27T10:00:00Z',
    updated_at: '2023-10-27T10:00:00Z',
    discarded_at: null,
    name: 'Stark Industries',
    accounts: [],
    email: 'contact@stark.com',
    metadata: { client_id: '101', tier: 'enterprise' },
    send_remittance_advice: true,
    verification_status: 'verified',
  },
  {
    id: 'c3f2b4a5-f6c7-5d8e-9a0b-1c2d3e4f5a6b',
    object: 'counterparty',
    live_mode: false,
    created_at: '2023-10-26T14:30:00Z',
    updated_at: '2023-10-26T14:30:00Z',
    discarded_at: null,
    name: 'Wayne Enterprises',
    accounts: [],
    email: 'info@wayne.com',
    metadata: { client_id: '102', tier: 'premium' },
    send_remittance_advice: false,
    verification_status: 'needs_approval',
  },
  {
    id: 'd4a3c5b6-a7d8-6e9f-0b1c-2d3e4f5a6b7c',
    object: 'counterparty',
    live_mode: false,
    created_at: '2023-10-25T09:00:00Z',
    updated_at: '2023-10-25T09:00:00Z',
    discarded_at: null,
    name: 'Cyberdyne Systems',
    accounts: [],
    email: 'hr@cyberdyne.com',
    metadata: { client_id: '103', tier: 'standard' },
    send_remittance_advice: true,
    verification_status: 'unverified',
  },
  {
    id: 'e5b4d6c7-b8e9-7f0a-1c2d-3e4f5a6b7c8d',
    object: 'counterparty',
    live_mode: false,
    created_at: '2023-10-24T18:00:00Z',
    updated_at: '2023-10-24T18:00:00Z',
    discarded_at: '2023-10-25T11:00:00Z',
    name: 'Oscorp',
    accounts: [],
    email: 'norman@oscorp.com',
    metadata: { client_id: '104', tier: 'enterprise' },
    send_remittance_advice: false,
    verification_status: 'denied',
  },
];

const simulateDelay = <T,>(data: T): Promise<T> => {
    return new Promise(resolve => setTimeout(() => resolve(data), 500 + Math.random() * 800));
}

export const apiService = {
  listCounterparties: (): Promise<Counterparty[]> => {
    return simulateDelay([...counterparties].sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()));
  },

  getCounterparty: (id: string): Promise<Counterparty | undefined> => {
    return simulateDelay(counterparties.find(c => c.id === id));
  },

  createCounterparty: (data: CounterpartyCreateRequest): Promise<Counterparty> => {
    const now = new Date().toISOString();
    const newCounterparty: Counterparty = {
      id: crypto.randomUUID(),
      object: 'counterparty',
      live_mode: false,
      created_at: now,
      updated_at: now,
      discarded_at: null,
      name: data.name,
      accounts: [],
      email: data.email || null,
      metadata: data.metadata || {},
      send_remittance_advice: data.send_remittance_advice ?? false,
      verification_status: 'unverified',
    };
    counterparties.push(newCounterparty);
    return simulateDelay(newCounterparty);
  },

  updateCounterparty: (id: string, data: CounterpartyUpdateRequest): Promise<Counterparty | undefined> => {
    const index = counterparties.findIndex(c => c.id === id);
    if (index === -1) {
      return simulateDelay(undefined);
    }
    const updatedCounterparty = {
      ...counterparties[index],
      ...data,
      updated_at: new Date().toISOString(),
    };
    counterparties[index] = updatedCounterparty;
    return simulateDelay(updatedCounterparty);
  },

  deleteCounterparty: (id: string): Promise<{ success: boolean }> => {
    const initialLength = counterparties.length;
    counterparties = counterparties.filter(c => c.id !== id);
    return simulateDelay({ success: counterparties.length < initialLength });
  },
};
