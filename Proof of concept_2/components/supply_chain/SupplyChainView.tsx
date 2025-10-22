// components/supply_chain/SupplyChainView.tsx
import React, { useContext } from 'react';
import { DataContext } from '../../context/DataContext';
import Card from '../Card';
import { Shipment, InventoryItem } from '../../types';

const SupplyChainView: React.FC = () => {
    const context = useContext(DataContext);
    if (!context) throw new Error("SupplyChainView must be within DataProvider");

    const { shipments, inventory } = context;

    const StatCard: React.FC<{ title: string; value: string | number; }> = ({ title, value }) => (
        <Card className="text-center">
            <p className="text-3xl font-bold text-white">{value}</p>
            <p className="text-sm text-gray-400 mt-1">{title}</p>
        </Card>
    );
    
    const ShipmentStatusBadge: React.FC<{ status: Shipment['status'] }> = ({ status }) => {
        const styles = {
            'In Transit': 'bg-blue-500/20 text-blue-300',
            'Delayed': 'bg-yellow-500/20 text-yellow-300',
            'Delivered': 'bg-green-500/20 text-green-300',
        };
        return <span className={`px-2 py-1 text-xs font-medium rounded-full ${styles[status]}`}>{status}</span>;
    };

    return (
        <div className="space-y-6">
            <h2 className="text-3xl font-bold text-white tracking-wider">Supply Chain & Logistics</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <StatCard title="In-Transit Shipments" value={shipments.filter(s => s.status === 'In Transit').length} />
                <StatCard title="Delayed Shipments" value={shipments.filter(s => s.status === 'Delayed').length} />
                <StatCard title="Low Stock SKUs" value={inventory.filter(i => i.status === 'Low Stock').length} />
            </div>
            <Card title="Active Shipments">
                 <table className="w-full text-sm text-left text-gray-400">
                    <thead className="text-xs text-gray-300 uppercase bg-gray-900/30">
                        <tr>
                            <th className="px-4 py-3">ID</th>
                            <th className="px-4 py-3">Route</th>
                            <th className="px-4 py-3">Est. Delivery</th>
                            <th className="px-4 py-3">Status</th>
                        </tr>
                    </thead>
                    <tbody>
                        {shipments.map((s) => (
                            <tr key={s.id} className="border-b border-gray-800 hover:bg-gray-800/50">
                                <td className="px-4 py-3 font-mono text-white">{s.id}</td>
                                <td className="px-4 py-3">{s.origin} → {s.destination}</td>
                                <td className="px-4 py-3">{s.estimatedDelivery}</td>
                                <td className="px-4 py-3"><ShipmentStatusBadge status={s.status} /></td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </Card>
        </div>
    );
};
export default SupplyChainView;
