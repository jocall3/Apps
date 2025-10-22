
export interface Account {
  id: string;
  name: string;
  type: 'checking' | 'savings' | 'credit-card' | 'investment';
  balance: number;
  currency: 'USD';
}

export interface Transaction {
  id: string;
  date: string; // ISO 8601 format
  merchant: string;
  amount: number; // Negative for debits, positive for credits
  category: string;
  accountId: string;
}

export interface Goal {
  id: string;
  name: string;
  targetAmount: number;
  currentAmount: number;
}

export interface UserState {
  userId: string;
  profile: {
    name: string;
    financialLiteracy: 'novice' | 'intermediate' | 'advanced';
  };
  accounts: Account[];
  transactions: Transaction[];
  goals: Goal[];
}

export interface Message {
  id: string;
  sender: 'user' | 'aura';
  text: string;
}

export interface UIComponentSpec {
  type: 'BalanceCard' | 'RecentTransactions' | 'SpendingDonutChart' | 'GoalTracker' | 'BarChart' | 'LineChart' | 'Toast';
  props: { [key: string]: any };
}

export interface GeminiResponse {
  updatedUserState: UserState;
  naturalLanguageResponse: string;
  uiComponents: UIComponentSpec[] | null;
}
