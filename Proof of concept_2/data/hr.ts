// data/hr.ts
import type { Employee, PayrollRun, JobPosting, BenefitPlan } from '../types';

export const MOCK_EMPLOYEES: Employee[] = [
    { id: 'emp_1', name: 'Charles Xavier', role: 'Lead Engineer', department: 'Engineering', salary: 180000, startDate: '2022-01-10' },
    { id: 'emp_2', name: 'Jean Grey', role: 'Marketing Lead', department: 'Marketing', salary: 150000, startDate: '2022-03-15' },
    { id: 'emp_3', name: 'Scott Summers', role: 'Sales Director', department: 'Sales', salary: 165000, startDate: '2021-11-01' },
];

export const MOCK_PAYROLL_RUNS: PayrollRun[] = [
    { id: 'pr_1', payPeriod: '2024-07-15', totalAmount: 125432.50, status: 'Processed' },
    { id: 'pr_2', payPeriod: '2024-07-31', totalAmount: 126102.75, status: 'Pending' },
];

export const MOCK_JOB_POSTINGS: JobPosting[] = [
    { id: 'jp_1', title: 'Senior Backend Engineer', department: 'Engineering', status: 'Open', applicants: 42 },
    { id: 'jp_2', title: 'Product Marketing Manager', department: 'Marketing', status: 'Open', applicants: 28 },
];

export const MOCK_BENEFIT_PLANS: BenefitPlan[] = [
    { id: 'bp_1', name: 'PPO Health Plan', type: 'Health', enrollment: 85 },
    { id: 'bp_2', name: 'Vision & Dental Plan', type: 'Dental', enrollment: 78 },
    { id: 'bp_3', name: '401k Matching Program', type: '401k', enrollment: 92 },
];
