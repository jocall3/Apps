import type { CryptoAsset, PaymentOperation } from '../types';

export const MOCK_CRYPTO_ASSETS: CryptoAsset[] = [
    { ticker: 'BTC', name: 'Bitcoin', value: 10000, amount: 0.15, color: '#f7931a' },
    { ticker: 'ETH', name: 'Ethereum', value: 5000, amount: 1.2, color: '#627eea' },
];

export const MOCK_PAYMENT_OPERATIONS: PaymentOperation[] = [
    { id: 'op1', description: 'ACH to Supplier', amount: 15000, status: 'Completed', type: 'ACH', date: '2024-07-20' },
    { id: 'op2', description: 'Crypto Payout', amount: 2500, status: 'Processing', type: 'Crypto', date: '2024-07-22' },
];
