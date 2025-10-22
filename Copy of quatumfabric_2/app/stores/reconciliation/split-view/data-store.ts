import { makeAutoObservable, toJS } from "mobx";
import { ReactElement } from "react";
import { FetchResult } from "@apollo/client";
import { clearPersistedStore, makePersistable } from "mobx-persist-store";
import {
  ExpectedPaymentsTableQuery,
  ManualMatchInput,
  ManuallyReconcileExpectedPaymentsMutation,
  ReconciliationSuggestion,
  TransactionsTableQuery,
  CreateTransactionMutation,
  FindTransactionsInput,
  BulkManuallyReconcileExpectedPaymentsMutation,
  FindExpectedPaymentsInput,
  ReconciliationRuleObjectEnum,
} from "~/generated/dashboard/graphqlSchema";
import { ToastPanelProps } from "~/common/ui-components/Toast/Toast";
import { generateStoreKey } from "./utils";
import { BigMath } from "~/common/utilities/bigMath";

type Transaction = TransactionsTableQuery["transactions"]["edges"][number];
type ExpectedPayment =
  ExpectedPaymentsTableQuery["expectedPayments"]["edges"][number];

export default class SplitViewDataStore {
  constructor() {
    makeAutoObservable(this);

    void makePersistable(this, {
      name: generateStoreKey(this.constructor.name),
      properties: [
        "manualMatches",
        "transactions",
        "expectedPayments",
        "suggestedExpectedPayments",
        "selectedTransactionIds",
        "selectedExpectedPaymentIds",
      ],
      storage: window.localStorage,
      expireIn: 1000 * 60 * 30, // 30 mins in ms
      removeOnExpiration: true,
      debugMode: false,
    });
  }

  netReconciliationEnabled = false;

  selectedTransactionIds: string[] = [];

  selectedExpectedPaymentIds: string[] = [];

  transactionTotalCount = 0;

  expectedPaymentTotalCount = 0;

  manualMatches: ManualMatchInput[] = [];

  transactions: Transaction[] = [];

  expectedPayments: ExpectedPayment[] = [];

  suggestedExpectedPayments: ReconciliationSuggestion[] = [];

  selectEverythingTransactions = false;

  selectEverythingExpectedPayments = false;

  transactionsTotalAmount = BigInt(0);

  expectedPaymentsTotalAmountRange = {
    min: BigInt(0),
    max: BigInt(0),
  };

  reconSuggestionsLoading = false;

  toast: {
    text: ReactElement | string;
    status: ToastPanelProps["status"];
    undoAction?: (() => void) | undefined;
    durationSeconds: number;
    dismissable?: boolean;
  } | null = null;

  refresh: number | null = null;

  errorMessage: string | null = null;

  async clearStoredData() {
    await clearPersistedStore(this);
  }

  public setNetReconciliationEnabled = (enabled: boolean) => {
    this.netReconciliationEnabled = enabled;
  };

  public setErrorMessage = (message: string) => {
    this.errorMessage = message;
  };

  public setRefresh = () => {
    this.refresh = Date.now();
  };

  public setTransactions = (transactions: Transaction[]) => {
    this.transactions = transactions;
  };

  public setTransactionsTotalAmount = (amount: bigint) => {
    this.transactionsTotalAmount = amount;
  };

  public setExpectedPaymentsTotalAmountRange = (min: bigint, max: bigint) => {
    this.expectedPaymentsTotalAmountRange = { min, max };
  };

  public setExpectedPayments = (expectedPayments: ExpectedPayment[]) => {
    this.expectedPayments = expectedPayments;
  };

  public setSuggestedExpectedPayments = (
    suggestedExpectedPayments: ReconciliationSuggestion[],
  ) => {
    this.suggestedExpectedPayments = suggestedExpectedPayments;
  };

  public setReconSuggestionsLoading = (loading: boolean) => {
    this.reconSuggestionsLoading = loading;
  };

  public setSelectEverythingTransactions = (selectEverything: boolean) => {
    this.selectEverythingTransactions = selectEverything;
  };

  public setSelectEverythingExpectedPayments = (selectEverything: boolean) => {
    this.selectEverythingExpectedPayments = selectEverything;
  };

  public setSelectedTransactionIds = (transactionIds: string[]) => {
    if (
      transactionIds.length > 1 &&
      this.selectedExpectedPaymentIds.length > 1
    ) {
      this.setToast({
        status: "error",
        text: "You can only select one expected payment when selecting many transactions.",
        durationSeconds: 10,
        dismissable: true,
      });
    }
    this.selectedTransactionIds = transactionIds;
    this.setInitialManualMatches();
  };

