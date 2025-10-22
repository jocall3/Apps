// data/web3_addons.ts
import type { DAO, StakingPool, GovernanceProposal } from '../types';

export const MOCK_DAOS: DAO[] = [
    { id: 'dao_1', name: 'DemoBank Ventures DAO', treasury: 15000000, members: 125, tokenSymbol: 'DBV' },
    { id: 'dao_2', name: 'Ecosystem Growth Guild', treasury: 7500000, members: 450, tokenSymbol: 'EGG' },
];

export const MOCK_STAKING_POOLS: StakingPool[] = [
    { id: 'sp_1', tokenSymbol: 'DBV', totalStaked: 1250000, apy: 8.5 },
    { id: 'sp_2', tokenSymbol: 'EGG', totalStaked: 4500000, apy: 12.2 },
];

export const MOCK_PROPOSALS: GovernanceProposal[] = [
    { id: 'prop_1', daoId: 'dao_1', title: 'Invest $1M in Quantum Weaver startup "Photon"', status: 'Active', votesFor: 55, votesAgainst: 12 },
    { id: 'prop_2', daoId: 'dao_2', title: 'Fund a community hackathon for $50k', status: 'Passed', votesFor: 380, votesAgainst: 20 },
];
