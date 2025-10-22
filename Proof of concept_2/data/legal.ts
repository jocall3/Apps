// data/legal.ts
import type { Contract, IntellectualProperty } from '../types';

export const MOCK_CONTRACTS: Contract[] = [
    { id: 'con_1', name: 'Master Services Agreement', counterparty: 'Innovate Inc.', status: 'Active', effectiveDate: '2024-01-01', termLength: '24 months' },
    { id: 'con_2', name: 'Office Lease', counterparty: 'Downtown Properties', status: 'Active', effectiveDate: '2023-08-01', termLength: '60 months' },
    { id: 'con_3', name: 'Vendor Agreement', counterparty: 'AWS', status: 'In Review', effectiveDate: '2024-09-01', termLength: '12 months' },
];

export const MOCK_IP: IntellectualProperty[] = [
    { id: 'ip_1', name: 'Heuristic Analysis Engine', type: 'Patent', status: 'Granted', filingDate: '2022-05-20' },
    { id: 'ip_2', name: 'Demo Bank Logo', type: 'Trademark', status: 'Granted', filingDate: '2021-11-10' },
];