  public setSelectedExpectedPaymentIds = (ids: string[]) => {
    if (ids.length > 1 && this.selectedTransactionIds.length > 1) {
      this.setToast({
        status: "error",
        text: "You can only select one transaction when selecting many expected payments.",
        durationSeconds: 10,
        dismissable: true,
      });
    }
    this.selectedExpectedPaymentIds = ids;
    this.setInitialManualMatches();
  };

  get selectedTransactions() {
    return this.transactions.filter((transaction) =>
      this.selectedTransactionIds.includes(transaction.node.id),
    );
  }

  get selectedExpectedPayments() {
    return this.expectedPayments.filter((expectedPayment) =>
      this.selectedExpectedPaymentIds.includes(expectedPayment.node.id),
    );
  }

  public setTransactionTotalCount = (count: number) => {
    this.transactionTotalCount = count;
  };

  public setExpectedPaymentTotalCount = (count: number) => {
    this.expectedPaymentTotalCount = count;
  };

  get selectedTransactionTotal() {
    return this.selectedTransactions.reduce((total, transaction) => {
      const coefficient =
        this.netReconciliationEnabled && transaction.node.direction === "debit"
          ? -1
          : 1;
      return total + Number(transaction.node.amount) * coefficient;
    }, 0);
  }

  get selectedTransactionsTotalUnledgered() {
    return this.selectedTransactions.reduce(
      (total, transaction) => total + Number(transaction.node.unledgeredAmount),
      0,
    );
  }

  get selectedExpectedPaymentRange() {
    let min = 0;
    let max = 0;
    this.selectedExpectedPayments.forEach((expectedPayment) => {
      const coefficient =
        this.netReconciliationEnabled &&
        expectedPayment.node.prettyDirection === "Debit"
          ? -1
          : 1;
      if (expectedPayment.node.amountUnreconciledLowerBound) {
        min +=
          Number(expectedPayment.node.amountUnreconciledLowerBound) *
          coefficient;
      }
      if (expectedPayment.node.amountUnreconciledUpperBound) {
        max +=
          Number(expectedPayment.node.amountUnreconciledUpperBound) *
          coefficient;
      }
    });
    return { min, max };
  }

  get selectedUnreconciledTransactionTotal(): number {
    return this.selectedTransactions.reduce((total, transaction) => {
      const coefficient =
        this.netReconciliationEnabled && transaction.node.direction === "debit"
          ? -1
          : 1;
      return (
        total +
        Number(
          transaction.node.amountUnreconciledToExpectedPayment * coefficient,
        )
      );
    }, 0);
  }

  get selectedUnreconciledTotalWithNetCreditDebit(): number {
    return this.selectedTransactions.reduce((total, transaction) => {
      const amount = Number(
        transaction.node.amountUnreconciledToExpectedPayment,
      );
      return transaction.node.direction === "credit"
        ? total + amount
        : total - amount;
    }, 0);
  }

  get selectedUnreconciledExpectedPaymentRange(): { min: number; max: number } {
    let min = 0;
    let max = 0;
    this.selectedExpectedPayments.forEach((expectedPayment) => {
      const coefficient =
        this.netReconciliationEnabled &&
        expectedPayment.node.prettyDirection === "Debit"
          ? -1
          : 1;
      if (expectedPayment.node.amountUnreconciledLowerBound) {
        min +=
          Number(expectedPayment.node.amountUnreconciledLowerBound) *
          coefficient;
      }
      if (expectedPayment.node.amountUnreconciledUpperBound) {
        max +=
          Number(expectedPayment.node.amountUnreconciledUpperBound) *
          coefficient;
      }
    });
    return { min, max };
  }

