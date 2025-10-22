// data/supply_chain.ts
import type { Shipment, InventoryItem } from '../types';

export const MOCK_SHIPMENTS: Shipment[] = [
    { id: 'shp_1', origin: 'Shenzhen, CN', destination: 'Long Beach, CA', status: 'In Transit', carrier: 'Maersk', estimatedDelivery: '2024-08-05' },
    { id: 'shp_2', origin: 'Rotterdam, NL', destination: 'Newark, NJ', status: 'Delayed', carrier: 'MSC', estimatedDelivery: '2024-07-28' },
    { id: 'shp_3', origin: 'Long Beach, CA', destination: 'Chicago, IL', status: 'Delivered', carrier: 'UPS Freight', estimatedDelivery: '2024-07-22' },
];

export const MOCK_INVENTORY: InventoryItem[] = [
    { sku: 'HW-001-A', name: 'Quantum Processor Unit', quantity: 1500, location: 'Warehouse A', status: 'In Stock' },
    { sku: 'HW-002-B', name: 'Entanglement Module', quantity: 250, location: 'Warehouse B', status: 'Low Stock' },
    { sku: 'SW-001-S', name: 'Heuristic OS License', quantity: 10000, location: 'Digital Vault', status: 'In Stock' },
];
