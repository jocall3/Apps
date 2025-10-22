import { createContext } from "react";
import {
  TransactionsHomeQuery,
  ReconciliationSuggestion,
} from "../../generated/dashboard/graphqlSchema";

export interface OneToOne {
  expectedPaymentId: string;
  markExpectedPaymentAsReconciled: boolean;
  amountToReconcile: number;
}

export interface Transactable {
  node: {
    id: string;
    path: string;
    typename?: string;
    __typename?: string;
    cursor?: string;
    isAiSuggestion?: boolean;
    amountUnreconciledLowerBound?: number;
    amountUnreconciledUpperBound?: number;
    dateLowerBound?: string;
  } & Record<string, string | number | null | boolean | undefined | unknown>;
}

export type Transaction =
  TransactionsHomeQuery["transactions"]["edges"][number];

export type TransactionOrTransactable = Transactable;

export type ReconciliationState = {
  transactions: Transaction[];
  transactionTotalCount: number;
  transactableType: string;
  transactables: Transactable[];
  transactablesWithSuggestions: Transactable[];
  transactableTotalCount: number;
  setTransactions: (transactions: Transaction[]) => void;
  setTransactionTotalCount: (count: number) => void;
  setTransactables: (transactables: Transactable[]) => void;
  setTransactableTotalCount: (count: number) => void;
  setSelectedTransactionIds: (ids: string[]) => void;
  setSelectedTransactableIds: (ids: string[]) => void;
  selectedTransactionCurrencies: Set<string>;
  selectedTransactableCurrencies: Set<string>;
  setRefresh: (refresh: boolean) => void;
  setReconciled: (reconciled: boolean) => void;
  selectedTransactionIds: string[];
  selectedTransactionSum: number;
  setSelectedTransactionSum: (sum: number) => void;
  selectedTransactableIds: string[];
  refresh: boolean;
  reconciled: boolean;
  internalAccountId?: string | null;
  selectedTransactionTotal: number;
  selectedReconciledTransactionTotal: number;
  selectedUnreconciledTransactionTotal: number;
  selectedTransactableTotal: number;
  selectedTransactableRange: {
    min: number;
    max: number;
  };
  selectedUnreconciledTransactableRange: {
    min: number;
    max: number;
  };
  // Calculated Helper Values
  minDifference: number;
  maxDifference: number;
  selectedAmountsMatch: boolean;
  hasSelectedEPWithRange: boolean;
  // UI State Values
  reconciliationDisabled: boolean;
  disableUnreconcileReconciliation: boolean;
  showTransactables: boolean;
  // Mutations
  handleReconciliation: (
    manualReconciliationReason: string,
    oneToOne?: OneToOne[],
  ) => void;
  unreconcileTransactionMutation: () => void;
  undoTransactionReconciliation: (transactionId: string) => Promise<void>;
  undoTransactableReconciliation: (transactableIds: string[]) => Promise<void>;
  // UI Helper methods
  setManualReasonRequired: (required: boolean) => void;
  openToast: (
    toastProps: {
      title?: string;
      status: "success" | "error" | "warning" | "info";
    },
    value: string,
    rightContent?: JSX.Element,
    duration?: number,
  ) => void;
  closeToast: () => void;
  reconSuggestions: ReconciliationSuggestion[];
  reconSuggestionsLoading: boolean;
  setReconSuggestionsLoading: (loading: boolean) => void;
  error: string | null;
  setError: (error: string) => void;
  selectedItemsError: string | undefined;
  setSelectedItemsError: (error: string) => void;
  manualReasonRequired: boolean;
  isReconcilable: boolean;
  partiallyReconcile: boolean;
  togglePartiallyReconcile: () => void;
  manyToOneUserInput: {
    [key: string]: {
      userInputAmount: number;
      originalAmount: number;
    };
  };
  setManyToOneUserInput: (manyToOneUserInput) => void;
  oneToManyUserInput: {
    [key: string]: {
      userInputAmount: number;
      reconcile: "reconcile" | "partial";
      originalAmount: number;
    };
  };
  setOneToManyUserInput: (oneToManyUserInput) => void;
  transactionAmountAvailable: number;
  setTransactionAmountAvailable: (value: number) => void;
  transactableAmountAvailable: number;
  setTransactableAmountAvailable: (value: number) => void;
};

const initialState = {
  transactions: [] as Transaction[],
  transactionTotalCount: 0,
  transactableType: "ExpectedPayment",
  transactables: [],
  transactablesWithSuggestions: [],
  transactableTotalCount: 0,
  setTransactions: () => {},
  setTransactionTotalCount: () => {},
  setTransactableTotalCount: () => {},
  setTransactables: () => {},
  setSelectedTransactionIds: () => {},
  setSelectedTransactableIds: () => {},
  setRefresh: () => {},
  setReconciled: () => {},
  selectedTransactionIds: [],
  selectedTransactionSum: 0,
  setSelectedTransactionSum: () => {},
  selectedTransactableIds: [],
  refresh: false,
  reconciled: false,
  internalAccountId: null,
  selectedTransactionTotal: 0,
  selectedReconciledTransactionTotal: 0,
  selectedUnreconciledTransactionTotal: 0,
  selectedTransactableTotal: 0,
  selectedTransactableRange: {
    min: 0,
    max: 0,
  },
  selectedUnreconciledTransactableRange: {
    min: 0,
    max: 0,
  },
  selectedAmountsMatch: false,
  selectedTransactionCurrencies: new Set<string>(),
  selectedTransactableCurrencies: new Set<string>(),
  hasSelectedEPWithRange: false,
  openToast: () => {},
  closeToast: () => {},
  error: "",
  setError: () => {},
  selectedItemsError: "",
  setSelectedItemsError: () => {},
  closeConfirmationModal: () => {},
  reconSuggestions: [],
  reconSuggestionsLoading: false,
  setReconSuggestionsLoading: () => {},
  reconcileTransactionMutation: () => {},
  unreconcileTransactionMutation: () => {},
  handleReconciliation: () => {},
  minDifference: 0,
  maxDifference: 0,
  reconciliationDisabled: false,
  disableUnreconcileReconciliation: false,
  showTransactables: false,
  currency: "USD",
  undoTransactionReconciliation: () => Promise.resolve(),
  undoTransactableReconciliation: () => Promise.resolve(),
  setManualReasonRequired: () => {},
  manualReasonRequired: false,
  isReconcilable: false,
  partiallyReconcile: false,
  togglePartiallyReconcile: () => {},
  manyToOneUserInput: {},
  setManyToOneUserInput: () => {},
  oneToManyUserInput: {},
  setOneToManyUserInput: () => {},
  transactionAmountAvailable: 0,
  setTransactionAmountAvailable: () => {},
  transactableAmountAvailable: 0,
  setTransactableAmountAvailable: () => {},
};

const ReconciliationContext = createContext<ReconciliationState>(initialState);

export default ReconciliationContext;