  get differenceBetweenSelectedItems() {
    const unreconciledTransactionTotal = this.selectEverythingTransactions
      ? this.transactionsTotalAmount
      : this.selectedUnreconciledTransactionTotal;
    const unreconciledExpectedPaymentsRange = this
      .selectEverythingExpectedPayments
      ? this.expectedPaymentsTotalAmountRange
      : this.selectedUnreconciledExpectedPaymentRange;

    const min = BigMath.min(
      BigMath.abs(
        BigInt(unreconciledExpectedPaymentsRange.min) -
          BigInt(unreconciledTransactionTotal),
      ),
      BigMath.abs(
        BigInt(unreconciledExpectedPaymentsRange.max) -
          BigInt(unreconciledTransactionTotal),
      ),
    );

    const max = BigMath.max(
      BigMath.abs(
        BigInt(unreconciledExpectedPaymentsRange.min) -
          BigInt(unreconciledTransactionTotal),
      ),
      BigMath.abs(
        BigInt(unreconciledExpectedPaymentsRange.max) -
          BigInt(unreconciledTransactionTotal),
      ),
    );

    return { min, max };
  }

  get selectedTransactionCurrencies() {
    const currencies = new Set<string>();
    this.selectedTransactions.forEach((transaction) => {
      currencies.add(transaction.node.currency);
    });
    return currencies;
  }

  get selectedExpectedPaymentCurrencies() {
    const currencies = new Set<string>();
    this.selectedExpectedPayments.forEach((expectedPayment) => {
      currencies.add(expectedPayment.node.currency);
    });
    return currencies;
  }

  get selectedCurrency() {
    if (this.selectedTransactionCurrencies.size > 0) {
      return this.selectedTransactionCurrencies.values().next().value as string;
    }
    if (this.selectedExpectedPaymentCurrencies.size > 0) {
      return this.selectedExpectedPaymentCurrencies.values().next()
        .value as string;
    }
    return null;
  }

  get reconciliationDisabled(): boolean {
    const manyOnBothSides =
      this.selectedTransactionIds.length > 1 &&
      this.selectedExpectedPaymentIds.length > 1;
    return (
      manyOnBothSides ||
      (this.selectedTransactionIds.length === 0 &&
        !this.selectEverythingTransactions) ||
      (this.selectedExpectedPaymentIds.length === 0 &&
        !this.selectEverythingExpectedPayments) ||
      (this.selectEverythingTransactions &&
        this.selectEverythingExpectedPayments)
    );
  }

  get selectionErrors() {
    const errors: string[] = [];
    const selectedCurrency = new Set([
      ...this.selectedTransactionCurrencies,
      ...this.selectedExpectedPaymentCurrencies,
    ]);

    if (selectedCurrency.size > 1) {
      errors.push("Cannot reconcile items with different currrencies");

      this.setToast({
        status: "error",
        text: "Cannot reconcile items with different currrencies",
        durationSeconds: 10,
        dismissable: true,
      });
    }

    const selectedAccountIds = new Set([
      ...this.selectedTransactions.map(
        (transaction) => transaction.node.internalAccount.id,
      ),
      ...this.selectedExpectedPayments.map(
        (expectedPayment) => expectedPayment.node?.internalAccount?.id,
      ),
    ]);

    if (selectedAccountIds.size > 1) {
      errors.push("Cannot reconcile items from different accounts");

      this.setToast({
        status: "error",
        text: "Cannot reconcile items from different accounts",
        durationSeconds: 10,
        dismissable: true,
      });
    }

    const selectedDirections = new Set([
      ...this.selectedTransactions.map(
        (transaction) => transaction.node.prettyDirection,
      ),
      ...this.selectedExpectedPayments.map(
        (expectedPayment) => expectedPayment.node.prettyDirection,
      ),
    ]);

    if (!this.netReconciliationEnabled && selectedDirections.size > 1) {
      errors.push(
        "Transactions and expected payments must have the same direction (credit/debit)",
      );

      this.setToast({
        status: "error",
        text: "Transactions and expected payments must have the same direction (credit/debit)",
        durationSeconds: 10,
        dismissable: true,
      });
    }

    const { min: minDifference, max: maxDifference } =
      this.differenceBetweenSelectedItems;

    if (
      (this.selectEverythingExpectedPayments ||
        this.selectEverythingTransactions) &&
      (minDifference !== BigInt(0) || maxDifference !== BigInt(0))
    ) {
      const error =
        "Sum of batch expected payments maximum and transaction amount must be equal";
      errors.push(error);
      this.setToast({
        status: "error",
        text: error,
        durationSeconds: 10,
        dismissable: true,
      });
    }

    return errors;
  }

