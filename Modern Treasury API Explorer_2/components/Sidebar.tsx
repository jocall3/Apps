
import React from 'react';
import { CounterpartyIcon, LedgerIcon, PaymentIcon, TransactionIcon } from './Icons';

interface NavItemProps {
    icon: React.ReactNode;
    label: string;
    active?: boolean;
    disabled?: boolean;
}

const NavItem: React.FC<NavItemProps> = ({ icon, label, active = false, disabled = false }) => {
    const baseClasses = "flex items-center space-x-3 px-3 py-2 rounded-md text-sm font-medium transition-colors duration-150";
    const activeClasses = "bg-slate-700 text-white";
    const inactiveClasses = "text-slate-400 hover:bg-slate-700/50 hover:text-slate-200";
    const disabledClasses = "opacity-50 cursor-not-allowed";

    return (
        <a
            href="#"
            className={`${baseClasses} ${active ? activeClasses : inactiveClasses} ${disabled ? disabledClasses : ''}`}
            onClick={(e) => disabled && e.preventDefault()}
        >
            {icon}
            <span>{label}</span>
        </a>
    );
};


export const Sidebar: React.FC = () => {
    return (
        <aside className="w-64 flex-shrink-0 bg-slate-800/50 p-4 border-r border-slate-700 hidden md:block">
            <nav className="space-y-2">
                <NavItem icon={<CounterpartyIcon className="h-5 w-5"/>} label="Counterparties" active={true}/>
                <NavItem icon={<PaymentIcon className="h-5 w-5"/>} label="Payment Orders" disabled/>
                <NavItem icon={<TransactionIcon className="h-5 w-5"/>} label="Transactions" disabled/>
                <NavItem icon={<LedgerIcon className="h-5 w-5"/>} label="Ledgers" disabled/>
            </nav>
            <div className="absolute bottom-4 left-4 text-xs text-slate-500">
                <p>API simulations enabled.</p>
                <p>Data is mocked for UI purposes.</p>
            </div>
        </aside>
    );
};
