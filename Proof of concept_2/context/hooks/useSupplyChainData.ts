// context/hooks/useSupplyChainData.ts
import { useState } from 'react';
import { Shipment, InventoryItem } from '../../types';
import { MOCK_SHIPMENTS, MOCK_INVENTORY } from '../../data';

export const useSupplyChainData = () => {
    const [shipments] = useState<Shipment[]>(MOCK_SHIPMENTS);
    const [inventory] = useState<InventoryItem[]>(MOCK_INVENTORY);

    return {
        shipments,
        inventory,
    };
};