  get ledgerSelectionErrors() {
    const errors: string[] = [];

    const internalAccountLedgerAccountIds = new Set([
      ...this.selectedTransactions
        .map(
          (transaction) => transaction.node.internalAccount?.ledgerAccount?.id,
        )
        .flat()
        .filter(Boolean),
    ]);

    if (internalAccountLedgerAccountIds.size !== 1) {
      const errorMessage =
        "Transactions must all be reconciled to the same single ledger account to be ledgered";

      errors.push(errorMessage);
    }

    const reconciledObjectIds = new Set([
      ...this.selectedTransactions
        .map((transaction) => transaction.node.reconciledObjectIds)
        .flat(),
    ]);

    if (reconciledObjectIds.size > 1) {
      errors.push(
        "Transactions must all be reconciled to the same single transactable or expected payment to be ledgered",
      );
    }

    const reconciledValues = new Set([
      ...this.selectedTransactions.map(
        (transaction) => transaction.node.reconciled,
      ),
    ]);

    if (reconciledValues.size > 1) {
      errors.push(
        "Transactions must have the same reconciliation status to be ledgered",
      );
    } else if (reconciledValues.has(false) && reconciledObjectIds.size > 0) {
      errors.push("Transactions cannot be partially reconciled to be ledgered");
    }

    const directions = new Set([
      ...this.selectedTransactions.map(
        (transaction) => transaction.node.direction,
      ),
    ]);

    if (directions.size > 1) {
      errors.push("Transactions must all be of the same direction.");
    }

    return errors;
  }

  get validManualMatches() {
    return this.manualMatches.some((m) => m.amountToReconcile <= 0);
  }

  public setInitialManualMatches = () => {
    const matches: ManualMatchInput[] = [];

    // if there is only one transaction selected, match it to all selected EPs
    if (this.selectedTransactions.length === 1) {
      const transaction = this.selectedTransactions[0];

      // When net reconciliation is enabled, we want to create a match for each EP.
      // The amount to reconcile should be the EP's unreconciled amount.
      if (this.netReconciliationEnabled) {
        const epTotal = this.selectedExpectedPaymentAmountAvailableToReconcile;
        const transactionTotal =
          this.selectedTransactionAmountAvailableToReconcile;

        // if the sum is the same, we can fully reconcile
        const markExpectedPaymentAsReconciled = epTotal === transactionTotal;
        this.selectedExpectedPayments.forEach((ep: ExpectedPayment) => {
          matches.push({
            expectedPaymentId: ep.node.id,
            transactionId: transaction.node.id,
            amountToReconcile: Number(ep.node.amountUnreconciledUpperBound),
            markExpectedPaymentAsReconciled,
            manualReconciliationReason: "",
          });
        });
        this.manualMatches = matches;
      } else {
        let amountRemaining = Number(
          transaction.node.amountUnreconciledToExpectedPayment,
        );
        // Start with the transactable set to Fully Reconcile if the sum of the transcation amounts is
        // GTE than the sum of the EP amounts
        const markExpectedPaymentAsReconciled =
          this.selectedTransactionAmountAvailableToReconcile >=
          this.selectedExpectedPaymentAmountAvailableToReconcile;

        this.selectedExpectedPayments.forEach((ep) => {
          const amountToReconcile = Math.min(
            amountRemaining,
            Number(ep.node.amountUnreconciledUpperBound || 0),
          );
          matches.push({
            expectedPaymentId: ep.node.id,
            transactionId: transaction.node.id,
            amountToReconcile,
            markExpectedPaymentAsReconciled,
            manualReconciliationReason: "",
          });
          amountRemaining -= amountToReconcile;
        });
      }
      this.manualMatches = matches;
    } else if (this.selectedExpectedPayments.length === 1) {
      // if there is only one EP selected, match it to all selected transactions
      const expectedPayment = this.selectedExpectedPayments[0];

      // take into account net recon
      if (this.netReconciliationEnabled) {
        // when it's net recon with 2+ transactions and 1 EP,
        // We want to create a match for each transaction
        // and its unreconciled amount as the amount to reconcile.
        // That should equal the EP amount lower bound.
        this.selectedTransactions.forEach((transaction) => {
          matches.push({
            expectedPaymentId: expectedPayment.node.id,
            transactionId: transaction.node.id,
            amountToReconcile: Number(
              transaction.node.amountUnreconciledToExpectedPayment,
            ),
            markExpectedPaymentAsReconciled: false,
            manualReconciliationReason: "",
          });
        });
        this.manualMatches = matches;
      } else {
        let amountRemaining = Number(
          expectedPayment.node.amountUnreconciledUpperBound || 0,
        );
        const markExpectedPaymentAsReconciled =
          this.selectedTransactionAmountAvailableToReconcile >=
          this.selectedExpectedPaymentAmountAvailableToReconcile;

        this.selectedTransactions.forEach((transaction) => {
          const amountToReconcile = Math.min(
            amountRemaining,
            Number(transaction.node.amountUnreconciledToExpectedPayment),
          );
          matches.push({
            expectedPaymentId: expectedPayment.node.id,
            transactionId: transaction.node.id,
            amountToReconcile,
            markExpectedPaymentAsReconciled,
            manualReconciliationReason: "",
          });
          amountRemaining -= amountToReconcile;
        });
        this.manualMatches = matches;
      }
    } else {
      this.manualMatches = [];
    }
  };

