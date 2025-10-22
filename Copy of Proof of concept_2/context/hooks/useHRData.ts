// context/hooks/useHRData.ts
import { useState } from 'react';
import { Employee, PayrollRun, JobPosting, BenefitPlan } from '../../types';
import { MOCK_EMPLOYEES, MOCK_PAYROLL_RUNS, MOCK_JOB_POSTINGS, MOCK_BENEFIT_PLANS } from '../../data';

export const useHRData = () => {
    const [employees] = useState<Employee[]>(MOCK_EMPLOYEES);
    const [payrollRuns] = useState<PayrollRun[]>(MOCK_PAYROLL_RUNS);
    const [jobPostings] = useState<JobPosting[]>(MOCK_JOB_POSTINGS);
    const [benefitPlans] = useState<BenefitPlan[]>(MOCK_BENEFIT_PLANS);

    return {
        employees,
        payrollRuns,
        jobPostings,
        benefitPlans,
    };
};
