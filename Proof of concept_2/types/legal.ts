// types/legal.ts

export interface Contract {
    id: string;
    name: string;
    counterparty: string;
    status: 'Draft' | 'In Review' | 'Active' | 'Expired';
    effectiveDate: string;
    termLength: string; // e.g., "12 months"
}

export interface IntellectualProperty {
    id: string;
    name: string;
    type: 'Patent' | 'Trademark' | 'Copyright';
    status: 'Pending' | 'Granted' | 'Expired';
    filingDate: string;
}
