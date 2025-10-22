import type { CorporateCard, CorporateTransaction, PaymentOrder, Invoice, ComplianceCase, FinancialAnomaly, Counterparty, ComplianceRule } from '../types';

export const MOCK_CORPORATE_CARDS: CorporateCard[] = [
    { id: 'cc1', holderName: 'Alice Johnson', cardNumberMask: '•••• 1234', status: 'Active', frozen: false, controls: { atm: true, contactless: true, online: true, monthlyLimit: 5000 } },
    { id: 'cc2', holderName: 'Bob Williams', cardNumberMask: '•••• 5678', status: 'Active', frozen: true, controls: { atm: false, contactless: true, online: true, monthlyLimit: 2500 } },
];

export const MOCK_CORPORATE_TRANSACTIONS: CorporateTransaction[] = [
    { id: 'ctx1', cardId: 'cc1', holderName: 'Alice Johnson', merchant: 'AWS Cloud Services', amount: 1250.75, status: 'Approved', timestamp: '2h ago' },
    { id: 'ctx2', cardId: 'cc2', holderName: 'Bob Williams', merchant: 'The Grand Steakhouse', amount: 345.50, status: 'Pending', timestamp: '5h ago' },
    { id: 'ctx3', cardId: 'cc1', holderName: 'Alice Johnson', merchant: 'Figma Inc.', amount: 600.00, status: 'Approved', timestamp: '1d ago' },
];

export const MOCK_PAYMENT_ORDERS: PaymentOrder[] = [
    { id: 'po1', counterpartyId: 'cp1', counterpartyName: 'Innovate Inc.', accountId: 'ext1', amount: 15000, currency: 'USD', direction: 'debit', status: 'completed', date: '2024-07-20', type: 'ACH' },
    { id: 'po2', counterpartyId: 'cp2', counterpartyName: 'Solutions LLC', accountId: 'ext2', amount: 5000, currency: 'USD', direction: 'debit', status: 'needs_approval', date: '2024-07-22', type: 'ACH' },
];

export const MOCK_INVOICES: Invoice[] = [
    { id: 'inv1', invoiceNumber: 'INV-001', counterpartyName: 'ClientCorp', dueDate: '2024-08-01', amount: 25000, status: 'unpaid' },
    { id: 'inv2', invoiceNumber: 'INV-002', counterpartyName: 'DataVentures', dueDate: '2024-07-15', amount: 12000, status: 'paid' },
    { id: 'inv3', invoiceNumber: 'INV-003', counterpartyName: 'Global Solutions', dueDate: '2024-06-30', amount: 7500, status: 'overdue' },
];

export const MOCK_COMPLIANCE_CASES: ComplianceCase[] = [
    { id: 'case1', reason: 'High-risk jurisdiction payment', entityType: 'PaymentOrder', entityId: 'po2', status: 'open', openedDate: '2024-07-22' },
];

export const MOCK_ANOMALIES: FinancialAnomaly[] = [
    { id: 'anom1', description: 'Unusually large payment to new counterparty', details: 'A payment of $50,000 was initiated to "Global Exports Ltd", a counterparty created 2 hours prior. This deviates significantly from the average initial payment amount of $2,500.', severity: 'High', status: 'New', entityType: 'PaymentOrder', entityId: 'po3', entityDescription: 'PO #po3 to Global Exports Ltd', timestamp: '2024-07-23T10:00:00Z', riskScore: 85 },
];

export const MOCK_COUNTERPARTIES: Counterparty[] = [
    { id: 'cp1', name: 'Innovate Inc.', type: 'business', riskLevel: 'Low', createdDate: '2024-01-15', accounts: [{ id: 'ext1', bankName: 'Chase', mask: '1111', balance: 100000, type: 'checking' }] },
    { id: 'cp2', name: 'Solutions LLC', type: 'business', riskLevel: 'Medium', createdDate: '2024-03-20', accounts: [{ id: 'ext2', bankName: 'Bank of America', mask: '2222', balance: 50000, type: 'checking' }] },
];

export const MOCK_COMPLIANCE_RULES: ComplianceRule[] = [
    { id: 'rule1', name: 'Transaction Limit', description: 'Flag payments over $10,000 for review.', action: 'flag_for_review', active: true },
    { id: 'rule2', name: 'Sanctioned Countries', description: 'Block payments to counterparties in sanctioned countries.', action: 'block', active: true },
];
