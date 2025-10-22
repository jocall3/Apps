// components/web3/DAOBrowserView.tsx
import React, { useContext } from 'react';
import { DataContext } from '../../context/DataContext';
import Card from '../Card';
import { DAO, GovernanceProposal } from '../../types';

const DAOBrowserView: React.FC = () => {
    const context = useContext(DataContext);
    if (!context) throw new Error("DAOBrowserView must be within DataProvider");

    const { daos, proposals } = context;

    return (
        <div className="space-y-6">
            <h2 className="text-3xl font-bold text-white tracking-wider">DAO Browser</h2>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {daos.map(dao => (
                    <Card key={dao.id} title={dao.name}>
                        <div className="grid grid-cols-3 gap-4 text-center my-4">
                            <div><p className="text-xs text-gray-400">Treasury</p><p className="font-bold text-white">${(dao.treasury / 1_000_000).toFixed(1)}M</p></div>
                            <div><p className="text-xs text-gray-400">Members</p><p className="font-bold text-white">{dao.members}</p></div>
                            <div><p className="text-xs text-gray-400">Token</p><p className="font-mono font-bold text-cyan-300">${dao.tokenSymbol}</p></div>
                        </div>
                         <h4 className="font-semibold text-gray-200 text-sm mb-2">Active Proposals</h4>
                         <div className="space-y-2">
                             {proposals.filter(p => p.daoId === dao.id && p.status === 'Active').map(p => (
                                 <div key={p.id} className="p-3 bg-gray-800/50 rounded-lg">
                                     <p className="text-sm text-white">{p.title}</p>
                                     <div className="flex justify-between text-xs mt-1">
                                         <span className="text-green-400">For: {p.votesFor}</span>
                                         <span className="text-red-400">Against: {p.votesAgainst}</span>
                                     </div>
                                 </div>
                             ))}
                         </div>
                    </Card>
                ))}
            </div>
        </div>
    );
};

export default DAOBrowserView;