  public updateManualMatch = (
    index: number,
    updates: Partial<ManualMatchInput>,
  ): void => {
    if (index !== -1) {
      const current = this.manualMatches[index];
      this.manualMatches[index] = {
        ...current,
        ...updates,
      };
    }
  };

  public setManualMatches = (matches: ManualMatchInput[]) => {
    this.manualMatches = matches;
  };

  get isReconcilable() {
    return this.selectionErrors.length === 0;
  }

  get isLedgerable() {
    return this.ledgerSelectionErrors.length === 0;
  }

  get selectedItemsWithinRange() {
    if (this.selectedExpectedPaymentIds.length === 0) {
      return false;
    }

    const { min, max } = this.selectedExpectedPaymentRange;

    if (this.netReconciliationEnabled) {
      const transactionTotal = Math.abs(
        this.selectedUnreconciledTotalWithNetCreditDebit,
      );
      return transactionTotal >= min && transactionTotal <= max;
    }
    // TODO: Should this be transactionTotal or selectedUnreconciledTransactionTotal?
    const transactionTotal = this.selectedUnreconciledTransactionTotal;
    return transactionTotal >= min && transactionTotal <= max;
  }

  get selectedExpectedPaymentAmountAvailableToReconcile(): number {
    return this.selectedExpectedPayments.reduce((total, expectedPayment) => {
      const coefficient =
        this.netReconciliationEnabled &&
        expectedPayment.node.prettyDirection === "Debit"
          ? -1
          : 1;

      return (
        total +
        Number(expectedPayment.node.amountUnreconciledUpperBound) * coefficient
      );
    }, 0);
  }

  get selectedTransactionAmountAvailableToReconcile(): number {
    return this.selectedTransactions.reduce(
      (total, transaction) =>
        total + Number(transaction.node.amountUnreconciledToExpectedPayment),
      0,
    );
  }

  public bulkReconcileTransactionToManyExpectedPayments = async (
    mutationFn: (
      variables: object,
    ) => Promise<FetchResult<BulkManuallyReconcileExpectedPaymentsMutation>>,
    expectedPaymentsFilters: FindExpectedPaymentsInput,
    onSuccess: () => void,
    onError: (message: string) => void,
  ) => {
    const variables = {
      input: {
        singleReconcilableEntityId: this.selectedTransactionIds?.[0],
        singleReconcilableEntityType: ReconciliationRuleObjectEnum.Transaction,
        expectedPaymentsFilters,
        manyReconcilableEntitiesCount: this.expectedPaymentTotalCount,
        reconcilableEntityFiltersType:
          ReconciliationRuleObjectEnum.ExpectedPayment,
      },
    };

    const result = await mutationFn({ variables });
    if (
      result.data?.bulkManuallyReconcileExpectedPayments?.errors?.length === 0
    ) {
      onSuccess();
    } else {
      const message =
        result.data?.bulkManuallyReconcileExpectedPayments?.errors?.[0] ??
        "An error occurred";
      onError(message);
    }
  };

  public bulkReconcileExpectedPaymentToManyTransactions = async (
    mutationFn: (
      variables: object,
    ) => Promise<FetchResult<BulkManuallyReconcileExpectedPaymentsMutation>>,
    transactionsFilters: FindTransactionsInput,
    onSuccess: () => void,
    onError: (message: string) => void,
  ) => {
    const variables = {
      input: {
        singleReconcilableEntityId: this.selectedExpectedPaymentIds?.[0],
        singleReconcilableEntityType:
          ReconciliationRuleObjectEnum.ExpectedPayment,
        transactionsFilters,
        manyReconcilableEntitiesCount: this.transactionTotalCount,
        reconcilableEntityFiltersType: ReconciliationRuleObjectEnum.Transaction,
      },
    };

    const result = await mutationFn({ variables });
    if (
      result.data?.bulkManuallyReconcileExpectedPayments?.errors?.length === 0
    ) {
      onSuccess();
    } else {
      const message =
        result.data?.bulkManuallyReconcileExpectedPayments?.errors?.[0] ??
        "An error occurred";
      onError(message);
    }
  };

