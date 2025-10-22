import React from 'react';
import type { AppIntegration, APIStatus, MarqetaUser, MarqetaCardProduct, MarqetaCard } from '../types';

const SalesforceLogo: React.FC<{className?: string}> = ({className}) => React.createElement('svg', {className, viewBox:"0 0 24 24"}, React.createElement('path', {fill:"#00A1E0", d:"M11.7,3.4c2.8-0.3,5.1,1.9,4.8,4.7c-0.3,2.8-2.6,5-5.4,5.2c-2.8,0.3-5.1-1.9-4.8-4.7C6.6,5.8,8.9,3.6,11.7,3.4z M11.7,14.8c-2.8,0.3-5-1.9-4.8-4.7c0.2-1.3,0.8-2.4,1.7-3.2c-2.3,1.3-3.5,4-2.8,6.6c0.8,2.9,3.5,4.8,6.4,4.2c2.6-0.6,4.4-2.9,4.6-5.6c0.1-1.3-0.3-2.6-1-3.6C14.7,13.8,13.4,14.6,11.7,14.8z"}));
const OracleLogo: React.FC<{className?: string}> = ({className}) => React.createElement('svg', {className, viewBox:"0 0 24 24"}, React.createElement('path', {fill:"#F80000", d:"M14.5,4h-5C8.7,4,8,4.7,8,5.5v13c0,0.8,0.7,1.5,1.5,1.5h5c0.8,0,1.5-0.7,1.5-1.5V5.5C16,4.7,15.3,4,14.5,4z M12,18 c-1.1,0-2-0.9-2-2s0.9-2,2-2s2,0.9,2,2S13.1,18,12,18z M15,11H9V9h6V11z"}));
const AzureLogo: React.FC<{className?: string}> = ({className}) => React.createElement('svg', {className, viewBox:"0 0 24 24"}, React.createElement('path', {fill:"#0072C6", d:"M12.4,3.3l-8,5.1v6.2l8,5.1l8-5.1V8.4L12.4,3.3z M11.6,17.8V9.1l6.3-4l-0.1,6.8L11.6,17.8z"}));
const CashAppLogo: React.FC<{className?: string}> = ({className}) => React.createElement('svg', {className, viewBox:"0 0 24 24"}, React.createElement('path', {fill:"#00D632", d:"M12,2C6.5,2,2,6.5,2,12s4.5,10,10,10s10-4.5,10-10S17.5,2,12,2z M15.3,16.7c-0.4,0.4-1,0.4-1.4,0L12,14.8l-1.9,1.9 c-0.4,0.4-1,0.4-1.4,0s-0.4-1,0-1.4l1.9-1.9l-1.9-1.9c-0.4-0.4-0.4-1,0-1.4s1-0.4,1.4,0l1.9,1.9l1.9-1.9c0.4-0.4,1-0.4,1.4,0 s0.4,1,0,1.4L13.4,12l1.9,1.9C15.7,14.3,15.7,14.7,15.3,16.7z"}));

export const MOCK_APP_INTEGRATIONS: AppIntegration[] = [
    { id: 'app1', name: 'Salesforce', logo: SalesforceLogo, status: 'connected' },
    { id: 'app2', name: 'Oracle NetSuite', logo: OracleLogo, status: 'connected' },
    { id: 'app3', name: 'Microsoft Azure', logo: AzureLogo, status: 'issue' },
    { id: 'app4', name: 'Cash App', logo: CashAppLogo, status: 'connected' },
    { id: 'app5', name: 'LinkedIn Ads', logo: ({ className }) => React.createElement(React.Fragment), status: 'disconnected' },
    { id: 'app6', name: 'Google Cloud', logo: ({ className }) => React.createElement(React.Fragment), status: 'connected' },
    { id: 'app7', name: 'Square', logo: ({ className }) => React.createElement(React.Fragment), status: 'connected' },
    { id: 'app8', name: 'TikTok Ads', logo: ({ className }) => React.createElement(React.Fragment), status: 'issue' },
];

export const MOCK_API_STATUS: APIStatus[] = [
    { provider: 'Plaid', status: 'Operational', responseTime: 120 },
    { provider: 'Stripe', status: 'Operational', responseTime: 80 },
    { provider: 'Marqeta', status: 'Degraded Performance', responseTime: 450 },
    { provider: 'Modern Treasury', status: 'Operational', responseTime: 200 },
    { provider: 'Google Gemini', status: 'Operational', responseTime: 950 },
];

export const MOCK_MARQETA_USERS: MarqetaUser[] = [
    { token: 'user-001', first_name: 'Alice', last_name: 'Johnson', email: 'alice@demobank.com', active: true, created_time: '2024-01-01T00:00:00Z', last_modified_time: '2024-01-01T00:00:00Z' },
];

export const MOCK_MARQETA_CARD_PRODUCTS: MarqetaCardProduct[] = [
    { token: 'prod-001', name: 'Demo Bank Corporate Card', active: true, start_date: '2024-01-01' },
];

export const MOCK_MARQETA_CARDS: MarqetaCard[] = [
    { token: 'card-001', user_token: 'user-001', card_product_token: 'prod-001', last_four: '1234', pan: '5555444433331234', expiration: '1228', state: 'ACTIVE', created_time: '2024-01-01T00:00:00Z' },
];
