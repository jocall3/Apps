
import { RESOURCES } from '../constants';
import { ResourcesEnum } from '../types';

const MT_API_BASE = 'https://app.moderntreasury.com/api';

interface Credentials {
  orgId: string;
  apiKey: string;
}

export const getCredentials = (): Credentials | null => {
  if (typeof window === 'undefined') return null;
  const creds = localStorage.getItem('mt-credentials');
  if (!creds) return null;
  try {
    return JSON.parse(creds);
  } catch (e) {
    return null;
  }
};

export const saveCredentials = (creds: Credentials) => {
  if (typeof window === 'undefined') return;
  localStorage.setItem('mt-credentials', JSON.stringify(creds));
};

export const clearCredentials = () => {
  if (typeof window === 'undefined') return;
  localStorage.removeItem('mt-credentials');
};


const getEndpointForResource = (resource: ResourcesEnum) => {
    const modelName = RESOURCES[resource].model;

    if (modelName.endsWith('y')) {
        return `${modelName.slice(0, -1)}ies`;
    }
    if (modelName.endsWith('s')) {
        return `${modelName}es`;
    }
    if (resource === 'counterparty') return 'counterparties';
    if (resource === 'compliance_rule') return 'compliance/rules';
    if (resource === 'case') return 'cases';
    if (resource === 'invoice') return 'invoices';
    
    return `${modelName}s`;
}

export const fetchApiData = async (
    resource: ResourcesEnum, 
    { page = 1, pageSize = 20, searchTerm = '' } : { page?: number, pageSize?: number, searchTerm?: string }
): Promise<{ data: any[], total: number, error?: string }> => {
    const creds = getCredentials();
    if (!creds || !creds.orgId || !creds.apiKey) {
        return { data: [], total: 0, error: 'API credentials are not set.' };
    }

    const { orgId, apiKey } = creds;
    const endpoint = getEndpointForResource(resource);
    
    const url = new URL(`${MT_API_BASE}/${endpoint}`);
    url.searchParams.append('page', String(page));
    url.searchParams.append('per_page', String(pageSize));
    
    try {
        const response = await fetch(url.toString(), {
            method: 'GET',
            headers: {
                'Authorization': `Basic ${btoa(`${orgId}:${apiKey}`)}`,
                'Content-Type': 'application/json',
            }
        });

        if (!response.ok) {
            let errorMessage = `API Error: ${response.status} ${response.statusText}`;
            try {
                const errorData: unknown = await response.json();
                if (
                  errorData &&
                  typeof errorData === 'object' &&
                  'errors' in errorData &&
                  Array.isArray((errorData as { errors: any[] }).errors)
                ) {
                    const errors = (errorData as { errors: { message?: string; title?: string }[] }).errors;
                    if (errors.length > 0) {
                        errorMessage = errors.map((e) => e.message || e.title).join(', ');
                    }
                }
            } catch (e) { /* Ignore JSON parsing errors on top of HTTP error */ }
            
            return { data: [], total: 0, error: errorMessage };
        }
        
        const data: unknown = await response.json();
        const total = parseInt(response.headers.get('x-total-count') || '0', 10);

        if (!Array.isArray(data)) {
            console.warn(`API response is not an array for resource: ${resource}`, data);
            return { data: [], total: 0, error: 'Received unexpected data from API. Expected an array of items.' };
        }

        return { data, total };

    } catch (e: any) {
        return { data: [], total: 0, error: e.message || 'A network error occurred.' };
    }
};
