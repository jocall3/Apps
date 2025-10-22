// components/hr/HRDashboardView.tsx
import React, { useContext } from 'react';
import { DataContext } from '../../context/DataContext';
import Card from '../Card';

const HRDashboardView: React.FC = () => {
    const context = useContext(DataContext);
    if (!context) throw new Error("HRDashboardView must be within DataProvider");

    const { employees, jobPostings, payrollRuns, benefitPlans } = context;

    const StatCard: React.FC<{ title: string; value: string | number; }> = ({ title, value }) => (
        <Card className="text-center">
            <p className="text-3xl font-bold text-white">{value}</p>
            <p className="text-sm text-gray-400 mt-1">{title}</p>
        </Card>
    );

    return (
        <div className="space-y-6">
            <h2 className="text-3xl font-bold text-white tracking-wider">Human Resources Dashboard</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <StatCard title="Total Headcount" value={employees.length} />
                <StatCard title="Open Positions" value={jobPostings.filter(j => j.status === 'Open').length} />
                <StatCard title="Next Payroll" value={`$${payrollRuns.find(p => p.status === 'Pending')?.totalAmount.toLocaleString()}`} />
                <StatCard title="Avg. Benefit Enrollment" value={`${(benefitPlans.reduce((acc, p) => acc + p.enrollment, 0) / benefitPlans.length).toFixed(0)}%`} />
            </div>
            <Card title="Recent Hires">
                <div className="space-y-2">
                    {employees.slice(0, 3).map(emp => (
                        <div key={emp.id} className="p-2 bg-gray-800/50 rounded-lg flex justify-between">
                            <div>
                                <p className="font-semibold text-white">{emp.name}</p>
                                <p className="text-xs text-gray-400">{emp.role}</p>
                            </div>
                            <p className="text-sm text-gray-300">Start Date: {emp.startDate}</p>
                        </div>
                    ))}
                </div>
            </Card>
        </div>
    );
};
export default HRDashboardView;
