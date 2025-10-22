
import React from 'react';
import { UIComponentSpec, UserState } from '../types';
import { BalanceCardWidget } from './widgets/BalanceCardWidget';
import { RecentTransactionsWidget } from './widgets/RecentTransactionsWidget';
import { SpendingDonutChartWidget } from './widgets/SpendingDonutChartWidget';
import { GoalTrackerWidget } from './widgets/GoalTrackerWidget';
import { GenericBarChartWidget } from './widgets/GenericBarChartWidget';
import { GenericLineChartWidget } from './widgets/GenericLineChartWidget';
import { ToastWidget } from './widgets/ToastWidget';
import { AuraIcon } from './icons/Icons';

interface DynamicWidgetGridProps {
  components: UIComponentSpec[] | null;
  userState: UserState;
}

const componentMap: { [key: string]: React.ComponentType<any> } = {
  BalanceCard: BalanceCardWidget,
  RecentTransactions: RecentTransactionsWidget,
  SpendingDonutChart: SpendingDonutChartWidget,
  GoalTracker: GoalTrackerWidget,
  BarChart: GenericBarChartWidget,
  LineChart: GenericLineChartWidget,
  Toast: ToastWidget,
};

export const DynamicWidgetGrid: React.FC<DynamicWidgetGridProps> = ({ components, userState }) => {
  if (!components || components.length === 0) {
    return (
        <div className="flex flex-col items-center justify-center h-full bg-aura-gray-800 border border-aura-gray-700 rounded-lg p-8 text-center">
            <div className="w-24 h-24 mb-6 rounded-full bg-gradient-to-br from-aura-blue-500 to-aura-purple-500 flex items-center justify-center animate-pulse">
                <AuraIcon className="w-12 h-12" />
            </div>
            <h2 className="text-2xl font-bold text-white mb-2">Welcome, {userState.profile.name}.</h2>
            <p className="text-aura-gray-600">
                Ask me anything about your finances. Try "Show me an overview of my accounts" to get started.
            </p>
      </div>
    );
  }

  const toasts = components.filter(c => c.type === 'Toast');
  const widgets = components.filter(c => c.type !== 'Toast');

  return (
    <div className="relative bg-aura-gray-800 border border-aura-gray-700 rounded-lg p-6 h-full">
        <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
            {widgets.map((spec, index) => {
                const Component = componentMap[spec.type];
                if (!Component) {
                return <div key={index} className="text-red-500">Error: Unknown component type '{spec.type}'</div>;
                }
                const props = { ...spec.props, userState };
                return <Component key={index} {...props} />;
            })}
        </div>
        <div className="absolute top-4 right-4 space-y-2">
            {toasts.map((spec, index) => {
                const Component = componentMap[spec.type];
                return <Component key={`toast-${index}`} {...spec.props} />;
            })}
        </div>
    </div>
  );
};