  // TODO: I'd like feedback on this pattern. We pass in the mutation function and the success and error callbacks
  // because we need to get the mutation hook from the callsite.
  public reconcileExpectedPayments = async (
    mutationFn: (
      variables: object,
    ) => Promise<FetchResult<ManuallyReconcileExpectedPaymentsMutation>>,
    onSuccess: () => void,
    onError: (message: string) => void,
  ) => {
    const variables = {
      input: {
        manualMatches: toJS(this.manualMatches),
      },
    };

    const result = await mutationFn({ variables });
    if (result.data?.manuallyReconcileExpectedPayments?.errors?.length === 0) {
      onSuccess();
    } else {
      const message =
        result.data?.manuallyReconcileExpectedPayments?.errors?.[0] ??
        "An error occurred";
      onError(message);
    }
  };

  public createAndReconcileTransaction = async (
    createMutationFn: (
      variables: object,
    ) => Promise<FetchResult<CreateTransactionMutation>>,
    reconcileMutationFn: (
      variables: object,
    ) => Promise<FetchResult<ManuallyReconcileExpectedPaymentsMutation>>,
    onSuccess: () => void,
    onError: (message: string) => void,
  ) => {
    const midPointAmt =
      (this.selectedUnreconciledExpectedPaymentRange.max +
        this.selectedUnreconciledExpectedPaymentRange.min) /
      2;
    const variables = {
      input: {
        input: {
          internalAccountId:
            this.selectedExpectedPayments?.[0].node.internalAccount.id || "",
          amount: Math.abs(midPointAmt),
          direction: midPointAmt > 0 ? "credit" : "debit",
        },
      },
    };

    const result = await createMutationFn({ variables });

    if (result.data?.createTransaction?.errors?.length === 0) {
      const transaction = {
        __typename: "TransactionEdge",
        node: result.data?.createTransaction?.transaction,
      } as Transaction;
      this.setTransactions(this.transactions.concat([transaction]));
      this.setSelectedTransactionIds([transaction.node?.id]);

      await this.reconcileExpectedPayments(
        reconcileMutationFn,
        onSuccess,
        onError,
      );
    } else {
      const message =
        result.data?.createTransaction?.errors?.[0] ?? "An error occurred";
      onError(message);
    }
  };

  public undoExpectedPaymentReconciliation = (
    mutationFn: (variables: object) => Promise<object>,
  ): void => {
    const variables = {
      input: {
        transactableIds: this.selectedExpectedPaymentIds,
        transactableType: "ExpectedPayment",
      },
    };
    mutationFn({ variables })
      .then(() => {
        this.setToast({
          status: "success",
          text: "Successfully unreconciled expected payment",
          durationSeconds: 10,
        });
      })
      .catch(() => {
        this.setToast({
          status: "error",
          text: "An error occurred",
          durationSeconds: 10,
        });
      });
  };

  public undoTransactionReconciliation = (
    mutationFn: (variables: object) => Promise<object>,
  ) => {
    const variables = {
      input: {
        id: this.selectedTransactionIds[0],
      },
    };
    mutationFn({ variables })
      .then(() => {
        this.setToast({
          status: "success",
          text: "Successfully unreconciled transaction",
          durationSeconds: 10,
        });
      })
      .catch(() => {
        this.setToast({
          status: "error",
          text: "An error occurred",
          durationSeconds: 10,
        });
      });
  };

  setToast(
    args: {
      status: ToastPanelProps["status"];
      text: ReactElement | string;
      undoAction?: () => void;
      durationSeconds: number;
      dismissable?: boolean;
    } | null,
  ) {
    this.toast = args;
  }

  public resetToast = () => {
    this.setToast(null);
  };

  reset() {
    this.setRefresh();
    this.manualMatches = [];
    this.selectedTransactionIds = [];
    this.selectedExpectedPaymentIds = [];
    this.suggestedExpectedPayments = [];
    this.selectEverythingExpectedPayments = false;
    this.selectEverythingTransactions = false;
    void this.clearStoredData();
  }
}
