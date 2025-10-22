// types/hr.ts

export interface Employee {
  id: string;
  name: string;
  role: string;
  department: 'Engineering' | 'Marketing' | 'Sales' | 'HR';
  salary: number;
  startDate: string;
}

export interface PayrollRun {
  id: string;
  payPeriod: string;
  totalAmount: number;
  status: 'Pending' | 'Processed' | 'Failed';
}

export interface JobPosting {
  id: string;
  title: string;
  department: string;
  status: 'Open' | 'Closed';
  applicants: number;
}

export interface BenefitPlan {
  id: string;
  name: string;
  type: 'Health' | 'Dental' | '401k';
  enrollment: number; // percentage
}
