// context/hooks/useLegalData.ts
import { useState } from 'react';
import { Contract, IntellectualProperty } from '../../types';
import { MOCK_CONTRACTS, MOCK_IP } from '../../data';

export const useLegalData = () => {
    const [contracts] = useState<Contract[]>(MOCK_CONTRACTS);
    const [intellectualProperty] = useState<IntellectualProperty[]>(MOCK_IP);

    return {
        contracts,
        intellectualProperty,
    };
};
