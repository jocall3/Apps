import type { AIAgent } from '../types';

export const MOCK_AI_AGENTS: AIAgent[] = [
    { id: 'agent_risk', name: 'Cerberus', status: 'online', specialization: 'Risk', traffic: 1420 },
    { id: 'agent_compliance', name: 'Justitia', status: 'online', specialization: 'Compliance', traffic: 890 },
    { id: 'agent_fx', name: 'Hermes', status: 'online', specialization: 'FX', traffic: 2150 },
    { id: 'agent_ledger', name: 'Clio', status: 'offline', specialization: 'Ledgering', traffic: 0 },
    { id: 'agent_liquidity', name: 'Poseidon', status: 'error', specialization: 'Liquidity', traffic: 120 },
];
