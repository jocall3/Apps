// types/supply_chain.ts

export interface Shipment {
  id: string;
  origin: string;
  destination: string;
  status: 'In Transit' | 'Delayed' | 'Delivered';
  carrier: string;
  estimatedDelivery: string;
}

export interface InventoryItem {
  sku: string;
  name: string;
  quantity: number;
  location: string;
  status: 'In Stock' | 'Low Stock' | 'Out of Stock';
}
