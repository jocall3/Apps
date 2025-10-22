// types/web3_addons.ts

export interface DAO {
  id: string;
  name: string;
  treasury: number; // in USD
  members: number;
  tokenSymbol: string;
}

export interface StakingPool {
  id: string;
  tokenSymbol: string;
  totalStaked: number;
  apy: number;
}

export interface GovernanceProposal {
  id: string;
  daoId: string;
  title: string;
  status: 'Active' | 'Passed' | 'Failed';
  votesFor: number;
  votesAgainst: number;
}
