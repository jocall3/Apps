// components/legal/ContractManagementView.tsx
import React, { useContext } from 'react';
import { DataContext } from '../../context/DataContext';
import Card from '../Card';
import { Contract } from '../../types';

const ContractManagementView: React.FC = () => {
    const context = useContext(DataContext);
    if (!context) throw new Error("ContractManagementView must be within DataProvider");

    const { contracts, intellectualProperty } = context;

    const StatusBadge: React.FC<{ status: Contract['status'] }> = ({ status }) => {
        const styles: Record<string, string> = {
            'Draft': 'bg-gray-500/20 text-gray-300',
            'In Review': 'bg-yellow-500/20 text-yellow-300',
            'Active': 'bg-green-500/20 text-green-300',
            'Expired': 'bg-red-500/20 text-red-300',
        };
        return <span className={`px-2 py-1 text-xs font-medium rounded-full ${styles[status]}`}>{status}</span>;
    };

    return (
        <div className="space-y-6">
            <h2 className="text-3xl font-bold text-white tracking-wider">Legal & Contract Management</h2>
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2">
                    <Card title="Contract Registry">
                         <table className="w-full text-sm text-left text-gray-400">
                            <thead className="text-xs text-gray-300 uppercase bg-gray-900/30">
                                <tr>
                                    <th className="px-4 py-3">Contract Name</th>
                                    <th className="px-4 py-3">Counterparty</th>
                                    <th className="px-4 py-3">Status</th>
                                </tr>
                            </thead>
                            <tbody>
                                {contracts.map((c) => (
                                    <tr key={c.id} className="border-b border-gray-800 hover:bg-gray-800/50">
                                        <td className="px-4 py-3 font-medium text-white">{c.name}</td>
                                        <td className="px-4 py-3">{c.counterparty}</td>
                                        <td className="px-4 py-3"><StatusBadge status={c.status} /></td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </Card>
                </div>
                <div className="lg:col-span-1">
                    <Card title="Intellectual Property">
                        <div className="space-y-3">
                            {intellectualProperty.map(ip => (
                                <div key={ip.id} className="p-3 bg-gray-800/50 rounded-lg">
                                    <p className="font-semibold text-white">{ip.name}</p>
                                    <div className="flex justify-between items-center text-xs text-gray-400 mt-1">
                                        <span>{ip.type}</span>
                                        <span className={`font-bold ${ip.status === 'Granted' ? 'text-green-400' : 'text-yellow-400'}`}>{ip.status}</span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </Card>
                </div>
            </div>
        </div>
    );
};

export default ContractManagementView;
