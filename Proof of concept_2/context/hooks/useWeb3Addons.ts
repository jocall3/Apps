// context/hooks/useWeb3Addons.ts
import { useState } from 'react';
import { DAO, StakingPool, GovernanceProposal } from '../../types';
import { MOCK_DAOS, MOCK_STAKING_POOLS, MOCK_PROPOSALS } from '../../data';

export const useWeb3Addons = () => {
    const [daos] = useState<DAO[]>(MOCK_DAOS);
    const [stakingPools] = useState<StakingPool[]>(MOCK_STAKING_POOLS);
    const [proposals] = useState<GovernanceProposal[]>(MOCK_PROPOSALS);

    return {
        daos,
        stakingPools,
        proposals,
    };
};
