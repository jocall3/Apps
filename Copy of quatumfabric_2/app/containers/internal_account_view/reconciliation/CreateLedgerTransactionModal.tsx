import React, { useState } from "react";
import { observer } from "mobx-react-lite";
import { v4 as uuidv4 } from "uuid";
import { Formik, Form, FieldArray } from "formik";
import { useReconSplitViewStore } from "~/app/contexts/recon-split-view-context";
import Heading from "~/common/ui-components/Heading/Heading";
import { Icon } from "~/common/ui-components";
import Entries, {
  invalidEntriesError,
} from "~/app/containers/ledger_transaction_form/Entries";
import { FormValues } from "~/app/constants/ledger_transaction_form";
import {
  Modal,
  ModalActions,
  ModalContainer,
  ModalContent,
  ModalHeader,
  ModalHeading,
  ModalTitle,
} from "~/common/ui-components/Modal/Modal";
import { formatAmount } from "~/common/utilities/formatAmount";
import Button from "~/common/ui-components/Button/Button";
import {
  calculateInitialCurrencySum,
  makeBlankLedgerEntry,
} from "~/app/containers/ledger_transaction_form/utilities";
import {
  useLedgerUnledgeredTransactionsMutation,
  TransactionsTableQuery,
} from "../../../../generated/dashboard/graphqlSchema";

export type Transaction = NonNullable<
  TransactionsTableQuery["transactions"]["edges"][number]["node"]
>;
type LedgerAccount = Transaction["internalAccount"]["ledgerAccount"];

function getInitialLedgerEntries(
  ledgerAccount: LedgerAccount,
  total: number,
  direction: string,
) {
  const immutableLedgerEntry = {
    amount: total,
    direction,
    ledgerAccountId: ledgerAccount?.id || "",
    name: ledgerAccount?.name || "",
    id: uuidv4(),
    currency: ledgerAccount?.currency || "",
    currencyExponent: ledgerAccount?.currencyExponent || NaN,
    metadata: "{}",
  };

  return [immutableLedgerEntry, makeBlankLedgerEntry()];
}

function getInitialValues(
  ledgerAccount: LedgerAccount,
  total: number,
  direction: string,
) {
  return {
    description: "",
    effectiveDate: "",
    externalId: "",
    metadata: "{}",
    status: "",
    ledgerId: ledgerAccount?.ledger?.id || "",
    ledgerEntries: getInitialLedgerEntries(ledgerAccount, total, direction),
  };
}

function CreateLedgerTransactionModalHeading({
  isUnreconciled,
}: {
  isUnreconciled: boolean;
}) {
  return (
    <Heading level="h3" size="l">
      {isUnreconciled ? "Record to Ledger and Reconcile" : "Record to Ledger"}
    </Heading>
  );
}

function isTransactionUnreconciled(transaction: Transaction): boolean {
  return transaction.reconciled === false;
}

function Subheading({
  transactionTotal,
  totalUnledgered,
  currency,
  isUnreconciled,
}: {
  transactionTotal: number;
  totalUnledgered: number;
  currency: string;
  isUnreconciled: boolean;
}) {
  const alreadyLedgered = formatAmount(
    transactionTotal - totalUnledgered,
    currency,
  );
  const remainderToLedger = formatAmount(totalUnledgered, currency);

  const part1 = `${alreadyLedgered} ${currency} has been recorded to the ledger.`;
  let part2 = `Record the remaining ${remainderToLedger} ${currency}.`;
  if (isUnreconciled) {
    part2 +=
      " An expected payment will also be created and reconciled to the transaction.";
  }

  return (
    <div>
      <span className="text-gray-500">{part1} </span>
      <span>{part2}</span>
    </div>
  );
}

function oppositeDirection(direction: string | undefined) {
  if (direction === "credit") return "debit";
  if (direction === "debit") return "credit";

  return "";
}

