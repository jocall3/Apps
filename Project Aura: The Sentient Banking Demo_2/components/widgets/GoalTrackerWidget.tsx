
import React from 'react';
import { UserState } from '../../types';

interface GoalTrackerWidgetProps {
  userState: UserState;
}

export const GoalTrackerWidget: React.FC<GoalTrackerWidgetProps> = ({ userState }) => {
  const goal = userState.goals[0]; // Assuming one goal for demo

  if (!goal) {
    return null;
  }

  const progress = (goal.currentAmount / goal.targetAmount) * 100;
  const formattedTarget = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(goal.targetAmount);

  return (
    <div className="bg-aura-gray-700 p-4 rounded-lg animate-fade-in">
      <h3 className="font-bold text-lg mb-4 text-aura-purple-400">Goal: {goal.name}</h3>
      <div className="w-full bg-aura-gray-800 rounded-full h-2.5">
        <div
          className="bg-gradient-to-r from-aura-blue-500 to-aura-purple-500 h-2.5 rounded-full"
          style={{ width: `${progress}%` }}
        ></div>
      </div>
      <div className="flex justify-between text-sm mt-2 text-aura-gray-600">
        <span>{new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(goal.currentAmount)}</span>
        <span>{formattedTarget}</span>
      </div>
      <p className="text-center mt-3 text-lg">{progress.toFixed(1)}% Complete</p>
    </div>
  );
};
