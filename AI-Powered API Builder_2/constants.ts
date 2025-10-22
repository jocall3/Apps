
import type { ApiEndpoint, ApiCategory } from './types';

export const ENDPOINTS_CONFIG: Record<ApiCategory, ApiEndpoint[]> = {
  Employees: [
    {
      id: 'getEmployees',
      title: 'List Employees',
      description: 'Fetch a list of all employees in the company. Includes basic information like name, position, and department.',
      httpMethod: 'GET',
      endpointPath: '/employees',
    },
    {
      id: 'getOrgChart',
      title: 'Generate Org Chart',
      description: 'Generates a hierarchical organization chart structure, showing reporting lines from the CEO down.',
      httpMethod: 'GET',
      endpointPath: '/employees/org-chart',
    },
  ],
  Products: [
    {
      id: 'getProducts',
      title: 'List Products',
      description: 'Retrieve a list of the company\'s current product offerings with their descriptions and prices.',
      httpMethod: 'GET',
      endpointPath: '/products',
    },
    {
      id: 'newProductIdea',
      title: 'Generate Product Idea',
      description: 'Brainstorm and generate a new, innovative product idea complete with a marketing slogan and target audience.',
      httpMethod: 'POST',
      endpointPath: '/products/new',
    },
  ],
  Sales: [
    {
      id: 'getQuarterlyReport',
      title: 'Quarterly Sales Report',
      description: 'Generate a sales report for the last quarter, including total revenue, top-selling products, and regional performance.',
      httpMethod: 'GET',
      endpointPath: '/sales/reports/quarterly',
    },
  ],
};