function CreateLedgerTransactionModal() {
  const { data: dataStore, ui: uiStore } = useReconSplitViewStore();
  const [isButtonDisabled, setButtonDisabled] = useState(false);

  const {
    selectedTransactionTotal,
    selectedTransactionsTotalUnledgered,
    selectedTransactions,
  } = dataStore;
  const [ledgerUnledgeredTransactions] =
    useLedgerUnledgeredTransactionsMutation();

  const firstTransaction = selectedTransactions[0]?.node;
  const currency = firstTransaction?.currency;
  const ledgerAccount =
    selectedTransactions.length > 0
      ? firstTransaction.internalAccount.ledgerAccount
      : null;

  const initialValues = getInitialValues(
    ledgerAccount,
    selectedTransactionTotal,
    // assuming that Internal Accounts always link to debit normal Ledger Accounts because they are assets,
    // a credit Transaction should generate a debit Ledger Entry in order to increase the balance
    oppositeDirection(firstTransaction?.direction as string | undefined),
  );

  const [entryCurrencySum] = useState(
    calculateInitialCurrencySum(initialValues.ledgerEntries),
  );

  if (!ledgerAccount) {
    return null;
  }

  const handleSubmit = async (values: FormValues) => {
    uiStore.setLoading(true);
    setButtonDisabled(true);

    const onSuccess = () => {
      dataStore.setToast({
        status: "success",
        text: "Successfully ledgered.",
        durationSeconds: 10,
      });
      uiStore.reset();
      dataStore.reset();
      dataStore.setRefresh();

      setButtonDisabled(false);
    };

    const onError = (message: string) => {
      dataStore.setToast({
        status: "error",
        text: message,
        durationSeconds: 10,
        dismissable: true,
      });

      uiStore.setLoading(false);
      setButtonDisabled(false);
    };

    if (
      invalidEntriesError({
        entries: values.ledgerEntries,
        initialEntries: initialValues.ledgerEntries,
      })
    ) {
      onError("Please make sure the entries are valid.");
      return;
    }

    const ledgerUnledgeredTransactionsInput = {
      ledgerEntries: values.ledgerEntries.map((entry) => ({
        amount: entry.amount,
        direction: entry.direction,
        ledgerAccountId: entry.ledgerAccountId,
      })),
      transactionIds: selectedTransactions.map(
        (transaction) => transaction.node.id,
      ),
    };

    const result = await ledgerUnledgeredTransactions({
      variables: { input: ledgerUnledgeredTransactionsInput },
    });

    if (result?.data?.ledgerUnledgeredTransactions) {
      const { transactions, errors } = result.data.ledgerUnledgeredTransactions;
      if (transactions) {
        onSuccess();
      } else if (errors?.length > 0) {
        const message = errors[0] ?? "An error occurred.";
        onError(message);
      }
    } else {
      onError("An error occured.");
    }
  };

  return (
    <Modal
      isOpen={uiStore.showLedgeringModal}
      title="Record to Ledger"
      onRequestClose={() => uiStore.setShowLedgeringModal(false)}
    >
      <ModalContainer>
        <ModalHeader className="border-none">
          <ModalHeading>
            <ModalTitle>
              <CreateLedgerTransactionModalHeading
                isUnreconciled={isTransactionUnreconciled(firstTransaction)}
              />
            </ModalTitle>
          </ModalHeading>
          <ModalActions>
            <Button
              id="close_modal"
              onClick={() => uiStore.setShowLedgeringModal(false)}
              buttonType="text"
            >
              <Icon
                iconName="clear"
                color="currentColor"
                className="text-gray-500"
                size="l"
              />
            </Button>
          </ModalActions>
        </ModalHeader>
        <ModalContent className="-mt-4">
          <div className="pb-4">
            <Subheading
              transactionTotal={selectedTransactionTotal}
              totalUnledgered={selectedTransactionsTotalUnledgered}
              currency={currency}
              isUnreconciled={isTransactionUnreconciled(firstTransaction)}
            />
          </div>

          <Formik initialValues={initialValues} onSubmit={handleSubmit}>
            {(form) => (
              <Form>
                <div className="pt-4">
                  <div className="form-section mb-0 max-w-[1300px]">
                    <Entries
                      ledgerId={ledgerAccount.ledger.id}
                      ledgerEntryKey="ledgerEntries"
                      initialEntryCurrencySum={entryCurrencySum}
                      initialEntriesMetadata={[]}
                      editable
                      includeMetadata={false}
                      reconMode
                    />
                  </div>
                </div>
                <div className="flex flex-row justify-between space-x-4">
                  <FieldArray
                    name="ledgerEntries"
                    render={(arrayHelpers) => (
                      <Button
                        className="flex w-full"
                        buttonType="secondary"
                        onClick={() => {
                          arrayHelpers.push(makeBlankLedgerEntry());
                        }}
                      >
                        <div>Add Ledger Entry</div>
                      </Button>
                    )}
                  />
                  <Button
                    id="reconcile-items-button"
                    buttonType="primary"
                    className="flex w-full"
                    isSubmit
                    disabled={isButtonDisabled}
                    onClick={() => form.handleSubmit()}
                  >
                    <div>Reconcile</div>
                  </Button>
                </div>
              </Form>
            )}
          </Formik>
        </ModalContent>
      </ModalContainer>
    </Modal>
  );
}

export default observer(CreateLedgerTransactionModal);
