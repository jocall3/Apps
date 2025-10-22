import type { BiometricData, LoginAttempt, SynapticVault } from '../types';

export const MOCK_BIOMETRIC_DATA: BiometricData[] = [{
    id: 'bio_1',
    type: 'Fingerprint',
    publicKey: '04:A3:B1:C2:D3:E4:F5:A6:B7:C8:D9:E0:F1:A2:B3:C4',
    enrolledDate: '2024-01-15'
}];

export const MOCK_LOGIN_ATTEMPTS: LoginAttempt[] = [
    { id: 'la1', userId: 'user_0', userName: 'The Visionary', timestamp: 'Today, 10:30 AM', ipAddress: '192.168.1.1', success: true },
    { id: 'la2', userId: 'user_0', userName: 'The Visionary', timestamp: 'Yesterday, 9:00 PM', ipAddress: '10.0.0.1', success: false },
];

export const MOCK_SYNAPTIC_VAULTS: SynapticVault[] = [
    { id: 'sv1', ownerIds: ['user_0', 'user_1'], ownerNames: ['The Visionary', 'Jia Li'], status: 'active', masterPrivateKeyFragment: 'abc...', creationDate: '2024-06-01', generatedPublicKey: 'pubkey...' },
];
